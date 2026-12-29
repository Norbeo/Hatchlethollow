/** Le Refuge : les créatures se promènent librement dans le décor choisi ; un appui les caresse. */
import { DECORS } from '../core/profile';
import type { Creature, Decor, SpeciesId } from '../core/types';
import { baseSprite, drawBackground, drawCreature, FACES_LEFT, getImage, loadAssets, spriteTop } from './art';

const W = 360, H = 300, SIZE = 62;
interface Walker { c: Creature; x: number; y: number; tx: number; ty: number; wait: number; left: boolean; hop: number; phase: number }
interface Bit { x: number; y: number; vx: number; vy: number; life: number; size: number; text?: string }

export class HabitatView {
  canvas = document.createElement('canvas');
  bg = 0;
  decor: Decor[] = [];
  /** Mode décoration : on déplace les objets au doigt, les créatures attendent. */
  editing = false;
  selected: string | null = null;
  onMove: (id: string, x: number, y: number) => void = () => undefined;
  onDrop: (id: string, moved: boolean) => void = () => undefined;
  private drag: { id: string; dx: number; dy: number; moved: boolean } | null = null;
  onPet: (id: number, x: number, y: number) => void = () => undefined;
  onVisitor: () => void = () => undefined;
  private g: CanvasRenderingContext2D;
  private walkers: Walker[] = [];
  private bits: Bit[] = [];
  private visitor: { id: SpeciesId; sprite: HTMLCanvasElement | null } | null = null;
  private time = 0;

  constructor() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr; this.canvas.height = H * dpr; this.canvas.className = 'battle-canvas habitat';
    this.g = this.canvas.getContext('2d')!; this.g.scale(dpr, dpr);
    this.canvas.addEventListener('click', (e) => { if (!this.editing) this.tap(e); });
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.editing) return;
      const p = this.point(e), hit = [...this.decor].sort((a, b) => b.y - a.y).find((d) => { const z = this.sizeOf(d.id); return Math.abs(p.x - d.x) < Math.max(22, z.w / 2) && p.y < d.y + 8 && p.y > d.y - Math.max(44, z.h) - 4; });
      this.selected = hit?.id ?? null;
      if (!hit) return;
      this.drag = { id: hit.id, dx: hit.x - p.x, dy: hit.y - p.y, moved: false };
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      const g = this.drag; if (!g) return;
      const p = this.point(e), d = this.decor.find((x) => x.id === g.id);
      if (!d || (!g.moved && Math.hypot(p.x + g.dx - d.x, p.y + g.dy - d.y) < 5)) return;
      g.moved = true; this.onMove(g.id, p.x + g.dx, p.y + g.dy);
    });
    const drop = () => { const g = this.drag; this.drag = null; if (g) this.onDrop(g.id, g.moved); };
    this.canvas.addEventListener('pointerup', drop); this.canvas.addEventListener('pointercancel', drop);
  }

  /** Les images de décoration ne sont chargées qu'à la première visite du Refuge. */
  private asked = false;
  loadDecor() { if (!this.asked) { this.asked = true; void loadAssets(DECORS.map((d) => `decor/${d.id}`)); } }
  private sizeOf(id: string) { const img = getImage(`decor/${id}`), hh = DECORS.find((d) => d.id === id)?.h ?? 0; return { img, h: hh, w: img ? (hh * img.width) / img.height : hh }; }

  /** Position du doigt dans le décor (object-fit: cover, calé en bas). */
  private point(e: MouseEvent) {
    const r = this.canvas.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H);
    return { x: (e.clientX - r.left - (r.width - W * k) / 2) / k, y: (e.clientY - r.top - (r.height - H * k)) / k };
  }

  private drawDecor(c: CanvasRenderingContext2D, d: Decor) {
    const z = this.sizeOf(d.id);
    if (!z.img) return;
    const on = this.editing && this.selected === d.id;
    c.fillStyle = 'rgba(40,20,60,0.18)'; c.beginPath(); c.ellipse(d.x, d.y - 3, z.w * 0.46, Math.max(5, z.w * 0.1), 0, 0, 7); c.fill();
    if (on) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.ellipse(d.x, d.y - 3, z.w * 0.56, Math.max(9, z.w * 0.16), 0, 0, 7); c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(d.x, d.y); if (d.flip) c.scale(-1, 1);
    if (d.id === 'campfire' || d.id === 'lamp') { // lueur vivante
      const gy = d.id === 'lamp' ? -z.h * 0.66 : -z.h * 0.45, gx = d.id === 'lamp' ? z.w * 0.24 : 0, R = 34 + Math.sin(this.time * 7) * 2 + Math.sin(this.time * 11) * 1.5;
      const g = c.createRadialGradient(gx, gy, 2, gx, gy, R); g.addColorStop(0, 'rgba(255,205,90,0.55)'); g.addColorStop(1, 'rgba(255,205,90,0)');
      c.fillStyle = g; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.fill();
    }
    c.drawImage(z.img, -z.w / 2, -z.h, z.w, z.h); c.restore();
  }

  /** Met à jour les habitants sans téléporter ceux qui sont déjà là. */
  setGuests(list: Creature[], visitor: SpeciesId | null) {
    const old = new Map(this.walkers.map((w) => [w.c.id, w]));
    this.walkers = list.map((c, i) => {
      const w = old.get(c.id);
      if (w) { w.c = c; return w; }
      const x = 50 + (i % 4) * 84 + (i > 3 ? 30 : 0), y = i > 3 ? 262 : 204;
      return { c, x, y, tx: x, ty: y, wait: Math.random() * 3, left: i % 2 === 1, hop: 0, phase: i * 1.3 };
    });
    if (visitor !== (this.visitor?.id ?? null)) this.visitor = visitor ? { id: visitor, sprite: null } : null;
  }

  hearts(x: number, y: number, n: number, text?: string) {
    for (let i = 0; i < n; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 36, y: y - 20 - Math.random() * 16, vx: (Math.random() - 0.5) * 26, vy: -34 - Math.random() * 30, life: 1.1, size: 13 + Math.random() * 9 });
    if (text) this.bits.push({ x, y: y - 62, vx: 0, vy: -22, life: 1.3, size: 15, text });
  }

  private tap(e: MouseEvent) {
    const { x, y } = this.point(e);
    if (this.visitor && Math.hypot(x - 318, y - 172) < 40) { this.onVisitor(); return; }
    const hit = this.walkers.filter((w) => Math.abs(x - w.x) < 34 && y > w.y - 58 && y < w.y + 16).sort((a, b) => b.y - a.y)[0];
    if (hit) { hit.hop = 1; hit.wait = 1.6; hit.tx = hit.x; hit.ty = hit.y; this.onPet(hit.c.id, hit.x, hit.y); }
  }

  /** Destination libre : le point le plus loin des autres parmi quelques tirages. */
  private freeSpot(me: Walker) {
    let best = { x: me.x, y: me.y }, far = -1;
    for (let i = 0; i < 7; i++) {
      const x = 34 + Math.random() * 292, y = 188 + Math.random() * 90;
      const d = Math.min(999, ...this.walkers.filter((w) => w !== me).map((w) => Math.hypot((w.tx - x) * 0.8, (w.ty - y) * 1.6)));
      if (d > far) { far = d; best = { x, y }; }
    }
    return best;
  }

  update(dt: number) {
    this.time += dt;
    if (this.editing) return;
    // chacun garde un peu d'espace autour de lui
    for (let i = 0; i < this.walkers.length; i++) for (let j = i + 1; j < this.walkers.length; j++) {
      const a = this.walkers[i], b = this.walkers[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.6, d = Math.hypot(dx, dy) || 1;
      if (d < 54) { const k = (54 - d) * dt * 0.9 / d; a.x -= dx * k; b.x += dx * k; a.y -= dy * k * 0.5; b.y += dy * k * 0.5; }
    }
    for (const w of this.walkers) { w.x = Math.max(30, Math.min(330, w.x)); w.y = Math.max(184, Math.min(280, w.y)); }
    for (const w of this.walkers) {
      w.hop = Math.max(0, w.hop - dt * 1.8);
      if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) { const p = this.freeSpot(w); w.tx = p.x; w.ty = p.y; } continue; }
      const dx = w.tx - w.x, dy = w.ty - w.y, d = Math.hypot(dx, dy);
      if (d < 3) { w.wait = 1.5 + Math.random() * 4; continue; }
      if (Math.abs(dx) > 4) w.left = dx < 0;
      const v = Math.min(d, 26 * dt); w.x += (dx / d) * v; w.y += (dy / d) * v;
    }
    for (const b of this.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    this.bits = this.bits.filter((b) => b.life > 0);
  }

  draw() {
    const c = this.g;
    drawBackground(c, W, H, this.bg, this.time);
    if (this.visitor) this.drawVisitor(c);
    c.textAlign = 'center'; c.lineJoin = 'round';
    // tout est trié par profondeur : on passe devant ou derrière les objets
    const layers = [...this.decor.map((d) => ({ y: d.y - 4, draw: () => this.drawDecor(c, d) })), ...this.walkers.map((w) => ({ y: w.y + 18, draw: () => this.drawWalker(c, w) }))];
    for (const l of layers.sort((a, b) => a.y - b.y)) l.draw();
    const heart = getImage('icons/heart');
    for (const b of this.bits) {
      c.globalAlpha = Math.min(1, b.life * 1.6);
      if (b.text) this.label(c, b.text, b.x, b.y, b.size); else if (heart) c.drawImage(heart, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      c.globalAlpha = 1;
    }
  }

  private drawWalker(c: CanvasRenderingContext2D, w: Walker) {
    c.globalAlpha = 1;
    const walking = w.wait <= 0, step = this.time * (walking ? 9 : 2.6) + w.phase;
    const up = (walking ? Math.abs(Math.sin(step)) * 5 : 0) + Math.sin((1 - w.hop) * Math.PI * 2 * (w.hop > 0 ? 1 : 0)) ** 2 * 18;
    const sq = walking ? 0 : Math.sin(step) * 0.025;
    c.fillStyle = 'rgba(40,20,60,0.2)'; c.beginPath(); c.ellipse(w.x, w.y + 18, 20 - up * 0.4, 6, 0, 0, 7); c.fill();
    c.save(); c.translate(w.x, w.y + 18 - up); c.scale(1 + sq, 1 - sq);
    drawCreature(c, w.c.species, w.c.rarity, w.c.stars, 0, -SIZE * 0.56, SIZE, this.time, { flip: FACES_LEFT.has(w.c.species) !== w.left, alpha: this.editing ? 0.45 : 1 });
    c.restore();
    if (w.c.nick) this.label(c, w.c.nick, w.x, w.y + 18 - SIZE * 0.56 + spriteTop(w.c.species, SIZE, w.c.stars) - 5 - up, 12);
  }

  private label(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) {
    c.font = `900 ${size}px "Nunito Variable",system-ui,sans-serif`; c.strokeStyle = '#3d2650'; c.lineWidth = 4; c.strokeText(text, x, y); c.fillStyle = '#fff'; c.fillText(text, x, y);
  }

  /** Visiteur du jour : une ombre qui attend sur le côté, avec une bulle « ? ». */
  private drawVisitor(c: CanvasRenderingContext2D) {
    const v = this.visitor!;
    if (!v.sprite && getImage(`creatures/${v.id}`)) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 192;
      const x = cv.getContext('2d')!; x.drawImage(baseSprite(v.id), 0, 0, 192, 192); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#5b3f7a'; x.fillRect(0, 0, 192, 192);
      v.sprite = cv;
    } else if (!v.sprite) baseSprite(v.id); // déclenche le chargement
    if (!v.sprite) return;
    const bob = Math.sin(this.time * 3) * 2;
    c.globalAlpha = 0.85; c.save(); c.translate(318, 170 + bob); if (!FACES_LEFT.has(v.id)) c.scale(-1, 1); c.drawImage(v.sprite, -30, -32, 60, 60); c.restore(); c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.strokeStyle = '#4a2c5a'; c.lineWidth = 2.5; c.beginPath(); c.arc(318, 124 + bob, 13, 0, 7); c.fill(); c.stroke();
    c.font = '900 17px "Nunito Variable",system-ui,sans-serif'; c.fillStyle = '#e0658e'; c.textAlign = 'center'; c.fillText('?', 318, 130 + bob);
  }
}
