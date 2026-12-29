import { B } from '../core/balance';
import { achTier } from '../core/actions';
import { levelCap } from '../core/creatures';
import { RARITIES, SPECIES_BY_ID } from '../core/data';
import type { Creature, EggType, Reward } from '../core/types';
import { creatureImage, eggImage } from '../render/art';
import { t } from '../i18n';
import { h, fmt } from './dom';
import { icon, ROLE_ICON, type IconName } from './icons';

export const img = (src: string, cls = '', alt = '') => h('img', { src, class: cls, alt, draggable: 'false' });
export const ic = (name: IconName, cls = 'ic') => img(icon(name), cls);

export function chip(name: IconName, value: string | number, cls = '') {
  return h('span', { class: `chip ${cls}` }, ic(name), h('b', null, typeof value === 'number' ? fmt(value) : value));
}

export function stars(n: number, max = B.maxStars, asc = 0) {
  const w = h('span', { class: 'stars' });
  for (let i = 0; i < max; i++) w.append(h('i', { class: i < n ? 'on' : '' }, '★'));
  if (asc) w.append(h('b', { class: 'asc' }, `+${asc}`));
  return w;
}

export const roleIcon = (role: string) => ic(ROLE_ICON[role] ?? 'shield');
export const EGG_LABEL: Record<EggType, string> = { plain: 'Plain Egg', shiny: 'Shiny Egg', starry: 'Starry Egg', leaf: 'Leaf Egg', flame: 'Flame Egg', wave: 'Wave Egg', spark: 'Spark Egg' };
export const eggIcon = (type: EggType, cls = 'egg-ic') => img(eggImage(type), cls);

export function rewardLine(r: Reward, unit?: number) {
  const w = h('span', { class: 'reward' });
  const berries = (r.berries ?? 0) + (r.berryUnits ?? 0) * (unit ?? 0);
  if (berries) w.append(chip('berry', berries));
  if (r.gems) w.append(chip('gem', r.gems));
  if (r.eggs) for (const [k, n] of Object.entries(r.eggs)) if (n) w.append(h('span', { class: 'chip' }, eggIcon(k as EggType, 'ic'), h('b', null, `×${n}`)));
  return w;
}

export function creatureCard(c: Creature, opts: { fusable?: boolean; selected?: boolean; onclick?: () => void; small?: boolean } = {}) {
  const sp = SPECIES_BY_ID[c.species];
  const rar = RARITIES[c.rarity];
  return h('button', {
    class: `ccard r${c.rarity}${c.away ? ' gone' : ''}${opts.selected ? ' sel' : ''}${opts.small ? ' small' : ''}${opts.fusable ? ' fus' : ''}`,
    style: `--rc:${rar.color}`, onclick: opts.onclick,
  },
  opts.fusable ? h('em', { class: 'badge' }, ic('bolt')) : null,
  img(creatureImage(c.species, c.rarity, c.stars), 'cimg'),
  h('span', { class: 'cdot' }, ic(sp.element as IconName)),
  c.away ? h('span', { class: 'away' }, ic('paw')) : null,
  c.nick ? h('span', { class: 'nick' }, c.nick) : null,
  c.locked ? h('span', { class: 'clock' }, ic('lock')) : null,
  stars(c.stars, B.maxStars, c.asc),
  h('span', { class: 'clv' }, `${t('Lv')} ${c.level}/${levelCap(c.stars)}`));
}

export function progressBar(frac: number, cls = '') {
  return h('div', { class: `bar ${cls}` }, h('div', { style: `width:${Math.max(0, Math.min(1, frac)) * 100}%` }));
}

export function button(label: string | Node | (string | Node)[], onclick: () => void, cls = '', disabled = false) {
  return h('button', { class: `btn ${cls}`, onclick, disabled }, ...(Array.isArray(label) ? label : [label]));
}

export function achProgress(s: Parameters<typeof achTier>[0], id: string) {
  const a = achTier(s, id);
  return { ...a, label: t(a.def.name) };
}
