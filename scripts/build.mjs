import { existsSync } from 'node:fs';
import { build, context } from 'esbuild';
import { transformAsync } from '@babel/core';
import linker from '@angular/compiler-cli/linker/babel';
import { execFileSync } from 'node:child_process';
import { copyFile, readFile, mkdir, writeFile, watch } from 'node:fs/promises';

const serve = process.argv.includes('--serve');
const outdir = serve ? '.preview' : 'html';
const cache = new Map();
const options = {
  entryPoints: { main: '.compiled/main.js', styles: 'src/styles.css' },
  conditions: ['style'], bundle: true, outdir, minify: !serve, target: 'chrome105',
  define: serve ? { ngJitMode: 'false' } : { ngDevMode: 'false', ngJitMode: 'false' },
  legalComments: 'external',
  loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
  assetNames: 'assets/[name]',
  plugins: [{
    name: 'material-colours',
    setup(builder) {
      builder.onLoad({ filter: /purple-green\.css$/ }, async ({ path }) => {
        const css = await readFile(path, 'utf8');
        const contents = css
          .replaceAll('#69f0ae', 'var(--accent)')
          .replace(/rgba\(105,\s*240,\s*174,\s*([\d.]+)\)/g, 'rgb(var(--accent-rgb) / $1)')
          .replace(/#(?:81c784|43a047|a5d6a7)\b/g, 'var(--accent)')
          .replaceAll('#424242', 'var(--panel)')
          .replaceAll('#303030', 'var(--background)');
        return { contents, loader: 'css' };
      });
    }
  }, {
    name: 'angular-linker',
    setup(builder) {
      builder.onLoad({ filter: /\.mjs$/ }, async ({ path }) => {
        if (cache.has(path)) return cache.get(path);
        const source = await readFile(path, 'utf8');
        if (!source.includes('ɵɵngDeclare')) return;
        const result = await transformAsync(source, {
          filename: path, plugins: [linker], babelrc: false, configFile: false, compact: true
        });
        const linked = { contents: result.code, loader: 'js' };
        cache.set(path, linked);
        return linked;
      });
    }
  }]
};

await mkdir(outdir, { recursive: true });
const ctx = serve ? await context(options) : null;
async function compile() {
  execFileSync(process.execPath, ['node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js', '-p', 'tsconfig.json'], { stdio: 'inherit' });
  if (ctx) await ctx.rebuild();
  else await build(options);
  let html = await readFile('src/index.html', 'utf8');
  if (serve && existsSync('preview.local.jpg')) {
    await copyFile('preview.local.jpg', outdir + '/preview.local.jpg');
    html = html.replace('<body>', '<body style="--preview-image:url(./preview.local.jpg)">');
  }
  await writeFile(outdir + '/index.html', html);
  const config = outdir + '/config.json';
  if (serve || !existsSync(config) || process.argv.includes('--reset-config')) {
    await copyFile('src/config.json', config);
  }
  const angular = await readFile('scripts/angular-license.txt', 'utf8');
  const notices = [angular];
  for (const pkg of ['@ngneat/hot-toast', '@ngneat/overview']) {
    const info = JSON.parse(await readFile('node_modules/' + pkg + '/package.json', 'utf8'));
    if (info.license !== 'MIT') throw new Error('Check licence for ' + pkg);
    notices.push(pkg + ' ' + info.version + ' — MIT\n' +
      'Copyright (c) ' + pkg + ' contributors\n\n' + angular.slice(angular.indexOf('Permission is hereby granted')));
  }
  for (const file of ['kuzzle-sdk/LICENSE.md', '@fortawesome/fontawesome-free/LICENSE.txt','@fontsource/roboto/LICENSE',
    'bootstrap/LICENSE','perfect-scrollbar/LICENSE','@angular/cdk/LICENSE','@angular/material/LICENSE','rxjs/LICENSE.txt','zone.js/LICENSE','tslib/LICENSE.txt']) {
    notices.push(file + '\n' + await readFile('node_modules/' + file, 'utf8'));
  }
  await writeFile(outdir + '/NOTICE.txt', notices.join('\n\n'));
  console.log('Built ' + outdir + '/index.html');
}
await compile();
if (ctx) {
  const { port } = await ctx.serve({ servedir: outdir, host: '127.0.0.1', port: 4200 });
  console.log('Preview http://127.0.0.1:' + port + '/  •  Refresh after rebuild');
  let timer, pending = Promise.resolve();
  for await (const event of watch('src', { recursive: true })) {
    clearTimeout(timer);
    timer = setTimeout(() => { pending = pending.then(compile).catch(console.error); }, 150);
  }
}
