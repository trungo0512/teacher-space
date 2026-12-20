import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import JSZip from 'jszip';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT_DIR, 'release-out');
const STAGING_DIR = path.join(OUT_DIR, 'core-staging');

const args = process.argv.slice(2);
const skipVite = args.includes('--skip-vite');
const versionArgIdx = args.indexOf('--version');
const notesArgIdx = args.indexOf('--notes');
const repoArgIdx = args.indexOf('--repo');

function readPackageVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  return String(pkg.version || '1.0.0').trim();
}

const version = (versionArgIdx >= 0 && args[versionArgIdx + 1]
  ? args[versionArgIdx + 1]
  : process.env.CORE_VERSION || readPackageVersion()
).replace(/^v/i, '');

const releaseNotes = (notesArgIdx >= 0 && args[notesArgIdx + 1]
  ? args[notesArgIdx + 1]
  : process.env.CORE_NOTES || `Teacher Space core update v${version}.`
).trim();

const repo = (repoArgIdx >= 0 && args[repoArgIdx + 1]
  ? args[repoArgIdx + 1]
  : process.env.GITHUB_REPOSITORY || 'trungo0512/teacher-space'
).trim();

const tagName = (process.env.CORE_TAG || `core-v${version}`).trim();

function addDirectoryToZip(zip, dirPath, prefix = '') {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, fullPath, relPath);
    } else if (entry.isFile()) {
      zip.file(relPath, fs.readFileSync(fullPath));
    }
  }
}

async function main() {
  console.log(`[CORE-BUILD] Building Teacher Space core v${version}`);

  if (!skipVite) {
    console.log('[CORE-BUILD] Running Vite production build...');
    execSync('npm run build', { cwd: ROOT_DIR, stdio: 'inherit' });
  }

  const distDir = path.join(ROOT_DIR, 'dist');
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('Missing dist/index.html. Run npm run build first.');
  }

  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  fs.mkdirSync(STAGING_DIR, { recursive: true });

  console.log('[CORE-BUILD] Bundling server/prodServer.js into server.bundle.mjs...');
  await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, 'server', 'prodServer.js')],
    outfile: path.join(STAGING_DIR, 'server.bundle.mjs'),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    minify: true,
    sourcemap: false,
    banner: {
      js: "import { createRequire as __dkCreateRequire } from 'node:module'; const require = __dkCreateRequire(import.meta.url);"
    }
  });

  console.log('[CORE-BUILD] Copying dist/ into core staging...');
  fs.cpSync(distDir, path.join(STAGING_DIR, 'dist'), { recursive: true, force: true });

  const builtAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(STAGING_DIR, 'version.json'),
    JSON.stringify({ version, builtAt }, null, 2),
    'utf8'
  );

  console.log('[CORE-BUILD] Creating teacher-space-core.zip...');
  const zip = new JSZip();
  addDirectoryToZip(zip, STAGING_DIR);
  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  const zipPath = path.join(OUT_DIR, 'teacher-space-core.zip');
  fs.writeFileSync(zipPath, zipBuffer);

  const sha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex');
  const latestManifest = {
    version,
    publishedAt: builtAt,
    notes: releaseNotes,
    url: `https://github.com/${repo}/releases/download/${tagName}/teacher-space-core.zip`,
    sha256
  };

  const manifestPath = path.join(OUT_DIR, 'latest-core.json');
  fs.writeFileSync(manifestPath, JSON.stringify(latestManifest, null, 2), 'utf8');

  const bundleSizeMb = (fs.statSync(path.join(STAGING_DIR, 'server.bundle.mjs')).size / (1024 * 1024)).toFixed(2);
  const zipSizeMb = (zipBuffer.length / (1024 * 1024)).toFixed(2);

  console.log(`[CORE-BUILD] Done!`);
  console.log(`  server.bundle.mjs : ${bundleSizeMb} MB`);
  console.log(`  core zip          : ${zipSizeMb} MB -> ${zipPath}`);
  console.log(`  sha256            : ${sha256}`);
  console.log(`  manifest          : ${manifestPath}`);
}

main().catch((err) => {
  console.error('[CORE-BUILD] Failed:', err);
  process.exit(1);
});
