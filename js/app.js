
        const SCREENS=['calc','ia','rec','fav'];
        function goTab(tab) {
            if(!SCREENS.includes(tab))return;
            SCREENS.forEach(k=>document.getElementById('screen-'+k).classList.toggle('active',k===tab));
            document.querySelectorAll('.tab-item').forEach((btn,i)=>btn.classList.toggle('active',SCREENS[i]===tab));
            if(tab==='rec')renderRec();
            if(tab==='fav')renderFavs();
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
        function persistFavs(){safeStorage.setItem('ac_favs',JSON.stringify(favs));renderFavTabBadge();}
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
        const RECETTES=[{titre:'Cookies express',cat:'Goûter'},{titre:'Layer Cake',cat:'Fête'},{titre:'Nuage Framboise',cat:'Fruit'},{titre:'Brownie Avocat',cat:'Chocolat'}];
        function renderRec(){
            const grid=document.getElementById('recGrid');grid.replaceChildren();
            RECETTES.forEach(r=>{
                const card=document.createElement('div');card.className='rec-card';
                const label=document.createElement('span');label.className='cat-tag';label.textContent=r.cat;
                const title=document.createElement('div');title.className='rec-titre';title.textContent=r.titre;
                const note=document.createElement('p');note.textContent='Idée de dessert — ingrédients, portions et allergènes à vérifier.';
                const btn=document.createElement('button');btn.type='button';
                const isSaved=()=>favs.some(f=>f.text===r.titre);
                const sync=()=>{btn.disabled=isSaved();btn.textContent=btn.disabled?'Enregistré':'Garder';};
                btn.addEventListener('click',()=>{if(!isSaved()){favs.unshift({text:r.titre,date:new Date().toLocaleDateString()});persistFavs();}sync();});
                sync();
                card.append(label,title,note,btn);grid.append(card);
            });
        }
        renderFavTabBadge();renderRec();renderFavs();
    