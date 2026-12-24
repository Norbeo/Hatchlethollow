import {
  achTier, activeEvent, berryUnit, chestReady, claimable, claimAll, claimAch, claimChest, claimEvent, claimLogin, claimMission, loginReady,
} from '../../core/actions';
import { ACHIEVEMENTS, DAILY_CHEST, LOGIN_REWARDS, MISSION_POOL } from '../../core/data';
import { t } from '../../i18n';
import type { Ctx, Screen } from '../ctx';
import { clear, fmt, h } from '../dom';
import { button, chip, ic, progressBar, rewardLine } from '../widgets';
import type { IconName } from '../icons';

export function questsScreen(ctx: Ctx): Screen {
  const { s } = ctx;
  return {
    render(r) {
      clear(r);
      const unit = berryUnit(s);
      const now = ctx.now();

      const n = claimable(s, now);
      if (n > 1) r.append(button(`${t('Claim all')} (${n})`, () => {
        const got = claimAll(s, ctx.now());
        ctx.sfx('win'); ctx.buzz(); ctx.save(); ctx.refresh();
        ctx.modal((close) => h('div', { class: 'dlg center' }, h('h2', null, t('Rewards!')), rewardLine({ berries: got.reward.berries || undefined, gems: got.reward.gems || undefined, eggs: got.reward.eggs }), button(t('Thanks!'), close, 'primary')));
      }, 'accent wide'));

      // connexion 7 jours
      r.append(h('h3', { class: 'h3i' }, ic('calendar'), t('Daily login')));
      const cal = h('div', { class: 'cal' });
      const cur = (s.login.streak - 1) % 7;
      LOGIN_REWARDS.forEach((rw, i) => {
        const done = i < cur || (i === cur && !loginReady(s));
        cal.append(h('div', { class: `day${i === cur ? ' today' : ''}${done ? ' done' : ''}` }, h('small', null, `${t('Day')} ${i + 1}`), rewardLine(rw, unit), done ? h('span', { class: 'check' }, '✓') : null));
      });
      r.append(cal, button(loginReady(s) ? t('Claim') : t('Claimed'), () => { if (claimLogin(s).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary wide', !loginReady(s)));

      // événement
      const ev = activeEvent(now);
      const prog = s.events[ev.instance] ?? { progress: 0, claimed: false };
      r.append(h('h3', null, t('Event')), h('div', { class: `card event ev-${ev.def.id}` },
        h('div', { class: 'ev-banner' }, ic(({ berry: 'berry', frenzy: 'egg', fever: 'star' } as Record<string, IconName>)[ev.def.id] ?? 'star'), h('span', { class: 'ev-title' }, t(ev.def.name)), ic(({ berry: 'berry', frenzy: 'egg', fever: 'star' } as Record<string, IconName>)[ev.def.id] ?? 'star')),
        h('div', { class: 'row-between' }, h('b', null, t(ev.def.desc)), h('small', null, `${ev.daysLeft} ${ev.daysLeft > 1 ? t('days left') : t('day left')}`)),
        h('div', { class: 'mission' },
          h('div', { class: 'grow' }, progressBar(prog.progress / ev.def.goal), h('div', { class: 'row-between' }, h('small', null, `${prog.progress}/${ev.def.goal}`), rewardLine(ev.def.reward, unit))),
          button(prog.claimed ? '✓' : t('Claim'), () => { if (claimEvent(s, ctx.now()).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small', prog.claimed || prog.progress < ev.def.goal))));

      // missions
      r.append(h('h3', null, t('Daily missions')));
      // à réclamer d'abord, déjà réclamées en dernier
      const order = (m: { id: string; progress: number; claimed: boolean }) => (m.claimed ? 2 : m.progress >= MISSION_POOL.find((d) => d.id === m.id)!.target ? 0 : 1);
      for (const m of [...s.daily.missions].sort((a, b) => order(a) - order(b))) {
        const def = MISSION_POOL.find((d) => d.id === m.id)!;
        r.append(h('div', { class: 'card mission' },
          h('div', { class: 'grow' }, h('b', null, t(def.text, { n: def.target })), progressBar(m.progress / def.target), h('small', null, `${fmt(m.progress)}/${def.target}`)),
          h('div', { class: 'col' }, rewardLine(def.reward, unit),
            button(m.claimed ? '✓' : t('Claim'), () => { if (claimMission(s, m.id).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small', m.claimed || m.progress < def.target))));
      }
      r.append(h('div', { class: 'card chest' }, h('div', { class: 'grow' }, h('b', { class: 'h3i' }, ic('chest'), t('Daily chest')), h('small', null, t('Complete all missions to open the chest')), rewardLine(DAILY_CHEST, unit)),
        button(s.daily.chestClaimed ? '✓' : t('Claim'), () => { if (claimChest(s).ok) { ctx.sfx('hatch'); ctx.save(); ctx.refresh(); } }, 'accent small', !chestReady(s))));

      // succès
      r.append(h('h3', null, t('Achievements')));
      const rank = (id: string) => { const x = achTier(s, id); return x.ready ? 0 : x.next ? 1 : 2; };
      for (const a of [...ACHIEVEMENTS].sort((x, y) => rank(x.id) - rank(y.id))) {
        const tier = achTier(s, a.id);
        const done = !tier.next;
        r.append(h('div', { class: 'card ach' },
          h('div', { class: 'grow' }, h('b', null, t(a.name), ' ', h('span', { class: 'tiers' }, ...a.tiers.map((_, i) => h('i', { class: i < tier.claimed ? 'on' : '' }, '★')))),
            progressBar(done ? 1 : tier.value / tier.next!.target), h('small', null, done ? '✓' : `${fmt(Math.min(tier.value, tier.next!.target))}/${fmt(tier.next!.target)}`)),
          done ? null : h('div', { class: 'col' }, chip('gem', tier.next!.gems), button(t('Claim'), () => { if (claimAch(s, a.id).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small', !tier.ready))));
      }
    },
  };
}
