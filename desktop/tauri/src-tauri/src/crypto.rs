use aes_gcm::{
    aead::{Aead, KeyInit, Payload},
    Aes256Gcm, Nonce,
};
use argon2::{Algorithm, Argon2, Params, Version};
use zeroize::Zeroizing;

pub type AppResult<T> = Result<T, String>;

const SALT_BYTES: usize = 16;
const NONCE_BYTES: usize = 12;
const TAG_BYTES: usize = 16;
const KEY_BYTES: usize = 32;

pub fn random_bytes<const N: usize>() -> AppResult<[u8; N]> {
    let mut bytes = [0; N];
    getrandom::getrandom(&mut bytes).map_err(|_| "Secure randomness is unavailable.")?;
    Ok(bytes)
}

pub fn validate_password(password: &str, minimum: usize) -> AppResult<()> {
    if password.encode_utf16().count() < minimum || password.encode_utf16().count() > 256 {
        return Err(format!(
            "Enter a password between {minimum} and 256 characters."
        ));
    }
    Ok(())
}

fn derive_key(password: &str, salt: &[u8]) -> AppResult<Zeroizing<[u8; KEY_BYTES]>> {
    let params = Params::new(64 * 1024, 3, 1, Some(KEY_BYTES))
        .map_err(|_| "Password protection could not be initialized.")?;
    let argon = Argon2::new(Algorithm::Argon2id, Version::V0x13, params);
    let mut key = Zeroizing::new([0; KEY_BYTES]);
    argon
        .hash_password_into(password.as_bytes(), salt, key.as_mut())
        .map_err(|_| "Password protection failed.")?;
    Ok(key)
}

pub fn seal(password: &str, format: &[u8], plaintext: &[u8]) -> AppResult<Vec<u8>> {
    validate_password(password, 8)?;
    let salt = random_bytes::<SALT_BYTES>()?;
    let nonce = random_bytes::<NONCE_BYTES>()?;
    let key = derive_key(password, &salt)?;
    let cipher = Aes256Gcm::new_from_slice(key.as_ref()).map_err(|_| "Invalid encryption key.")?;
    let encrypted = cipher
        .encrypt(
            Nonce::from_slice(&nonce),
            Payload {
                msg: plaintext,
                aad: format,
            },
        )
        .map_err(|_| "Could not encrypt Tinipigan data.")?;
    let mut bytes = Vec::with_capacity(format.len() + SALT_BYTES + NONCE_BYTES + encrypted.len());
    bytes.extend_from_slice(format);
    bytes.extend_from_slice(&salt);
    bytes.extend_from_slice(&nonce);
    bytes.extend_from_slice(&encrypted);
    Ok(bytes)
}

pub fn open(password: &str, format: &[u8], bytes: &[u8]) -> AppResult<Zeroizing<Vec<u8>>> {
    validate_password(password, 8)?;
    let salt_end = format.len() + SALT_BYTES;
    let nonce_end = salt_end + NONCE_BYTES;
    if !bytes.starts_with(format) || bytes.len() < nonce_end + TAG_BYTES {
        return Err("Unsupported or invalid encrypted Tinipigan file.".into());
    }
    let key = derive_key(password, &bytes[format.len()..salt_end])?;
    let cipher = Aes256Gcm::new_from_slice(key.as_ref()).map_err(|_| "Invalid encryption key.")?;
    let nonce = Nonce::from_slice(&bytes[salt_end..nonce_end]);
    let payload = Payload {
        msg: &bytes[nonce_end..],
        aad: format,
    };
    cipher
        .decrypt(nonce, payload)
        .map(Zeroizing::new)
        .map_err(|_| "Incorrect password or damaged Tinipigan file.".into())
}
