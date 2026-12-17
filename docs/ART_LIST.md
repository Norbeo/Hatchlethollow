# Liste des visuels Canva (7 images) — en attente du « Go »

Règle : UNE image à la fois, uniquement après « Go ». Pas de nouvelle tentative d'une approche qui a déjà échoué.

**Style commun (préfixe de tous les prompts)** :
`Cute chibi kawaii game art, soft thick dark-plum outline, flat bright pastel colors with gentle cel shading, huge glossy eyes, rosy cheeks, tiny rounded bodies, clean mobile-game style, no text.`

Les fonds « magenta » sont retirés par un script (chroma key) puis les feuilles sont découpées en sprites individuels (`tools/slice-sheet.mjs`).

| # | Fichier cible | Contenu | Ratio |
|---|---|---|---|
| V1 | creatures_a | Sproutle, Mossbun, Embit, Cinderpuff (grille 2×2) | carré |
| V2 | creatures_b | Drippo, Bubblin, Zapkin, Glimmoth (grille 2×2) | carré |
| V3 | eggs | 3 œufs : Plain, Shiny, Starry (une ligne) | 3:2 |
| V4 | enemies | Grumblin, Spitto, Rumblo, Grumblord (2×2) | carré |
| V5 | background | Prairie unique, teintée en code pour les 8 zones | 3:4 |
| V6 | logo | Logo « Hatchlet Hollow » | 3:2 |
| V7 | icon | Icône d'app 1024 | carré |

## Prompts
**V1** — `[STYLE] Character sheet, 2x2 grid, four different baby monster creatures, each fully inside its own cell with wide empty margins, front three-quarter view, full body, same size. Top-left: Sproutle, a round green blob with a tiny leaf sprout on its head, sturdy and sleepy. Top-right: Mossbun, a fluffy mossy-green bunny with long soft ears, gentle smile. Bottom-left: Embit, an orange fire cub with a small flame tuft on its head, energetic grin. Bottom-right: Cinderpuff, a round red-orange puffball with glowing ember cheeks and tiny arms. Flat solid pure magenta #FF00FF background, no ground shadow, no text.`

**V2** — `[STYLE] Character sheet, 2x2 grid, four different baby monster creatures, each fully inside its own cell with wide empty margins, front three-quarter view, full body, same size and same art style as a matching set. Top-left: Drippo, a sturdy blue water-drop creature with a little shell cap. Top-right: Bubblin, a cyan bubbly jelly creature with floating bubbles. Bottom-left: Zapkin, a yellow spark pup with lightning-bolt ears. Bottom-right: Glimmoth, a lilac fluffy moth with feathery antennae and tiny sparkling wings. Flat solid pure magenta #FF00FF background, no ground shadow, no text.`

**V3** — `[STYLE] Three cute monster eggs in one row with wide margins, front view, each fully visible. Left: Plain egg, cream with soft green spots. Middle: Shiny egg, pastel pink and aqua swirls with sparkles. Right: Starry egg, deep indigo with golden stars and a soft glow. Flat solid pure magenta #FF00FF background, no text.`

**V4** — `[STYLE] Character sheet, 2x2 grid, four grumpy but still cute mud spirit enemies, each fully inside its cell with wide margins, same style as a set, desaturated brown-gray mud colors so they can be tinted later. Top-left: Grumblin, small round mud blob with angry eyebrows and stubby horns. Top-right: Spitto, thin mud imp with a wide mouth spitting a mud ball. Bottom-left: Rumblo, big chunky rock-mud brute with tiny angry eyes. Bottom-right: Grumblord, large boss mud king with a crooked mud crown and fangs. Flat solid pure magenta #FF00FF background, no text.`

**V5** — `[STYLE] Side-view scenic game background, enchanted floating-island meadow, pastel sky with fluffy clouds, rolling hills, a giant friendly tree in the distance, bottom 35 percent is a calm flat grassy ground strip with nothing on it, no characters, no text, soft depth, bright and cheerful.`

**V6** — `[STYLE] Game logo with the words "Hatchlet Hollow" in chunky bubbly cream letters with a dark plum outline, a tiny cracked egg and a baby monster peeking out, decorative sparkles. Flat solid pure magenta #FF00FF background.`

**V7** — `[STYLE] Square mobile app icon, a happy baby monster hatching out of a cracked pastel egg, bright sunny gradient background with sparkles, bold simple composition readable at small size, rounded-friendly look, no text.`

## Intégration après génération
1. Exporter chaque image Canva en PNG, la placer dans `art-src/` (non versionné).
2. `node tools/slice-sheet.mjs art-src/creatures_a.png public/art/creatures 2 2 sproutle,mossbun,embit,cinderpuff`
   (idem `creatures_b` → `drippo,bubblin,zapkin,glimmoth` ; `enemies` → `grumblin,spitto,rumblo,grumblord` dans `public/art/enemies` ; `eggs` en 3×1 → `plain,shiny,starry` dans `public/art/eggs`).
3. `bg.png` et `logo.png` directement dans `public/art/`. L'icône V7 sert à régénérer les `mipmap-*` Android.
4. `npm run dev` puis `/#gallery` pour contrôler toutes les variantes (le code recolore et ajoute les accessoires).
