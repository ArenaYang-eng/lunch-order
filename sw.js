/* 推播接收端：Worker 送來「無內容」的推播，由這裡顯示固定訊息（截止時間取自頁面存的快取） */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let body = '點開查看今日菜單，截止前記得下單；超過時間系統就無法下訂了。';
  try {
    const r = await (await caches.open('yd-meta')).match('meta'), m = r && await r.json();
    if (m && m.cutoff) body = '今天 ' + m.cutoff + ' 前要完成訂餐，超過時間系統就無法下訂囉！';
  } catch (_) {}
  await self.registration.showNotification('🍱 還沒訂餐喔', { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'yd-remind', data: { url: new URL('#order', self.registration.scope).href } });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const target = new URL('#order', self.registration.scope).href;
    for (const c of all) if ('focus' in c) { if ('navigate' in c) await c.navigate(target); return c.focus(); }
    return self.clients.openWindow(target);
  })());
});
