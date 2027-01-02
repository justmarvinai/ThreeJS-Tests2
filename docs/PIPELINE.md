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
   **Voice and sounds** come next, only for a legendary or a mythic (see Audio below). Common to epic stay silent; `asset:check` refuses an `audio.json` there.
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
| `audio.json` | Voice, sounds, and when they play. Legendary and mythic only | yes |
| `audio/*.mp3`, `audio/build.json` | What the site plays, written by `asset:audio` | yes |
| `audio/source/` | The recordings as they came from ElevenLabs. They cost credits: never delete them. Not on the site | yes |
| `portrait.webp`, `banner.webp` | Card and spotlight art | yes |
| `recipe/` | How it was built | yes |

## asset.json

Required: `name`, `rarity`, `style`, `tagline`, `added`. Champions also need `faction` and `roles`. Values must exist in `library/taxonomy.json`; add new factions, styles or categories there and they appear as filters.

- `stage`: the environment shown first.
- `abilities[]`: `name`, `clip`, `kind`, `cooldown`, `text`, `icon` (rows of `#` and `.`). `kind` is Basic, Ability, Ultimate, Passive or Transform (see "Two forms"). A passive has no `clip` and no `cooldown`. How many each rarity needs is in `library/taxonomy.json` under `rarities`, and `asset:check` enforces it.
- `views`: camera presets `full`, `close`, `back` as `{ az, el, dist, y, x, fov }`. `az` 0 is the front. Left out, they are worked out from the model's size. The free camera goes no further than 16 m, or 2.55 times the champion's height if that is more; a larger `dist` is cut to that.
- `render.emissiveStrength`: how strongly glow textures shine. Needs `asset:build` again after a change.
- `render.sky`: `{ deep, arm, core, star, gain }`, the colours of the turning sky inside the body and behind the stage.
- `design`: `palette`, `proportions`, `techniques`, `feedback`.

Clips named idle, walk, run, loop, fly or stun repeat. death and victory hold their last pose. Everything else plays once and returns to idle.

### Two forms

A Mythic is two asset folders. The second one has `formOf: "<id of the first>"`; both have a `formLabel`. Rarity, faction and date must be equal. The library lists the first and shows both on its card.

- Each form is a complete champion with its own model, clips, effects, abilities and pictures, plus one ability of the kind `Transform`.
- Extra clips: `transform` ends in a closed shape, `arrive` starts in the same shape and place. When `transform` is over the viewer swaps the models and plays the other form's `arrive`, without loading. A two-colour `ink` frame at the end of one and the start of the other hides what is different.
- `arrive` is also the entrance on the page, for any champion that has it.
- The other form is prepared while the entrance still shows the name. Until it is ready, the switch opens its page instead.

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
| `garden` | Up to 460 plants or crystals that grow outward from the middle, sway and wither | `kind` (anemone, spire, lily, grass, shard, poppy), `radius`, `inner`, `count`, `size`, `speed` (how fast the edge spreads), `fall` (seconds to wither at the very end, keep it near 1), `colors` (three), `innerColor`, `heart`, `stem`, `leaf`, `lit`, `sway`. `count: 1` with a big `size` is one giant flower |
| `swarm` | Up to 640 small things that fly, on their own or in a shape | `kind` (moth, petal, fish, flake, streak, key, feather, star, zed: the letter Z), `radius` [in, out] growing to `radius1`, `height`, `spin`, `fall`, `wobble`, `path` (exactly three points: from, over, to) with `pathTime`, `lag`, `width`, `stagger: 0` (a school along a line), `form` with `formAt` (they build a picture), `to`, `gather` |
| `sea` | Water in cubes with foam, waves and a whirlpool | `level`, `radius`, `wave`, `swell`, `whirl`, `flow`, `ripple`, `edge`, `rough` (higher: a calmer surface with fewer sparks) |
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
| `orbit` | Stars with trails (up to 48) or stones (up to 40) that circle a point | `kind` (star, stone), `count`, `r` [inner, outer], `height` [low, high], `up` (axis), `spin` or `turn` [[second, turns]], `trail` (share of the circle, over time), `size`, `width`, `grow`, `rise` and `drop` (stones) |
| `constellation` | A picture made of stars and lines, filled with sky, that moves and can bite | `nodes` [x, y, z, part, size], `edges`, `faces`, `fill`, `moves` [{ at, pos, yaw, pitch, scale, dur, ease }], `jaw`, `hinge`, `draw`, `pins` [x, y, z, second] with `pinEdges` and `gather` |
| `rift` | Tears in the air or a hole in the ground with the sky behind | `form` (claw, hole), `size` [half length, half width] or `radius`, `count`, `gap`, `roll`, `yaw`, `pitch` (-90 lies on the ground), `curve`, `open` [[second, 0..1]], `tear`, `sky` |
| `night` | A dome that shows another sky from inside and outside | `radius`, or `r0`, `r1` and `grow`; `build`, `sky` |
| `breath` | A stream of stars out of a mouth, down to the ground | `bone`, `reach`, `r0`, `r1`, `shoot`, `size`, `colors` (three) |
| `starfall` | Up to 56 lances of light that fall, stick in the ground and cool | `count`, `radius`, `r0`, `from`, `lean` [x, z], `span`, `fall`, `stick`, `size` |
| `legion` | Up to 220 soldiers who rise, march, lower their pikes, kneel and crumble | `form` (block, ring), `rows`, `cols`, `gap`, `split` (a lane in the middle), or `count`, `radius`, `arc`; `pos`, `turn`, `size`, `rise`, `stagger`, `march`, `level` (pikes down), `kneel`, `gone`, `flags`, `colors` [coat, metal, sash, face, wood], `eye`, `edge` |
| `volley` | Up to 620 arrows that fly in an arc, stick and fade | `from`, `r0`, `pos`, `radius`, `squash`, `count`, `span` (seconds from first to last), `fly`, `arc`, `size`, `colors`, `lit`, `out` |
| `banner` | A flag of any size that waves, tears and burns; can wipe the whole picture | `size`, `path` or `pos`, `yaw`, `pitch`, `roll`, `wave`, `freq`, `open`, `tear`, `colors`, `border`, `fire`, `art` (rows of text) with `ink`, `mirror`; `lens: true` hangs it in front of the camera |
| `bolt` | Lightning made of boxes, with forks, as often as you like | `to` or `toPos`, `width`, `jag`, `parts`, `forks`, `strikes`, `rate`, `hold`, `every`, `taper`, `scatter`, `follow`, `color`, `hot`, `glow` |
| `rain` | Up to 1100 drops that can stop in the air and be thrown | `radius`, `height`, `count`, `speed`, `wind`, `still` [[second, 0..1]], `blast` with `centre`, `length`, `width`, `fromBone`, `follow` |
| `twister` | Tornado with things in it | `height`, `r0`, `r1`, `reach`, `path`, `spin`, `lean`, `things` (house, cottage, barrel, door, wheel, sheep, tree), `dust`, `colors`, `soil`, `grow`, `out` |
| `thunderhead` | Storm cloud over the whole stage, turning, lit from inside | `radius`, `height`, `drop`, `gather`, `spin`, `flashes`, `colors` |
| `rainbow` | A bow of solid cells | `radius`, `width`, `cells`, `draw`, `strength`, `pos`, `yaw` |
| `anchor` | An anchor of any size that falls out of the sky with its chain, sticks, and is pulled out again | `size`, `from` (metres it falls), `fall`, `sink`, `yaw`, `tilt`, `links`, `slack`, `pull: { at, dur, h }`, `heat`, `colors`, `lamp` |
| `chain` | A chain between two points, or from a bone to one | `from`, `to` or `toPos`, `size` (one link), `sag`, `reach`, `shake`, `lit` |
| `uplift` | The floor: blocks that come loose, hang in the air and come down | `radius` [in, out], `arc`, `turn`, `count`, `size`, `height`, `lift` [[second, 0..1]], `stagger`, `wave`, `drop` with `span` and `fall`, `bob`, `flat` |
| `clump` | Everything that lies about falls to one point and becomes a ball that can be thrown and bursts | `path`, `pathIn`, `pathDur`, `radius`, `from` [in, out], `count`, `size`, `gather`, `fly`, `turn`, `burst`, `force`, `throw` |
| `fleet` | Wrecks that rise and rain down | `ships` (list of `[x, height, z, size, direction, second it lands, x, z]`) or `count`, `radius`, `height`, `rain`; `rise`, `delay`, `g`, `haze` |
| `dent` | Floor slabs pressed down around somebody | `radius`, `depth` [[second, metres]], `pulse`, `follow` |
| `stroke` | A brush stroke through the air that drips and drops | `from`, `to`, `via`, `width`, `draw`, `normal` (the side it is painted on), `run`, `fall`, `color`, `dark` |
| `blot` | A blot of ink with a crown | `radius`, `grow`, `crown`, `seed` |
| `letters` | A word of lead type that flies together, stands, and can fall over | `text` (`0` is an extra wide O), `size`, `face` (1: read from the front), `from`, `gather`, `fly`, `tip` [second, seconds, degrees], `deep` |
| `page` | A page as large as the stage, turned over everybody | `width`, `length`, `turn` [[second, degrees]], `curl`, `side`, `hole` (metres around the champion that stay free), `tone` |
| `popup` | A pop-up book in the floor: castle, wood, sea, ship, dragon, sun | `size`, `length`, `yaw`, `rise`, `open`, `rows` (eight seconds, one for each layer), `stand`, `shut`, `fall` |
| `dice` | A die as tall as a house that rolls edge over edge and can stop on one | `bone` or `pos` (the hand), `to` [x, z], `dir`, `size`, `small`, `fly`, `roll`, `turns` (quarter turns), `hop`, `edge: { until, dur }`, `home: { at, dur, bone }`, `lit`, `colors` |
| `cards` | Playing cards: a house that is built and falls, a ring, a fan dealt over the floor | `form` (house, ring, fan), `storeys` and `at` with `build`, or `count`, `radius`, `arc`; `card` (width), `from`, `fly`, `pull: { at, bone, fly }`, `shake`, `fall` with `span` and `push`, `back`, `tone`, `lit` |
| `coins` | Coins and chips that fly, settle in a heap and go home | `bone` or `pos`, `count`, `size`, `over`, `to`, `radius`, `arc`, `rise` or `rain`, `heap`, `chips` (0..1), `back`, `colors`, `lit` |
| `roulette` | A roulette wheel as wide as the stage; the ball always lies in zero at the end | `size`, `from`, `to`, `spin` and `ball` (`{ from, to, turns, pow }`), `born`, `drop`, `hops`, `land`, `face`, `pearl`, `win`, `chase`, `colors` |
| `road` | A paved road along any line, also through the air, that unrolls and is wound in again | `path` (corner points), `width`, `unroll` [[second, 0..1]], `thick`, `pull: { at, dur, ease }`, `wave: { at, speed, h, w }`, `lamps`, `line`, `rut`, `flat`, `colors` |
| `traffic` | What comes along it and bends with it | `kind` (coach, cart, milk, sheep, cycle), `path` (the same as the road's), `count`, `gap`, `size`, `speed` or `run` [[second, metres]], `side`, `spread`, `lift`, `grey` (share of grey horses), `fadeIn`, `fadeOut`, `colors` |
| `lane` | A sunken green lane that grows around somebody and closes overhead | `length`, `width`, `height`, `bank`, `turn`, `open`, `close`, `pulse: { at, speed }`, `gap` (left open overhead), `lit`, `colors` |
| `tollgate` | Two stone piers and a bar as long as a house | `size` (1 = 15 m), `yaw`, `rise`, `bar` [[second, degrees]], `slam`, `hot`, `colors` |
| `signs` | Signposts that spin and then make up their minds | `at` [[x, z], …], `size`, `up`, `spin`, `aim` with `target`, `colors` |
| `mirror` | A row of real mirrors in which the champion is seen from every side | `count`, `gap`, `yaw`, `size` (1 = 4.6 m high), `rise` [[second, 0..1]] with `stagger` and `order`, `cloth: { at, stagger }` (covered in black until then), `twin` (metres to a row opposite: seen again and again), `bounce` (up to 4), `glass` [[second, 0..1]], `shine`, `tint`, `colors` |
| `ray` | A ray of light that goes from point to point, white inside, all colours at the edges | `path` (points, or `{ bone, pos }`), `draw` [[second, 0..1]], `tail`, `width`, `split` (0 one colour .. 1 rainbow), `color`, `hot`, `glow` |
| `splinters` | Broken mirror: every piece shows the sky and the floor | `form` (burst, rain, grow, gather), `count`, `size`, `speed`, `up`, `g`, `cut`; `at` (list of [x, z, height, second]) and `small` for `grow`; `to`, `toSize`, `toYaw`, `fly` for `gather`; `pts`, `rainbow`, `lit`, `tint` |
| `pane` | The picture itself is glass and breaks | `at` or `screen` [x, y], `crack` [[second, radius]], `freeze` (the picture stands still, the world behind it may change), `break`, `force`, `toward`, `mist` and `wipe` [[second, 0..1]] (breath on the glass), `frame`, `heal: { at, dur }` |
| `quilt` | A patchwork quilt as wide as the stage that bends over whatever is under it | `size` [across, along], `patch`, `spread` and `back` [[second, metres]], `hole`, `lumps` (list of `{ path: [[second, x, z, radius, height], …] }`), `wave`, `night`, `glow`, `colors` (eight), `hem`, `stitch` |
| `pillow` | A pillow the size of a house, or many | `size`, `from`, `to`, `fall`, `hops`, `squash`, `turn`, `tilt`, `burst`; or `list` with `height`; `colors`, `lit` |
| `beast` | A shaggy arm as long as it has to be, with a paw that can grip | `path`, `bone`, `reach` and `grip` [[second, 0..1]], `roll`, `size`, `left`, `colors`, `lit` |
| `mobile` | A cot mobile let down from the sky | `pos`, `height` [[second, metres]], `turn` or `speed`, `size`, `swing`, `colors`, `lit` |
| `slash` | The cut of a big blade, as a fan of water, fire or light that flies on | `bone` or `pos`, `size`, `arc`, `width`, `thick`, `yaw`, `roll` (0 flat, 90 upright), `pitch`, `draw` (seconds it follows the blade), `flip`, `speed` with `slow`, `grow`, `spray`, `colors` [deep, water, light, foam], `lit` |
| `crown` | A splash that stands up as a crown, can freeze, and comes down | `pos`, `radius`, `height`, `flare`, `points`, `up` [[second, 0..1]], `fall`, `seed`, `colors`, `lit` |
| `bulwark` | Curved shields of water around somebody | `pos`, `count` (up to 8), `radius` [[second, metres]], `width`, `height`, `rise` with `stagger`, `spin` [[second, degrees]], `from`, `arc`, `curl`, `bend`, `gone` with `goneDur`, `colors`, `lit` |
| `spirit` | A great bird of light that flies, folds its wings and dives | `bone`, `pos` or `path` with `pathDur`, `size` (1 = 4 m long, 5 m wide), `yaw`, `pitch`, `roll`, `flap` or `beat` and `amp`, `fold` [[second, 0..1]], `core` (how solid), `colors` [back, belly, edge, beak, eye] |
| `serpent` | One snake or up to seven, of any size, that lie, rear up, spread the hood and bite | `poses` [[second, [corner points from tail to head]], …], `reach` (how much has come out), `size` (half the thickness), `len`, `hood` and `hoodLen`, `jaw`, `sway`, `gone`, or `list` with `at`, `x`, `z`, `yaw`; `colors` [back, pattern, belly, gold, eye, mouth], `lit`, `shine` |
| `wail` | A cry that can be seen: rings of blocks that fly out of a mouth and grow | `bone`, `pos`, `dir`, `every`, `until`, `speed`, `r0`, `widen`, `life`, `width`, `jag`, `color`, `color2`, `color3` |
| `warp`, `ink` | A lens wave through the picture; a hard two-colour frame at the moment of impact | `pos`, `r1`, `amp`; `dark`, `color` (`dur` .1 is enough) |
| `flash` | Point light, and screen flash with `screen` | `intensity`, `distance`, `screen` |
| `world`, `emissive`, `time` | Darken or tint the stage, turn it to another time of day, brighten the body, slow time | `dim`, `tint` with `amount`, `sky: { top, mid, horizon, fog, cloud, stars, sun, gain, key, rim, ambient, density }`; `to`; `scale`. The turning sky: `heaven` (0..1, how much of it is visible), `expo` (length of the star trails in turns, .004 = points), `spin` (turns a second), `skyAmount`. The whole stage: `turn` [[second, degrees]], `axis`, `pivot` (height). Colour: `drain` [[second, 0..1]] takes it out of the picture within `drainR` metres of `pos` (0 = everywhere), `keep` is the one colour that stays |
| `camera`, `shake` | Ability shot, camera shake | `az`, `el`, `dist`, `at` `[x, y, z]` (or just `y` and `x`, as in `views`; left out it is 1.7 m), `fov`, `roll`; `amp` |

`world` can also turn the whole picture into an ink drawing on parchment: `sketch` [[second, 0..1]], `sketchR` (how many metres around `pos` it has reached, 0 = everywhere), `sketchHole` (metres around `pos` where the colours are back). Only red stays coloured. It costs nothing while it is off.

`world` can turn the picture into a kaleidoscope as well: `kaleido` [[second, 0..1]], `sectors` (wedges, even), `kaleidoTurn` (turns a second), `kaleidoAt` [x, y, degrees] (which piece of the picture is repeated). Nobody can tell where they are in it, so two seconds are enough. A stage whose sun is black (`eclipse`) needs `eclipse: false` in a `sky` that turns it to day.

Easy to get wrong:

- A camera with `roll: 180` is allowed when the champion turns the world over (Kentledge). Go there and back in one move of .3 to .5 s, and keep what matters in the middle.
- A word has to be read from where the camera is. Put it behind the champion facing front (`face: 1`), or it is mirrored.
- Anything that runs along a road takes the same `path` as the road. Signposts, lamps and gates stand in front of cameras sooner than you think: shoot every ability shot once after placing them.
- Standing still is part of `pane`: from `freeze` to `break` the picture is a photograph. Move the camera and change the sky behind it in that time, nobody sees it, and the break opens on the new one.
- A material that bends its geometry in the shader (fish, feathers, quilts) needs `flatShading = true`, or its contact shadows turn the far sides into black noise.
- White things (feathers, pillows, cries) burn out. Give them a base colour a good step darker than they should look.
- Floor blocks thrown up by `uplift` begin outside 4.6 m, or they stand in front of the champion.
- Paper burns out first. Pages need `tone` .5 and `lit` .1 on a bright stage.
- `expo` above .02 turns every star into a line. Fine for a second, tiring for a whole ability.
- `world.turn` turns floor, columns and sky around the champion, who stays. Keep the camera within 10 degrees of the front (or of the back), or the floor passes between the lens and the champion. Give the stage `under`, or it looks like paper from below.
- In a `world` event with `sky`, `gain` lights the set, `key`, `rim` and `ambient` light the champion. A low `key` in front of a bright sky makes a silhouette. `sun: 0` takes the stage's own sun away. `gain`, `key`, `rim` and `ambient` are numbers; a colour there makes the whole picture black.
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

## Audio

The user's rules. 2026-12-31: every legendary and mythic has a voice and sounds, made with the ElevenLabs MCP. Nobody else has. **Never more than 10,000 credits for the whole project, now and later.** 2027-01-01: **nobody speaks while they act** (basic attack, abilities, ultimate, Transform, arrival), because five champions fight side by side and would talk into each other. The effects carry the picture alone. What was spent is in `library/audio-credits.json`; `asset:check` fails above the cap, and when somebody speaks in the wrong clip.

**How a big sound is built.** One generated recording is never enough: it has no bass, no tail, hardly any width, and its loudest moment is not much louder than the rest. So recordings are raw material, and the sound of an ability is a **mix** of six to fifteen layers that the builder puts together, for free and as often as you like:

1. something builds up (`rise`, `vacuum`, a run-up that gets faster) and **stops** 50 to 100 ms before the blow,
2. the crack, a few milliseconds (`crack`),
3. the body: what the champion is made of (glass, gates, roots, organ pipes), several layers at different speeds,
4. the drop: a tone that falls to 25 to 40 Hz (`sub`),
5. the room, and things that come down afterwards (rubble, glass rain, leaves).

**Order of work**

1. Write `audio.json` (format below): four lines (greet, hit, death, victory), about 8 `sounds` that are used as they are (steps, ambience, small things, music) and 15 to 20 `sources` for the mixes. The shared kit has blasts, thunder, cannon, rubble, quake, whoosh, taiko, whip, avalanche, slab, hull, riser, gust, rocket, grit: **do not generate those again**.
2. `node tools/pipeline/credits.mjs book <id> <credits> "<what>"` **before** generating. It refuses what does not fit: 450 for a legendary, 900 for both forms of a mythic, 300 for the page and the kit. Without arguments it shows the state; `fix <line> <credits>` corrects a booking to the real price. The estimate of the service (`estimate_only`) shows three times the real price for sounds. Look at `account_get_usage` before and after: on 2027-01-01 the account went up by 1,011 although the prices given added up to 836, and the difference was booked as `meter`.
3. Generate everything in one flow, as lists: `creative_add_flow_list_node` (all lines, or all sound prompts of one length) + `creative_add_flow_node` (speech: `eleven_v4` with a `voice_id` from `creative_list_voices`; sounds: `eleven_text_to_sound_v3` with `{"duration_seconds": n, "prompt_influence": 0.5}`, `"loop": true` for the ambience) + `creative_connect_flow_list` + `creative_run_flow_nodes`. Always one take (`generations_count: 1`). Never repeat a call that has started, it charges again. A node refused with 429 did not start and costs nothing: run that one again later. Prompts: **one concrete thing per recording** ("Large glass dome shattering violently, thousands of shards"), its material and size, no words for pictures or moods, no "then". Ask for musical things in a key.
4. Save the answer of `creative_get_flow_run_status` to a file, then `node tools/pipeline/pull-audio.mjs <file>`. It finds out by the text which recording is which (two champions may say the same "Oof!", it goes to the one who has none yet), downloads them and prints the real price. A finished one without a link: `creative_get_generations`.
5. Write `mixes` and `clips`. The times are those of the `shake` and `ink` events in `vfx.json`.
6. `npm run asset:audio -- <id>` builds everything (`--look` draws every sound to `.shots/a/<id>.jpg`), then `node tools/pipeline/hear.mjs <id>` plays all clips into one picture, `.shots/a/hear-<id>.jpg`, in a few seconds and without a browser. `--before HEAD` draws the old version above the new one, `--wav` writes files to listen to. Repeat until it is right.
7. `node tools/pipeline/listen.mjs <id>` plays every clip on the real page, records what comes out and compares it with the picture. Three champions at a time, not more.

Aim for, in `hear.mjs`: a hero impact at -8 to -10 LUFS with its peak at -1 dB, at least 6 dB over the middle of the clip, bass -3 to -6 dB (more is inaudible on small speakers), width 0.7 to 0.95, dying away in 2 to 4 seconds. Loudest where the picture is biggest.

Size: about 1 MB of sound per champion, `asset:check` warns above it. Mixes are stored at 112 kbit/s, quiet ones (`level` under -14) at 96, loops at 72. Long soft tails are the first thing to shorten: nobody hears them under the next sound.

Prices: the launch discount ended on 2027-01-01. Sounds 3.33 credits per second, speech about 1 per character including the stage directions (until then half of both). A legendary with 15 sources costs about 350 to 400. **Some voices of the library cost up to 2.25 times as much per character**: call `creative_generate_speech` with `estimate_only` before choosing one. `creative_list_voices` only understands one or two plain words ("knight", "witch"); whole sentences find nothing.

**audio.json**

```json
{ "voice": { "name": "…", "id": "…", "model": "eleven_v4", "fx": "optional ffmpeg filter for every line", "level": -16 },
  "shares": "thuban", "quote": "v_greet",
  "lines":   { "greet": { "say": "[softly] What is said." } },
  "sounds":  { "step": { "seconds": 1, "prompt": "…", "level": -27, "vary": 0.07 }, "hum": { "seconds": 8, "prompt": "…", "loop": true, "level": -35 } },
  "sources": { "fireball": { "seconds": 3, "prompt": "…" } },
  "mixes":   { "cleft": { "level": -10.5, "room": "stone", "wet": -9, "tail": 2.6, "layers": [
    { "rise": { "dur": 0.45 }, "db": -14, "until": -0.07 },
    { "crack": { "tone": 2200 }, "db": -4 },
    { "use": "fireball", "db": -1 }, { "use": "kit/cannon", "db": -2, "rate": 0.85 },
    { "sub": { "from": 115, "to": 36, "dur": 1.4 }, "db": -1, "wet": false } ] } },
  "clips":   { "attack": [ { "t": 1.04, "play": "cleft", "gain": 0.8 }, { "t": 1.6, "play": "clang", "n": 5, "gap": 0.09, "rates": [0.9, 1, 1.1] } ] } }
```

- **Layers** (`mixes`): `use` is a source or sound of this champion, `kit/<name>`, or `<other champion>/<name>`. All are made equally loud first, so `db` is the real balance. They meet at 0, the blow, each with its own loudest moment: `at` moves one away from it, `until` lets it end there instead. `dur`, `cut`, `fade` [in, out] shorten; `rate` changes speed and pitch, `bend` [from, to] changes it on the way; `low`, `high`, `boom`, `air` colour it; `pan`, `spread` place it; `reverse`, `drive`. `n` + `gap` or `ats` repeat it, with `rates`, `pans`, `dbs`, `ramp`. `wet` says how much of it goes into the room. `lead` is how much may be heard before the blow (0.05 s if the mix has a crack).
- **The mix**: `level` in LUFS (hero impact -7 to -9, normal blow -10 to -13, build-up -14 to -18), `room` (stone, cathedral, valley, snow, meadow, deep, sky, void) with `wet`, `tail` in seconds, `width`, `punch` (how far the first instant stands out).
- **Layers that are in a key must be tuned to each other.** Diapason is in C, Thuban's singing bowl was made C with `rate` 1.0389.
- `lines`: greet, hit, death, victory. A mythic form says arrive instead of greet, and it is heard when the champion stands there, not during the clip. `hit` is a grunt without words. In `clips` a line is called `v_<name>`. `spare` keeps the lines for abilities that were recorded before the rule; they are not shipped.
- `hit` is the moment of impact inside a recording, found automatically (the first time it is half as loud as it ever gets) unless given. An event at `t` starts that much **earlier**, so the impact meets the picture. `"hit": false` on an event starts the recording at `t` instead, for textures and phrases.
- On an event `rate` changes speed and pitch, `dur` ends it early, `n`, `gap` and `rates` repeat it. `vary` makes every step a little different; never on anything with a tone.
- `level` of single sounds: voice -16, phrases of music -17, textures -20, steps -27, ambience -35.
- `shares`: the second form of a mythic uses the sounds of the first, so they are made only once. Without a loop of its own it also keeps the first form's ambience.
- `quote` is the line that belongs to the quote on the page. It is spoken once, when the champion stands there for the first time.
- `asset:check` warns when a clip is silent, a sound is never played, or one champion has more than 1 MB.

**On the site** (`src/viewer/audio.ts`): sound is on, the button and the key M turn it off for good. Browsers allow no sound before the first click or key, so on a page opened directly the greeting waits for that. The player changes nothing about loudness: files come finished, a limiter and a soft ceiling only catch the moments when two blows meet. If the picture stutters while something builds up, the sound goes back by as much, so the blow is still heard when it is seen. Slow motion in a clip is taken into account; slow playback lowers sounds but not voices. Files are fetched after the model, and freed when leaving (about 20 MB decoded per champion). No sound costs graphics time. All sounds of the 15 figures together are 13.2 MB; one visitor loads only those of the champion they look at.

I cannot listen (Claude). What was checked are loudness, bass, width, pictures of the sound, the timing against the picture, and the words with a speech recogniser. Whether it *feels* right is for the user to say.

## Blockbench toolkit notes

- `look.js` is for looking while you work. Load it once per Blockbench window, then: `PREVIEW(id, …)` builds the model and photographs it from several sides, `POSE(id, [[clip, time, [views]], …])` photographs any moment of any clip with the cloth settled, `BUILDW(id)` does the full build, `CLIP(…)` photographs the baked clip. The pictures land in `.shots/`. How to load it is in the head of the file.

- **Heroes start from `hero.js`** (`build.js` and `look.js` load it). `const H = F.body({ female, mats: { torso, arms, hands, legs, feet, neck, pelvis }, skip: ['calf', …] })` makes the standard bones and a human body; `H` holds the landmarks (shoulder, elbow, wrist, hip, knee, ankle, head) armour is hung on. `skip` what a plate replaces. `F.faceMaterials(); F.face({ at: H.head, hair, lips, iris, age, beard, look: { … }, marks: [ … ] })` makes the head with a painted face. `npm run asset:new` gives a hero to start with.
- **Tapered blocks**: every box takes `top` and `bot`: `[width, depth, shift x, shift z]`, the first two as a share of the box. `{ top: [.7, .7] }` is a cone with a flat end. `F.beam` is a box from point to point, `F.curve(bone, name, points, [w0, w1], [d0, d1], mat)` a bent chain of them (horns, locks, tails). They export as ordinary cubes with moved corners, in the same draw call.
- **Draw instead of build**: `draw` on a box paints lines and emblems with a lit and a dark edge; `F.strokes([{ pts, w, mat }])` gives a picture that runs across several boxes (an emblem on a cape).
- A skirt that is open in front: give its chains `sheet` and `round: true`, or the sheet is ironed flat and pulls inwards.
- `forge.js` painters: flat, plate, gilt, cloth, scale, carved, glow, leather, wrap, wood, quilt, weave, fur, patina, and for heroes skin, enamel (coloured plate), mail, hair, feather. For a pattern that runs across many boxes (a wing), use the `paint` option and work from `p.pos`. See Velisande's recipe.
- The atlas may have any size. Blockbench pads textures to a power of two on export; `asset:build` undoes that.
- **Look at the face from the site's first view** (`--views 24 --el 5`) through the whole idle, one picture a second. Portraits are often taken from the other side: Sibylla's python lay across her eyes for three seconds of every idle, and only the page showed it.
- Modelling helpers: `F.local(bone, [x, y, z])` authors a weapon around its own origin. `F.fist(box, bone, wrist, mat, k)` makes a closed hand; whatever it holds runs through the wrist point minus 3.2 k. `F.raise(n)` stands everything after it n units higher (stilts, riders), `F.raise(0)` ends that.
- Shortcuts for `model.js`: `F.palette({ name: 'dark … light' })` with 6 to 8 hex colours without `#`, `F.materials({ … })`, `F.beam(bone, name, from, to, w, d, mat)` for a box between two points (its length runs along the box's own Y).
- Atlas full? Mark hidden faces with `skip` and large plain boxes with `coarse` before making anything smaller.
- `paint` runs after emblems are drawn. Leave their pixels alone with `if (p.c.ramp !== 'base') return;`. The `glow` painter draws a plus on tiny faces; for eyes use `paint: p => { p.c.t = .5; }`.
- `quilt` needs `patches`, `cell` and `shared` on the material.
- `ao: 'none'` on a bone keeps scarves, lanterns and upper arms free of baked shadow.
- `F.rig({ edged: true })`: the weapon's +Z is the striking side and never turns round. `rw: 1` in a pose keeps a weapon where it is while the body leans; use it for staffs and long weapons.
- Rig options: `grip` is the distance from the left wrist to the middle of the grip (3.2 k for `F.fist`). `grip2Bone` lets the left hand hold a moving part of the weapon, such as the second half of a pair of shears.
- A chain with `off: ['death']` is not simulated in these clips: the clip moves its bones itself (Kentledge's anchor chain is pulled taut and holds her).
- Cloth: chains with the same `sheet` hold together. `closed: true` joins the last strip to the first (a skirt), `stretch` is how far neighbours may spread (1.24 for a wide skirt). `F.legCaps(x, hip, knee, ankle, r1, r2)` makes the leg colliders it hangs on.
- A broad panel on a single chain (a road, a banner that drags) is hit by legs at its edges, not only in the middle: give the leg colliders `wide` (units to each side) and the chain `lateral`, or it fans apart and the boots go through (Turnpike's `rig.js`).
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

- A window into the sky is a material with `sky: 1` and the painter `sky`; its ramp is only the tint. `asset:build` stores it in the red channel of the metal/roughness texture, so it costs no extra texture and no extra draw call.
- Things that fold (wings, fans, blades): `F.aim(a, facingA, b, facingB)` gives the turn from one pose of a blade to the other, `F.eulerOf` the angles for a key. Examples: both recipes of Thuban.
- To put a bone at a place in the world, whatever carries it (a planted weapon, a thing handed over): `st.set('w:<bone>', { p, y, z, k })`. `k` blends it in and out. A function `(at) => ({ p, y, z, k, s })` runs after arms and legs are solved and can ask where a point of the model is now: `at('hand_l', [x, y, z])`. That is how Brontide's rope always ends in his hand.

## Drafts

An asset without a GLB and without a `build.json` is a draft. It is skipped with a warning and does not block the site.

## Performance

The user's PC got hot and loud, so the graphics load is a requirement, not a detail.

- The viewer draws at most 60 frames per second, 30 when the window is not in focus or nobody has touched it for a minute, and none when it is off screen (`FULL`, `CALM` and `REST` in `src/viewer/viewer.ts`).
- The sky's noise is baked once per stage (`src/viewer/sky.ts`). Do not put animated noise back into the sky shader.
- Budget: at most 4 ms of graphics time per frame at 3440 x 1300 on the RTX 5060 Ti. At 60 fps that is a share of 24 %. Measure it with `node tools/pipeline/load.mjs vorhelion bobbin@ability1` (dev server running). `__viewer.gpuMs()` is only a rough hint: it reads far too low in a headless browser.
- When the graphics card is slow for most of 90 frames, the site lowers its quality by itself. Single long frames while something loads do not count.
- Loading: one viewer serves the whole site (`src/viewer/shared.ts`). It starts in a quiet moment on the library page, builds what all champions share, moves from page to page and is parked in between (nothing drawn, nothing heard). Pointing at "View in 3D" already builds that champion. Never make a second `Viewer` in a page.
- Shaders are asked for in trial frames that draw nothing (`build()` in `viewer.ts`), so the driver builds them side by side. An effect whose material only appears later, in the middle of a clip, makes that clip stutter: everything has to exist in `warm()` or `need()`. `node tools/pipeline/late.mjs <id>` lists shaders that came too late; it has to end with 0.
- Loading is measured with `node tools/pipeline/boot.mjs <address> <id>` (first visit with an empty browser, then a second one), best on a production build. Hazard, 2027-01-02: first visit by a direct link 5.9 s before, 2.6 to 3.1 s now; second visit 2.2 s before, 1.7 s now; from the library 3 to 6 s before, 1 s now; the same champion again at once. Most of what is left is the graphics driver, which needs about 1.7 s for a champion it has never seen.
- Noise in a vertex shader is expensive for the driver, not for the frame: six `mx_noise_float` in `sea` made every champion with water wait half a second longer on a first visit. Work it out once per block and reuse it. To find such a shader, load the page with one kind of effect taken out at a time, and alternate with Hazard: other programs change the numbers by a second. Halcyon and Sibylla, 2027-01-02, with a game running: 3.4 s, Hazard next to them 3.2 s.
- Before an entrance starts, the viewer waits until the graphics driver has built every shader (`settle()`). Skipping that saves nothing: the driver then works through the queue during the first seconds, and they stutter.
- Anything a model loads must be freed in `AssetModel.dispose()`. After switching through all champions twice, `__viewer.renderer.info.memory.textures` must not keep growing.

Measured on that PC at 3440 pixels wide, 180 Hz screen (share of the graphics card used by the site, power of the whole card):

| | Share | Power |
| --- | --- | --- |
| Before | 54 to 58 % at about 110 fps | 121 to 128 W |
| Now, in use | 16 to 20 % at 60 fps | 56 to 79 W |
| Now, resting | 8 to 10 % at 30 fps | 44 to 55 W |
| Off screen | 0 % | 48 W |

Per champion, measured 2026-12-30 with `load.mjs`: Vorhelion 20 %, Ottilie 19 %, Bobbin 18 %, Kilder 17 %, Hernshaw 15 % (the last four during their ability). The uncommons, during their ability: Tallis 19 %, Aldous 18 %, Constance 17 %, Oona, Posy and Crispin 16 %, Paddock 15 %. The new rares, during an ability: Olibane 19 %, Ambry 19 %, Lancet and Hyssop 19 %, Dodman, Mawkin, Quern and Carronade 18 %, Rackett, Lucan and Tarantelle 17 %, Ottavo 17 %, Withy 16 %, Pipette 15 % (Vorhelion in the same session: 21 %). The epics, during an ability, measured after the rares: Skerry and Armilla 17 %, Tymbal, Amadou, Nan and Esca 16 %, Turbary, Fairlie and Corbel 15 %, Baleen and Orison 14 % (Vorhelion: 20 %). The legendaries of 2026-12-31, during the ultimate: Diapason 23 %, Perigee 21 % (peaks of 26 %), Ostiary 15 %, Anthesis 14 % (18 % in Close at Dusk); standing still 16 to 18 %. Vorhelion after his rebuild: 20 % standing still and in the basic attack, 19 % in the ultimate, 16 to 17 % in the other two (Ostiary standing still in the same session: 17 %). The frame rate in this test moves between 52 and 60 with whatever else the PC is doing, so always measure an older champion next to a new one. If the frame rate drops below 50 and the shares look too good, another program has the card: check `nvidia-smi` and measure again.

Thuban, 2026-12-31, with two forms in memory: Base Form 17 % standing still, 16 to 17 % in every ability; Awakened Form 18 % standing still, 15 to 18 % in every ability (Vorhelion in the same session: 19 %). A game and a Java program ran at the same time.

Oriflamme and Brontide, 2027-01-01: 15 % standing still, walking and during the ultimate (Vorhelion in the same session: 19 %). Kentledge and Colophon, 2027-01-01: 12 to 17 % and 12 to 17 %, whatever they do, at 60 fps. Hazard and Turnpike, the same evening: 11 to 15 % and 13 to 19 % (most in Holloway, all leaves), Colophon next to them 11 %. Readings below 50 fps are worthless, repeat them. Halcyon and Sibylla, 2027-01-02: 16 % and 17 % standing still, 17 to 23 % and 15 to 19 % in the abilities (most in Still Water, shields all round him), at 60 fps.

Other programs were running, so compare the shares rather than the watts.

## Stages

One JSON file per environment in `library/stages/`. Copy one, change it, and it shows up in the switcher (`order` sorts it, the neutral Gallery is last). Each legendary has a stage of its own: Zenith, Moonless, Ebb, Whiteout, Thaw, Armistice, Squall, Soundings, Flyleaf, Small Hours, Byway, Vigil, Hush, Breakwater, Mirebronze. Mythics too: True North. Last Noon was Vorhelion's first one and now belongs to everybody. `under` puts that many layers of rock below the floor, for stages that get turned over. `set` places pieces of the stage kit (`dais`, `column`, `column_broken`, `sunring`, `rubble`, `brazier`, `banner`, `slab_a`, `slab_b`). Limits: 3 `lights`, 2 `points`. More would cost every visitor frame rate.

**Painted distance** (`sky.far`, `src/viewer/vistas.ts`): a list of shapes, furthest first, baked into the sky once, so they cost nothing per frame. Each has `kind` (`arches`, `towers`, `cliffs`, `trees`, `temple`, `columns`, `haze`, `water`), `color`, and if wanted `rim` (a lit edge), `h` [lowest, highest], `base`, `n` (how many), `from` and `to` (the part of the round view), `blur` (2.4), `alpha`, `seed`. Two or three layers in one colour family, the furthest the palest, then `water` or `haze` at the foot. Look all the way round for a seam.

The kit is a Blockbench model too: `library/environments/_stage-kit/`. Folders that start with `_` are never listed on the site.

## Hosting limits

Vercel Hobby, checked 2026-12-30 on https://vercel.com/docs/limits and https://vercel.com/docs/plans/hobby:

- 100 GB transfer and 1 million requests a month
- 100 deployments a day, 45 minutes per build
- 100 MB per upload with the Vercel CLI. Deploying from Git avoids that limit
- `.glb` is not compressed by Vercel, so the pipeline does it

A first visit to a champion page is about 2 MB, so 100 GB is roughly 50,000 first visits. Returning visitors load almost nothing, because asset files carry a hash in their name and are cached for a year. The library build warns above 2.5 MB per asset and 80 MB in total. If the library outgrows that, move GLBs to object storage and change the URLs in `build-library.mjs`.

The free plan is for personal or non-commercial use only (section 4 of https://vercel.com/legal/terms, dated 2026-10-19). Move to Pro before the project earns money.
