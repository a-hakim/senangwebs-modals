const fs = require('node:fs');
const path = require('node:path');
const webpack = require('webpack');
const configs = require('../webpack.config.js');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const compiler = webpack(configs.map(config => ({ ...config, mode: 'production' })));
compiler.run((error, stats) => {
  compiler.close(() => {
    if (error || stats.hasErrors()) {
      console.error(error || stats.toString({ colors: false, all: false, errors: true }));
      process.exitCode = 1;
      return;
    }
    for (const name of ['swm.d.ts', 'swm.d.mts', 'swm.d.cts', 'swm.css.d.ts']) {
      fs.copyFileSync(path.join(root, 'src', 'types', name), path.join(output, name));
    }
    console.log(stats.toString({ colors: false, modules: false, children: true }));
  });
});
