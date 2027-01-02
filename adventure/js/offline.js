// WITHOUT INTERNET, and as an app on the home screen. ../../sw.js keeps the files. A new version is loaded quietly in the background, and comes when one says so, or with the next start
import { store } from './save.js';
const here = globalThis.navigator?.serviceWorker, heard = new Set(); let reg = null, asked = null, wanted = false;
export const app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const offline = { can: !!here, ready: () => !!reg?.active, fresh: () => !!(reg?.waiting && here.controller), install: () => asked && (async () => { const a = asked; asked = null; a.prompt(); await a.userChoice.catch(() => {}); tell(); }), on: f => { heard.add(f); return () => heard.delete(f); },
  // the new version: the journey is written down, the page comes back with it
  update() { if (!offline.fresh()) return; wanted = true; store(); reg.waiting.postMessage('now'); } };
offline.install.able = () => !!asked;
const tell = () => heard.forEach(f => f());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; tell(); });
// called when the world stands, so that it does not slow down the first start
export async function keepIt() {
  if (!here || reg || location.protocol === 'file:') return; here.addEventListener('controllerchange', () => { if (wanted) { wanted = false; location.reload(); } });
  try { reg = await here.register(new URL('../../sw.js', import.meta.url), { scope: new URL('../../', import.meta.url).pathname, updateViaCache: 'none' }); } catch { return; }
  const watch = w => w?.addEventListener('statechange', tell); watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing)); tell(); here.ready.then(r => { r.active?.postMessage('letters'); tell(); });
  let last = Date.now(); const look = () => { if (document.hidden || Date.now() - last < 6e5) return; last = Date.now(); reg.update().catch(() => {}); }; document.addEventListener('visibilitychange', look); setInterval(look, 6e4);
  if (app) navigator.storage?.persist?.().catch(() => {});
}
