/* global __dirname */
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');

const root = join(__dirname, '..');
const result = spawnSync(process.execPath, [
  join(root, 'node_modules', 'expo', 'bin', 'cli'),
  'export', '--platform', 'web', '--output-dir', join(__dirname, 'dist'),
], {
  cwd: root,
  env: { ...process.env, TINIPIGAN_DESKTOP: '1' },
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
