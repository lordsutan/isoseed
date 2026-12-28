#!/usr/bin/env node
// IsoSeed CLI — zero dependencies, Node 18+.
//   node tools/isoseed.mjs render --seed cozy-1 --out room.svg
//   node tools/isoseed.mjs render --seed cozy-1 --theme navy --out room.svg
//   node tools/isoseed.mjs scene --seed cozy-1
//   node tools/isoseed.mjs gallery --count 12 --seed home --out-dir out/
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildScene, THEMES } from './scene.mjs';
import { sceneToShapes, shapesToSvg } from './shapes.mjs';

const [command, ...rest] = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = rest.indexOf(name);
  return i === -1 ? fallback : rest[i + 1];
};
const seed = flag('--seed', 'cozy-1');
const theme = flag('--theme', null);
if (theme && !THEMES[theme]) {
  console.error(`Unknown theme "${theme}". Themes: ${Object.keys(THEMES).join(', ')}`);
  process.exit(2);
}

if (command === 'scene') {
  console.log(JSON.stringify(buildScene(seed, theme), null, 2));
} else if (command === 'render') {
  const scene = buildScene(seed, theme);
  const out = flag('--out', `${seed}.svg`);
  writeFileSync(out, shapesToSvg(sceneToShapes(scene)));
  console.log(`Wrote ${out} (seed "${seed}", theme ${scene.theme}, ${scene.items.length} furniture pieces)`);
} else if (command === 'gallery') {
  const count = Number(flag('--count', '12'));
  const outDir = flag('--out-dir', 'out');
  mkdirSync(outDir, { recursive: true });
  for (let i = 1; i <= count; i++) {
    const itemSeed = `${seed}-${i}`;
    const scene = buildScene(itemSeed, theme);
    const out = join(outDir, `${itemSeed}.svg`);
    writeFileSync(out, shapesToSvg(sceneToShapes(scene)));
    console.log(`Wrote ${out} (theme ${scene.theme})`);
  }
} else {
  console.error('Usage: isoseed.mjs render|scene|gallery [--seed x] [--theme cozy|mint|sunset|navy|sakura] [--out file.svg] [--count n --out-dir dir]');
  process.exit(2);
}
