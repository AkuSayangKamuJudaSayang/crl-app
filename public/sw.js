const CACHE_NAME = "crla-pwa-v152";

const APP_SHELL = [
  "/",
  "/login",
  "/install/teacher",
  "/install/learner",
  "/learner",
  "/teacher",
  "/teacher/assessment",
  "/crl-app-logo.png",
  "/templates/CRLA3_Grade3Scoresheet_v3.xlsx",
  "/templates/CRLA3_Grade3Scoresheet_v3.class-summary-charts-v2.gz.b64",
  "/fonts/ComicNeue-Regular.ttf", "/fonts/ComicNeue-Bold.ttf", "/fonts/OpenDyslexic-Regular.woff2",
  "/fonts/OpenDyslexic-Bold.woff2",
  "/learner-manifest.webmanifest",
  "/teacher-manifest.webmanifest",
  "/login-slides/classroom-1.webp",
  "/login-slides/classroom-2.webp",
  "/login-slides/classroom-3.webp",
];

function isTeacherOfflineAsset(pathname) {
  return pathname.startsWith("/templates/") || pathname === "/teacher-manifest.webmanifest";
}

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    isTeacherOfflineAsset(url.pathname) ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|ttf|css|js)$/.test(url.pathname);
}

function shouldBypass(url) {
  return url.pathname.startsWith("/install/") || (url.pathname.endsWith(".webmanifest") && url.pathname !== "/teacher-manifest.webmanifest") || url.pathname === "/api/" || url.pathname.startsWith("/api/");
}

async function clearOldCaches() {
  const keys = await caches.keys();
  const cache = await caches.open(CACHE_NAME);
  // Open tabs can still reference chunks from the previous deployment.
  // Keep build assets and working export templates while a new shell warms.
  for (const key of keys.filter((key) => key.startsWith("crla-pwa-") && key !== CACHE_NAME)) {
    const previous = await caches.open(key);
    for (const request of await previous.keys()) {
      const pathname = new URL(request.url).pathname;
      if (!pathname.startsWith("/_next/static/") && !isTeacherOfflineAsset(pathname)) continue;
      if (await cache.match(request)) continue;
      const response = await previous.match(request);
      if (response?.ok) await cache.put(request, response);
    }
  }
  await Promise.all(
    keys
      .filter((key) => key.startsWith("crla-pwa-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key))
  );
}

async function cacheResponse(request, response) {
  if (!response?.ok) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
    await cacheDocumentDependencies(response);
  } catch {
    // Cache storage can be unavailable in private browsing modes.
  }
}

async function fetchShellResource(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try { return await fetch(request, {cache:"no-store",signal:controller.signal}); }
  finally { clearTimeout(timer); }
}

async function cacheDocumentDependencies(response) {
  const contentType = response?.headers?.get("content-type") || "";
  if (!response?.ok || !contentType.includes("text/html")) return;

  try {
    const html = await response.clone().text();
    const urls = new Set();
    const attributePattern = /(?:src|href)=["']([^"']+)["']/g;
    let match = attributePattern.exec(html);

    while (match) {
      const assetUrl = new URL(match[1], self.location.origin);
      if (assetUrl.origin === self.location.origin && isStaticAsset(assetUrl)) {
        urls.add(assetUrl.href);
      }
      match = attributePattern.exec(html);
    }

    const cache = await caches.open(CACHE_NAME);
    await Promise.all(Array.from(urls).map(async (resource) => {
      try {
        const request = new Request(resource, { credentials: "same-origin" });
        const cached = await cache.match(request);
        if (cached) return;
        const asset = await fetchShellResource(request);
        if (asset.ok) await cache.put(request, asset.clone());
      } catch {
        // A single optional chunk must not cancel the rest of the shell.
      }
    }));
  } catch {
    // Non-HTML responses and restricted bodies do not have dependencies.
  }
}

async function cacheUrls(urls) {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(urls.map(async (resource) => {
    try {
      const request = new Request(resource, { credentials: "same-origin" });
      const response = await fetchShellResource(request);
      if (response.ok) {
        await cache.put(request, response.clone());
        await cacheDocumentDependencies(response);
      }
    } catch {
      // One unavailable resource must not cancel the rest of the warm-up.
    }
  }));
}

self.addEventListener("install", (event) => {
  // Slow documents, workbooks and chunks must not hold the browser install open.
  // PwaRegister/TeacherOfflinePreload warm the shell after this worker is active.
  event.waitUntil(Promise.resolve(self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  // Keep the working offline copy while the new shell warms in the background.
  // Cleanup runs only after all core documents exist in this version's cache.
  event.waitUntil(caches.open(CACHE_NAME).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/api/assessment/ping") return;

  // APIs remain network-only. The application layer mirrors their data to
  // IndexedDB and provides an offline response when appropriate.
  if (shouldBypass(url)) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  // Next static chunks and app assets are cache-first after the first successful
  // load. This is required for an installed PWA to boot without a network.
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then(async (response) => {
        await cacheResponse(request, response);
        return response;
      }))
    );
    return;
  }

  // Application documents use network-first online and cached fallback offline.
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (request.mode === "navigate" && response.status === 404 &&
            response.headers.get("x-railway-fallback") === "true") {
          return (await caches.match(request)) || (await caches.match(url.pathname)) || response;
        }
        // Keep dependency warming alive without delaying navigation.
        event.waitUntil(cacheResponse(request, response.clone()));
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          // Navigation requests include the assessment code in the query
          // string, while the app shell is cached by pathname. Match the
          // pathname before using the generic teacher fallback so an offline
          // /teacher/assessment?code=... navigation cannot become /teacher.
          const cachedRoute = await caches.match(url.pathname);
          if (cachedRoute) return cachedRoute;
          return (await caches.match("/teacher")) || (await caches.match("/login")) || new Response("CRL-App is offline.", { status: 503 });
        }
        return new Response("CRL-App is offline.", { status: 503 });
      })
  );
});

let shellWarmup = null;
function warmAppShell() {
  if (!shellWarmup) shellWarmup = cacheUrls(APP_SHELL).then(async () => {
    const cache = await caches.open(CACHE_NAME);
    const core = await Promise.all(["/teacher","/login","/teacher/assessment"].map(path=>cache.match(path)));
    if (core.every(response=>response?.ok)) await clearOldCaches();
  }).finally(() => {shellWarmup=null;});
  return shellWarmup;
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();

  if (event.data?.type === "WARM_CRLA_APP") {
    event.waitUntil(warmAppShell());
  }

  if (event.data?.type === "CLEAR_CRLA_CACHE") {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("crla-pwa-")).map((key) => caches.delete(key))
      ))
    );
  }
});
