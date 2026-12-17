/** Page de contrôle visuel (#gallery) : toutes les espèces × raretés, formes ★1-7, ennemis, œufs. */
import { RARITIES, SPECIES, ZONE_DEFS } from '../core/data';
import { creatureImage, eggImage } from '../render/art';
import { h } from './dom';

export function showGallery(app: HTMLElement) {
  app.style.maxWidth = '900px'; app.style.overflow = 'auto';
  const tile = (src: string, label: string) => h('div', { style: 'text-align:center;font:11px sans-serif;width:92px' }, h('img', { src, width: 88, height: 88 }), label);
  const row = (title: string, tiles: HTMLElement[]) => h('section', { style: 'margin:8px' }, h('b', null, title), h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px' }, ...tiles));
  app.append(
    row('Species × rarity (★1)', SPECIES.flatMap((s) => RARITIES.map((r, i) => tile(creatureImage(s.id, i, 1), `${s.name} ${r.name}`)))),
    row('Evolution forms ★1…★7 (Embit, Common)', [1, 2, 3, 4, 5, 6, 7].map((n) => tile(creatureImage('embit', 0, n), `★${n}`))),
    row('Evolution forms ★1…★7 (Glimmoth, Legendary)', [1, 2, 3, 4, 5, 6, 7].map((n) => tile(creatureImage('glimmoth', 4, n), `★${n}`))),
    row('Eggs', (['plain', 'shiny', 'starry'] as const).map((e) => tile(eggImage(e), e))),
  );
  void ZONE_DEFS;
}
