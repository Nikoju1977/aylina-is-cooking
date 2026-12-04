// Original recipes, not clinically tested. Cooked masses are weighed after cooking.
Object.assign(CHEF_INGREDIENTS,{
 lentils:['20587','Lentilles vertes cuites',[]],redlentils:['20589','Lentilles corail cuites',[]],
 chickpeas:['20507','Pois chiches cuits',[]],whitebeans:['20502','Haricots blancs cuits',[]],redbeans:['20503','Haricots rouges cuits',[]],
 quinoa:['9341','Quinoa cuit sans sel ajouté',[]],tomato:['20385','Tomate crue',[]],onion:['20034','Oignon cru',[]],parsley:['11014','Persil frais',[]],
 tofu:['20904','Tofu nature',['soy']],chicken:['36018','Filet de poulet poêlé cuit',[]],salmon:['26230','Saumon cuit au four',['fish']],boiledegg:['22010','Œuf dur',['egg']]
});
const LOW_GI_REFERENCE='https://glycemicindex.com/2022/05/the-pulse-of-the-mediterranean-diet/';
// Source reports low GI measurements for boiled lentils, chickpeas and kidney beans.
// This is an ingredient-family reference, never a measured GI for a specific Ciqual row or recipe.
const GI_LEGUMES=new Set(['lentils','redlentils','chickpeas','redbeans']);
const meals=[
 ['lentil-salad','Salade de lentilles au citron',[[['lentils',480]],[['tomato',240]],[['onion',40]],[['lemon',30]],[['oil',20]],[['parsley',10],['parsley',0]]],'Égoutter les lentilles déjà cuites. Laver et détailler les tomates, émincer l’oignon. Mélanger avec citron, huile et persil choisi. Réfrigérer si le service est différé.'],
 ['chickpea-spread','Tartinade de pois chiches sans tahini',[[['chickpeas',400]],[['lemon',25]],[['oil',20]],[['water',60]]],'Égoutter les pois chiches cuits. Mixer avec le citron et l’huile. Ajouter progressivement l’eau jusqu’à la texture désirée. Réfrigérer rapidement.'],
 ['redbean-stew','Mijoté de haricots rouges à la tomate',[[['redbeans',480]],[['tomato',400]],[['onion',100]],[['oil',20]],[['water',100]]],'Utiliser exclusivement des haricots rouges complètement cuits et égouttés, jamais secs ou insuffisamment cuits. Faire revenir l’oignon, ajouter les tomates coupées et l’eau. Mijoter, ajouter les haricots et réchauffer à cœur.'],
 ['redlentil-carrot','Dahl doux de lentilles corail et carotte',[[['redlentils',480]],[['carrot',300]],[['coconut',160],['water',160]],[['water',120]],[['oil',15]]],'Cuire les carottes coupées dans l’eau jusqu’à tendreté. Ajouter les lentilles déjà cuites et le liquide choisi. Faire frémir doucement en remuant. Ajouter l’huile.'],
 ['chickpea-broccoli','Pois chiches et brocoli au citron',[[['chickpeas',480]],[['broccoli',400]],[['oil',20]],[['lemon',20]]],'Laver le brocoli et cuire les fleurettes à la vapeur. Ajouter les pois chiches déjà cuits et réchauffer à cœur. Assaisonner avec huile et citron.'],
 ['lentil-pumpkin','Velouté lentilles et potimarron',[[['lentils',400]],[['pumpkin',400]],[['water',600]],[['oil',15]]],'Éplucher et couper le potimarron. Cuire dans l’eau jusqu’à tendreté, ajouter les lentilles cuites et réchauffer. Mixer prudemment hors du feu avec l’huile.'],
 ['chicken-lentils','Poulet et lentilles aux carottes',[[['chicken',400]],[['lentils',440]],[['carrot',320]],[['oil',15]],[['lemon',20]]],'Utiliser du poulet entièrement cuit et des lentilles cuites. Cuire les carottes à la vapeur. Réchauffer à cœur le poulet et les lentilles, assembler avec huile et citron.'],
 ['salmon-chickpeas','Saumon et pois chiches aux courgettes',[[['salmon',400]],[['chickpeas',440]],[['zucchini',400]],[['lemon',30]],[['oil',15]]],'Cuire les courgettes à la vapeur. Utiliser du saumon entièrement cuit et des pois chiches cuits, conservés correctement. Réchauffer à cœur. Ajouter huile et citron, vérifier les arêtes.'],
 ['egg-lentils','Salade de lentilles et œufs durs',[[['boiledegg',200]],[['lentils',480]],[['tomato',240]],[['oil',20]],[['lemon',20]]],'Égoutter les lentilles cuites. Écaler les œufs durs, laver et couper les tomates. Mélanger avec huile et citron. Servir sans attendre ou réfrigérer rapidement.'],
 ['quinoa-courgette','Quinoa aux courgettes poêlées',[[['quinoa',480]],[['zucchini',400]],[['onion',80]],[['oil',20]],[['lemon',20]]],'Couper la courgette. Faire revenir l’oignon, ajouter la courgette et cuire jusqu’à tendreté. Incorporer le quinoa déjà cuit et chauffer uniformément. Ajouter le citron.'],
 ['whitebean-soup','Soupe de haricots blancs et carottes',[[['whitebeans',400]],[['carrot',300]],[['water',600]],[['oil',15]]],'Couper les carottes et les cuire dans l’eau. Ajouter les haricots déjà cuits, porter à frémissement. Mixer prudemment hors du feu avec l’huile.'],
 ['tofu-broccoli','Poêlée tofu et brocoli',[[['tofu',400]],[['broccoli',400]],[['oil',20]],[['lemon',20]]],'Cuire le brocoli à la vapeur. Égoutter le tofu et couper en dés. Dorer le tofu dans l’huile, ajouter le brocoli et chauffer à cœur. Terminer au citron.']
];
for(const [id,title,slots,steps] of meals)addCulinaryProposal(id,title,'Salé',slots,steps);
function lowGiInspired(recipe){
 if(recipe?.giEvidence==='not-assessed')return false;
 return !!recipe?.slots.some(slot=>slot.length&&slot.every(o=>o[1]>0&&GI_LEGUMES.has(o[0])));
}

// Original snack recipes; quantities for four portions, not tested in a kitchen.
addCulinaryProposal('sables-beurre','Sablés au beurre','Goûter',
 [[['wheat',120]],[['butter',80]],[['sugar',35]]],
 'Mélanger la farine et le sucre. Incorporer le beurre froid en dés du bout des doigts, puis presser pour former une pâte. Réfrigérer 30 minutes. Étaler à 5 mm, découper et cuire à 170 °C pendant 12 à 16 minutes, jusqu’à ce que les bords dorent. Laisser refroidir sur une grille.');
addCulinaryProposal('sables-riz-citron','Sablés de riz au citron','Goûter',
 [[['rice',90]],[['starch',30]],[['butter',75]],[['sugar',35]],[['lemon',8]]],
 'Mélanger farine de riz, fécule et sucre. Sabler avec le beurre froid, ajouter le jus de citron et presser pour former une pâte. Réfrigérer 30 minutes. Former des petits disques de 5 mm et cuire à 165 °C pendant 13 à 17 minutes, jusqu’à légère coloration. Laisser refroidir avant de déplacer.');
