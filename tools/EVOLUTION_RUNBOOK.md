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
