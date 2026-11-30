// Turbopack runs these PostCSS plugins before Lightning CSS.
// global-data injects the @custom-media definitions into every CSS file (CSS Modules included)
// so breakpoints like `@media (--md)` work everywhere without importing media.css by hand.
const config = {
  plugins: {
    '@csstools/postcss-global-data': {
      files: ['src/styles/media.css'],
    },
    'postcss-custom-media': {
      preserve: false,
    },
  },
};

export default config;
