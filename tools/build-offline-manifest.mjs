import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EXCLUDED_TOP_DIRS = new Set([
  '.git',
  '.agents',
  'docs',
  'tests',
  'tools',
  'js',
]);

const EXCLUDED_ROOT_FILES = new Set([
  '.nojekyll',
  'Play-Local.cmd',
  'README.md',
  'serve.mjs',
  'app.js',
  'offline-assets.json',
  'sw.js',
]);

const ALLOWED_EXTS = new Set([
  '.html',
  '.css',
  '.js',
  '.json',
  '.svg',
  '.png',
  '.webp',
  '.jpg',
  '.jpeg',
  '.woff2',
  '.mp3',
  '.wav',
  '.glb',
]);

const EXCLUDED_REL_PATHS = new Set([
  'audio/ko/manifest.json',
]);

const CORE_FILES = new Set([
  './',
  './index.html',
  './play.css',
  './offline.js',
  './manifest.json',
  './offline-assets.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './playroom/shell.css',
  './playroom/shell.js',
  './music/jua.woff2',
]);

function walk(dir, relBase = '') {
  const entries = readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  const files = [];

  for (const entry of entries) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!relBase && EXCLUDED_TOP_DIRS.has(entry.name)) continue;
      files.push(...walk(full, rel));
      continue;
    }

    if (!relBase && EXCLUDED_ROOT_FILES.has(entry.name)) continue;
    if (EXCLUDED_REL_PATHS.has(rel)) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) continue;

    const info = statSync(full);
    files.push({
      url: `./${rel}`,
      size: info.size,
      full,
    });
  }
  return files;
}

export function buildOfflineManifest() {
  const files = walk(root);
  const hash = createHash('sha256');
  let totalBytes = 0;

  const allUrls = ['./'];
  const coreUrls = ['./'];

  for (const file of files) {
    totalBytes += file.size;
    // Hash path + size + content digest for code/html/css/json so updates bump version accurately
    const ext = path.extname(file.url).toLowerCase();
    if (['.html', '.css', '.js', '.json', '.svg'].includes(ext)) {
      hash.update(file.url);
      hash.update('\0');
      hash.update(readFileSync(file.full));
    } else {
      hash.update(`${file.url}:${file.size}\n`);
    }

    allUrls.push(file.url);

    const isLauncherCard = /^\.\/images\/play-[^/]+\.webp$/.test(file.url);
    const isNumberShop = file.url.startsWith('./number-shop/');
    const isIndexHtml = file.url.endsWith('/index.html');
    if (CORE_FILES.has(file.url) || isLauncherCard || isNumberShop || isIndexHtml) {
      coreUrls.push(file.url);
    }
  }

  // Also include clean directory URLs for every game folder with an index.html
  const dirUrls = files
    .filter(f => f.url.endsWith('/index.html'))
    .map(f => f.url.slice(0, -'index.html'.length));

  const uniqueCore = [...new Set([...coreUrls, './offline-assets.json', ...dirUrls])].sort();
  const uniqueAll = [...new Set([...allUrls, './offline-assets.json', ...dirUrls])].sort();

  return {
    version: `playbook-${hash.digest('hex').slice(0, 12)}`,
    totalBytes,
    totalMB: Math.round((totalBytes / (1024 * 1024)) * 10) / 10,
    coreCount: uniqueCore.length,
    totalCount: uniqueAll.length,
    core: uniqueCore,
    all: uniqueAll,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = buildOfflineManifest();
  const target = path.join(root, 'offline-assets.json');
  writeFileSync(target, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`Generated offline-assets.json (${manifest.version}): ${manifest.coreCount} core / ${manifest.totalCount} total files (${manifest.totalMB} MB)`);
}
