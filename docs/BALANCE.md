# Équilibrage

Tous les chiffres sont dans `src/core/balance.ts`. `npm run sim -- --days=90` fait jouer un bot (vraies fonctions du jeu,
combats simulés) selon 5 profils, et `npx tsx tools/ftue.ts` vérifie que les premières étapes sont gagnables avec 2-3 Hatchlets de départ.

## Intentions
- Zones 1-2 dans la première journée, zone 3 en 1-2 jours, zone 5 en ~1 semaine (jeu occasionnel).
- Zone 8 (boss final) en ~5 semaines pour un joueur occasionnel (3 sessions de 6 min par jour). Le boss final est un point de bascule :
  selon l'équipe obtenue, l'écart peut atteindre plusieurs semaines (voir « Casual + ads » ci-dessous qui n'y arrive pas en 90 jours sur cette graine).
- Les pubs et le VIP accélèrent, ils ne verrouillent aucun contenu. Les baies sont abondantes ; **le vrai rythme est donné par les œufs et leur temps d'incubation**,
  c'est donc là que portent l'œuf gratuit, l'accélération et le boost pub (baies ×2 et éclosion 1,5× plus rapide pendant 10 min).
- 7 niveaux d'étoiles : il faut 2^(n-1) Hatchlets de base pour une créature ★n. La rareté (×1 à ×3) est le levier long terme.

## Résultats de simulation (jour où chaque zone est terminée ; « --- » = pas en 90 jours)
Les profils simulés sont des **hypothèses de comportement**, pas des prévisions de revenus ni de rétention.
Une seule graine aléatoire : les écarts de quelques jours entre profils sont du bruit.

```text
=== Light (1x5min/day, no ads) — 90 jours ===
Zone cleared (jour):   1.3 |   3.3 |   5.3 |   8.3 |  17.3 |  31.3 |  46.3 |  78.3
Total: 545 combats (325 victoires), éclos 342, fusions 316 (chanceuses 21), nourris 255, ★max 6, gemmes 25
=== Casual (3x6min/day, no ads) — 90 jours ===
Zone cleared (jour):   0.3 |   0.5 |   1.5 |   3.3 |   4.5 |   9.3 |  17.7 |  33.3
Total: 2114 combats (1785 victoires), éclos 1506, fusions 1458 (chanceuses 108), nourris 314, ★max 7, gemmes 3
=== Casual + ads — 90 jours ===
Zone cleared (jour):   0.3 |   0.5 |   1.5 |   2.7 |   3.3 |  10.3 |  16.7 |  --- 
Total: 1570 combats (824 victoires), éclos 1613, fusions 1569 (chanceuses 104), nourris 285, ★max 7, gemmes 15
=== Engaged (5x10min/day, ads) — 90 jours ===
Zone cleared (jour):   0.3 |   0.4 |   0.7 |   0.8 |   1.7 |   3.8 |   7.5 |  12.8
Total: 6032 combats (5736 victoires), éclos 4147, fusions 4061 (chanceuses 280), nourris 354, ★max 7, gemmes 0
=== Casual + VIP — 90 jours ===
Zone cleared (jour):   0.3 |   0.5 |   0.7 |   1.5 |   2.3 |   4.5 |   9.5 |  17.5
Total: 2063 combats (1939 victoires), éclos 2673, fusions 2615 (chanceuses 167), nourris 392, ★max 7, gemmes 33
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
