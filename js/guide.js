
/* STUDIO-NIKO-GUIDE-V2: fermeture et préférence locale facultative */
(function(){
  'use strict';
  var guide=document.getElementById('studio-niko-embedded-guide');
  if(!guide)return;
  var trigger=guide.querySelector('summary');
  try{if(localStorage.getItem('studio-niko-guide-dock')==='right')guide.dataset.dock='right';}catch(e){}
  guide.querySelector('.sn-guide-close').addEventListener('click',function(){guide.open=false;trigger.focus();});
  guide.querySelector('.sn-guide-dock').addEventListener('click',function(){
    guide.dataset.dock=guide.dataset.dock==='right'?'left':'right';
    try{localStorage.setItem('studio-niko-guide-dock',guide.dataset.dock);}catch(e){}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&guide.open){guide.open=false;trigger.focus();}
  });
  document.addEventListener('pointerdown',function(e){if(guide.open&&!guide.contains(e.target))guide.open=false;});
})();
