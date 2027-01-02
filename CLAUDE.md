# Champion Library

Asset library and 3D test site for a voxel champion-collector RPG. Raid: Shadow Legends is a reference for genre and polish only; every design here is original.

## At the start of every session

Read these two files before doing anything with assets. They hold what the user likes:

1. `docs/FEEDBACK.md`: everything the user has said about style, newest first. It overrides the style guide.
2. `docs/STYLE_GUIDE.md`: the look, by rule and by named style.

Before building or changing an asset also read `docs/PIPELINE.md`.

## When the user gives feedback

- Record it the same turn: a dated line in `docs/FEEDBACK.md` with their words, plus what it means for later work.
- About one asset: also add `{ "date", "note" }` to `design.feedback` in that asset's `asset.json`.
- They like a style: mark that style **Approved** in `docs/STYLE_GUIDE.md` and reuse it for later assets. They dislike something: add it to that style's "Avoid" list.

## Rules

- Models are made in Blockbench through the Blockbench MCP. If the MCP is not connected, say so; do not build models in code instead.
- The `.bbmodel` is the editable source and is always kept next to the exported `.glb`. `recipe/*.js` documents how it was built. Running a recipe replaces the `.bbmodel`, so if someone edited it by hand, ask before rebuilding.
- One Blockbench build at a time. Wait until `window.BUILD_DONE` is a number before starting the next. Never close or overwrite Blockbench tabs that this toolkit did not create.
- Champions look humanoid: two legs, two arms, head, shoulders, waist. The three creatures in the pool (Carronade, Paddock, Withy) stay, no new ones (`design.body: "creature"`, counted by `asset:check`).
- New champions are fantasy heroes one understands in a second (Raid, Age of Magic, Infinite Magicraid, Void Hunters as the reference for the look, never copied): a human body, few big shapes, one twist, one glowing weapon. "The hero look" in the style guide comes before older rules; the user's example pictures are in `assets/raid_example_champions/`.
- Commons, uncommons and rares stay simple: cube and height budgets are in `library/taxonomy.json`, the reasons under "Rarity ladder" in the style guide.
- Every champion needs: idle, walk, run, attack, its abilities, hit, death, victory. A Mythic is two complete forms in two folders (`formOf`), each with a basic attack, 3 abilities and a Transform, plus the clips transform and arrive (`docs/PIPELINE.md`, Two forms).
- Every legendary and mythic gets a voice and sounds from the ElevenLabs MCP, nobody else does. Nobody speaks during attacks, abilities, Transform or arrival (five fight side by side): words only in greeting, death and victory. Effects are mixed from layers and have to be as big as the picture. Never more than 10,000 credits for the whole project, ever: book in `library/audio-credits.json` with `tools/pipeline/credits.mjs` before generating (`docs/PIPELINE.md`, Audio). Never delete `audio/source/`.
- Adding an asset must not need changes in `/src`. If it does, improve the site so the next asset will not.
- Before showing the user anything, look at it: several angles in Blockbench, then on the site during every clip (`tools/pipeline/shots.mjs`), front, side and back, with and without effects. Fix clipping, pivots, texture errors, weak silhouettes and flat light first. If it is merely okay, keep going.
- The site must not heat up the user's PC: at most 4 ms of graphics time per frame, 60 fps, less when idle (`docs/PIPELINE.md`, Performance). Measure after every change to the viewer.
- Budgets: 2.5 MB per GLB, one draw call per champion, 255 bones. The site must fit Vercel's free Hobby plan (limits in `docs/PIPELINE.md`).
- Do not commit or push unless the user asks.

## Commands

```
npm run dev                                   site on http://localhost:5180, reloads when /library changes
npm run asset:new -- champions <id> "<Name>"  scaffold an asset
npm run asset:build -- <id>                   raw Blockbench export -> game-ready GLB
npm run asset:portrait -- <id>                card and banner art (dev server must be running)
npm run asset:audio -- <id>                   recordings -> levelled sounds for the site (legendary, mythic)
npm run asset:check                           validate all metadata, clips and effects
npm run build                                 library + typecheck + production build
```

## Map

- `library/<category>/<id>/`: one folder per asset. `library/taxonomy.json`: categories, factions, rarities, roles, styles. `library/stages/*.json`: environments and lighting.
- `tools/blockbench/`: toolkit that runs inside Blockbench (`forge.js` modelling, `hero.js` human body and face, `forge-motion.js` animation, `build.js` one-call build, `look.js` previews while you work).
- `tools/pipeline/`: Node scripts for export, validation, portraits and screenshots.
- `src/viewer/`: three.js viewer (WebGPU with WebGL 2 fallback, TSL shaders). `src/ui/`: React pages.
