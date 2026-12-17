# Hatchlet Hollow

Jeu mobile de **collection et fusion de créatures** en style chibi : on fait éclore des œufs, on nourrit des bébés monstres (les *Hatchlets*),
on fusionne les doublons pour les faire évoluer (★1 → ★7), puis une équipe de 4 combat automatiquement des vagues dans 8 zones.

- HTML5 Canvas + Vite + TypeScript strict, empaqueté avec **Capacitor** (Android d'abord, iOS ensuite).
- Pub récompensée **AdMob** avec consentement **UMP** ; achats intégrés et abonnement VIP via **RevenueCat**.
- Aperçu navigateur : GitHub Pages (pubs et achats **simulés**). Build APK : GitHub Actions.
- `appId` : `com.norbeo.hatchlethollow`

Documents : [GDD](docs/GDD.md) · [Équilibrage](docs/BALANCE.md) · [Liste des visuels Canva](docs/ART_LIST.md)

## Démarrage rapide
```bash
npm ci
npm run dev            # http://localhost:5173  (ajouter ?debug=1 pour exposer window.__hh : état + avance du temps)
npm run test           # types + logique + build + test navigateur headless (Playwright)
npm run sim -- --days=90   # simulation d'équilibrage
```
Pour Playwright en local : `CHROME_PATH=/chemin/vers/chrome npm run test:e2e` (ou `npx playwright install chromium`).
Galerie de contrôle des visuels : `http://localhost:5173/#gallery`.

## Structure
```
src/core/      Logique pure, sans DOM (testable, simulable) : balance.ts (TOUS les chiffres), data.ts, actions.ts, battle.ts…
src/render/    Canvas : art.ts (sprites, variantes de rareté, accessoires d'évolution), battleView.ts
src/ui/        Écrans DOM (accueil, équipe, éclosion, boutique, quêtes), widgets, icônes dessinées en code
src/services/  ads.ts (AdMob + UMP), iap.ts (RevenueCat), storage, audio, haptics — chacun a une version « navigateur » simulée
tools/         sim.ts (équilibrage), ftue.ts (démarrage), slice-sheet.mjs (découpe des feuilles Canva)
tests/         core.test.ts (logique), e2e.mjs (Playwright)
```
L'état du jeu est un objet JSON (`GameState`) ; toutes les actions prennent `now` en paramètre, ce qui rend la simulation et les tests déterministes.

## Illustrations
Sans fichier, le jeu dessine des créatures procédurales (déjà jouable). Pour utiliser les images Canva, déposer des PNG transparents dans `public/art/` :
`creatures/<espece>.png` (8), `enemies/<grumblin|spitto|rumblo|grumblord>.png`, `eggs/<plain|shiny|starry>.png`, `bg.png`, `logo.png`.
Les variantes de rareté sont recolorées par code, les formes ★ ajoutent nœud, écharpe, ailes, couronne et aura par-dessus le même sprite.
Pour découper une feuille 2×2 générée sur fond magenta :
`node tools/slice-sheet.mjs creatures_a.png public/art/creatures 2 2 sproutle,mossbun,embit,cinderpuff`

## Mise en production (Android)
1. **AdMob** : créer l'app, une pub *récompensée*, puis un message de consentement RGPD (Confidentialité et messagerie). Renseigner l'ID d'application dans
   `android/app/src/main/AndroidManifest.xml` et l'ID de bloc dans `.env.local` (`VITE_ADMOB_REWARDED_ANDROID`, `VITE_ADMOB_TESTING=false`). Jusqu'à là, ce sont les ID de **test** Google.
2. **RevenueCat** : projet + app Android, importer les produits `starter_nest`, `egg_pack_s/m/l`, `gems_80/450/1000` (consommables / non-consommable) et `vip_monthly` (abonnement),
   créer l'entitlement `vip`, copier la clé SDK publique dans `VITE_RC_ANDROID_KEY`.
3. **Play Console** : déclarer la publicité (ID publicitaire), la section Sécurité des données, le public cible (13+ recommandé, voir ci-dessous), la politique de confidentialité
   (`public/privacy.html`, **modèle à compléter**, publiée sur GitHub Pages).
4. **Signature** : générer un keystore, ajouter les secrets GitHub `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`
   (+ `VITE_ADMOB_REWARDED_ANDROID`, `VITE_RC_ANDROID_KEY`, variable `VITE_ADMOB_TESTING=false`). Le workflow produit alors un AAB signé.
5. Remplacer les icônes Android (`android/app/src/main/res/mipmap-*`) par celle de l'app (visuel V7).

Workflows : `.github/workflows/pages.yml` (déploie `dist/` sur GitHub Pages) et `android.yml` (typecheck, simulation, APK debug, AAB/APK release si keystore).
Activer Pages : *Settings → Pages → Source : GitHub Actions*.

## iOS (plus tard)
`npm i @capacitor/ios@8 && npx cap add ios` (Xcode/macOS requis, ou runner macOS). Ajouter `GADApplicationIdentifier`, `NSUserTrackingUsageDescription` et les SKAdNetwork
dans `Info.plist`, appeler `AdMob.requestTrackingAuthorization()` avant l'initialisation, clé RevenueCat iOS, produits App Store Connect.

## Points de conformité à vérifier (ce n'est pas un avis juridique)
- **Cotes des œufs** affichées en jeu (Réglages, Éclosion, Boutique) — obligatoire sur les deux stores. Compteurs de pitié visibles.
- **Consentement UMP** au premier lancement dans l'EEE/UK ; bouton « Privacy options » dans les Réglages quand Google l'exige.
- **Public cible** : le style mignon peut attirer des enfants ; si l'app est déclarée « destinée aux enfants », AdMob et les achats doivent suivre les règles Families (autres contraintes). Ici : 13+.
- **Auto-entrepreneur** : déclarer les revenus des stores (BNC/BIC selon activité) ; vérifier TVA et mentions légales dans les fiches des stores.
- Abonnement VIP : textes de renouvellement et de résiliation affichés (boutique) ; la gestion se fait dans le store.
- Aucune promesse de revenus : la simulation est un outil de réglage du rythme de jeu, pas une prévision.

## Limites connues
- Le build Android n'a pas pu être compilé dans l'environnement de création (pas de SDK Android) : il est vérifié par le workflow GitHub Actions.
- Pas de musique, notifications locales ni sauvegarde cloud (pistes : `@capacitor/local-notifications` pour « œuf prêt »).
- Langues : anglais et français (`src/i18n.ts`).
