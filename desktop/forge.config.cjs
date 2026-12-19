module.exports = {
  packagerConfig: {
    asar: { unpack: '**/*.node' },
    ignore: [/^[/\\]\.npm-cache(?:[/\\]|$)/, /\.test\.cjs$/],
  },
  rebuildConfig: { onlyModules: [] },
  makers: [{ name: '@electron-forge/maker-squirrel' }],
};
