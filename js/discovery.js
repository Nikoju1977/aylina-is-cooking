(function(){
 const $=id=>document.getElementById(id);
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
 const arts={Fruit:'<circle cx="90" cy="74" r="37" fill="#ecad65"/><path d="M90 42q4-30 30-28-3 23-30 28" fill="#406e48"/>',Chocolat:'<rect x="50" y="30" width="80" height="90" rx="8" fill="#734839"/><path d="M50 60h80M50 90h80M77 30v90m26-90v90" stroke="#cfaa8a" stroke-width="3"/>','Fête':'<path d="M40 64h100v51H40z" fill="#db9a82"/><path d="M40 65h100v13H40zm0 29h100v9H40z" fill="#fff2db"/><path d="M85 35h10v30H85z" fill="#719174"/><path d="M90 15q-13 18 0 23 13-5 0-23" fill="#e2a543"/>','Goûter':'<circle cx="90" cy="73" r="42" fill="#dba766"/><g fill="#734839"><circle cx="70" cy="57" r="6"/><circle cx="106" cy="53" r="5"/><circle cx="111" cy="88" r="7"/><circle cx="77" cy="91" r="5"/></g>'};
 function art(cat){const a=el('div','recipe-art');a.dataset.category=cat;a.setAttribute('aria-hidden','true');a.innerHTML='<svg viewBox="0 0 180 140"><ellipse cx="90" cy="125" rx="55" ry="5" fill="#55443322"/>'+(Object.hasOwn(arts,cat)?arts[cat]:arts.Fruit)+'</svg>';return a;}
 const screen=$('screen-rec'),grid=$('recGrid'),filter=el('section','discovery-filter');
 const label=el('label','','Rechercher une recette'),search=el('input');search.id='recipeSearch';search.type='search';search.placeholder='Ex. compote';label.append(search);
 const cl=el('label','','Catégorie'),cat=el('select');cat.id='recipeCategory';for(const val of ['','Fruit','Goûter','Chocolat','Fête']){const o=el('option','',val||'Toutes');o.value=val;cat.append(o);}cl.append(cat);
 const status=el('p','discovery-status');status.id='recipeCount';status.setAttribute('role','status');filter.append(label,cl,status);screen.insertBefore(filter,grid);
 function filterCards(){let n=0;for(const card of grid.querySelectorAll('.rec-card')){const title=card.querySelector('.rec-titre').textContent,category=card.querySelector('.cat-tag').textContent;const match=(!cat.value||cat.value===category)&&foodNormalize(title).includes(foodNormalize(search.value));card.hidden=!match;if(match)n++;}status.textContent=n+' recette(s) après exclusions et recherche.';}
 const orig=renderRec;renderRec=function(){orig();for(const card of grid.querySelectorAll('.rec-card')){card.prepend(art(card.querySelector('.cat-tag').textContent));card.append(el('p','gi-unknown','IG / CG : non mesurés.'));}filterCards();};
 search.addEventListener('input',filterCards);cat.addEventListener('change',filterCards);renderRec();
 const messages=[];
 for(const key of ['home','ia','rec','scan','profile']){
  const panel=el('aside','profile-summary'),msg=el('p'),btn=el('button','','Modifier mes exclusions');btn.type='button';btn.onclick=()=>goTab('profile');panel.append(msg);if(key!=='profile')panel.append(btn);$('screen-'+key).querySelector('.studio-hero').after(panel);messages.push(msg);
 }
 function refresh(){const n=foodExclusions.length+foodTerms.length;for(const msg of messages)msg.textContent=n?n+' exclusion(s) sélectionnée(s) — vérifiez les emballages.':'Aucune exclusion sélectionnée pour cette session.';}
 document.addEventListener('aylina:food-profile',refresh);refresh();
 new MutationObserver(records=>{for(const r of records)for(const card of r.addedNodes){if(card.nodeType!==1||!card.dataset.recipe||card.querySelector('.recipe-art'))continue;const recipe=CHEF_RECIPES.find(x=>x.id===card.dataset.recipe);if(recipe){card.prepend(art(recipe.cat));card.append(el('p','gi-unknown','IG et CG de cette recette : non mesurés.'));}}}).observe($('adaptiveCards'),{childList:true});
})();
