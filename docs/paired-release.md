# Paired Android and Windows releases

Tinipigan builds Android and Windows from one Git tag. A successful run publishes one GitHub release with an Android APK, a Windows x64 installer, and one set of release notes.

## Set up once

1. Add an `EXPO_TOKEN` secret in the GitHub repository’s **Settings → Secrets and variables → Actions**. Use an Expo account with access to the linked Tinipigan EAS project.
2. Configure the EAS Android `production` profile to use the keystore that signed the last published Tinipigan APK. Use `npx eas-cli@28.5.0 credentials --platform android` and keep the keystore and its passwords out of Git. The workflow checks the signing certificate, package name, and Android version code against the published APK.

## Build Windows locally

Install stable Rust for Windows MSVC, the Visual Studio C++ Build Tools with a Windows SDK, WebView2, and Strawberry Perl. Perl builds the vendored OpenSSL used by SQLCipher. Add Rust and Strawberry Perl to PATH, or set `OPENSSL_SRC_PERL` to `C:\Strawberry\perl\bin\perl.exe` for the current shell.

```powershell
npm.cmd --prefix desktop/tauri ci
npm.cmd run desktop:dev
```

Run `npm.cmd run desktop:build` for the x64 NSIS installer. Build output goes to `desktop/tauri/src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`. The Windows app creates a fresh profile and exports `.tiniwin` backups. The Tauri app and the Expo mobile app each keep their own local workspace. A Windows profile supports up to 64 MiB of serialized records.

## Release a version

From the repository root, choose the next version and run the preparation command. `1.3.0` is an example.

```powershell
node scripts/release-version.cjs prepare 1.3.0
```

This sets the version for Android and Windows, updates the npm and Cargo lockfiles and Tauri configuration, and increments Android `versionCode` once. Review and commit the release changes. Then tag that commit and push the tag.

```powershell
git tag -a v1.3.0 -m "Tinipigan v1.3.0"
git push origin v1.3.0
```

Watch **Actions → Tinipigan release**. The release appears after both builds and the upgrade check pass. Keep the latest GitHub release’s Android APK attached so the next run can verify upgrade compatibility. Each device installs the file for its platform and keeps its own local data.
