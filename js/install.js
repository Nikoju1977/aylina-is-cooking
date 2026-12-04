(function(){
 const anchor=document.querySelector('#screen-home .studio-primary');
 if(!anchor)return;
 const button=document.createElement('button');
 button.id='aylinaInstall';
 button.type='button';
 button.hidden=true;
 button.textContent='Installer Aylina';
 button.setAttribute('aria-haspopup','dialog');
 anchor.after(button);
 const standalone=window.matchMedia('(display-mode: standalone)');
 const dialog=document.createElement('dialog');
 dialog.id='aylinaInstallDialog';
 dialog.setAttribute('aria-labelledby','aylinaInstallTitle');
 dialog.innerHTML=`
 <h2 id="aylinaInstallTitle">Installer Aylina</h2>
 <p>Ajoutez Aylina à votre écran d’accueil, sans passer par une boutique.</p>
 <ol id="aylinaInstallSteps"></ol>
 <p id="aylinaInstallHelp" role="status"></p>
 <button type="button" autofocus>Fermer</button>`;
 document.body.append(dialog);
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(!button.hidden)button.focus({preventScroll:true});});
 const steps=document.getElementById('aylinaInstallSteps');
 const help=document.getElementById('aylinaInstallHelp');
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
 const android=/Android/.test(navigator.userAgent);
 let pending=null, installed=false;
 const visible=()=>{button.hidden=installed||standalone.matches||navigator.standalone===true;};
 function showGuide(message){
  const instructions=ios?[
   'Ouvrez cette page dans l’app Safari, pas dans l’aperçu de votre messagerie.',
   'Touchez Partager (le carré avec une flèche vers le haut, parfois dans le menu …).',
   'Touchez Sur l’écran d’accueil. Si l’option manque, descendez jusqu’à Modifier les actions et ajoutez-la.',
   'Si Safari propose Ouvrir comme app web, activez-le. Touchez Ajouter.'
  ]:android?[
   'Ouvrez cette page dans Chrome.',
   'Touchez ⋮, puis Ajouter à l’écran d’accueil ou Installer l’application.',
   'Confirmez l’ajout. Si vous ne voyez pas l’option, utilisez un onglet ordinaire de Chrome.'
  ]:[
   'Cherchez l’icône d’installation dans la barre d’adresse ou l’option Installer dans le menu de votre navigateur.',
   'Si le navigateur ne propose pas l’installation, vous pouvez garder la page dans vos favoris.'
  ];
  steps.replaceChildren(...instructions.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  help.textContent=message||'';
  if(!dialog.open)dialog.showModal();
 }
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event;});
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;if(dialog.open)dialog.close();visible();});
 standalone.addEventListener('change',visible);
 button.addEventListener('click',async()=>{
  if(ios||!pending){showGuide();return;}
  const event=pending;pending=null;
  try{
   await event.prompt();
   if((await event.userChoice).outcome==='accepted'){installed=true;visible();}
  }catch{showGuide('Le navigateur n’a pas ouvert la fenêtre d’installation.');}
 });
 visible();
})();
