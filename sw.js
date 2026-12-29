// 離線開啟：把程式檔存在裝置上。只存程式，不碰帳務資料。
// 新版本下載並核對指紋後先等待，完全關閉財包再開啟才換版，使用中不會換掉程式。
const FILES = {"./assets/index-D8XZTe_W.js":"sha256-dH95E/iO9WJlgq5AgSt/8WxKMUAbC04u/QGnsCtmFs8=","./assets/caibao-dark-192-dsekoeHq.png":"sha256-2MKRdWNC8RDqrFX7zkmb4rsNwdv58A9slF+f2YsBJvU=","./assets/caibao-light-192-DctT639V.png":"sha256-Tl8YAV3hNKtiFIpqi2npsJbjFMcmDrAV8owF+vVj/uI=","./assets/index-C3j1w_Da.css":"sha256-iTr2ExY5VGFIezUgUmsWDOvxTCEfPhusVhFTXSNsq4I=","./":"sha256-HrpJnyFDfKlptmd0+wZMYvZ0M6sDzW1j0x1d4xFjRlc=","./app.webmanifest":"sha256-oHNXFjRAZJitIcpvic2hLV9OIaCdm1IgW7LYANVHJuk=","./caibao-light-192.png":"sha256-Tl8YAV3hNKtiFIpqi2npsJbjFMcmDrAV8owF+vVj/uI=","./caibao-light-512.png":"sha256-yVDDVyK38eABIdkPBIIQA/evVwTBcMsFOAf8GVKpn38="}, CACHE = 'caibao-0f61246e7e9b', at = p => new URL(p, registration.scope).href;
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(Object.entries(FILES).map(([p, integrity]) => new Request(at(p), { integrity, cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('caibao-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); u.search = u.hash = ''; if (e.request.method !== 'GET') return;
  const p = [at('./'), at('./index.html')].includes(u.href) ? at('./') : u.href; if (!Object.keys(FILES).some(f => at(f) === p)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(p)).then(r => r ?? fetch(e.request)));
});
