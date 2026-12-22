# Génération des évolutions (tâche planifiée)

Source unique : `tools/evolutions.json` (88 monstres, 11 planches, prompts déjà écrits).

Règles :
1. Prendre la première planche dont `status` = `todo`. Générer UNE image Canva (generate-image, aspectRatio de la planche, prompt tel quel).
2. Si Canva répond « cooling down » : s'arrêter, ne pas réessayer, attendre la prochaine exécution.
3. Succès : mettre `status` = `generated` et noter le lien « Open generated image » dans le champ `link` de la planche, puis mettre à jour `docs/IMAGES.md`. Commit + push.
4. Ne jamais générer deux planches dans la même exécution si la première vient d'échouer ; sinon enchaîner tant que Canva répond.
5. Les originaux haute résolution sont téléchargés par l'utilisateur ; l'intégration (slice 4x2 -> public/art/creatures/<id>.png) se fait ensuite avec `tools/slice-sheet.mjs`.

## Intégration (important)
- Découper avec `node tools/slice-sheet.mjs <planche> <dossier> <cols> <lignes> <noms>` (V2 : par composantes connexes, ne coupe plus rien et retire l'ombre au sol).
- Il avertit « ATTENTION : n sprites détectés pour m noms » si deux sprites se touchent : vérifier visuellement dans ce cas.
- Puis `node tools/optimize-art.mjs` (PNG -> WebP) avant de commiter.
- Sens en combat : contrôler chaque sprite et ajouter à `FACES_LEFT` (src/render/art.ts) toute créature tournée vers la gauche ; un ennemi tourné vers la droite va dans `FACES_RIGHT`. Les deux camps doivent se faire face.
- Découpe : 7e argument = noms sans violet à nettoyer à fond, `=nom` = monstre de la couleur du fond dont on rebouche les trous. Toujours contrôler sur fond vert.

## Sprites retouchés à la main (22/12) : NE PAS les écraser en redécoupant
gloweel (doublure du ventre retirée), lanternail (yeux du visage retirés), pyrogecko (noir et jaune), plasmaw (violet), et halos roses nettoyés sur leviatide, tidalune, harvestling, steamlord, glowstag, solarcrown, wildfirex, thornlord, fluffcloud, angelbun, pyreleaf, blizzardpuff, infernyx, worldoak.
prismoose : découper avec « =prismoose ». V37 (E7) : NOTEXT=1. V30 est maintenant la planche L ; les légendaires sont dans V29.
- V4 = nouveaux ennemis de boue (22/12, l'utilisateur remplace les anciens fichiers par les nouveaux sous le même nom).
- V1 = les 8 premières espèces redessinées (planche 4x2 ; V2 est obsolète). Goutte de sproutle et fumée de cinderpuff retouchées.
- V2 = les 8 espèces suivantes redessinées (sporlet à pricklit), avec =cactot,=axoloo,=pricklit,=finnlet ; V11 et V12 sont obsolètes. Bulle d'axoloo retouchée.
