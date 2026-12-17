import { CONFIG } from '../config';
import { setLang, t } from '../i18n';
import { resetGame } from '../services/storage';
import { setSoundEnabled } from '../services/audio';
import { setHaptics } from '../services/haptics';
import type { Ctx } from './ctx';
import { h } from './dom';
import { button } from './widgets';
import { oddsModal } from './screens/hatch';

export function settingsModal(ctx: Ctx) {
  const { s } = ctx;
  ctx.modal((close) => {
    const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) =>
      h('label', { class: 'row-between set-row' }, h('span', null, label),
        h('input', { type: 'checkbox', checked: get(), onchange: (e: Event) => { set((e.target as HTMLInputElement).checked); ctx.save(); } }));
    const sel = h('select', { onchange: (e: Event) => { s.settings.lang = (e.target as HTMLSelectElement).value as 'auto' | 'en' | 'fr'; setLang(s.settings.lang); ctx.save(); close(); ctx.refresh(); } },
      ...(['auto', 'en', 'fr'] as const).map((l) => h('option', { value: l, selected: s.settings.lang === l }, l === 'auto' ? t('Automatic') : l === 'en' ? 'English' : 'Français')));
    return h('div', { class: 'dlg' },
      h('h2', null, t('Settings')),
      toggle(t('Sound'), () => s.settings.sound, (v) => { s.settings.sound = v; setSoundEnabled(v); }),
      toggle(t('Haptics'), () => s.settings.haptics, (v) => { s.settings.haptics = v; setHaptics(v); }),
      h('label', { class: 'row-between set-row' }, h('span', null, t('Language')), sel),
      button(t('Egg odds & pity'), () => oddsModal(ctx), 'ghost small'),
      ctx.ads.privacyOptionsRequired() ? button(t('Privacy options'), () => void ctx.ads.showPrivacyOptions(), 'ghost small') : null,
      button(t('Restore purchases'), async () => { const v = await ctx.iap.restore(); if (v) { s.vip = true; ctx.save(); ctx.refresh(); } ctx.toast(v ? t('Purchase complete!') : t('Saved')); }, 'ghost small'),
      h('a', { class: 'link', href: CONFIG.privacyUrl, target: '_blank', rel: 'noopener' }, 'Privacy policy'),
      ctx.ads.simulated ? h('p', { class: 'muted small' }, t('Preview build: ads and purchases are simulated.')) : null,
      button(t('Reset save'), () => { if (window.confirm(t('Reset all progress? This cannot be undone.'))) { resetGame(); location.reload(); } }, 'danger small'),
      h('p', { class: 'muted small' }, `${CONFIG.appName} v${CONFIG.version}`),
      button(t('Close'), close, 'primary'));
  });
}
