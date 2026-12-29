// Test de bout en bout (Playwright, navigateur headless) : node tests/e2e.mjs
// Variables : CHROME_PATH (chemin de Chrome/Chromium), SHOTS (dossier des captures), BASE_URL (sinon lance `vite preview`).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const SHOTS = process.env.SHOTS ?? '/tmp/shots';
mkdirSync(SHOTS, { recursive: true });
const PORT = 4173;
let server = null;
let base = process.env.BASE_URL;
if (!base) {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  base = `http://localhost:${PORT}/`;
  await new Promise((r) => setTimeout(r, 2500));
}

const results = [];
const check = (name, ok, extra = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` });
const S = (fn, arg) => page.evaluate(fn, arg);
const state = () => S(() => JSON.parse(JSON.stringify(window.__hh.s)));

try {
  await page.goto(base + '?debug=1');
  await page.waitForSelector('.tabbar .tab');
  check('language picker shown first', (await page.locator('.modal h2').first().innerText()).includes('Language'));
  await page.getByRole('button', { name: 'English' }).click();
  await page.waitForSelector('.modal h2:has-text("Welcome")');
  check('app boots, welcome modal shown', await page.locator('.modal h2').first().innerText() === 'Welcome, Warden!');
  await shot('01-welcome');
  await page.getByRole('button', { name: "Let's go!" }).click();

  // éclosion des 2 œufs de départ
  await S(() => window.__hh.advance(6000));
  await page.waitForSelector('.btn.pulse');
  await shot('02-hatchery-ready');
  for (let i = 0; i < 2; i++) {
    await page.locator('.btn.pulse').first().click();
    await page.waitForSelector('.reveal-info:not(.hidden)', { timeout: 6000 });
    if (i === 0) await shot('03-reveal');
    await page.locator('.reveal-info .btn').click();
    await page.waitForTimeout(150);
  }
  let s = await state();
  check('2 Hatchlets hatched', s.creatures.length === 2, `got ${s.creatures.length}`);
  check('team auto-filled', s.team.filter(Boolean).length === 2);

  // combat
  await page.locator('.tab[data-tab=home]').click();
  await page.waitForSelector('.battle-canvas');
  await page.waitForTimeout(500);
  await shot('04-battle-early');
  await S(() => { window.__hh.s.berries = 5000; window.__hh.ctx.refresh(); });
  await page.waitForFunction(() => window.__hh.s.stats.wins + window.__hh.s.stats.losses > 0, null, { timeout: 90000 });
  s = await state();
  check('auto-battle resolves a fight', s.stats.wins + s.stats.losses > 0, `wins=${s.stats.wins} losses=${s.stats.losses}`);
  await shot('05-battle-after');

  // fusion garantie : on injecte deux jumeaux
  await S(() => {
    const st = window.__hh.s;
    for (let i = 0; i < 2; i++) st.creatures.push({ id: st.nextId++, species: 'embit', rarity: 1, stars: 1, level: 1 });
    window.__hh.ctx.refresh();
  });
  await page.locator('.tab[data-tab=team]').click();
  await shot('06-team');
  await page.getByRole('button', { name: /Auto-fuse all/ }).click();
  s = await state();
  check('fusion produces a 2-star Hatchlet', s.creatures.some((c) => c.stars >= 2), JSON.stringify(s.creatures.map((c) => `${c.species}★${c.stars}`)));
  check('fusion tracked in stats', s.stats.merged >= 1);

  // nourrir via la fiche détail
  await page.locator('.grid .ccard').first().click();
  await page.waitForSelector('.detail');
  await shot('07-detail');
  await page.getByRole('button', { name: /^Feed/ }).click();
  s = await state();
  check('feeding raised a level', s.stats.fed >= 1, `fed=${s.stats.fed}`);
  // tutoriel terminé pendant qu'une fiche est ouverte : le cadeau attend qu'elle soit fermée
  await S(() => { window.__hh.s.stats.wins ||= 1; window.__hh.s.stats.hatched = Math.max(3, window.__hh.s.stats.hatched); });
  await page.waitForTimeout(800);
  const alone = (await page.locator('.modals .modal-back').count()) === 1 && (await page.locator('.detail').count()) === 1;
  await page.getByRole('button', { name: 'Close' }).last().click();
  await page.getByText('You know everything!').waitFor({ timeout: 5000 });
  check('tutorial gift waits for the open window', alone);
  await page.locator('.modal .btn.primary').click();

  // livre, boutique, quêtes, réglages
  await page.getByRole('button', { name: /^Book/ }).click();
  await shot('08-book');
  await page.locator('.tab[data-tab=shop]').click();
  await shot('09-shop');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /5,99|1,99/ }).first().click().catch(() => {});
  await page.locator('.tab[data-tab=quests]').click();
  await shot('10-quests');
  // une mission terminée + la connexion : « Claim all » est toujours proposé
  await S(() => { const g = window.__hh.s; for (const m of g.daily.missions) m.claimed = false; g.daily.missions[0].progress = 999; window.__hh.ctx.refresh(); });
  await page.getByRole('button', { name: /^Claim all/ }).click();
  await page.locator('.modal .btn.primary').click();
  s = await state();
  check('claim all takes login and mission', s.login.claimedDay === s.daily.day && s.daily.missions[0].claimed);

  // incubateurs : tout remplir puis tout éclore
  await S(() => { window.__hh.s.incubators = window.__hh.s.incubators.map(() => null); window.__hh.s.eggs.plain = 5; window.__hh.ctx.refresh(); });
  const before = (await state()).creatures.length;
  await page.locator('.tab[data-tab=hatch]').click();
  await page.getByRole('button', { name: /^Fill all/ }).click();
  // œufs prêts sans avancer l'horloge (sinon l'écran « Bon retour » s'ouvre, à juste titre)
  await S(() => { const g = window.__hh.s; for (const i of g.incubators) if (i) { i.startedAt = 0; i.readyAt = 1; } window.__hh.ctx.refresh(); });
  await page.getByRole('button', { name: /^Hatch all/ }).click();
  await shot('10b-hatch-all');
  await page.locator('.modal .btn.primary').click();
  s = await state();
  s = await state();
  check('fill all + hatch all', s.creatures.length >= before + 2, `${before} -> ${s.creatures.length}`);

  // Refuge : une expédition part et revient ; profil : le nom est gardé
  await S(() => { const g = window.__hh.s; g.cleared = 12; for (let i = 0; i < 3; i++) g.creatures.push({ id: g.nextId++, species: 'mossbun', rarity: 0, stars: 1, level: 1 }); window.__hh.ctx.refresh(); });
  await page.locator('.tab[data-tab=home]').click();
  await page.getByRole('button', { name: /Refuge/ }).click();
  await page.getByRole('button', { name: 'Choose' }).first().click();
  await page.getByRole('button', { name: 'Set off!' }).click();
  await S(() => { window.__hh.s.expeditions[0].endAt = 1; window.__hh.ctx.refresh(); });
  await page.locator('.exp .btn.primary').first().click();
  await page.locator('.modal .btn.ghost').click();
  s = await state();
  check('expedition brings loot back', s.stats.expeditions === 1 && !s.creatures.some((c) => c.away));
  await page.locator('.topbar .avatar').click();
  await page.getByRole('button', { name: 'Change name' }).click();
  await page.locator('.name-input').fill('Adri');
  await page.locator('.name-input').press('Enter');
  await page.getByRole('button', { name: 'Close' }).last().click();
  check('profile name saved', (await state()).profile.name === 'Adri');
  await page.getByRole('button', { name: /Adventure/ }).click();

  // pub simulée : œuf gratuit
  await page.locator('.tab[data-tab=hatch]').click();
  const eggsBefore = (await state()).eggs.plain;
  await page.getByRole('button', { name: /Free egg/ }).click();
  await page.waitForSelector('.ad-sim');
  await shot('11-ad-sim');
  await page.waitForSelector('.ad-sim', { state: 'detached', timeout: 8000 });
  s = await state();
  check('rewarded ad grants a free egg', s.eggs.plain === eggsBefore + 1);

  // réglages
  await page.locator('.gear').click();
  await shot('12-settings');
  await page.getByRole('button', { name: 'Close' }).last().click();

  // persistance
  await S(() => window.dispatchEvent(new Event('pagehide')));
  const count = (await state()).creatures.length;
  await page.reload();
  await page.waitForSelector('.tabbar .tab');
  s = await state();
  check('save persists across reload', s.creatures.length === count && count > 0, `count=${count}`);

  // temps : idle + nouveau jour
  await S(() => { window.__hh.s.cleared = 12; window.__hh.advance(3 * 3600 * 1000); });
  await page.locator('.tab[data-tab=home]').click();
  await shot('13-home-idle');
  const idleText = await page.locator('.idle').innerText();
  check('wandering loot accumulates after 3h away', /\d/.test(idleText) && !/Wandering loot/.test(idleText), idleText.replace(/\n/g, ' | '));

  check('no console/page errors', errors.length === 0, errors.slice(0, 3).join(' || '));
} catch (e) {
  check('test run completed', false, String(e));
  await shot('zz-failure').catch(() => undefined);
} finally {
  await browser.close();
  server?.kill();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
