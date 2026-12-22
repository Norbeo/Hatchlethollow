/** Aide « qui bat qui » : cycle des quatre éléments. */
import { beatenBy, ELEMENT_BEATS } from '../core/data';
import type { Element } from '../core/types';
import { t } from '../i18n';
import type { Ctx } from './ctx';
import { h } from './dom';
import { button, ic } from './widgets';

export const elName = (e: Element) => t(e[0].toUpperCase() + e.slice(1));

/** « Fort contre X · Faible contre Y ». */
export function matchup(e: Element): HTMLElement {
  return h('div', { class: 'matchup' },
    h('span', { class: 'good' }, t('Strong vs'), ' ', ic(ELEMENT_BEATS[e]), elName(ELEMENT_BEATS[e])),
    h('span', { class: 'bad' }, t('Weak vs'), ' ', ic(beatenBy(e)), elName(beatenBy(e))));
}

export function elementHelp(ctx: Ctx) {
  ctx.modal((close) => h('div', { class: 'dlg' },
    h('h3', null, t('Element strengths')),
    ...(['spark', 'wave', 'flame', 'leaf'] as Element[]).map((e) => h('div', { class: 'el-row' }, h('span', null, ic(e), h('b', null, elName(e))), h('small', null, t('beats')), h('span', null, ic(ELEMENT_BEATS[e]), h('b', null, elName(ELEMENT_BEATS[e]))))),
    h('p', { class: 'muted small' }, t('A strong element deals 25% more damage, a weak one 20% less. "Auto team" takes it into account.')),
    button(t('Close'), close, 'primary')));
}
