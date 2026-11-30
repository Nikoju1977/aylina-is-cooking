// Aylina: session-only exclusions and food arithmetic, not treatment.
const FOOD_ALLERGENS={gluten:'Céréales contenant du gluten',crustaceans:'Crustacés',egg:'Œufs',fish:'Poissons',peanut:'Arachides',soy:'Soja',milk:'Lait (dont lactose)',nuts:'Fruits à coque',celery:'Céleri',mustard:'Moutarde',sesame:'Sésame',sulfites:'Sulfites / dioxyde de soufre',lupin:'Lupin',molluscs:'Mollusques'};
const FOOD_TAGS={'Cookies express':['gluten','milk','egg','soy'],'Layer Cake':['gluten','egg','milk'],'Nuage Framboise':['milk'],'Brownie Avocat':['gluten','egg','milk','soy'],'Compote pomme-poire':[],'Pudding de riz au coco':[]};
let foodExclusions=[],foodTerms=[];
const foodNormalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').trim();
// Advisory lexical screening in French and English. Not an exhaustive allergen taxonomy.
const FOOD_WORDS={
 gluten:/\b(gluten|ble|wheat|seigle|rye|orge|barley|avoine|oats?|epeautre|spelt|kamut|khorasan|triticale)\b/,
 crustaceans:/\b(crustaces?|crustaceans?|crevettes?|shrimp|prawns?|crabes?|crabs?|homards?|lobsters?|langoustines?)\b/,
 egg:/\b(oeufs?|eggs?|ovalbumine|ovalbumin|ovomucoide)\b/,
 fish:/\b(poissons?|fish|saumon|salmon|thon|tuna|anchois|anchovies|cabillaud|cod|sardines?|merlu)\b/,
 peanut:/\b(arachides?|cacahuetes?|peanuts?|groundnuts?)\b/,
 soy:/\b(soja|soya|soy|soybeans?|tofu|tempeh|edamame)\b/,
 milk:/\b(lait|milk|beurre|butter|lactose|caseine|casein|caseinates?|lactoserum|whey|fromages?|cheese|yaourts?|yogurts?|mascarpone)\b/,
 nuts:/\b(amandes?|almonds?|noisettes?|hazelnuts?|noix|walnuts?|cashews?|pistaches?|pistachios?|pecan|macadamia)\b/,
 celery:/\b(celeri|celery|celeriac)\b/,
 mustard:/\b(moutarde|mustard)\b/,
 sesame:/\b(sesame|tahini|tahin)\b/,
 sulfites:/\b(sulphites?|sulfites?|dioxyde de soufre|sulfur dioxide|sulphur dioxide|e22[0-8])\b/,
 lupin:/\b(lupins?|lupine)\b/,
 molluscs:/\b(mollusques?|molluscs?|mollusks?|moules?|mussels?|huitres?|oysters?|calamars?|squid|poulpe|octopus|palourdes?|clams?)\b/
};
const FOOD_EQUIVALENTS=[['arachide','arachides','cacahuete','cacahuetes','peanut','peanuts'],['noisette','noisettes','hazelnut','hazelnuts'],['amande','amandes','almond','almonds'],['oeuf','oeufs','egg','eggs'],['ble','wheat'],['banane','bananes','banana','bananas'],['pomme','pommes','apple','apples'],['poire','poires','pear','pears'],['framboise','framboises','raspberry','raspberries'],['fraise','fraises','strawberry','strawberries'],['coco','coconut','noix de coco'],['mais','corn','maize'],['riz','rice'],['beurre','butter'],['lait','milk'],['sucre','sugar'],['cannelle','cinnamon'],['citron','lemon'],['soja','soy','soya'],['lentille','lentilles','lentil','lentils'],['pois chiche','pois chiches','chickpea','chickpeas'],['haricot','haricots','bean','beans'],['poulet','chicken'],['saumon','salmon']];
function foodTermMatch(term,text){
 const n=foodNormalize(term),hay=foodNormalize(text);if(!n)return false;
 const equivalents=FOOD_EQUIVALENTS.find(group=>group.includes(n))||[n];
 return equivalents.some(v=>hay.includes(v));
}
function foodWordMatch(id,text){return Object.hasOwn(FOOD_WORDS,id)&&FOOD_WORDS[id].test(foodNormalize(text));}
function recipeSearchMatches(title,query){
 const hay=foodNormalize(title),tokens=foodNormalize(query).split(/\s+/).filter(Boolean);
 const aliases=hay.includes('pudding')?' creme de riz rice pudding dessert riz coco coconut':hay.includes('pancakes')?' crepes pancake':hay.includes('galettes')?' galette':hay.includes('myrtilles')?' blueberry myrtille':hay.includes('mangue')?' mango':hay.includes('ananas')?' pineapple':'';
 return tokens.every(t=>(hay+aliases).includes(t));
}
function foodAllows(r,excluded=foodExclusions,terms=foodTerms){
 if(!Object.hasOwn(FOOD_TAGS,r.titre)||excluded.some(x=>!Object.hasOwn(FOOD_ALLERGENS,x)||FOOD_TAGS[r.titre].includes(x)))return false;
 return !terms.some(t=>foodTermMatch(t,r.titre+' '+r.details));
}
function foodCarbs(rows,parts){
 if(!Array.isArray(rows)||!rows.length||rows.length>50||!Number.isSafeInteger(parts)||parts<1)return null;
 let total=0,sugars=0,allSugars=true;
 for(const r of rows){
  if(!r||!Number.isFinite(r.mass)||r.mass<=0||r.mass>100000||!Number.isFinite(r.carbs)||r.carbs<0||r.carbs>100)return null;
  if(r.sugars!==null&&(!Number.isFinite(r.sugars)||r.sugars<0||r.sugars>r.carbs))return null;
  total+=r.mass*r.carbs/100;if(r.sugars===null)allSugars=false;else sugars+=r.mass*r.sugars/100;
 }
 return {total,per:total/parts,sugars:allSugars?sugars:null,sugarsPer:allSugars?sugars/parts:null};
}
function initFoodProfile(){
 const profile=document.getElementById('foodProfile'),status=document.getElementById('foodStatus');
 for(const [id,title] of Object.entries(FOOD_ALLERGENS)){
  const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.value=id;label.append(check,document.createTextNode(' '+title));profile.append(label);
 }
 const apply=()=>{
  foodExclusions=[...profile.querySelectorAll('input:checked')].map(e=>e.value);
  foodTerms=document.getElementById('foodTerms').value.split(/[,;\n]/).map(foodNormalize).filter(Boolean);
  status.textContent=foodExclusions.length+' catégories exclues ; '+foodTerms.length+' termes personnels. Filtre indicatif : vérifiez toutes les étiquettes et traces.';
  document.getElementById('chefSuggestion').textContent='';renderRec();document.dispatchEvent(new CustomEvent('aylina:food-profile'));
 };
 profile.addEventListener('change',apply);document.getElementById('foodTerms').addEventListener('input',apply);
 document.getElementById('foodReset').addEventListener('click',()=>{profile.querySelectorAll('input').forEach(e=>e.checked=false);document.getElementById('foodTerms').value='';apply();});
}
