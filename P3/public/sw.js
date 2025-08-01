const CACHE_NAME = "pzem-power-monitor-v5"
const STATIC_CACHE = "pzem-static-v5"
const DYNAMIC_CACHE = "pzem-dynamic-v5"

// Assets to cache immediately
const STATIC_ASSETS = [
  "/",
  "/offline",
  "/manifest.json",
  "/browserconfig.xml",
  "/favicon.ico",
  "/favicon-16x16.png",
  "/favicon-32x32.png",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/icon-192x192-maskable.png",
  "/icon-512x512-maskable.png",
  "/apple-touch-icon.png",
  "/logo.png",
  "/splash-640x1136.png",
  "/splash-750x1334.png",
  "/splash-1242x2208.png",
]

// Install event - cache static assets
self.addEventListener("install", (event) => {
  console.log("Service Worker: Installing...")

  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => {
        console.log("Service Worker: Caching static assets")
        return cache.addAll(STATIC_ASSETS)
      })
      .catch((error) => {
        console.error("Service Worker: Failed to cache static assets", error)
      }),
  )

  // Force the waiting service worker to become the active service worker
  self.skipWaiting()
})

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activating...")

  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log("Service Worker: Deleting old cache", cacheName)
              return caches.delete(cacheName)
            }
          }),
        )
      })
      .then(() => {
        console.log("Service Worker: Claiming clients")
        return self.clients.claim()
      }),
  )
})

// Fetch event - serve cached content when offline
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== "GET") {
    return
  }

  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith("http")) {
    return
  }

  // Handle navigation requests
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone the response before caching
          const responseClone = response.clone()

          // Cache successful responses
          if (response.status === 200) {
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }

          return response
        })
        .catch(() => {
          // Return cached version or offline page
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse
            }
            // Return offline page for navigation requests
            return caches.match("/offline")
          })
        }),
    )
    return
  }

  // Handle static assets (CSS, JS, images)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/static/") ||
    url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/)
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse
        }

        return fetch(request).then((response) => {
          // Don't cache if not successful
          if (!response || response.status !== 200 || response.type !== "basic") {
            return response
          }

          // Clone the response
          const responseToCache = response.clone()

          caches.open(STATIC_CACHE).then((cache) => {
            cache.put(request, responseToCache)
          })

          return response
        })
      }),
    )
    return
  }

  // Default: try network first, then cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Don't cache if not successful
        if (!response || response.status !== 200) {
          return response
        }

        // Clone the response
        const responseToCache = response.clone()

        caches.open(DYNAMIC_CACHE).then((cache) => {
          cache.put(request, responseToCache)
        })

        return response
      })
      .catch(() => {
        // Return cached version
        return caches.match(request)
      }),
  )
})

// Background sync for offline data
self.addEventListener("sync", (event) => {
  console.log("Service Worker: Background sync", event.tag)

  if (event.tag === "power-data-sync") {
    event.waitUntil(syncPowerData())
  }
})

// Push notifications
self.addEventListener("push", (event) => {
  console.log("Service Worker: Push received", event)

  let notificationData = {
    title: "PZEM Power Monitor",
    body: "Power monitoring alert",
    icon: "/icon-192x192.png",
    badge: "/favicon-32x32.png",
  }

  if (event.data) {
    try {
      notificationData = { ...notificationData, ...event.data.json() }
    } catch (e) {
      notificationData.body = event.data.text()
    }
  }

  const options = {
    body: notificationData.body,
    icon: notificationData.icon,
    badge: notificationData.badge,
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
    },
    actions: [
      {
        action: "view",
        title: "View Dashboard",
        icon: "/favicon-32x32.png",
      },
      {
        action: "dismiss",
        title: "Dismiss",
      },
    ],
  }

  event.waitUntil(self.registration.showNotification(notificationData.title, options))
})

// Notification click handling
self.addEventListener("notificationclick", (event) => {
  console.log("Service Worker: Notification click", event)

  event.notification.close()

  if (event.action === "view") {
    event.waitUntil(clients.openWindow("/"))
  }
})

// Message handling from main thread
self.addEventListener("message", (event) => {
  console.log("Service Worker: Message received", event.data)

  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }

  if (event.data && event.data.type === "GET_VERSION") {
    event.ports[0].postMessage({ version: CACHE_NAME })
  }

  if (event.data && event.data.type === "CACHE_POWER_DATA") {
    cachePowerData(event.data.data)
  }
})

// Helper function to sync power data
async function syncPowerData() {
  try {
    // Get cached power data
    const cache = await caches.open(DYNAMIC_CACHE)
    const cachedData = await cache.match("/api/power-data")

    if (cachedData) {
      const data = await cachedData.json()
      console.log("Service Worker: Syncing power data", data)
    }
  } catch (error) {
    console.error("Service Worker: Failed to sync power data", error)
  }
}

// Helper function to cache power data
async function cachePowerData(data) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE)
    const response = new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json" },
    })

    await cache.put("/api/power-data", response)
    console.log("Service Worker: Power data cached")
  } catch (error) {
    console.error("Service Worker: Failed to cache power data", error)
  }
}
