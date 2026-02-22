// sw.js — Service Worker for Crop Logbook PWA
// Implements App Shell caching + Network-First dynamic data strategy

const CACHE_VERSION = 'crop-logbook-v1';
const APP_SHELL_ASSETS = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/config.js',
    '/js/app.js',
    '/js/data/crops.js',
    '/js/services/storage.js',
    '/js/services/voice.js',
    '/js/services/weather.js',
    '/js/services/location.js',
    '/js/services/gemini.js',
    '/js/pages/dashboard.js',
    '/js/pages/logbook.js',
    '/js/pages/analytics.js',
    '/js/pages/guidance.js',
    '/js/pages/weather.js',
    '/js/pages/news.js',
    '/js/pages/chat.js',
    '/js/pages/market.js',
    '/js/pages/inputs.js',
    '/js/pages/community.js'
];

// Dynamic API domains for network-first caching
const API_DOMAINS = [
    'api.open-meteo.com',
    'geocoding-api.open-meteo.com',
    'generativelanguage.googleapis.com'
];

// ─── Install: Pre-cache App Shell ───
self.addEventListener('install', (event) => {
    console.log('[SW] Installing — caching App Shell');
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then(cache => cache.addAll(APP_SHELL_ASSETS))
            .then(() => self.skipWaiting())
            .catch(err => {
                console.warn('[SW] Some assets failed to cache:', err);
                // Still activate even if some assets fail
                return self.skipWaiting();
            })
    );
});

// ─── Activate: Clean old caches ───
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating — cleaning old caches');
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

// ─── Fetch: Strategy Router ───
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    // Strategy 1: Network-first for API calls (weather, geocoding, AI)
    if (API_DOMAINS.some(d => url.hostname.includes(d))) {
        event.respondWith(networkFirstStrategy(event.request));
        return;
    }

    // Strategy 2: Cache-first for static App Shell assets
    event.respondWith(cacheFirstStrategy(event.request));
});

// ─── Network First, Falling Back to Cache ───
async function networkFirstStrategy(request) {
    const cache = await caches.open(CACHE_VERSION);
    try {
        const networkResponse = await fetch(request, { signal: AbortSignal.timeout(8000) });
        // Cache successful responses for offline fallback
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (err) {
        console.log('[SW] Network failed, serving from cache:', request.url);
        const cached = await cache.match(request);
        if (cached) return cached;
        // Return a generic offline JSON if no cache
        return new Response(
            JSON.stringify({ offline: true, message: 'Data unavailable offline' }),
            { headers: { 'Content-Type': 'application/json' } }
        );
    }
}

// ─── Cache First, Falling Back to Network ───
async function cacheFirstStrategy(request) {
    const cached = await caches.match(request);
    if (cached) return cached;

    try {
        const networkResponse = await fetch(request);
        // Cache new static assets dynamically
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_VERSION);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (err) {
        // For navigation requests, serve the app shell
        if (request.mode === 'navigate') {
            const shell = await caches.match('/index.html');
            if (shell) return shell;
        }
        // Offline fallback
        return new Response(
            '<div style="padding:40px;text-align:center;font-family:Inter,sans-serif;color:#ecfdf5;background:#080f0a;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-size:48px;margin-bottom:16px">📡</div><h2>You\'re Offline</h2><p style="color:#6b9b6e;margin-top:8px">Crop Logbook will resume when connectivity returns.</p></div>',
            { headers: { 'Content-Type': 'text/html' } }
        );
    }
}

// ─── Background Sync (for future sync queue) ───
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-logbook') {
        console.log('[SW] Background sync triggered: sync-logbook');
        // Future: Read from IndexedDB sync queue and POST to server
    }
});
