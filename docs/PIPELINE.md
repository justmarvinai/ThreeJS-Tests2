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
   `--ability` uses the clip's own camera and ignores `--views`. For side and back shots leave it out.
9. **Card art.** `npm run asset:portrait -- nerith` with the dev server running. One at a time, and not while anything else writes to `/library`: every change there reloads the page. Framing comes from `portrait` and `banner` in `asset.json`.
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
- `views`: camera presets `full`, `close`, `back` as `{ az, el, dist, y, x, fov }`. `az` 0 is the front. Left out, they are worked out from the model's size. The free camera goes no further than 16 m, or 2.55 times the champion's height if that is more; a larger `dist` is cut to that.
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
| `burst`, `stream`, `implode` | Cubes thrown out, flowing, or drawn in | `count` or `rate`, `shape` (ball, ring, line, box with half sizes in `box: [x, y, z]`), `radius`, `dir` with `spread` (0 = one line, 1 = all around), `speed`, `up`, `size`, `life`, `colors`, `fade`, `gravity`, `drag`, `swirl`, `turb`, `end`, `to`, `debris` |
| `trail` | Ribbon behind a blade | `from`, `bone`, `a`, `b`, `life` |
| `ring` | Shockwave, or a slash with `ground: false` | `r0`, `r1`, `width`, `wall`, `arc`, `rot`, `move` |
| `sigil` | Drawn circle on the ground | `radius`, `sweep`, `spin`, `eclipse` |
| `cracks` | Glowing broken ground | `radius`, `grow`, `cool` |
| `pillars`, `beam` | Columns of light, or a line between two points | `count`, `ring`, `height`, `width`, `rise`, `stagger`, `turn`; `to`, `toPos` |
| `orb` | Sun or black sun with corona | `radius` or `r0`/`r1`, `reach`, `dark`, `rays`, `front`, `pulse` |
| `spikes` | Shards rising from the ground | `count`, `arc`, `radius`, `height`, `wave` |
| `garden` | Up to 460 plants or crystals that grow outward from the middle, sway and wither | `kind` (anemone, spire, lily, grass, shard), `radius`, `inner`, `count`, `size`, `speed` (how fast the edge spreads), `fall` (seconds to wither), `colors` (three), `innerColor`, `heart`, `stem`, `leaf`, `lit`, `sway`. `count: 1` with a big `size` is one giant flower |
| `swarm` | Up to 640 small things that fly, on their own or in a shape | `kind` (moth, petal, fish, flake, streak, key), `radius` [in, out] growing to `radius1`, `height`, `spin`, `fall`, `wobble`, `path` with `pathTime`, `lag`, `width` (a school along a line), `form` with `formAt` (they build a picture), `to`, `gather` |
| `sea` | Water in cubes with foam, waves and a whirlpool | `level`, `radius`, `wave`, `swell`, `whirl`, `flow`, `ripple`, `edge` |
| `doors` | Up to 14 painted doors that rise and open, with a lit room behind | `count`, `arc` and `radius`, or `gap` for a straight row (it turns with `turn`), `mirror` (hinges on the other side), `face`, `size`, `rise`, `stagger`, `openAt`, `openStagger`, `shutAt`, `colors`, `walls`, `light` |
| `moon` | Cratered moon with phases that can break | `path`, `r0`, `r1`, `grow`, `phase` [from, to] in degrees, `phaseAt`, `crackAt`, `halo`, `reach` |
| `ghost` | After-images of the champion | `count`, `gap`, `move`, `scale` to `scale1`, `core` |
| `shaft` | Light falling in or shooting out, as a cone | `aim` or `toPos`, `length`, `r0`, `r1`, `rays`, `sweep`, `shoot` |
| `dome` | Shell around somebody | `kind` (cells, ribs, bubble), `radius`, `squash`, `build`, `follow` |
| `lines` | Lightning, threads, constellations | `toPos`, or `pts` with `links`; `jag`, `forks`, `draw`, `node` |
| `ribbon` | Bands winding around a body or a path | `count`, `turns`, `r0`, `r1`, `height`, `width`, `draw`, `tail` |
| `seal` | Drawn sign on the ground or in the air, made of layers | `art` (list of layers), `radius`, `sweep`, `spin`, `air`, `rot` |
| `sun` | Boiling sun with loops of light at its edge, which a black disc can cover | `size`, `cover`, `loops`, `corona`, `burst` (each a number or `[[second, value], …]`), `side`, `boil`, `reach`, `cell`, `path`, `body`, `cool`, `mid`, `hot`, `halo` |
| `blades` | Up to 24 solid swords that fly from one formation to the next | `count`, `size`, `moves` (list of `{ at, form, pos, r, turn, tilt, lean, dur, stagger, ease, rise }`, form `dial`, `down` or `row`), `tick`, `start`, `out`, `lamp`, `gold`, `dark` |
| `loops` | Arcs of plasma that rise from the ground and come back to it | `count`, `r` (also over time), `arc`, `height`, `span`, `lean`, `draw`, `size`, `out` |
| `scar` | Cut in the ground that cools from white to black | `arc: [radius, from, to]`, or a line with `dir` or `toPos`; `width`, `draw`, `cool`, `flow` (the ground runs past under a tip that is dragged) |
| `warp`, `ink` | A lens wave through the picture; a hard two-colour frame at the moment of impact | `pos`, `r1`, `amp`; `dark`, `color` (`dur` .1 is enough) |
| `flash` | Point light, and screen flash with `screen` | `intensity`, `distance`, `screen` |
| `world`, `emissive`, `time` | Darken or tint the stage, turn it to another time of day, brighten the body, slow time | `dim`, `tint` with `amount`, `sky: { top, mid, horizon, fog, cloud, stars, sun, gain, key, rim, ambient, density }`; `to`; `scale` |
| `camera`, `shake` | Ability shot, camera shake | `az`, `el`, `dist`, `at` `[x, y, z]` (or just `y` and `x`, as in `views`; left out it is 1.7 m), `fov`, `roll`; `amp` |

Easy to get wrong:

- In a `world` event with `sky`, `gain` lights the set, `key`, `rim` and `ambient` light the champion. A low `key` in front of a bright sky makes a silhouette. `sun: 0` takes the stage's own sun away.
- On a bright sky everything that glows turns white. Keep `glow` near 1 there, against 1.5 at night.
- Effects at the enemies (z 10 to 12) are close to the free camera. End them before the ability camera goes home, or they fly through the lens.
- `ink`: `dark` is the colour of the dark parts, `color` of the bright ones.
- `world.dim` is the brightness that is **left**, not the amount removed. 0.15 is nearly black.
- With `flat: true` the champion's right hand is at **negative** `x`. On a bone, offsets follow the bone.
- A `ring` lies flat. `rot: [0, 0, 0]` with `ground: false` stands it up facing forward, and `move` pushes it on.
- Orbs, streams and lights shrink with the scale of their bone, so a flame scaled to nothing takes its light with it.
- Point lights stay low: intensity .5 to 2 for lights that never stop, 3 to 10 for hits, more only for ultimates. A light that never stops, close to a pale plate, burns a hole into it. Put hit lights 2.5 to 3 m in front of the champion.
- Smoke is `burst` or `stream` with `debris: true`. Without it, glow 0 turns the puffs black.
- `beam` ends at `toPos`. Dark `spikes` on a dark stage look like dead branches; a `burst` with `dir: [0, 1, 0], spread: .2` reads better.
- Trails across a thrown object look like a second object. For something flying, use a `stream` on its bone.
- `shape: 'cone'` and `angle` do nothing. Many older files contain them and are approved as they look; for a real cone use `dir` and `spread`.
- A `trail` needs `from` **and** `bone`, or it stays invisible.
- Water in moonlight: glow .5 to .7 without `debris`. With `debris` it turns black.
- Several `camera` entries in one clip are several shots. End one with `out: .05` where the next begins, or the view swings home in between.
- An ability that is filmed from the champion's right side needs a light there too (negative `x`), 6 to 9 m in front.
- With several camera shots, let each one last until the next has fully arrived. A gap of even a tenth of a second shows the normal view.
- JSON has no `Infinity` (it turns into `null` and the default length). For something that stays through a clip that holds its last frame use `dur: 40`.
- Large effects end up in front of the lens. Enemies stand at z 10 to 12, so anything tall there blocks a camera in front of the champion: film from behind or let it wither first (`fall`). Check stage columns the same way.
- Additive light (`shaft`, `beam`, `ribbon`, `ring`) is invisible against a bright sky. Darken with `world` first, or use solid things.
- Burst cubes that fly past the camera look huge. Keep `size` at .12 or below in close shots.
- The most expensive things are large transparent ones: `shaft`, `pillars`, `moon` with a wide `reach`, `cracks` and `ghost` (each copy draws the champion again). Gardens and swarms are cheap for what they show: a whole blooming stage with 640 petals measured 14 %.
- Champions are up to 9 m tall. Set the height of the ability camera (`y` or `at`), and look at the ability through its own camera.

## Blockbench toolkit notes

- `look.js` is for looking while you work. Load it once per Blockbench window, then: `PREVIEW(id, …)` builds the model and photographs it from several sides, `POSE(id, [[clip, time, [views]], …])` photographs any moment of any clip with the cloth settled, `BUILDW(id)` does the full build, `CLIP(…)` photographs the baked clip. The pictures land in `.shots/`. How to load it is in the head of the file.

- `forge.js` painters: flat, plate, gilt, cloth, scale, carved, glow, leather, wrap, wood, quilt, weave, fur, patina. For a pattern that runs across many boxes (a wing), use the `paint` option and work from `p.pos`. See Velisande's recipe.
- The atlas may have any size. Blockbench pads textures to a power of two on export; `asset:build` undoes that.
- Modelling helpers: `F.local(bone, [x, y, z])` authors a weapon around its own origin. `F.fist(box, bone, wrist, mat, k)` makes a closed hand; whatever it holds runs through the wrist point minus 3.2 k. `F.raise(n)` stands everything after it n units higher (stilts, riders), `F.raise(0)` ends that.
- Shortcuts for `model.js`: `F.palette({ name: 'dark … light' })` with 6 to 8 hex colours without `#`, `F.materials({ … })`, `F.beam(bone, name, from, to, w, d, mat)` for a box between two points (its length runs along the box's own Y).
- Atlas full? Mark hidden faces with `skip` and large plain boxes with `coarse` before making anything smaller.
- `paint` runs after emblems are drawn. Leave their pixels alone with `if (p.c.ramp !== 'base') return;`. The `glow` painter draws a plus on tiny faces; for eyes use `paint: p => { p.c.t = .5; }`.
- `quilt` needs `patches`, `cell` and `shared` on the material.
- `ao: 'none'` on a bone keeps scarves, lanterns and upper arms free of baked shadow.
- `F.rig({ edged: true })`: the weapon's +Z is the striking side and never turns round. `rw: 1` in a pose keeps a weapon where it is while the body leans; use it for staffs and long weapons.
- Rig options: `grip` is the distance from the left wrist to the middle of the grip (3.2 k for `F.fist`). `grip2Bone` lets the left hand hold a moving part of the weapon, such as the second half of a pair of shears.
- Cloth: chains with the same `sheet` hold together. `closed: true` joins the last strip to the first (a skirt), `stretch` is how far neighbours may spread (1.24 for a wide skirt). `F.legCaps(x, hip, knee, ankle, r1, r2)` makes the leg colliders it hangs on.
- Motion helpers: `F.mix(pose, change)` for small variations, `F.track([[t, v], …])` for one value over time, `F.spin(keys)` to turn on the spot, `F.topple(keys, axis, pivot)` to fall or roll as one stiff body, `F.carry(fn)` for anything in between. All three take the planted feet along.
- More or fewer legs than two: give `F.rig` `limbs: { name: { bones: [upper, lower, end], pole } }` and set where each foot stands with `x: { name: [x, y, z] }` in a pose. `xr` turns the foot. `xw` is 1 while the foot is planted and 0 when the limb hangs free and `r` turns its bones. `on: 'chest'` makes a limb follow a bone (a third arm); `xg: 1` keeps it in place in the world instead. `F.scuttle(length, { legs, duty, stride, lift, dir })` walks them, also sideways. `legs: {}` and `arms: {}` switch the standard ones off. Examples: Ambry, Carronade, Ottavo, Withy, Tarantelle.
- Limbs around a ring (skirt, sleeves, spider legs): rotate the bones at rest and use `F.mix` with a function of the angle, not eight written poses.
- Things that change places (a tambourine that is dropped, a cocoon, a wall) are separate bones scaled to .001. Key `.001` right before they appear, and `1` again right before they go, or they grow and shrink the whole time.
- A prop that turns with the body (Pipette's stool) needs `F.carry` around the same pivot, or it stays behind.
- Made something too large? `const m = F.mark()` before the part and `F.resize(m, .8, [x, y, z], [dx, dy, dz])` after it shrinks everything in between around a point and moves it, bones included. Points for the rig and the clips have to be converted the same way (`A()` in Turbary's `anims.js`).
- Below the ground: `F.carry(t => ({ move: [0, y, 0] }))` takes the whole figure down, and its cloth stays with it. Hands must be in chest space meanwhile. Examples: Tymbal, Turbary.
- A quick run with a long cape: let a steady wind carry it (`wind: { amp: .12, dir: [0, -60, 330] }`). With little wind the bounce of the body throws the cloth over. Wind that changes during a clip: `wind: { at: t => ({ amp, dir }) }`.
- An open right hand: `rh: { p, f, n }`, as on the left. Whatever hand a clip uses must also be in the base pose, or it starts from nowhere.
- A line between two moving things (fishing line, rope) is a limb with `on: 'bone'`: it is solved like an arm.
- Not a person with two legs? `design.body: "creature"` in `asset.json`. `asset:check` counts them, three are allowed and taken (`maxCreatures` in the taxonomy).
- Hide a part with `s: { bone: [.001, .001, .001] }`. Such parts still show in a plain preview and count towards `stats.height`, so judge them with `POSE`.
- A channel runs from its last key to its next key, however far apart. Repeat a value (a hold key) right before it is meant to change, or hands and doors drift.
- `kr` and `kl` are the directions the knees point: 0 forward, positive outward, 180 backward (birds, crickets).
- `wrist` in `F.rig` limits the left wrist. 88 suits most, 179 lets it turn over completely, for example to hold a fiddle.
- In a lunge, where hips and chest turn far, use `rw: 1` with world coordinates. In chest space the weapon points wherever the chest does.
- Lights near a face: about 3 at most, also during abilities. For more brightness put a second light behind the champion or 2 to 3 m in front.
- When an elbow crosses the line of the weapon, the hand flips within one frame. `asset:build` repairs what happens between the frames (`tools/pipeline/flips.mjs`), but a pose that keeps the elbow on one side is better. `node tools/pipeline/flips.mjs <id>` lists what is left.
- In Node scripts never put recipe code into the second argument of `String.replace`: `$'` has a special meaning there.

## Drafts

An asset without a GLB and without a `build.json` is a draft. It is skipped with a warning and does not block the site.

## Performance

The user's PC got hot and loud, so the graphics load is a requirement, not a detail.

- The viewer draws at most 60 frames per second, 30 when the window is not in focus or nobody has touched it for a minute, and none when it is off screen (`FULL`, `CALM` and `REST` in `src/viewer/viewer.ts`).
- The sky's noise is baked once per stage (`src/viewer/sky.ts`). Do not put animated noise back into the sky shader.
- Budget: at most 4 ms of graphics time per frame at 3440 x 1300 on the RTX 5060 Ti. At 60 fps that is a share of 24 %. Measure it with `node tools/pipeline/load.mjs vorhelion bobbin@ability1` (dev server running). `__viewer.gpuMs()` is only a rough hint: it reads far too low in a headless browser.
- Anything a model loads must be freed in `AssetModel.dispose()`. After switching through all champions twice, `__viewer.renderer.info.memory.textures` must not keep growing.

Measured on that PC at 3440 pixels wide, 180 Hz screen (share of the graphics card used by the site, power of the whole card):

| | Share | Power |
| --- | --- | --- |
| Before | 54 to 58 % at about 110 fps | 121 to 128 W |
| Now, in use | 16 to 20 % at 60 fps | 56 to 79 W |
| Now, resting | 8 to 10 % at 30 fps | 44 to 55 W |
| Off screen | 0 % | 48 W |

Per champion, measured 2026-12-30 with `load.mjs`: Vorhelion 20 %, Ottilie 19 %, Bobbin 18 %, Kilder 17 %, Hernshaw 15 % (the last four during their ability). The uncommons, during their ability: Tallis 19 %, Aldous 18 %, Constance 17 %, Oona, Posy and Crispin 16 %, Paddock 15 %. The new rares, during an ability: Olibane 19 %, Ambry 19 %, Lancet and Hyssop 19 %, Dodman, Mawkin, Quern and Carronade 18 %, Rackett, Lucan and Tarantelle 17 %, Ottavo 17 %, Withy 16 %, Pipette 15 % (Vorhelion in the same session: 21 %). The epics, during an ability, measured after the rares: Skerry and Armilla 17 %, Tymbal, Amadou, Nan and Esca 16 %, Turbary, Fairlie and Corbel 15 %, Baleen and Orison 14 % (Vorhelion: 20 %). The legendaries of 2026-12-31, during the ultimate: Diapason 23 %, Perigee 21 % (peaks of 26 %), Ostiary 15 %, Anthesis 14 % (18 % in Close at Dusk); standing still 16 to 18 %. Vorhelion after his rebuild: 20 % standing still and in the basic attack, 19 % in the ultimate, 16 to 17 % in the other two (Ostiary standing still in the same session: 17 %). The frame rate in this test moves between 52 and 60 with whatever else the PC is doing, so always measure an older champion next to a new one. If the frame rate drops below 50 and the shares look too good, another program has the card: check `nvidia-smi` and measure again.

Other programs were running, so compare the shares rather than the watts.

## Stages

One JSON file per environment in `library/stages/`. Copy one, change it, and it shows up in the switcher (`order` sorts it, the neutral Gallery is last). Each legendary has a stage of its own: Zenith, Moonless, Ebb, Whiteout, Thaw. Last Noon was Vorhelion's first one and now belongs to everybody. `set` places pieces of the stage kit (`dais`, `column`, `column_broken`, `sunring`, `rubble`, `brazier`, `banner`, `slab_a`, `slab_b`). Limits: 3 `lights`, 2 `points`. More would cost every visitor frame rate.

The kit is a Blockbench model too: `library/environments/_stage-kit/`. Folders that start with `_` are never listed on the site.

## Hosting limits

Vercel Hobby, checked 2026-12-30 on https://vercel.com/docs/limits and https://vercel.com/docs/plans/hobby:

- 100 GB transfer and 1 million requests a month
- 100 deployments a day, 45 minutes per build
- 100 MB per upload with the Vercel CLI. Deploying from Git avoids that limit
- `.glb` is not compressed by Vercel, so the pipeline does it

A first visit to a champion page is about 2 MB, so 100 GB is roughly 50,000 first visits. Returning visitors load almost nothing, because asset files carry a hash in their name and are cached for a year. The library build warns above 2.5 MB per asset and 80 MB in total. If the library outgrows that, move GLBs to object storage and change the URLs in `build-library.mjs`.

The free plan is for personal or non-commercial use only (section 4 of https://vercel.com/legal/terms, dated 2026-10-19). Move to Pro before the project earns money.
