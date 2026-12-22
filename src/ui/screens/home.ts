import { B, TOTAL_STAGES, STAGES_PER_ZONE } from '../../core/balance';
import {
  activateBoost, autoTeam, claimTowerDaily, completeTower, towerDaily, towerMult, towerReward, towerUnlocked, boostActive, collectIdle, completeBattle, idlePreview, teamCreatures,
} from '../../core/actions';
import { bossOf, isBossStage, towerZone, zoneOf } from '../../core/battle';
import { powerOf } from '../../core/creatures';
import { beatenBy, BOSS_SKILLS, ENEMY_NAMES, ZONE_DEFS } from '../../core/data';
import { elementHelp, elName } from '../elements';
import { t } from '../../i18n';
import type { Ctx, Screen } from '../ctx';
import { clear, fmt, fmtTime, h } from '../dom';
import { button, chip, creatureCard, ic, img, rewardLine } from '../widgets';
import { creatureImage } from '../../render/art';

export function homeScreen(ctx: Ctx): Screen {
  const { s, view } = ctx;
  let root: HTMLElement | null = null;
  let flash: Node[] = [];
  let flashT = 0;
  let lostHint = false;
  let idleEl: HTMLElement | null = null;
  let boostEl: HTMLElement | null = null;
  let flashEl: HTMLElement | null = null;
  let started = false;
  let mode: 'adventure' | 'tower' = 'adventure';
  /** Tour : résultat affiché après une défaite, en attendant une nouvelle tentative. */
  let towerLost = false;

  const idx = () => Math.min(s.farm, TOTAL_STAGES - 1);

  function startNext() {
    if (!s.creatures.length) return;
    if (teamCreatures(s).length === 0) autoTeam(s);
    const tower = mode === 'tower';
    towerLost = false;
    view.speed = s.settings.speed;
    view.start(teamCreatures(s), tower ? s.tower.best : idx(), Math.floor(Math.random() * 1e9), { tower, mult: towerMult(s) });
    view.paused = false;
    started = true;
  }

  view.onSfx = (n) => { if (n === 'win') ctx.sfx('win'); else if (n === 'lose') ctx.sfx('lose'); else if (n === 'hit' && Math.random() < 0.25) ctx.sfx('tap'); };
  function endTower(win: boolean) {
    const r = completeTower(s, s.tower.best, win, ctx.now());
    if (win && r.reward) {
      flash = [chip('gem', `+${r.reward.gems ?? 0}`), chip('berry', `+${fmt(r.reward.berries ?? 0)}`)];
      if (r.reward.eggs) flash.push(h('span', { class: 'chip' }, ic('egg'), h('b', null, `+${Object.values(r.reward.eggs)[0]}`)));
      flashT = 2.2;
    }
    if (r.bonusUp) ctx.toast(`${t('Permanent bonus')} : +${Math.round((towerMult(s) - 1) * 100)}%`);
    ctx.save();
    if (win) startNext(); else { towerLost = true; view.paused = true; }
    ctx.refresh();
  }

  function setMode(m: typeof mode) {
    if (m === mode) return;
    if (m === 'tower' && !towerUnlocked(s)) { ctx.toast(t('Clear zone 2 to open the Tower')); ctx.sfx('error'); return; }
    mode = m; lostHint = false; flash = []; flashT = 0; ctx.sfx('tap');
    startNext(); ctx.refresh();
  }

  view.onEnd = (win) => {
    if (mode === 'tower') { endTower(win); return; }
    const stage = idx();
    const before = s.cleared;
    const sum = completeBattle(s, stage, win, ctx.now(), ctx.rng, boostActive(s, ctx.now()));
    lostHint = !win;
    if (win) {
      const bits: Node[] = [chip('berry', `+${fmt(sum.berries)}`)];
      if (sum.egg) bits.push(h('span', { class: 'chip' }, ic('egg'), h('b', null, '+1')));
      if (sum.gems) bits.push(chip('gem', `+${sum.gems}`));
      flash = bits; flashT = 2.2;
      if (sum.bossClear && s.cleared > before) zoneModal(Math.floor((s.cleared - 1) / STAGES_PER_ZONE), sum.gems);
    } else { flash = []; flashT = 0; }
    ctx.save();
    ctx.refresh();
    startNext();
  };

  function zoneModal(zone: number, gems: number) {
    const next = ZONE_DEFS[zone + 1];
    ctx.modal((close) => h('div', { class: 'dlg center' },
      h('h2', null, t('Zone cleared!')),
      h('p', null, t(ZONE_DEFS[zone].name)),
      rewardLine({ gems, eggs: { shiny: 1 } }),
      next ? h('p', { class: 'muted' }, `→ ${t(next.name)}`) : null,
      button(t('OK'), close, 'primary')));
  }

  function stageLabel() {
    const z = Math.floor(idx() / STAGES_PER_ZONE), st = (idx() % STAGES_PER_ZONE) + 1;
    return { z, text: `${t(ZONE_DEFS[z].name)} ${z + 1}-${st}`, boss: isBossStage(idx()) };
  }

  function changeStage(d: number) {
    const max = Math.min(s.cleared, TOTAL_STAGES - 1);
    const n = Math.max(0, Math.min(max, s.farm + d));
    if (n === s.farm) return;
    s.farm = n; ctx.sfx('tap'); ctx.save();
    startNext(); renderInner();
  }

  /** Ligne d'info : élément dominant des ennemis, élément conseillé, attaque du boss. */
  function foeInfo(i: number, tower: boolean) {
    const el = ZONE_DEFS[zoneOf(i, tower)].element, boss = bossOf(i, tower), good = beatenBy(el);
    const skill = boss ? BOSS_SKILLS[boss] : undefined;
    return h('button', { class: 'foe-info', onclick: () => elementHelp(ctx) },
      h('span', null, t('Enemies'), ' ', ic(el), ' · ', t('Best'), ' ', ic(good), h('b', null, elName(good))),
      boss && skill ? h('span', { class: 'skill' }, h('b', null, `${ENEMY_NAMES[boss]} : `), t(skill.desc)) : null);
  }

  function modeTabs() {
    const open = towerUnlocked(s);
    return h('div', { class: 'subtabs modes' },
      h('button', { class: mode === 'adventure' ? 'on' : '', onclick: () => setMode('adventure') }, ic('sword'), t('Adventure')),
      h('button', { class: `${mode === 'tower' ? 'on' : ''}${open ? '' : ' closed'}`, onclick: () => setMode('tower') }, ic(open ? 'crown' : 'lock'), t('Tower'), open && !s.daily.towerClaimed && towerDaily(s) > 0 ? h('i', { class: 'dot' }) : null));
  }

  function renderInner() {
    if (!root) return;
    clear(root);
    const tower = mode === 'tower';
    const lab = stageLabel();
    const maxStage = Math.min(s.cleared, TOTAL_STAGES - 1);
    const power = h('small', null, `${t('Power')} ${fmt(teamCreatures(s).reduce((a, c) => a + powerOf(c), 0) * towerMult(s))}`);
    root.append(modeTabs());

    if (tower) {
      const f = s.tower.best;
      root.append(h('div', { class: 'home-head' }, h('div', { class: 'stage-title' }, h('b', null, `${t('Floor')} ${f + 1}`), bossOf(f, true) ? h('span', { class: 'tag boss' }, 'BOSS') : null, power)));
      root.append(foeInfo(f, true));
      void towerZone;
    } else {
      root.append(h('div', { class: 'home-head' },
        h('button', { class: 'nav', disabled: s.farm <= 0, onclick: () => changeStage(-1) }, '◀'),
        h('div', { class: 'stage-title' }, h('b', null, lab.text), lab.boss ? h('span', { class: 'tag boss' }, 'BOSS') : null, power),
        h('button', { class: 'nav', disabled: s.farm >= maxStage, onclick: () => changeStage(1) }, '▶')));
      root.append(foeInfo(idx(), false));
    }

    const wrap = h('div', { class: 'canvas-wrap' }, view.canvas);
    flashEl = h('div', { class: 'flash' });
    wrap.append(flashEl);
    if (!s.creatures.length) {
      wrap.append(h('div', { class: 'overlay' }, h('p', null, t('Hatch your first Hatchlet to start fighting!')), button(t('Go to Hatchery'), () => ctx.goto('hatch'), 'primary')));
    } else if (tower && towerLost) {
      wrap.append(h('div', { class: 'overlay' }, h('p', null, h('b', null, `${t('Floor')} ${s.tower.best + 1}`), h('br'), t('Your team fell. Make it stronger, then try again!')),
        h('div', { class: 'btn-row' }, button(t('Try again'), () => { startNext(); renderInner(); }, 'primary small'), button(t('Adventure'), () => setMode('adventure'), 'small'))));
    }
    root.append(wrap);

    root.append(h('div', { class: 'ctl' },
      tower ? null : h('button', { class: `pill${s.autoAdvance ? ' on' : ''}`, onclick: () => { s.autoAdvance = !s.autoAdvance; ctx.save(); renderInner(); } }, `${t('Auto-advance')} ${s.autoAdvance ? '✓' : '✗'}`),
      h('button', { class: 'pill', onclick: () => { s.settings.speed = s.settings.speed === 1 ? 2 : 1; view.speed = s.settings.speed; ctx.save(); renderInner(); } }, `${t('Speed')} ×${s.settings.speed}`),
      h('button', { class: 'pill', onclick: () => { autoTeam(s, ZONE_DEFS[zoneOf(tower ? s.tower.best : idx(), tower)].element); ctx.save(); startNext(); renderInner(); } }, t('Auto team'))));

    if (lostHint && !tower) root.append(h('div', { class: 'hint warn' }, t('Your team was defeated. Feed, fuse or change your team!'), button(t('Team'), () => ctx.goto('team'), 'small')));

    boostEl = tower ? null : h('div', { class: 'boost' });
    if (boostEl) root.append(boostEl);

    const strip = h('div', { class: 'team-strip' });
    for (let i = 0; i < 4; i++) {
      const c = s.creatures.find((x) => x.id === s.team[i]);
      strip.append(c ? creatureCard(c, { small: true, onclick: () => ctx.goto('team') })
        : h('button', { class: 'ccard small empty', onclick: () => ctx.goto('team') }, h('span', null, '+')));
    }
    root.append(strip);

    idleEl = tower ? null : h('div', { class: 'card idle' });
    root.append(idleEl ?? towerCard());
    updateDynamic();
  }

  function towerCard() {
    const f = s.tower.best, toBoss = 9 - (f % 10), boss = f + toBoss, daily = towerDaily(s), pct = Math.round((towerMult(s) - 1) * 100);
    return h('div', { class: 'card tower' },
      h('div', { class: 'row-between' }, h('b', null, t('This floor')), rewardLine(towerReward(f))),
      toBoss ? h('div', { class: 'row-between' }, h('b', null, `${t('Boss, floor')} ${boss + 1}`), rewardLine({ gems: towerReward(boss).gems, eggs: towerReward(boss).eggs })) : null,
      h('div', { class: 'row-between' }, h('span', null, h('b', null, t('Permanent bonus')), h('small', { class: 'muted' }, t('+{n}% HP and ATK every 10 floors', { n: Math.round(B.towerBonusPer10 * 100) }))), h('b', { class: 'good' }, `+${pct}%`)),
      daily ? button([ic('gem'), `${t('Daily tribute')} · ${daily}`], () => { if (claimTowerDaily(s).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'accent small', !!s.daily.towerClaimed) : null);
  }

  function updateDynamic() {
    const now = ctx.now();
    if (boostEl) {
      clear(boostEl);
      if (boostActive(s, now)) boostEl.append(h('div', { class: 'boost-on' }, ic('bolt'), `${t('Boost active')} ×2 · ${fmtTime((s.boostUntil - now) / 1000)}`));
      boostEl.append(button([ic('play'), t('Ad: ×2 Berries, 10 min')], async () => {
        if (await ctx.watchAd()) { activateBoost(s, ctx.now()); ctx.save(); ctx.toast(t('Thanks!')); updateDynamic(); ctx.refresh(); }
      }, 'ad'));
    }
    if (idleEl) {
      const p = idlePreview(s, now);
      clear(idleEl);
      idleEl.append(
        h('div', { class: 'idle-row' },
          img(creatureImage('sproutle', 0, 1), 'idle-img'),
          h('div', null, h('b', null, t('Wandering loot')),
            h('small', null, p.berries > 0 ? `${fmtTime(p.minutes * 60)}${p.capped ? ' · ' + t('full!') : ''}` : t('Nothing yet'))),
          chip('berry', p.berries)),
        h('div', { class: 'btn-row' },
          button(t('Collect'), () => doCollect(false), 'primary small', p.berries <= 0),
          button([ic('play'), t('Collect ×2')], async () => { if (await ctx.watchAd()) doCollect(true); }, 'ad small', p.berries <= 0)));
    }
    if (flashEl) { flashEl.replaceChildren(...(flashT > 0 ? flash : [])); flashEl.classList.toggle('show', flashT > 0); }
  }

  function doCollect(double: boolean) {
    const n = collectIdle(s, ctx.now(), double);
    ctx.sfx('coin'); ctx.save(); ctx.refresh();
    ctx.toast(chip('berry', `+${fmt(n)}`));
  }

  return {
    render(r) {
      root = r;
      view.paused = towerLost;
      if (!started || !view.battle) startNext();
      renderInner();
    },
    frame(dt) {
      view.update(dt); view.draw();
      if (flashT > 0) { flashT -= dt; if (flashT <= 0 && flashEl) { flashEl.replaceChildren(); flashEl.classList.remove('show'); } else if (flashEl && flashEl.firstChild !== flash[0]) { flashEl.replaceChildren(...flash); flashEl.classList.add('show'); } }
    },
    tick() { updateDynamic(); },
    leave() { view.paused = true; },
  };
}
