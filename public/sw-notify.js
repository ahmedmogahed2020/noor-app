/* يُدمج في Service Worker: فتح التطبيق على الصفحة المناسبة عند الضغط على التنبيه */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const route = (event.notification.data && event.notification.data.route) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.postMessage({ route });
          return client.focus();
        }
      }
      const base = self.registration.scope;
      return self.clients.openWindow(base + '#' + route);
    }),
  );
});
