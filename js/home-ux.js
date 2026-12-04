'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const home=document.getElementById('screen-home');
 const banner=home?.querySelector('.studio-welcome');
 const grid=home?.querySelector('.studio-grid');
 if(!banner||!grid)return;
 const hero=home.querySelector('.studio-hero');
 const profile=home.querySelector('.profile-summary');
 const create=banner.querySelector('.studio-primary:not(.pantry-open)');
 const pantry=banner.querySelector('.pantry-open');
 const installer=document.getElementById('aylinaInstall');
 if(!hero||!create)return;
 const element=(tag,className,text)=>{
  const e=document.createElement(tag);if(className)e.className=className;if(text)e.textContent=text;return e;
 };
 hero.querySelector('h1').textContent='Qu’est-ce qu’on cuisine ?';
 hero.querySelector('.studio-lead').textContent='Des idées pour ta cuisine, sans compte.';
 banner.querySelector('.studio-kicker').textContent='AU MENU';
 banner.querySelector('h2').textContent='Des recettes avec ce que tu as déjà';
 banner.querySelector('p').textContent='Indique tes ingrédients, puis ajuste les portions et vois ce qu’il te manque.';
 const actions=element('div','home-hero-actions');
 if(pantry){actions.append(pantry);create.classList.add('home-secondary');}
 actions.append(create);banner.querySelector('p').after(actions);
 const section=element('section','home-quick');
 const quickTitle=element('h2','home-section-heading','Accès rapides');quickTitle.id='homeQuickTitle';
 section.setAttribute('aria-labelledby',quickTitle.id);
 const quickGrid=element('div','home-quick-grid');
 const quick=[
  ['rec','Trouver une recette','Parcourir le carnet gourmand'],
  ['scan','Scanner un produit','Lire les ingrédients et allergènes déclarés'],
  ['fav','Mes favoris','Retrouver tes recettes enregistrées']
 ];
 for(const [key,title,description] of quick){
  const tile=grid.querySelector('[data-destination="'+key+'"]');
  if(!tile)continue;
  tile.querySelector('strong').textContent=title;
  tile.querySelector('span:last-child').textContent=description;
  tile.append(element('span','home-action-arrow','›'));tile.lastChild.setAttribute('aria-hidden','true');
  quickGrid.append(tile);
 }
 section.append(quickTitle,quickGrid);banner.after(section);
 if(profile) section.after(profile);
 home.querySelector('.studio-stats')?.setAttribute('hidden','');
 const tools=element('h2','home-section-heading','Autres outils');grid.before(tools);
 if(installer){
  const setup=element('section','home-install');
  setup.append(element('p','','Un accès direct depuis ton écran d’accueil.'),installer);
  const sync=()=>{setup.hidden=installer.hidden;};
  new MutationObserver(sync).observe(installer,{attributes:true,attributeFilter:['hidden']});
  sync();
  (profile||section).after(setup);
 }
});
