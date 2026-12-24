import '@fontsource-variable/nunito/wght.css';
import './style.css';
import { startApp } from './ui/app';

/** Ferme l'écran de chargement (fondu). */
function hideSplash() {
  const el = document.getElementById('splash');
  if (!el) return;
  el.classList.add('out');
  setTimeout(() => el.remove(), 450);
}

/**
 * Après une mise à jour, un navigateur ou une icône d'écran d'accueil peut garder l'ancienne page en cache.
 * On compare l'identifiant de build avec version.json (jamais mis en cache) et on recharge si besoin.
 */
async function ensureLatest(): Promise<boolean> {
  try {
    if (!/^https?:/.test(location.protocol)) return false;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store', signal: ctl.signal });
    clearTimeout(timer);
    const { id } = (await r.json()) as { id: string };
    if (id && id !== __BUILD_ID__ && sessionStorage.getItem('hh-reload') !== id) {
      sessionStorage.setItem('hh-reload', id);
      location.replace(`${location.pathname}?v=${id}${location.hash}`);
      return true;
    }
  } catch { /* hors ligne : on lance la version en cache */ }
  return false;
}

async function boot() {
  if (location.hash === '#gallery') {
    const [g, art] = await Promise.all([import('./ui/gallery'), import('./render/art')]);
    await art.loadAssets(art.ASSET_KEYS);
    g.showGallery(document.getElementById('app')!);
    return;
  }
  if (await ensureLatest()) return;
  await startApp();
}

boot().then(hideSplash).catch((e) => {
  console.error(e);
  hideSplash();
  document.body.insertAdjacentHTML('beforeend', `<pre style="padding:16px;color:#b00020">Startup error: ${String(e)}</pre>`);
});
