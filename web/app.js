"use strict";
(() => {
  const install = document.getElementById("install");
  const state = document.getElementById("install-state");
  const instructions = document.getElementById("instructions");
  let deferredPrompt = null;
  const installed = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const announce = text => { state.textContent = text; };
  if (installed()) {
    install.hidden = true;
    announce("Ya estás usando Nagua City como aplicación.");
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    if (!installed()) announce("¡Listo para instalar! Toca «Instalar app» para añadir Nagua City a tu celular.");
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    install.hidden = true;
    announce("Nagua City se instaló. Puedes abrirlo desde la pantalla de inicio.");
  });
  install.addEventListener("click", async () => {
    if (!deferredPrompt) {
      if (typeof instructions.showModal === "function") instructions.showModal();
      else announce("Abre el menú del navegador y selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».");
      return;
    }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      announce(choice?.outcome === "accepted" ? "Instalación solicitada. Sigue las instrucciones de tu navegador." : "Puedes instalar Nagua City cuando quieras.");
    } catch {
      announce("Abre el menú del navegador y elige «Instalar aplicación».");
    }
  });
  // Etapa 67: ?debug=1 en la portada se propaga al juego (panel de métricas).
  try {
    if (new URLSearchParams(location.search).get("debug") === "1") {
      const play = document.getElementById("play");
      if (play) play.href += "&debug=1";
    }
  } catch {}
  document.getElementById("close-instructions").addEventListener("click", () => instructions.close());
  document.getElementById("ok-instructions").addEventListener("click", () => instructions.close());
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js?v=__BUILD_ID__", {scope: "./", updateViaCache: "none"}).catch(() => {
        announce("Puedes jugar con conexión. La instalación requiere HTTPS y un navegador compatible.");
      });
    });
  }
  // Guía interactiva de la portada: no modifica ni simula el estado del motor 3D.
  const guideTrigger = document.getElementById("guide-trigger");
  const guide = document.getElementById("guide");
  const guideTabs = Array.from(guide.querySelectorAll('[role="tab"]'));
  const guidePanel = document.getElementById("guide-content");
  const guideStep = document.getElementById("guide-step");
  const guideTitle = document.getElementById("guide-title");
  const guideDescription = document.getElementById("guide-description");
  const guideContent = {
    explorar: {
      step: "01 / RECORRIDO LIBRE",
      title: "Conoce la ciudad",
      description: "Toca «Entrar al juego» y, en su menú principal, elige «Entrar a la ciudad» para recorrer Managua libremente."
    },
    conducir: {
      step: "02 / VEHÍCULOS",
      title: "Elige tu forma de conducir",
      description: "En el menú del juego, abre «Elegir vehículo» para explorar los automóviles y motocicletas disponibles antes de conducir."
    },
    ajustes: {
      step: "03 / CONFIGURACIÓN",
      title: "Prepara tu celular",
      description: "Dentro del juego abre «Ajustes» para revisar imagen, sonido y controles. Usa la pantalla en horizontal y, para la primera carga, una conexión Wi-Fi."
    }
  };
  const selectGuideTab = tab => {
    const entry = guideContent[tab.dataset.guide];
    if (!entry) return;
    for (const item of guideTabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    }
    guidePanel.setAttribute("aria-labelledby", tab.id);
    guideStep.textContent = entry.step;
    guideTitle.textContent = entry.title;
    guideDescription.textContent = entry.description;
  };
  guideTrigger.addEventListener("click", () => {
    guide.hidden = !guide.hidden;
    guideTrigger.setAttribute("aria-expanded", String(!guide.hidden));
    if (guide.hidden) guideTrigger.focus();
    else guideTabs.find(tab => tab.getAttribute("aria-selected") === "true").focus();
  });
  guideTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectGuideTab(tab));
    tab.addEventListener("keydown", event => {
      const key = event.key;
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
      event.preventDefault();
      const next = key === "Home" ? 0 : key === "End" ? guideTabs.length - 1
        : (index + (key === "ArrowRight" ? 1 : guideTabs.length - 1)) % guideTabs.length;
      selectGuideTab(guideTabs[next]);
      guideTabs[next].focus();
    });
  });
  const connectionState = document.getElementById("connection-state");
  const updateConnectionState = () => {
    const connected = navigator.onLine !== false;
    connectionState.dataset.connected = connected ? "true" : "false";
    connectionState.textContent = connected
      ? "● Conexión detectada por el navegador. La primera carga del juego puede consumir bastantes datos."
      : "● El navegador indica que no hay conexión. Necesitarás internet para abrir la ciudad.";
  };
  window.addEventListener("online", updateConnectionState);
  window.addEventListener("offline", updateConnectionState);
  updateConnectionState();
})();

  // Actualización automática: version.json nunca se cachea; si cambió, recarga una sola vez.
  const embeddedBuild = "__BUILD_ID__";
  // Etapa 62: purgar service workers y cachés de versiones viejas del origen.
  // No toca localStorage: el progreso del jugador se conserva.
  const purgeOld = async (keepBuild) => {
    try {
      if ("serviceWorker" in navigator) {
        for (const reg of await navigator.serviceWorker.getRegistrations()) {
          const url = (reg.active || reg.waiting || reg.installing)?.scriptURL || "";
          if (!url.includes(keepBuild)) await reg.unregister();
        }
      }
      if ("caches" in window) {
        for (const name of await caches.keys()) {
          if (name.startsWith("nagua-city-shell-") && !name.includes(keepBuild)) await caches.delete(name);
        }
      }
    } catch {}
  };
  const forceUpdate = async (build) => {
    try {
      if ("serviceWorker" in navigator) {
        for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
      }
      if ("caches" in window) {
        // Etapa 64: conservar nagua-assets-v1 (archivos con hash inmutables);
        // borrarla obligaba a redescargar ~100 MB en cada actualización.
        for (const name of await caches.keys()) {
          if (name.startsWith("nagua-city-shell-")) await caches.delete(name);
        }
      }
    } catch {}
    location.replace("./Managua.html?v=" + (build || embeddedBuild) +
      (new URLSearchParams(location.search).get("debug") === "1" ? "&debug=1" : ""));
  };
  const updateBtn = document.getElementById("update-game");
  if (updateBtn) { updateBtn.hidden = false; updateBtn.onclick = () => forceUpdate(); }
  // Si el SW que controla la página es de una build vieja, purgar y recargar una vez.
  (async () => {
    try {
      const ctrl = navigator.serviceWorker?.controller;
      if (ctrl && embeddedBuild !== "__BUILD" + "_ID__" && !ctrl.scriptURL.includes(embeddedBuild)) {
        const key = "nagua-purge-" + embeddedBuild;
        await purgeOld(embeddedBuild);
        if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, "1"); location.reload(); }
      } else if (embeddedBuild !== "__BUILD" + "_ID__") {
        purgeOld(embeddedBuild);
      }
    } catch {}
  })();
  const checkVersion = async () => {
    try {
      const r = await fetch("./version.json?t=" + Date.now(), {cache: "no-store"});
      if (!r.ok) return;
      const v = await r.json();
      const label = document.getElementById("game-version");
      if (label && v.version) label.textContent = v.version;
      if (v.build && embeddedBuild !== "__BUILD" + "_ID__" && v.build !== embeddedBuild) {
        const key = "nagua-update-" + v.build;
        const btn = document.getElementById("update-game");
        if (btn) { btn.hidden = false; btn.onclick = () => forceUpdate(v.build); }
        if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, "1"); location.replace("./?v=" + v.build); }
      }
    } catch {}
  };
  checkVersion();
