/** Contrôle du démarrage : une équipe de 2-3 Hatchlets issus d'œufs Plain doit gagner les premières étapes. */
import { simulateBattle } from '../src/core/battle';
import { rollEgg, autoTeam, teamCreatures } from '../src/core/actions';
import { makeRng } from '../src/core/rng';
import { migrate } from '../src/core/state';

const N = 300;
for (const size of [2, 3]) {
  const wins = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < N; k++) {
    const s = migrate(null, 0); const r = makeRng(k + 1);
    for (let i = 0; i < size; i++) s.creatures.push(rollEgg(s, 'plain', r));
    autoTeam(s);
    const team = teamCreatures(s);
    for (let st = 0; st < wins.length; st++) if (simulateBattle(team, st, k).win) wins[st]++;
  }
  console.log(`Équipe de ${size} (œufs Plain, niveau 1) — taux de victoire par étape :`, wins.map((w, i) => `${i + 1}:${Math.round((w / N) * 100)}%`).join('  '));
}
