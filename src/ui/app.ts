import { activeEvent, achTier, track, chestReady, claimVipDaily, effectiveSlots, ensureDay, loginReady, remainingSec, setVip } from '../core/actions';
import { ACHIEVEMENTS, MISSION_POOL } from '../core/data';
import { fusablePairs } from '../core/creatures';
import { makeRng, randomRng } from '../core/rng';
import type { GameState } from '../core/types';
import { setLang, t } from '../i18n';
import { artUrl } from '../render/artUrl';
import { ASSET_KEYS, EVO_KEYS, loadAssets } from '../render/art';
import { BattleView } from '../render/battleView';
import { ads } from '../services/ads';
import { sfx, setSoundEnabled, setMusicEnabled, startMusic } from '../services/audio';
import { scheduleHatchNotifications, cancelHatchNotifications } from '../services/notify';
import { buzz, setHaptics } from '../services/haptics';
import { reveal } from './reveal';
import { startGuide } from './guide';
import { showWelcomeBack } from './welcomeBack';
import { iap } from '../services/iap';
import { loadGame, saveGame } from '../services/storage';
import type { Ctx, Screen, Tab } from './ctx';
import { clear, fmt, h } from './dom';
import { icon } from './icons';
import { eggImage } from '../render/art';
import { homeScreen } from './screens/home';
import { hatchScreen } from './screens/hatch';
import { questsScreen } from './screens/quests';
import { shopScreen } from './screens/shop';
import { teamScreen } from './screens/team';
import { settingsModal } from './settings';
import { img } from './widgets';
import { applyTheme, avatarOf, profileModal } from './profile';
import { creatureImage } from '../render/art';
import { refugeDot } from './screens/refuge';

export async function startApp() {
  const app = document.getElementById('app')!;
  const debug = new URLSearchParams(location.search).has('debug');
  let timeOffset = 0;
  const now = () => Date.now() + timeOffset;

  const base = loadAssets(ASSET_KEYS);
  void base.then(() => loadAssets(EVO_KEYS));
  await Promise.race([base, new Promise((r) => setTimeout(r, 2500))]);

  window.addEventListener('art-ready', () => { try { ctx.refreshSoon(); } catch { /* écran pas encore prêt */ } });
  const s: GameState = loadGame(now());
  setLang(s.settings.lang);
  setSoundEnabled(s.settings.sound);
  setMusicEnabled(s.settings.music);
  setHaptics(s.settings.haptics);
  ensureDay(s, now());
  applyTheme(s);

  const view = new BattleView();
  void Promise.all([ads.init(), iap.init()]).then(async () => {
    if (!iap.simulated) { const v = await iap.isVip(); if (v !== s.vip) { setVip(s, v, now()); saveGame(s); ctx.refresh(); } }
  });

  /* ---------- coque ---------- */
  const topbar = h('header', { class: 'topbar' });
  const main = h('main', { class: 'main' });
  const tabbar = h('nav', { class: 'tabbar' });
  const toasts = h('div', { class: 'toasts' });
  const modals = h('div', { class: 'modals' });
  app.append(topbar, main, tabbar, toasts, modals);

  // Un redessin automatique (fin de combat, chrono) attend que le doigt soit levé.
  let pressed = false, pending = false;
  const release = () => setTimeout(() => { pressed = false; if (pending) { pending = false; ctx.refresh(); } }, 80);
  app.addEventListener('pointerdown', () => { pressed = true; }, true);
  for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, release, true);

  let tab: Tab = 'home';
  const screens: Record<Tab, Screen> = {} as Record<Tab, Screen>;

  const ctx: Ctx = {
    s, view, ads, iap, rng: randomRng,
    now, save: () => saveGame(s),
    tab: () => tab,
    sfx, buzz,
    toast(msg) {
      const el = h('div', { class: 'toast' }, msg);
      while (toasts.childElementCount > 1) toasts.firstElementChild!.remove(); // deux messages au plus
      toasts.append(el);
      setTimeout(() => el.remove(), 2300);
    },
    modal(build, opts) {
      const back = h('div', { class: 'modal-back' });
      const box = h('div', { class: 'modal' });
      const close = () => { back.remove(); };
      box.append(build(close));
      back.append(box);
      if (opts?.dismissable !== false) back.addEventListener('click', (e) => { if (e.target === back) close(); });
      modals.append(back);
      return { close };
    },
    goto(t2) { switchTab(t2); },
    refresh() { renderTop(); renderTabs(); renderScreen(); },
    refreshSoon() { if (pressed) pending = true; else ctx.refresh(); },
    async watchAd() {
      const ok = await ads.showRewarded();
      if (!ok) ctx.toast(t('Ad not available right now'));
      else track(s, 'ads', 1, now());
      return ok;
    },
  };
  void makeRng;

  screens.home = homeScreen(ctx);
  screens.team = teamScreen(ctx);
  screens.hatch = hatchScreen(ctx);
  screens.shop = shopScreen(ctx);
  screens.quests = questsScreen(ctx);

  /** Barre du haut : construite une fois, puis seuls les nombres bougent (ils défilent jusqu'à leur valeur). */
  let topSig = '', topBerry: HTMLElement | null = null, topGem: HTMLElement | null = null;
  const shown = { berries: s.berries, gems: s.gems };
  const write = (el: HTMLElement | null, v: number) => { const x = fmt(v); if (el && el.textContent !== x) el.textContent = x; };
  function renderTop() {
    const a = avatarOf(s), src = a ? creatureImage(a, 0, 1) : icon('egg'), sig = `${src.length}:${src.slice(-60)}|${s.vip}|${s.settings.lang}`;
    if (sig !== topSig) {
      topSig = sig;
      const res = (name: 'berry' | 'gem') => { const b = h('b'); const c = h('span', { class: 'chip res' }, h('img', { src: icon(name), class: 'ic', alt: '' }), b); return [c, b] as const; };
      const [bc, bb] = res('berry'), [gc, gb] = res('gem');
      topBerry = bb; topGem = gb;
      topbar.replaceChildren(
        h('button', { class: `avatar${s.vip ? ' vip' : ''}`, 'aria-label': t('Profile'), onclick: () => profileModal(ctx) }, img(src)),
        h('button', { class: 'gear', 'aria-label': 'Settings', onclick: () => settingsModal(ctx) }, h('img', { src: icon('gear'), alt: '' })), bc, gc);
    }
    write(topBerry, shown.berries); write(topGem, shown.gems);
  }
  function rollNumbers(dt: number) {
    for (const [k, el] of [['berries', topBerry], ['gems', topGem]] as const) {
      const d = s[k] - shown[k];
      if (!d || !el) continue;
      if (d > 0 && !el.parentElement!.classList.contains('up')) { const c = el.parentElement!; c.classList.add('up'); setTimeout(() => c.classList.remove('up'), 450); }
      shown[k] = d < 0 || Math.abs(d) < 1.5 ? s[k] : shown[k] + d * Math.min(1, dt * 9);
      write(el, shown[k]);
    }
  }

  function badges(): Record<Tab, boolean> {
    const n = now();
    const hatchReady = Array.from({ length: effectiveSlots(s) }).some((_, i) => s.incubators[i] && remainingSec(s, i, n) <= 0)
      || (Array.from({ length: effectiveSlots(s) }).some((_, i) => !s.incubators[i]) && Object.values(s.eggs).some((n) => n > 0));
    const q = loginReady(s)
      || s.daily.missions.some((m) => { const d = MISSION_POOL.find((x) => x.id === m.id)!; return !m.claimed && m.progress >= d.target; })
      || chestReady(s) || ACHIEVEMENTS.some((a) => achTier(s, a.id).ready)
      || (() => { const ev = activeEvent(n); const p = s.events[ev.instance]; return !!p && !p.claimed && p.progress >= ev.def.goal; })();
    return { home: refugeDot(ctx), hatch: hatchReady, team: fusablePairs(s.creatures).size > 0, shop: s.vip && !s.daily.vipClaimed, quests: q };
  }

  let tabSig = '';
  function renderTabs() {
    const b = badges(), sig = `${tab}|${Object.values(b).map(Number).join('')}|${t('Battle')}`;
    if (sig === tabSig) return; // rien de neuf : on ne touche pas aux boutons
    tabSig = sig;
    clear(tabbar);
    const defs: [Tab, string, string][] = [['home', 'Battle', icon('sword')], ['team', 'Team', icon('paw')], ['hatch', 'Hatch', icon('egg')], ['shop', 'Shop', icon('bag')], ['quests', 'Quests', icon('scroll')]];
    for (const [id, label, src] of defs) {
      tabbar.append(h('button', { class: `tab${tab === id ? ' on' : ''}`, 'data-tab': id, onclick: () => switchTab(id) },
        h('img', { src, alt: '' }), h('span', null, t(label)), b[id] ? h('i', { class: 'dot' }) : null));
    }
  }

  function renderScreen() {
    const y = main.scrollTop;
    clear(main);
    screens[tab].render(main);
    main.scrollTop = y;
  }

  function switchTab(next: Tab) {
    if (next === tab && main.childElementCount) return;
    screens[tab].leave?.();
    tab = next;
    sfx('tap');
    main.scrollTop = 0;
    renderTabs();
    renderScreen();
    main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
  }

  /* ---------- démarrage ---------- */
  const showWelcome = () => ctx.modal((close) => h('div', { class: 'dlg center' },
    h('img', { class: 'welcome-logo', src: artUrl('logo.webp'), alt: 'Hatchlet Hollow', onerror: (e: Event) => (e.target as HTMLElement).remove() }),
    h('h2', null, t('Welcome, Warden!')),
    h('img', { class: 'welcome-egg', src: eggImage('shiny'), alt: '' }),
    h('p', null, t('Hatch eggs, feed your Hatchlets, fuse two with the same stars to discover new monsters, and send your team of 4 to defend the Hollow. Battles are automatic!')),
    h('button', { class: 'btn primary', onclick: () => { close(); switchTab('hatch'); startGuide(ctx); } }, t("Let's go!"))), { dismissable: false });
  // Choix de la langue au tout premier lancement (modifiable ensuite dans les réglages).
  const askLanguage = (then: () => void) => ctx.modal((close) => {
    const pick = (l: 'en' | 'fr') => () => { s.settings.lang = l; setLang(l); s.tutorial |= 4; saveGame(s); close(); ctx.refresh(); then(); };
    return h('div', { class: 'dlg center' },
      h('img', { class: 'welcome-logo', src: artUrl('logo.webp'), alt: 'Hatchlet Hollow', onerror: (e: Event) => (e.target as HTMLElement).remove() }),
      h('h2', null, 'Language · Langue'),
      h('p', null, 'Choose your language / Choisis ta langue'),
      h('button', { class: 'btn primary', onclick: pick('en') }, 'English'),
      h('button', { class: 'btn primary', style: 'margin-top:8px', onclick: pick('fr') }, 'Français'));
  }, { dismissable: false });
  const firstRun = !(s.tutorial & 1);
  if (firstRun) {
    s.tutorial |= 1;
    // deux œufs prêts presque immédiatement pour que la première éclosion arrive tout de suite
    for (let i = 0; i < 2 && s.eggs.plain > 0; i++) { s.eggs.plain--; s.incubators[i] = { egg: 'plain', startedAt: now(), readyAt: now() + 4000 }; }
    saveGame(s);
  }
  if (!(s.tutorial & 4)) askLanguage(() => { if (firstRun) showWelcome(); else startGuide(ctx); });
  else if (firstRun) showWelcome();
  else { startGuide(ctx); showWelcomeBack(ctx, s.lastSeen); }
  if (s.vip && !s.daily.vipClaimed) { /* réclamation manuelle dans la boutique */ void claimVipDaily; }

  renderTop(); renderTabs(); renderScreen();

  /* ---------- boucle ---------- */
  let last = performance.now(), acc = 0;
  const loop = (tt: number) => {
    const dt = Math.min(0.1, (tt - last) / 1000); last = tt;
    screens[tab].frame?.(dt);
    rollNumbers(dt);
    acc += dt;
    if (acc >= 1) { acc = 0; s.lastSeen = now(); if (ensureDay(s, now())) { ctx.refreshSoon(); } screens[tab].tick?.(); renderTop(); renderTabs(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  setInterval(() => saveGame(s), 10000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { s.lastSeen = now(); saveGame(s); void scheduleHatchNotifications(s, now()); }
    else { void cancelHatchNotifications(); ensureDay(s, now()); ctx.refresh(); showWelcomeBack(ctx, s.lastSeen); s.lastSeen = now(); }
  });
  const unlockMusic = () => { startMusic(); window.removeEventListener('pointerdown', unlockMusic); };
  window.addEventListener('pointerdown', unlockMusic);
  window.addEventListener('pagehide', () => saveGame(s));

  if (debug) (window as unknown as { __hh: unknown }).__hh = { s, ctx, reveal, advance: (ms: number) => { timeOffset += ms; ctx.refresh(); }, switchTab };
}
