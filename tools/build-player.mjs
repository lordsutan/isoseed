#!/usr/bin/env node
// Builds the standalone index.html player from index.template.html plus the
// exact scene/shapes code the CLI uses, so browser and CLI never drift.
//   node tools/build-player.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMES } from './scene.mjs';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');

const sceneCode = read('tools/scene.mjs')
  .replace(/export const THEMES = \{[\s\S]*?\n\};\n/, '')
  .replace(/^export /gm, '')
  .replace(/^\/\/.*\n/gm, '');
const shapesCode = read('tools/shapes.mjs')
  .replace(/^export /gm, '')
  .replace(/^\/\/.*\n/gm, '');

const html = read('index.template.html')
  .replace('/*__THEMES_JSON__*/', JSON.stringify(THEMES))
  .replace('//__CORE__', `${sceneCode}\n${shapesCode}`);

writeFileSync(new URL('index.html', root), html);
console.log(`Built index.html (${(html.length / 1024).toFixed(1)} KB)`);
