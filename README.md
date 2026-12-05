# Aylina Is Cooking — carnet culinaire

**Local portion arithmetic · Recipe ideas · Local favorites**

## Maintenance — 2 décembre 2026

- [CI HTML réussie](https://github.com/Nikoju1977/aylina-is-cooking/actions/runs/46539964042) et [publication Pages réussie](https://github.com/Nikoju1977/aylina-is-cooking/actions/runs/46539962152) au commit `1588912`.
- Ces contrôles ne valident pas médicalement les recettes, allergènes, indices glycémiques ou valeurs nutritionnelles. Ne pas utiliser pour calculer des doses de traitement. Les ingrédients et traces doivent être vérifiés individuellement.

- Maintenance : [AutoCoder Studio Niko](https://github.com/Nikoju1977/AutoCoder-Studio-Niko), audit public et propositions soumises à validation.

## État actuel — correction P0

Le [commit source](https://github.com/Nikoju1977/aylina-is-cooking/commit/c25e48bdf50a7f6b8eb6e9f7879b363a3d80e3e0) retire les entrées et sorties de calcul d'insuline. Les glucides par portion sont calculés sur des quantités finies non négatives et un nombre entier positif de portions. Les résultats sont invalidés à la modification des entrées. Le chef IA distant et la dictée sont suspendus ; aucun nouvel appel Mistral ni profil d'enfant n'est proposé. Les favoris existants sont affichés comme texte non fiable, non comme HTML ; suppression volontaire de l'ancien profil et de sa clé disponible.

```mermaid
flowchart LR
 Input[Food quantities] --> Arithmetic[Portion arithmetic]
 Ideas[Local dessert ideas] --> Favorites[Local text favorites]
```

Les favoris peuvent rester en stockage local non chiffré. Les anciennes données de profil ne sont pas automatiquement effacées. Ne pas saisir de données sensibles. Vérifier les recettes, ingrédients et allergènes. Aucune validation médicale. Voir les CI pour les preuves techniques par révision.

## Chef local et recettes

Quatre recettes proposées avec quantités, étapes et allergènes à vérifier ; choix par catégorie sans service IA. Les recettes n'ont pas été testées en cuisine. En cas d'échec de stockage, les favoris restent en mémoire de session avec avertissement explicite. Les favoris existants ne sont pas effacés.

## English overview

Local culinary portion arithmetic and dessert ideas. Insulin calculations have been removed, remote AI and dictation paused, and favorites rendered as text. Legacy profile removal is voluntary. See CI for source and fixture checks.

[Notice de droits](LICENSE.md).

## Historique

Les constats antérieurs sont conservés dans l'historique Git du README. Les licences existantes restent inchangées.

## Données alimentaires

Anses. 2025. Table de composition nutritionnelle des aliments Ciqual 2025. https://doi.org/10.57745/RDMHWY — licence ouverte Etalab 2.0. Projection locale des 3 484 aliments, glucides et sucres pour 100 g. Les traces et valeurs qualifiées ou manquantes restent inconnues, jamais zéro. Le fichier source est contrôlé par son MD5 officiel. Le profil d'exclusions est uniquement en mémoire de session ; il ne certifie pas la sécurité allergénique. Les recettes restent indicatives et non testées. Aucun calcul de dose.

## Produits emballés — Open Food Facts

Source : https://world.openfoodfacts.org/ — base sous ODbL 1.0, https://world.openfoodfacts.org/terms-of-use. Consultation ponctuelle de la fiche par code-barres, distincte du catalogue Ciqual, sans fusion de bases, sans images ni stockage des résultats OFF. Seul le code-barres et les métadonnées réseau ordinaires sont envoyés ; le profil et les quantités restent dans le navigateur. Les informations contributives sont potentiellement incomplètes ou obsolètes. Les alertes ne valent jamais certification d'absence. Le calcul nécessite de confirmer valeurs et unité (100 g ou 100 ml) sur l'emballage. Scan natif BarcodeDetector selon navigateur, saisie manuelle toujours disponible. Aucun calcul de dose.

## Laboratoire culinaire

Sept familles originales avec variantes, calcul Ciqual et profil d'exclusion indicatif. Bibliothèque de liens externes (Wikilivres CC BY-SA, Gutenberg, Escoffier, Farmer) : aucun texte de livre copié, aucune source externe approuvée pour allergies. Modèle local facultatif via copier-coller d'un prompt et réponse JSON strictement limitée aux options autorisées ; aucun modèle embarqué. Recettes non testées en cuisine.

### Inspirations open source (sans code repris)

[Grocy](https://github.com/grocy/grocy) (MIT), [recipe-scrapers](https://github.com/hhursev/recipe-scrapers) (MIT), [Cooklang](https://github.com/cooklang/cooklang-rs) (MIT), [Mealie](https://github.com/mealie-recipes/mealie) et [KitchenOwl](https://github.com/TomBursch/kitchenowl) (AGPL). Liste de courses indicative dérivée des ingrédients sélectionnés, en excluant les noms exacts saisis dans le placard. Aucun fork ou import de code tiers revendiqué.

## Interface Studio

Huit modes : accueil, chef, recettes, nutrition, scanner, profil, favoris, bibliothèque. Navigation responsive, thème clair/sombre local, aucun chargement de police distante. Les fonctions de calcul et les garde-fous existants sont conservés. Captures Chromium et tests de navigation dans la CI ; pas de validation sur appareil physique.

### Index et charge glycémiques

Saisie manuelle d'une mesure documentée pour le même aliment et la même préparation, sur l'échelle glucose=100. CG=IG×glucides disponibles de la portion/100. Sources : https://glycemicindex.com/faqs/ et https://glycemicindex.com/2021/11/how-to-enjoy-a-moderate-glycemic-load-diet/. Aucun IG inventé, aucune base IG copiée, aucune décision thérapeutique. Recherche des recettes, illustrations génériques et rappel des exclusions.

## Sécurité et confidentialité

CSP HTML : scripts locaux uniquement, aucun JS inline ni eval autorisé, connexions limitées à l'origine et Open Food Facts, frames sortantes bloquées, workers limités à l'origine (mode hors connexion volontaire). Styles inline permis pour compatibilité. Referrer no-referrer. Favoris non chiffrés ; exclusions en mémoire, effacement explicite de la session ou des clés locales Aylina. GitHub Pages partage l'origine entre sites du même compte ; la CSP meta ne fournit pas frame-ancestors ni isolation inter-applications. Une origine dédiée et des en-têtes serveur renforceraient l'isolation. Aucune IA distante publiée. Toute intégration IA ultérieure requiert une revue de la politique réseau. Aucun audit externe ni certification médicale.

## Nutrition complémentaire

Projection de cinq nutriments depuis le même classeur Ciqual 2025, MD5 officiel vérifié : énergie réglementaire UE (kcal), protéines (facteur de Jones), lipides, fibres et sel (g), par 100 g. 3 484 identifiants concordants ; valeurs inconnues ou qualifiées conservées à null. Calculs par portion dans le chef et le calculateur, valeurs manuelles facultatives d'étiquettes. Aucune valeur manquante imputée ; les moyennes ne sont pas des mesures de recettes cuites.

## Mode hors connexion volontaire

Dans Profil, télécharger la copie. Le service worker met en cache uniquement une liste fermée de fichiers publics, incluant les deux catalogues Ciqual. Chaque fichier est contrôlé contre son empreinte Git (cohérence de version, pas une authentification indépendante). Une copie incomplète ne s'active pas. Aucun produit scanné, profil ni résultat personnel en cache. Open Food Facts reste en ligne uniquement. La nouvelle copie attend la fermeture des fenêtres de l'ancienne version. Pour chaque changement d'un fichier public, exécuter `node scripts/refresh-offline.mjs` et committer `offline-version.js` ; la CI vérifie sa concordance. Suppression ciblée du cache et désinscription. Origine partagée GitHub Pages : pas d'isolation forte entre apps du même compte. Le stockage navigateur peut être purgé par le système.

## Détection complémentaire des allergènes

Dictionnaire indicatif français/anglais et synonymes d'exclusions personnelles. Les correspondances lexicales de l'étiquette sont distinctes des allergènes et traces déclarés par Open Food Facts. Liste non exhaustive ; des faux positifs et négatifs sont possibles, y compris ingrédients végétaux au nom ambigu. Ne pas déduire une absence d'allergène d'une absence de correspondance. Catégories de référence : règlement UE 1169/2011 annexe II (https://eur-lex.europa.eu/eli/reg/2011/1169/oj/fra). Aucun diagnostic ni certification.

### Confidentialité mobile

Une section unique. La commande de suppression de l'ancien profil n'apparaît que si des données anciennes sont détectées (ou si le stockage ne peut être vérifié). Elle ne supprime pas les favoris ni les exclusions de session. Le bouton d'aide conserve un espace indépendant du logo et du thème. Les tests navigateur vérifient les deux positions du bouton à cinq largeurs.

### Recherche de recettes

Pudding de riz au coco dans le carnet et le chef, synonymes de recherche, état vide explicite et transfert vers le chef sans lever les exclusions. Proposition originale non testée ; le calcul du chef repose sur Ciqual. La noix de coco n'est pas une catégorie de fruits à coque de l'annexe II du règlement UE, mais peut faire l'objet d'une exclusion individuelle.

### Catalogue partagé

13 familles adaptatives dont six nouvelles propositions originales : verrines mangue, ananas rôti, coulis de myrtilles, galettes carotte, fondant patate douce cacao, pancakes riz-banane. Le carnet affiche les propositions du chef sans dupliquer leurs listes d'ingrédients. Recherche, favoris, portions et exclusions conservés. Références Ciqual vérifiées, recettes non testées en cuisine ; pas de garantie allergénique ni d'IG mesuré.

### 100 propositions culinaires

13 familles initiales et 87 nouvelles formulations originales (56 fruitées, 31 salées) issues de techniques culinaires répétées avec différents ingrédients. Ce ne sont pas 100 techniques différentes ni des recettes testées en cuisine. Données Ciqual identifiées et calculées par portion ; aucun IG inventé. Affichage du chef par lots de 12 pour limiter la charge mobile. Les exclusions restent actives. Aucun modèle IA distant ajouté.

### Sécurité SVG

Illustrations et icônes construites via API DOM, sans insertion HTML dans discovery.js et studio-ui.js. Audit statique sans constat exigé pour ces deux fichiers et le manifeste hors ligne. Cela ne constitue pas un audit exhaustif du dépôt.

### Motion design

Direction inspirée des scènes vectorielles de Friction (https://friction.graphics/documentation/export.html). Illustration culinaire originale construite avec le DOM SVG et animations CSS locales, sans utilisation effective de l'éditeur Friction ni reprise de son code GPL. Animations brèves, sans boucle automatique, respect de prefers-reduced-motion. Aucune animation des avertissements ou données nutritionnelles. Tests et captures Chromium mobile/bureau.

### Inspiration IG bas et bibliothèque

112 propositions dont 12 nouveaux plats salés et 9 inspirés des légumineuses à IG bas documenté (University of Sydney, https://glycemicindex.com/2022/05/the-pulse-of-the-mediterranean-diet/). Aucun IG mesuré attribué aux recettes, aucune charge glycémique déduite. Les masses cuites sont identifiées. Neuf références de livres historiques en lecture externe gratuite, recherche locale ; aucun texte de livre copié. Préparation numérotée. Recettes originales non testées en cuisine.

## Chef IA Groq (facultatif, Vercel)
Le Chef classe jusqu'à 20 titres du catalogue public par style, puis les exclusions et les calculs Ciqual sont appliqués localement. Il ne génère ni recettes inédites ni valeurs de santé. Aucune donnée de profil, d'allergie, de placard ou de recherche libre n'est transmise par l'interface. Consentement par demande, code d'accès distinct, aucune clé Groq côté navigateur. En cas de quota, indisponibilité ou résultat invalide, le Chef local reste disponible. Sur GitHub Pages, l'API serveur n'existe pas.

Configurer les variables sensibles dans [Vercel](https://vercel.com/nikoju1977s-projects/aylina-is-cooking/settings/environment-variables) : GROQ_API_KEY, AYLINA_CHEF_ACCESS_TOKEN (secret aléatoire distinct de 32 caractères minimum), AYLINA_GROQ_FREE_CONFIRMED=1 uniquement si le compte Groq est gratuit et sans facturation. La confirmation est déclarative : le serveur ne peut pas vérifier l'offre Groq. Ne jamais activer sur un compte facturé. Le plafond de trois secondes par instance n'est pas un quota global. Redéployer après configuration. Dans Chef IA Groq, saisir le code d'accès (jamais la clé API), sélectionner un style, accepter la transmission des titres publics et cliquer Choisir avec Groq. Tests simulés, aucun appel réel sans configuration.

## Collection Équilibre glycémique

12 recettes originales : quatre petits-déjeuners salés, deux entrées, quatre plats et deux desserts sans sucre ajouté. Filtre dédié dans Vitrine et Chef, portions et exclusions existantes, calcul nutritionnel Ciqual sans imputation. Repères alimentaires : [Afis, analyse critique de la méthode Glucose Goddess](https://www.afis.org/La-methode-Glucose-Goddess-pour-gerer-sa-glycemie). Aucun texte de livre copié, aucune affiliation avec Jessie Inchauspé. Recettes non testées en cuisine ; IG, CG et réponse individuelle non mesurés, aucun effet garanti, aucune recommandation thérapeutique. Les formulations originales de la collection suivent CC BY 4.0 comme le catalogue ouvert.
