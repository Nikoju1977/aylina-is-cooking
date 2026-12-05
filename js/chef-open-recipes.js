// SPDX-License-Identifier: CC-BY-4.0
// New recipe text and formulations only: Niko Studio Design, https://creativecommons.org/licenses/by/4.0/
// Ciqual food data is separate (Anses / Etalab 2.0). Weigh edible amounts; cooked rows are weighed cooked.
Object.assign(CHEF_INGREDIENTS,{
 cucumber:['20019','Concombre cru',[]], radish:['20045','Radis rouge cru',[]],
 aubergine:['20300','Aubergine rôtie',[]], redpepper:['20087','Poivron rouge cru',[]],
 spinach:['20027','Épinards cuits',[]], mushroom:['20125','Champignons de Paris poêlés sans matière grasse',[]],
 greenbeans:['20030','Haricots verts cuits',[]], brownrice:['9103','Riz complet cuit',[]],
 cookedsweet:['4102','Patate douce cuite',[]]
});
const OPEN_CULINARY_LICENSE='https://creativecommons.org/licenses/by/4.0/';
const OPEN_CULINARY_RECIPES=[
 ['crunch-quinoa','Quinoa croquant, concombre et radis',[['quinoa',360],['cucumber',240],['radish',100],['lemon',30],['oil',16]],'Découper le concombre lavé et les radis en petits dés. Mélanger au quinoa déjà cuit et refroidi, puis ajouter citron et huile au moment de servir.'],
 ['bean-aubergine','Aubergine rôtie et haricots blancs',[['aubergine',400],['whitebeans',360],['tomato',180],['lemon',20],['oil',16]],'Bien cuire l’aubergine au four avant de la peser. Hacher l’aubergine rôtie, mélanger avec les haricots cuits égouttés, la tomate, le citron et l’huile.'],
 ['spinach-chickpea','Poêlée de pois chiches aux épinards',[['chickpeas',360],['spinach',320],['onion',80],['lemon',25],['oil',16]],'Faire revenir l’oignon émincé. Incorporer les épinards et les pois chiches déjà cuits et égouttés. Chauffer à cœur et finir avec le citron.'],
 ['cucumber-whitebeans','Haricots blancs, concombre et persil',[['whitebeans',360],['cucumber',280],['parsley',12],['lemon',30],['oil',16]],'Égoutter les haricots cuits. Laver le concombre et le persil. Couper en petits morceaux et mélanger avec la sauce au citron juste avant de servir.'],
 ['red-lentil-pepper','Velouté de lentilles corail et poivron rouge',[['redlentils',360],['redpepper',300],['onion',80],['water',480],['oil',16]],'Retirer graines et membranes du poivron. Le faire suer en cubes avec l’oignon, couvrir d’eau, laisser attendrir, ajouter les lentilles cuites et mixer après avoir réchauffé le tout.'],
 ['rice-mushroom-peas','Riz complet, champignons et haricots verts',[['brownrice',320],['mushroom',280],['greenbeans',320],['onion',70],['oil',16]],'Réchauffer ensemble le riz, les haricots verts cuits et les champignons déjà poêlés. En parallèle faire revenir l’oignon puis mélanger et servir chaud.'],
 ['sweet-lentil-plate','Patate douce garnie de lentilles vertes',[['cookedsweet',400],['lentils',360],['cucumber',160],['lemon',30],['oil',16]],'Ouvrir les patates douces déjà cuites et chaudes. Garnir de lentilles cuites et réchauffées. Ajouter du concombre lavé en dés et une sauce citron-huile au service.'],
 ['broccoli-radish-bowl','Bol brocoli, haricots blancs et radis',[['broccoli',360],['whitebeans',360],['radish',120],['oil',16],['lemon',30]],'Cuire le brocoli cru à la vapeur. Mélanger avec les haricots blancs cuits égouttés. Trancher les radis lavés et les ajouter avec le citron et l’huile.'],
 ['aubergine-quinoa','Quinoa tiède à l’aubergine et au persil',[['quinoa',360],['aubergine',360],['parsley',12],['lemon',30],['oil',16]],'Réchauffer le quinoa cuit et les morceaux d’aubergine rôtis. Ajouter le persil lavé et haché ainsi que le jus de citron et l’huile en dehors du feu.'],
 ['bean-radish-crush','Écrasé de haricots blancs et radis croquants',[['whitebeans',400],['radish',160],['lemon',30],['oil',16],['water',60]],'Écraser les haricots blancs cuits avec l’huile et le citron. Détendre avec l’eau si nécessaire et garnir de fines lamelles de radis lavés.'],
 ['beet-lentil-parsley','Salade de betterave et lentilles au persil',[['beet',320],['lentils',360],['parsley',12],['lemon',30],['oil',16]],'Laver puis râper la betterave crue épluchée. Mélanger avec les lentilles cuites refroidies et le persil lavé et ciselé. Assaisonner au dernier moment.'],
 ['greens-potato-lentil','Poêlée de lentilles, pommes de terre et épinards',[['potato',320],['lentils',300],['spinach',260],['onion',80],['oil',16]],'Cuire les pommes de terre pesées crues et les couper en morceaux. Dorer l’oignon, ajouter les morceaux, les lentilles et les épinards cuits. Réchauffer à cœur.'],
 ['zucchini-quinoa-soup','Soupe courgette et quinoa au persil',[['zucchini',480],['quinoa',240],['onion',80],['water',480],['parsley',10],['oil',16]],'Faire revenir l’oignon à l’huile. Ajouter les courgettes lavées en morceaux et l’eau, cuire jusqu’à tendreté. Mixer, remettre sur le feu avec le quinoa cuit. Ajouter le persil lavé avant de servir.'],
 ['rice-redbeans-pepper','Riz complet aux haricots rouges et poivron',[['brownrice',280],['redbeans',320],['redpepper',280],['tomato',180],['oil',16]],'Faire revenir le poivron épépiné en dés, puis ajouter la tomate lavée. Incorporer le riz cuit et les haricots rouges complètement cuits et égouttés. Réchauffer à cœur.'],
 ['mushroom-whitebeans','Haricots blancs et champignons poêlés',[['whitebeans',380],['mushroom',280],['onion',80],['parsley',12],['oil',16]],'Faire revenir l’oignon émincé. Ajouter champignons poêlés et haricots blancs cuits, réchauffer à cœur et servir avec du persil finement coupé.'],
 ['crunchy-chickpea-pepper','Pois chiches, poivron cru et concombre',[['chickpeas',360],['redpepper',200],['cucumber',200],['lemon',30],['oil',16]],'Laver concombre et poivron, retirer les graines du poivron, tailler en petits morceaux. Ajouter les pois chiches déjà cuits et refroidis et assaisonner juste avant de servir.'],
 ['cauli-spinach-soup','Velouté chou-fleur, épinards et haricots blancs',[['cauliflower',440],['spinach',180],['whitebeans',300],['water',480],['oil',16]],'Cuire le chou-fleur lavé à l’eau. Ajouter épinards cuits et haricots blancs déjà cuits ; réchauffer à cœur puis mixer et servir avec l’huile.'],
 ['quinoa-greenbeans-radish','Quinoa, haricots verts et radis citronnés',[['quinoa',320],['greenbeans',300],['radish',130],['lemon',30],['oil',16]],'Couper les haricots verts cuits en tronçons et les radis lavés en demi-rondelles. Mélanger avec le quinoa cuit, le jus de citron et l’huile.'],
 ['warm-sweet-bean-bowl','Bol tiède de patate douce et haricots rouges',[['cookedsweet',360],['redbeans',340],['spinach',240],['lemon',25],['oil',16]],'Réchauffer ensemble les haricots rouges complètement cuits, les épinards cuits et les cubes de patate douce cuite. Ajouter le citron et l’huile au dernier moment.'],
 ['quinoa-tomato-whitebean','Quinoa à la tomate et aux haricots blancs',[['quinoa',280],['whitebeans',320],['tomato',280],['onion',70],['oil',16]],'Faire suer l’oignon, ajouter la tomate coupée et cuire quelques minutes. Ajouter le quinoa et les haricots blancs déjà cuits, puis réchauffer à cœur.']
];
for(const [id,title,foods,steps] of OPEN_CULINARY_RECIPES){
 CHEF_RECIPES.push({id:'libre-'+id,title,cat:'Salé',parts:4,slots:foods.map(food=>[food]),steps,giEvidence:'not-assessed',openLicense:OPEN_CULINARY_LICENSE});
}

// Original Aylina collection; not reproduced from any book; no measured recipe GI.
const GLYCEMIC_BALANCE_SOURCE='https://www.afis.org/La-methode-Glucose-Goddess-pour-gerer-sa-glycemie';
const GLYCEMIC_BALANCE_RECIPES=[
 [
  "matin-omelette",
  "Petit-déjeuner : omelette aux épinards et tomates",
  "Salé",
  2,
  [
   [
    "egg",
    200
   ],
   [
    "spinach",
    120
   ],
   [
    "tomato",
    140
   ],
   [
    "oil",
    8
   ]
  ],
  "Réchauffer les épinards cuits et faire revenir la tomate en dés dans l’huile. Verser les œufs battus et cuire à feu doux jusqu’à ce que l’ensemble soit pris et entièrement cuit."
 ],
 [
  "matin-tofu",
  "Petit-déjeuner : tofu brouillé aux champignons",
  "Salé",
  2,
  [
   [
    "tofu",
    240
   ],
   [
    "mushroom",
    160
   ],
   [
    "redpepper",
    100
   ],
   [
    "oil",
    10
   ]
  ],
  "Faire revenir le poivron lavé et épépiné dans l’huile. Émietter le tofu, ajouter les champignons déjà poêlés et chauffer à cœur en remuant."
 ],
 [
  "matin-oeuf",
  "Petit-déjeuner : œufs durs, concombre et pois chiches",
  "Salé",
  2,
  [
   [
    "boiledegg",
    200
   ],
   [
    "cucumber",
    160
   ],
   [
    "chickpeas",
    160
   ],
   [
    "lemon",
    15
   ],
   [
    "oil",
    8
   ]
  ],
  "Laver le concombre, écaler les œufs durs et égoutter les pois chiches cuits. Couper en morceaux, mélanger avec le citron et l’huile. Servir immédiatement."
 ],
 [
  "matin-galette",
  "Petit-déjeuner : galettes de lentilles et courgette",
  "Salé",
  2,
  [
   [
    "lentils",
    220
   ],
   [
    "zucchini",
    160
   ],
   [
    "egg",
    100
   ],
   [
    "rice",
    25
   ],
   [
    "oil",
    10
   ]
  ],
  "Râper et essorer la courgette lavée. Écraser les lentilles cuites, incorporer l’œuf et la farine. Former de petites galettes minces et cuire les deux faces jusqu’à cuisson complète du centre."
 ],
 [
  "entree-crudites",
  "Entrée : carotte, radis et concombre au citron",
  "Salé",
  2,
  [
   [
    "carrot",
    120
   ],
   [
    "radish",
    100
   ],
   [
    "cucumber",
    150
   ],
   [
    "lemon",
    20
   ],
   [
    "oil",
    10
   ]
  ],
  "Laver les légumes, râper les carottes et émincer radis et concombre. Assaisonner avec le jus de citron et l’huile juste avant de servir."
 ],
 [
  "entree-chou",
  "Entrée : chou-fleur tiède et poivron",
  "Salé",
  2,
  [
   [
    "cauliflower",
    220
   ],
   [
    "redpepper",
    120
   ],
   [
    "parsley",
    8
   ],
   [
    "oil",
    10
   ],
   [
    "lemon",
    15
   ]
  ],
  "Cuire les fleurettes de chou-fleur à la vapeur. Laver et détailler le poivron, ciseler le persil. Mélanger avec citron et huile."
 ],
 [
  "plat-saumon",
  "Saumon, brocoli et quinoa citronné",
  "Salé",
  2,
  [
   [
    "salmon",
    260
   ],
   [
    "broccoli",
    300
   ],
   [
    "quinoa",
    200
   ],
   [
    "oil",
    10
   ],
   [
    "lemon",
    20
   ]
  ],
  "Cuire le brocoli à la vapeur jusqu’à tendreté. Réchauffer à cœur le saumon déjà entièrement cuit et le quinoa cuit, conservés correctement. Servir avec citron et huile ; vérifier les arêtes."
 ],
 [
  "plat-poulet",
  "Poulet, riz complet et poivron rôti",
  "Salé",
  2,
  [
   [
    "chicken",
    260
   ],
   [
    "brownrice",
    220
   ],
   [
    "redpepper",
    250
   ],
   [
    "onion",
    60
   ],
   [
    "oil",
    10
   ]
  ],
  "Couper le poivron lavé et l’oignon en lanières, rôtir à 190 °C jusqu’à tendreté. Réchauffer à cœur le poulet déjà entièrement cuit et le riz cuit, conservés correctement. Assembler."
 ],
 [
  "plat-tofu",
  "Tofu doré, lentilles et aubergine rôtie",
  "Salé",
  2,
  [
   [
    "tofu",
    240
   ],
   [
    "lentils",
    220
   ],
   [
    "aubergine",
    240
   ],
   [
    "oil",
    10
   ],
   [
    "lemon",
    20
   ]
  ],
  "Dorer les dés de tofu dans l’huile. Ajouter les lentilles cuites et l’aubergine déjà rôtie, réchauffer à cœur. Terminer avec le citron."
 ],
 [
  "plat-haricots",
  "Bol de haricots rouges, épinards et patate douce",
  "Salé",
  2,
  [
   [
    "redbeans",
    220
   ],
   [
    "spinach",
    200
   ],
   [
    "cookedsweet",
    200
   ],
   [
    "oil",
    10
   ],
   [
    "lemon",
    15
   ]
  ],
  "Utiliser des haricots rouges complètement cuits et égouttés, jamais secs ou insuffisamment cuits. Réchauffer à cœur avec les épinards et les dés de patate douce déjà cuits. Ajouter huile et citron."
 ],
 [
  "dessert-cacao",
  "Crème de tofu soyeuse au cacao et framboises",
  "Chocolat",
  2,
  [
   [
    "tofu",
    240
   ],
   [
    "cocoa",
    12
   ],
   [
    "raspberry",
    120
   ],
   [
    "water",
    40
   ]
  ],
  "Mixer le tofu nature prêt à consommer avec le cacao et l’eau jusqu’à obtenir une crème. Répartir dans deux coupelles, garnir de framboises lavées et réfrigérer rapidement."
 ],
 [
  "dessert-pomme",
  "Pomme rôtie à la cannelle, crème de tofu",
  "Fruit",
  2,
  [
   [
    "apple",
    240
   ],
   [
    "tofu",
    180
   ],
   [
    "cinnamon",
    1
   ],
   [
    "water",
    25
   ]
  ],
  "Couper la pomme épluchée, mélanger avec la cannelle et rôtir à 180 °C jusqu’à tendreté. Mixer le tofu nature prêt à consommer avec l’eau et servir avec la pomme tiède."
 ]
];
for(const [id,title,cat,parts,foods,steps] of GLYCEMIC_BALANCE_RECIPES){
 CHEF_RECIPES.push({id:'equilibre-'+id,title,cat,parts,slots:foods.map(food=>[food]),steps,collection:'glycemic-balance',giEvidence:'not-assessed',openLicense:OPEN_CULINARY_LICENSE});
}
function chefCategoryMatches(recipe,category){
 return category==='ig'?lowGiInspired(recipe):category==='equilibre'?recipe.collection==='glycemic-balance':category==='libre'?Boolean(recipe.openLicense):!category||recipe.cat===category;
}
