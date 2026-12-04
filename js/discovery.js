(function(){
 const $=id=>document.getElementById(id);
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
 const arts={"Fruit":[["circle",{"cx":"90","cy":"74","r":"37","fill":"#ecad65"}],["path",{"d":"M90 42q4-30 30-28-3 23-30 28","fill":"#406e48"}]],"Chocolat":[["rect",{"x":"50","y":"30","width":"80","height":"90","rx":"8","fill":"#734839"}],["path",{"d":"M50 60h80M50 90h80M77 30v90m26-90v90","stroke":"#cfaa8a","stroke-width":"3"}]],"Fête":[["path",{"d":"M40 64h100v51H40z","fill":"#db9a82"}],["path",{"d":"M40 65h100v13H40zm0 29h100v9H40z","fill":"#fff2db"}],["path",{"d":"M85 35h10v30H85z","fill":"#719174"}],["path",{"d":"M90 15q-13 18 0 23 13-5 0-23","fill":"#e2a543"}]],"Goûter":[["circle",{"cx":"90","cy":"73","r":"42","fill":"#dba766"}],["g",{"fill":"#734839"},[["circle",{"cx":"70","cy":"57","r":"6"}],["circle",{"cx":"106","cy":"53","r":"5"}],["circle",{"cx":"111","cy":"88","r":"7"}],["circle",{"cx":"77","cy":"91","r":"5"}]]]],"Salé":[["ellipse",{"cx":"90","cy":"79","rx":"50","ry":"38","fill":"#faf7e9","stroke":"#799576","stroke-width":"4"}],["circle",{"cx":"70","cy":"68","r":"13","fill":"#df9c50"}],["circle",{"cx":"103","cy":"85","r":"17","fill":"#669565"}],["circle",{"cx":"110","cy":"60","r":"10","fill":"#8fb46f"}]]};
 function shape(tag,attrs,children=[]){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);for(const child of children)n.append(shape(...child));return n;}
 function art(cat){const a=el('div','recipe-art');a.dataset.category=cat;a.setAttribute('aria-hidden','true');a.append(shape('svg',{viewBox:'0 0 180 140'},[['ellipse',{cx:'90',cy:'125',rx:'55',ry:'5',fill:'#55443322'}],...(Object.hasOwn(arts,cat)?arts[cat]:arts.Fruit)]));return a;}
 const screen=$('screen-rec'),grid=$('recGrid'),filter=el('section','discovery-filter');
 const label=el('label','','Rechercher une recette'),search=el('input');search.id='recipeSearch';search.type='search';search.placeholder='Ex. compote';label.append(search);
 const cl=el('label','','Catégorie'),cat=el('select');cat.id='recipeCategory';for(const val of ['','Fruit','Goûter','Chocolat','Fête','Salé','ig']){const o=el('option','',val==='ig'?'Inspiration IG bas':val||'Toutes');o.value=val;cat.append(o);}cl.append(cat);
 const status=el('p','discovery-status');status.id='recipeCount';status.setAttribute('role','status');filter.append(label,cl,status);screen.insertBefore(filter,grid);
 const empty=el('section','recipe-empty');empty.id='recipeEmpty';empty.hidden=true;const why=el('p');const actions=el('div','recipe-empty-actions');const reset=el('button','','Effacer la recherche');reset.type='button';reset.onclick=()=>{search.value='';cat.value='';filterCards();};const chefButton=el('button','','Chercher une variante avec le chef');chefButton.type='button';chefButton.onclick=()=>{goTab('ia');$('adaptiveSearch').value=search.value;$('adaptiveCategory').value=cat.value;$('adaptiveSuggest').click();};actions.append(reset,chefButton);empty.append(why,actions);grid.after(empty);
 function filterCards(){let n=0;for(const card of grid.querySelectorAll('.rec-card')){const title=card.querySelector('.rec-titre').textContent,category=card.querySelector('.cat-tag').textContent;const match=(cat.value==='ig'?card.dataset.lowGi==='true':!cat.value||cat.value===category)&&recipeSearchMatches(title,search.value);card.hidden=!match;if(match)n++;}status.textContent=n+' recette(s) après exclusions et recherche.';empty.hidden=n!==0;why.textContent=(RECETTES.some(r=>(!cat.value||r.cat===cat.value)&&recipeSearchMatches(r.titre,search.value))||CHEF_RECIPES.some(r=>!adaptiveTitles.has(r.id)&&(cat.value==='ig'?lowGiInspired(r):!cat.value||r.cat===cat.value)&&recipeSearchMatches(r.title,search.value)))?'Les recettes correspondantes sont écartées par vos exclusions.':'Aucune recette du carnet ne correspond à cette recherche.';why.textContent+=' Vos exclusions restent actives.';}
 function openChef(recipe){goTab('ia');$('adaptiveSearch').value=recipe.title;$('adaptiveCategory').value=recipe.cat;$('adaptiveSuggest').click();const status=$('adaptiveStatus');status.tabIndex=-1;status.focus({preventScroll:true});status.scrollIntoView({block:'start'});}
 // The adaptive catalog is displayed directly, without copying ingredient lists.
 const adaptiveTitles=new Set(['compote','riz']);
 function appendAdaptive(){
  for(const recipe of CHEF_RECIPES){
   const choices=chefChoices(recipe,foodExclusions,foodTerms);if(adaptiveTitles.has(recipe.id)||!choices)continue;
   const card=el('div','rec-card');card.dataset.adaptive=recipe.id;card.dataset.lowGi=String(lowGiInspired(recipe));
   card.append(el('span','cat-tag',recipe.cat),el('div','rec-titre',recipe.title),el('p','','Proposition adaptative : vérifier ingrédients, traces et contamination croisée.'));
   const save=el('button','','Garder');save.type='button';
   const sync=()=>{save.disabled=favs.some(f=>f.text===recipe.title);save.textContent=save.disabled?'Enregistré':'Garder';};
   save.onclick=()=>{if(!favs.some(f=>f.text===recipe.title)){favs.unshift({text:recipe.title,date:new Date().toLocaleDateString()});persistFavs();}sync();};sync();
   const btn=el('button','','Adapter et calculer les portions');btn.type='button';btn.onclick=()=>openChef(recipe);
   if(lowGiInspired(recipe))card.append(el('p','gi-unknown','Inspiration IG bas · recette non mesurée'));appendRecipeDetail(card,recipe,choices);card.append(save,btn);grid.append(card);
  }
  if(grid.querySelector('.rec-card'))for(const node of [...grid.childNodes])if(node.nodeType===3)node.remove();
 }
 const orig=renderRec;renderRec=function(){orig();appendAdaptive();for(const card of grid.querySelectorAll('.rec-card')){card.prepend(art(card.querySelector('.cat-tag').textContent));card.append(el('p','gi-unknown','IG / CG : non mesurés.'));if(card.querySelector('.rec-titre').textContent==='Pudding de riz au coco'){const btn=el('button','','Adapter et calculer les portions');btn.type='button';btn.onclick=()=>{goTab('ia');$('adaptiveSearch').value='pudding';$('adaptiveCategory').value='Goûter';$('adaptiveSuggest').click();};card.append(btn);}}filterCards();};
 search.addEventListener('input',filterCards);cat.addEventListener('change',filterCards);renderRec();
 const messages=[];
 for(const key of ['home','ia','rec','scan','profile']){
  const panel=el('aside','profile-summary'),msg=el('p'),btn=el('button','','Modifier mes exclusions');btn.type='button';btn.onclick=()=>goTab('profile');panel.append(msg);if(key!=='profile')panel.append(btn);$('screen-'+key).querySelector('.studio-hero').after(panel);messages.push(msg);
 }
 function refresh(){const n=foodExclusions.length+foodTerms.length;for(const msg of messages)msg.textContent=n?n+' exclusion(s) sélectionnée(s) — vérifiez les emballages.':'Aucune exclusion sélectionnée pour cette session.';}
 document.addEventListener('aylina:food-profile',refresh);refresh();
 new MutationObserver(records=>{for(const r of records)for(const card of r.addedNodes){if(card.nodeType!==1||!card.dataset.recipe||card.querySelector('.recipe-art'))continue;const recipe=CHEF_RECIPES.find(x=>x.id===card.dataset.recipe);if(recipe){card.prepend(art(recipe.cat));card.append(el('p','gi-unknown','IG et CG de cette recette : non mesurés.'));}}}).observe($('adaptiveCards'),{childList:true});
})();
