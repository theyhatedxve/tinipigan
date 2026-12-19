use crate::{
    commands::{with_runtime, StateHandle},
    crypto::AppResult,
    records::Records,
};
use std::io::Write;
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;
use zeroize::Zeroizing;

fn csv_cell(value: &str) -> Zeroizing<String> {
    let guard = value
        .trim_start_matches(' ')
        .starts_with(['=', '+', '-', '@', '\t', '\r', '\n']);
    let escaped = Zeroizing::new(value.replace('"', "\"\""));
    Zeroizing::new(format!(
        "\"{}{}\"",
        if guard { "'" } else { "" },
        escaped.as_str()
    ))
}

#[tauri::command]
pub async fn export_vault_csv(
    app: AppHandle,
    state: StateHandle<'_>,
    password: String,
) -> AppResult<Option<usize>> {
    let password = Zeroizing::new(password);
    let path = app
        .dialog()
        .file()
        .set_title("Export unencrypted Vault CSV")
        .add_filter("CSV file", &["csv"])
        .set_file_name("Tinipigan-vault.csv")
        .blocking_save_file();
    let Some(path) = path else {
        return Ok(None);
    };
    let path = path.into_path().map_err(|_| "Choose a local CSV file.")?;
    with_runtime(&state, |runtime| {
        runtime.storage.verify(&password)?;
        let records = runtime.storage.read()?;
        let parent = path.parent().ok_or("Invalid export location.")?;
        let mut file =
            tempfile::NamedTempFile::new_in(parent).map_err(|_| "Could not create the CSV.")?;
        file.write_all(b"title,username,password,website,tag,notes\r\n")
            .map_err(|_| "Could not write the CSV.")?;
        for record in &records.vault {
            let entry = &record.entry;
            let cells = [
                &entry.title,
                &entry.username,
                &record.secret,
                &entry.website,
                &entry.tag,
                &entry.notes,
            ];
            for (index, cell) in cells.into_iter().enumerate() {
                if index > 0 {
                    file.write_all(b",")
                        .map_err(|_| "Could not write the CSV.")?;
                }
                file.write_all(csv_cell(cell).as_bytes())
                    .map_err(|_| "Could not write the CSV.")?;
            }
            file.write_all(b"\r\n")
                .map_err(|_| "Could not write the CSV.")?;
        }
        file.as_file()
            .sync_all()
            .map_err(|_| "Could not finish the CSV.")?;
        file.persist_noclobber(path)
            .map_err(|_| "Could not save the CSV. Choose a new filename.")?;
        let _ = runtime.storage.update(|updated| {
            updated.studio.record_activity("Vault CSV exported");
            Ok(())
        });
        Ok(Some(records.vault.len()))
    })
}

#[tauri::command]
pub async fn clear_workspace(
    app: AppHandle,
    state: StateHandle<'_>,
    password: String,
    confirmation: String,
) -> AppResult<()> {
    if confirmation != "RESET WORKSPACE" {
        return Err("Type RESET WORKSPACE to confirm.".into());
    }
    let password = Zeroizing::new(password);
    with_runtime(&state, |runtime| {
        runtime.storage.verify(&password)?;
        runtime.storage.write(&Records::default())?;
        runtime.lock(&app);
        Ok(())
    })
}

#[cfg(test)]
mod tests {
    use super::csv_cell;

    #[test]
    fn csv_quotes_and_guards_formula_like_cells() {
        assert_eq!(
            csv_cell("plain,\"value\"").as_str(),
            "\"plain,\"\"value\"\"\""
        );
        assert_eq!(csv_cell(" =1+1").as_str(), "\"' =1+1\"");
    }
}
