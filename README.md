# IsoSeed

**A cozy isometric room generated from a seed — one HTML file, export PNG/SVG.**

Type a seed, get a room: furniture placed without overlaps, a rug, window
light, posters, string lights, and — about two times out of three — a cat.
The same seed always builds the same room, in the browser and from the CLI,
because both run the same deterministic scene code.

Ships with an agent skill, so Claude Code / Codex / Cursor can furnish rooms
for a game, a story, or a stream overlay and render a whole gallery.

**▶ [Try the live demo](https://lordsutan.github.io/isoseed/)** — type a seed, move in, export PNG/SVG.

## Quick start

Open `index.html` in a browser. Try seeds, click the thumbnail rooms to move
in, export PNG or SVG. Share links carry the recipe:
`?seed=cozy-1&theme=navy` always builds that room.

Or serve it:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Themes: `cozy`, `mint`, `sunset`, `navy`, `sakura` — or let the seed pick.

## CLI

Zero dependencies, Node 18+:

```bash
node tools/isoseed.mjs render --seed cozy-1 --out room.svg
node tools/isoseed.mjs render --seed cozy-1 --theme navy --out room.svg
node tools/isoseed.mjs gallery --count 12 --seed home --out-dir out/
node tools/isoseed.mjs scene --seed cozy-1     # the room as JSON
npm test
```

## How it works

`tools/scene.mjs` turns a seed into a room plan (theme, furniture placement
on a 6×6 grid with no overlaps, window, posters, rug, cat).
`tools/shapes.mjs` turns the plan into a flat shape list — isometric boxes
with three shaded faces, circles, ellipses, lines. The browser draws the
shapes on canvas; the CLI serializes the same shapes to SVG.
`tools/build-player.mjs` assembles the standalone `index.html` from the
template plus that exact code, so the two can never drift apart.

## Use it with a coding agent

`skills/isoseed/SKILL.md` teaches an agent the workflow: pick seeds and
themes for a mood, render a gallery, check the scene JSON, and hand over
SVGs plus the seeds that made them.

## Limitations

- One room size (6×6) and a fixed furniture catalog for now.
- SVG/PNG export only; no animation yet.

## Roadmap

- [ ] More furniture: piano, aquarium, fireplace, bunk bed
- [ ] Room sizes and L-shaped floors
- [ ] Day/night cycle export (same seed, four times of day)
- [ ] Animated export: cat tail, string-light twinkle, WebM

## License

MIT — see [LICENSE](LICENSE). Rooms you generate are yours.
