function initAdaptiveChef(){
 markup('screen-ia',`<section class="food-panel" id="adaptiveChef"><h2>Chef Aylina — laboratoire culinaire</h2><p>Propositions originales, filtrées selon les exclusions de session ci-dessus. Vérifier ingrédients, traces et contamination croisée. Recettes non testées en cuisine ; pas de garantie allergénique.</p><label for="adaptiveCategory">Type de dessert</label><select id="adaptiveCategory"><option value="">Tous</option><option>Fruit</option><option>Goûter</option><option>Chocolat</option><option>Fête</option></select><label for="adaptiveParts">Portions égales</label><input id="adaptiveParts" type="number" min="1" max="48" step="1" value="4"><label for="adaptivePantry">Ingrédients disponibles (noms séparés par des virgules, facultatif)</label><input id="adaptivePantry" type="text" placeholder="Pomme épluchée, Farine de riz"><button id="adaptiveSuggest" type="button">Proposer des recettes</button><p id="adaptiveStatus" role="status"></p><div id="adaptiveCards"></div></section>`);
 const $=id=>document.getElementById(id),list=$('adaptiveCards'),status=$('adaptiveStatus');
 const make=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;};
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});let catalog=null,seq=0;
 function clear(){culinaryAi.stop();seq++;list.replaceChildren();status.textContent='Paramètres modifiés : relancez les propositions.';}
 async function generate(){
  culinaryAi.stop();const id=++seq;list.replaceChildren();const parts=$('adaptiveParts').valueAsNumber,category=$('adaptiveCategory').value;
  if(!Number.isSafeInteger(parts)||parts<1||parts>48){status.textContent='Choisissez de 1 à 48 portions entières.';return;}
  status.textContent='Chargement Ciqual…';
  try{
   if(!catalog){const res=await fetch('data/ciqual-2025.json',{credentials:'same-origin'});if(!res.ok)throw Error('catalogue');catalog=new Map(validateCiqual(await res.json()).map(f=>[f[0],f]));}
   if(id!==seq)return;let count=0;
   const pantry=$('adaptivePantry').value.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
   for(const recipe of CHEF_RECIPES){
    if(category&&recipe.cat!==category)continue;const choices=chefChoices(recipe,foodExclusions,foodTerms);if(!choices)continue;
    const card=make('article');card.className='food-row';card.dataset.recipe=recipe.id;card.append(make('h3',recipe.title));
    let selected=choices.map(slot=>slot[0]);const out=make('div');out.className='chef-output';const selects=[];
    function calculate(){
     out.replaceChildren();const result=chefCompute(recipe,selected,parts,catalog);
     if(!result){out.append(make('p','Données insuffisantes : aucun total calculé.'));return;}
     const ul=make('ul');for(const i of result.ingredients)ul.append(make('li',fmt(i.mass)+' g — '+i.name+' (Ciqual '+i.id+' : '+fmt(i.carbs)+' g glucides/100 g)'));
     const shopping=chefShopping(result.ingredients,pantry);const shoppingList=make('ul');for(const i of shopping)shoppingList.append(make('li',fmt(i.mass)+' g — '+i.name));const shop=make('details');shop.append(make('summary','Liste de courses indicative ('+shopping.length+' ingrédients)'),shoppingList,make('p','Vérifiez les quantités disponibles, les marques et les traces. Aucun contrôle de sécurité du placard.'));
     out.append(ul,shop,make('p','Glucides estimés : '+fmt(result.nutrition.per)+' g/portion ; '+fmt(result.nutrition.total)+' g au total. '+(result.nutrition.sugarsPer===null?'Sucres : inconnus.':'Dont sucres : '+fmt(result.nutrition.sugarsPer)+' g/portion.')),make('p',recipe.steps),make('p','Peser les ingrédients réels ; vérifier emballages, traces, ustensiles. Sans sucre ajouté ne signifie pas sans glucides.'));
    }
    choices.forEach((slot,i)=>{if(recipe.slots[i].length<2)return;const label=make('label','Variante de base'),sel=make('select');slot.forEach((o,j)=>{const opt=make('option',CHEF_INGREDIENTS[o[0]][1]+' — '+o[1]+' g');opt.value=String(j);sel.append(opt);});sel.addEventListener('change',()=>{selected[i]=slot[Number(sel.value)];calculate();});label.append(sel);card.append(label);selects.push([i,sel]);});
    const changes=choices.map((s,i)=>s[0][0]!==recipe.slots[i][0][0]||s[0][1]!==recipe.slots[i][0][1]?CHEF_INGREDIENTS[recipe.slots[i][0][0]][1]+' → '+CHEF_INGREDIENTS[s[0][0]][1]:null).filter(Boolean);
    if(changes.length)card.append(make('p','Adaptations automatiques : '+changes.join(' ; ')));
    const expert=make('details');expert.append(make('summary','Option avancée : modèle culinaire local'));
    const prompt=make('textarea');prompt.readOnly=true;prompt.rows=5;prompt.value='Choisir une option par liste pour une variante créative. Répondre uniquement en JSON {"recipe":"'+recipe.id+'","options":[indices à partir de zéro]}. Options autorisées : '+JSON.stringify(choices.map(s=>s.map(o=>CHEF_INGREDIENTS[o[0]][1]+' '+o[1]+' g')));
    const input=make('textarea');input.rows=2;input.setAttribute('aria-label','Réponse JSON du modèle');const apply=make('button','Appliquer la réponse JSON');apply.type='button';const notice=make('p');notice.setAttribute('role','status');
    apply.onclick=()=>{const v=chefModelChoice(input.value,recipe,choices);if(!v){notice.textContent='Réponse refusée : seuls les choix autorisés sont acceptés.';return;}selected=v;for(const [i,s] of selects)s.value=String(choices[i].indexOf(v[i]));calculate();notice.textContent='Variante contrôlée appliquée.';};
    const ai=make('button','Proposer avec l’IA locale gratuite');ai.type='button';ai.className='culinary-ai-start';ai.disabled=culinaryVariants(choices).length<2;
    const stop=make('button','Arrêter l’IA');stop.type='button';stop.disabled=true;
    const aiStatus=make('p');aiStatus.className='culinary-ai-status';aiStatus.setAttribute('role','status');
    ai.onclick=async()=>{ai.disabled=true;stop.disabled=false;aiStatus.textContent='Préparation du modèle…';try{
     const raw=await culinaryAi.select(recipe,choices,msg=>{aiStatus.textContent=msg;});
     if(id!==seq||!card.isConnected)return;
     const v=chefModelChoice(raw,recipe,choices);if(!v)throw Error('Variante refusée.');
     selected=v;for(const [i,s] of selects)s.value=String(choices[i].indexOf(v[i]));calculate();aiStatus.textContent='Variante proposée par le modèle local, puis recalculée par Aylina. Vérifiez les ingrédients.';
    }catch(e){if(id===seq&&card.isConnected)aiStatus.textContent=e.message;}finally{ai.disabled=culinaryVariants(choices).length<2;stop.disabled=true;}};
    stop.onclick=()=>culinaryAi.stop();
    expert.append(make('p','SmolLM2 135M : modèle généraliste local facultatif, sans clé ni abonnement. Poids 182 Mo ; téléchargement initial et mémoire nécessaires. Il choisit exclusivement parmi les variantes permises, sans produire de données nutritionnelles.'),ai,stop,aiStatus,make('p','Alternative : copier le prompt dans Ollama puis coller sa réponse JSON.'),prompt,input,apply,notice);
    card.append(out,expert);calculate();list.append(card);count++;
   }
   status.textContent=count?count+' propositions après filtrage indicatif — ANSES Ciqual 2025.':'Aucune proposition retenue. Ne levez pas les exclusions.';
  }catch(e){if(id===seq)status.textContent='Catalogue indisponible : aucune estimation proposée.';}
 }
 $('adaptiveSuggest').onclick=generate;$('adaptiveParts').addEventListener('input',clear);$('adaptivePantry').addEventListener('input',clear);$('adaptiveCategory').addEventListener('change',clear);document.addEventListener('aylina:food-profile',clear);
}
initAdaptiveChef();
