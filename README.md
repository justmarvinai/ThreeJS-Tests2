# Champion Library

Voxel champions, props and environments for a champion-collector RPG, made in Blockbench and shown in real-time 3D.

## Run it

Needs Node 20.19 or newer.

```
npm install
npm run dev
```

Open http://localhost:5180.

## Deploy to Vercel

Import the repository on vercel.com and press Deploy. `vercel.json` already holds every setting. Pushes to `main` then deploy by themselves. Without Git: `npx vercel`, then `npx vercel --prod`.

## Keys on a champion page

| Key | Does |
| --- | --- |
| 1 to 9 | Play that animation |
| Space | Pause or continue |
| L | Repeat the clip |
| R | Turntable |
| H | Hide the interface |

Add `?webgl` to an address to force the WebGL 2 fallback, or `?q=low`, `?q=medium`, `?q=high` for a fixed quality.

## Where things are

- `library/`: assets, metadata, stages, taxonomy
- `docs/PIPELINE.md`: how to add an asset
- `docs/STYLE_GUIDE.md` and `docs/FEEDBACK.md`: the look, and what has been said about it
- `tools/`: Blockbench toolkit and export scripts
- `src/`: the site (Vite, React, three.js)
