let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById("installBtn");
  if (!btn) return;
  const standalone = window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
  if (!standalone) btn.style.display = "inline-block";
});
document.getElementById("installBtn")?.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById("installBtn").style.display = "none";
});
if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
  const hint = document.createElement("div");
  hint.className = "ios-hint";
  hint.innerHTML = "På iPhone: tryck <b>Dela</b> → <b>Lägg till på hemskärmen</b> för att installera Mira.";
  document.body.appendChild(hint);
  setTimeout(()=>hint.remove(), 8000);
}