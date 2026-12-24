export const OFFLINE_CACHE_NAME = 'playbook-offline-v1';
const SAVED_VERSION_KEY = 'playbook.offline.version';
const CODE_ASSET_EXT = /\.(?:html|css|js|json|svg)$/i;

export function isStandaloneApp(host = window) {
  return Boolean(
    host?.navigator?.standalone
    || host?.matchMedia?.('(display-mode: standalone)')?.matches,
  );
}

export function registerOfflineWorker(host = window) {
  const sw = host?.navigator?.serviceWorker;
  if (!sw?.register) return Promise.resolve(null);
  const swUrl = new URL('./sw.js', import.meta.url);
  const scopeUrl = new URL('./', import.meta.url);
  return sw.register(swUrl.href, { scope: scopeUrl.href }).catch(() => null);
}

function normalizeUrl(raw) {
  const url = new URL(raw);
  url.search = '';
  url.hash = '';
  return url.href;
}

export async function inspectOfflineState(manifest, host = window) {
  if (!host?.caches?.open || !Array.isArray(manifest?.all)) {
    return { supported: false, cached: 0, total: 0, complete: false, needsUpdate: false };
  }
  const cache = await host.caches.open(OFFLINE_CACHE_NAME);
  const keys = await cache.keys();
  const cachedUrls = new Set(keys.map(req => normalizeUrl(req.url)));
  const base = new URL('./', import.meta.url);
  let cached = 0;
  for (const rel of manifest.all) {
    const key = normalizeUrl(new URL(rel, base).href);
    if (cachedUrls.has(key)) cached++;
  }
  let savedVersion = '';
  try {
    savedVersion = host.localStorage?.getItem(SAVED_VERSION_KEY) || '';
  } catch {}

  const total = manifest.all.length;
  const complete = total > 0 && cached >= total;
  const needsUpdate = Boolean(savedVersion && manifest.version && savedVersion !== manifest.version);
  return { supported: true, cached, total, complete, needsUpdate };
}

export async function downloadAllOffline(manifest, {
  host = window,
  concurrency = 6,
  refreshCode = false,
  onProgress,
} = {}) {
  if (!host?.caches?.open || !Array.isArray(manifest?.all)) {
    throw new Error('오프라인 저장을 지원하지 않는 브라우저예요.');
  }

  try {
    await host.navigator?.storage?.persist?.();
  } catch {}

  const cache = await host.caches.open(OFFLINE_CACHE_NAME);
  const base = new URL('./', import.meta.url);
  const all = manifest.all;
  const total = all.length;

  const existingKeys = new Set((await cache.keys()).map(req => normalizeUrl(req.url)));

  const queue = [];
  let done = 0;

  for (const rel of all) {
    const full = new URL(rel, base);
    const key = normalizeUrl(full.href);
    const isCode = rel.endsWith('/') || CODE_ASSET_EXT.test(rel);
    if (existingKeys.has(key) && !(refreshCode && isCode)) {
      done++;
    } else {
      queue.push({ full: full.href, key });
    }
  }

  onProgress?.({ done, total, failed: 0 });

  let cursor = 0;
  let failed = 0;

  async function fetchOne(item) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await host.fetch(item.full, { cache: 'no-cache' });
        if (res && res.ok && res.status === 200) {
          await cache.put(item.key, res.clone());
          return true;
        }
      } catch {
        // Retry once on transient network blip.
      }
    }
    return false;
  }

  async function worker() {
    while (cursor < queue.length) {
      const item = queue[cursor++];
      const ok = await fetchOne(item);
      if (ok) done++;
      else failed++;
      onProgress?.({ done, total, failed });
    }
  }

  if (queue.length) {
    await Promise.all(
      Array.from({ length: Math.min(concurrency, queue.length) }, worker),
    );
  }

  if (failed === 0 && manifest.version) {
    try {
      host.localStorage?.setItem(SAVED_VERSION_KEY, manifest.version);
    } catch {}
  }

  return { done, total, failed, complete: failed === 0 && done >= total };
}

export function mountOfflinePanel(doc = document, host = window) {
  registerOfflineWorker(host);

  const panel = doc.getElementById('offline-panel');
  if (!panel) return;

  const statusText = doc.getElementById('offline-status');
  const saveBtn = doc.getElementById('offline-save');
  const guideBtn = doc.getElementById('install-guide-btn');
  const guideDialog = doc.getElementById('install-dialog');
  const guideClose = doc.getElementById('install-dialog-close');
  const progressBar = doc.getElementById('offline-progress');

  let manifest = null;
  let busy = false;

  if (isStandaloneApp(host) && guideBtn) {
    guideBtn.hidden = true;
  }

  guideBtn?.addEventListener('click', () => {
    guideDialog?.showModal?.();
  });
  guideClose?.addEventListener('click', () => {
    guideDialog?.close?.();
  });
  guideDialog?.addEventListener('click', event => {
    if (event.target === guideDialog) guideDialog.close();
  });

  function setProgress(ratio) {
    if (!progressBar) return;
    const show = ratio > 0 && ratio < 1;
    progressBar.hidden = !show;
    progressBar.style.setProperty('--pct', `${Math.round(ratio * 100)}%`);
  }

  async function loadManifest({ preferNetwork = false } = {}) {
    const url = normalizeUrl(new URL('./offline-assets.json', import.meta.url).href);
    if (!preferNetwork && manifest) return manifest;

    if (!preferNetwork && host.caches?.open) {
      try {
        const cache = await host.caches.open(OFFLINE_CACHE_NAME);
        const cachedRes = await cache.match(url);
        if (cachedRes) {
          manifest = await cachedRes.json();
          // Silently check for newer manifest in the background when online.
          if (host.navigator?.onLine !== false) {
            host.fetch(url, { cache: 'no-cache' })
              .then(res => (res?.ok ? res.json() : null))
              .then(fresh => {
                if (fresh && fresh.version && fresh.version !== manifest?.version) {
                  manifest = fresh;
                  refreshStatus({ fromBackground: true });
                }
              })
              .catch(() => {});
          }
          return manifest;
        }
      } catch {}
    }

    const res = await host.fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error('목록을 불러오지 못했어요.');
    manifest = await res.json();
    return manifest;
  }

  async function refreshStatus({ fromBackground = false } = {}) {
    if (busy) return;
    const online = host.navigator?.onLine !== false;
    if (!host.caches || !host.navigator?.serviceWorker) {
      statusText.textContent = '이 브라우저에서는 오프라인 앱 저장이 지원되지 않아요.';
      saveBtn.hidden = true;
      return;
    }

    try {
      const data = fromBackground && manifest ? manifest : await loadManifest();
      const info = await inspectOfflineState(data, host);
      panel.dataset.state = info.complete && !info.needsUpdate ? 'ready' : online ? 'idle' : 'offline';
      setProgress(0);

      if (info.complete && !info.needsUpdate) {
        statusText.textContent = online
          ? `오프라인 앱 준비 완료! (17개 놀이 · ${data.totalMB}MB 저장됨)`
          : '✈️ 오프라인 모드로 실행 중이에요! 저장된 17개 놀이를 모두 즐길 수 있어요.';
        saveBtn.textContent = '최신 확인';
        saveBtn.disabled = !online;
        saveBtn.hidden = !online;
      } else if (!online) {
        statusText.textContent = info.cached > 0
          ? `✈️ 오프라인 상태예요 (${info.cached}/${info.total}개 저장됨). Wi-Fi에서 나머지를 저장해 주세요.`
          : '✈️ 오프라인 상태예요. Wi-Fi 연결 후 오프라인 저장을 눌러 주세요.';
        saveBtn.hidden = true;
      } else if (info.needsUpdate) {
        statusText.textContent = '새 놀이나 패치가 있어요! 눌러서 오프라인 앱을 업데이트해요.';
        saveBtn.textContent = '오프라인 업데이트';
        saveBtn.disabled = false;
        saveBtn.hidden = false;
      } else if (info.cached > 0 && info.cached < info.total) {
        statusText.textContent = `17개 놀이 전체를 저장하면 비행기에서도 놀 수 있어요 (약 ${data.totalMB}MB).`;
        saveBtn.textContent = '전체 오프라인 저장';
        saveBtn.disabled = false;
        saveBtn.hidden = false;
      } else {
        statusText.textContent = `Wi-Fi에서 한 번 저장해 두면 인터넷 없이도 놀 수 있어요 (약 ${data.totalMB}MB).`;
        saveBtn.textContent = '전체 오프라인 저장';
        saveBtn.disabled = false;
        saveBtn.hidden = false;
      }
    } catch {
      statusText.textContent = online
        ? '오프라인 저장 준비 중이에요.'
        : '✈️ 오프라인 모드로 실행 중이에요.';
      saveBtn.hidden = !online;
    }
  }

  saveBtn?.addEventListener('click', async () => {
    if (busy) return;
    if (host.navigator?.onLine === false) {
      statusText.textContent = 'Wi-Fi에 연결한 뒤 다시 눌러 주세요.';
      return;
    }

    busy = true;
    saveBtn.disabled = true;
    panel.dataset.state = 'saving';
    statusText.textContent = '오프라인 저장을 시작하고 있어요…';
    setProgress(0.02);

    try {
      await registerOfflineWorker(host);
      const data = await loadManifest({ preferNetwork: true });
      const prev = await inspectOfflineState(data, host);
      const result = await downloadAllOffline(data, {
        host,
        concurrency: 6,
        refreshCode: prev.complete || prev.needsUpdate,
        onProgress({ done, total }) {
          const pct = total ? Math.round((done / total) * 100) : 0;
          statusText.textContent = `아이패드에 저장 중… ${done} / ${total} (${pct}%)`;
          setProgress(total ? done / total : 0);
        },
      });

      busy = false;
      setProgress(0);
      if (result.complete) {
        panel.dataset.state = 'ready';
        statusText.textContent = `✓ 오프라인 앱 준비 완료! 이제 인터넷 없이도 17개 놀이를 즐길 수 있어요.`;
        saveBtn.textContent = '최신 확인';
        saveBtn.disabled = false;
      } else {
        panel.dataset.state = 'idle';
        statusText.textContent = `${result.done}/${result.total}개 저장됨 (${result.failed}개 실패). 다시 누르면 이어서 저장해요.`;
        saveBtn.textContent = '이어서 저장하기';
        saveBtn.disabled = false;
      }
    } catch {
      busy = false;
      setProgress(0);
      panel.dataset.state = 'idle';
      statusText.textContent = '저장에 실패했어요. Wi-Fi 연결을 확인하고 다시 눌러 주세요.';
      saveBtn.textContent = '다시 저장하기';
      saveBtn.disabled = false;
    }
  });

  host.addEventListener('online', refreshStatus);
  host.addEventListener('offline', refreshStatus);
  refreshStatus();
}

if (typeof document !== 'undefined') {
  mountOfflinePanel(document, window);
}
