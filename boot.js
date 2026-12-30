const entry = document.currentScript.dataset.entry;

function landscapeOnPhones() {
  // The game uses a 1440px layout viewport, even on phones.
  if (!matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) > 640)
    return;

  const portrait = matchMedia("(orientation: portrait)");
  const root = document.getElementById("root");
  const prompt = document.createElement("section");
  prompt.className = "ef-dawn ef-rotate";
  prompt.setAttribute("aria-label", "Landscape required");
  prompt.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 64 56" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6" y="22" width="52" height="29" rx="5"/>
      <path d="M13 33v7 M15 14a24 24 0 0 1 35 0 M50 5v9h-9"/>
    </svg>
    <strong>Turn your phone sideways</strong>
    <p>If the screen stays upright, unlock rotation in your phone’s settings.</p>
    <button type="button" hidden>Play in fullscreen</button>
  `;
  const button = prompt.querySelector("button");
  const canLock = typeof screen.orientation?.lock === "function";
  const canFullscreen = canLock && document.fullscreenEnabled;
  let locked = false;

  function update() {
    root.inert = portrait.matches;
    if (!portrait.matches) {
      prompt.remove();
      return;
    }
    button.hidden = !canFullscreen || !!document.fullscreenElement;
    if (!prompt.isConnected) document.body.append(prompt);
  }

  async function lock() {
    if (!canLock || document.hidden) return;
    try {
      await screen.orientation.lock("landscape");
      locked = true;
    } catch {
      locked = false;
    }
  }

  async function fullscreen() {
    if (!canFullscreen || document.fullscreenElement) return;
    document.removeEventListener("click", onPlay, true);
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      button.hidden = true;
    }
  }

  button.addEventListener("click", fullscreen);
  document.addEventListener("fullscreenchange", () => {
    locked = false;
    update();
    if (document.fullscreenElement) void lock();
  });
  // Browsers that require fullscreen also require a user gesture to enter it.
  function onPlay(event) {
    if (!locked && event.target.closest(".ef-modes button, .ef-online button.ef-primary"))
      void fullscreen();
  }
  if (canFullscreen) document.addEventListener("click", onPlay, true);
  window.addEventListener(
    "keydown",
    (event) => {
      if (portrait.matches) event.stopImmediatePropagation();
    },
    true,
  );
  portrait.addEventListener("change", update);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      update();
      void lock();
    }
  });
  update();
  void lock();
}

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
  landscapeOnPhones();
  await import(entry);
}

openArena().catch((error) => {
  console.error(error);
  document.querySelector(".ef-dawn span").textContent = error.message;
});
