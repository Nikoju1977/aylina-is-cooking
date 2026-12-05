'use strict';
// Render only catalogue variants already accepted by the current exclusion filter.
function appendRecipeDetail(card,recipe,choices){
 const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 const detail=make('details');
 detail.className='recipe-detail';
 detail.append(make('summary','Voir la recette'));
 detail.append(make('p','Pour '+recipe.parts+' portions, variante proposée.'));
 const ingredients=make('ul');
 for(const [[key,grams]] of choices){
  if(grams>0)ingredients.append(make('li',grams+' g · '+CHEF_INGREDIENTS[key][1]));
 }
 detail.append(ingredients,make('h4','Préparation'),make('p',recipe.steps),
  make('p','Vérifiez les étiquettes, les traces et les quantités. Ce filtre ne garantit pas l’absence d’allergènes.'));
 if(recipe.collection==='glycemic-balance'){const a=make('a','Repères nutritionnels : Afis');a.href=GLYCEMIC_BALANCE_SOURCE;a.target='_blank';a.rel='noopener noreferrer';detail.append(make('p','Collection originale : IG, CG et réponse individuelle non mesurés. Aucun effet garanti.'),a);}
 if(recipe.openLicense===OPEN_CULINARY_LICENSE){
  const source=make('a','Niko Studio Design · CC BY 4.0');
  source.href=OPEN_CULINARY_LICENSE;source.target='_blank';source.rel='noopener noreferrer';
  detail.append(source);
 }
 card.append(detail);
}

function appendChefFallback(out,recipe,selected,parts,format,preparation){
 const list=document.createElement('ul'),warning=document.createElement('p');
 for(const [key,grams] of selected)if(grams>0){
  const item=document.createElement('li');
  item.textContent=format(grams*parts/recipe.parts)+' g — '+CHEF_INGREDIENTS[key][1];
  list.append(item);
 }
 warning.textContent='Calcul nutritionnel indisponible : aucun total calculé. Vérifiez les ingrédients, les traces et les quantités.';
 out.append(list,preparation(recipe),warning);
}

function showChefEmpty(status,list,suggest){
 const search=document.getElementById('adaptiveSearch'),type=document.getElementById('adaptiveCategory');
 const query=search.value.trim();
 const inCategory=r=>chefCategoryMatches(r,type.value);
 const matches=CHEF_RECIPES.some(r=>inCategory(r)&&recipeSearchMatches(r.title,query));
 status.textContent=matches?'Aucune proposition retenue avec vos exclusions. Ne les levez pas pour obtenir un résultat.':
  'Aucune proposition ne correspond à cette recherche dans le catalogue. Le Chef ne crée pas une recette à partir d’un mot.';
 if(query&&CHEF_RECIPES.some(r=>inCategory(r)&&chefChoices(r,foodExclusions,foodTerms))){
  const action=document.createElement('button');action.type='button';action.textContent='Voir d’autres recettes de cette catégorie';
  action.onclick=()=>{search.value='';suggest.click();};list.append(action);
 }
}

document.addEventListener('DOMContentLoaded',()=>{
 const chef=document.getElementById('adaptiveChef');
 if(!chef)return;
 const add=(tag,txt,parent)=>{
  const e=document.createElement(tag);if(txt)e.textContent=txt;parent?.append(e);return e;
 };
 const panel=add('section','');panel.className='food-panel';panel.id='chefPhrasePanel';
 panel.setAttribute('aria-labelledby','chefPhraseTitle');
 chef.before(panel);
 const heading=add('h2','Qu’as-tu envie de cuisiner ?',panel);heading.id='chefPhraseTitle';
 add('p','Recherche dans le catalogue local, sans IA ni envoi de ta phrase.',panel);
 const form=add('form','',panel);
 const label=add('label','Décris ta recette',form);
 const input=add('input','',label);input.type='text';input.maxLength=180;
 input.placeholder='Un goûter au citron pour quatre avec de la farine de riz';
 const parse=add('button','Comprendre ma demande',form);parse.type='submit';
 const status=add('p','',panel);status.setAttribute('role','status');
 const search=add('button','Chercher avec ces critères',panel);search.type='button';search.hidden=true;
 const broaden=add('button','Voir des idées même s’il manque des ingrédients',panel);
 broaden.type='button';broaden.hidden=true;
 const list=add('div','',panel);list.id='chefPhraseResults';
 const fmt=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
 let plan=null,round=0,nutrition=null;
 const names=keys=>keys.map(k=>CHEF_INGREDIENTS[k][1]).join(', ');
 function invalidate(){round++;plan=null;search.hidden=broaden.hidden=true;list.replaceChildren();status.textContent='';}
 input.addEventListener('input',invalidate);
 document.addEventListener('aylina:food-profile',invalidate);
 form.addEventListener('submit',event=>{
  event.preventDefault();invalidate();
  const portions=document.getElementById('adaptiveParts').valueAsNumber;
  const parsed=chefPhrase(input.value,Number.isInteger(portions)?portions:4);
  if(parsed.error){status.textContent=parsed.error;return;}
  plan=parsed;
  status.textContent=['Compris : '+(plan.cats.join(' ou ')||'toutes catégories'),plan.parts+' portions',
   plan.named?'nom : '+plan.named:'',plan.want.length?'souhaité : '+names(plan.want):'',
   plan.have.length?'disponible : '+names(plan.have):''].filter(Boolean).join(' · ');
  search.hidden=false;
 });
 function read(){
  if(!nutrition)nutrition=readNutritionAsset('data/ciqual-2025.json')
   .then(data=>new Map(validateCiqual(data).map(f=>[f[0],f])))
   .catch(()=>{nutrition=null;return null;});
  return nutrition;
 }
 function results(alternatives){
  if(!plan)return;
  const current=plan,id=++round;
  list.replaceChildren();broaden.hidden=true;
  const found=chefPhraseMatches(current,alternatives);
  if(!found.length){
   status.textContent='Aucune recette ne correspond à ces critères avec tes exclusions actuelles.';
   broaden.hidden=alternatives||!current.have.length||!chefPhraseMatches(current,true).length;
   return;
  }
  status.textContent=(alternatives?'Alternatives : certains ingrédients indiqués peuvent manquer. ': '')+found.length+' recette(s) affichée(s) pour '+current.parts+' portions.';
  for(const {recipe,selection} of found){
   const card=add('details','',list);card.className='recipe-detail';
   add('summary',recipe.title,card);
   const ul=add('ul','',card);
   const missing=new Set();
   for(const [key,base] of selection)if(base>0){
    add('li',fmt.format(base*current.parts/recipe.parts)+' g · '+CHEF_INGREDIENTS[key][1],ul);
    if(!current.have.includes(key))missing.add(key);
   }
   if(current.have.length)add('p',missing.size?'À prévoir si non disponible : '+names([...missing])+'.':'Tous les ingrédients figurent dans ta liste. Vérifie les quantités.',card);
   add('p',recipe.steps,card);
   const carbs=add('p','Recherche de l’estimation Ciqual…',card);
   read().then(data=>{
    if(id!==round)return;
    const value=data&&chefCompute(recipe,selection,current.parts,data)?.nutrition?.per;
    carbs.textContent=Number.isFinite(value)?'Glucides estimés : '+fmt.format(value)+' g par portion.':'Glucides non calculés : données indisponibles.';
   });
   add('p','Vérifie les étiquettes, les traces et les quantités. Filtre indicatif, sans garantie allergénique.',card);
  }
 }
 search.onclick=()=>results(false);
 broaden.onclick=()=>results(true);
});
