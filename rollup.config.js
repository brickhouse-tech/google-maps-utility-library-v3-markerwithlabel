import terser from '@rollup/plugin-terser';

const banner = `/**
 * @license
 * MarkerWithLabel - A Google Maps JavaScript API V3 MarkerWithLabel
 * https://github.com/brickhouse-tech/google-maps-utility-library-v3-markerwithlabel
 * Apache License 2.0
 */`;

export default [
  // ESM build
  {
    input: 'src/markerwithlabel.js',
    output: {
      file: 'dist/markerwithlabel.esm.js',
      format: 'esm',
      sourcemap: true,
      banner
    }
  },
  // UMD build (for browsers)
  {
    input: 'src/markerwithlabel.js',
    output: {
      file: 'dist/markerwithlabel.js',
      format: 'umd',
      name: 'MarkerWithLabel',
      sourcemap: true,
      banner,
      exports: 'named',
      globals: {}
    }
  },
  // Minified UMD build
  {
    input: 'src/markerwithlabel.js',
    output: {
      file: 'dist/markerwithlabel.min.js',
      format: 'umd',
      name: 'MarkerWithLabel',
      sourcemap: true,
      banner,
      exports: 'named',
      globals: {}
    },
    plugins: [terser()]
  }
];
