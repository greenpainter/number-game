const CACHE_NAME = 'playbook-offline-v1';
const FALLBACK_CORE = [
  './',
  './index.html',
  './play.css',
  './offline.js',
  './manifest.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './playroom/shell.css',
  './playroom/shell.js',
  './music/jua.woff2',
];

const IMMUTABLE_EXT = /\.(?:glb|mp3|wav|webp|png|jpe?g|woff2)$/i;

function resolveInScope(relPath) {
  return new URL(relPath, self.registration.scope).href;
}

async function cacheBatch(cache, urls, concurrency = 6) {
  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const target = urls[cursor++];
      try {
        const resolved = resolveInScope(target);
        const existing = await cache.match(resolved);
        if (existing) continue;
        const response = await fetch(resolved, { cache: 'no-cache' });
        if (response && response.ok) {
          await cache.put(resolved, response.clone());
        }
      } catch {
        // Keep installing resiliently even if one file fails on flaky Wi-Fi.
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
}

async function precacheCore() {
  const cache = await caches.open(CACHE_NAME);
  let coreList = FALLBACK_CORE;
  try {
    const manifestUrl = resolveInScope('./offline-assets.json');
    const res = await fetch(manifestUrl, { cache: 'no-cache' });
    if (res.ok) {
      await cache.put(manifestUrl, res.clone());
      const data = await res.json();
      if (Array.isArray(data?.core) && data.core.length) {
        coreList = data.core;
      }
    }
  } catch {
    // Use fallback core list if offline-assets.json is unreachable during install.
  }
  await cacheBatch(cache, coreList, 6);
}

self.addEventListener('install', event => {
  event.waitUntil(
    precacheCore().then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function serveRangeResponse(request, cachedResponse) {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return cachedResponse;

  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return cachedResponse;

  const buffer = await cachedResponse.arrayBuffer();
  const total = buffer.byteLength;
  let start = match[1] ? Number(match[1]) : 0;
  let end = match[2] ? Number(match[2]) : total - 1;

  if (!match[1] && match[2]) {
    const suffix = Number(match[2]);
    start = Math.max(0, total - suffix);
    end = total - 1;
  }
  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }
  end = Math.min(end, total - 1);

  const slice = buffer.slice(start, end + 1);
  const headers = new Headers(cachedResponse.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
  headers.set('Content-Length', String(slice.byteLength));
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}

async function matchNavigation(cache, url) {
  const cleanUrl = new URL(url.href);
  cleanUrl.search = '';
  cleanUrl.hash = '';

  const candidates = [cleanUrl.href];
  if (cleanUrl.pathname.endsWith('/')) {
    candidates.push(`${cleanUrl.href}index.html`);
  } else if (!/\.[a-z0-9]+$/i.test(cleanUrl.pathname)) {
    candidates.push(`${cleanUrl.href}/`);
    candidates.push(`${cleanUrl.href}/index.html`);
  }

  for (const candidate of candidates) {
    const hit = await cache.match(candidate);
    if (hit) return hit;
  }
  return null;
}

async function fetchAndCache(cache, cacheKey, request) {
  const response = await fetch(request);
  if (response && response.ok && response.status === 200) {
    await cache.put(cacheKey, response.clone());
  }
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope)) return;

  const pathname = url.pathname;

  // Network-first with fast timeout for offline-assets.json so updates are discovered online without stalling offline.
  if (pathname.endsWith('/offline-assets.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.href);
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          return await fetchAndCache(cache, url.href, new Request(url.href, {
            cache: 'no-cache',
            signal: controller.signal,
          }));
        } finally {
          clearTimeout(timer);
        }
      } catch {
        if (cached) return cached;
        return new Response('{"version":"offline","core":[],"all":[]}', {
          headers: { 'Content-Type': 'application/json' },
        });
      }
    })());
    return;
  }

  // Page navigations (including query params like ?mode=hangul)
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cleanKey = `${url.origin}${url.pathname}`;
      const cached = await matchNavigation(cache, url);
      const networkPromise = fetchAndCache(cache, cleanKey, request).catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }

      const fresh = await networkPromise;
      if (fresh) return fresh;

      const launcher = await cache.match(resolveInScope('./index.html'))
        || await cache.match(resolveInScope('./'));
      if (launcher) return launcher;
      return new Response('오프라인 상태입니다. 인터넷 연결 후 한 번 열어 저장해 주세요.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    })());
    return;
  }

  // Range requests (iPadOS Safari/Chrome audio playback from cache)
  if (request.headers.has('range')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cleanKey = `${url.origin}${url.pathname}`;
      const cached = await cache.match(cleanKey);
      if (cached) return serveRangeResponse(request, cached);
      try {
        const fullRes = await fetch(cleanKey);
        if (fullRes.ok && fullRes.status === 200) {
          await cache.put(cleanKey, fullRes.clone());
          return serveRangeResponse(request, fullRes);
        }
      } catch {
        // Fall through to direct request attempt
      }
      return fetch(request);
    })());
    return;
  }

  // Heavy immutable binary assets: Cache-First
  if (IMMUTABLE_EXT.test(pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cleanKey = `${url.origin}${url.pathname}`;
      const cached = await cache.match(cleanKey);
      if (cached) return cached;
      try {
        return await fetchAndCache(cache, cleanKey, request);
      } catch {
        return new Response('', { status: 504 });
      }
    })());
    return;
  }

  // Code/CSS/JSON/SVG assets: Stale-While-Revalidate
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cleanKey = `${url.origin}${url.pathname}`;
    const cached = await cache.match(cleanKey);
    const networkPromise = fetchAndCache(cache, cleanKey, request).catch(() => null);

    if (cached) {
      event.waitUntil(networkPromise);
      return cached;
    }

    const fresh = await networkPromise;
    return fresh || new Response('', { status: 504 });
  })());
});
