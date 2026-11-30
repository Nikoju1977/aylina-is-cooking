// Optional real local language model. Only bounded variant IDs cross the worker boundary.
function culinaryVariants(choices){
 if(!Array.isArray(choices)||!choices.length||choices.length>8||choices.some(s=>!Array.isArray(s)||!s.length||s.length>4))return [];
 let combos=[[]];for(const slot of choices){combos=combos.flatMap(c=>slot.map((_,i)=>[...c,i]));if(combos.length>32)return [];}
 return combos;
}
function culinaryAiSelection(raw,variants){
 if(typeof raw!=='string'||raw.length>24||!/^\s*\d{1,2}\s*$/.test(raw))return null;
 const n=Number(raw);return Number.isSafeInteger(n)&&n>=1&&n<=variants.length?variants[n-1]:null;
}
const culinaryAi=(()=>{
 let worker=null,pending=null,consented=false,id=0;
 function stop(reason='IA arrêtée.'){
  if(worker)worker.terminate();worker=null;
  if(pending){const p=pending;pending=null;clearTimeout(p.timer);p.reject(Error(reason));}
 }
 async function select(recipe,choices,progress=()=>{}){
  if(pending)throw Error('Une génération est déjà en cours.');
  const variants=culinaryVariants(choices);
  if(variants.length<2)throw Error('Aucune autre variante autorisée.');
  if(!consented){
   if(!globalThis.confirm('Activer le modèle IA local SmolLM2 ? Téléchargement initial des poids : 182 Mo, plus moteur et fichiers. Calcul sur votre appareil, aucun compte ni clé. Peut être lent.'))throw Error('Activation annulée.');
   consented=true;
  }
  if(typeof Worker!=='function')throw Error('Ce navigateur ne permet pas le moteur local.');
  // Never send personal free text, medical profile, or nutritional values.
  const prompt='Choose a creative cooking variant of '+recipe.title+'. Reply with ONLY its number, no words. Options:\n'+variants.map((v,i)=>(i+1)+': '+v.map((n,j)=>{const o=choices[j][n];return CHEF_INGREDIENTS[o[0]][1]+' '+o[1]+' g';}).join(', ')).join('\n')+'\nNumber:';
  if(prompt.length>5000)throw Error('Trop de variantes.');
  if(!worker)worker=new Worker(new URL('js/culinary-ai-worker.mjs',document.baseURI),{type:'module'});
  const requestId=++id;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>stop('IA locale trop lente ou téléchargement indisponible.'),180000);
   pending={id:requestId,resolve,reject,timer};
   worker.onmessage=e=>{
    if(!pending||e.data?.id!==pending.id)return;
    const msg=e.data;
    if(msg.type==='progress'){progress(msg.stage==='generating'?'Génération locale en cours…':'Chargement du modèle local…');return;}
    const p=pending;pending=null;clearTimeout(p.timer);
    if(msg.type!=='result'){stop();p.reject(Error('Modèle indisponible sur cet appareil.'));return;}
    const selection=culinaryAiSelection(msg.text,variants);
    if(!selection){p.reject(Error('Réponse IA non conforme : aucune modification appliquée.'));return;}
    p.resolve(JSON.stringify({recipe:recipe.id,options:selection}));
   };
   worker.onerror=()=>stop('Erreur du moteur local. Les variantes manuelles restent disponibles.');
   try{worker.postMessage({id:requestId,prompt});}catch{stop('Impossible de lancer le moteur local.');}
  });
 }
 return {select,stop};
})();
if(typeof document!=='undefined'){
 document.addEventListener('aylina:food-profile',()=>culinaryAi.stop('Exclusions modifiées.'));
 document.addEventListener('aylina:tab',e=>{if(e.detail!=='ia')culinaryAi.stop();});
 window.addEventListener('pagehide',()=>culinaryAi.stop());
}
