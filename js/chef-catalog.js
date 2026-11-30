// Original, untested culinary proposals using raw edible masses from Ciqual.
// Each combination is a distinct ingredient formulation, not a distinct cooking technique.
Object.assign(CHEF_INGREDIENTS,{
 zucchini:['20020','Courgette',[]],pumpkin:['20132','Potimarron sans peau',[]],
 cauliflower:['20016','Chou-fleur',[]],broccoli:['20057','Brocoli',[]],
 beet:['20091','Betterave rouge',[]],potato:['4008','Pomme de terre épluchée',[]],
 grain:['9100','Riz blanc cru',[]]
});
const CATALOG_FRUITS=[['apple','pomme'],['pear','poire'],['banana','banane'],['raspberry','framboise'],['strawberry','fraise'],['mango','mangue'],['pineapple','ananas'],['blueberry','myrtille']];
const CATALOG_VEGETABLES=[['carrot','carotte'],['zucchini','courgette'],['pumpkin','potimarron'],['cauliflower','chou-fleur'],['broccoli','brocoli'],['beet','betterave'],['potato','pomme de terre']];
function addCulinaryProposal(id,title,cat,slots,steps){
 CHEF_RECIPES.push({id,title,cat,parts:4,slots,steps});
}
for(const [fruit,label] of CATALOG_FRUITS){
 const add=(id,title,cat,slots,steps)=>addCulinaryProposal(id+'-'+fruit,title+' — '+label,cat,slots,steps);
 add('glace','Glace minute','Fruit',[[[fruit,400]],[['water',60]],[['lemon',10]]],
 'Laver ou éplucher le fruit, retirer noyaux et parties non comestibles. Couper en petits morceaux, congeler puis mixer avec le citron et l’eau dans un appareil adapté aux fruits congelés. Servir immédiatement.');
 add('smoothie','Smoothie fruité','Fruit',[[[fruit,320]],[['water',240]],[['lemon',10]]],
 'Préparer le fruit et le mixer avec l’eau et le citron. Répartir en quatre verres. Servir immédiatement, sans filtrer.');
 add('crumble','Crumble de riz','Goûter',[[[fruit,400]],[['rice',80]],[['oil',30]],[['sugar',25],['sugar',15],['sugar',0]]],
 'Disposer le fruit préparé dans un petit plat. Mélanger la farine, l’huile et le sucre choisi jusqu’à obtenir une texture sableuse. Répartir sur le fruit et cuire environ 25 à 35 minutes à 180 °C, jusqu’à cuisson complète. Laisser tiédir.');
 add('cremefruit','Crème fruitée épaissie','Fruit',[[[fruit,280]],[['water',220],['coconut',220]],[['starch',22]],[['sugar',15],['sugar',0]]],
 'Mixer le fruit préparé. Délayer la fécule dans le liquide froid, ajouter la purée et le sucre choisi. Chauffer en remuant jusqu’à épaississement et cuisson complète. Répartir, refroidir rapidement et réfrigérer.');
 add('poelee','Poêlée de fruits','Fruit',[[[fruit,400]],[['oil',8]],[['cinnamon',1],['cinnamon',0]]],
 'Préparer le fruit et le couper si nécessaire. Chauffer l’huile à feu doux, ajouter le fruit et la cannelle choisie. Cuire doucement en remuant quelques minutes jusqu’à la texture souhaitée.');
 add('sorbet','Sorbet cacao et fruit','Chocolat',[[[fruit,360]],[['water',80]],[['cocoa',12]],[['sugar',20],['sugar',0]]],
 'Mixer le fruit préparé avec l’eau, le cacao et le sucre choisi. Congeler en couche mince dans un récipient propre. Gratter régulièrement pour obtenir une texture de granité. Servir froid.');
 add('verrine','Verrine coco et fruit','Fruit',[[['coconut',300]],[['starch',20]],[['water',100]],[ [fruit,240] ]],
 'Délayer la fécule dans l’eau et le lait de coco froids. Cuire en remuant jusqu’à épaississement. Verser en verrines, refroidir rapidement et réfrigérer. Ajouter le fruit préparé juste avant de servir.');
}
for(const [veg,label] of CATALOG_VEGETABLES){
 const add=(id,title,slots,steps)=>addCulinaryProposal(id+'-'+veg,title+' — '+label,'Salé',slots,steps);
 add('veloute','Velouté de légumes',[[[veg,500]],[['water',600]],[['oil',15]]],
 'Laver et préparer le légume. Couper en petits morceaux, cuire dans l’eau jusqu’à tendreté complète. Mixer prudemment hors du feu avec l’huile.');
 add('roti','Légumes rôtis au citron',[[[veg,500]],[['oil',20]],[['lemon',20]]],
 'Préparer le légume, couper en morceaux réguliers. Mélanger avec l’huile. Cuire à 190 °C jusqu’à tendreté complète, environ 25 à 50 minutes selon le légume et la taille. Ajouter le citron au service.');
 add('puree','Écrasé de légumes',[[[veg,500]],[['water',80]],[['oil',15]]],
 'Préparer et cuire le légume à la vapeur jusqu’à tendreté. Écraser avec l’huile et incorporer progressivement l’eau chaude selon la texture. Servir chaud.');
 add('bolriz','Bol de riz et légumes',[[[veg,400]],[['grain',180]],[['water',500]],[['oil',15]]],
 'Préparer le légume et le cuire à la vapeur jusqu’à tendreté. Rincer le riz, cuire dans l’eau selon les indications du paquet, égoutter si nécessaire. Réunir avec l’huile. Servir chaud sans attendre.');
}
addCulinaryProposal('soupe-carotte-potimarron','Soupe carotte et potimarron','Salé',[[['carrot',250]],[['pumpkin',250]],[['water',600]],[['oil',15]]],'Préparer les légumes, couper en dés et cuire dans l’eau jusqu’à tendreté. Mixer avec l’huile et servir chaud.');
addCulinaryProposal('duo-brocoli-chou','Duo brocoli et chou-fleur','Salé',[[['broccoli',250]],[['cauliflower',250]],[['oil',20]],[['lemon',20]]],'Laver les légumes, détailler en fleurettes, cuire à la vapeur jusqu’à tendreté. Ajouter huile et citron au service.');
addCulinaryProposal('riz-coco-carotte','Riz crémeux coco et carotte','Salé',[[['grain',180]],[['carrot',240]],[['coconut',180],['water',180]],[['water',400]]],'Rincer le riz, râper la carotte. Cuire le riz et la carotte dans les liquides choisis jusqu’à cuisson complète du riz, en remuant et en ajustant l’eau si nécessaire. Servir chaud.');
