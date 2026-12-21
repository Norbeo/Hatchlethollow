import { TOTAL_STAGES, STAGES_PER_ZONE } from '../../core/balance';
import {
  activateBoost, autoTeam, berryUnit, boostActive, collectIdle, completeBattle, idlePreview, teamCreatures,
} from '../../core/actions';
import { isBossStage } from '../../core/battle';
import { powerOf } from '../../core/creatures';
import { ZONE_DEFS } from '../../core/data';
import { t } from '../../i18n';
import { sfx } from '../../services/audio';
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

  const idx = () => Math.min(s.farm, TOTAL_STAGES - 1);

  function startNext() {
    if (!s.creatures.length) return;
    if (teamCreatures(s).length === 0) autoTeam(s);
    view.start(teamCreatures(s), idx(), Math.floor(Math.random() * 1e9));
    started = true;
  }

  view.onSfx = (n) => { if (n === 'win') ctx.sfx('win'); else if (n === 'lose') ctx.sfx('lose'); else if (n === 'hit' && Math.random() < 0.25) ctx.sfx('tap'); };
  view.onEnd = (win) => {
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

  function renderInner() {
    if (!root) return;
    clear(root);
    const lab = stageLabel();
    const maxStage = Math.min(s.cleared, TOTAL_STAGES - 1);

    root.append(h('div', { class: 'home-head' },
      h('button', { class: 'nav', disabled: s.farm <= 0, onclick: () => changeStage(-1) }, '◀'),
      h('div', { class: 'stage-title' }, h('b', null, lab.text), lab.boss ? h('span', { class: 'tag boss' }, 'BOSS') : null,
        h('small', null, `${t('Power')} ${fmt(teamCreatures(s).reduce((a, c) => a + powerOf(c), 0))}`)),
      h('button', { class: 'nav', disabled: s.farm >= maxStage, onclick: () => changeStage(1) }, '▶')));

    const wrap = h('div', { class: 'canvas-wrap' }, view.canvas);
    flashEl = h('div', { class: 'flash' });
    wrap.append(flashEl);
    if (!s.creatures.length) {
      wrap.append(h('div', { class: 'overlay' }, h('p', null, t('Hatch your first Hatchlet to start fighting!')), button(t('Go to Hatchery'), () => ctx.goto('hatch'), 'primary')));
    }
    root.append(wrap);

    root.append(h('div', { class: 'ctl' },
      h('button', { class: `pill${s.autoAdvance ? ' on' : ''}`, onclick: () => { s.autoAdvance = !s.autoAdvance; ctx.save(); renderInner(); } }, `${t('Auto-advance')}: ${s.autoAdvance ? 'ON' : 'OFF'}`),
      h('button', { class: 'pill', onclick: () => { view.speed = view.speed === 1 ? 2 : 1; renderInner(); } }, `${t('Speed')} ×${view.speed}`),
      h('button', { class: 'pill', onclick: () => { autoTeam(s); ctx.save(); startNext(); renderInner(); } }, t('Auto team'))));

    if (lostHint) root.append(h('div', { class: 'hint warn' }, t('Your team was defeated. Feed, fuse or change your team!'), button(t('Team'), () => ctx.goto('team'), 'small')));

    boostEl = h('div', { class: 'boost' });
    root.append(boostEl);

    const strip = h('div', { class: 'team-strip' });
    for (let i = 0; i < 4; i++) {
      const c = s.creatures.find((x) => x.id === s.team[i]);
      strip.append(c ? creatureCard(c, { small: true, onclick: () => ctx.goto('team') })
        : h('button', { class: 'ccard small empty', onclick: () => ctx.goto('team') }, h('span', null, '+')));
    }
    root.append(strip);

    idleEl = h('div', { class: 'card idle' });
    root.append(idleEl);
    updateDynamic();
  }

  function updateDynamic() {
    const now = ctx.now();
    if (boostEl) {
      clear(boostEl);
      if (boostActive(s, now)) boostEl.append(h('div', { class: 'boost-on' }, ic('bolt'), `${t('Boost active')} ×2 · ${fmtTime((s.boostUntil - now) / 1000)}`));
      boostEl.append(button([ic('play'), t('Watch an ad: 2× Berries + faster hatching, 10 min')], async () => {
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
      void berryUnit;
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
      view.paused = false;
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
void sfx;
