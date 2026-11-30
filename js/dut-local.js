// Explicit local-only exchange. Model text never enters the recipe renderer.
const DUT_NAMES={lentils:'green lentils',redlentils:'red lentils',chickpeas:'chickpeas',whitebeans:'white beans',redbeans:'kidney beans',quinoa:'quinoa',tomato:'tomato',onion:'onion',parsley:'parsley',tofu:'tofu',chicken:'chicken breast',salmon:'salmon',boiledegg:'hard boiled egg',carrot:'carrot',broccoli:'broccoli',pumpkin:'pumpkin',zucchini:'zucchini',lemon:'lemon',oil:'rapeseed oil',water:'water',coconut:'coconut milk'};
function dutAllowed(exclusions,terms){
 return CHEF_RECIPES.filter(lowGiInspired).flatMap(recipe=>{
  const choices=chefChoices(recipe,exclusions,terms);
  if(!choices||choices.some(s=>s.some(o=>!Object.hasOwn(DUT_NAMES,o[0]))))return [];
  return [{recipe,choices,record:{recipe:recipe.id,slots:choices.map(s=>s.map(o=>o[1]===0?null:DUT_NAMES[o[0]]))}}];
 });
}
function dutResponse(raw,allowed){
 if(typeof raw!=='string'||raw.length>2000)return null;
 try{const x=JSON.parse(raw),entry=allowed.find(a=>a.recipe.id===x?.recipe);if(!entry||!chefModelChoice(raw,entry.recipe,entry.choices))return null;return entry;}catch{return null;}
}
(function(){
 const $=id=>document.getElementById(id);
 const make=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;};
 const panel=make('section');panel.className='food-row';panel.id='dutPanel';
 const details=make('details');details.append(make('summary','DUT — chef local, inspiration IG bas'),make('p','Sélection parmi les recettes Aylina déjà filtrées. Le modèle propose une orientation ; les instructions, quantités et calculs viennent du catalogue. IG du plat non mesuré.'));
 const ingredients=make('div'),request=make('textarea'),response=make('textarea'),status=make('p');
 request.readOnly=true;request.rows=4;request.setAttribute('aria-label','Requête locale DUT');response.rows=3;response.setAttribute('aria-label','Sélection JSON DUT');status.setAttribute('role','status');
 const btn=make('button','Préparer la requête');btn.type='button';
 const run=make('button','Exécuter DUT sur cet ordinateur');run.type='button';run.hidden=true;
 const open=make('button','Ouvrir la recette retenue');open.type='button';open.disabled=true;
 const doc=make('a','Installation locale et licence DUT');doc.href='https://github.com/Nikoju1977/aylina-is-cooking/blob/main/docs/DUT.md';doc.target='_blank';doc.rel='noopener noreferrer';
 const local=location.origin==='http://127.0.0.1:8765';
 let revision=0,controller=null,allowed=[],snapshot='';
 function invalidate(){revision++;controller?.abort();controller=null;snapshot='';request.value='';response.value='';open.disabled=true;run.disabled=true;}
 function refresh(){invalidate();allowed=dutAllowed(foodExclusions,foodTerms);ingredients.replaceChildren();
  const names=[...new Set(allowed.flatMap(a=>a.record.slots.flat()).filter(n=>n&&n!=='water'&&n!=='rapeseed oil'))].sort();
  for(const name of names){const l=make('label'),c=make('input');c.type='checkbox';c.value=name;l.append(c,document.createTextNode(' '+name));ingredients.append(l);}
  btn.disabled=!allowed.length;status.textContent=allowed.length+' recettes candidates après exclusions. Sélectionnez 1 à 8 ingrédients disponibles (noms anglais du modèle).';
 }
 ingredients.addEventListener('change',()=>{invalidate();status.textContent='Préparez une nouvelle requête.';});
 btn.onclick=()=>{invalidate();const selected=[...ingredients.querySelectorAll('input:checked')].map(e=>e.value);
  if(selected.length<1||selected.length>8){status.textContent='Sélectionnez de 1 à 8 ingrédients.';return;}
  snapshot=JSON.stringify({ingredients:selected,candidates:allowed.map(x=>x.record)});request.value=snapshot;
  run.disabled=!local;status.textContent=local?'Requête prête pour exécution locale.':'Copiez la requête dans request.json sur votre ordinateur. Lancez le compagnon local, puis collez uniquement sa réponse JSON.';
 };
 run.hidden=!local;
 run.onclick=async()=>{if(!local||!snapshot||request.value!==snapshot)return;const seq=++revision;controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),180000);run.disabled=true;open.disabled=true;status.textContent='Inférence locale DUT…';
  try{const res=await fetch('/api/dut',{method:'POST',headers:{'Content-Type':'application/json','X-Aylina-DUT':'1'},body:snapshot,credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal});
   if(!res.ok)throw Error('Inférence non retenue');const txt=await res.text();if(seq!==revision)return;
   if(!dutResponse(txt,allowed))throw Error('Réponse non autorisée');response.value=txt;open.disabled=false;status.textContent='Sélection du modèle reçue. Ouvrez la recette, puis confirmez ses variantes.';
  }catch{if(seq===revision)status.textContent='Aucune sélection exploitable. Le chef déterministe reste disponible.';}finally{clearTimeout(timeout);if(seq===revision){controller=null;run.disabled=false;}}
 };
 response.addEventListener('input',()=>{open.disabled=!snapshot||!dutResponse(response.value,allowed);});
 open.onclick=()=>{const current=dutAllowed(foodExclusions,foodTerms),entry=dutResponse(response.value,current);if(!snapshot||!entry){status.textContent='Réponse périmée ou non autorisée.';return;}
  const raw=response.value,seq=revision;goTab('ia');$('adaptiveSearch').value=entry.recipe.title;$('adaptiveCategory').value='ig';$('adaptiveSuggest').click();
  const list=$('adaptiveCards');const observer=new MutationObserver(check);const timer=setTimeout(()=>observer.disconnect(),20000);
  function check(){if(seq!==revision){clearTimeout(timer);observer.disconnect();return;}const card=[...list.children].find(e=>e.dataset.recipe===entry.recipe.id);const field=card?.querySelector('[aria-label="Réponse JSON du modèle"]');if(!field)return;clearTimeout(timer);observer.disconnect();if(!dutResponse(raw,dutAllowed(foodExclusions,foodTerms)))return;field.value=raw;field.closest('details').open=true;field.focus();status.textContent='Vérifiez les variantes puis utilisez « Appliquer la réponse JSON ».';}
  observer.observe(list,{childList:true});check();
 };
 details.append(ingredients,btn,request,run,make('p','Collez la sélection JSON du compagnon local :'),response,open,status,doc);panel.append(details);$('adaptiveChef').prepend(panel);
 document.addEventListener('aylina:food-profile',refresh);window.addEventListener('pagehide',invalidate);refresh();
})();
