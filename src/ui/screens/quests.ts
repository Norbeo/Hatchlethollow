import {
  achTier, activeEvent, berryUnit, chestReady, claimAch, claimChest, claimEvent, claimLogin, claimMission, loginReady,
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

      // connexion 7 jours
      r.append(h('h3', { class: 'h3i' }, ic('calendar'), t('Daily login')));
      const cal = h('div', { class: 'cal' });
      const cur = (s.login.streak - 1) % 7;
      LOGIN_REWARDS.forEach((rw, i) => {
        const done = i < cur || (i === cur && !loginReady(s));
        cal.append(h('div', { class: `day${i === cur ? ' today' : ''}${done ? ' done' : ''}` }, h('small', null, `${t('Day')} ${i + 1}`), rewardLine(rw, unit), done ? h('span', { class: 'check' }, '✓') : null));
      });
      r.append(cal, button(loginReady(s) ? t('Claim') : t('Claimed'), () => { if (claimLogin(s).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary', !loginReady(s)));

      // événement
      const ev = activeEvent(now);
      const prog = s.events[ev.instance] ?? { progress: 0, claimed: false };
      r.append(h('h3', null, t('Event')), h('div', { class: `card event ev-${ev.def.id}` },
        h('div', { class: 'ev-banner' }, ic(({ berry: 'berry', frenzy: 'egg', fever: 'star' } as Record<string, IconName>)[ev.def.id] ?? 'star'), h('span', { class: 'ev-title' }, t(ev.def.name)), ic(({ berry: 'berry', frenzy: 'egg', fever: 'star' } as Record<string, IconName>)[ev.def.id] ?? 'star')),
        h('div', { class: 'row-between' }, h('b', null, ''), h('small', null, `${ev.daysLeft} ${ev.daysLeft > 1 ? t('days left') : t('day left')}`)),
        h('small', null, t(ev.def.desc)),
        progressBar(prog.progress / ev.def.goal), h('div', { class: 'row-between' }, h('small', null, `${prog.progress}/${ev.def.goal}`), rewardLine(ev.def.reward, unit)),
        button(prog.claimed ? t('Claimed') : t('Claim'), () => { if (claimEvent(s, ctx.now()).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small', prog.claimed || prog.progress < ev.def.goal)));

      // missions
      r.append(h('h3', null, t('Daily missions')));
      for (const m of s.daily.missions) {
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
      for (const a of ACHIEVEMENTS) {
        const tier = achTier(s, a.id);
        const done = !tier.next;
        r.append(h('div', { class: 'card ach' },
          h('div', { class: 'grow' }, h('b', null, `${t(a.name)} ${'★'.repeat(tier.claimed)}${'☆'.repeat(a.tiers.length - tier.claimed)}`),
            progressBar(done ? 1 : tier.value / tier.next!.target), h('small', null, done ? '✓' : `${fmt(Math.min(tier.value, tier.next!.target))}/${fmt(tier.next!.target)}`)),
          done ? null : h('div', { class: 'col' }, chip('gem', tier.next!.gems), button(t('Claim'), () => { if (claimAch(s, a.id).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small', !tier.ready))));
      }
    },
  };
}
