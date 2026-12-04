'use strict';
// Additional original recipe formulations; not tested in a kitchen.
const CHEF_NEW_IDEAS=[
 ['poires-four','Poires rôties au citron','Fruit',[['pear',480],['lemon',12],['water',35]],'Couper les poires en quartiers, arroser de citron et ajouter l’eau au fond du plat. Cuire à 180 °C jusqu’à tendreté, environ 20 minutes.'],
 ['fraises-mangue','Salade de fraises et mangue','Fruit',[['strawberry',300],['mango',240],['lemon',12]],'Laver les fraises, les équeuter puis les couper. Éplucher et couper la mangue. Mélanger avec le citron et servir frais.'],
 ['biscuit-banane','Biscuits tendres banane et riz','Goûter',[['banana',200],['rice',95],['oil',16]],'Écraser la banane et incorporer farine et huile. Déposer des petits disques fins sur une plaque et cuire à 175 °C jusqu’à cuisson complète et bords dorés.'],
 ['muffin-pomme','Petits moelleux pomme et cannelle','Goûter',[['apple',200],['egg',100],['rice',95],['oil',20],['cinnamon',1]],'Râper la pomme. Mélanger les œufs avec la pomme, puis incorporer farine, huile et cannelle. Répartir dans de petits moules et cuire à 175 °C jusqu’à ce que le centre soit pris.'],
 ['creme-cacao-banane','Crème froide banane et cacao','Chocolat',[['banana',280],['cocoa',12],['coconut',100]],'Mixer la banane, le cacao et le lait de coco nature. Répartir dans des verrines propres, couvrir et conserver au réfrigérateur jusqu’au service.'],
 ['pomme-coco','Pommes fondantes au coco','Goûter',[['apple',380],['coconut',120],['cinnamon',1]],'Couper les pommes en dés et cuire doucement à couvert avec le lait de coco et la cannelle, en remuant régulièrement jusqu’à tendreté.'],
 ['riz-courgette-citron','Riz complet, courgette et citron','Salé',[['brownrice',320],['zucchini',400],['lemon',25],['oil',16]],'Poêler les courgettes lavées jusqu’à tendreté. Ajouter le riz complet déjà cuit et réchauffer à cœur. Incorporer le citron en fin de cuisson.'],
 ['veloute-poivron','Velouté de poivron et haricots blancs','Salé',[['redpepper',300],['whitebeans',280],['onion',70],['water',440],['oil',16]],'Faire revenir le poivron épépiné et l’oignon émincé. Ajouter l’eau, cuire jusqu’à tendreté puis incorporer les haricots déjà cuits et égouttés, réchauffer et mixer.']
];
for(const [id,title,cat,ingredients,steps] of CHEF_NEW_IDEAS){
 CHEF_RECIPES.push({id:'idee-'+id,title,cat,parts:4,slots:ingredients.map(i=>[i]),steps,giEvidence:'not-assessed'});
}
function chefQuickIdeas(category){
 const fits=r=>category==='ig'?lowGiInspired(r):!category||r.cat===category;
 const featured=new Set(['sables-beurre','sables-riz-citron','galettes']);
 const available=CHEF_RECIPES.filter(r=>fits(r)&&chefChoices(r,foodExclusions,foodTerms));
 const newer=available.filter(r=>r.id.startsWith('idee-')||featured.has(r.id));
 const rest=available.filter(r=>!newer.includes(r));
 return [...newer,...rest].slice(0,6);
}
document.addEventListener('DOMContentLoaded',()=>{
 const search=document.getElementById('adaptiveSearch'),category=document.getElementById('adaptiveCategory');
 const suggest=document.getElementById('adaptiveSuggest');
 if(!search||!category||!suggest)return;
 const ideas=document.createElement('section');ideas.id='chefQuickIdeas';
 ideas.className='chef-quick-ideas';ideas.setAttribute('aria-label','Idées de recettes');
 search.after(ideas);
 const draw=()=>{
  ideas.replaceChildren();
  const options=chefQuickIdeas(category.value);
  ideas.hidden=!options.length;
  if(!options.length)return;
  const caption=document.createElement('p');caption.textContent='Des idées pour commencer';ideas.append(caption);
  for(const recipe of options){
   const b=document.createElement('button');b.type='button';b.textContent=recipe.title;
   b.onclick=()=>{search.value=recipe.title;suggest.click();};ideas.append(b);
  }
 };
 category.addEventListener('change',draw);
 document.addEventListener('aylina:food-profile',draw);draw();
});
