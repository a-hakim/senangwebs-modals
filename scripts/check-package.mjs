import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scratchRoot = path.join(root, '.package-check');
fs.mkdirSync(scratchRoot, { recursive: true });
const scratch = fs.mkdtempSync(path.join(scratchRoot, 'run-'));

function run(command, args, cwd = scratch) {
  const result = spawnSync(command, args, {
    cwd, encoding: 'utf8', env: { ...process.env, npm_config_cache: path.join(scratchRoot, 'npm-cache') }
  });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} failed: ${result.error || result.stderr || result.stdout}`);
  }
  return result.stdout;
}

try {
  assert.ok(process.env.npm_execpath, 'Run this check with npm run test:package.');
  const [packed] = JSON.parse(run(process.execPath, [process.env.npm_execpath, 'pack', '--ignore-scripts', '--json', '--pack-destination', scratch], root));
  const files = new Set(packed.files.map(file => file.path));
  for (const file of ['dist/swm.js', 'dist/swm.mjs', 'dist/swm.css', 'dist/swm.d.cts', 'dist/swm.d.mts', 'dist/swm.d.ts', 'dist/swm.css.d.ts', 'README.md', 'LICENSE.md', 'CHANGELOG.md']) assert.ok(files.has(file), `Missing package file: ${file}`);
  assert.ok(![...files].some(file => /^(src|tests|node_modules|scripts)\//.test(file)), 'Package includes development files.');
  const installed = path.join(scratch, 'node_modules', 'senangwebs-modals');
  fs.mkdirSync(installed, { recursive: true });
  run('tar', ['-xzf', path.join(scratch, packed.filename), '-C', installed, '--strip-components=1']);
  const manifest = JSON.parse(fs.readFileSync(path.join(installed, 'package.json')));
  assert.equal(Object.keys(manifest.dependencies || {}).length, 0, 'Runtime must remain dependency-free.');

  fs.writeFileSync(path.join(scratch, 'consumer.cjs'), `
    const assert = require('node:assert/strict');
    const SWM = require('senangwebs-modals');
    assert.equal(typeof SWM.createModal, 'function');
    assert.equal(require('senangwebs-modals/dist/swm.js'), SWM);
    assert.ok(require.resolve('senangwebs-modals/dist/swm.css'));
    assert.ok(require.resolve('senangwebs-modals/css'));
    assert.ok(require.resolve('senangwebs-modals/dist/swm.js.map'));
    SWM.init(); SWM.destroy();
    assert.throws(() => SWM.createModal(), /requires a browser document/);
  `);
  run(process.execPath, ['consumer.cjs']);
  fs.writeFileSync(path.join(scratch, 'consumer.mjs'), `
    import assert from 'node:assert/strict';
    import SWM, { createModal, init, destroy } from 'senangwebs-modals';
    import legacy from 'senangwebs-modals/dist/swm.js';
    import esm from 'senangwebs-modals/dist/swm.mjs';
    assert.equal(createModal, SWM.createModal);
    assert.equal(esm, SWM);
    assert.equal(typeof legacy.openModal, 'function');
    init(); destroy();
    assert.throws(() => SWM.openModal('#modal'), /requires a browser document/);
  `);
  run(process.execPath, ['consumer.mjs']);

  fs.writeFileSync(path.join(scratch, 'types.mts'), `
    import SWM, { createModal, type ModalOptions, type ModalHandle } from 'senangwebs-modals';
    import legacy from 'senangwebs-modals/dist/swm.js';
    import 'senangwebs-modals/css';
    import 'senangwebs-modals/dist/swm.css';
    const options: ModalOptions = { contentMode: 'text', position: 'top right', bgOpacity: '0' };
    const handle: ModalHandle = createModal(options);
    handle.closeModal(); SWM.openModal('#definition')?.closeModal(); legacy.destroy();
    // @ts-expect-error invalid positions must be rejected
    createModal({ position: 'diagonal' });
    // @ts-expect-error content is a string, not a DOM node
    createModal({ content: document.body });
  `);
  fs.writeFileSync(path.join(scratch, 'types.cts'), `
    import SWM = require('senangwebs-modals');
    import legacy = require('senangwebs-modals/dist/swm.js');
    import type { ModalOptions } from 'senangwebs-modals';
    const options: ModalOptions = { bgBlur: 0 };
    const handle: SWM.ModalHandle = SWM.createModal(options);
    handle.closeModal(); legacy.init();
  `);
  fs.writeFileSync(path.join(scratch, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2022', types: [] },
    files: ['types.mts', 'types.cts']
  }));
  const tsManifest = require('typescript/package.json');
  const tsCli = path.join(path.dirname(require.resolve('typescript/package.json')), tsManifest.bin.tsc);
  run(process.execPath, [tsCli, '--project', 'tsconfig.json']);

  fs.writeFileSync(path.join(scratch, 'bundle.mjs'), `import SWM from 'senangwebs-modals'; import 'senangwebs-modals/css'; globalThis.consumerSWM = SWM;`);
  const webpack = require('webpack');
  const MiniCssExtractPlugin = require('mini-css-extract-plugin');
  await new Promise((resolve, reject) => {
    const compiler = webpack({
      mode: 'production', context: scratch, entry: './bundle.mjs',
      output: { path: path.join(scratch, 'bundle'), filename: 'consumer.js' },
      module: { rules: [{ test: /\.css$/, use: [MiniCssExtractPlugin.loader, require.resolve('css-loader')] }] },
      plugins: [new MiniCssExtractPlugin({ filename: 'consumer.css' })]
    });
    compiler.run((error, stats) => compiler.close(() => {
      if (error || stats.hasErrors()) reject(error || new Error(stats.toString({ all: false, errors: true })));
      else resolve();
    }));
  });
  assert.ok(fs.readFileSync(path.join(scratch, 'bundle', 'consumer.css'), 'utf8').includes('.swm-modal-overlay'));
  console.log(`Package checks passed: tarball, zero runtime dependencies, CJS/ESM SSR imports, legacy paths, TypeScript and CSS bundling (${packed.size} bytes packed).`);
} finally {
  // Only remove the generated child of our fixed workspace scratch directory.
  const relative = path.relative(scratchRoot, scratch);
  if (relative && !relative.startsWith('..') && !path.isAbsolute(relative)) fs.rmSync(scratch, { recursive: true, force: true });
}
