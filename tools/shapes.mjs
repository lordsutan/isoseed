// Scene -> flat shape list. The browser draws these on canvas, the CLI
// serializes them to SVG — same room either way.
const TILE_W = 64, TILE_H = 32, Z = 34;
export const VIEW = { width: 820, height: 430, ox: 410, oy: 138 };

export function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v) => Math.max(0, Math.min(255, Math.round(v * factor)));
  const r = channel(n >> 16), g = channel((n >> 8) & 255), b = channel(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function project(gx, gy, z = 0) {
  return [VIEW.ox + (gx - gy) * (TILE_W / 2), VIEW.oy + (gx + gy) * (TILE_H / 2) - z * Z];
}
const poly = (points, fill, opacity) => ({ type: 'poly', points, fill, ...(opacity ? { opacity } : {}) });
const circle = (cx, cy, r, fill, opacity) => ({ type: 'circle', cx, cy, r, fill, ...(opacity ? { opacity } : {}) });
const ellipse = (cx, cy, rx, ry, fill, opacity) => ({ type: 'ellipse', cx, cy, rx, ry, fill, ...(opacity ? { opacity } : {}) });
const line = (points, stroke, width = 2) => ({ type: 'line', points, stroke, width });

function box(shapes, gx, gy, w, d, z0, h, color) {
  const top = [project(gx, gy, z0 + h), project(gx + w, gy, z0 + h), project(gx + w, gy + d, z0 + h), project(gx, gy + d, z0 + h)];
  const left = [project(gx, gy + d, z0), project(gx + w, gy + d, z0), project(gx + w, gy + d, z0 + h), project(gx, gy + d, z0 + h)];
  const right = [project(gx + w, gy, z0), project(gx + w, gy + d, z0), project(gx + w, gy + d, z0 + h), project(gx + w, gy, z0 + h)];
  shapes.push(poly(left, shade(color, 0.78)), poly(right, shade(color, 0.6)), poly(top, shade(color, 1.08)));
}

function wallQuad(side, at, span, z0, z1) {
  if (side === 'left') return [project(0, at, z0), project(0, at + span, z0), project(0, at + span, z1), project(0, at, z1)];
  return [project(at, 0, z0), project(at + span, 0, z0), project(at + span, 0, z1), project(at, 0, z1)];
}

function drawItem(shapes, item, pal) {
  const { gx, gy, w, d, kind, variant } = item;
  if (kind === 'bed') {
    box(shapes, gx, gy, w, d, 0, 0.42, pal.wood);
    box(shapes, gx + 0.08, gy + 0.08, w - 0.16, d - 0.16, 0.42, 0.22, '#f3ead9');
    box(shapes, gx + 0.08, gy + d * 0.38, w - 0.16, d * 0.54, 0.64, 0.1, variant === 1 ? pal.fabric : pal.accent);
    box(shapes, gx + 0.25, gy + 0.18, w - 0.5, 0.55, 0.64, 0.16, '#fffaf0');
    box(shapes, gx, gy - 0.02, w, 0.14, 0, 1.0, shade(pal.wood, 0.85));
  } else if (kind === 'desk') {
    box(shapes, gx, gy, w, d, 0.72, 0.1, pal.wood);
    for (const [lx, ly] of [[0.08, 0.08], [w - 0.2, 0.08], [0.08, d - 0.2], [w - 0.2, d - 0.2]]) box(shapes, gx + lx, gy + ly, 0.12, 0.12, 0, 0.72, shade(pal.wood, 0.8));
    box(shapes, gx + 0.45, gy + 0.18, 0.95, 0.1, 0.82, 0.62, '#22262e');
    const [sx, sy] = project(gx + 0.92, gy + 0.3, 1.12);
    shapes.push(poly([[sx - 26, sy - 12], [sx + 4, sy - 27], [sx + 4, sy + 9], [sx - 26, sy + 24]], pal.accent, 0.85));
    box(shapes, gx + 0.55, gy + 0.55, 0.7, 0.3, 0.82, 0.05, '#333a45');
  } else if (kind === 'sofa') {
    box(shapes, gx, gy + 0.15, w, d - 0.15, 0.18, 0.42, pal.fabric);
    box(shapes, gx, gy, w, 0.28, 0.18, 0.85, shade(pal.fabric, 0.9));
    box(shapes, gx, gy + 0.1, 0.32, d - 0.1, 0.18, 0.68, shade(pal.fabric, 0.82));
    box(shapes, gx + w - 0.32, gy + 0.1, 0.32, d - 0.1, 0.18, 0.68, shade(pal.fabric, 0.82));
    box(shapes, gx + 0.45, gy + 0.42, 0.62, 0.5, 0.6, 0.14, pal.accent);
    box(shapes, gx + w - 1.1, gy + 0.42, 0.62, 0.5, 0.6, 0.14, shade(pal.accent, 1.25));
  } else if (kind === 'shelf') {
    box(shapes, gx, gy, w, 0.42, 0, 1.9, pal.wood);
    const bookColors = [pal.accent, pal.fabric, '#38618c', '#e0a526', '#7d4a6b'];
    for (let shelf = 0; shelf < 3; shelf++) {
      const z = 0.35 + shelf * 0.52;
      for (let b = 0; b < 6; b++) {
        if ((b + shelf + variant) % 5 === 4) continue;
        box(shapes, gx + 0.14 + b * 0.29, gy + 0.3, 0.2, 0.14, z, 0.36, bookColors[(b + shelf) % bookColors.length]);
      }
    }
  } else if (kind === 'table') {
    box(shapes, gx, gy, w, d, 0.62, 0.1, pal.wood);
    for (const [lx, ly] of [[0.1, 0.1], [w - 0.22, 0.1], [0.1, d - 0.22], [w - 0.22, d - 0.22]]) box(shapes, gx + lx, gy + ly, 0.12, 0.12, 0, 0.62, shade(pal.wood, 0.8));
    const [mx, my] = project(gx + w * 0.68, gy + d * 0.4, 0.72);
    shapes.push(ellipse(mx, my, 11, 6, pal.accent), ellipse(mx, my - 5, 10, 5, shade(pal.accent, 1.2)));
    box(shapes, gx + 0.3, gy + 0.5, 0.62, 0.45, 0.72, 0.07, pal.fabric);
  } else if (kind === 'plant') {
    box(shapes, gx + 0.22, gy + 0.22, 0.56, 0.56, 0, 0.5, '#b5522f');
    const [cx, cy] = project(gx + 0.5, gy + 0.5, 0.5);
    const greens = ['#4a7c43', '#5d9153', '#3c6b38'];
    [[0, -34, 24], [-20, -20, 18], [20, -22, 19], [-8, -48, 17], [12, -46, 15]].forEach(([dx, dy, r], i) =>
      shapes.push(circle(cx + dx, cy + dy, r, greens[(i + variant) % 3])));
  } else if (kind === 'lamp') {
    const [cx, cy] = project(gx + 0.5, gy + 0.5, 0);
    shapes.push(ellipse(cx, cy, 17, 8, '#333a45'));
    shapes.push(line([[cx, cy], [cx, cy - 74]], '#333a45', 4));
    shapes.push(circle(cx, cy - 86, 34, '#ffd98a', 0.35));
    shapes.push(poly([[cx - 13, cy - 104], [cx + 13, cy - 104], [cx + 22, cy - 68], [cx - 22, cy - 68]], pal.accent));
  }
}

export function sceneToShapes(scene) {
  const pal = scene.palette, { room, decor } = scene;
  const shapes = [];
  // walls
  shapes.push(poly([project(0, 0, 0), project(0, room.d, 0), project(0, room.d, room.wallH), project(0, 0, room.wallH)], pal.wallL));
  shapes.push(poly([project(0, 0, 0), project(room.w, 0, 0), project(room.w, 0, room.wallH), project(0, 0, room.wallH)], pal.wallR));
  // window
  shapes.push(poly(wallQuad(decor.windowSide, decor.windowAt, 1.7, 1.25, 2.75), '#bfe3f2'));
  shapes.push(poly(wallQuad(decor.windowSide, decor.windowAt + 0.82, 0.07, 1.25, 2.75), '#fffaf0'));
  shapes.push(poly(wallQuad(decor.windowSide, decor.windowAt, 1.7, 1.96, 2.03), '#fffaf0'));
  const [sunX, sunY] = decor.windowSide === 'left'
    ? project(0, decor.windowAt + 0.45, 2.4) : project(decor.windowAt + 0.45, 0, 2.4);
  shapes.push(circle(sunX, sunY, 13, '#ffd166'));
  // posters
  const posterColors = [pal.accent, pal.fabric, '#38618c'];
  decor.posters.forEach((p) => {
    shapes.push(poly(wallQuad(p.side, p.at + 0.18, 0.72, 1.55, 2.5), '#fffaf0'));
    shapes.push(poly(wallQuad(p.side, p.at + 0.28, 0.52, 1.68, 2.36), posterColors[p.hue]));
  });
  // floor tiles
  for (let gx = 0; gx < room.w; gx++) for (let gy = 0; gy < room.d; gy++) {
    shapes.push(poly([project(gx, gy), project(gx + 1, gy), project(gx + 1, gy + 1), project(gx, gy + 1)],
      (gx + gy) % 2 ? pal.floorA : pal.floorB));
  }
  // rug
  const r = decor.rug;
  shapes.push(poly([project(r.gx, r.gy, 0.02), project(r.gx + r.w, r.gy, 0.02), project(r.gx + r.w, r.gy + r.d, 0.02), project(r.gx, r.gy + r.d, 0.02)], shade(pal.accent, 1.15)));
  shapes.push(poly([project(r.gx + 0.25, r.gy + 0.25, 0.03), project(r.gx + r.w - 0.25, r.gy + 0.25, 0.03), project(r.gx + r.w - 0.25, r.gy + r.d - 0.25, 0.03), project(r.gx + 0.25, r.gy + r.d - 0.25, 0.03)], shade(pal.fabric, 1.2)));
  // furniture
  scene.items.forEach((item) => drawItem(shapes, item, pal));
  // cat
  if (decor.cat) {
    const [cx, cy] = project(decor.catAt.gx + 0.5, decor.catAt.gy + 0.5, 0.05);
    shapes.push(ellipse(cx, cy, 26, 13, '#3a3a42'));
    shapes.push(circle(cx + 24, cy - 9, 12, '#3a3a42'));
    shapes.push(poly([[cx + 16, cy - 18], [cx + 20, cy - 29], [cx + 25, cy - 19]], '#3a3a42'));
    shapes.push(poly([[cx + 27, cy - 19], [cx + 33, cy - 28], [cx + 35, cy - 16]], '#3a3a42'));
    shapes.push(circle(cx + 28, cy - 10, 2.2, '#ffd166'));
    shapes.push(line([[cx - 24, cy], [cx - 42, cy - 8], [cx - 46, cy - 22]], '#3a3a42', 5));
  }
  // string lights along both walls
  if (decor.stringLights) {
    for (const side of ['left', 'right']) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const at = (i / 24) * 6;
        const sag = Math.sin((i / 24) * Math.PI * 3) * 0.16;
        pts.push(side === 'left' ? project(0, at, 3.0 - Math.abs(sag)) : project(at, 0, 3.0 - Math.abs(sag)));
      }
      shapes.push(line(pts, '#5c5648', 1.6));
      for (let i = 1; i < 12; i++) {
        const [x, y] = pts[i * 2];
        shapes.push(circle(x, y + 5, 4.5, i % 2 ? '#ffd166' : pal.accent));
      }
    }
  }
  return shapes;
}

export function shapesToSvg(shapes, background = '#f4efe6') {
  const fmt = (n) => Math.round(n * 10) / 10;
  const body = shapes.map((s) => {
    const opacity = s.opacity ? ` opacity="${s.opacity}"` : '';
    if (s.type === 'poly') return `<polygon points="${s.points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}" fill="${s.fill}"${opacity}/>`;
    if (s.type === 'circle') return `<circle cx="${fmt(s.cx)}" cy="${fmt(s.cy)}" r="${s.r}" fill="${s.fill}"${opacity}/>`;
    if (s.type === 'ellipse') return `<ellipse cx="${fmt(s.cx)}" cy="${fmt(s.cy)}" rx="${s.rx}" ry="${s.ry}" fill="${s.fill}"${opacity}/>`;
    if (s.type === 'line') return `<polyline points="${s.points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}" fill="none" stroke="${s.stroke}" stroke-width="${s.width}" stroke-linecap="round"/>`;
    return '';
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.width}" height="${VIEW.height}" viewBox="0 0 ${VIEW.width} ${VIEW.height}">\n<rect width="100%" height="100%" fill="${background}"/>\n${body}\n</svg>\n`;
}
