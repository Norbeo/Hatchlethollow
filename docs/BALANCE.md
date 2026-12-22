# Équilibrage

Tous les chiffres sont dans `src/core/balance.ts`. `npm run sim -- --days=90` fait jouer un bot (vraies fonctions du jeu,
combats simulés) selon 5 profils, et `npx tsx tools/ftue.ts` vérifie que les premières étapes sont gagnables avec 2-3 Hatchlets de départ.

## Règle de fusion
À la main, deux Hatchlets de **mêmes étoiles** fusionnent, quel que soit leur élément (★3 : forme évoluée, ★5 : forme finale ; voir `fusionResult`). « Tout fusionner » reste limité au même élément et ne touche jamais aux légendaires. Croissance des ennemis : 1,075 par étape (1,08 bloquait 4 parties simulées sur 18 au dernier boss, contre 1 maintenant ; 6 graines, 60 jours, hors profil « Light »).

## Intentions
- Zones 1-2 dans la première journée, zone 3 en 1-2 jours, zone 5 en ~1 semaine (jeu occasionnel).
- Zone 8 (boss final) en 2 à 6 semaines selon l'implication ; le boss de zone 8 est un point de bascule (le profil « Casual » sans pub ne le passe pas en 90 jours sur cette graine).
- Les pubs et le VIP accélèrent, ils ne verrouillent aucun contenu. Les baies sont abondantes ; **le vrai rythme est donné par les œufs et leur temps d'incubation**,
  c'est donc là que portent l'œuf gratuit, l'accélération et le boost pub (baies ×2 et éclosion 1,5× plus rapide pendant 10 min).
- 7 niveaux d'étoiles : il faut 2^(n-1) Hatchlets de base pour une créature ★n. La rareté (×1 à ×3) est le levier long terme.

## Résultats de simulation (jour où chaque zone est terminée ; « --- » = pas en 90 jours)
Les profils simulés sont des **hypothèses de comportement**, pas des prévisions de revenus ni de rétention.
Une seule graine aléatoire : les écarts de quelques jours entre profils sont du bruit.

```text
=== Light (1x5min/day, no ads) — 90 jours ===
Zone cleared (jour):   1.3 |   2.3 |   2.3 |   6.3 |  12.3 |  22.3 |  38.3 |  --- 
Total: 756 combats (417 victoires), éclos 350, fusions 333 (chanceuses 17), nourris 680, ★max 7, baies gagnées 38769162, gemmes 17
=== Casual (3x6min/day, no ads) — 90 jours ===
Zone cleared (jour):   0.5 |   0.7 |   1.3 |   2.5 |   4.7 |  10.3 |  13.7 |  --- 
Total: 1388 combats (732 victoires), éclos 1245, fusions 1215 (chanceuses 59), nourris 295, ★max 7, baies gagnées 99791764, gemmes 11
=== Casual + ads — 90 jours ===
Zone cleared (jour):   0.5 |   0.5 |   1.3 |   2.7 |   3.5 |   5.7 |   9.5 |  16.7
Total: 1648 combats (1524 victoires), éclos 1740, fusions 1702 (chanceuses 107), nourris 276, ★max 7, baies gagnées 284623116, gemmes 0
=== Engaged (5x10min/day, ads) — 90 jours ===
Zone cleared (jour):   0.3 |   0.4 |   0.4 |   0.8 |   1.3 |   3.3 |   4.5 |   8.7
Total: 3724 combats (3527 victoires), éclos 3542, fusions 3474 (chanceuses 208), nourris 285, ★max 7, baies gagnées 356201612, gemmes 28
=== Casual + VIP — 90 jours ===
Zone cleared (jour):   0.3 |   0.5 |   0.7 |   1.3 |   2.3 |   4.3 |   5.5 |  11.5
Total: 2151 combats (2053 victoires), éclos 2679, fusions 2627 (chanceuses 195), nourris 362, ★max 7, baies gagnées 551442468, gemmes 30
```

## Démarrage (équipe de 2-3 Hatchlets Plain niveau 1, taux de victoire par étape)

```text
Équipe de 2 (œufs Plain, niveau 1) — taux de victoire par étape : 1:100%  2:91%  3:63%  4:36%  5:16%  6:6%  7:2%  8:0%
Équipe de 3 (œufs Plain, niveau 1) — taux de victoire par étape : 1:100%  2:99%  3:96%  4:78%  5:73%  6:34%  7:31%  8:13%
```

## Points de réglage
| Levier | Fichier / clé | Effet |
|---|---|---|
| Difficulté globale | `enemyScale`, `enemyAtkScale` (1,075^étape) | Plus haut = plus long |
| Puissance des fusions | `starMult` | Valeur des ★ |
| Coût de nourrissage | `feedGrowth`, `feedBase` | Sink de baies |
| Débit d'œufs | `eggs.*.seconds`, `adSpeedFraction`, `boostHatchMult` | Rythme de collection |
| Taux d'éclosion | `odds`, `pityShiny`, `pityStarry` | Cotes affichées dans le jeu |
| Idle | `idleFactor`, `idleCapHours*` | Gains hors-ligne |

## Tour, ascension, éléments et boss (22/12)
- **Tour infinie** : ouverte à 20 étapes. Difficulté = étape 14 + 0,6 par étage jusqu'à l'étage 100, puis + 0,2. Bonus permanent +2 % PV/ATK tous les 10 étages.
- **Ascension** : ★7 + ★7 = ★7 +1 (+10 % PV/ATK chacune, sans limite). Sans elle, la Tour plafonnait à l'étage ~138 dès le 14e jour.
- Simulation (graine 2) : profil « Engaged » étage ~199 à J14, ~229 à J30, ~279 à J90 ; « Casual + ads » ~109 à J14, ~189 à J30, ~229 à J90.
- **Éléments** en boucle : étincelle > vague > flamme > feuille > étincelle (+25 % / -20 %).
- **Boss** : statistiques et attaque spéciale propres à chacun (`BOSS_SKILLS`).
