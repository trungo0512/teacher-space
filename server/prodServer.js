import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { resolveSafeChildPath, safeDecode, sendJsonError } from './securityGuard.js';
import { ensureOllamaRunning } from './ollamaAutoStart.js';
import { createStudioPlugins, injectSessionTokenHtml } from './studioPlugins.js';
import {
  APP_DIR,
  DATA_DIR,
  IS_DESKTOP_SHELL,
  ensureDataLayout,
  readAppVersion
} from './runtimePaths.js';
import { handleCoreUpdaterRequest } from './coreUpdater.js';

const DIST_DIR = path.join(APP_DIR, 'dist');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 5288);
const APP_VERSION = readAppVersion();

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.bcmap': 'application/octet-stream',
  '.pfb': 'application/octet-stream',
  '.icc': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8'
};

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error(`[SLIDE-DECK] Missing dist/index.html in ${DIST_DIR}. Run "npm run build" first.`);
  process.exit(1);
}

ensureDataLayout();

const middlewares = [];
const serverShim = {
  config: { root: DATA_DIR },
  middlewares: {
    use(fn) {
      if (typeof fn === 'function') middlewares.push(fn);
    }
  },
  moduleGraph: {
    idToModuleMap: new Map(),
    invalidateModule() {}
  },
  ws: {
    send() {}
  }
};

for (const plugin of createStudioPlugins({ includeWatcher: false })) {
  if (typeof plugin?.configureServer === 'function') {
    plugin.configureServer(serverShim);
  }
}

function resolveStaticFile(urlPath) {
  if (urlPath === '/' || urlPath === '/index.html') {
    return path.join(DIST_DIR, 'index.html');
  }
  if (urlPath === '/brandsheet.html') {
    const distBrand = path.join(DIST_DIR, 'brandsheet.html');
    if (fs.existsSync(distBrand)) return distBrand;
    const rootBrand = path.join(APP_DIR, 'brandsheet.html');
    if (fs.existsSync(rootBrand)) return rootBrand;
    return null;
  }

  const decoded = safeDecode(urlPath.replace(/^\/+/, ''));
  if (decoded === null) return null;

  const candidate = decoded ? resolveSafeChildPath(DIST_DIR, decoded) : null;
  if (candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  const publicFallback = decoded ? resolveSafeChildPath(path.join(APP_DIR, 'public'), decoded) : null;
  if (publicFallback && fs.existsSync(publicFallback) && fs.statSync(publicFallback).isFile()) {
    return publicFallback;
  }

  return null;
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJsonError(res, 405, 'Method not allowed.');
    return;
  }

  const urlPath = (req.url || '/').split('?')[0] || '/';
  let filePath = resolveStaticFile(urlPath);
  if (!filePath && !path.extname(urlPath) && !urlPath.startsWith('/@')) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  if (!filePath || !fs.existsSync(filePath)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', STATIC_MIME[ext] || 'application/octet-stream');

  if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const rawHtml = fs.readFileSync(filePath, 'utf8');
    const html = path.basename(filePath).toLowerCase() === 'index.html'
      ? injectSessionTokenHtml(rawHtml)
      : rawHtml;
    res.end(html);
    return;
  }

  if (urlPath.startsWith('/assets/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=3600');
  }

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0] || '/';

  if (urlPath === '/@api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(JSON.stringify({
      ok: true,
      version: APP_VERSION,
      pid: process.pid,
      desktopShell: IS_DESKTOP_SHELL,
      dataDir: DATA_DIR
    }));
    return;
  }

  if (handleCoreUpdaterRequest(req, res, urlPath)) {
    return;
  }

  let idx = 0;
  const next = (err) => {
    if (err) {
      console.error('[SLIDE-DECK] Middleware error:', err);
      if (!res.headersSent) {
        sendJsonError(res, 500, 'Internal server error.');
      } else if (!res.writableEnded) {
        res.end();
      }
      return;
    }
    if (idx < middlewares.length) {
      const fn = middlewares[idx++];
      try {
        fn(req, res, next);
      } catch (caught) {
        next(caught);
      }
      return;
    }
    serveStatic(req, res);
  };
  next();
});

server.on('error', (err) => {
  console.error(`[SLIDE-DECK] Failed to start server on http://${HOST}:${PORT}:`, err.message);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`Teacher Space v${APP_VERSION} ready at http://${HOST}:${PORT}`);
  console.log(`[SLIDE-DECK] AppDir=${APP_DIR} | DataDir=${DATA_DIR}`);
  ensureOllamaRunning().catch(() => {});
});
