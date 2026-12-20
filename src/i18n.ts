/** i18n minimal : les textes sources sont en anglais ; le français est un dictionnaire de remplacement. */
let lang: 'en' | 'fr' = 'en';

const FR: Record<string, string> = {
  'Battle': 'Combat', 'Team': 'Équipe', 'Hatch': 'Éclosion', 'Shop': 'Boutique', 'Quests': 'Quêtes',
  'Berries': 'Baies', 'Gems': 'Gemmes',
  'Settings': 'Réglages', 'Close': 'Fermer', 'Cancel': 'Annuler', 'OK': 'OK', 'Back': 'Retour',
  'Sound': 'Sons', 'Haptics': 'Vibrations', 'Language': 'Langue', 'Automatic': 'Automatique',
  'Restore purchases': 'Restaurer les achats', 'Privacy options': 'Options de confidentialité',
  'Reset save': 'Effacer la sauvegarde', 'Egg odds & pity': 'Cotes des œufs et pitié',
  'Reset all progress? This cannot be undone.': 'Effacer toute la progression ? Action irréversible.',
  'Preview build: ads and purchases are simulated.': 'Version aperçu : pubs et achats simulés.',
  'Welcome, Warden!': 'Bienvenue, Gardien !',
  'Hatch eggs, feed your Hatchlets, fuse twins to evolve them, and send your team of 4 to defend the Hollow. Battles are automatic!': 'Fais éclore des œufs, nourris tes Hatchlets, fusionne les jumeaux pour les faire évoluer et envoie ton équipe de 4 défendre le Hollow. Les combats sont automatiques !',
  'Let\'s go!': 'C\'est parti !',
  'Auto-advance': 'Avance auto', 'Speed': 'Vitesse', 'Auto team': 'Équipe auto',
  'Wandering loot': 'Butin d\'exploration', 'Collect': 'Récolter', 'Collect ×2': 'Récolter ×2',
  'Nothing yet': 'Rien pour l\'instant', 'away for': 'absent depuis', 'full!': 'plein !',
  '2× gains': 'Gains ×2', 'Watch an ad: 2× Berries + faster hatching, 10 min': 'Pub : Baies ×2 et éclosion plus rapide, 10 min', 'Boost active': 'Boost actif',
  'Hatch your first Hatchlet to start fighting!': 'Fais éclore ton premier Hatchlet pour combattre !',
  'Go to Hatchery': 'Aller à l\'éclosion',
  'Your team was defeated. Feed, fuse or change your team!': 'Ton équipe a été vaincue. Nourris, fusionne ou change d\'équipe !',
  'Victory!': 'Victoire !', 'First clear!': 'Première victoire !', 'Zone cleared!': 'Zone terminée !',
  'Leaf Egg': 'Œuf Feuille', 'Flame Egg': 'Œuf Flamme', 'Wave Egg': 'Œuf Vague', 'Spark Egg': 'Œuf Étincelle',
  'Element eggs': 'Œufs d\'élément', 'Element eggs only hatch Hatchlets of their element.': 'Les œufs d\'élément ne font éclore que des Hatchlets de leur élément.',
  'Wave': 'Vague', 'BOSS!': 'BOSS !', 'leaf': 'feuille', 'flame': 'flamme', 'wave': 'vague', 'spark': 'étincelle',
  'Locked': 'Verrouillé', 'Clear the boss of the previous zone': 'Bats le boss de la zone précédente',
  'Roster': 'Collection', 'Book': 'Livre', 'Auto-fuse all': 'Tout fusionner', 'Fuse': 'Fusionner',
  'Feed': 'Nourrir', 'Release': 'Relâcher', 'Add to team': 'Dans l\'équipe', 'Remove from team': 'Retirer de l\'équipe',
  'Level': 'Niveau', 'MAX LEVEL': 'NIVEAU MAX', 'Fuse to raise the cap': 'Fusionne pour monter le plafond',
  'Not enough Berries': 'Pas assez de baies', 'Not enough Gems': 'Pas assez de gemmes',
  'Roster full! Fuse or release Hatchlets.': 'Collection pleine ! Fusionne ou relâche des Hatchlets.',
  'Lucky fusion! Rarity up!': 'Fusion chanceuse ! Rareté en hausse !',
  'Fusion complete!': 'Fusion réussie !', 'No pair to fuse': 'Aucune paire à fusionner',
  'Release this Hatchlet?': 'Relâcher ce Hatchlet ?', 'It is in your team': 'Il est dans ton équipe',
  'Expand roster': 'Agrandir la collection',
  'Incubator': 'Incubateur', 'Ready!': 'Prêt !', 'Tap to hatch': 'Touche pour éclore', 'Empty': 'Vide',
  'Pick an egg to incubate': 'Choisis un œuf à incuber', 'Speed up (ad)': 'Accélérer (pub)', 'Skip with gems': 'Passer avec des gemmes',
  'Free egg (ad)': 'Œuf gratuit (pub)', 'Come back later': 'Reviens plus tard', 'Eggs': 'Œufs',
  'Plain Egg': 'Œuf simple', 'Shiny Egg': 'Œuf brillant', 'Starry Egg': 'Œuf étoilé',
  'Buy': 'Acheter', 'NEW!': 'NOUVEAU !', 'Unlock incubator': 'Débloquer un incubateur',
  'Pity': 'Pitié', 'Guaranteed Rare or better in': 'Rare ou mieux garanti dans', 'Guaranteed Epic or better in': 'Épique ou mieux garanti dans', 'eggs': 'œufs',
  'Rarity': 'Rareté', 'Common': 'Commun', 'Uncommon': 'Peu commun', 'Rare': 'Rare', 'Epic': 'Épique', 'Legendary': 'Légendaire',
  'Fusing two identical-rarity Hatchlets has a chance to raise rarity:': 'Fusionner deux Hatchlets de même rareté peut augmenter la rareté :',
  'Daily login': 'Connexion quotidienne', 'Daily missions': 'Missions quotidiennes', 'Daily chest': 'Coffre quotidien', 'Achievements': 'Succès',
  'Event': 'Événement', 'days left': 'jours restants', 'day left': 'jour restant', 'Claim': 'Réclamer', 'Claimed': 'Réclamé',
  'Complete all missions to open the chest': 'Termine toutes les missions pour ouvrir le coffre',
  'Day': 'Jour',
  'Hatch {n} eggs': 'Fais éclore {n} œufs', 'Fuse {n} pair of Hatchlets': 'Fusionne {n} paire de Hatchlets', 'Fuse {n} pairs of Hatchlets': 'Fusionne {n} paires de Hatchlets',
  'Feed Hatchlets {n} times': 'Nourris des Hatchlets {n} fois', 'Win {n} battles': 'Gagne {n} combats', 'Watch {n} reward video': 'Regarde {n} vidéo bonus',
  'Collect your wandering loot': 'Récolte ton butin d\'exploration', 'Buy {n} eggs': 'Achète {n} œufs',
  'Egg Whisperer': 'Chuchoteur d\'œufs', 'Fusion Fan': 'Fan de fusion', 'Snack Master': 'Maître du goûter', 'Meadow Defender': 'Défenseur de la prairie',
  'Explorer': 'Explorateur', 'Collector': 'Collectionneur', 'Shooting Star': 'Étoile filante', 'Purple Patch': 'Veine violette', 'Golden Touch': 'Toucher doré',
  'Grumble Tamer': 'Dompteur de Grumbles', 'Loyal Warden': 'Gardien fidèle', 'Helping Hand': 'Coup de main',
  'Berry Bonanza': 'Festin de baies', 'Egg Frenzy': 'Frénésie d\'œufs', 'Fusion Fever': 'Fièvre de fusion',
  '+50% Berries from battles': '+50 % de baies en combat', 'Eggs hatch twice as fast': 'Les œufs éclosent 2× plus vite', '+15% chance of a lucky fusion': '+15 % de chance de fusion chanceuse',
  'Starter Nest': 'Nid de départ', 'Egg Pack S': 'Pack d\'œufs S', 'Egg Pack M': 'Pack d\'œufs M', 'Egg Pack L': 'Pack d\'œufs L', 'VIP Pass': 'Pass VIP',
  '80 Gems': '80 gemmes', '450 Gems': '450 gemmes', '1000 Gems': '1000 gemmes',
  '100 gems + 3 Shiny Eggs + 1 Starry Egg + loot. One time only.': '100 gemmes + 3 œufs brillants + 1 œuf étoilé + butin. Une seule fois.',
  '5 Shiny Eggs': '5 œufs brillants', '12 Shiny Eggs + 1 Starry Egg': '12 œufs brillants + 1 œuf étoilé', '30 Shiny Eggs + 4 Starry Eggs': '30 œufs brillants + 4 œufs étoilés',
  'A small pouch of gems': 'Une petite bourse de gemmes', 'A sack of gems': 'Un sac de gemmes', 'A treasure chest of gems': 'Un coffre de gemmes',
  '+1 incubator, +50% Berries, 30 gems every day, 12h wandering. Monthly subscription, cancel anytime.': '+1 incubateur, +50 % de baies, 30 gemmes par jour, exploration 12 h. Abonnement mensuel, résiliable à tout moment.',
  'VIP active': 'VIP actif', 'Claim daily gems': 'Réclamer les gemmes du jour',
  'Subscriptions renew automatically until cancelled in your store account settings.': 'Les abonnements se renouvellent automatiquement jusqu\'à résiliation dans les réglages de ton compte du store.',
  'Purchase complete!': 'Achat réussi !', 'Purchase failed': 'Échec de l\'achat', 'Already owned': 'Déjà possédé',
  'Spend gems': 'Dépenser des gemmes', 'Offers': 'Offres', 'Egg packs': 'Packs d\'œufs', 'Gem packs': 'Packs de gemmes',
  'Ad not available right now': 'Pub indisponible pour le moment', 'Thanks!': 'Merci !',
  'Power': 'Puissance', 'Stage': 'Étape', 'Zone': 'Zone',
  'Guardian': 'Gardien', 'Striker': 'Attaquant', 'Mage': 'Mage', 'Healer': 'Soigneur',
  'Leaf beats Wave, Wave beats Flame, Flame beats Leaf.': 'Feuille bat Vague, Vague bat Flamme, Flamme bat Feuille.',
  'Hatched!': 'Éclos !', 'Saved': 'Sauvegardé',
};

export function setLang(l: 'auto' | 'en' | 'fr') {
  lang = l === 'auto' ? (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en' : l;
  document.documentElement.lang = lang;
}

export function t(text: string, vars?: Record<string, string | number>): string {
  let out = lang === 'fr' ? FR[text] ?? text : text;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
  return out;
}
