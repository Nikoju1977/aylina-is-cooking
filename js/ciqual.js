// Data are served locally with Aylina; never send dietary preferences to a third party.
function validateCiqual(d){
 if(!d||d.doi!=='10.57745/RDMHWY'||d.sourceMd5!=='0d9758ce23f3f13dd63a005bc1bb4f2c'||d.unit!=='g/100 g'||!Array.isArray(d.foods)||d.foods.length!==3484)throw Error('Catalogue invalide');
 const ids=new Set();
 for(const f of d.foods){
  if(!Array.isArray(f)||f.length!==4||typeof f[0]!=='string'||ids.has(f[0])||typeof f[1]!=='string'||!f[1]||[f[2],f[3]].some(v=>v!==null&&(!Number.isFinite(v)||v<0||v>100))||(f[3]!==null&&(f[2]===null||f[3]>f[2])))throw Error('Valeurs invalides');
  ids.add(f[0]);
 }
 return d.foods;
}
function initCiqual(){
 const $=id=>document.getElementById(id),make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 const list=$('ciqualRows'),output=$('ciqualResult'),search=$('ciqualSearch'),choices=$('ciqualChoices');
 let foods=[],extra=null,loading=false;
 const invalidate=()=>{output.textContent='Valeurs modifiées : recalculer.';};
 function add(food=null){
  if(list.children.length>=50)return;
  const row=make('fieldset');row.className='food-row';row.append(make('legend','Ingrédient'));
  const name=make('label','Nom / état cru ou cuit');const title=make('input');title.type='text';title.value=food?food[1]:'';if(food)title.readOnly=true;name.append(title);row.append(name);
  if(food)row.append(make('p','Source : Ciqual 2025, code '+food[0]+'. Moyenne alimentaire, pas une fiche allergènes.'));
  for(const [key,labelText,value] of [['mass','Poids consommé (g)',null],['carbs','Glucides (g / 100 g)',food?food[2]:null],['sugars','Dont sucres (g / 100 g), facultatif',food?food[3]:null]]){
   const label=make('label',labelText),input=make('input');input.type='number';input.dataset.field=key;input.min='0';input.step='any';input.inputMode='decimal';input.value=value===null?'':String(value);if(food&&key!=='mass')input.readOnly=true;label.append(input);row.append(label);
  }
  const details=make('details');details.append(make('summary','Énergie, protéines, lipides, fibres et sel'));
  NUTRIENT_META.forEach(([key,labelText,unit],i)=>{const label=make('label',labelText+' ('+unit+' / 100 g), facultatif'),input=make('input');input.type='number';input.dataset.field=key;input.min='0';input.max=i===0?'1000':'100';input.step='any';input.inputMode='decimal';const v=food?extra?.get(food[0])?.[i]:null;input.value=v==null?'':String(v);input.readOnly=!!food;label.append(input);details.append(label);});row.append(details);
  const remove=make('button','Retirer');remove.type='button';remove.onclick=()=>{row.remove();invalidate();};row.append(remove);list.append(row);invalidate();
 }
 function display(){
  choices.replaceChildren();const q=foodNormalize(search.value);
  if(q.length<2)return;
  for(const f of foods.filter(x=>foodNormalize(x[1]).includes(q)).slice(0,30)){
   const btn=make('button',f[1]+' — '+(f[2]===null?'glucides inconnus':f[2]+' g/100 g'));btn.type='button';btn.disabled=f[2]===null;btn.onclick=()=>{add(f);choices.replaceChildren();search.value='';};choices.append(btn);
  }
  if(!choices.children.length)choices.textContent='Aucun résultat.';
 }
 async function load(){
  if(loading||foods.length)return;loading=true;$('ciqualStatus').textContent='Chargement…';
  try{const res=await fetch('data/ciqual-2025.json',{credentials:'same-origin'});if(!res.ok)throw Error('HTTP '+res.status);const valid=validateCiqual(await res.json());extra=await loadNutrients(valid);foods=valid;$('ciqualStatus').textContent=foods.length+' aliments Ciqual 2025 disponibles. Vérifiez le produit et les étiquettes.';display();}
  catch(e){$('ciqualStatus').textContent='Catalogue indisponible. Réessayer ou saisir les valeurs de l’étiquette.';}
  finally{loading=false;}
 }
 $('ciqualLoad').onclick=load;search.addEventListener('input',display);$('ciqualManual').onclick=()=>add();
 list.addEventListener('input',invalidate);$('ciqualParts').addEventListener('input',invalidate);
 $('ciqualCalculate').onclick=()=>{
  const vals=[...list.children].map(r=>{const get=k=>r.querySelector('[data-field="'+k+'"]');return {mass:get('mass').valueAsNumber,carbs:get('carbs').valueAsNumber,sugars:get('sugars').value===''?null:get('sugars').valueAsNumber,extra:NUTRIENT_META.map(([key])=>get(key).value===''?null:get(key).valueAsNumber)};});
  const v=foodCarbs(vals,$('ciqualParts').valueAsNumber);
  if(!v){output.textContent='Données manquantes ou invalides. Vérifiez chaque poids et les valeurs nutritionnelles.';return;}
  const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
  output.textContent='Glucides totaux : '+fmt(v.total)+' g ; par portion : '+fmt(v.per)+' g. '+(v.sugars===null?'Sucres : données incomplètes.':'Dont sucres par portion : '+fmt(v.sugarsPer)+' g.')+' Estimation alimentaire à vérifier, pas une dose. '+nutritionSummary(nutrientTotals(vals,$('ciqualParts').valueAsNumber));
 };
}
