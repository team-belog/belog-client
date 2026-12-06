self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all(["apis", "cross-origin"].map((name) => caches.delete(name))),
  );
});
