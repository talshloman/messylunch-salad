// Plays without internet. tools/offline.mjs fills in the file list and the version,
// and writes this to the root of the site. Never part of the Android app.
// Every version has its own cache with all its files, so an old page never meets a new script.
'use strict';

const VERSION = '653ce6096dcb';
const CORE = {
  "apple-touch-icon.png": "2d69f60f7ea0373808208d9dbc407e997210028c62f027695137c5e49c314ffd",
  "en/guide.html": "9535a5fe48d0ef53f464562e16294e62d22071f7c857800d1a68551c366dfa64",
  "en/index.html": "27f9fbbf145da510b076373a3bc2cdef5f4fd60815751bb35d1b06ee4a53b35d",
  "guide.css": "848d719a7d96e0d7417de405b9aa963386b9c501e8d65b6d406a7d0717508c38",
  "guide.html": "8a5805ddb0b13cfb288081d294c94ee63681dcb5f11f368dbfbeb74ff69d21f1",
  "icon-192.png": "14cac8fd0b808befd2aa0ca6810305e08513de2609c1368eae57caa1ba698408",
  "icon.svg": "fdfbb7f719782cff4472eb8fd8d0276264f43135fd8f6b5bfb61c0c4cbb233b0",
  "index.html": "9123dbc0e60042dee24281a820e6f8d0838f907b0cfe5cca0e7742a49dcc4ab0",
  "manifest-en.webmanifest": "cc69e52de28226de41e73bc1d78ae52cef0b24c56d74c8199200025d2a238fc4",
  "manifest.webmanifest": "82c621d2948d3d91150a4c6298fa95be1de1bd5b0927160b4aeb377a37e28e7c",
  "privacy.html": "6eee8d2e4d862d13479f78251824eb0f9e3eb027f0f8bf7a2254ed2282a740f9",
  "src/ai.js": "4ecb5d70f8a266feb5cd98c6c50ec7966a67bc90a32e1fcf1224de979be1fbdc",
  "src/analytics.js": "55eec677d3e5d390016d55d8a45966ada78728a9134a07e2864555d92a90cd2a",
  "src/art.js": "60cf6803e2d1f49ffcf325fa8df042d0e53d77ccaa673f2687545126db2c1419",
  "src/audio.js": "16c4fa28c1b347ac11fa938d88e2f4e742dcd27e9802180384b590a1b1adfc48",
  "src/config.js": "de2555739b7c843189f2266e7af413789214e0c34fcc9d15caaba1b465bfdfc2",
  "src/costumes.js": "75b75607cf171f32e32af8e9873ca3400489c06063d3240396a363e13e7afc21",
  "src/daily.js": "8dcd89c4dd746323e1d12d8514deba6c1328d8fdbcdcd59bb5d83d6703cfc3c8",
  "src/data.js": "30e9bf3c582645a963780e5b4e8aa3de2f585c0dc459bdea42389b1ed037e996",
  "src/engine.js": "7859b083356c2520f3c9b0936a5a1cd060b7481db0851ec427973ac67e907eb3",
  "src/graphics.js": "501e2b6e0683c4fb8c910005bca10043bf318ef4d33da6db16abf75868a97c3d",
  "src/i18n.js": "e8313255a5681dab8a479917a3755e3750ec28067ff41b450b9dfd107eb768fa",
  "src/input.js": "c3506e66a13bb0a1f9a19b32957f01a1b6731a3ee5223cd4521b5330b3178952",
  "src/install.js": "c9921de48d2e557377f7b5d01c6849b7bdd70239358097a0c249d600aad07e98",
  "src/log.js": "b23b1088c67c1f1eed1b84d48ad2f675b02714d20f5d0f1544cd01b0b8cd9c4a",
  "src/main.js": "5a5a12b18c02e022e40b92fc9c85cc418d239dc59f6a882756a6d2b5a8112190",
  "src/recipes.js": "c0febc94751b8689f91d386fd5f254fe4e3213b88d5f9907b434c9312a2434e0",
  "src/render.js": "a4ff4583d252be18c76b83eb22c9cad4bac82b434bb483e771b3ae1fcf015a59",
  "src/render3d.js": "ac97c349d7bd4fd4c68a8d0c6c1721be03c1f271f66833a0011fcef1a9a6f00d",
  "src/run.js": "910125fb8d168163e5e635105375558567a856cbb61a5f27f728f0eb03699f71",
  "src/storage.js": "4cdade48a0082680a6fdbe873abfc673d7643b8fe1d1820e9bdc04f3864bae21",
  "src/survival.js": "4c43a9a99bace70101b6de73364416a7d85ee25649446d1af2beab662e7156bf",
  "src/worlds3d.js": "486cfafa8d8a6b3ece62de8a738fb82dbe80689e864b55776db7bd804f3c6fba",
  "styles.css": "2847404a05e5488361b606c09c8b870beb8c5c5b86b8f9687c6556f9b6a2fe71"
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
