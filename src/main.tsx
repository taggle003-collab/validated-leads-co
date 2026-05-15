import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Auto-recover from stale lazy-loaded chunks after a new deploy.
// When the user navigates to a route whose JS chunk no longer exists
// (e.g. returning from an external checkout to a freshly deployed app),
// the dynamic import throws and the page renders blank. Reload once.
const RELOAD_KEY = "__chunk_reload_at";
const handleChunkError = (msg: string) => {
  if (!/Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(msg)) return;
  const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
  if (Date.now() - last < 10_000) return; // avoid reload loops
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  window.location.reload();
};
window.addEventListener("error", (e) => handleChunkError(String(e.message || "")));
window.addEventListener("unhandledrejection", (e) => handleChunkError(String((e.reason && (e.reason.message || e.reason)) || "")));

createRoot(document.getElementById("root")!).render(<App />);
