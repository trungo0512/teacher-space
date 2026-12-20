import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function resolveDefaultAppDir() {
  if (process.env.DK_APP_DIR) {
    return path.resolve(process.env.DK_APP_DIR);
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  if (fs.existsSync(path.join(here, 'dist', 'index.html'))) {
    return here;
  }
  return path.resolve(here, '..');
}

export const APP_DIR = resolveDefaultAppDir();

export const DATA_DIR = process.env.DK_DATA_DIR
  ? path.resolve(process.env.DK_DATA_DIR)
  : APP_DIR;

export const CORE_DIR = process.env.DK_CORE_DIR
  ? path.resolve(process.env.DK_CORE_DIR)
  : '';

export const IS_DESKTOP_SHELL = process.env.DK_DESKTOP_SHELL === '1' || Boolean(CORE_DIR);

export const UPDATE_REPO = process.env.DK_UPDATE_REPO || 'trungo0512/teacher-space';

export function readAppVersion() {
  for (const rel of ['version.json', 'package.json']) {
    const candidate = path.join(APP_DIR, rel);
    if (!fs.existsSync(candidate)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8'));
      if (parsed && typeof parsed.version === 'string' && parsed.version.trim()) {
        return parsed.version.trim();
      }
    } catch {}
  }
  return '1.0.0';
}

export function ensureDataLayout() {
  const dirs = [
    DATA_DIR,
    path.join(DATA_DIR, 'data'),
    path.join(DATA_DIR, 'decks'),
    path.join(DATA_DIR, 'decks', 'notes'),
    path.join(DATA_DIR, 'decks', 'whiteboards'),
    path.join(DATA_DIR, 'decks', 'quizzes'),
    path.join(DATA_DIR, 'decks', 'visuals'),
    path.join(DATA_DIR, 'decks', 'ebooks')
  ];
  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {}
  }
}
