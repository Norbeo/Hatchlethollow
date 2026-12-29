/** Profil du gardien : nom, avatar, titre, thème de couleurs. Tout se débloque en jouant. */
import { achValue, dexCount, discovered } from '../core/actions';
import { SPECIES, SPECIES_BY_ID } from '../core/data';
import { THEMES, themeOf, TITLES, titleOf, unlocked } from '../core/profile';
import type { GameState, SpeciesId } from '../core/types';
import { t } from '../i18n';
import { creatureImage } from '../render/art';
import type { Ctx } from './ctx';
import { fmt, h } from './dom';
import { settingsModal } from './settings';
import { button, ic, img } from './widgets';

export function applyTheme(s: GameState) {
  for (const [k, v] of Object.entries(themeOf(s).vars)) document.documentElement.style.setProperty(k, v);
}
export function avatarOf(s: GameState): SpeciesId | null {
  return s.profile.avatar && discovered(s, s.profile.avatar) ? s.profile.avatar : (s.creatures.find((c) => c.id === s.team.find((x) => x != null)) ?? s.creatures[0])?.species ?? null;
}
const NEED: Record<string, string> = { fed: 'Feed your Hatchlets {n} times', hatched: 'Hatch {n} eggs', pets: 'Pet your Hatchlets {n} times', merged: 'Fuse {n} pairs', expeditions: 'Finish {n} expeditions', dex: 'Discover {n} species', bossKills: 'Beat {n} bosses', legendFound: 'Find a Legendary Hatchlet', tower: 'Reach Tower floor {n}', zones: 'Clear {n} zones' };

/** Condition de déblocage, avec la progression. */
export const needText = (s: GameState, x: { need?: { stat: Parameters<typeof achValue>[1]; target: number } }) => `${t(NEED[x.need!.stat], { n: x.need!.target })} (${fmt(achValue(s, x.need!.stat))}/${x.need!.target})`;

/** Fenêtre de saisie d'un nom court (gardien ou créature). */
export function nameModal(ctx: Ctx, title: string, value: string, done: (v: string) => void) {
  ctx.modal((close) => {
    const input = h('input', { class: 'name-input', type: 'text', maxlength: 12, value, 'aria-label': title, placeholder: t('12 letters max') });
    const ok = () => { done(input.value.replace(/\s+/g, ' ').trim().slice(0, 12)); close(); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); });
    setTimeout(() => input.focus(), 50);
    return h('div', { class: 'dlg center no-guide' }, h('h3', null, title), input, h('div', { class: 'btn-row' }, button(t('Cancel'), close, 'ghost'), button(t('OK'), ok, 'primary')));
  });
}

export function profileModal(ctx: Ctx) {
  const { s } = ctx;
  ctx.modal((close) => {
    const box = h('div', { class: 'dlg profile' });
    const save = () => { ctx.save(); ctx.refresh(); paint(); };
    const locked = (x: Parameters<typeof needText>[1]) => needText(s, x);
    function pickAvatar() {
      ctx.modal((closeA) => h('div', { class: 'dlg' }, h('h3', null, t('Choose your avatar')),
        h('div', { class: 'avatars' }, ...SPECIES.filter((sp) => discovered(s, sp.id)).map((sp) => h('button', { class: avatarOf(s) === sp.id ? 'on' : '', 'aria-label': sp.name, onclick: () => { s.profile.avatar = sp.id; ctx.sfx('tap'); closeA(); save(); } }, img(creatureImage(sp.id, 0, 1))))),
        button(t('Close'), closeA, 'ghost')));
    }
    function paint() {
      const a = avatarOf(s), stat = (v: string | number, l: string) => h('div', null, h('b', null, typeof v === 'number' ? fmt(v) : v), h('small', null, t(l)));
      box.replaceChildren(
        h('div', { class: 'prof-top' },
          h('button', { class: 'avatar xl', 'aria-label': t('Choose your avatar'), disabled: !a, onclick: pickAvatar }, a ? img(creatureImage(a, 0, 1)) : ic('egg')),
          h('div', { class: 'grow' }, h('h2', null, s.profile.name || t('Warden')), h('span', { class: 'tag title' }, t(titleOf(s).name)),
            button(t('Change name'), () => nameModal(ctx, t('Your name'), s.profile.name, (v) => { s.profile.name = v; save(); }), 'small ghost'))),
        h('div', { class: 'stats' }, stat(`${dexCount(s)}/${SPECIES.length}`, 'Book'), stat(s.stats.wins, 'Wins'), stat(s.tower.best, 'Tower'), stat(s.login.streak, 'Days in a row')),
        h('h3', null, t('Theme')),
        h('div', { class: 'themes' }, ...THEMES.map((x) => { const on = unlocked(s, x); return h('button', { class: `${themeOf(s).id === x.id ? 'on' : ''}${on ? '' : ' closed'}`, style: `background:${x.vars['--bg']};--dot:${x.vars['--pri']}`, onclick: () => {
          if (!on) { ctx.sfx('error'); ctx.toast(locked(x)); return; }
          s.profile.theme = x.id; applyTheme(s); ctx.sfx('tap'); save();
        } }, h('i'), t(x.name), on ? null : ic('lock')); })),
        h('h3', null, t('Title')),
        h('div', { class: 'titles' }, ...TITLES.map((x) => { const on = unlocked(s, x); return h('button', { class: `${titleOf(s).id === x.id ? 'on' : ''}${on ? '' : ' closed'}`, onclick: () => {
          if (!on) { ctx.sfx('error'); ctx.toast(locked(x)); return; }
          s.profile.title = x.id; ctx.sfx('tap'); save();
        } }, h('b', null, t(x.name)), on ? null : h('small', null, locked(x))); })),
        h('div', { class: 'btn-row' }, button([ic('gear'), t('Settings')], () => { close(); settingsModal(ctx); }, 'ghost'), button(t('Close'), close, 'primary')));
    }
    paint();
    return box;
  });
}
void SPECIES_BY_ID;
