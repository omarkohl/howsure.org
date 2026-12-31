// Part of the service worker of the build with accounts: shows what the server pushes. See server/internal/push.
self.addEventListener('push', event => {
  const { title, body, url } = event.data.json()
  event.waitUntil(
    self.registration.showNotification(title, { body, data: url, icon: 'icon-192.png' })
  )
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = event.notification.data
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async windows => {
      const open = windows.find(w => w.url === url)
      return open ? open.focus() : self.clients.openWindow(url)
    })
  )
})
