
        const SCREENS=['calc','ia','rec','fav','home','profile','scan','library'];
        function goTab(tab) {
            if(!SCREENS.includes(tab))return;
            SCREENS.forEach(k=>document.getElementById('screen-'+k).classList.toggle('active',k===tab));
            document.querySelectorAll('.tab-item').forEach((btn,i)=>btn.classList.toggle('active',SCREENS[i]===tab));
            if(tab==='rec')renderRec();
            if(tab==='fav')renderFavs();
            if(typeof document.dispatchEvent==='function')document.dispatchEvent(new CustomEvent('aylina:tab',{detail:tab}));
        }
        function doCalc() {
            const totalField=document.getElementById('totalG'),partsField=document.getElementById('nbParts');
            const total=totalField.valueAsNumber,parts=partsField.valueAsNumber;
            const result=document.getElementById('calcResult'),notice=document.getElementById('calcNotice');
            result.classList.remove('show');
            document.getElementById('resG').textContent='—';
            if(!Number.isFinite(total)||total<0||!Number.isSafeInteger(parts)||parts<1){
                notice.textContent='Saisissez des glucides totaux positifs ou nuls et un nombre entier de portions supérieur à zéro.';return;
            }
            const per=total/parts;
            if(!Number.isFinite(per)){notice.textContent='Valeurs invalides.';return;}
            document.getElementById('resG').textContent=per.toFixed(1)+' g';
            notice.textContent='Calcul alimentaire indicatif ; vérifier les quantités. Aucun calcul de traitement.';
            result.classList.add('show');
        }
        for(const id of ['totalG','nbParts'])document.getElementById(id).addEventListener('input',()=>{
            document.getElementById('calcResult').classList.remove('show');
            document.getElementById('resG').textContent='—';
            document.getElementById('calcNotice').textContent='Calculez à nouveau après modification.';
        });
        document.getElementById('clearOldProfile').addEventListener('click',()=>{
            if(!confirm('Effacer le profil et la clé précédemment enregistrés sur cet appareil ?'))return;
            try{localStorage.removeItem('ac_profil');safeStorage.removeItem('ac_profil');document.getElementById('privacyNotice').textContent='Suppression locale demandée. Révoquez toute ancienne clé exposée auprès du fournisseur.';}
            catch(_){document.getElementById('privacyNotice').textContent='Suppression impossible. Vérifiez le stockage du navigateur.';}
        });
        let favs=[];
        try{const data=JSON.parse(safeStorage.getItem('ac_favs')||'[]');if(Array.isArray(data))favs=data.filter(f=>f&&typeof f.text==='string');}catch(_){}
        function persistFavs(){const durable=safeStorage.setItem('ac_favs',JSON.stringify(favs));renderFavTabBadge();for(const id of ['favStorageNotice','recipeStorageNotice'])document.getElementById(id).textContent=durable===false?'Stockage indisponible : modifications conservées uniquement dans cette session.':'';}
        function renderFavTabBadge(){document.getElementById('favBadge').textContent=favs.length?'Favoris ('+favs.length+')':'Favoris';}
        function renderFavs(){
            const list=document.getElementById('favList');list.replaceChildren();
            if(!favs.length){list.textContent='Aucun favori enregistré.';return;}
            favs.forEach((f,i)=>{
                const card=document.createElement('div');card.className='card';
                const date=document.createElement('p');date.textContent=String(f.date||'');
                const text=document.createElement('p');text.style.whiteSpace='pre-wrap';text.textContent=f.text;
                const remove=document.createElement('button');remove.type='button';remove.textContent='Retirer';
                remove.addEventListener('click',()=>{favs.splice(i,1);persistFavs();renderFavs();});
                card.append(date,text,remove);list.append(card);
            });
        }
        const RECETTES=[
 {titre:'Cookies express',cat:'Goûter',details:'12 cookies · 180 °C · 10 à 12 min\n150 g farine, 80 g beurre mou, 70 g sucre, 1 œuf, 80 g chocolat, 1/2 c. à café levure chimique.\nMélanger beurre et sucre, ajouter œuf puis farine, levure et chocolat. Former 12 boules espacées ; cuire puis laisser refroidir.\nAllergènes à vérifier : blé, lait, œuf, soja éventuel du chocolat.'},
 {titre:'Layer Cake',cat:'Fête',details:'8 parts · 175 °C · 25 à 30 min\n3 œufs, 120 g sucre, 120 g farine, 1 c. à café levure, 250 g mascarpone, 150 g crème entière froide, 150 g fraises.\nFouetter œufs et sucre, incorporer farine et levure. Cuire dans un moule de 18 cm. Refroidir et couper en deux. Fouetter crème et mascarpone ; garnir avec les fraises lavées. Réfrigérer.\nAllergènes : blé, œuf, lait.'},
 {titre:'Nuage Framboise',cat:'Fruit',details:'4 verrines · sans cuisson\n200 g framboises, 250 g fromage blanc, 100 g crème entière froide, 20 g sucre.\nÉcraser les fruits, fouetter la crème, incorporer au fromage blanc sucré. Répartir en couches et conserver au frais.\nAllergène : lait.'},
 {titre:'Brownie Avocat',cat:'Chocolat',details:'8 parts · 175 °C · 20 à 25 min\n150 g avocat mûr écrasé, 120 g chocolat noir, 2 œufs, 70 g sucre, 60 g farine.\nFaire fondre le chocolat, mélanger avec avocat, œufs et sucre, incorporer la farine. Cuire dans un moule de 20 cm puis refroidir.\nAllergènes à vérifier : œuf, blé, lait ou soja éventuels du chocolat.'}
 ,{titre:'Compote pomme-poire',cat:'Fruit',details:'4 portions · 15 à 20 min\n300 g pommes, 300 g poires, un peu d’eau. Éplucher, couper, cuire à feu doux puis écraser. Sans sucre ajouté ; contient naturellement des glucides. Allergènes : vérifier les fruits selon votre profil et les traces.'}
 ];
 function suggestRecipe(){
  const category=document.getElementById('chefCategory').value;
  const pool=RECETTES.filter(r=>(!category||r.cat===category)&&foodAllows(r));
  const recipe=pool[Math.floor(Math.random()*pool.length)];
  document.getElementById('chefSuggestion').textContent=recipe?recipe.titre+' — '+recipe.details:'Aucune recette retenue. Ne pas lever une exclusion pour obtenir un résultat.';
 }
        function renderRec(){
            const grid=document.getElementById('recGrid');grid.replaceChildren();
            const allowed=RECETTES.filter(r=>foodAllows(r));if(!allowed.length)grid.textContent='Aucune recette retenue par le filtre.';
            allowed.forEach(r=>{
                const card=document.createElement('div');card.className='rec-card';
                const label=document.createElement('span');label.className='cat-tag';label.textContent=r.cat;
                const title=document.createElement('div');title.className='rec-titre';title.textContent=r.titre;
                const note=document.createElement('p');note.textContent='Filtre indicatif : vérifier ingrédients, traces et contamination croisée.';
                const btn=document.createElement('button');btn.type='button';
                const isSaved=()=>favs.some(f=>f.text===r.titre);
                const sync=()=>{btn.disabled=isSaved();btn.textContent=btn.disabled?'Enregistré':'Garder';};
                btn.addEventListener('click',()=>{if(!isSaved()){favs.unshift({text:r.titre,date:new Date().toLocaleDateString()});persistFavs();}sync();});
                sync();
                const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');summary.textContent='Voir la recette';body.textContent=r.details;body.style.whiteSpace='pre-wrap';details.append(summary,body);card.append(label,title,note,btn,details);grid.append(card);
            });
        }
        renderFavTabBadge();renderRec();renderFavs();
    