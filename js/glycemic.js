// GI must be sourced from a measurement on the same food and preparation.
function glycemicRating(gi,carbs,confirmed,source){
 if(!confirmed||typeof source!=='string'||!source.trim()||!Number.isFinite(gi)||gi<=0||gi>200||!Number.isFinite(carbs)||carbs<0||carbs>1000)return null;
 const gl=gi*carbs/100;
 return {gi,gl,giClass:gi<=55?'Faible':gi<70?'Modéré':'Élevé',glClass:gl<=10?'Faible':gl<20?'Modérée':'Élevée'};
}
(function(){
 if(typeof document==='undefined')return;
 markup('screen-calc',`<section class="food-panel" id="glycemicPanel"><h2>Index et charge glycémiques</h2><p>L'IG doit provenir d'une mesure publiée sur le même aliment et sa préparation, référence glucose = 100. Ciqual ne fournit pas cet IG. <a href="https://glycemicindex.com/gi-search/" target="_blank" rel="noopener noreferrer">Rechercher une mesure (Université de Sydney)</a>.</p><div class="gi-scale"><span>Faible ≤ 55</span><span>Modéré &gt; 55 et &lt; 70</span><span>Élevé ≥ 70</span></div><label for="giValue">IG documenté (glucose = 100)</label><input id="giValue" type="number" min="0" max="200" step="any" placeholder="Non renseigné"><label for="giSource">Référence de la mesure et préparation</label><input id="giSource" type="text" maxlength="500" placeholder="Étude, aliment, cuisson"><label for="giCarbs">Glucides disponibles dans la portion (g)</label><input id="giCarbs" type="number" min="0" max="1000" step="any"><label><input id="giConfirm" type="checkbox"> J'ai vérifié que la mesure correspond à cet aliment et à sa préparation.</label><button id="giCalculate" type="button">Calculer la charge glycémique</button><p id="giResult" role="status">IG et CG non renseignés.</p><p>CG = IG × glucides disponibles de la portion / 100. Repères CG : faible ≤ 10, élevée ≥ 20, modérée entre les deux. Résultats indicatifs ; la réponse individuelle varie. Aucun calcul de dose ni prédiction de glycémie.</p><p><a href="https://glycemicindex.com/faqs/" target="_blank" rel="noopener noreferrer">Méthode et seuils IG</a> · <a href="https://glycemicindex.com/2021/11/how-to-enjoy-a-moderate-glycemic-load-diet/" target="_blank" rel="noopener noreferrer">Seuils CG</a></p></section>`);
 const $=id=>document.getElementById(id);
 function reset(){const r=$('giResult');r.textContent='Valeurs modifiées : résultat non renseigné.';r.removeAttribute('data-rating');}
 for(const id of ['giValue','giSource','giCarbs','giConfirm'])$(id).addEventListener('input',reset);
 for(const id of ['giValue','giSource','giCarbs'])$(id).addEventListener('input',()=>{$('giConfirm').checked=false;});
 $('giCalculate').onclick=()=>{
 const r=$('giResult'),v=glycemicRating($('giValue').valueAsNumber,$('giCarbs').valueAsNumber,$('giConfirm').checked,$('giSource').value);r.removeAttribute('data-rating');
 if(!v){r.textContent='IG/CG non renseignés : mesure, référence, quantité ou confirmation manquante.';return;}
 const fmt=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2});r.textContent='IG saisi : '+fmt(v.gi)+' ('+v.giClass+'). CG estimée par portion : '+fmt(v.gl)+' ('+v.glClass+'). Source déclarée par vous, non vérifiée par Aylina.';r.dataset.rating=v.glClass;
 };
})();
