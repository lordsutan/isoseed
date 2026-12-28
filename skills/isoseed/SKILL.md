---
name: isoseed
description: Generate procedural isometric rooms from seeds and render SVG galleries with IsoSeed. Use when a game, story, stream, or social post needs cozy room art, background scenes, or a set of varied interiors without drawing or image-generation costs.
---

# IsoSeed

Generate isometric rooms from seeds. Deterministic: same seed + theme =
identical room, in the browser player and the Node CLI.

## Workflow

1. **Pick a mood, then seeds.** Themes: `cozy`, `mint`, `sunset`, `navy`
   (night), `sakura`. Name seeds after the place (`hero-bedroom`,
   `cafe-corner`, `boss-lair`) so the set is reproducible. Leave the theme
   unset when you want the seed to surprise you.
2. **Render a gallery, not one room:**
   `node tools/isoseed.mjs gallery --count 12 --seed home --out-dir out/`
   Then choose the best few — generation is free, taste is the job.
3. **Check the scene JSON** when composition matters (e.g. you need a bed,
   or no cat): `node tools/isoseed.mjs scene --seed hero-bedroom`
   lists furniture, theme, window side, and whether the cat showed up.
   If a must-have piece is missing, change the seed, not the code.
4. **Deliver** the SVGs (or PNGs from the player), the seeds, and the theme.
   Mention rooms are generated, MIT-licensed code, art is the user's.

## Rules

- Don't promise a specific furniture piece from a seed you haven't checked
  with the `scene` command.
- Keep the seed list with the delivered art; without seeds the rooms can't
  be reproduced or extended.
- IsoSeed rooms are flat-shaded illustrations, not 3D models — say so if the
  user needs actual 3D assets.
