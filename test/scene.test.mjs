import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildScene, THEMES } from '../tools/scene.mjs';
import { sceneToShapes, shapesToSvg } from '../tools/shapes.mjs';

test('same seed builds the identical room, different seed differs', () => {
  assert.deepEqual(buildScene('cozy-1'), buildScene('cozy-1'));
  assert.notDeepEqual(buildScene('cozy-1').items, buildScene('cozy-2').items);
});

test('furniture stays inside the room and never overlaps', () => {
  for (let i = 0; i < 60; i++) {
    const scene = buildScene(`room-${i}`);
    const cells = new Set();
    assert.ok(scene.items.length >= 3, `room-${i} has furniture`);
    for (const item of scene.items) {
      assert.ok(item.gx >= 0 && item.gy >= 0);
      assert.ok(item.gx + item.w <= scene.room.w && item.gy + item.d <= scene.room.d);
      for (let x = item.gx; x < item.gx + item.w; x++) {
        for (let y = item.gy; y < item.gy + item.d; y++) {
          const key = `${x},${y}`;
          assert.ok(!cells.has(key), `overlap at ${key} in room-${i}`);
          cells.add(key);
        }
      }
    }
  }
});

test('every theme renders a complete SVG', () => {
  for (const theme of Object.keys(THEMES)) {
    const svg = shapesToSvg(sceneToShapes(buildScene('theme-test', theme)));
    assert.ok(svg.startsWith('<svg'), theme);
    assert.ok(svg.includes('</svg>'), theme);
    assert.ok((svg.match(/<polygon/g) || []).length > 60, `${theme} has a furnished room`);
  }
});

test('player embeds the same themes as the CLI (no drift)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script type="application\/json" id="themes">([\s\S]*?)<\/script>/);
  assert.ok(match, 'themes JSON block exists in index.html');
  assert.deepEqual(JSON.parse(match[1]), THEMES);
});
