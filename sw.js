// Plays without internet. tools/offline.mjs fills in the file list and the version,
// and writes this to the root of the site. Never part of the Android app.
// Every version has its own cache with all its files, so an old page never meets a new script.
'use strict';

const VERSION = '188cfde1f040';
const CORE = {
  "apple-touch-icon.png": "2d69f60f7ea0373808208d9dbc407e997210028c62f027695137c5e49c314ffd",
  "en/guide.html": "9535a5fe48d0ef53f464562e16294e62d22071f7c857800d1a68551c366dfa64",
  "en/index.html": "793970c1acc42accd6fa070f2c8e9c9984fb385db5474ba81633465981e63a69",
  "guide.css": "848d719a7d96e0d7417de405b9aa963386b9c501e8d65b6d406a7d0717508c38",
  "guide.html": "8a5805ddb0b13cfb288081d294c94ee63681dcb5f11f368dbfbeb74ff69d21f1",
  "icon-192.png": "14cac8fd0b808befd2aa0ca6810305e08513de2609c1368eae57caa1ba698408",
  "icon.svg": "fdfbb7f719782cff4472eb8fd8d0276264f43135fd8f6b5bfb61c0c4cbb233b0",
  "index.html": "e10442f2b017acfccb72e83ca2b2b2397a7f5db151ff13c9b11b644a778b7695",
  "manifest-en.webmanifest": "cc69e52de28226de41e73bc1d78ae52cef0b24c56d74c8199200025d2a238fc4",
  "manifest.webmanifest": "82c621d2948d3d91150a4c6298fa95be1de1bd5b0927160b4aeb377a37e28e7c",
  "privacy.html": "e1c6561f043b5640a3e4c2237d52691d5d6e5cfe424154221c85e045f5c13843",
  "src/ai.js": "4ecb5d70f8a266feb5cd98c6c50ec7966a67bc90a32e1fcf1224de979be1fbdc",
  "src/analytics.js": "55eec677d3e5d390016d55d8a45966ada78728a9134a07e2864555d92a90cd2a",
  "src/art.js": "7a55efbe6f8ef9dd1c639763618922f62cba3e0ebcf61aca212766e07d10675a",
  "src/audio.js": "16c4fa28c1b347ac11fa938d88e2f4e742dcd27e9802180384b590a1b1adfc48",
  "src/config.js": "de2555739b7c843189f2266e7af413789214e0c34fcc9d15caaba1b465bfdfc2",
  "src/daily.js": "8dcd89c4dd746323e1d12d8514deba6c1328d8fdbcdcd59bb5d83d6703cfc3c8",
  "src/data.js": "30e9bf3c582645a963780e5b4e8aa3de2f585c0dc459bdea42389b1ed037e996",
  "src/engine.js": "7859b083356c2520f3c9b0936a5a1cd060b7481db0851ec427973ac67e907eb3",
  "src/graphics.js": "501e2b6e0683c4fb8c910005bca10043bf318ef4d33da6db16abf75868a97c3d",
  "src/i18n.js": "3d40e86cc81978b66361f48a82c808ba0b9a5971a8ea5cf2eb4c26a3c17ffe10",
  "src/input.js": "c3506e66a13bb0a1f9a19b32957f01a1b6731a3ee5223cd4521b5330b3178952",
  "src/install.js": "c9921de48d2e557377f7b5d01c6849b7bdd70239358097a0c249d600aad07e98",
  "src/log.js": "77bba0b61a9f4670287ee9315863b79b3fe42640bf7677d3160463129dd62467",
  "src/main.js": "03c589f69c47e46d7d808c44534e3fb64b8127ffa768e82296bf24748ce35f86",
  "src/recipes.js": "c0febc94751b8689f91d386fd5f254fe4e3213b88d5f9907b434c9312a2434e0",
  "src/render.js": "1958fd51b3056f187703a9903c75f50016ae5fd660aa39c46f9fbed9bc32b7d0",
  "src/render3d.js": "d3cbdc13a1c50c77a447ca420e59b17017a50077e022669754cfd0498ca3713d",
  "src/run.js": "910125fb8d168163e5e635105375558567a856cbb61a5f27f728f0eb03699f71",
  "src/storage.js": "7b020568e0980f41cb5628e9fa1a3f0410cc5fdfc4ae5cc1ba228e8ffddb69bc",
  "src/survival.js": "4c43a9a99bace70101b6de73364416a7d85ee25649446d1af2beab662e7156bf",
  "src/worlds3d.js": "486cfafa8d8a6b3ece62de8a738fb82dbe80689e864b55776db7bd804f3c6fba",
  "styles.css": "76c5d0b5ece9ef8c6df5b84f0367a33bebced44037b2e819257834be69af1b81"
}; // path -> SHA-256: saved on the first visit
const EXTRA = {
  "vendor/three/three.core.js": "613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578",
  "vendor/three/three.module.js": "104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341"
}; // the 3D library: saved only on devices that use it

const PREFIX = 'salad-war-'; // other games share this address, so never touch their caches
const CACHE = PREFIX + VERSION;
const ROOT = new URL('./', self.location.href);
const ALL = { ...CORE, ...EXTRA };
const address = (path) => new URL(path, ROOT).href;

async function matches(res, hash) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer()));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') === hash;
}

// The same file from an earlier version, so an update downloads only what changed.
async function saved(path) {
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX)) continue;
    const res = await (await caches.open(name)).match(address(path));
    if (res && (await matches(res, ALL[path]))) return res;
  }
  return null;
}

async function save(path) {
  let res = await saved(path);
  if (!res) {
    res = await fetch(address(path), { cache: 'no-cache' });
    // In the middle of a release the server can still hand out an old file: try again next time.
    if (!res.ok || !(await matches(res, ALL[path]))) throw new Error('not this version: ' + path);
  }
  await (await caches.open(CACHE)).put(address(path), res);
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      await Promise.all(Object.keys(CORE).map(save));
      for (const path of Object.keys(EXTRA)) {
        const res = await saved(path);
        if (res) await (await caches.open(CACHE)).put(address(path), res);
      }
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    })(),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'update') self.skipWaiting();
  if (e.data === 'save-3d') e.waitUntil(Promise.all(Object.keys(EXTRA).map(save)).catch(() => {}));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  let path = url.pathname.slice(ROOT.pathname.length);
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (!Object.hasOwn(ALL, path)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(address(path))) || fetch(e.request);
    })(),
  );
});
