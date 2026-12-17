import { createBattle, stepBattle, type BEvent, type Battle, type BUnit } from '../core/battle';
import { ELEMENT_COLOR } from '../core/data';
import type { Creature } from '../core/types';
import { drawBackground, drawCreature } from './art';

const W = 360, H = 300;
const POS = [{ x: 150, y: 214 }, { x: 102, y: 178 }, { x: 102, y: 252 }, { x: 54, y: 214 }];

interface VUnit { x: number; y: number; lunge: number; flash: number; dead: number; phase: number }
interface Float { x: number; y: number; text: string; color: string; life: number; size: number }
interface Proj { x0: number; y0: number; x1: number; y1: number; t: number; color: string }
interface Ring { x: number; y: number; t: number; color: string }

export class BattleView {
  canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  battle: Battle | null = null;
  speed = 1;
  zone = 0;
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

  constructor() {
    this.canvas = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr; this.canvas.height = H * dpr;
    this.canvas.className = 'battle-canvas';
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.scale(dpr, dpr);
  }

  start(team: Creature[], idx: number, seed: number) {
    this.zone = Math.floor(idx / 10);
    this.battle = createBattle(team, idx, seed);
    this.vu.clear(); this.floats = []; this.projs = []; this.rings = [];
    this.endTimer = -1; this.acc = 0;
    this.banner = { text: '', t: 0 };
    this.register();
  }

  private register() {
    const b = this.battle!;
    for (const u of [...b.allies, ...b.enemies]) {
      if (this.vu.has(u.uid)) continue;
      const slot = u.side === 'ally' ? POS[u.slot] : { x: W - POS[u.slot].x, y: POS[u.slot].y };
      const boost = u.boss ? { x: W - 118, y: 214 } : slot;
      this.vu.set(u.uid, { x: boost.x, y: boost.y, lunge: 0, flash: 0, dead: 0, phase: (u.uid * 1.7) % 6 });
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
      this.banner = { text: e.n === b.waves.length - 1 && b.waves[e.n].some((x) => x.boss) ? 'BOSS!' : `Wave ${e.n + 1}/${b.waves.length}`, t: 1.4 };
      this.onWave(e.n + 1, b.waves.length);
    } else if (e.t === 'hit') {
      const from = this.find(e.from), to = this.find(e.to);
      if (!from || !to) return;
      const vf = this.vu.get(from.uid)!, vt = this.vu.get(to.uid)!;
      vf.lunge = 1; vt.flash = 1;
      if (from.role === 'mage' || (from.side === 'enemy' && from.sprite === 'spitto')) this.projs.push({ x0: vf.x, y0: vf.y - 20, x1: vt.x, y1: vt.y - 20, t: 0, color: ELEMENT_COLOR[from.element] });
      this.floats.push({ x: vt.x + (Math.random() - 0.5) * 16, y: vt.y - 40, text: String(e.dmg), color: e.mult > 1 ? '#ffd23f' : e.mult < 1 ? '#c9c2d6' : '#ffffff', life: 0.8, size: e.mult > 1 ? 17 : 13 });
      this.onSfx('hit');
    } else if (e.t === 'heal') {
      const to = this.find(e.to); if (!to) return;
      const vt = this.vu.get(to.uid)!;
      this.floats.push({ x: vt.x, y: vt.y - 44, text: `+${e.amt}`, color: '#7dff9a', life: 0.8, size: 13 });
    } else if (e.t === 'special') {
      const u = this.find(e.from); if (!u) return;
      const v = this.vu.get(u.uid)!;
      v.lunge = 1;
      this.rings.push({ x: v.x, y: v.y, t: 0, color: ELEMENT_COLOR[u.element] });
      const names = { guardian: 'Bulwark!', striker: 'Frenzy!', mage: 'Nova!', healer: 'Bloom!' } as const;
      this.floats.push({ x: v.x, y: v.y - 62, text: names[e.role], color: '#fff2a8', life: 1, size: 14 });
    } else if (e.t === 'die') {
      const v = this.vu.get(e.uid); if (v) v.dead = 0.001;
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
      v.lunge = Math.max(0, v.lunge - dt * 5); v.flash = Math.max(0, v.flash - dt * 6);
      if (v.dead > 0) v.dead = Math.min(1, v.dead + dt * 3);
    }
    for (const f of this.floats) { f.life -= dt; f.y -= 24 * dt; }
    this.floats = this.floats.filter((f) => f.life > 0);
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
    const all = [...b.allies, ...b.enemies].filter((u) => this.vu.has(u.uid)).sort((a, z) => this.vu.get(a.uid)!.y - this.vu.get(z.uid)!.y);
    for (const u of all) this.drawUnit(c, u);
    for (const r of this.rings) {
      c.strokeStyle = r.color; c.globalAlpha = 1 - r.t; c.lineWidth = 4;
      c.beginPath(); c.ellipse(r.x, r.y + 6, 20 + r.t * 70, 8 + r.t * 26, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
    for (const p of this.projs) {
      const x = p.x0 + (p.x1 - p.x0) * p.t, y = p.y0 + (p.y1 - p.y0) * p.t - Math.sin(p.t * Math.PI) * 14;
      c.fillStyle = p.color; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 2.5, 0, 7); c.fill();
    }
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const f of this.floats) {
      c.globalAlpha = Math.min(1, f.life * 2); c.font = `800 ${f.size}px system-ui,sans-serif`;
      c.strokeStyle = '#3d2650'; c.lineWidth = 4; c.strokeText(f.text, f.x, f.y);
      c.fillStyle = f.color; c.fillText(f.text, f.x, f.y);
    }
    c.globalAlpha = 1;
    if (this.banner.t > 0) {
      c.globalAlpha = Math.min(1, this.banner.t * 2); c.font = '900 26px system-ui,sans-serif';
      c.strokeStyle = '#3d2650'; c.lineWidth = 6; c.strokeText(this.banner.text, W / 2, 64);
      c.fillStyle = '#fff'; c.fillText(this.banner.text, W / 2, 64); c.globalAlpha = 1;
    }
  }

  private drawUnit(c: CanvasRenderingContext2D, u: BUnit) {
    const v = this.vu.get(u.uid)!;
    const dir = u.side === 'ally' ? 1 : -1;
    const bob = Math.sin(this.time * 4 + v.phase) * 2.5;
    const lunge = Math.sin(v.lunge * Math.PI) * 16 * dir;
    const size = u.boss ? 120 : 70;
    const alpha = v.dead > 0 ? 1 - v.dead : 1;
    if (alpha <= 0) return;
    const x = v.x + lunge, y = v.y + bob - (v.dead > 0 ? v.dead * 14 : 0);
    // ombre
    c.fillStyle = 'rgba(40,20,60,0.22)'; c.beginPath(); c.ellipse(v.x, v.y + size * 0.3, size * 0.32, size * 0.1, 0, 0, 7); c.fill();
    drawCreature(c, u.sprite, u.rarity, u.stars, x, y - size * 0.28, size, this.time, { enemyHue: u.hue, flip: u.side === 'enemy' && u.sprite !== 'rumblo' ? false : false, alpha });
    if (v.flash > 0) {
      c.globalAlpha = v.flash * 0.55 * alpha; c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(x, y - size * 0.25, size * 0.36, size * 0.34, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    }
    if (v.dead === 0 && u.alive) {
      const bw = u.boss ? 64 : 40, bx = x - bw / 2, by = y - size * 0.62;
      c.fillStyle = 'rgba(40,20,60,0.55)'; c.fillRect(bx - 1, by - 1, bw + 2, 7);
      c.fillStyle = u.side === 'ally' ? '#6be28a' : '#ff6b6b'; c.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), 5);
      if (u.shield > 0) { c.fillStyle = '#7ec8ff'; c.fillRect(bx, by - 3, bw * Math.min(1, u.shield / u.maxHp), 3); }
      c.fillStyle = '#ffd23f'; c.fillRect(bx, by + 6, bw * (u.energy / 100), 2);
    }
  }
}
