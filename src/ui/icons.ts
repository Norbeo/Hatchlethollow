/** Icônes d'interface dessinées en code, dans le même style (contour prune, aplats pastel). */
import { eggImage, star } from '../render/art';

const OUT = '#4a2c5a';
const cache = new Map<string, string>();

type IconName = 'berry' | 'gem' | 'star' | 'paw' | 'bag' | 'scroll' | 'sword' | 'gear' | 'play' | 'lock' | 'crown' | 'bolt' | 'heart' | 'clock'
  | 'egg' | 'book' | 'chest' | 'calendar' | 'leaf' | 'flame' | 'wave' | 'spark' | 'shield' | 'claw' | 'wand' | 'heal';
/** Icônes illustrées (Canva) disponibles dans public/art/icons/<nom>.png ; les autres restent dessinées en code. */
const FILE_ICONS = new Set<string>(['berry', 'gem', 'star', 'heart', 'clock', 'lock', 'crown', 'bolt', 'play', 'sword', 'paw', 'egg', 'bag', 'scroll', 'gear', 'book', 'chest', 'calendar', 'leaf', 'flame', 'wave', 'spark', 'shield', 'claw', 'wand', 'heal']);

function draw(name: IconName, c: CanvasRenderingContext2D) {
  if (!['berry', 'gem', 'star', 'paw', 'bag', 'scroll', 'sword', 'gear', 'play', 'lock', 'crown', 'bolt', 'heart', 'clock'].includes(name)) return;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUT; c.lineWidth = 4;
  const fs = (fill: string) => { c.fillStyle = fill; c.fill(); c.stroke(); };
  switch (name) {
    case 'berry':
      c.beginPath(); c.arc(32, 38, 20, 0, 7); fs('#ff5d73');
      c.beginPath(); c.ellipse(24, 30, 5, 8, 0.6, 0, 7); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill();
      c.beginPath(); c.ellipse(26, 15, 11, 6, -0.5, 0, 7); fs('#58c26a'); c.beginPath(); c.ellipse(40, 15, 11, 6, 0.5, 0, 7); fs('#58c26a'); break;
    case 'gem':
      c.beginPath(); c.moveTo(18, 14); c.lineTo(46, 14); c.lineTo(58, 28); c.lineTo(32, 58); c.lineTo(6, 28); c.closePath(); fs('#5ee1ff');
      c.beginPath(); c.moveTo(6, 28); c.lineTo(58, 28); c.moveTo(18, 14); c.lineTo(26, 28); c.lineTo(32, 58); c.moveTo(46, 14); c.lineTo(38, 28); c.lineTo(32, 58); c.lineWidth = 2.5; c.stroke(); break;
    case 'star': star(c, 32, 34, 28, '#ffd23f', true); break;
    case 'paw':
      c.beginPath(); c.ellipse(32, 42, 17, 14, 0, 0, 7); fs('#ff9ec0');
      for (const [x, y] of [[14, 26], [26, 15], [38, 15], [50, 26]]) { c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, 7); fs('#ff9ec0'); } break;
    case 'bag':
      c.beginPath(); c.arc(32, 22, 12, Math.PI, 0); c.stroke();
      c.beginPath(); c.roundRect(10, 22, 44, 36, 9); fs('#ffb347'); star(c, 32, 40, 8, '#fff2a8'); break;
    case 'scroll':
      c.beginPath(); c.roundRect(14, 8, 36, 48, 6); fs('#fff3d6');
      c.lineWidth = 3; for (const y of [20, 30, 40]) { c.beginPath(); c.moveTo(22, y); c.lineTo(42, y); c.stroke(); }
      star(c, 44, 48, 11, '#ff6b8a', true); break;
    case 'sword':
      c.beginPath(); c.moveTo(48, 8); c.lineTo(56, 16); c.lineTo(26, 46); c.lineTo(18, 38); c.closePath(); fs('#dfe9ff');
      c.beginPath(); c.moveTo(14, 34); c.lineTo(30, 50); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(14, 34); c.lineTo(30, 50); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.moveTo(18, 46); c.lineTo(8, 56); c.stroke(); break;
    case 'gear':
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.beginPath(); c.arc(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22, 6, 0, 7); fs('#b9b4c9'); }
      c.beginPath(); c.arc(32, 32, 20, 0, 7); fs('#b9b4c9'); c.beginPath(); c.arc(32, 32, 8, 0, 7); fs('#fff'); break;
    case 'play':
      c.beginPath(); c.arc(32, 32, 26, 0, 7); fs('#7dff9a'); c.beginPath(); c.moveTo(26, 20); c.lineTo(46, 32); c.lineTo(26, 44); c.closePath(); fs('#fff'); break;
    case 'lock':
      c.beginPath(); c.arc(32, 26, 12, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(14, 26, 36, 30, 7); fs('#b9b4c9'); break;
    case 'crown':
      c.beginPath(); c.moveTo(8, 50); c.lineTo(8, 20); c.lineTo(22, 34); c.lineTo(32, 12); c.lineTo(42, 34); c.lineTo(56, 20); c.lineTo(56, 50); c.closePath(); fs('#ffd23f'); break;
    case 'bolt':
      c.beginPath(); c.moveTo(36, 6); c.lineTo(14, 36); c.lineTo(28, 36); c.lineTo(22, 58); c.lineTo(50, 24); c.lineTo(34, 24); c.closePath(); fs('#ffe14d'); break;
    case 'heart':
      c.beginPath(); c.moveTo(32, 56); c.bezierCurveTo(4, 36, 8, 10, 24, 14); c.bezierCurveTo(30, 15, 32, 20, 32, 22); c.bezierCurveTo(32, 20, 34, 15, 40, 14); c.bezierCurveTo(56, 10, 60, 36, 32, 56); fs('#ff6b8a'); break;
    case 'clock':
      c.beginPath(); c.arc(32, 32, 24, 0, 7); fs('#fff'); c.beginPath(); c.moveTo(32, 18); c.lineTo(32, 32); c.lineTo(42, 38); c.stroke(); break;
  }
}

export function icon(name: IconName): string {
  if (FILE_ICONS.has(name)) return `${import.meta.env.BASE_URL}art/icons/${name}.png`;
  const hit = cache.get(name);
  if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  draw(name, cv.getContext('2d')!);
  const url = cv.toDataURL('image/png');
  cache.set(name, url);
  return url;
}

export { eggImage };
export type { IconName };

export const ROLE_ICON: Record<string, IconName> = { guardian: 'shield', striker: 'claw', mage: 'wand', healer: 'heal' };
