import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');
const html = read('html/index.html');
const css = read('html/styles.css');
const js = read('html/main.js');
const lua = read('client.lua');
const manifest = read('fxmanifest.lua');
const name = JSON.parse(read('package.json')).name;

assert.equal(name, 'tmc-nui-boilerplate');
assert(html.includes('<title>' + name + '</title>'));
assert(manifest.includes("name '" + name + "'"));
assert(!html.includes('https://'));
assert(!html.includes('preview.local'));
assert(!css.includes('preview.local'));
for (const tag of ['ui-controls', 'ui-checklist', 'ui-timer', 'ui-countdown', 'dev-menu']) {
  assert(js.includes(tag), tag);
}
for (const [, file] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
  assert(existsSync('html/' + file), file);
}
for (const [, file] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
  if (!file.startsWith('data:')) assert(existsSync('html/' + file), file);
}
for (const action of ['ready', 'save', 'dismiss', 'start', 'saveNotice']) {
  assert(lua.includes("RegisterNUICallback('" + action + "'") && js.includes('"' + action + '"'), action);
}
for (const selector of ['.ps__thumb-y', '.hot-toast-bar-base', '.mat-mdc-card', '.fa-list-check']) {
  assert(css.includes(selector), selector);
}
const config = JSON.parse(read('html/config.json'));
assert(manifest.includes("'html/config.json'"));
assert(!/#(?:69f0ae|7b1fa2|424242|303030)|rgba?\(105,\s*240,\s*174/i.test(css));
for (const key of ['accent', 'background', 'panel']) {
  assert(/^#?(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(config.theme[key].trim()), 'Check theme.' + key);
}
for (const key of ['notifications', 'showTimer', 'animations', 'kuzzle']) {
  assert.equal(typeof config[key], 'boolean', 'Check ' + key);
}
assert(js.includes('kuzzleReady'));
assert(lua.includes("exports('OpenControls'"));
assert(css.includes('--mat-select-panel-background-color:var(--panel)'));
assert(css.includes('--mat-menu-container-color:var(--panel)'));
const notices = read('html/NOTICE.txt');
for (const pkg of ['kuzzle-sdk', '@fontsource/roboto', '@fortawesome/fontawesome-free', '@ngneat/hot-toast',
  '@ngneat/overview', 'bootstrap', 'perfect-scrollbar', '@angular/material', 'rxjs', 'zone.js', 'tslib']) {
  assert(notices.includes(pkg), 'Missing licence for ' + pkg);
}
for (const asset of readdirSync('html/assets')) {
  assert(/\.(woff2?|ttf)$/.test(asset), 'Unexpected asset ' + asset);
  assert(css.includes('assets/' + asset), 'Unused asset ' + asset);
}
assert(js.includes('GetParentResourceName'));
console.log('Name, built assets, theme and callback contracts passed.');
