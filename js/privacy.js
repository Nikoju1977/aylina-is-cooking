(function(){
 const $=id=>document.getElementById(id);
 $('calcButton').addEventListener('click',doCalc);$('chefButton').addEventListener('click',suggestRecipe);
 function removeKey(key){localStorage.removeItem(key);safeStorage.removeItem(key);if(localStorage.getItem(key)!==null)throw Error('Storage');}

 markup('screen-profile',`<section class="food-panel" id="privacyPanel"><h2>Confidentialité</h2><p id="privacyLegacyState" role="status"></p><p>Exclusions et calculs restent dans cette session. Favoris et préférences visuelles sont conservés dans le navigateur, sans chiffrement applicatif. Ne saisissez pas de données médicales identifiantes.</p><p>Le scanner envoie le code-barres et les métadonnées réseau ordinaires à Open Food Facts, pas le profil ni les images. Les liens externes ouvrent des services indépendants. Aucun compte, analyse d’audience ou service IA distant dans cette version.</p><button id="privacyReset" type="button">Effacer les saisies de la session</button><button id="privacyErase" type="button">Effacer les favoris et le thème local</button><p id="privacyResetStatus" role="status"></p></section>`);
 const legacy=$('legacyPrivacy'),button=$('clearOldProfile'),notice=$('privacyNotice'),state=$('privacyLegacyState');
 $('privacyPanel').append(legacy);
 function refreshLegacy(){
  try{
   const exists=localStorage.getItem('ac_profil')!==null;
   legacy.hidden=!exists;button.hidden=!exists;
   state.textContent=exists?'Anciennes données locales détectées.':'Aucune ancienne donnée de profil détectée dans le stockage accessible. Aucune clé API nécessaire.';
   state.dataset.state=exists?'warning':'neutral';
  }catch{legacy.hidden=false;button.hidden=false;state.textContent='Impossible de vérifier le stockage local.';state.dataset.state='warning';}
 }
 button.textContent='Supprimer les anciennes données';
 button.onclick=()=>{
  if(!confirm('Supprimer uniquement l’ancien profil local ? Vos favoris et exclusions actuelles sont conservés.'))return;
  try{removeKey('ac_profil');refreshLegacy();if(!legacy.hidden)throw Error('Storage');state.textContent='Anciennes données supprimées. Si une ancienne clé API avait été utilisée, révoquez-la chez son fournisseur.';state.dataset.state='success';}
  catch{notice.textContent='Suppression impossible. Vérifiez le stockage du navigateur.';}
 };
 refreshLegacy();
 for(const id of ['foodTerms','adaptivePantry','giSource','offCode']){$(id).autocomplete='off';$(id).spellcheck=false;}
 $('privacyReset').onclick=()=>{if(confirm('Effacer les saisies et résultats de cette session ? Les favoris sont conservés.'))location.reload();};
 $('privacyErase').onclick=()=>{if(!confirm('Supprimer les favoris, le thème et les saisies Aylina de cet appareil ?'))return;try{for(const key of ['ac_favs','ac_profil','aylina-theme'])removeKey(key);location.reload();}catch{$('privacyResetStatus').textContent='Suppression incomplète ou impossible. Vérifiez le stockage du navigateur.';}};
})();
