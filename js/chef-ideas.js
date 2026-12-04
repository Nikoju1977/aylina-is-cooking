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

const CHEF_PORTION_WORDS=['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze'];
function chefPhrase(raw,defaultParts){
 let t=foodNormalize(raw).replace(/[’']/g,' ').replace(/[^a-z0-9,; -]+/g,' ').replace(/\s+/g,' ').trim();
 if(!t)return {error:'Décris le plat ou le goûter que tu cherches.'};
 if(/\b(sans|allergie|allergique|intolerance|intolerant|exclure|eviter)\b/.test(t))return {error:'Pour exclure un ingrédient, règle d’abord tes exclusions dans Profil. Elles restent actives pendant la recherche.'};
 let parts=defaultParts;const qualifiers=t.match(/\bpour\s+(\w+)(?:\s+(?:personnes?|portions?))?\b/);
 if(qualifiers){const n=qualifiers[1];parts=/^\d+$/.test(n)?Number(n):n==='une'?1:CHEF_PORTION_WORDS.indexOf(n);t=t.replace(qualifiers[0],' ').replace(/\s+/g,' ').trim();}
 if(!Number.isInteger(parts)||parts<1||parts>48)return {error:'Indique un nombre de 1 à 48 portions : par exemple « pour quatre » ou « pour 4 ».'};
 let [request,pantryText,...excess]=t.split(/\bavec\b/);
 if(excess.length)return {error:'Écris « avec » une seule fois, puis sépare tes ingrédients par des virgules.'};
 const categories={gouter:['Goûter'],dessert:['Fruit','Chocolat','Fête','Goûter'],fruit:['Fruit'],sale:['Salé'],plat:['Salé'],dejeuner:['Salé'],diner:['Salé']};
 let cats=[];
 request=request.trim().replace(/^(?:je veux |je voudrais |j aimerais |propose moi |donne moi )?(?:un |une |des |du )?/,'').trim();
 const first=request.match(/^(\w+)\b/);
 if(first&&Object.hasOwn(categories,first[1])){cats=categories[first[1]];request=request.slice(first[0].length).trim();}
 const ingredients=new Map();
 for(const [id,rec] of Object.entries(CHEF_INGREDIENTS)){
  for(const name of [rec[1],...(PANTRY_ALIASES[id]||[]),...(id==='lemon'?['citronne','citronnee']:id==='radish'?['radis']:[])]){
   const key=foodNormalize(name);if(!ingredients.has(key))ingredients.set(key,id);else if(ingredients.get(key)!==id)ingredients.set(key,null);
  }
 }
 const clean=s=>s.trim().replace(/^(?:de la |du |des |de |d |la |le |les |un |une )/,'').trim();
 const split=s=>(s||'').trim().split(/\s+et\s+|[,;]/).map(clean).filter(Boolean);
 const stocked=split(pantryText);if(pantryText!==undefined&&!stocked.length)return {error:'Ajoute les ingrédients après « avec », ou retire ce mot.'};
 const desired=split(request.replace(/^(?:au|aux|a la)\s+/,''));
 const unknown=stocked.filter(x=>!ingredients.get(x));
 if(unknown.length)return {error:'Ingrédient non reconnu : '+unknown.join(', ')+'. Essaie un nom précis du catalogue.'};
 if(stocked.length+desired.length>6)return {error:'Limite la recherche à six ingrédients à la fois.'};
 let named='';
 if(desired.some(x=>!ingredients.get(x))){
  if(desired.length===1&&CHEF_RECIPES.some(r=>(!cats.length||cats.includes(r.cat))&&recipeSearchMatches(r.title,desired[0])))named=desired[0];
  else return {error:'Je n’ai pas compris « '+desired.join(', ')+' ». Essaie un nom de plat ou un ingrédient précis.'};
 }
 const have=[...new Set(stocked.map(x=>ingredients.get(x)))];
 const want=named?[]:[...new Set(desired.map(x=>ingredients.get(x)))];
 return {cats,parts,named,have,want};
}
function chefPhraseMatches(plan,alternatives=false){
 const required=[...new Set(alternatives?plan.want:[...plan.want,...plan.have])];
 const out=[];
 for(const recipe of CHEF_RECIPES){
  if(plan.cats.length&&!plan.cats.includes(recipe.cat)||plan.named&&!recipeSearchMatches(recipe.title,plan.named))continue;
  const slots=chefChoices(recipe,foodExclusions,foodTerms);
  if(!slots)continue;
  const take=(i,left)=>{
   if(i===slots.length)return left.length?null:[];
   for(const option of slots[i]){
    const tail=take(i+1,option[1]>0?left.filter(key=>key!==option[0]):left);
    if(tail)return [option,...tail];
   }
   return null;
  };
  const selection=take(0,required);
  if(selection)out.push({recipe,selection});
  if(out.length>=8)break;
 }
 return out;
}
