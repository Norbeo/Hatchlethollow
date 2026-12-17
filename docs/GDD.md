# Hatchlet Hollow — GDD simplifié

## Pitch
Dans le Hollow, un archipel de prairies flottantes, des œufs éclosent en **Hatchlets** (bébés monstres chibi).
On les nourrit, on fusionne les doublons pour les faire évoluer, on forme une équipe de 4 qui combat toute seule
des vagues de **Grumbles** (esprits de boue grognons) dans 8 zones à débloquer.

## Boucle principale
1. **Éclore** : œufs (Plain / Shiny / Starry) dans 2 incubateurs (+1 VIP). Timers 3 min / 20 min / 2 h.
2. **Nourrir** : les baies (Berries) montent le niveau d'une créature (plafond = 10 × étoiles).
3. **Fusionner** : 2 créatures de même espèce et même nombre d'étoiles → 1 créature ★+1 (max ★5).
   Rareté du résultat = la plus haute des deux ; 2 raretés identiques : 10 % de chance de monter d'un cran.
4. **Combattre** : équipe de 4, combat automatique, 3 vagues par étape, 10 étapes par zone, boss à l'étape 10.
5. **Récoltes** : baies, œufs, gemmes (premier passage, boss, missions, succès, collection).
6. **Idle** : l'équipe « vagabonde » hors ligne (plafond 8 h, 12 h VIP) ; pub = ×2.

## Créatures (8 modèles → 40 variantes → 5 formes)
| Espèce | Élément | Rôle |
|---|---|---|
| Sproutle | Leaf | Guardian (tank, provoque) |
| Mossbun | Leaf | Healer |
| Embit | Flame | Striker |
| Cinderpuff | Flame | Mage (dégâts de zone) |
| Drippo | Wave | Guardian |
| Bubblin | Wave | Mage |
| Zapkin | Spark | Striker |
| Glimmoth | Spark | Healer |

Triangle élémentaire : Leaf > Wave > Flame > Leaf (×1,25 / ×0,8). Spark est neutre.

**Raretés** : Common, Uncommon, Rare, Epic, Legendary → variante de teinte (décalage de hue, saturation, lueur) calculée en code.
**Évolution** : ★1–★5 → échelle + accessoires dessinés en code (nœud, pousse, ailes, couronne + aura).
Donc 8 illustrations de base suffisent pour 40 variantes × 5 formes.

## Zones (8 × 10 étapes)
Sunny Meadow, Mushroom Grove, Crystal Creek, Ember Canyon, Frostbell Hills, Candy Marsh, Starlit Dunes, Cloud Kingdom.
Une zone se débloque en battant le boss de la précédente. Ennemis : 4 modèles (Grumblin, Spitto, Rumblo, Grumblord) teintés par zone.

## Économie
- **Berries** (douce) : nourrir, œufs Plain. **Gems** (premium) : œufs Shiny/Starry, incubateur, capacité, accélérations.
- Cotes d'éclosion affichées en jeu (écran « Odds ») ; compteur de pitié : Shiny ≥ Rare tous les 12, Starry ≥ Epic tous les 10.
- Pub récompensée : œuf bonus (cooldown), accélération d'incubation, ×2 gains de combat/idle. Aucune pub forcée.
- Achats : packs d'œufs, packs de gemmes, Starter Nest (unique), **VIP Pass** (abonnement : +1 incubateur, +50 % baies, 30 gemmes/jour, idle 12 h).

## Méta
- 4 missions quotidiennes (tirées d'un pool, graine = date) + coffre si toutes faites.
- 20+ succès à paliers. Calendrier de connexion 7 jours.
- Événements : rotation de 4 jours (Berry Bonanza, Egg Frenzy, Fusion Fever) avec modificateur et objectif récompensé.
- Livre de collection : 40 entrées, bonus par espèce complète.

## Équilibrage cible (vérifié par `npm run sim`)
- Zone 1 terminée en < 30 min de jeu ; zone 3 jour 2-3 ; zone 8 en ~4-6 semaines sans payer.
- Les pubs accélèrent d'environ 25-40 % sans casser la progression ; les achats accélèrent sans verrouiller le contenu.

## Conformité (à vérifier par le développeur, pas un avis juridique)
Cotes affichées, consentement UMP (RGPD), pas de ciblage enfants (audience 13+ à déclarer), politique de confidentialité (`docs/PRIVACY.md`, modèle).
