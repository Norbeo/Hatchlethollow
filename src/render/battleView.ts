import { bossOf, createBattle, stepBattle, zoneOf, type BattleOpts, type BEvent, type Battle, type BUnit } from '../core/battle';
import { ELEMENT_COLOR, ENEMY_NAMES } from '../core/data';
import type { Creature } from '../core/types';
import { t } from '../i18n';
import { drawBackground, drawCreature, FACES_LEFT, FACES_RIGHT, spriteTop } from './art';

const W = 360, H = 300;
/** Formation 2×2 en quinconce : chaque place laisse la largeur d'un sprite, et ~85 px séparent les deux premières lignes. */
const POS = [{ x: 132, y: 190 }, { x: 50, y: 176 }, { x: 118, y: 268 }, { x: 38, y: 254 }];
const UNIT = 60, BOSS = 116;

interface VUnit { x: number; y: number; lunge: number; flash: number; dead: number; phase: number; enter: number }
interface Float { x: number; y: number; text: string; color: string; life: number; size: number }
interface Proj { x0: number; y0: number; x1: number; y1: number; t: number; color: string }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
interface Ring { x: number; y: number; t: number; color: string }

export class BattleView {
  canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  battle: Battle | null = null;
  speed = 1;
  zone = 0;
  private boss: ReturnType<typeof bossOf> = null;
  onEnd: (win: boolean) => void = () => undefined;
  onWave: (n: number, total: number) => void = () => undefined;
  onSfx: (name: 'hit' | 'win' | 'lose') => void = () => undefined;
  private vu = new Map<number, VUnit>();
  private floats: Float[] = [];
  private projs: Proj[] = [];
  private rings: Ring[] = [];
  private acc = 0;
  private time = 0;
  private endTimer = -1;
  private banner = { text: '', t: 0 };
  paused = false;
  /** Secousses et étincelles (réglage du joueur ; coupé aussi si le téléphone demande moins d'animations). */
  effects = true;
  private calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  private sparks: Spark[] = [];
  private shake = 0;

  private burst(x: number, y: number, n: number, color: string, power = 1) {
    if (!this.effects || this.calm) return;
    for (let i = 0; i < n && this.sparks.length < 90; i++) { const a = Math.random() * 6.28, v = (40 + Math.random() * 80) * power; this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.35 + Math.random() * 0.3, color, size: 2 + Math.random() * 2.5 }); }
  }

  constructor() {
    this.canvas = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr; this.canvas.height = H * dpr;
    this.canvas.className = 'battle-canvas';
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.scale(dpr, dpr);
  }

  start(team: Creature[], idx: number, seed: number, opts: BattleOpts = {}) {
    this.zone = zoneOf(idx, opts.tower);
    this.boss = bossOf(idx, opts.tower);
    this.battle = createBattle(team, idx, seed, opts);
    this.vu.clear(); this.floats = []; this.projs = []; this.rings = []; this.sparks = []; this.shake = 0;
    this.endTimer = -1; this.acc = 0;
    this.banner = { text: '', t: 0 };
    this.register();
  }

  private register() {
    const b = this.battle!;
    for (const u of [...b.allies, ...b.enemies]) {
      if (this.vu.has(u.uid)) continue;
      const slot = u.side === 'ally' ? POS[u.slot] : { x: W - POS[u.slot].x, y: POS[u.slot].y };
      let boost = slot;
      if (u.boss) boost = { x: W - 86, y: 198 };
      else if (u.side === 'enemy' && b.enemies.some((e) => e.boss)) { // sbires devant leur boss, jamais cachés derrière lui
        const n = b.enemies.filter((e) => !e.boss).indexOf(u);
        boost = [{ x: W - 44, y: 270 }, { x: W - 124, y: 274 }, { x: W - 84, y: 284 }][n] ?? slot;
      }
      this.vu.set(u.uid, { x: boost.x, y: boost.y, lunge: 0, flash: 0, dead: 0, phase: (u.uid * 1.7) % 6, enter: this.calm ? 0 : 1 });
    }
  }

  private find(uid: number): BUnit | undefined {
    const b = this.battle!;
    return [...b.allies, ...b.enemies].find((u) => u.uid === uid);
  }

  private handle(e: BEvent) {
    const b = this.battle!;
    if (e.t === 'wave') {
      this.register();
      // sur la vague du boss, sa grande barre porte déjà son nom
      const bossWave = b.waves[e.n].some((x) => x.boss);
      this.banner = { text: `${t('Wave')} ${e.n + 1}/${b.waves.length}`, t: bossWave ? 0 : 1.4 };
      this.onWave(e.n + 1, b.waves.length);
    } else if (e.t === 'hit') {
      const from = this.find(e.from), to = this.find(e.to);
      if (to && !from) { // poison
        const p = this.vu.get(to.uid)!;
        this.floats.push({ x: p.x + (Math.random() - 0.5) * 16, y: this.barY(to) - 4, text: String(e.dmg), color: '#c5f26b', life: 0.7, size: 13 });
        return;
      }
      if (!from || !to) return;
      const vf = this.vu.get(from.uid)!, vt = this.vu.get(to.uid)!;
      vf.lunge = 1; vt.flash = 1;
      if (from.role === 'mage' || (from.side === 'enemy' && from.sprite === 'spitto')) this.projs.push({ x0: vf.x, y0: vf.y - 20, x1: vt.x, y1: vt.y - 20, t: 0, color: ELEMENT_COLOR[from.element] });
      this.floats.push({ x: vt.x + (Math.random() - 0.5) * 16, y: this.barY(to) - 4, text: String(e.dmg), color: e.mult > 1 ? '#ffd23f' : e.mult < 1 ? '#c9c2d6' : '#ffffff', life: 0.8, size: e.mult > 1 ? 17 : 13 });
      this.burst(vt.x, vt.y - (to.boss ? 40 : 18), e.mult > 1 ? 7 : 3, ELEMENT_COLOR[from.element], e.mult > 1 ? 1.2 : 0.8);
      if (from.boss) this.shake = Math.max(this.shake, 0.35);
      this.onSfx('hit');
    } else if (e.t === 'heal') {
      const to = this.find(e.to); if (!to) return;
      const vt = this.vu.get(to.uid)!;
      this.floats.push({ x: vt.x, y: this.barY(to) - 4, text: `+${e.amt}`, color: '#7dff9a', life: 0.8, size: 13 });
    } else if (e.t === 'special') {
      const u = this.find(e.from); if (!u) return;
      const v = this.vu.get(u.uid)!;
      v.lunge = 1;
      this.shake = Math.max(this.shake, u.boss ? 1 : 0.3);
      this.burst(v.x, v.y - 20, 10, ELEMENT_COLOR[u.element], 1.4);
      this.rings.push({ x: v.x, y: v.y, t: 0, color: ELEMENT_COLOR[u.element] });
      const names = { guardian: 'Bulwark!', striker: 'Frenzy!', mage: 'Nova!', healer: 'Bloom!' } as const;
      this.floats.push({ x: v.x, y: this.barY(u) - 18, text: t(e.name ?? names[e.role]), color: '#fff2a8', life: 1, size: 14 });
    } else if (e.t === 'die') {
      const v = this.vu.get(e.uid); const u = this.find(e.uid); if (v) { v.dead = 0.001; this.burst(v.x, v.y - 16, u?.boss ? 34 : 9, '#fff6d8', u?.boss ? 1.9 : 1); if (u?.boss) this.shake = 1; }
    } else if (e.t === 'end') {
      this.endTimer = 1.1;
      this.onSfx(e.win ? 'win' : 'lose');
    }
  }

  update(dt: number) {
    this.time += dt;
    const b = this.battle;
    if (b && !this.paused) {
      if (!b.over) {
        this.acc += dt * this.speed;
        let guard = 0;
        while (this.acc >= 0.05 && guard++ < 12) {
          this.acc -= 0.05;
          stepBattle(b, 0.05);
          for (const e of b.events) this.handle(e);
          b.events.length = 0;
          if (b.over) break;
        }
        if (this.acc > 0.5) this.acc = 0;
      } else if (this.endTimer >= 0) {
        this.endTimer -= dt;
        if (this.endTimer < 0) { const win = b.win; this.endTimer = -2; this.onEnd(win); }
      }
    }
    for (const v of this.vu.values()) {
      v.lunge = Math.max(0, v.lunge - dt * 5); v.flash = Math.max(0, v.flash - dt * 6); v.enter = Math.max(0, v.enter - dt * 3.2 * this.speed);
      if (v.dead > 0) v.dead = Math.min(1, v.dead + dt * 3);
    }
    // face à un boss, les chiffres restent sous sa grande barre
    const top = this.battle?.enemies.some((e) => e.boss && e.alive) ? 118 : 0;
    for (const f of this.floats) { f.life -= dt; f.y = Math.max(top, f.y - 24 * dt); }
    this.floats = this.floats.filter((f) => f.life > 0);
    this.shake = Math.max(0, this.shake - dt * 3);
    for (const p of this.sparks) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    this.sparks = this.sparks.filter((p) => p.life > 0);
    for (const p of this.projs) p.t += dt * 6;
    this.projs = this.projs.filter((p) => p.t < 1);
    for (const r of this.rings) r.t += dt * 2.2;
    this.rings = this.rings.filter((r) => r.t < 1);
    if (this.banner.t > 0) this.banner.t -= dt;
  }

  draw() {
    const c = this.ctx;
    drawBackground(c, W, H, this.zone, this.time);
    const b = this.battle;
    if (!b) return;
    const sh = this.effects && !this.calm ? this.shake * this.shake * 5 : 0;
    c.save(); c.translate(Math.sin(this.time * 71) * sh, Math.cos(this.time * 83) * sh);
    const all = [...b.allies, ...b.enemies].filter((u) => this.vu.has(u.uid)).sort((a, z) => this.vu.get(a.uid)!.y - this.vu.get(z.uid)!.y);
    for (const u of all) this.drawUnit(c, u);
    for (const p of this.sparks) { c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (const u of all) this.drawBars(c, u); // après tous les sprites, pour rester lisibles
    for (const r of this.rings) {
      c.strokeStyle = r.color; c.globalAlpha = 1 - r.t; c.lineWidth = 4;
      c.beginPath(); c.ellipse(r.x, r.y + 6, 20 + r.t * 70, 8 + r.t * 26, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
    for (const p of this.projs) {
      const x = p.x0 + (p.x1 - p.x0) * p.t, y = p.y0 + (p.y1 - p.y0) * p.t - Math.sin(p.t * Math.PI) * 14;
      c.fillStyle = p.color; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 2.5, 0, 7); c.fill();
    }
    c.restore();
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const f of this.floats) {
      c.globalAlpha = Math.min(1, f.life * 2); c.font = `800 ${f.size}px "Nunito Variable",system-ui,sans-serif`;
      c.strokeStyle = '#3d2650'; c.lineWidth = 4; c.strokeText(f.text, f.x, f.y);
      c.fillStyle = f.color; c.fillText(f.text, f.x, f.y);
    }
    c.globalAlpha = 1;
    if (this.banner.t > 0) {
      c.globalAlpha = Math.min(1, this.banner.t * 2); c.font = '900 26px "Nunito Variable",system-ui,sans-serif';
      c.strokeStyle = '#3d2650'; c.lineWidth = 6; c.strokeText(this.banner.text, W / 2, 84);
      c.fillStyle = '#fff'; c.fillText(this.banner.text, W / 2, 84); c.globalAlpha = 1;
    }
  }

  private drawUnit(c: CanvasRenderingContext2D, u: BUnit) {
    const v = this.vu.get(u.uid)!;
    const dir = u.side === 'ally' ? 1 : -1;
    const bob = Math.sin(this.time * 4 + v.phase) * 2.5;
    const lunge = Math.sin(v.lunge * Math.PI) * 16 * dir;
    const size = u.boss ? BOSS : UNIT;
    const alpha = v.dead > 0 ? 1 - v.dead : 1;
    if (alpha <= 0) return;
    const x = v.x + lunge - dir * v.enter * v.enter * 150, y = v.y + bob - (v.dead > 0 ? v.dead * 14 : 0);
    // ombre
    c.fillStyle = 'rgba(40,20,60,0.22)'; c.beginPath(); c.ellipse(x - lunge, v.y + size * 0.3, size * 0.32, size * 0.1, 0, 0, 7); c.fill();
    // respiration, étirement à l'attaque, écrasement à l'impact : le tout autour des pieds
    const sq = (this.calm ? 0 : Math.sin(this.time * 4 + v.phase + 1) * 0.022) + v.flash * 0.1 - Math.sin(v.lunge * Math.PI) * 0.07, foot = y + size * 0.3;
    c.save(); c.translate(x, foot); c.scale(1 + sq, 1 - sq); c.translate(-x, -foot);
    drawCreature(c, u.sprite, u.rarity, u.stars, x, y - size * 0.28, size, this.time, { enemyHue: u.hue, flip: (u.side === 'ally' ? FACES_LEFT : FACES_RIGHT).has(u.sprite), alpha });
    c.restore();
    if (u.stun > 0) { // gelé : bloc de glace
      c.globalAlpha = 0.5 * alpha; c.fillStyle = '#aee6ff'; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(x - size * 0.5, y - size * 0.82, size, size * 1.12, 10); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
    if (u.poison > 0 || u.slow > 0) for (let i = 0; i < 4; i++) { // bulles de poison ou de sirop
      const k = (this.time * 0.8 + i * 0.25) % 1;
      c.globalAlpha = (1 - k) * 0.85 * alpha; c.fillStyle = u.poison > 0 ? '#8fd94a' : '#ff9fd1';
      c.beginPath(); c.arc(x + Math.sin(i * 2.4 + v.phase) * size * 0.4, y + 10 - k * size * 0.8, 4, 0, 7); c.fill(); c.globalAlpha = 1;
    }
    if (v.flash > 0) {
      c.globalAlpha = v.flash * 0.55 * alpha; c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(x, y - size * 0.25, size * 0.36, size * 0.34, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    }
  }

  /** Hauteur de la barre de vie : juste au-dessus de la tête réelle du sprite. */
  private barY(u: BUnit) {
    const size = u.boss ? BOSS : UNIT;
    return this.vu.get(u.uid)!.y - size * 0.28 + spriteTop(u.sprite, size, u.stars) - 13;
  }

  /** Grande barre du boss, en haut du terrain, avec son nom et sa jauge d'attaque spéciale. */
  private drawBossBar(c: CanvasRenderingContext2D, u: BUnit) {
    const w = 210, x = W / 2 - w / 2, y = 84, k = Math.max(0, u.hp / u.maxHp);
    const bar = (yy: number, hh: number, ratio: number, color: string) => {
      c.fillStyle = color; c.beginPath(); c.roundRect(x, yy, Math.max(hh, w * ratio), hh, hh / 2); if (ratio > 0) c.fill();
    };
    c.fillStyle = 'rgba(50,26,70,0.82)'; c.beginPath(); c.roundRect(x - 6, y - 21, w + 12, 40, 12); c.fill();
    c.font = '900 13px "Nunito Variable",system-ui,sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(this.boss ? ENEMY_NAMES[this.boss] : '', x, y - 6);
    c.textAlign = 'right'; c.fillText(`${Math.ceil(k * 100)}%`, x + w, y - 6); c.textAlign = 'center';
    bar(y, 9, 1, 'rgba(255,255,255,0.22)'); bar(y, 9, k, '#ff5d6c');
    if (u.shield > 0) bar(y, 4, Math.min(1, u.shield / u.maxHp), '#7ec8ff');
    bar(y + 11, 4, 1, 'rgba(255,255,255,0.18)'); bar(y + 11, 4, u.energy / 100, '#ffd23f');
  }

  private drawBars(c: CanvasRenderingContext2D, u: BUnit) {
    const v = this.vu.get(u.uid)!;
    if (u.boss) { if (u.alive) this.drawBossBar(c, u); return; }
    if (v.dead === 0 && u.alive) {
      if (v.enter > 0.3) return;
      const x = v.x + Math.sin(v.lunge * Math.PI) * 16 * (u.side === 'ally' ? 1 : -1);
      const bw = 40, bx = x - bw / 2, by = this.barY(u);
      c.fillStyle = 'rgba(40,20,60,0.55)'; c.fillRect(bx - 1, by - 1, bw + 2, 7);
      c.fillStyle = u.side === 'ally' ? '#6be28a' : '#ff6b6b'; c.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), 5);
      if (u.shield > 0) { c.fillStyle = '#7ec8ff'; c.fillRect(bx, by - 3, bw * Math.min(1, u.shield / u.maxHp), 3); }
      c.fillStyle = '#ffd23f'; c.fillRect(bx, by + 6, bw * (u.energy / 100), 2);
    }
  }
}
