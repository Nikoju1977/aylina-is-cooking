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
