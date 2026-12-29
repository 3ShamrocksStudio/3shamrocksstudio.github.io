// Milo's earlier prototype has been replaced by https://3shamrocks.com/work/milo.html
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// This worker only cleans up after the old one: it deletes that prototype's own cache and removes itself.
const MINE = k => k.indexOf('milo-cache:' + self.registration.scope + ':') === 0;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(MINE).map(k => caches.delete(k)));
    await self.registration.unregister();
  })());
});
