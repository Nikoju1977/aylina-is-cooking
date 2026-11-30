# DUT Recipe Generator — option locale expérimentale

Modèle d'origine : [Durban University of Technology](https://huggingface.co/Ashikan/dut-recipe-generator). Version [GGUF Q4_K_M](https://huggingface.co/tensorblock/dut-recipe-generator-GGUF), environ 561 MB. Licence BigScience BLOOM RAIL 1.0, avec restrictions d'usage ; corpus initial RecipeNLG et corpus DUT : vérifiez leurs conditions avant toute exploitation. Aucun poids ni texte de corpus redistribué. Le modèle ne bénéficie d'aucune validation clinique par Aylina.

## Installation volontaire (ordinateur)

Python 3.11+ ; compilateur C++ si aucun wheel compatible. Télécharger le dépôt Aylina, ouvrir un terminal dans sa racine puis :

```sh
python -m pip install llama-cpp-python==0.3.16
python scripts/download_dut.py models
```

Le téléchargement récupère les métadonnées LFS depuis Hugging Face, sélectionne une révision immuable et vérifie le SHA-256 annoncé par le même hébergeur. Ce n'est pas une signature indépendante. Conservez l'empreinte affichée. Les modèles ne sont jamais téléchargés depuis la page publique. Ne téléchargez qu'après lecture des licences.

```sh
python scripts/dut_local.py --model models/dut-recipe-generator-Q4_K_M.gguf --sha256 EMPREINTE_AFFICHEE --serve
```

Ouvrir http://127.0.0.1:8765/ sur le même ordinateur. Dans Chef > DUT, choisir 1 à 8 ingrédients proposés. Cliquer sur Préparer la requête, puis Exécuter. Vérifier la recette retenue et confirmer manuellement les variantes. Le serveur n'écoute que sur loopback, refuse les requêtes d'autres origines et ne sert que les fichiers publics de l'application.

Depuis la version GitHub Pages, copier la requête dans request.json et exécuter :

```sh
python scripts/dut_local.py --model models/dut-recipe-generator-Q4_K_M.gguf --sha256 EMPREINTE_AFFICHEE --request request.json
```

Coller le JSON de sortie dans le panneau DUT. Aucune connexion au modèle depuis le site public. Pas de clé API, compte ou abonnement requis. Installation et mémoire nécessaires ; pas de garantie de compatibilité sur 4 Go de RAM ou smartphone.

## Limites

Le modèle produit en anglais une suggestion libre. Le compagnon analyse uniquement les noms d'ingrédients reconnus, classe les recettes candidates déjà filtrées et renvoie seulement un identifiant et des indices d'options autorisées. Les ingrédients inconnus, instructions, quantités et valeurs nutritionnelles générés ne sont jamais repris. En cas de JSON incomplet, résultat périmé, absence de correspondance ou erreur, aucune variante n'est appliquée. Les ex aequo sont départagés de façon déterministe. Aucun IG final, dose ou garantie allergénique. La sélection est une inspiration, pas une création libre ni un classement médical. Le navigateur vérifie de nouveau le profil actuel avant d'appliquer les variantes, et Ciqual reste la source des calculs.

Les tests contractuels utilisent un double de modèle ; le workflow DUT real inference télécharge les vrais poids et tente une inférence séparée. Ne pas confondre succès contractuel et preuve d'inférence.
