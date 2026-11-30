// Native camera when supported; manual barcode works without camera permissions.
function initOff(){
 markup('screen-calc',`<section class="food-panel" id="offPanel"><h2>Scanner un produit emballé</h2><p>Source collaborative <a href="https://fr.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a> (ODbL). Vérifiez toujours les données sur l'emballage actuel. L'absence de signalement ne prouve pas l'absence d'allergène.</p><label for="offCode">Code-barres (GTIN)</label><input id="offCode" type="text" inputmode="numeric" autocomplete="off" maxlength="14"><button id="offSearch" type="button">Rechercher le produit</button><button id="offCamera" type="button">Scanner avec la caméra</button><button id="offStop" type="button" disabled>Arrêter la caméra</button><video id="offVideo" hidden playsinline muted style="width:100%;max-height:240px"></video><p id="offStatus" role="status"></p><div id="offDetails" hidden><h3 id="offName"></h3><p id="offSource"></p><p id="offNutrition"></p><p id="offIngredients"></p><p id="offAllergens"></p><p id="offWarning" role="status"></p><a id="offLink" target="_blank" rel="noopener noreferrer">Consulter la fiche source</a><fieldset><legend>Quantité consommée</legend><label for="offAmount">Quantité</label><input id="offAmount" type="number" min="0" step="any" inputmode="decimal"><label for="offUnit">Unité figurant sur l'étiquette</label><select id="offUnit"><option value="">Choisir</option><option value="g">g — étiquette par 100 g</option><option value="ml">ml — étiquette par 100 ml</option></select><label><input id="offConfirm" type="checkbox"> J'ai comparé les valeurs et leur unité avec l'emballage.</label><button id="offCalc" type="button">Calculer les glucides consommés</button><p id="offResult" role="status"></p></fieldset></div></section>`);
 const $=id=>document.getElementById(id),status=$('offStatus'),video=$('offVideo');
 let product=null,request=null,seq=0,stream=null,scanSeq=0,timer=null,lastRequest=0;
 const set=(id,v)=>$(id).textContent=v,fmt=v=>v===null?'non renseigné':v.toLocaleString('fr-FR',{maximumFractionDigits:2})+' g';
 const clear=()=>{product=null;$('offDetails').hidden=true;$('offConfirm').checked=false;$('offUnit').value='';$('offAmount').value='';set('offResult','');};
 function stop(){
  scanSeq++;clearTimeout(timer);timer=null;
  if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
  video.pause();video.srcObject=null;video.hidden=true;$('offStop').disabled=true;$('offCamera').disabled=false;
 }
 function review(){
  if(!product)return;
  const a=offAssessment(product,foodExclusions,foodTerms);
  const parts=[];
  if(a.declared.length)parts.push('Allergènes signalés correspondant aux exclusions : '+a.declared.join(', ')+'.');
  if(a.traces.length)parts.push('Traces signalées correspondant aux exclusions : '+a.traces.join(', ')+'.');
  if(a.custom.length)parts.push('Termes personnels repérés : '+a.custom.join(', ')+'.');
  if(!a.warning)parts.push('Aucune correspondance détectée dans les champs disponibles.');
  if(a.incomplete)parts.push('Informations incomplètes.');
  parts.push('Ne jamais considérer ce résultat comme une garantie : contrôler ingrédients, traces et contamination croisée sur l’emballage.');
  set('offWarning',parts.join(' '));
 }
 function show(p){
  product=p;$('offDetails').hidden=false;set('offName',p.name+(p.brands?' — '+p.brands:''));
  set('offSource','Code '+p.code+' · dernière modification de la fiche : '+(p.modified?new Date(p.modified*1000).toLocaleDateString('fr-FR'):'inconnue'));
  set('offNutrition','Valeurs publiées pour 100 g ou 100 ml : glucides '+fmt(p.carbs)+' ; dont sucres '+fmt(p.sugars)+'. Confirmer la base sur l’étiquette.');
  set('offIngredients','Ingrédients : '+(p.ingredients||'non renseignés'));
  const tags=t=>t?.length?t.join(', '):'non renseignés / aucun signalement';
  set('offAllergens','Allergènes signalés : '+tags(p.allergens)+' ; traces : '+tags(p.traces)+'.');
  $('offLink').href='https://fr.openfoodfacts.org/produit/'+p.code;review();
 }
 function cancel(){seq++;request?.abort();request=null;$('offSearch').disabled=false;}
 async function lookup(){
  stop();cancel();clear();
  const code=offBarcode($('offCode').value);
  if(!code){status.textContent='Code-barres invalide : vérifiez les chiffres et la clé de contrôle.';return;}
  if(Date.now()-lastRequest<1000){status.textContent='Réessayez dans une seconde.';return;}
  lastRequest=Date.now();const id=seq,controller=new AbortController();request=controller;$('offSearch').disabled=true;
  status.textContent='Recherche Open Food Facts…';const timeout=setTimeout(()=>controller.abort(),12000);
  try{const p=await offLookup(code,globalThis.fetch,controller.signal);if(id!==seq)return;if(!p){status.textContent='Produit non trouvé. Utilisez les données de l’étiquette.';return;}show(p);status.textContent='Fiche trouvée. Vérification sur l’emballage nécessaire.';}
  catch(e){if(id===seq)status.textContent='Recherche indisponible. Réessayez ou saisissez les données de l’étiquette.';}
  finally{clearTimeout(timeout);if(id===seq){request=null;$('offSearch').disabled=false;}}
 }
 async function start(){
  stop();cancel();clear();const id=scanSeq;
  if(!globalThis.BarcodeDetector||!navigator.mediaDevices?.getUserMedia){status.textContent='Scan natif non disponible sur ce navigateur. Saisissez le code manuellement.';return;}
  $('offCamera').disabled=true;$('offStop').disabled=false;
  try{
   const supported=await BarcodeDetector.getSupportedFormats(),formats=['ean_13','ean_8','upc_a'].filter(x=>supported.includes(x));
   if(id!==scanSeq)return;if(!formats.length)throw Error('formats');
   const detector=new BarcodeDetector({formats}),s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(id!==scanSeq){s.getTracks().forEach(t=>t.stop());return;}
   stream=s;video.srcObject=s;video.hidden=false;await video.play();if(id!==scanSeq)return;
   status.textContent='Placez le code-barres dans le cadre. Aucune image n’est envoyée.';
   const end=Date.now()+30000;
   async function tick(){
    if(id!==scanSeq)return;
    try{if(Date.now()>end)throw Error('timeout');const hits=await detector.detect(video);if(id!==scanSeq)return;
     const code=hits.map(x=>offBarcode(x.rawValue)).find(Boolean);
     if(code){$('offCode').value=code;stop();status.textContent='Code détecté. Appuyez sur Rechercher pour consulter la fiche.';return;}
     timer=setTimeout(tick,180);
    }catch(e){if(id===scanSeq){stop();status.textContent='Scan terminé ou indisponible. Saisissez le code manuellement.';}}
   }
   tick();
  }catch(e){if(id===scanSeq){stop();status.textContent='Caméra indisponible ou permission refusée. Saisie manuelle disponible.';}}
 }
 $('offSearch').onclick=lookup;$('offCamera').onclick=start;$('offStop').onclick=()=>{stop();status.textContent='Caméra arrêtée.';};
 $('offCode').addEventListener('input',()=>{cancel();clear();status.textContent='Code modifié : relancer la recherche.';});
 for(const id of ['offAmount','offUnit','offConfirm'])$(id).addEventListener('input',()=>set('offResult','Valeurs modifiées : recalculer.'));
 $('offCalc').onclick=()=>{const v=offPortion(product,$('offAmount').valueAsNumber,$('offUnit').value,$('offConfirm').checked);set('offResult',v?'Glucides consommés : '+fmt(v.carbs)+' ; dont sucres : '+fmt(v.sugars)+'. Estimation alimentaire, pas une dose.':'Vérifiez la quantité, les valeurs et leur unité sur l’emballage.');};
 document.addEventListener('aylina:food-profile',review);
 document.addEventListener('aylina:tab',e=>{if(e.detail!=='calc')stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 window.addEventListener('pagehide',()=>{stop();cancel();});
}
initOff();
