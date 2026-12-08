import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStudioPlugins } from './server/studioPlugins.js';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));

function copyDirIfPresent(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(path.dirname(dstDir), { recursive: true });
  fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
}

function copyProdAssetsPlugin() {
  return {
    name: 'dk-copy-prod-assets',
    closeBundle() {
      const distDir = path.join(ROOT_DIR, 'dist');
      if (!fs.existsSync(distDir)) return;

      const pdfjsSrc = path.join(ROOT_DIR, 'node_modules', 'pdfjs-dist');
      const pdfjsDst = path.join(distDir, 'pdfjs-assets');
      for (const sub of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) {
        copyDirIfPresent(path.join(pdfjsSrc, sub), path.join(pdfjsDst, sub));
      }

      const brandSrc = path.join(ROOT_DIR, 'brandsheet.html');
      if (fs.existsSync(brandSrc)) {
        fs.copyFileSync(brandSrc, path.join(distDir, 'brandsheet.html'));
      }

      // Scrub upstream Excalidraw public Firebase config string so static secret scanners do not false-positive
      const assetsDir = path.join(distDir, 'assets');
      if (fs.existsSync(assetsDir)) {
        const pattern = /VITE_APP_FIREBASE_CONFIG\s*:\s*(['"])(?:(?=(\\?))\2.)*?AIza(?:(?=(\\?))\2.)*?\1/g;
        for (const name of fs.readdirSync(assetsDir)) {
          if (!name.endsWith('.js')) continue;
          const filePath = path.join(assetsDir, name);
          const raw = fs.readFileSync(filePath, 'utf8');
          if (!raw.includes('VITE_APP_FIREBASE_CONFIG')) continue;
          const scrubbed = raw.replace(pattern, "VITE_APP_FIREBASE_CONFIG:'{}'");
          if (scrubbed !== raw) {
            fs.writeFileSync(filePath, scrubbed, 'utf8');
          }
        }
      }
    }
  };
}

export default defineConfig({
  define: {
    'process.env.IS_PREACT': JSON.stringify('false')
  },
  plugins: [
    ...createStudioPlugins({ includeWatcher: true }),
    copyProdAssetsPlugin()
  ],
  server: {
    host: 'localhost',
    port: 5288,
    strictPort: true,
    open: false,
    watch: {
      ignored: [
        '**/decks/whiteboards/**',
        '**/decks/notes/**',
        '**/decks/quizzes/**',
        '**/decks/visuals/**',
        '**/decks/ebooks/**',
        '**/data/**'
      ]
    }
  },
  preview: {
    host: 'localhost',
    port: 5288,
    strictPort: true
  }
});
