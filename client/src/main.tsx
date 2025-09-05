import { createRoot } from "react-dom/client";
import App from "@/App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Service Worker Registration för PWA-funktionalitet
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      
      const showUpdateToast = (reg: ServiceWorkerRegistration) => {
        if (document.getElementById("pwa-update")) return;
        const b = document.createElement("div");
        b.id = "pwa-update";
        b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9999;background:#222;color:#fff;padding:10px 14px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.2);font-size:14px";
        b.innerHTML = 'Ny version av Mira finns. <button id="pwa-update-btn" style="margin-left:8px;background:#FF69B4;color:#fff;border:none;padding:6px 10px;border-radius:6px;cursor:pointer">Uppdatera</button>';
        document.body.appendChild(b);
        document.getElementById("pwa-update-btn")!.onclick = () => reg.waiting?.postMessage("SKIP_WAITING");
      };
      
      if (reg.waiting) showUpdateToast(reg);
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => {
          if (sw.state === "installed" && navigator.serviceWorker.controller) {
            showUpdateToast(reg);
          }
        });
      });
      
      navigator.serviceWorker.addEventListener("controllerchange", () => location.reload());
    } catch (e) { 
      console.error("SW register fail", e); 
    }
  });
}

// Dölj installknapp om redan installerad
(function(){
  const standalone = window.matchMedia?.("(display-mode: standalone)")?.matches || (window.navigator as any).standalone === true;
  if (standalone) {
    const installBtn = document.getElementById("installBtn");
    if (installBtn?.style) {
      installBtn.style.display = "none";
    }
  }
})();
