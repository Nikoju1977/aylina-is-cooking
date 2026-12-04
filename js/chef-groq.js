'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const anchor=document.getElementById('adaptiveChef');if(!anchor)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const panel=el('section');panel.className='food-panel';panel.id='chefGroqPanel';
 const style=el('select');style.id='chefGroqStyle';
 for(const [v,t] of [['rapide','Rapide'],['original','Original'],['simple','Simple'],['gourmand','Gourmand']]){const o=el('option',t);o.value=v;style.append(o);}
 const label=el('label','Style de recette');label.htmlFor=style.id;
 const token=el('input');token.type='password';token.autocomplete='off';token.id='chefGroqToken';token.maxLength=256;
 const keyLabel=el('label','Code d’accès Chef IA (pas la clé Groq)');keyLabel.htmlFor=token.id;
 const consent=el('input');consent.type='checkbox';const consentLabel=el('label',' Autoriser un appel Groq avec le style et les titres publics du catalogue, sans profil, allergies ni placard.');consentLabel.prepend(consent);
 const btn=el('button','Choisir avec Groq');btn.type='button';
 const status=el('p','Chef local disponible sans clé.');status.setAttribute('role','status');
 const output=el('div');let seq=0,controller=null;
 const $=id=>document.getElementById(id);
 function invalidate(){seq++;controller?.abort();output.replaceChildren();status.textContent='Paramètres modifiés : relancez le Chef IA.';}
 function eligible(r){return Boolean(chefChoices(r,foodExclusions,foodTerms));}
 function local(message){status.textContent=message+' — propositions locales disponibles.';$('adaptiveSuggest').click();}
 for(const id of ['adaptiveCategory','adaptiveSearch','adaptiveParts','adaptivePantry'])$(id).addEventListener('input',invalidate);
 style.addEventListener('change',invalidate);document.addEventListener('aylina:food-profile',invalidate);
 btn.onclick=async()=>{
  if(!consent.checked){status.textContent='Autorisez d’abord l’appel Groq.';return;}
  if(token.value.length<32){status.textContent='Code d’accès Chef IA requis (32 caractères minimum).';return;}
  const category=$('adaptiveCategory').value;
  // Candidate selection does NOT depend on personal exclusions, search text or pantry.
  const candidates=CHEF_RECIPES.filter(r=>category==='ig'?lowGiInspired(r):!category||r.cat===category).slice(0,20);
  if(!candidates.length){local('Aucune idée disponible');return;}
  const current=++seq;controller?.abort();controller=new AbortController();btn.disabled=true;output.replaceChildren();status.textContent='Groq classe les recettes…';
  const timer=setTimeout(()=>controller?.abort(),16000);
  try{
   const res=await fetch(new URL('api/chef-groq',document.baseURI),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token.value},body:JSON.stringify({style:style.value,recipes:candidates.map(({id,title})=>({id,title}))}),cache:'no-store',redirect:'error',signal:controller.signal});
   if(current!==seq)return;
   if(!res.ok){local(res.status===429?'Quota ou limite atteint':res.status===401?'Code d’accès refusé':'Groq indisponible');return;}
   const data=await res.json();if(current!==seq)return;
   const ids=data?.ids;
   if(!Array.isArray(ids)||ids.length<1||ids.length>candidates.length||new Set(ids).size!==ids.length||!ids.every(id=>candidates.some(r=>r.id===id))){local('Réponse IA invalide');return;}
   const ranked=ids.map(id=>candidates.find(r=>r.id===id)).filter(eligible).slice(0,5);
   if(!ranked.length){local('Aucune proposition IA après filtrage');return;}
   status.textContent='Classement IA Groq, filtré localement. Vérifiez ingrédients et traces.';
   for(const r of ranked){const b=el('button',r.title);b.type='button';b.onclick=()=>{if(!eligible(r)){invalidate();return;}$('adaptiveSearch').value=r.title;$('adaptiveSuggest').click();};output.append(b);}
  }catch{if(current===seq)local('Groq indisponible');}
  finally{clearTimeout(timer);btn.disabled=false;token.value='';consent.checked=false;controller=null;}
 };
 panel.append(el('h2','Chef IA Groq — gratuit'),el('p','Classement facultatif des recettes existantes. Les calculs Ciqual et exclusions restent locaux. Aucun conseil médical ni nouvelle recette inventée.'),label,style,keyLabel,token,consentLabel,btn,status,output);
 anchor.before(panel);
});
