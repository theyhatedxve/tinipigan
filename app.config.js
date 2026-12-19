module.exports = ({ config }) => {
  if (process.env.TINIPIGAN_DESKTOP !== '1') return config;

  return {
    ...config,
    web: { ...config.web, output: 'single' },
    plugins: config.plugins.map((plugin) => plugin === 'expo-router'
      ? ['expo-router', { root: './src/app/desktop' }]
      : plugin),
    extra: {
      ...config.extra,
      router: { ...config.extra.router, asyncRoutes: false },
    },
  };
};
