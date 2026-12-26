module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...config.plugins,
    ['expo-build-properties', {
      android: { usesCleartextTraffic: process.env.ALLOW_LOCAL_HTTP === 'true' },
    }],
  ],
});
