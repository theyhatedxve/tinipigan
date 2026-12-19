/* global __dirname */
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const maxAndroidVersionCode = 2_100_000_000;
const root = join(__dirname, '..');

function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

function versionParts(version) {
  if (!versionPattern.test(version)) throw new Error(`Invalid stable version: ${version}`);
  const parts = version.split('.').map(Number);
  if (parts.some((part) => part > 65_535)) {
    throw new Error(`Version exceeds the Windows file version range: ${version}`);
  }
  return parts;
}

function isNewerVersion(next, current) {
  const currentParts = versionParts(current);
  for (const [index, part] of next.entries()) {
    if (part !== currentParts[index]) return part > currentParts[index];
  }
  return false;
}

function cargoVersionFile(path, pattern) {
  const original = readFileSync(join(root, path), 'utf8');
  const match = original.match(pattern);
  if (!match) throw new Error(`Could not find the Tinipigan version in ${path}.`);
  const versionField = { version: match[2] };
  return {
    path,
    versionFields: [versionField],
    write: () => writeFileSync(join(root, path), original.replace(pattern, (_, prefix) =>
      `${prefix}${versionField.version}"`)),
  };
}

function main() {
  const [command, input, extra] = process.argv.slice(2);
  if (!['prepare', 'check'].includes(command) || !input || extra) {
    throw new Error('Usage: node scripts/release-version.cjs <prepare|check> <version>');
  }
  const version = input.replace(/^v/, '');
  const next = versionParts(version);
  const app = readJson('app.json');
  const android = app.expo.android;
  if (!Number.isSafeInteger(android.versionCode) || android.versionCode < 1 || android.versionCode > maxAndroidVersionCode) {
    throw new Error('app.json has an invalid Android versionCode.');
  }

  const files = [
    { path: 'app.json', json: app, versionFields: [app.expo] },
  ];
  for (const prefix of ['', 'desktop/tauri/']) {
    const packagePath = `${prefix}package.json`;
    const lockPath = `${prefix}package-lock.json`;
    const manifest = readJson(packagePath);
    const lock = readJson(lockPath);
    files.push({ path: packagePath, json: manifest, versionFields: [manifest] });
    files.push({ path: lockPath, json: lock, versionFields: [lock, lock.packages['']] });
  }
  const tauriDirectory = 'desktop/tauri/src-tauri';
  const configPath = `${tauriDirectory}/tauri.conf.json`;
  const config = readJson(configPath);
  files.push({ path: configPath, json: config, versionFields: [config] });
  files.push(cargoVersionFile(`${tauriDirectory}/Cargo.toml`, /(\[package\]\r?\nname = "tinipigan"\r?\nversion = ")([^"]+)"/));
  files.push(cargoVersionFile(`${tauriDirectory}/Cargo.lock`, /(\[\[package\]\]\r?\nname = "tinipigan"\r?\nversion = ")([^"]+)"/));

  const mismatched = files.filter(({ versionFields }) => versionFields.some((field) => field.version !== version));
  if (command === 'check' && mismatched.length > 0) {
    throw new Error(`Version ${version} does not match ${mismatched.map(({ path }) => path).join(', ')}.`);
  }
  if (command === 'prepare' && mismatched.length > 0) {
    const currentVersions = files.flatMap(({ versionFields }) => versionFields.map((field) => field.version));
    if (!currentVersions.every((current) => isNewerVersion(next, current))) {
      throw new Error('Choose a version newer than both current app versions.');
    }
    if (android.versionCode === maxAndroidVersionCode) throw new Error('Android versionCode is at its limit.');

    android.versionCode += 1;
    for (const { path, json, versionFields, write } of files) {
      for (const field of versionFields) field.version = version;
      if (write) write();
      else writeFileSync(join(root, path), `${JSON.stringify(json, null, 2)}\n`);
    }
  }

  console.log(`Tinipigan v${version} for Android and Windows (Android versionCode ${android.versionCode})`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
