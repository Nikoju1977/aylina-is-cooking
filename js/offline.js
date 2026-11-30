// Opt-in only. No profile, barcode or calculation results are cached.
(function(){
 const $=id=>document.getElementById(id);
 markup('screen-profile',`<section class="food-panel"><h2>Mode hors connexion</h2><p>Téléchargez une copie cohérente des fichiers et des catalogues Ciqual. Les recettes et calculs restent disponibles sans réseau. Les fiches Open Food Facts nécessitent une connexion ; elles ne sont jamais mises en cache. Les exclusions restent limitées à la session.</p><button id="offlineEnable" type="button">Télécharger / vérifier la mise à jour</button><button id="offlineDisable" type="button">Supprimer la copie hors connexion</button><p id="offlineStatus" role="status">Mode hors connexion non vérifié.</p></section>`);
 const status=$('offlineStatus'),enable=$('offlineEnable'),disable=$('offlineDisable'),prefix='aylina-is-cooking-static-v1-';
 if(!('serviceWorker' in navigator)||!('caches' in window)){enable.disabled=disable.disabled=true;status.textContent='Fonction indisponible sur ce navigateur.';return;}
 const scope=new URL('./',document.baseURI).href;
 async function registration(){const r=await navigator.serviceWorker.getRegistration(scope);return r?.scope===scope?r:null;}
 async function show(){
  const r=await registration();
  status.textContent=r?.waiting?'Nouvelle copie prête : fermez toutes les fenêtres Aylina puis rouvrez.':r?.active?'Copie hors connexion installée. Les données de cette version restent locales.':'Copie hors connexion non installée.';
 }
 enable.onclick=async()=>{
  enable.disabled=disable.disabled=true;
  try{
   if(!navigator.onLine)throw Error('Connexion requise.');
   status.textContent='Vérification et téléchargement des fichiers publics…';
   const r=await navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});
   await r.update();
   const w=r.installing;
   if(w)await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Téléchargement trop lent.')),90000);
    function state(){if(w.state==='installed'||w.state==='activated'){clearTimeout(timer);w.removeEventListener('statechange',state);resolve();}else if(w.state==='redundant'){clearTimeout(timer);w.removeEventListener('statechange',state);reject(Error('Copie non validée.'));}}
    w.addEventListener('statechange',state);state();
   });
   await show();
  }catch{status.textContent='Copie non confirmée. Réessayez en ligne ; les fonctions ordinaires restent disponibles.';}
  finally{enable.disabled=disable.disabled=false;}
 };
 disable.onclick=async()=>{
  if(!confirm('Supprimer uniquement la copie hors connexion Aylina ?'))return;
  try{const r=await registration();if(r)await r.unregister();for(const key of await caches.keys())if(key.startsWith(prefix))await caches.delete(key);status.textContent='Copie supprimée. Rechargez en ligne pour quitter le mode hors connexion.';}
  catch{status.textContent='Suppression non confirmée.';}
 };
 navigator.serviceWorker.addEventListener('controllerchange',()=>show().catch(()=>{}));show().catch(()=>{});
})();
