// Giữ khung trang để mở được khi mất mạng. Không bao giờ lưu dữ liệu từ API.
const CACHE = "contenthub-shell-v1";
const PAGE = "/index.html";
const MAX_FILES = 200;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(PAGE, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("contenthub-") && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

const trim = async (cache) => {
  const keys = await cache.keys();
  const files = keys.filter(({ url }) => !url.endsWith(PAGE));
  await Promise.all(
    files
      .slice(0, Math.max(0, files.length - MAX_FILES))
      .map((key) => cache.delete(key)),
  );
};

const openPage = async (request) => {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    // Mọi địa chỉ dùng chung một trang, giữ bản mới nhất
    if (
      response.ok &&
      response.headers.get("content-type")?.includes("text/html")
    )
      await cache.put(PAGE, response.clone());
    return response;
  } catch {
    return (await cache.match(PAGE)) ?? Response.error();
  }
};

const openFile = async (request) => {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  // Máy chủ có thể trả trang chính cho file không còn tồn tại
  if (
    response.ok &&
    !response.headers.get("content-type")?.includes("text/html")
  ) {
    await cache.put(request, response.clone());
    await trim(cache);
  }
  return response;
};

self.addEventListener("message", (event) => {
  const files = event.data?.keep;
  if (!Array.isArray(files)) return;
  event.waitUntil(
    Promise.allSettled(
      files
        .filter((file) =>
          String(file).startsWith(`${self.location.origin}/assets/`),
        )
        .map((file) => openFile(new Request(file))),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(request));
  // File trong /assets có mã trong tên nên không bao giờ đổi nội dung
  else if (url.pathname.startsWith("/assets/"))
    event.respondWith(openFile(request));
});
