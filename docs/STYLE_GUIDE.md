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

Only legendary and mythic have floating parts. Below epic, an effect that never stops is at most a small light and a few drops.

Each champion so far has one light colour, and it gets rarer up the ladder: none (Garrick), wisp yellow-green (Sedge), deep cyan (Maren), rose (Velisande), solar orange (Vorhelion).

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

Status: **proposed** with Garrick (common), not yet approved by the user.

- **Idea**: household things pressed into service. A front door is a shield, a cooking pot is a helmet.
- **Palette**: painted wood, quilt patches in worn colours, black iron, linen. No gold, no glow.
- **Proportions**: stocky, about five heads, one oversized everyday object that makes the silhouette.
- **Techniques**: `wood` with worn paint, `quilt` patches, forged iron with a few rivets.
- **Vary it with**: another trade, another object (cartwheel, church pew, washboard).
- **Avoid**: anything polished, noble or magical.

### Fen Wicker (`fen-wicker`)

Status: **proposed** with Sedge (uncommon), not yet approved by the user.

- **Idea**: grown and woven, not forged. Useful, damp and slightly suspicious.
- **Palette**: reed yellow, moss, waxed brown, a little green copper, one wisp light.
- **Proportions**: small and top-heavy, about four and a half heads, a hat wider than the shoulders.
- **Techniques**: `weave`, `fur` as moss, small animals and tools as secondary motion.
- **Vary it with**: another carrier for the light (jar, gourd, fish trap).
- **Avoid**: hiding the face under the brim, more than one light.

### Tidebound (`tidebound`)

Status: **proposed** with Maren (rare), not yet approved by the user.

- **Idea**: a diver's suit that somebody else is wearing now.
- **Palette**: sea iron `#334557`, wet bronze `#c59348`, verdigris `#3d7672`, drowned blue `#223e5e`, coral `#c55a49` as the only warm accent, cyan light `#22c8e6`.
- **Proportions**: heavy and round, about five and a half heads, lead soles, one shoulder overgrown.
- **Techniques**: `patina` that spares the edges, light behind thick glass, barnacles, kelp and hoses as loose parts. Every move ends in a heavy stop.
- **Vary it with**: another ship's part (anchor, wheel, figurehead), another growth.
- **Avoid**: verdigris everywhere (bronze must stay readable), a blue stage behind blue armour.

### Moonsilk (`moonsilk`)

Status: **proposed** with Velisande (epic), not yet approved by the user.

- **Idea**: a nobility of insects. Soft shapes with needle-sharp ends.
- **Palette**: moon silver `#b7b8cf`, blackened silver `#312b43`, moon silk `#9d95b2`, wing plum `#592c5f`, cream fur `#ebdfc8`, rose light `#ff3fa8`.
- **Proportions**: slender, seven and a half heads, narrow waist between a wide ruff and a wide hem. Wings are a cloak when folded.
- **Techniques**: patterns painted across many boxes, fur collar falling outward, simulated gown and thread, damage mended in silver.
- **Vary it with**: another insect (beetle, mantis, dragonfly), another wing pattern, another stolen light.
- **Avoid**: round eyes with a frame (they read as spectacles), bright silver on large flat areas (it flares).

## Interface

- Stepped pixel corners are the signature shape. Colours come from the champions: ink `#0c0a14`, bone `#f0e5cd`, gold `#e0a845`, plus the asset's rarity and faction colour.
- Names are set in Jacquard 24, everything else in Sofia Sans Condensed.
- The champion is the page. Panels stay out of the middle and can be hidden with H.
