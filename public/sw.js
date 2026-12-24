// Keeps a copy of Low Tide so that it opens with no signal. The page itself is always fetched fresh when there is one.
const NAME = 'lowtide-1', FIRST = ['./', 'manifest.webmanifest', 'icons/180.png', 'icons/64.png', 'icons/192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(NAME); await c.addAll(FIRST); const page = await (await fetch('./')).text(), files = [...page.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]); await c.addAll(files); for (const f of files.filter((x) => x.endsWith('.css'))) { const css = await (await fetch(f)).text(); await c.addAll([...new Set([...css.matchAll(/url\(\.?\/?([\w./-]+\.woff2)\)/g)].map((m) => `assets/${m[1].split('/').pop()}`))]); } })()); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('lowtide-') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(NAME); if (r.mode === 'navigate') { try { const f = await fetch(r); if (f.ok) c.put('./', f.clone()); return f; } catch { return (await c.match('./', { ignoreVary: true })) ?? Response.error(); } } const hit = await c.match(r, { ignoreVary: true }); if (hit) return hit; const f = await fetch(r); if (f.ok) c.put(r, f.clone()); return f; })());
});
