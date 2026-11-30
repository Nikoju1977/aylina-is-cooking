// Explicit culinary variants. No safety certification; raw edible masses.
const CHEF_INGREDIENTS={
 mango:['13025','Mangue épluchée',[]],pineapple:['13002','Ananas épluché',[]],blueberry:['13028','Myrtille',[]],carrot:['20009','Carotte',[]],sweetpotato:['4101','Patate douce',[]],
 apple:['13396','Pomme épluchée',[]],pear:['13397','Poire',[]],banana:['13005','Banane épluchée',[]],raspberry:['13015','Framboise',[]],strawberry:['13014','Fraise',[]],
 wheat:['9440','Farine de blé T45',['gluten']],rice:['9520','Farine de riz',[]],starch:['9510','Fécule de maïs',[]],egg:['22000','Œuf sans coquille',['egg']],butter:['16400','Beurre doux',['milk']],oil:['17130','Huile de colza',[]],cocoa:['18100','Cacao en poudre sans sucres ajoutés',[]],sugar:['31016','Sucre blanc',[]],coconut:['18041','Lait de coco',[]],water:['18066','Eau',[]],cinnamon:['11025','Cannelle en poudre',[]],lemon:['13009','Citron sans peau ni pépins',[]]
};
const CHEF_RECIPES=[
 {id:'compote',title:'Compote maison',cat:'Fruit',parts:4,slots:[[['apple',300]],[['pear',300],['raspberry',300]],[['water',60]],[['cinnamon',1],['cinnamon',0]]],steps:'Couper les fruits. Ajouter eau et cannelle choisie. Couvrir, cuire doucement jusqu’à tendreté puis écraser.'},
 {id:'creme',title:'Crème fruitée au coco',cat:'Fruit',parts:4,slots:[[['coconut',400]],[['starch',25]],[['raspberry',150],['strawberry',150]],[['sugar',20],['sugar',10],['sugar',0]]],steps:'Délayer la fécule dans le lait de coco froid, ajouter le sucre choisi. Chauffer en remuant jusqu’à épaississement. Verser en verrines, refroidir rapidement et réfrigérer. Ajouter les fruits lavés au service.'},
 {id:'galettes',title:'Galettes banane',cat:'Goûter',parts:6,slots:[[['banana',180]],[['wheat',100],['rice',100]],[['oil',15]]],steps:'Écraser la banane, incorporer la farine. Former de petites galettes fines et cuire à la poêle avec l’huile jusqu’à cuisson complète des deux faces.'},
 {id:'cacao',title:'Crème cacao',cat:'Chocolat',parts:4,slots:[[['coconut',400]],[['starch',25]],[['cocoa',20]],[['sugar',25],['sugar',10],['sugar',0]]],steps:'Mélanger cacao, fécule et sucre choisi avec le lait de coco froid. Chauffer en remuant jusqu’à épaississement. Répartir, refroidir rapidement et réfrigérer.'},
 {id:'gateau',title:'Moelleux pomme',cat:'Fête',parts:8,slots:[[['apple',250]],[['wheat',120],['rice',120]],[['egg',100]],[['butter',60],['oil',48]],[['sugar',50],['sugar',25],['sugar',0]]],steps:'Mélanger les œufs et le sucre choisi, incorporer la matière grasse puis la farine et la pomme râpée. Cuire dans un moule à 175 °C environ 30 à 40 minutes jusqu’à cuisson complète au centre. Les variantes modifient la texture.'},
 {id:'granite',title:'Granité fruit-citron',cat:'Fruit',parts:4,slots:[[['raspberry',300],['strawberry',300]],[['lemon',30]],[['water',100]],[['sugar',20],['sugar',0]]],steps:'Mixer les fruits lavés avec le citron, l’eau et le sucre choisi. Congeler dans un récipient propre, gratter régulièrement à la fourchette.'},
 {id:'riz',title:'Pudding de riz au coco',cat:'Goûter',parts:4,slots:[[['rice',45]],[['coconut',350]],[['water',100]],[['cocoa',12],['cinnamon',1]],[['sugar',15],['sugar',0]]],steps:'Délayer la farine de riz dans les liquides froids. Ajouter les autres ingrédients, cuire doucement en remuant jusqu’à épaississement et cuisson complète. Refroidir et réfrigérer.'}
 ,{id:'mango',title:'Verrines mangue citron',cat:'Fruit',parts:4,slots:[[['mango',400]],[['lemon',20]],[['water',30]]],steps:'Mixer la mangue et le citron avec un peu d’eau. Répartir en verrines propres et réfrigérer.'}
 ,{id:'pineapple',title:'Ananas rôti à la cannelle',cat:'Fruit',parts:4,slots:[[['pineapple',500]],[['oil',8]],[['cinnamon',1],['cinnamon',0]]],steps:'Couper l’ananas en tranches, badigeonner d’huile, ajouter la cannelle choisie. Rôtir environ 20 minutes à 190 °C jusqu’à tendreté.'}
 ,{id:'blueberry',title:'Coulis de myrtilles',cat:'Fruit',parts:4,slots:[[['blueberry',250],['raspberry',250]],[['water',60]],[['lemon',10]],[['sugar',10],['sugar',0]]],steps:'Cuire les fruits et l’eau à feu doux avec le citron et le sucre choisi. Mixer, refroidir rapidement et réfrigérer.'}
 ,{id:'carrot',title:'Galettes carotte et riz',cat:'Goûter',parts:4,slots:[[['carrot',200]],[['rice',70]],[['water',50]],[['oil',15]]],steps:'Râper finement les carottes. Mélanger avec la farine et l’eau, former de petites galettes fines. Cuire à la poêle avec l’huile jusqu’à cuisson complète, ajouter un peu d’eau si nécessaire.'}
 ,{id:'sweetpotato',title:'Fondant patate douce cacao',cat:'Chocolat',parts:4,slots:[[['sweetpotato',400]],[['cocoa',20]],[['coconut',60],['water',60]],[['sugar',15],['sugar',0]]],steps:'Éplucher et cuire la patate douce à la vapeur jusqu’à tendreté. Écraser, incorporer le cacao, le liquide et le sucre choisi. Répartir en verrines, refroidir rapidement et réfrigérer.'}
 ,{id:'pancakes',title:'Pancakes de riz et banane',cat:'Goûter',parts:4,slots:[[['banana',200]],[['rice',100]],[['water',60]],[['oil',12]]],steps:'Écraser la banane, ajouter la farine et l’eau. Cuire de petits pancakes minces à la poêle avec l’huile jusqu’à cuisson complète.'}
];
function chefChoices(recipe,excluded,terms){
 if(!recipe||excluded.some(x=>!Object.hasOwn(FOOD_ALLERGENS,x))||terms.some(t=>foodTermMatch(t,recipe.title)))return null;
 const choices=recipe.slots.map(slot=>slot.filter(o=>{const ing=CHEF_INGREDIENTS[o[0]];return ing&&(o[1]===0||(!ing[2].some(x=>excluded.includes(x))&&!terms.some(t=>foodTermMatch(t,ing[1]))));}));
 return choices.every(s=>s.length)?choices:null;
}
function chefCompute(recipe,chosen,parts,catalog){
 if(!recipe||!Array.isArray(chosen)||chosen.length!==recipe.slots.length||!Number.isSafeInteger(parts)||parts<1||parts>48)return null;
 const ingredients=[];
 for(let i=0;i<chosen.length;i++){
  const o=chosen[i],ing=CHEF_INGREDIENTS[o?.[0]];
  if(!ing||!recipe.slots[i].some(x=>x[0]===o[0]&&x[1]===o[1]))return null;
  if(o[1]===0)continue;
  const row=catalog.get(ing[0]);if(!row||row[2]===null)return null;
  ingredients.push({id:ing[0],name:ing[1],sourceName:row[1],mass:o[1]*parts/recipe.parts,carbs:row[2],sugars:row[3]});
 }
 const nutrition=foodCarbs(ingredients,parts);return nutrition?{ingredients,nutrition}:null;
}
// Match only complete ingredient names, never infer allergy safety from pantry contents.
function chefShopping(ingredients,pantry){
 const have=new Set(pantry.map(foodNormalize).filter(Boolean));
 return ingredients.filter(i=>!have.has(foodNormalize(i.name)));
}
function chefModelChoice(raw,recipe,choices){
 if(typeof raw!=='string'||raw.length>2000)return null;
 try{const x=JSON.parse(raw);if(!x||Object.keys(x).sort().join(',')!=='options,recipe'||x.recipe!==recipe.id||!Array.isArray(x.options)||x.options.length!==choices.length)return null;
 return x.options.every((n,i)=>Number.isInteger(n)&&n>=0&&n<choices[i].length)?x.options.map((n,i)=>choices[i][n]):null;}catch{return null;}
}
