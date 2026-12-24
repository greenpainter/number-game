import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { buildOfflineManifest } from '../tools/build-offline-manifest.mjs';
import {
  OFFLINE_CACHE_NAME,
  downloadAllOffline,
  inspectOfflineState,
  isStandaloneApp,
  registerOfflineWorker,
} from '../offline.js';

const root = new URL('../', import.meta.url);

test('offline-assets.json stays in sync with the repository and every listed file exists', () => {
  const shipped = JSON.parse(readFileSync(new URL('offline-assets.json', root), 'utf8'));
  const fresh = buildOfflineManifest();

  assert.equal(shipped.version, fresh.version);
  assert.deepEqual(shipped.core, fresh.core);
  assert.deepEqual(shipped.all, fresh.all);
  assert.ok(shipped.totalCount > 500);
  assert.ok(shipped.core.includes('./'));
  assert.ok(shipped.core.includes('./index.html'));
  assert.ok(shipped.core.includes('./icon-180.png'));
  assert.ok(shipped.core.includes('./number-shop/'));
  assert.ok(shipped.all.includes('./town.html'));
  assert.ok(shipped.all.includes('./words.html'));
  assert.ok(shipped.all.includes('./music/jua.woff2'));
  assert.ok(!shipped.all.some(url => url.startsWith('./tests/') || url.startsWith('./tools/')));

  for (const rel of shipped.all) {
    const clean = rel.endsWith('/') ? `${rel}index.html` : rel;
    assert.ok(existsSync(new URL(clean, root)), `missing asset: ${rel}`);
  }
});

test('manifest.json and every HTML page ship iPad standalone app metadata and PNG icons', () => {
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.ok(manifest.icons.some(icon => icon.src === './icon-192.png' && icon.type === 'image/png'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon-512.png' && icon.type === 'image/png'));
  assert.ok(existsSync(new URL('icon-180.png', root)));
  assert.ok(existsSync(new URL('icon-192.png', root)));
  assert.ok(existsSync(new URL('icon-512.png', root)));
  assert.ok(existsSync(new URL('sw.js', root)));

  const pages = [
    'index.html',
    'town.html',
    'words.html',
    'doll-park/index.html',
    'acorn-farm/index.html',
    'dino-forest/index.html',
    'submarine/index.html',
    'kitty-fishing/index.html',
    'music/index.html',
    'train-kingdom/index.html',
    'construction/index.html',
    'little-chef/index.html',
    'space-crew/index.html',
    'animal-band/index.html',
    'fossil-dig/index.html',
    'car-garage/index.html',
    'magnet-blocks/index.html',
    'number-shop/index.html',
  ];

  for (const pagePath of pages) {
    const html = readFileSync(new URL(pagePath, root), 'utf8');
    assert.match(html, /apple-mobile-web-app-capable" content="yes"/, pagePath);
    assert.match(html, /rel="manifest"/, pagePath);
    assert.match(html, /rel="apple-touch-icon"[^>]*icon-180\.png/, pagePath);
  }
});

test('downloadAllOffline caches missing assets, skips already cached files, and tracks version updates', async () => {
  const store = new Map();
  const fetched = [];
  const storage = new Map();
  let persisted = false;

  const fakeCache = {
    async keys() {
      return [...store.keys()].map(url => ({ url }));
    },
    async put(key, response) {
      store.set(key, response);
    },
  };

  const host = {
    navigator: {
      storage: { async persist() { persisted = true; return true; } },
      serviceWorker: {
        async register(url, opts) { return { url, opts }; },
      },
      standalone: true,
    },
    localStorage: {
      getItem: k => storage.get(k) || null,
      setItem: (k, v) => storage.set(k, v),
    },
    caches: {
      async open(name) {
        assert.equal(name, OFFLINE_CACHE_NAME);
        return fakeCache;
      },
    },
    async fetch(url) {
      fetched.push(url);
      return { ok: true, status: 200, clone() { return this; } };
    },
  };

  assert.equal(isStandaloneApp(host), true);
  const reg = await registerOfflineWorker(host);
  assert.ok(reg.url.endsWith('/sw.js'));
  assert.ok(reg.opts.scope.endsWith('/'));

  const manifest = {
    version: 'playbook-v1',
    all: ['./index.html', './play.css', './images/play-town.webp'],
  };

  const progressEvents = [];
  const first = await downloadAllOffline(manifest, {
    host,
    concurrency: 2,
    onProgress: p => progressEvents.push(p),
  });
  assert.equal(persisted, true);
  assert.equal(first.complete, true);
  assert.equal(first.done, 3);
  assert.equal(fetched.length, 3);
  assert.ok(progressEvents.length >= 2);

  const afterFirst = await inspectOfflineState(manifest, host);
  assert.equal(afterFirst.complete, true);
  assert.equal(afterFirst.needsUpdate, false);

  // Second run without refreshCode skips every cached file
  const second = await downloadAllOffline(manifest, { host, refreshCode: false });
  assert.equal(second.complete, true);
  assert.equal(fetched.length, 3);

  // Version bump flags needsUpdate and refreshCode refreshes only HTML/CSS/JS while keeping .webp
  const manifestV2 = { ...manifest, version: 'playbook-v2' };
  const beforeUpdate = await inspectOfflineState(manifestV2, host);
  assert.equal(beforeUpdate.needsUpdate, true);

  await downloadAllOffline(manifestV2, { host, refreshCode: true });
  assert.equal(fetched.length, 5); // only index.html & play.css refetched, play-town.webp kept!
  assert.equal((await inspectOfflineState(manifestV2, host)).needsUpdate, false);
});
