# Style guide

Read `FEEDBACK.md` first. Each asset's own palette, proportions and techniques are in its `asset.json` under `design`.

## The look in one paragraph

Dense voxel sculpture, not toy bricks. Bodies are built from many small overlapping boxes at one fixed pixel size, painted by hand-style ramps with baked occlusion, then lit like a film set. Everything the game draws, including fire, shockwaves, clouds and interface corners, sits on a pixel grid, so nothing looks pasted in.

## Rules for every asset

**Form**
- Design the silhouette first. It must be recognisable as a flat black shape from front, side and back.
- One big idea per character, visible at thumbnail size. Vorhelion: a black sun in an open ribcage.
- Layer: body, under-armour, plate, trim, then loose or floating parts. Overlap boxes by at least 0.3 units and offset faces so no two surfaces share a plane (flicker).
- Break symmetry on purpose: one shoulder, one side of a mask, one horn.
- Box sizes vary. Large calm plates next to small busy detail. Avoid even noise everywhere.

**Texture**
- 2 pixels per unit everywhere (32 per metre). Never mix densities on one model.
- Ramps of 6 to 8 colours, dark to light, with the hue shifting along the ramp (shadows cooler or redder, lights warmer).
- Real maps: normal, metal, roughness, glow. Gold and steel come from metalness, not from yellow paint.
- Emblems and trims are drawn as pixel bitmaps with bevels.

**Glow has a hierarchy.** Decide what burns, and let everything else smoulder.
1. Burns: one heart, one eye, one weapon light.
2. Smoulders: tips and edges, about 40 % strength.
3. Barely lit: gems and inlays as coloured glass, about 20 %.
If everything glows, nothing does.

**Motion**
- Clean A-pose, pivots at real joints, the standard bone names from the starter recipe.
- Anticipation, fast hit (2 to 4 frames), a held impact, overshoot, slow recovery. Heavy characters lead with the hips.
- Feet are planted by IK and never slide. Two-handed grips are solved, not guessed.
- Cloth is simulated and collides with legs and with cloth worn under it. Floating parts have their own bones and lag behind.
- Nothing is ever fully still in idle.

**Effects**
- The first frame of an effect belongs to a frame of the animation. Check it by scrubbing.
- Build in three beats: gather (things flow inward, world dims), hit (short freeze, flash, shake, ring), aftermath (embers, cracks cooling).
- Dim the world, not the champion.
- Screen flash at most 0.14 s. Keep ring, trail and beam glow near 1. More only turns to white.
- An ultimate gets its own camera, darkness and one image worth a screenshot.

**Light**
- Key, two coloured rims, one warm accent. The backdrop contrasts with the champion's main colour: warm champion, cooler sky.
- Check every asset on all stages. Gallery shows errors, First Light shows weak textures, Moonwake shows weak glow.

## Rarity ladder

| Rarity | Silhouette | Material | Glow and motion |
| --- | --- | --- | --- |
| Common | One clear shape, no floating parts, about 100 to 170 cubes | Cloth, leather, iron. No gold | None. Simple effects |
| Uncommon | One distinctive piece (hat, shield, pack), up to about 250 | One accent metal | One small light |
| Rare | Layered armour, a signature weapon, up to about 280 | Trim and an emblem | Accent glow, light cloth motion |
| Epic | Broken symmetry, cape or wings, up to about 380 | Two metals, patterned cloth | A second glow tier, simulated cloth |
| Legendary | Reads from any side, parts beyond the body outline, about 400 to 600 | Full material set, story in the damage | Heart light, floating parts, ultimate with its own camera |
| Mythic | Changes shape during abilities | One material nobody else has | Permanent aura that affects the stage |

**Commons are the working people of their faction.** Rarity is social rank: a legendary is what the faction prays to, a common is whoever sweeps up afterwards. Give each one a job, the tool of that job as the oversized shape, and one joke that the face plays completely straight. They earn their place through silhouette and movement, never through glow. Effects are matt bits of their own material (dust, water, splinters, cloth) with small shakes.

The five commons, so the next ones stay different: square and braced (Garrick), a wide white hat over a bell shape (Ottilie), 5 m tall and thin (Hernshaw), round (Kilder), low with a tail (Bobbin).

**Uncommons have been trusted with one light.** Somebody handed them a stove, a candle, a lamp or a firefly, and looking after it is their whole personality. The light sits in the one distinctive piece, the ability is what that light does when it is let out, and it goes dark in the death clip. An uncommon may have a companion (cat, goose, firefly) as long as it belongs to the silhouette.

The eight uncommons, so the next ones stay different: a roof hat over a small body (Sedge), a stove towering over a stout cook (Oona), one straight vertical candle (Tallis), wide and squatting under a parasol (Paddock), a rider on two bird's legs (Posy), a bust on a ship's bow without legs (Constance), thin with antennae and backward knees (Crispin), a wide flat triptych that folds into a box (Aldous).

Only legendary and mythic have floating parts. Below epic, an effect that never stops is at most a small light and a few drops.

Each champion so far has one light colour, and it gets rarer up the ladder: none (all commons), then the uncommons: wisp yellow-green (Sedge), stove orange (Oona), candle gold (Tallis), swallowed-lamp lime (Paddock), storm-lantern amber (Posy), sea green (Constance), firefly pink (Crispin), ruby (Aldous). Above them deep cyan (Maren), rose (Velisande), solar orange (Vorhelion).

## Named styles

### Gilded Relic (`gilded-relic`)

Status: **proposed** with Vorhelion, not yet approved by the user.

- **Idea**: sacred objects worn as armour. Something holy is locked inside, and it is leaking.
- **Palette**: obsidian indigo `#241f38`, antique gold `#c9973f`, relic ivory `#e6d6b4`, amethyst cloth `#4b2a5e`, ember lining `#a33a1c`, one light colour (Vorhelion: `#ff8a1e`). Roughly 60 % dark, 25 % gold, 10 % cloth and ivory, 5 % light.
- **Proportions**: heroic, about 7 heads, wide shoulders over a narrow waist, large hands and greaves, sacred geometry behind the head.
- **Techniques**: dark enamel plate with gilt edge on every panel, ivory only for faces and bone, cracks filled with light, cloth dark outside and hot inside.
- **Vary it with**: another light colour, another sacred shape (arch, wheel, censer, bell), another thing locked inside.
- **Avoid**: gold on large flat areas, more than one light colour, glow on every edge.

### Hearth and Timber (`hearth-timber`)

Status: **Approved** with Garrick (common), 2026-12-30: "Perfect".

- **Idea**: household things pressed into service. A front door is a shield, a cooking pot is a helmet.
- **Palette**: painted wood, quilt patches in worn colours, black iron, linen. No gold, no glow.
- **Proportions**: stocky, about five heads, one oversized everyday object that makes the silhouette.
- **Techniques**: `wood` with worn paint, `quilt` patches, forged iron with a few rivets.
- **Uncommons** (Oona, Posy, 2026-12-30, not yet judged): one real fire or lantern is allowed, and one glazed or enamelled material (green stove tiles, blue enamel pan) next to the matt wood and wool. An animal of the household may help.
- **Vary it with**: another trade, another object (cartwheel, church pew, washboard).
- **Avoid**: anything polished, noble or magical.

### Fen Wicker (`fen-wicker`)

Status: **Approved** with Sedge (uncommon), 2026-12-30: "Perfect".

- **Idea**: grown and woven, not forged. Useful, damp and slightly suspicious.
- **Palette**: reed yellow, moss, waxed brown, a little green copper, one wisp light.
- **Proportions**: small and top-heavy, about four and a half heads, a hat wider than the shoulders.
- **Techniques**: `weave`, `fur` as moss, small animals and tools as secondary motion.
- **Commons** (Hernshaw, 2026-12-30, not yet judged): no light. Plume-grey reed instead of yellow, waxed brown, one mustard cloth as the warm accent, everything lashed together with cord.
- **Animals** (Paddock, 2026-12-30, not yet judged): the champion may be the animal itself. Clothes are woven and slightly too small, the light may be inside the body. Keep it dim enough that the clothes in front of it stay readable.
- **Vary it with**: another carrier for the light (jar, gourd, fish trap), another animal to pretend to be.
- **Avoid**: hiding the face under the brim, more than one light.

### Tidebound (`tidebound`)

Status: **Approved** with Maren (rare), 2026-12-30: "Perfect".

- **Idea**: a diver's suit that somebody else is wearing now.
- **Palette**: sea iron `#334557`, wet bronze `#c59348`, verdigris `#3d7672`, drowned blue `#223e5e`, coral `#c55a49` as the only warm accent, cyan light `#22c8e6`.
- **Proportions**: heavy and round, about five and a half heads, lead soles, one shoulder overgrown.
- **Techniques**: `patina` that spares the edges, light behind thick glass, barnacles, kelp and hoses as loose parts. Every move ends in a heavy stop.
- **Vary it with**: another ship's part (anchor, wheel, figurehead), another growth.
- **Avoid**: verdigris everywhere (bronze must stay readable), a blue stage behind blue armour.

### Moonsilk (`moonsilk`)

Status: **Approved** with Velisande (epic), 2026-12-30: "Perfect".

- **Idea**: a nobility of insects. Soft shapes with needle-sharp ends.
- **Palette**: moon silver `#b7b8cf`, blackened silver `#312b43`, moon silk `#9d95b2`, wing plum `#592c5f`, cream fur `#ebdfc8`, rose light `#ff3fa8`.
- **Proportions**: slender, seven and a half heads, narrow waist between a wide ruff and a wide hem. Wings are a cloak when folded.
- **Techniques**: patterns painted across many boxes, fur collar falling outward, simulated gown and thread, damage mended in silver.
- **Uncommons** (Crispin, 2026-12-30, not yet judged): the staff of the court. Velvet and linen instead of silk and silver, wings stay folded as a tailcoat and only show in the ability. Wing colours stay dusty, bright pink turns to candy.
- **Vary it with**: another insect (beetle, mantis, dragonfly), another wing pattern, another stolen light.
- **Avoid**: round eyes with a frame (they read as spectacles), bright silver on large flat areas (it flares).

### Cinder Habit (`cinder-habit`)

Status: **proposed** with Ottilie (common), not yet approved by the user.

- **Idea**: the staff of a burnt-down cathedral. The house of the sun after closing time.
- **Palette**: soot-plum cloth, starched white, ash grey apron, burnt-red lining, plain wood and iron. A few embers in the hem, nothing brighter.
- **Proportions**: a bell shape, about six heads, one huge starched headdress.
- **Techniques**: the skirt is one closed ring of simulated cloth, burn holes and ash drawn into the hem, matt everywhere except the iron.
- **Vary it with**: another church duty (bell ringer, candle snuffer, grave digger), another folded headdress.
- **Uncommons** (Tallis, Aldous, 2026-12-30, not yet judged): what was saved from the fire. One flame, tarnished brass as the accent metal, and one precious material: beeswax, or a painted panel with starry blue and gold leaf.
- **Avoid**: polished gold, a clean hem, a tool that crosses the headdress, crosses and other real religious signs (the faction prays to the sun).

### Salt and Stave (`salt-stave`)

Status: **proposed** with Kilder (common), not yet approved by the user.

- **Idea**: what the sea did not want. The drowned crew, dressed in cargo.
- **Palette**: wet oak, rust-red hoops, drowned blue-grey skin, navy knit, bone white stripes, one red crab.
- **Proportions**: round, about three and a half heads, short legs under one big container.
- **Techniques**: real staves with gaps in a ring, hoops as separate boxes, crusts of salt and barnacles only at the bottom, one small animal with a life of its own.
- **Vary it with**: another container (crate, bell, lifeboat, net float), another animal.
- **Uncommons** (Constance, 2026-12-30, not yet judged): painted ship's carving with chipped colour over grey wood, gilt only on carved edges, one glass lantern. Water is built from boxes with flat streaks and a foam cap; noise makes it look like ice.
- **Avoid**: bronze and glowing helmets (that is Tidebound), barnacles that look like dice, green everywhere.

### Threadbare (`threadbare`)

Status: **proposed** with Bobbin (common), not yet approved by the user.

- **Idea**: the workshop behind the ball. Everything at the Moth Court is still being made.
- **Palette**: muslin `#c6bb9f`, worn velvet `#432448`, pattern paper `#b99a67`, caterpillar green `#a9bf7a`, pincushion red `#882740`, tape-measure yellow `#d8a93c`.
- **Proportions**: under three heads, big black eyes without a frame, soft and low.
- **Techniques**: one half finished and one half unfinished, split down the middle. Loose basting only at hems, wing patterns drawn as a cutting pattern with dashed lines.
- **Vary it with**: another larva or another trade (milliner, lamplighter, shoemaker), another half-finished garment.
- **Avoid**: stitches on every edge and woven texture on muslin (both turn into noise from a distance), silver and silk (that is Moonsilk).

## Interface

- Stepped pixel corners are the signature shape. Colours come from the champions: ink `#0c0a14`, bone `#f0e5cd`, gold `#e0a845`, plus the asset's rarity and faction colour.
- Names are set in Jacquard 24, everything else in Sofia Sans Condensed.
- The champion is the page. Panels stay out of the middle and can be hidden with H.
