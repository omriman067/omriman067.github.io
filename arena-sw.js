const files = {
  "assets/engine_bg-BEQXyo7T.wasm": {
    "bytes": 83908521,
    "type": "application/wasm"
  },
  "assets/forgeharness.js-D_NM3UyM.wasm": {
    "bytes": 93936403,
    "type": "application/wasm"
  },
  "assets/wasm_bg-BeScsr50.wasm": {
    "bytes": 20458955,
    "type": "application/wasm"
  },
  "wasm/cardset.8354b6efbbb037cf.rkyv": {
    "bytes": 39026336,
    "type": "application/octet-stream"
  }
};
const base = self.registration.scope;

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function isolated(request) {
  const response = await fetch(request);
  if (!response.ok) return response;
  const headers = new Headers(response.headers);
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Embedder-Policy", "require-corp");
  return new Response(response.body, { status: response.status, headers });
}

async function unpack(request, file) {
  const url = new URL(request.url);
  url.pathname += ".bin";
  const response = await fetch(url, { cache: request.cache === "reload" ? "reload" : "default" });
  if (!response.ok) return response;
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip")), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.bytes),
    },
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(base)) return;
  const path = request.url.slice(base.length).split("?")[0];
  if (Object.hasOwn(files, path)) {
    event.respondWith(unpack(request, files[path]));
  } else if (
    request.mode === "navigate" ||
    request.destination === "worker" ||
    request.destination === "sharedworker"
  ) {
    event.respondWith(isolated(request));
  }
});
