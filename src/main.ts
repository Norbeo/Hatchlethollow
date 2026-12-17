import './style.css';
import { startApp } from './ui/app';

if (location.hash === '#gallery') {
  void Promise.all([import('./ui/gallery'), import('./render/art')]).then(async ([g, art]) => {
    await art.loadAssets(art.ASSET_KEYS);
    g.showGallery(document.getElementById('app')!);
  });
} else startApp().catch((e) => {
  console.error(e);
  document.body.insertAdjacentHTML('beforeend', `<pre style="padding:16px;color:#b00020">Startup error: ${String(e)}</pre>`);
});
