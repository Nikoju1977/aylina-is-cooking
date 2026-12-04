'use strict';
// Local pantry matching. A listed ingredient does not imply enough quantity or allergen safety.
const PANTRY_ALIASES={
 apple:['pomme','pommes'],pear:['poires'],banana:['banane','bananes'],mango:['mangue','mangues'],
 pineapple:['ananas'],blueberry:['myrtilles'],carrot:['carottes'],raspberry:['framboises'],
 strawberry:['fraises'],lemon:['citron','citrons'],wheat:['farine de blé'],egg:['œuf','œufs','oeuf','oeufs'],
 oil:['huile de colza'],butter:['beurre','beurre doux'],chickpea:['pois chiches'],lentil:['lentille','lentilles']
};
function pantryMatch(raw,excluded,terms){
 const names=new Map();
 for(const [key,ingredient] of Object.entries(CHEF_INGREDIENTS)){
  for(const name of [ingredient[1],...(PANTRY_ALIASES[key]||[])]){
   const text=foodNormalize(name);
   if(names.has(text)&&names.get(text)!==key)names.set(text,null);
   else names.set(text,key);
  }
 }
 const tokens=[...new Set(raw.split(/[,;\n]+/).map(foodNormalize).filter(Boolean))].slice(0,20);
 const have=new Set(tokens.map(t=>names.get(t)).filter(Boolean));
 const unknown=tokens.filter(t=>!names.get(t));
 const results=[];
 if(have.size)for(const recipe of CHEF_RECIPES){
  const slots=chefChoices(recipe,excluded,terms);
  if(!slots)continue;
  const chosen=slots.map(slot=>slot.find(o=>o[1]>0&&have.has(o[0]))||slot.find(o=>o[1]===0)||slot[0]);
  const quantities=new Map();
  for(const [key,mass] of chosen)if(mass>0)quantities.set(key,(quantities.get(key)||0)+mass);
  const ingredients=[...quantities].map(([key,mass])=>({name:CHEF_INGREDIENTS[key][1],mass,have:have.has(key)}));
  const missing=ingredients.filter(ingredient=>!ingredient.have);
  const matches=ingredients.length-missing.length;
  if(matches)results.push({recipe,ingredients,missing,matches});
 }
 results.sort((a,b)=>a.missing.length-b.missing.length||b.matches-a.matches||a.recipe.title.localeCompare(b.recipe.title,'fr'));
 return {unknown,results};
}
document.addEventListener('DOMContentLoaded',()=>{
 const anchor=document.querySelector('#screen-home .studio-primary');
 if(!anchor)return;
 const add=(tag,text,host)=>{const e=document.createElement(tag);if(text)e.textContent=text;host?.append(e);return e;};
 const open=add('button','Avec ce que j’ai');open.type='button';open.className='studio-primary pantry-open';
 open.setAttribute('aria-haspopup','dialog');anchor.after(open);
 const panel=add('dialog','',document.body);panel.id='pantryDialog';panel.setAttribute('aria-labelledby','pantryTitle');
 const heading=add('h2','Avec ce que j’ai',panel);heading.id='pantryTitle';
 add('p','Saisissez les ingrédients séparés par des virgules. Les idées respectent vos exclusions de session, sans garantir l’absence d’allergènes ou de traces.',panel);
 const form=add('form','',panel);
 const label=add('label','Ingrédients disponibles',form);
 const input=add('input','',label);input.type='text';input.maxLength=500;input.placeholder='Ex. bananes, farine de riz, huile de colza';input.autofocus=true;
 const partsLabel=add('label','Nombre de portions',form);
 const parts=add('input','',partsLabel);parts.type='number';parts.min=1;parts.max=48;parts.step=1;parts.value=4;parts.inputMode='numeric';
 const search=add('button','Trouver des recettes',form);search.type='submit';
 const close=add('button','Fermer',form);close.type='button';close.onclick=()=>panel.close();
 const status=add('p','',panel);status.setAttribute('role','status');
 const list=add('div','',panel);list.id='pantryResults';
 const fmt=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1});
 let last=null;
 function render(){
  list.replaceChildren();
  const servings=parts.valueAsNumber;
  if(!last||!Number.isInteger(servings)||servings<1||servings>48){status.textContent='Choisissez un nombre entier de portions de 1 à 48.';return;}
  const {unknown,results}=pantryMatch(last,foodExclusions,foodTerms);
  status.textContent=(results.length?Math.min(results.length,6)+' idées affichées, les plus faciles à compléter en premier.':'Aucune recette correspondante. Essayez des noms précis, sans lever vos exclusions.')
   +(unknown.length?' Non reconnus : '+unknown.join(', ')+'.':'');
  if(results.length)add('p','Vérifiez les quantités réellement disponibles et les étiquettes. Aucune quantité du placard n’est présumée.',list);
  for(const {recipe,ingredients,missing,matches} of results.slice(0,6)){
   const card=add('article','',list);card.dataset.recipe=recipe.id;
   add('h3',recipe.title,card);
   add('p',matches+' ingrédient(s) indiqué(s) · '+missing.length+' à ajouter',card);
   if(missing.length){
    const shopping=add('details','',card);
    add('summary','Liste de courses indicative',shopping);
    const shoppingList=add('ul','',shopping);
    for(const ingredient of missing)add('li',fmt.format(ingredient.mass*servings/recipe.parts)+' g · '+ingredient.name,shoppingList);
   }
   const detail=add('details','',card);add('summary','Ingrédients et préparation',detail);
   const ul=add('ul','',detail);
   for(const ingredient of ingredients)add('li',fmt.format(ingredient.mass*servings/recipe.parts)+' g · '+ingredient.name+(ingredient.have?' (indiqué)':' (à ajouter)'),ul);
   add('p',recipe.steps,detail);
  }
 }
 open.onclick=()=>panel.showModal();
 panel.addEventListener('close',()=>open.focus({preventScroll:true}));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!input.value.trim()){last=null;list.replaceChildren();status.textContent='Ajoutez au moins un ingrédient.';return;}
  last=input.value;render();
 });
 input.addEventListener('input',()=>{last=null;list.replaceChildren();status.textContent='Relancez la recherche avec vos ingrédients.';});
 parts.addEventListener('input',()=>{if(last)render();});
 document.addEventListener('aylina:food-profile',()=>{if(last)render();});
});
