// IsoSeed scene model — deterministic procedural isometric rooms.
// Same seed = same room, in the browser player and the CLI.

export const THEMES = {
  cozy:   { wallL: '#e8dcc8', wallR: '#dcc9a8', floorA: '#c89b6d', floorB: '#bd8f5f', accent: '#b5522f', fabric: '#7d8c5c', wood: '#8a5a33' },
  mint:   { wallL: '#dcefe4', wallR: '#c4e2d2', floorA: '#d9c7a7', floorB: '#cdb691', accent: '#2f7d6b', fabric: '#e4a33c', wood: '#7a5230' },
  sunset: { wallL: '#f6ddc4', wallR: '#eec39b', floorA: '#b97a56', floorB: '#a96c4a', accent: '#c93b2e', fabric: '#38618c', wood: '#6e4525' },
  navy:   { wallL: '#2e3a52', wallR: '#24304a', floorA: '#8a6a4a', floorB: '#7c5f42', accent: '#e0a526', fabric: '#a63d40', wood: '#5d4028' },
  sakura: { wallL: '#f9e3e0', wallR: '#f2cfc9', floorA: '#dcc0a4', floorB: '#d0b08e', accent: '#c4506e', fabric: '#6b8f71', wood: '#86603c' },
};

export function hashSeed(value) {
  const text = String(value ?? 'isoseed');
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATALOG = [
  { kind: 'bed', w: 2, d: 3 },
  { kind: 'desk', w: 2, d: 1 },
  { kind: 'sofa', w: 3, d: 1 },
  { kind: 'shelf', w: 2, d: 1 },
  { kind: 'table', w: 2, d: 2 },
  { kind: 'plant', w: 1, d: 1 },
  { kind: 'lamp', w: 1, d: 1 },
  { kind: 'plant', w: 1, d: 1 },
];

export function buildScene(seed = 'cozy-1', themeName = null) {
  const rand = mulberry32(hashSeed(seed));
  const themeKeys = Object.keys(THEMES);
  const theme = themeName && THEMES[themeName] ? themeName : themeKeys[Math.floor(rand() * themeKeys.length)];
  const room = { w: 6, d: 6, wallH: 3.2 };
  const occupied = new Set();
  const items = [];
  const shuffled = [...CATALOG].sort(() => rand() - 0.5);
  // Always include one hero piece so the room reads as a room.
  const hero = shuffled.find((i) => ['bed', 'sofa', 'desk'].includes(i.kind));
  const queue = [hero, ...shuffled.filter((i) => i !== hero)];

  for (const item of queue) {
    if (items.length >= 6) break;
    let placed = false;
    for (let attempt = 0; attempt < 40 && !placed; attempt++) {
      const gx = Math.floor(rand() * (room.w - item.w + 1));
      const gy = Math.floor(rand() * (room.d - item.d + 1));
      const cells = [];
      for (let x = gx; x < gx + item.w; x++) for (let y = gy; y < gy + item.d; y++) cells.push(`${x},${y}`);
      if (cells.some((c) => occupied.has(c))) continue;
      cells.forEach((c) => occupied.add(c));
      items.push({ ...item, gx, gy, variant: Math.floor(rand() * 3) });
      placed = true;
    }
  }
  items.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

  const decor = {
    windowSide: rand() < 0.5 ? 'left' : 'right',
    windowAt: 1 + Math.floor(rand() * 3),
    posters: [0, 1].map(() => ({ side: rand() < 0.5 ? 'left' : 'right', at: Math.floor(rand() * 5), hue: Math.floor(rand() * 3) })),
    rug: { gx: 1 + Math.floor(rand() * 2), gy: 1 + Math.floor(rand() * 2), w: 3, d: 2 },
    cat: rand() < 0.65,
    catAt: { gx: 1 + Math.floor(rand() * 4), gy: 2 + Math.floor(rand() * 3) },
    stringLights: rand() < 0.5,
  };
  return { seed: String(seed), theme, palette: THEMES[theme], room, items, decor };
}
