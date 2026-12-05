function initAdaptiveChef(){
 markup('screen-ia',`<section class="food-panel" id="adaptiveChef"><h2>Chef Aylina — laboratoire culinaire</h2><p>Propositions originales, filtrées selon les exclusions de session ci-dessus. Vérifier ingrédients, traces et contamination croisée. Recettes non testées en cuisine ; pas de garantie allergénique.</p><label for="adaptiveCategory">Type de recette</label><select id="adaptiveCategory"><option value="">Tous</option><option>Fruit</option><option>Goûter</option><option>Chocolat</option><option>Fête</option><option>Salé</option><option value="ig">Inspiration IG bas</option><option value="equilibre">Équilibre glycémique</option><option value="libre">Collection libre</option></select><label for="adaptiveSearch">Nom de recette dans le catalogue (facultatif)</label><input id="adaptiveSearch" type="search" placeholder="Ex. pudding"><label for="adaptiveParts">Portions égales</label><input id="adaptiveParts" type="number" min="1" max="48" step="1" value="4"><label for="adaptivePantry">Ingrédients disponibles (noms séparés par des virgules, facultatif)</label><input id="adaptivePantry" type="text" placeholder="Pomme épluchée, Farine de riz"><button id="adaptiveSuggest" type="button">Proposer des recettes</button><p id="adaptiveStatus" role="status"></p><div id="adaptiveCards"></div><button id="adaptiveMore" type="button" hidden>Afficher plus de propositions</button></section>`);
 const $=id=>document.getElementById(id),list=$('adaptiveCards'),status=$('adaptiveStatus');
 const make=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;};
 function preparation(recipe){const box=make('section');box.append(make('h4','Préparation pas à pas'));const ol=make('ol');for(const step of recipe.steps.split(/(?<=\.)\s+/))ol.append(make('li',step));box.append(ol);if(lowGiInspired(recipe)){const a=make('a','Source : University of Sydney');a.href=LOW_GI_REFERENCE;a.target='_blank';a.rel='noopener noreferrer';box.append(make('p','Inspiration IG bas : légumineuses. IG de la recette non mesuré, charge glycémique inconnue.'),a);}if(recipe.collection==='glycemic-balance'){const a=make('a','Repères nutritionnels : Afis');a.href=GLYCEMIC_BALANCE_SOURCE;a.target='_blank';a.rel='noopener noreferrer';box.append(make('p','Collection originale Équilibre glycémique : associer légumes, protéines et féculents selon les besoins. Aucun effet glycémique garanti ; IG et CG non mesurés.'),a);}return box;}
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});let catalog=null,extra=null,seq=0,limit=12;
 function clear(){seq++;limit=12;$('adaptiveMore').hidden=true;list.replaceChildren();status.textContent='Paramètres modifiés : relancez les propositions.';}
 async function generate(append=false){
  if(!append)limit=12;$('adaptiveMore').hidden=true;
  const id=++seq;if(!append)list.replaceChildren();const parts=$('adaptiveParts').valueAsNumber,category=$('adaptiveCategory').value;
  if(!Number.isSafeInteger(parts)||parts<1||parts>48){status.textContent='Choisissez de 1 à 48 portions entières.';return;}
  status.textContent='Chargement Ciqual…';
  try{
   if(!catalog)try{const valid=validateCiqual(await readNutritionAsset('data/ciqual-2025.json'));catalog=new Map(valid.map(f=>[f[0],f]));extra=await loadNutrients(valid);}catch{}
   if(id!==seq)return;let count=0,shown=0;
   const pantry=$('adaptivePantry').value.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
   for(const recipe of CHEF_RECIPES){
    if(!chefCategoryMatches(recipe,category)||!recipeSearchMatches(recipe.title,$('adaptiveSearch').value))continue;const choices=chefChoices(recipe,foodExclusions,foodTerms);if(!choices)continue;count++;if(count>limit)continue;shown++;if(list.querySelector('[data-recipe="'+recipe.id+'"]'))continue;
    const card=make('article');card.className='food-row';card.dataset.recipe=recipe.id;card.append(make('h3',recipe.title));
    let selected=choices.map(slot=>slot[0]);const out=make('div');out.className='chef-output';const selects=[];
    function calculate(){
     out.replaceChildren();const result=catalog&&chefCompute(recipe,selected,parts,catalog);
     if(!result){appendChefFallback(out,recipe,selected,parts,fmt,preparation);return;}
     const ul=make('ul');for(const i of result.ingredients)ul.append(make('li',fmt(i.mass)+' g — '+i.name+' (Ciqual '+i.id+' : '+fmt(i.carbs)+' g glucides/100 g)'));
     const shopping=chefShopping(result.ingredients,pantry);const shoppingList=make('ul');for(const i of shopping)shoppingList.append(make('li',fmt(i.mass)+' g — '+i.name));const shop=make('details');shop.append(make('summary','Liste de courses indicative ('+shopping.length+' ingrédients)'),shoppingList,make('p','Vérifiez les quantités disponibles, les marques et les traces. Aucun contrôle de sécurité du placard.'));
     const nutrition=make('p',nutritionSummary(nutrientTotals(result.ingredients.map(i=>({...i,extra:extra?.get(i.id)})),parts)));nutrition.className='chef-nutrition';
     out.append(ul,shop,nutrition,make('p','Glucides estimés : '+fmt(result.nutrition.per)+' g/portion ; '+fmt(result.nutrition.total)+' g au total. '+(result.nutrition.sugarsPer===null?'Sucres : inconnus.':'Dont sucres : '+fmt(result.nutrition.sugarsPer)+' g/portion.')),preparation(recipe),make('p','Peser les ingrédients réels ; vérifier emballages, traces, ustensiles. Sans sucre ajouté ne signifie pas sans glucides.'));
    }
    choices.forEach((slot,i)=>{if(recipe.slots[i].length<2)return;const label=make('label','Variante de base'),sel=make('select');slot.forEach((o,j)=>{const opt=make('option',CHEF_INGREDIENTS[o[0]][1]+' — '+fmt(o[1]*parts/recipe.parts)+' g');opt.value=String(j);sel.append(opt);});sel.addEventListener('change',()=>{selected[i]=slot[Number(sel.value)];calculate();});label.append(sel);card.append(label);selects.push([i,sel]);});
    const changes=choices.map((s,i)=>s[0][0]!==recipe.slots[i][0][0]||s[0][1]!==recipe.slots[i][0][1]?CHEF_INGREDIENTS[recipe.slots[i][0][0]][1]+' → '+CHEF_INGREDIENTS[s[0][0]][1]:null).filter(Boolean);
    if(changes.length)card.append(make('p','Adaptations automatiques : '+changes.join(' ; ')));
    const expert=make('details');expert.append(make('summary','Option avancée : modèle culinaire local'));
    const prompt=make('textarea');prompt.readOnly=true;prompt.rows=5;prompt.value='Choisir une option par liste pour une variante créative. Répondre uniquement en JSON {"recipe":"'+recipe.id+'","options":[indices à partir de zéro]}. Options autorisées : '+JSON.stringify(choices.map(s=>s.map(o=>CHEF_INGREDIENTS[o[0]][1]+' '+o[1]+' g')));
    const input=make('textarea');input.rows=2;input.setAttribute('aria-label','Réponse JSON du modèle');const apply=make('button','Appliquer la réponse JSON');apply.type='button';const notice=make('p');notice.setAttribute('role','status');
    apply.onclick=()=>{const v=chefModelChoice(input.value,recipe,choices);if(!v){notice.textContent='Réponse refusée : seuls les choix autorisés sont acceptés.';return;}selected=v;for(const [i,s] of selects)s.value=String(choices[i].indexOf(v[i]));calculate();notice.textContent='Variante contrôlée appliquée.';};
    expert.append(make('p','Copiez ce prompt dans un modèle local Ollama. Collez uniquement sa réponse JSON. Aucune connexion au modèle depuis Aylina.'),prompt,input,apply,notice);
    card.append(out,expert);calculate();list.append(card);
   }
   $('adaptiveMore').hidden=count<=limit;status.textContent=count?shown+' sur '+count+' propositions après filtrage indicatif — '+(catalog?'ANSES Ciqual 2025.':'Calcul nutritionnel indisponible.'):'';if(!count)showChefEmpty(status,list,$('adaptiveSuggest'));
  }catch(e){if(id===seq)status.textContent='Catalogue indisponible : aucune estimation proposée.';}
 }
 $('adaptiveSuggest').onclick=()=>{generate();status.tabIndex=-1;status.focus({preventScroll:true});status.scrollIntoView({block:'start'});};$('adaptiveMore').onclick=()=>{limit+=12;generate(true);};$('adaptiveParts').addEventListener('input',clear);$('adaptiveSearch').addEventListener('input',clear);$('adaptivePantry').addEventListener('input',clear);$('adaptiveCategory').addEventListener('change',clear);document.addEventListener('aylina:food-profile',clear);
}
initAdaptiveChef();
