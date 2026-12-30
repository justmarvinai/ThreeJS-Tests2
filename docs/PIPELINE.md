# Asset pipeline

```
recipe/*.js -> Blockbench (MCP) -> <id>.bbmodel + <id>.raw.glb + textures/ -> asset:build -> <id>.glb -> site
```

Nothing in `/src` changes when an asset is added. The site reads whatever is in `/library`.

## Add an asset

1. **Scaffold.** `npm run asset:new -- champions nerith "Nerith" --rarity epic --role control`
   Champions, monsters and bosses start from a working humanoid skeleton with idle, walk and run. Props, weapons and environments start from a static block.
2. **Design.** Edit `recipe/model.js` (geometry, materials), `recipe/rig.js` (cloth, colliders, floating parts), `recipe/anims.js` (clips). Vorhelion's recipe is the full example.
3. **Build in Blockbench** with the MCP tool `risky_eval`:
   ```js
   window.__fs = require('fs'); window.ASSET_DIR = '<repo>/library/champions/nerith';
   (0, eval)(__fs.readFileSync('<repo>/tools/blockbench/build.js', 'utf8')); BUILD_REPORT
   ```
   Wait until `BUILD_DONE` is a number. `'ERR ...'` means nothing usable was saved. A second build that starts too early is refused.
4. **Look at it** in Blockbench: `Forge.sheet({ views, file })` for angles, `Forge.animSheet(clip, times)` for motion, or the app itself.
5. **Export.** `npm run asset:build -- nerith`
6. **Effects.** Write `vfx.json` (reference below).
7. **Describe it.** Fill in `asset.json`: tagline, lore, stats, abilities with pixel icons, and `design` (palette, proportions, techniques).
8. **Check it on the site.** Every clip, front, side and back:
   ```
   node tools/pipeline/shots.mjs nerith attack@0.3,0.5,0.7 --views 25,155 --novfx --stage gallery
   node tools/pipeline/shots.mjs nerith ability1@0.4,1.2,1.8 --ability
   ```
9. **Card art.** `npm run asset:portrait -- nerith` with the dev server running. Framing comes from `portrait` and `banner` in `asset.json`.
10. `npm run asset:check`

**Editing by hand.** A `.bbmodel` can be changed in Blockbench. Export it again with `Forge.saveProject`, `Forge.exportTextures` and `Forge.exportGLB` (see the end of `build.js`), then run step 5. Running the recipe again overwrites hand edits.

## Files of one asset

| File | What | In Git |
| --- | --- | --- |
| `<id>.bbmodel` | Editable Blockbench source | yes |
| `<id>.glb` | Game-ready: one skinned mesh, one material, meshopt and WebP | yes |
| `<id>.raw.glb` | Blockbench's own export, input for `asset:build` | no |
| `textures/` | colour, normal, metal/glow/roughness | yes |
| `build.json` | Clip list and statistics, written by `asset:build` | yes |
| `asset.json` | Metadata | yes |
| `vfx.json` | Effects per clip | yes |
| `portrait.webp`, `banner.webp` | Card and spotlight art | yes |
| `recipe/` | How it was built | yes |

## asset.json

Required: `name`, `rarity`, `style`, `tagline`, `added`. Champions also need `faction` and `roles`. Values must exist in `library/taxonomy.json`; add new factions, styles or categories there and they appear as filters.

- `stage`: the environment shown first.
- `abilities[]`: `name`, `clip`, `kind`, `cooldown`, `text`, `icon` (rows of `#` and `.`). `kind` is Basic, Ability, Ultimate or Passive. A passive has no `clip` and no `cooldown`. How many each rarity needs is in `library/taxonomy.json` under `rarities`, and `asset:check` enforces it.
- `views`: camera presets `full`, `close`, `back` as `{ az, el, dist, y, x, fov }`. `az` 0 is the front. Left out, they are worked out from the model's size.
- `render.emissiveStrength`: how strongly glow textures shine. Needs `asset:build` again after a change.
- `design`: `palette`, `proportions`, `techniques`, `feedback`.

Clips named idle, walk, run, loop, fly or stun repeat. death and victory hold their last pose. Everything else plays once and returns to idle.

## vfx.json

```json
{ "always": [ ... ], "clips": { "attack": [ { "t": 0.62, "type": "ring", ... } ] } }
```

`t` is the clip time in seconds. Offsets are in metres and turn with the bone; **+Z is forward**. `flat: true` keeps an offset fixed in the world. `while: true` lasts as long as the clip. Entries in `always` run in every clip except those in `not`. Common fields: `bone`, `pos`, `dur`, `in`, `out`, `color`, `hot` (core colour), `glow`.

| Type | Does | Main fields |
| --- | --- | --- |
| `burst`, `stream`, `implode` | Cubes thrown out, flowing, or drawn in | `count` or `rate`, `shape` (ball, ring, line), `radius`, `speed`, `up`, `size`, `life`, `colors`, `fade`, `gravity`, `drag`, `swirl`, `turb`, `end`, `to`, `debris` |
| `trail` | Ribbon behind a blade | `from`, `bone`, `a`, `b`, `life` |
| `ring` | Shockwave, or a slash with `ground: false` | `r0`, `r1`, `width`, `wall`, `arc`, `rot`, `move` |
| `sigil` | Drawn circle on the ground | `radius`, `sweep`, `spin`, `eclipse` |
| `cracks` | Glowing broken ground | `radius`, `grow`, `cool` |
| `pillars`, `beam` | Columns of light, or a line between two points | `count`, `ring`, `height`, `width`, `rise`, `stagger`, `turn`; `to`, `toPos` |
| `orb` | Sun or black sun with corona | `radius` or `r0`/`r1`, `reach`, `dark`, `rays`, `front`, `pulse` |
| `spikes` | Shards rising from the ground | `count`, `arc`, `radius`, `height`, `wave` |
| `flash` | Point light, and screen flash with `screen` | `intensity`, `distance`, `screen` |
| `world`, `emissive`, `time` | Darken the stage, brighten the body, slow time | `dim`, `to`, `scale` |
| `camera`, `shake` | Ability shot, camera shake | `az`, `el`, `dist`, `at`, `fov`, `roll`; `amp` |

Easy to get wrong:

- `world.dim` is the brightness that is **left**, not the amount removed. 0.15 is nearly black.
- With `flat: true` the champion's right hand is at **negative** `x`. On a bone, offsets follow the bone.
- A `ring` lies flat. `rot: [0, 0, 0]` with `ground: false` stands it up facing forward, and `move` pushes it on.
- Orbs, streams and lights shrink with the scale of their bone, so a flame scaled to nothing takes its light with it.
- Point lights stay low: intensity 2 to 4 for lights that never stop, 10 to 38 for hits.

## Blockbench toolkit notes

- `forge.js` painters: flat, plate, gilt, cloth, scale, carved, glow, leather, wrap, wood, quilt, weave, fur, patina. For a pattern that runs across many boxes (a wing), use the `paint` option and work from `p.pos`. See Velisande's recipe.
- The atlas may have any size. Blockbench pads textures to a power of two on export; `asset:build` undoes that.
- `ao: 'none'` on a bone keeps scarves, lanterns and upper arms free of baked shadow.
- `F.rig({ edged: true })`: the weapon's +Z is the striking side and never turns round. `rw: 1` in a pose keeps a weapon where it is while the body leans; use it for staffs and long weapons.
- Hide a part with `s: { bone: [.001, .001, .001] }`.
- When an elbow crosses the line of the weapon, the hand flips within one frame. `asset:build` repairs what happens between the frames (`tools/pipeline/flips.mjs`), but a pose that keeps the elbow on one side is better. `node tools/pipeline/flips.mjs <id>` lists what is left.
- In Node scripts never put recipe code into the second argument of `String.replace`: `$'` has a special meaning there.

## Drafts

An asset without a GLB and without a `build.json` is a draft. It is skipped with a warning and does not block the site.

## Performance

The user's PC got hot and loud, so the graphics load is a requirement, not a detail.

- The viewer draws at most 60 frames per second, 30 when the window is not in focus or nobody has touched it for a minute, and none when it is off screen (`FULL`, `CALM` and `REST` in `src/viewer/viewer.ts`).
- The sky's noise is baked once per stage (`src/viewer/sky.ts`). Do not put animated noise back into the sky shader.
- Budget: at most 4 ms of graphics time per frame at 3440 x 1300 on the RTX 5060 Ti. `await __viewer.gpuMs()` in the browser console measures it.
- Anything a model loads must be freed in `AssetModel.dispose()`. After switching through all champions twice, `__viewer.renderer.info.memory.textures` must not keep growing.

Measured on that PC at 3440 pixels wide, 180 Hz screen (share of the graphics card used by the site, power of the whole card):

| | Share | Power |
| --- | --- | --- |
| Before | 54 to 58 % at about 110 fps | 121 to 128 W |
| Now, in use | 16 to 20 % at 60 fps | 56 to 79 W |
| Now, resting | 8 to 10 % at 30 fps | 44 to 55 W |
| Off screen | 0 % | 48 W |

Other programs were running, so compare the shares rather than the watts.

## Stages

One JSON file per environment in `library/stages/`. Copy one, change it, and it shows up in the switcher. `set` places pieces of the stage kit (`dais`, `column`, `column_broken`, `sunring`, `rubble`, `brazier`, `banner`, `slab_a`, `slab_b`). Limits: 3 `lights`, 2 `points`. More would cost every visitor frame rate.

The kit is a Blockbench model too: `library/environments/_stage-kit/`. Folders that start with `_` are never listed on the site.

## Hosting limits

Vercel Hobby, checked 2026-12-30 on https://vercel.com/docs/limits and https://vercel.com/docs/plans/hobby:

- 100 GB transfer and 1 million requests a month
- 100 deployments a day, 45 minutes per build
- 100 MB per upload with the Vercel CLI. Deploying from Git avoids that limit
- `.glb` is not compressed by Vercel, so the pipeline does it

A first visit to a champion page is about 2 MB, so 100 GB is roughly 50,000 first visits. Returning visitors load almost nothing, because asset files carry a hash in their name and are cached for a year. The library build warns above 2.5 MB per asset and 80 MB in total. If the library outgrows that, move GLBs to object storage and change the URLs in `build-library.mjs`.

The free plan is for personal or non-commercial use only (section 4 of https://vercel.com/legal/terms, dated 2026-10-19). Move to Pro before the project earns money.
