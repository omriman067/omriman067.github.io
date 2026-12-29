const entry = document.currentScript.dataset.entry;

async function openArena() {
  if (!window.isSecureContext || !navigator.serviceWorker) {
    throw new Error("Open this site over HTTPS or localhost with service workers enabled.");
  }
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Update your browser to load the game engine.");
  }

  const home = new URL("./", location.href);
  const worker = new URL("arena-sw.js", home);
  const registration = await navigator.serviceWorker.register(worker, {
    scope: home.href,
    updateViaCache: "none",
  });
  const page = new URL(location.href);
  const retry = "arena-start";
  if (
    navigator.serviceWorker.controller?.scriptURL !== worker.href ||
    !window.crossOriginIsolated
  ) {
    if (page.searchParams.has(retry)) {
      throw new Error(
        "Arena needs cross-origin isolation. Open the site in a normal browser tab and allow site data.",
      );
    }
    const installing = registration.installing ?? registration.waiting;
    if (installing) {
      await new Promise((resolve, reject) => {
        function check() {
          if (installing.state === "activated") resolve();
          if (installing.state === "redundant")
            reject(new Error("The Arena worker failed to activate."));
        }
        installing.addEventListener("statechange", check);
        check();
      });
    }
    page.searchParams.set(retry, "1");
    location.replace(page.href);
    return;
  }
  if (page.searchParams.has(retry)) {
    page.searchParams.delete(retry);
    history.replaceState(history.state, "", page.href);
  }
  await import(entry);
}

openArena().catch((error) => {
  console.error(error);
  document.querySelector(".ef-dawn span").textContent = error.message;
});
