const VERSION = '46f7716e2561', EDITION = 'site', FILES = [["files/three-d474ea3b49e9.json","application/json","d474ea3b49e96b3cbf4a7ce903023da188adae581656362bbf4e622d3abdf6b6"],["files/game-33ce74de5442.json","application/json","33ce74de5442dfe0675ea327f0c3923bb3b8e95da1ba0b0fada07cf754e6f290"],["files/horror-14b0ea4ab366.json","application/json","14b0ea4ab366975533a11956ee6ac084eb169a6117b7586bd47e6118e42b9ebe"],["files/content-eb62754ac7ab.json","application/json","eb62754ac7ab95c962f24b9715146f5b609f5b17ba07c4bb365b72108ab09d86"],["files/late-horror-shapes-bcb839c0bc58.js","text/javascript","bcb839c0bc5818cd50ac705e3adaabdd9a27e7903449ca02c3b56dffe3d15e5f"],["icons/icon-192.png","image/png","8c9e27fb19feefd34752691155bb41dc1d5397038f519185d311c12fa3614465"],["icons/icon-512.png","image/png","9da1d143517c5ca25d80391cfaa8c46f476dedb991f8b9672be82efdfa671e18"],["icons/icon-maskable-512.png","image/png","567470a761b881a21303f4b7dd141de040d7357c32270a7c761fd2841d4450c8"],["icons/icon-180.png","image/png","0bea59a63b33e8c06bb39abd0fea63b2c555df8913583c5ce1366d445b1ed211"],["manifest.webmanifest","application/manifest+json","f3a6bca19bae7086a53dfa2f07c1d11c9351487d706a5f5421ed77a7f247b8c4"],["licences.txt","text/plain; charset=utf-8","c6ce5da4fac0f24152bf82e6a7f22749403f9f54700a9b1d13b88f0ef700a5b0"],["./","text/html; charset=utf-8","31efaeea1fea060f8206e3f15ff1f5929c9bd55217de9516c7762ba0ee63a5a6"]];
{
const SPACE = `exit-pursued ${EDITION} ${registration.scope} `, MINE = SPACE + VERSION, full = (a) => new URL(a, registration.scope).href, DONE = full('complete');
const complete = async (name) => !!(await caches.match(DONE, { cacheName: name }));
const ours = async () => (await caches.keys()).filter((n) => n.startsWith(SPACE));
const sum = async (body) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].map((b) => b.toString(16).padStart(2, '0')).join('');
async function bring(address, sha, from) {
  for (const name of from) { const r = await caches.match(full(address), { cacheName: name }); if (r) { const body = await r.arrayBuffer(); if (await sum(body) === sha) return body; } }
  for (const cache of address.startsWith('files/') ? ['default', 'reload'] : ['reload']) {
    const r = await fetch(full(address), { cache, signal: AbortSignal.timeout(120e3) });
    if (!r.ok) throw new Error(`${address}: HTTP ${r.status}`);
    const body = await r.arrayBuffer();
    if (await sum(body) === sha) return body;
  }
  throw new Error(`${address}: not the file of version ${VERSION}`);
}
async function fill() {
  if (await complete(MINE)) return;
  const from = [];
  for (const name of await ours()) if (await complete(name)) from.push(name); else await caches.delete(name);
  try {
    const cache = await caches.open(MINE);
    for (const [address, type, sha] of FILES) await cache.put(full(address), new Response(await bring(address, sha, from), { headers: { 'Content-Type': type } }));
    await cache.put(DONE, new Response(VERSION));
  } catch (e) { await caches.delete(MINE); throw e; }
}
addEventListener('install', (e) => e.waitUntil(fill()));
addEventListener('activate', (e) => e.waitUntil((async () => { for (const name of await ours()) if (name !== MINE) await caches.delete(name); await clients.claim(); })()));
async function mayChange(asker) {
  const others = (await clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => c.id !== asker && c.url.startsWith(registration.scope));
  const answers = await Promise.all(others.map((c) => new Promise((ok) => { const m = new MessageChannel(); m.port1.onmessage = (e) => ok(e.data === true); setTimeout(ok, 1500, false); c.postMessage('at the title?', [m.port2]); })));
  return answers.every(Boolean);
}
addEventListener('message', (e) => {
  if (e.data === 'version') e.ports[0].postMessage(VERSION);
  if (e.data === 'switch') e.waitUntil(mayChange(e.source.id).then((yes) => { if (yes) skipWaiting(); e.ports[0].postMessage(yes); }));
});
const LIST = new Set(FILES.map(([a]) => full(a))), HOME = full('./');
addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url); url.search = url.hash = '';
  if (request.method !== 'GET') return;
  const want = url.href === full('index.html') ? HOME : url.href;
  if (LIST.has(want)) e.respondWith(caches.match(want, { cacheName: MINE }).then((r) => r ?? fetch(request)));
});
}
