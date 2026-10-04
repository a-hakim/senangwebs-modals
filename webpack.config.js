const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const shared = {
  devtool: 'source-map',
  module: {
    rules: [
      { test: /\.[cm]?js$/, exclude: /node_modules/, use: 'babel-loader' },
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader'] }
    ]
  }
};

module.exports = [
  {
    ...shared,
    name: 'umd',
    entry: './src/js/swm.js',
    output: {
      filename: 'swm.js', path: path.resolve(__dirname, 'dist'),
      library: { name: 'SWM', type: 'umd', export: 'default' },
      globalObject: 'globalThis', clean: false
    },
    plugins: [new MiniCssExtractPlugin({ filename: 'swm.css' })]
  },
  {
    ...shared,
    name: 'esm',
    entry: './src/js/core.mjs',
    experiments: { outputModule: true },
    output: {
      filename: 'swm.mjs', path: path.resolve(__dirname, 'dist'),
      library: { type: 'module' }, clean: false
    }
  }
];
