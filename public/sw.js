const CACHE_NAME = "cantadas-cristas-v1"
const STATIC_ASSETS = [
  "/",
  "/cantadas",
  "/dicas",
  "/versos",
  "/mensagens",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
]

// Install event - cache static assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.log("Cache addAll error:", err)
      })
    }),
  )
  self.skipWaiting()
})

// Activate event - clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)),
      )
    }),
  )
  self.clients.claim()
})

// Fetch event - network first, fallback to cache
self.addEventListener("fetch", (event) => {
  // Only handle GET requests
  if (event.request.method !== "GET") return

  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin)) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cache successful responses
        if (response.ok) {
          const cloned = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, cloned)
          })
        }
        return response
      })
      .catch(() => {
        // Return cached version on network failure
        return caches.match(event.request).then((cached) => {
          if (cached) return cached
          // Return offline fallback for navigation requests
          if (event.request.mode === "navigate") {
            return caches.match("/")
          }
        })
      }),
  )
})
