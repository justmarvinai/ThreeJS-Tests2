import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore plain ESM script
import { buildLibrary } from './tools/pipeline/build-library.mjs';

const MIME: Record<string, string> = { '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
/**
 * Rebuilds /public/library whenever something in /library changes and serves it directly. Vite lists /public only once at
 * start-up, so without this a newly added asset would need a restart.
 */
const library = (): Plugin => ({
  name: 'library', apply: 'serve',
  configureServer(server) {
    const run = () => { try { buildLibrary(); return true; } catch (e) { server.config.logger.error(String((e as Error).message)); return false; } };
    run(); server.watcher.add('library'); let t: NodeJS.Timeout;
    server.watcher.on('all', (_, f) => { const p = f.replace(/\\/g, '/'); if (!/(^|\/)library\//.test(p) || /(^|\/)public\//.test(p) || /\.raw\.glb$|\/recipe\/|\/textures\/|\/audio\/source\/|\.bbmodel$/.test(p)) return; clearTimeout(t); t = setTimeout(() => { if (run()) server.ws.send({ type: 'full-reload' }); }, 250); });
    const root = path.resolve('public/library');
    server.middlewares.use('/library', (req, res) => {
      const f = path.join(root, decodeURIComponent((req.url ?? '').split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.statusCode = 404; return res.end('Not found'); }
      res.setHeader('Content-Type', MIME[path.extname(f)] ?? 'application/octet-stream'); res.setHeader('Content-Length', fs.statSync(f).size); res.setHeader('Cache-Control', 'no-cache'); fs.createReadStream(f).pipe(res);
    });
  },
});

export default defineConfig({
  plugins: [react(), library()],
  server: { port: 5180, watch: { ignored: ['**/.shots/**', '**/*.bbmodel', '**/public/library/**'] } },
  build: { target: 'esnext', chunkSizeWarningLimit: 1600 },
});
