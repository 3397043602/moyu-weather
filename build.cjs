'use strict';

// Run with Node.js 18+ to rebuild the standalone page from this checkout.
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const { modes, demo } = require('./design.js');

const assets = require('./assets.json');
const output = path.join(__dirname, 'index.html');
const text = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const source = file => text(path.join(__dirname, file));

function asset(file, mime) {
  const bytes = assets[file];
  if (!bytes) throw new Error('Missing asset: ' + file);
  return 'data:' + mime + ';base64,' + bytes;
}
const image = name => asset('art/' + name + '.webp', 'image/webp');

let html = source('page.html');
function insert(marker, content) {
  if (!html.includes(marker)) throw new Error('Missing template marker ' + marker);
  // A callback preserves literal $ sequences in embedded JavaScript and CSS.
  html = html.replace(marker, () => content);
}

insert('/*FONTS*/', ['MoyuTime', 'MoyuInk'].map(name => {
  const url = asset('fonts/' + name + '.woff2', 'font/woff2');
  return `@font-face{font-family:${name};font-display:swap;src:url('${url}') format('woff2')}`;
}).join('\n'));
insert('/*STYLE*/', source('style.css'));

insert('<!--THUMBS-->', modes.map((mode, i) => {
  const [weather, , title] = demo[mode];
  const thumbnail = image('s-' + mode);
  return `<button class="thumb" data-mode="${mode}" data-tip="${title}" aria-label="${title}，${weather}，快捷键 ${i + 1}"><img alt="" draggable="false" src="${thumbnail}"></button>`;
}).join('\n'));

const keys = ['icons', ...modes.flatMap(mode => ['w-' + mode, 'p-' + mode])];
const images = Object.fromEntries(keys.map(key => [key, image(key)]));
insert('/*IMAGES*/', 'const imageData=' + JSON.stringify(images) + ';');
for (const [marker, file] of Object.entries({
  DESIGN: 'design.js', FX: 'effects.js', APP: 'app.js',
})) {
  insert('/*' + marker + '*/', source(file) + '\n;');
}

const licenses = ['Bodoni-OFL.txt', 'Kai-OFL.txt']
  .map(name => text(path.join(__dirname, name)))
  .join('\n').replaceAll('--', '- -');
insert('<!--LICENCES-->', '<!--\nMoyuTime / MoyuInk • subset web fonts\n' + licenses + '\n-->');

// Check the combined script before replacing the existing page.
const script = html.match(/<script>([\s\S]*?)<\/script>/);
if (!script) throw new Error('Missing inline script in src/page.html');
new Script(script[1], { filename: 'index.html' });
fs.writeFileSync(output, html, 'utf8');
console.log('Built', output, '(' + Buffer.byteLength(html) + ' bytes)');
