// 離線開啟：把程式檔存在裝置上。只存程式，不碰帳務資料。
// 每個檔案都要符合建置時記下的指紋，才會寫入快取或交給畫面；快取缺檔時由網路補回，同樣先核對。
// 新版本下載並核對後先等待，完全關閉財包再開啟才換版，使用中不會換掉程式。
const FILES = {"./assets/index-DDCNQoS4.js":"sha256-4QLI9pIAv7dOnMpc5yNFdzwUA/Xh36y4UzvhPs/9Sjw=","./assets/caibao-dark-192-dsekoeHq.png":"sha256-2MKRdWNC8RDqrFX7zkmb4rsNwdv58A9slF+f2YsBJvU=","./assets/caibao-light-192-DctT639V.png":"sha256-Tl8YAV3hNKtiFIpqi2npsJbjFMcmDrAV8owF+vVj/uI=","./assets/index-C3j1w_Da.css":"sha256-iTr2ExY5VGFIezUgUmsWDOvxTCEfPhusVhFTXSNsq4I=","./":"sha256-5CIaoYqZfLMOhqhuuUFR4GGVAzay8ZX5C2ePrgo8gXs=","./app.webmanifest":"sha256-oHNXFjRAZJitIcpvic2hLV9OIaCdm1IgW7LYANVHJuk=","./caibao-light-192.png":"sha256-Tl8YAV3hNKtiFIpqi2npsJbjFMcmDrAV8owF+vVj/uI=","./caibao-light-512.png":"sha256-yVDDVyK38eABIdkPBIIQA/evVwTBcMsFOAf8GVKpn38="}, CACHE = 'caibao-f28db3784526', at = p => new URL(p, registration.scope).href;
const LIST = new Map(Object.entries(FILES).map(([p, integrity]) => [at(p), integrity])), NEEDED = [...LIST.keys()].filter(u => u === at('./') || /\.(js|css)$/.test(u));
/** 指紋不符時瀏覽器會讓下載失敗，內容不會被使用 */
const download = u => fetch(new Request(u, { integrity: LIST.get(u), cache: 'reload' })).then(r => { if (!r.ok) throw new Error('下載失敗'); return r; });
async function file(u) {
  const c = await caches.open(CACHE), old = await c.match(u); if (old) return old;
  const r = await download(u); await c.put(u, r.clone()).catch(() => {}); return r; // 空間不足存不進去時，這次仍可使用已核對的內容
}
/** 缺了必要檔案又補不回來時顯示。多半是網站已換新版，舊檔案不在了；同時請瀏覽器下載新版 */
const notice = () => { registration.update().catch(() => {}); return new Response('<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>財包</title><h1>財包需要重新下載程式</h1><p>裝置上的程式檔不完整，帳本沒有變動。</p><p>請連上網路等待約一分鐘，完全關閉財包再開啟。請不要移除主畫面圖示，否則帳本會被刪除。</p></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'" } }); };
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...LIST].map(([u, integrity]) => new Request(u, { integrity, cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('caibao-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); u.search = u.hash = ''; if (e.request.method !== 'GET') return;
  const p = u.href === at('./index.html') ? at('./') : u.href; if (!LIST.has(p)) return;
  // 開啟畫面前先確認必要檔案齊全，不會開到一半才缺檔
  e.respondWith(p === at('./') ? Promise.all(NEEDED.map(file)).then(l => l[NEEDED.indexOf(p)], notice) : file(p).catch(() => Response.error()));
});
