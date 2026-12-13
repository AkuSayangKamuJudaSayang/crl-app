const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const origin = "https://crl.test";
const normalize = (input) => new URL(typeof input === "string" ? input : input.url, origin).href;
const stores = new Map();
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name);
    return {
      async match(input) { return entries.get(normalize(input))?.clone(); },
      async put(input, response) { entries.set(normalize(input), response.clone()); },
      async keys() { return [...entries.keys()].map((url) => new Request(url)); },
    };
  },
  async keys() { return [...stores.keys()]; },
  async delete(name) { return stores.delete(name); },
  async match(input) {
    for (const name of await this.keys()) {
      const result = await (await this.open(name)).match(input);
      if (result) return result;
    }
  },
};
const listeners = new Map();
const resources = new Map();
const fetched = [];
let offline = false;
class WorkerRequest extends Request {
  constructor(input, options) { super(normalize(input), options); }
}
const context = vm.createContext({
  caches, URL, Request: WorkerRequest, Response, console, AbortController, setTimeout, clearTimeout,
  fetch: async (input) => {
    const url = normalize(input);
    fetched.push(url);
    if (offline || !resources.has(url)) throw new TypeError("Network unavailable");
    return resources.get(url).clone();
  },
  self: {
    location: { origin },
    addEventListener(type, listener) { listeners.set(type, listener); },
    skipWaiting() {},
    clients: { async claim() {} },
  },
});
vm.runInContext(fs.readFileSync("public/sw.js", "utf8"), context);
const run = (source) => vm.runInContext(source, context);
function resource(path, body, type = "text/javascript") {
  resources.set(normalize(path), new Response(body, { headers: { "content-type": type } }));
}
async function dispatch(type, request, data) {
  const pending = [];
  let response;
  listeners.get(type)({ request, data,
    waitUntil(promise) { pending.push(promise); },
    respondWith(promise) { response = promise; },
  });
  const result = response ? await response : undefined;
  await Promise.all(pending);
  return result;
}

(async () => {
  const currentName = run("CACHE_NAME");
  const ping = await dispatch("fetch", new Request(origin + "/api/assessment/ping?ts=1"));
  assert.equal(ping, undefined, "The health probe must go directly to the browser network layer");
  const beforeInstallFetches = fetched.length;
  await dispatch("install");
  assert.equal(fetched.length,beforeInstallFetches,"Worker installation must not fetch the offline shell");
  console.log("PASS teacher worker installation completes without waiting for network shell downloads");
  const html = '<script src="/_next/static/chunks/assessment.js"></script><link href="/_next/static/css/app.css" rel="stylesheet"><script src="https://other.test/ignore.js"></script>';
  resource("/teacher/assessment", html, "text/html");
  resource("/_next/static/chunks/assessment.js", "assessment bundle");
  resource("/_next/static/css/app.css", "body {}", "text/css");
  await run('cacheUrls(["/teacher/assessment", "/unavailable-optional-asset"])');
  const current = await caches.open(currentName);
  assert.ok(await current.match("/teacher/assessment"));
  assert.equal(await (await current.match("/_next/static/chunks/assessment.js")).text(), "assessment bundle");
  assert.ok(await current.match("/_next/static/css/app.css"));
  assert.ok(!fetched.some((url) => url.startsWith("https://other.test")));
  console.log("PASS cached assessment document includes its scripts and styles despite optional failures");

  const loginPhotos = run('APP_SHELL.filter(path => path.startsWith("/login-slides/classroom-"))');
  assert.equal(loginPhotos.length, 3);
  assert.ok(loginPhotos.every(path => path.endsWith(".webp")), "The login shell must cache the optimized photos instead of the large originals");
  for (const path of loginPhotos) resource(path, "optimized photo", "image/webp");
  await run('cacheUrls(APP_SHELL.filter(path => path.startsWith("/login-slides/classroom-")))');
  offline = true;
  for (const path of loginPhotos) {
    const photo = await dispatch("fetch", { url: normalize(path), method: "GET" });
    assert.equal(await photo.text(), "optimized photo");
  }
  offline = false;
  console.log("PASS all three optimized login photos remain available offline");

  assert.ok(run('APP_SHELL.includes("/crl-app-logo.png")'));
  resource("/crl-app-logo.png", "cached startup logo", "image/png");
  await run('cacheUrls(["/crl-app-logo.png"])');
  offline = true;
  assert.equal(await (await dispatch("fetch", { url: normalize("/crl-app-logo.png"), method: "GET" })).text(), "cached startup logo");
  offline = false;
  console.log("PASS startup logo is precached and served without internet access");

  const previous = await caches.open("crla-pwa-v22");
  await previous.put("/_next/static/chunks/previous-build.js", new Response("old tab bundle"));
  await previous.put("/teacher", new Response("old dashboard"));
  const workbookPath = "/templates/CRLA3_Grade3Scoresheet_v3.xlsx";
  const manifestPath = "/teacher-manifest.webmanifest";
  await previous.put(workbookPath, new Response("saved workbook template"));
  await previous.put(manifestPath, new Response("saved teacher manifest"));
  const learner = await caches.open("learner-private-cache");
  await learner.put("/learner", new Response("learner shell"));
  await dispatch("activate");
  assert.equal(await current.match("/_next/static/chunks/previous-build.js"), undefined);
  assert.equal(await current.match("/teacher"), undefined);
  assert.ok(stores.has("crla-pwa-v22"));
  assert.ok(stores.has("learner-private-cache"));
  console.log("PASS worker activation retains the working old cache until the new core documents are ready");

  offline = true;
  assert.equal(await (await dispatch("fetch",{url:normalize("/teacher"),method:"GET",mode:"navigate"})).text(),"old dashboard");
  const url = `${origin}/teacher/assessment?code=ABC123&learner_id=406&period=BoSY`;
  const response = await dispatch("fetch", { url, method: "GET", mode: "navigate" });
  assert.equal(await response.text(), html);
  const asset = await dispatch("fetch", { url: normalize("/_next/static/chunks/previous-build.js"), method: "GET" });
  assert.equal(await asset.text(), "old tab bundle");
  await assert.rejects(dispatch("fetch", { url: normalize("/api/assessment?action=host_get"), method: "GET" }), /Network unavailable/);
  console.log("PASS offline assessment navigation serves its own shell and cached builds; API stays network-only");

  offline = false;
  const missingApp = new Response('{"message":"Application not found"}', {
    status: 404, headers: { "x-railway-fallback": "true" },
  });
  resources.set(normalize("/teacher"), missingApp);
  resources.set(normalize(workbookPath), missingApp);
  resources.set(normalize(manifestPath), missingApp);
  assert.equal(await (await dispatch("fetch", { url: normalize("/teacher"), method: "GET", mode: "navigate" })).text(), "old dashboard");
  assert.equal(await (await dispatch("fetch", new Request(normalize(workbookPath)))).text(), "saved workbook template");
  assert.equal(await (await dispatch("fetch", new Request(normalize(manifestPath)))).text(), "saved teacher manifest");
  resources.set(normalize("/teacher"), new Response("Application 404", { status: 404 }));
  assert.equal((await dispatch("fetch", { url: normalize("/teacher"), method: "GET", mode: "navigate" })).status, 404);
  console.log("PASS Railway edge fallback uses the saved teacher shell and report assets; application 404 stays authoritative");
  resource("/teacher","new dashboard","text/html");
  resource("/login","new login","text/html");
  resource("/_next/static/chunks/reconnected.js", "reconnected bundle");
  resource("/teacher/assessment", '<script src="/_next/static/chunks/reconnected.js"></script>', "text/html");
  await dispatch("message", undefined, { type: "WARM_CRLA_APP" });
  assert.ok(await current.match("/_next/static/chunks/reconnected.js"));
  assert.ok(!stores.has("crla-pwa-v22"));
  assert.equal(await (await current.match("/_next/static/chunks/previous-build.js")).text(), "old tab bundle");
  assert.equal(await (await current.match("/teacher")).text(), "new dashboard");
  assert.equal(await (await current.match(workbookPath)).text(), "saved workbook template");
  assert.equal(await (await current.match(manifestPath)).text(), "saved teacher manifest");
  assert.ok(stores.has("learner-private-cache"));
  console.log("PASS successful background warm-up replaces old documents while preserving open-tab chunks and learner caches");
  const warmStart=fetched.length;
  await Promise.all([dispatch("message",undefined,{type:"WARM_CRLA_APP"}),dispatch("message",undefined,{type:"WARM_CRLA_APP"})]);
  assert.equal(fetched.slice(warmStart).filter(url=>url.endsWith('/templates/CRLA3_Grade3Scoresheet_v3.xlsx')).length,1);
  console.log("PASS simultaneous shell warm-up requests share one network pass and remain retryable");

  resource("/teacher", '<script src="/_next/static/chunks/navigation.js"></script>', "text/html");
  resource("/_next/static/chunks/navigation.js", "navigation bundle");
  await dispatch("fetch", { url: normalize("/teacher"), method: "GET", mode: "navigate" });
  assert.ok(await current.match("/_next/static/chunks/navigation.js"));
  console.log("PASS document dependency caching completes within the fetch event lifetime");
})().catch((error) => { console.error(error); process.exitCode = 1; });
