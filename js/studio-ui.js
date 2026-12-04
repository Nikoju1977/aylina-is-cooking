// Aylina Studio — presentation only; existing functional modules and state are preserved.
(function(){
 const $=id=>document.getElementById(id);
 const icons={"home":[["path",{"d":"M3 10 12 3l9 7v11h-7v-7h-4v7H3z"}]],"calc":[["rect",{"x":"5","y":"2","width":"14","height":"20","rx":"3"}],["path",{"d":"M8 6h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"}]],"ia":[["path",{"d":"M6 13a5 5 0 0 1-1-9 5 5 0 0 1 7-1 5 5 0 0 1 7 1 5 5 0 0 1-1 9v8H6zM6 17h12"}]],"rec":[["path",{"d":"M4 19V5a3 3 0 0 1 3-3h13v17H7a3 3 0 0 0 0 6M8 7h8M8 11h6"}]],"fav":[["path",{"d":"M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-5 5 2 11 8 15 6-4 13-10 8-15z"}]],"profile":[["path",{"d":"m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6zM8 12l3 3 5-6"}]],"scan":[["path",{"d":"M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 7v10m3-10v10m4-10v10m3-10v10"}]],"library":[["path",{"d":"M3 3h7v18H3zM10 3h5v18h-5zM15 5l4-1 4 16-4 1z"}]]};
 const meta={home:['Accueil','Votre cuisine, à votre rythme','Explorez les recettes et vos outils alimentaires.'],calc:['Nutrition','Comprendre vos portions','Glucides, sucres et composition des repas.'],ia:['Chef','Créer et adapter','Variantes culinaires et liste de courses.'],rec:['Recettes','Le carnet gourmand','Retrouvez les recettes intégrées.'],fav:['Favoris','Vos recettes préférées','Carnet local, sans compte.'],profile:['Profil','Vos exclusions alimentaires','Choisissez les ingrédients à exclure pendant cette session.'],scan:['Scanner','Lire une étiquette','Consultez les produits emballés et les allergènes déclarés.'],library:['Bibliothèque','Explorer les cuisines','Références culinaires et modèles locaux facultatifs.']};
 const order=['home','ia','rec','calc','scan','profile','fav','library'];
 function shape(tag,attrs,children=[]){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);for(const child of children)n.append(shape(...child));return n;}
 const svg=k=>shape('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},icons[k]);
 function element(tag,className,txt){const el=document.createElement(tag);if(className)el.className=className;if(txt)el.textContent=txt;return el;}
 function screen(k){
  let s=$('screen-'+k);if(!s){s=element('div','screen');s.id='screen-'+k;document.body.append(s);}
  const old=s.querySelector('.hero');if(old)old.remove();
  const head=element('header','studio-hero');head.append(element('p','studio-kicker','AYLINA / '+meta[k][0]),element('h1','',meta[k][1]),element('p','studio-lead',meta[k][2]));s.prepend(head);
  s.setAttribute('role','main');s.setAttribute('aria-label',meta[k][0]);
  return s;
 }
 for(const k of SCREENS)screen(k);
 $('screen-profile').append($('foodProfile').closest('.food-panel'));
 $('screen-scan').append($('offPanel'));
 const lib=[...$('screen-ia').querySelectorAll('.food-panel')].find(x=>x.querySelector('h2')?.textContent==='Bibliothèque culinaire ouverte');
 if(lib)$('screen-library').append(lib);
 const chef=$('adaptiveChef');$('screen-ia').insertBefore(chef,$('screen-ia').children[1]);
 const legacy=element('div','privacy-legacy');legacy.id='legacyPrivacy';legacy.hidden=true;legacy.append($('clearOldProfile'),$('privacyNotice'));$('screen-profile').append(legacy);
 const nav=document.querySelector('.tab-bar');nav.setAttribute('aria-label','Modes Aylina');
 nav.replaceChildren();SCREENS.splice(0,SCREENS.length,...order);
 for(const k of SCREENS){const b=element('button','tab-item'+(k==='ia'?' tab-ia':''));b.type='button';b.dataset.mode=k;const i=element('span','tab-icon');i.append(svg(k));const l=element('span','tab-label',meta[k][0]);if(k==='fav')l.id='favBadge';b.append(i,l);b.onclick=()=>goTab(k);nav.append(b);}
 renderFavTabBadge();
 const top=element('header','studio-top');const brand=element('div','studio-brand');brand.append(element('span','studio-mark','A'),element('span','','AYLINA'),element('small','','IS COOKING'));const mode=element('button','studio-theme','Mode sombre');mode.type='button';
 top.append(brand,mode);document.body.prepend(top);
 let dark=false;try{dark=localStorage.getItem('aylina-theme')==='dark';}catch{}
 function theme(){document.documentElement.dataset.theme=dark?'dark':'light';mode.textContent=dark?'Mode clair':'Mode sombre';mode.setAttribute('aria-pressed',String(dark));}
 mode.onclick=()=>{dark=!dark;theme();try{localStorage.setItem('aylina-theme',dark?'dark':'light');}catch{}};theme();
 const home=$('screen-home');const banner=element('section','studio-welcome');banner.append(element('span','studio-kicker','CUISINE PERSONNALISÉE'),element('h2','','Le plaisir de cuisiner, avec vos contraintes.'),element('p','','Recettes modulables, données Ciqual et lecture des emballages.'));
 const cta=element('button','studio-primary','Créer une recette');cta.type='button';cta.onclick=()=>goTab('ia');banner.append(cta);
 // Original motion graphic: layered sunrise and a stylised culinary bowl.
 const scene=shape('svg',{viewBox:'0 0 320 210',class:'motion-scene','aria-hidden':'true',focusable:'false'},[
 ['circle',{cx:'202',cy:'82',r:'64',fill:'#f9ba72',class:'motion-sun'}],
 ['path',{d:'M0 148Q64 82 140 133T320 112V210H0Z',fill:'#8e70c5',class:'motion-hills'}],
 ['path',{d:'M0 170Q82 115 165 166T320 138V210H0Z',fill:'#e68f86',class:'motion-hills-front'}],
 ['g',{class:'motion-bowl'},[
 ['ellipse',{cx:'160',cy:'143',rx:'90',ry:'25',fill:'#e6d9bd'}],
 ['path',{d:'M70 143Q80 199 160 199T250 143Q160 184 70 143Z',fill:'#f8eed8'}],
 ['ellipse',{cx:'160',cy:'140',rx:'73',ry:'17',fill:'#456c59'}],
 ['circle',{cx:'129',cy:'130',r:'15',fill:'#f0a36d'}],['circle',{cx:'174',cy:'129',r:'18',fill:'#edb15c'}],
 ['path',{d:'M151 140Q139 101 164 94Q178 118 151 140M184 142Q204 99 221 112Q215 133 184 142',fill:'#8bc39b'}]]],
 ['g',{class:'motion-stars',fill:'#fff1d2'},[['path',{d:'M49 44l4 10 10 4-10 4-4 10-4-10-10-4 10-4z'}],['path',{d:'M281 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'}]]]
 ]);
 banner.append(scene);home.append(banner);
 const stats=element('div','studio-stats');for(const [v,t] of [['3 484','Aliments Ciqual'],['14','Catégories d’allergènes'],[String(CHEF_RECIPES.length),'Propositions adaptatives']]){const e=element('div');e.append(element('strong','',v),element('span','',t));stats.append(e);}home.append(stats);
 const grid=element('div','studio-grid');for(const k of order.slice(1)){const b=element('button','studio-tile');b.type='button';b.dataset.destination=k;const i=element('span','studio-tile-icon');i.append(svg(k));b.append(i,element('strong','',meta[k][0]),element('span','',meta[k][2]));b.onclick=()=>goTab(k);grid.append(b);}home.append(grid);
 const warning=element('p','studio-note','Outil culinaire : vérifiez les étiquettes, les traces et les quantités. Aucun calcul de dose ou garantie allergénique.');home.append(warning);
 const oldGo=goTab;
 goTab=function(k){if(!SCREENS.includes(k))return;oldGo(k);for(const b of nav.children)b.setAttribute('aria-current',b.dataset.mode===k?'page':'false');$('screen-'+k).scrollTop=0;};
 goTab('home');
})();
