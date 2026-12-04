import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('all seven source assets fit the Autopilot limit; script order preserved',()=>{
 const html=read('index.html');
 const paths=['index.html','styles/base.css','styles/components.css','styles/guide.css','js/storage.js','js/food.js','js/nutrition.js','js/ciqual.js','js/app.js','js/food-init.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js','js/chef-open-recipes.js','js/chef-ideas.js','js/pantry.js','js/chef-ui.js','js/culinary-library.js','js/off-data.js','js/off-ui.js','js/guide.js','js/studio-ui.js','js/recipe-detail.js','js/discovery.js','js/glycemic.js','js/privacy.js','js/offline.js','js/install.js','js/home-ux.js','js/chef-groq.js','styles/home-ux.css','styles/install.css','styles/pantry.css','styles/discovery.css','styles/food.css','styles/studio.css','styles/studio-components.css'];
 for(const p of paths)assert.ok(Buffer.byteLength(read(p))<=8000,p);
 assert.deepEqual([...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]),paths.filter(p=>p.endsWith('.js')));
 for(const p of paths.slice(1,4))assert.ok(html.includes('href="'+p+'"'));
 for(const p of paths.filter(p=>p.endsWith('.js')))new vm.Script(read(p),{filename:p});
});
test('portion arithmetic and invalidation with a minimal DOM fixture',()=>{
 const elements=new Map();
 function el(id){if(!elements.has(id)){const classes=new Set();const handlers={};elements.set(id,{textContent:'',valueAsNumber:NaN,style:{},handlers,classList:{add:v=>classes.add(v),remove:v=>classes.delete(v),contains:v=>classes.has(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)},addEventListener:(k,fn)=>handlers[k]=fn,replaceChildren(){},append(){}})}return elements.get(id);}
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 const context=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>el(Symbol())},safeStorage:storage,localStorage:storage,confirm:()=>false});
 new vm.Script(read('js/food.js')).runInContext(context);new vm.Script(read('js/app.js')).runInContext(context);
 el('totalG').valueAsNumber=120;el('nbParts').valueAsNumber=8;
 vm.runInContext('doCalc()',context);
 assert.equal(el('resG').textContent,'15.0 g');assert.ok(el('calcResult').classList.contains('show'));
 el('nbParts').handlers.input();
 assert.equal(el('resG').textContent,'—');assert.ok(!el('calcResult').classList.contains('show'));
 for(const parts of [0,-1,1.5,NaN]){el('nbParts').valueAsNumber=parts;vm.runInContext('doCalc()',context);assert.ok(!el('calcResult').classList.contains('show'));}
});

function fixture(source){
 const ids=new Map(),storage=new Map();
 function element(){
  const children=[],handlers={},classes=new Set();
  return {children,handlers,style:{},textContent:'',disabled:false,classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)},
   append(...nodes){children.push(...nodes)},replaceChildren(){children.length=0;this.textContent=''},addEventListener:(k,fn)=>handlers[k]=fn};
 }
 function byId(id){if(!ids.has(id))ids.set(id,element());return ids.get(id);}
 const safeStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const context=vm.createContext({document:{getElementById:byId,querySelectorAll:()=>[],createElement:element},safeStorage,localStorage:safeStorage,confirm:()=>false});
 new vm.Script(read('js/food.js')).runInContext(context);new vm.Script(source).runInContext(context,{timeout:1000});
 const first=()=>byId('recGrid').children[0].children[3];
 const count=()=>JSON.parse(storage.get('ac_favs')||'[]').length;
 first().handlers.click();first().handlers.click();const afterDouble=count();
 vm.runInContext("goTab('rec')",context);const afterReopenDisabled=first().disabled;
 first().handlers.click();const afterReopen=count();
 vm.runInContext("goTab('fav')",context);byId('favList').children[0].children[2].handlers.click();
 const afterRemove=count();
 vm.runInContext("goTab('rec')",context);const canReadd=!first().disabled;
 first().handlers.click();const afterReadd=count();
 return {afterDouble,afterReopenDisabled,afterReopen,afterRemove,canReadd,afterReadd};
}

test('favorites save is idempotent and can be removed then saved again',()=>{
 assert.deepEqual(fixture(read('js/app.js')),{afterDouble:1,afterReopenDisabled:true,afterReopen:1,afterRemove:0,canReadd:true,afterReadd:1});
});

test('local chef returns the selected recipe and does not request network',()=>{
 const ids=new Map();
 function el(id){if(!ids.has(id))ids.set(id,{textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},replaceChildren(){}});return ids.get(id);}
 const ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>el(Symbol())},safeStorage:{getItem:()=>null,setItem:()=>true},fetch:()=>assert.fail('network prohibited')});
 new vm.Script(read('js/food.js')).runInContext(ctx);new vm.Script(read('js/app.js')).runInContext(ctx);
 for(const [category,title] of [['Goûter','Cookies express'],['Fête','Layer Cake'],['Fruit','Nuage Framboise'],['Chocolat','Brownie Avocat']]){
  el('chefCategory').value=category;vm.runInContext('Math.random=()=>0',ctx);vm.runInContext('suggestRecipe()',ctx);assert.ok(el('chefSuggestion').textContent.startsWith(title));assert.match(el('chefSuggestion').textContent,/Allergène/);
 }
 assert.equal(vm.runInContext("RECETTES.every(r=>r.details.includes(' g '))",ctx),true);
});
test('storage quota failure preserves current session value instead of stale persisted data',()=>{
 const data=new Map([['ac_favs','old']]);let fail=false;
 const localStorage={getItem:k=>data.get(k)??null,setItem(k,v){if(fail)throw Error('quota');data.set(k,v)},removeItem(k){if(fail)throw Error('blocked');data.delete(k)}};
 const window={localStorage};vm.runInNewContext(read('js/storage.js'),{window});
 const s=window.safeStorage;assert.equal(s.getItem('ac_favs'),'old');fail=true;
 assert.equal(s.setItem('ac_favs','new'),false);assert.equal(s.getItem('ac_favs'),'new');
 assert.equal(s.removeItem('ac_favs'),false);assert.equal(s.getItem('ac_favs'),null);
 fail=false;assert.equal(s.setItem('ac_favs','recovered'),true);assert.equal(s.getItem('ac_favs'),'recovered');
});

test('food exclusions and carbohydrate arithmetic reject unknowns and invalid input',()=>{
 const ctx=vm.createContext({});new vm.Script(read('js/food.js')).runInContext(ctx);new vm.Script(read('js/ciqual.js')).runInContext(ctx);
 assert.equal(vm.runInContext("foodAllows({titre:'Cookies express',details:'farine'},['gluten'],[])",ctx),false);
 assert.equal(vm.runInContext("foodAllows({titre:'Compote pomme-poire',details:'pommes'},[],['pomme'])",ctx),false);
 assert.equal(vm.runInContext("foodAllows({titre:'unknown',details:''},[],[])",ctx),false);
 assert.equal(vm.runInContext("foodCarbs([{mass:150,carbs:20,sugars:10},{mass:50,carbs:40,sugars:null}],2).per",ctx),25);
 assert.equal(vm.runInContext("foodCarbs([{mass:10,carbs:null,sugars:null}],1)",ctx),null);
 assert.equal(vm.runInContext("foodCarbs([{mass:10,carbs:10,sugars:20}],1)",ctx),null);
 assert.equal(vm.runInContext("foodCarbs([{mass:10,carbs:10,sugars:null}],1).sugars",ctx),null);
 const data=JSON.parse(read('data/ciqual-2025.json'));ctx.catalog=data;
 assert.equal(vm.runInContext('validateCiqual(catalog).length',ctx),3484);
 assert.ok(data.foods.some(f=>f[2]!==null&&f[2]>0));
});

test('Open Food Facts data: barcode checksum, declared and trace matches, no unknown-to-zero',async()=>{
 const ctx=vm.createContext({});for(const p of ['js/food.js','js/off-data.js'])new vm.Script(read(p)).runInContext(ctx);
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(run("offBarcode('3017620422003')"),'3017620422003');
 assert.equal(run("offBarcode('3017620422004')"),null);
 assert.equal(run("offBarcode('not a barcode')"),null);
 ctx.response={status:1,product:{code:'3017620422003',product_name:'Example',ingredients_text:'lait, noisettes',allergens_tags:['en:milk','en:nuts'],traces_tags:['en:peanuts'],nutriments:{carbohydrates_100g:50,sugars_100g:40}}};
 run("var p=offRead(response,'3017620422003')");
 assert.equal(run("offAssessment(p,['milk','peanut'],['noisette']).declared.length"),1);
 assert.equal(run("offAssessment(p,['milk','peanut'],['noisette']).traces.length"),1);
 assert.equal(run("offAssessment(p,['milk','peanut'],['noisette']).custom.length"),1);
 assert.equal(run("offAssessment(p,['fish'],[]).warning"),false);
 assert.equal(run("offPortion(p,30,'g',true).carbs"),15);
 assert.equal(run("offPortion(p,30,'ml',false)"),null);
 assert.equal(run("offPortion(p,30,'',true)"),null);
 assert.equal(run("offRead({status:1,product:{code:'3017620422003'}},'3017620422003').carbs"),null);
 assert.equal(run("offAssessment(offRead({status:1,product:{code:'3017620422003'}},'3017620422003'),['milk'],[]).incomplete"),true);
 assert.throws(()=>run("offRead(response,'3274080005003')"));
 ctx.fakeFetch=async(url,opts)=>{assert.match(url,/^https:\/\/world.openfoodfacts.org\/api\/v2\/product\/3017620422003\.json\?/);assert.equal(opts.credentials,'omit');assert.ok(!url.includes('milk'));return {ok:true,json:async()=>ctx.response};};
 assert.equal((await run("offLookup('3017620422003',fakeFetch)")).carbs,50);
 ctx.fakeFetch=async()=>({ok:false,status:404});assert.equal(await run("offLookup('3017620422003',fakeFetch)"),null);
 ctx.fakeFetch=async()=>({ok:false,status:429});await assert.rejects(run("offLookup('3017620422003',fakeFetch)"));
});

test('adaptive chef: exclusions, source IDs, scaling and restricted model output',()=>{
 const ctx=vm.createContext({});for(const p of ['js/food.js','js/ciqual.js','js/chef-recipes.js'])new vm.Script(read(p)).runInContext(ctx);
 ctx.data=JSON.parse(read('data/ciqual-2025.json'));const run=s=>vm.runInContext(s,ctx);
 run('var catalog=new Map(validateCiqual(data).map(f=>[f[0],f]));var cake=CHEF_RECIPES.find(r=>r.id==="gateau");var gal=CHEF_RECIPES.find(r=>r.id==="galettes")');
 assert.equal(run("chefChoices(cake,['egg'],[])"),null);
 assert.equal(run("chefChoices(cake,['milk','gluten'],[])[1][0][0]"),'rice');
 assert.equal(run("chefChoices(cake,['milk','gluten'],[])[3][0][0]"),'oil');
 assert.equal(run("chefChoices(gal,[],['banane'])"),null);
 assert.equal(run("chefChoices(gal,['unknown'],[])"),null);
 assert.equal(run("CHEF_RECIPES.every(r=>r.slots.every(s=>s.every(o=>catalog.get(CHEF_INGREDIENTS[o[0]][0])?.[2]!=null)))"),true);
 run("var chosen=cake.slots.map(s=>s[0]);var first=chefCompute(cake,chosen,8,catalog);var twice=chefCompute(cake,chosen,16,catalog)");
 assert.ok(run('first.nutrition.per')>0);assert.equal(run('first.nutrition.per'),run('twice.nutrition.per'));
 assert.equal(run('chefCompute(cake,chosen,8,new Map())'),null);
 assert.ok(run("chefCompute(cake,[...chosen.slice(0,-1),['sugar',0]],8,catalog).nutrition.total < first.nutrition.total"));
 run("var opts=chefChoices(cake,['milk','gluten'],[])");
 ctx.valid=JSON.stringify({recipe:'gateau',options:[0,0,0,0,2]});
 assert.equal(run('chefModelChoice(valid,cake,opts)[1][0]'),'rice');
 ctx.bad=JSON.stringify({recipe:'gateau',options:[0,1,0,0,0]});assert.equal(run('chefModelChoice(bad,cake,opts)'),null);
 ctx.bad=JSON.stringify({recipe:'gateau',options:[0,0,0,0,0],extra:'unsafe'});assert.equal(run('chefModelChoice(bad,cake,opts)'),null);
});

test('shopping list excludes only exact normalized pantry names',()=>{
 const ctx=vm.createContext({});for(const p of ['js/food.js','js/chef-recipes.js'])new vm.Script(read(p)).runInContext(ctx);
 assert.equal(vm.runInContext("chefShopping([{name:'Pomme épluchée'},{name:'Farine de riz'}],['pomme epluchee']).length",ctx),1);
 assert.equal(vm.runInContext("chefShopping([{name:'Farine de riz'}],['farine']).length",ctx),1);
});

test('glycemic rating requires a matching documented source and handles thresholds',()=>{const c=vm.createContext({});new vm.Script(read('js/glycemic.js')).runInContext(c);const run=s=>vm.runInContext(s,c);assert.equal(run("glycemicRating(55,20,true,'study').gl"),11);assert.equal(run("glycemicRating(55,20,true,'study').giClass"),'Faible');assert.equal(run("glycemicRating(56,20,true,'study').giClass"),'Modéré');assert.equal(run("glycemicRating(70,30,true,'study').glClass"),'Élevée');assert.equal(run("glycemicRating(50,20,true,'study').glClass"),'Faible');assert.equal(run("glycemicRating(50,20,false,'study')"),null);assert.equal(run("glycemicRating(50,20,true,'')"),null);assert.equal(run("glycemicRating(NaN,20,true,'study')"),null);assert.equal(run("glycemicRating(50,-1,true,'study')"),null);});

test('restrictive browser policy',()=>{const html=read('index.html');const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];assert.match(policy,/script-src 'self';/);assert.match(policy,/script-src-attr 'none'/);assert.match(policy,/connect-src 'self' https:\/\/world.openfoodfacts.org;/);assert.doesNotMatch(html,/\son[a-z]+\s*=/i);assert.doesNotMatch(html,/<script\s+src="https?:/);assert.doesNotMatch(read('js/privacy.js'),/localStorage\.clear\(\)/);});

test('official nutrient supplement, source matching and unknown values',()=>{const c=vm.createContext({});new vm.Script(read('js/nutrition.js')).runInContext(c);c.data=JSON.parse(read('data/ciqual-nutrients.json'));c.cat=JSON.parse(read('data/ciqual-2025.json')).foods;const run=s=>vm.runInContext(s,c);assert.equal(run('validateNutrients(data,cat).size'),3484);assert.deepEqual(JSON.parse(run("JSON.stringify(nutrientTotals([{mass:200,extra:[100,2,3,null,0.5]}],2))")),[100,2,3,null,0.5]);assert.equal(run("nutrientTotals([{mass:100,extra:[100,2,3,4,0.5]},{mass:100,extra:null}],1)[0]"),null);assert.equal(run("nutrientTotals([{mass:-1,extra:[1,2,3,4,5]}],1)"),null);assert.throws(()=>run("validateNutrients({...data,sourceMd5:'fake'},cat)"));assert.equal(run("validateNutrients(data,cat).get('13396')[0]"),51.3);});

test('allergen advisory lexical screening and bilingual personal exclusions',()=>{const c=vm.createContext({});for(const p of ['js/food.js','js/chef-recipes.js','js/off-data.js'])new vm.Script(read(p)).runInContext(c);const run=s=>vm.runInContext(s,c);assert.equal(run("foodTermMatch('peanut','cacahuètes')"),true);assert.equal(run("foodTermMatch('banana','Banane épluchée')"),true);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='galettes'),[],['banana'])"),null);assert.equal(run("foodAllows({titre:'Cookies express',details:'beurre'},[],['butter'])"),false);assert.equal(run("foodWordMatch('milk','lactosérum, sucre')"),true);assert.equal(run("foodWordMatch('gluten','farine de riz')"),false);assert.equal(run("offAssessment({name:'Produit',ingredients:'caseinate, cacahuètes',allergens:[],traces:[]},['milk','peanut'],[]).suspected.length"),2);assert.equal(run("offAssessment({name:'Produit',ingredients:'lactosérum',allergens:['en:milk'],traces:[]},['milk'],[]).suspected.length"),0);assert.equal(run("offAssessment({name:'Produit',ingredients:'tahini',allergens:null,traces:null},['sesame'],[]).warning"),true);});

test('pudding search and exclusions remain independent',()=>{const c=vm.createContext({});for(const p of ['js/food.js','js/chef-recipes.js'])new vm.Script(read(p)).runInContext(c);const run=s=>vm.runInContext(s,c);assert.equal(run("recipeSearchMatches('Pudding de riz au coco','rice pudding')"),true);assert.equal(run("recipeSearchMatches('Pudding de riz au coco','creme de riz')"),true);assert.equal(run("recipeSearchMatches('Compote','pudding')"),false);assert.equal(run("foodAllows({titre:'Pudding de riz au coco',details:'farine de riz, lait de coco'},Object.keys(FOOD_ALLERGENS),[])"),true);assert.equal(run("foodAllows({titre:'Pudding de riz au coco',details:'farine de riz, lait de coco'},[],['coconut'])"),false);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='riz'),Object.keys(FOOD_ALLERGENS),[]).length"),5);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='riz'),[],['coconut'])"),null);});

test('expanded adaptive recipes: all source codes, positive portions, and exclusions',()=>{const c=vm.createContext({});for(const p of ['js/food.js','js/ciqual.js','js/chef-recipes.js'])new vm.Script(read(p)).runInContext(c);c.data=JSON.parse(read('data/ciqual-2025.json'));const run=s=>vm.runInContext(s,c);assert.equal(run('CHEF_RECIPES.length'),13);assert.equal(run('new Set(CHEF_RECIPES.map(r=>r.id)).size'),13);assert.equal(run("CHEF_RECIPES.every(r=>chefCompute(r,r.slots.map(s=>s[0]),r.parts,new Map(validateCiqual(data).map(f=>[f[0],f])))?.nutrition.per>=0)"),true);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='pancakes'),Object.keys(FOOD_ALLERGENS),['banana'])"),null);assert.equal(run("recipeSearchMatches('Pancakes de riz et banane','crepes')"),true);});

test('100 structured proposals with traceable ingredients and all alternatives computable',()=>{const c=vm.createContext({});for(const p of ['js/food.js','js/ciqual.js','js/chef-recipes.js','js/chef-catalog.js'])new vm.Script(read(p)).runInContext(c);c.data=JSON.parse(read('data/ciqual-2025.json'));const run=s=>vm.runInContext(s,c);assert.equal(run('CHEF_RECIPES.length'),100);assert.equal(run('new Set(CHEF_RECIPES.map(r=>r.id)).size'),100);assert.equal(run('new Set(CHEF_RECIPES.map(r=>r.title)).size'),100);assert.equal(run("CHEF_RECIPES.filter(r=>r.cat==='Salé').length"),31);assert.equal(run("CHEF_RECIPES.every(r=>{const m=new Map(validateCiqual(data).map(f=>[f[0],f]));return r.slots.every((s,i)=>s.every(o=>{const v=r.slots.map(t=>t[0]);v[i]=o;return chefCompute(r,v,4,m)?.nutrition.per>=0}))})"),true);assert.equal(run("CHEF_RECIPES.filter(r=>chefChoices(r,Object.keys(FOOD_ALLERGENS),[])).length"),99);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='veloute-broccoli'),[],['brocoli'])"),null);});

test('SVG DOM construction',()=>{for(const p of ['js/discovery.js','js/studio-ui.js']){assert.doesNotMatch(read(p),/\binnerHTML\s*=/);assert.match(read(p),/createElementNS/);}});

test('motion design is local and respects reduced motion',()=>{assert.match(read('js/studio-ui.js'),/motion-scene/);assert.match(read('styles/studio.css'),/@keyframes aylina-rise/);assert.match(read('styles/studio.css'),/prefers-reduced-motion:reduce/);assert.doesNotMatch(read('js/studio-ui.js'),/\binnerHTML\s*=/);});

test('114 recipes, low GI inspiration is ingredient based and respects exclusions',()=>{const c=vm.createContext({});for(const p of ['js/food.js','js/ciqual.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js'])new vm.Script(read(p)).runInContext(c);c.data=JSON.parse(read('data/ciqual-2025.json'));const run=s=>vm.runInContext(s,c);assert.equal(run('CHEF_RECIPES.length'),114);assert.equal(run('CHEF_RECIPES.filter(lowGiInspired).length'),9);assert.equal(run("CHEF_RECIPES.every(r=>chefCompute(r,r.slots.map(s=>s[0]),4,new Map(validateCiqual(data).map(f=>[f[0],f])))?.nutrition.per>=0)"),true);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='salmon-chickpeas'),['fish'],[])"),null);assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='lentil-salad'),[],['lentils'])"),null);});

test('pantry uses whole names, respects exclusions, and selects existing variants',()=>{
 const ctx=vm.createContext({document:{addEventListener(){}}});
 for(const path of ['js/food.js','js/chef-recipes.js','js/pantry.js'])vm.runInContext(read(path),ctx);
 assert.equal(vm.runInContext("pantryMatch('bananes, farine de riz, huile de colza',[],[]).results[0].recipe.id",ctx),'galettes');
 assert.equal(vm.runInContext("pantryMatch('banane, farine de riz, huile de colza',[],[]).results[0].missing.length",ctx),0);
 assert.equal(vm.runInContext("pantryMatch('farine',[],[]).results.length",ctx),0);
 assert.equal(vm.runInContext("pantryMatch('banane, bananes',[],[]).results[0].matches",ctx),1);
 assert.equal(vm.runInContext("pantryMatch('banane, farine de riz',['gluten'],['banane']).results.some(r=>r.recipe.id==='galettes')",ctx),false);
 assert.equal(vm.runInContext("pantryMatch('banane, farine de riz',['gluten'],[]).results.find(r=>r.recipe.id==='galettes').ingredients.some(i=>i.name.includes('blé'))",ctx),false);
});

test('all twenty open recipes have unique ids, licensed source and valid measured masses',()=>{
 const ctx=vm.createContext({});
 for(const f of ['js/food.js','js/ciqual.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js','js/chef-open-recipes.js'])vm.runInContext(read(f),ctx);
 ctx.raw=JSON.parse(read('data/ciqual-2025.json'));
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.openLicense===OPEN_CULINARY_LICENSE).length"),20);
 assert.equal(run("new Set(CHEF_RECIPES.map(r=>r.id)).size===CHEF_RECIPES.length"),true);
 assert.equal(run("CHEF_RECIPES.filter(lowGiInspired).length"),9);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.openLicense).some(lowGiInspired)"),false);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.openLicense).every(r=>r.slots.every(s=>s.length===1&&Number.isInteger(s[0][1])&&s[0][1]>0)&&[2,4,8].every(p=>Number.isFinite(chefCompute(r,r.slots.map(s=>s[0]),p,new Map(validateCiqual(raw).map(f=>[f[0],f])))?.nutrition.per)))"),true);
 assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='libre-crunch-quinoa'),[],['radis'])"),null);
 assert.equal(run("chefChoices(CHEF_RECIPES.find(r=>r.id==='libre-spinach-chickpea'),[],['pois chiches'])"),null);
});

test('sablé and sablés find two snack recipes with milk and wheat exclusions preserved',()=>{
 const ctx=vm.createContext({});
 for(const f of ['js/food.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js'])vm.runInContext(read(f),ctx);
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.cat==='Goûter'&&recipeSearchMatches(r.title,'sablé')).length"),2);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.cat==='Goûter'&&recipeSearchMatches(r.title,'sables')&&chefChoices(r,['gluten'],[])).length"),1);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.cat==='Goûter'&&recipeSearchMatches(r.title,'sablé')&&chefChoices(r,['milk'],[])).length"),0);
});

test('eight extra ideas have Ciqual values and quick picks do not bypass exclusions',()=>{
 const ctx=vm.createContext({document:{addEventListener(){}}});
 for(const f of ['js/food.js','js/ciqual.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js','js/chef-open-recipes.js','js/chef-ideas.js'])vm.runInContext(read(f),ctx);
 ctx.raw=JSON.parse(read('data/ciqual-2025.json'));
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.id.startsWith('idee-')).length"),8);
 assert.equal(run("CHEF_RECIPES.filter(r=>r.id.startsWith('idee-')).every(r=>Number.isFinite(chefCompute(r,r.slots.map(s=>s[0]),4,new Map(validateCiqual(raw).map(f=>[f[0],f])))?.nutrition.per))"),true);
 assert.equal(run("chefQuickIdeas('Goûter').some(r=>r.id==='sables-beurre')"),true);
 assert.equal(run("foodExclusions=['milk'];chefQuickIdeas('Goûter').some(r=>r.id.startsWith('sables-'))"),false);
 assert.equal(run("foodExclusions=['egg'];chefQuickIdeas('Goûter').some(r=>r.id==='idee-muffin-pomme')"),false);
});

test('French phrase distinguishes pantry, desired ingredient, portions and exclusions',()=>{
 const ctx=vm.createContext({document:{addEventListener(){}}});
 for(const p of ['js/food.js','js/chef-recipes.js','js/chef-catalog.js','js/chef-meals.js','js/chef-open-recipes.js','js/chef-ideas.js','js/pantry.js'])vm.runInContext(read(p),ctx);
 const run=s=>vm.runInContext(s,ctx);
 const sentence="Un goûter au citron pour quatre avec de la farine de riz";
 ctx.sentence=sentence;
 assert.deepEqual(JSON.parse(run('JSON.stringify(chefPhrase(sentence,2))')),
  {cats:['Goûter'],parts:4,named:'',have:['rice'],want:['lemon']});
 assert.equal(run("chefPhraseMatches(chefPhrase(sentence,2)).some(r=>r.recipe.id==='sables-riz-citron')"),true);
 assert.equal(run("chefPhrase('un goûter avec glufo',4).error.includes('non reconnu')"),true);
 assert.equal(run("chefPhrase('un goûter sans lait',4).error.includes('Profil')"),true);
 assert.equal(run("chefPhrase('goûter pour 200 personnes',4).error.includes('1 à 48')"),true);
 assert.equal(run("chefPhraseMatches(chefPhrase('goûter au citron avec radis',4)).length"),0);
 assert.equal(run("chefPhraseMatches(chefPhrase('goûter au citron avec radis',4),true).some(r=>r.recipe.id==='sables-riz-citron')"),true);
 assert.equal(run("foodExclusions=['milk'];chefPhraseMatches(chefPhrase(sentence,4)).some(r=>r.recipe.id==='sables-riz-citron')"),false);
});

test('Groq handler denies missing opt-in or invalid credentials; rejects invented ids',async()=>{
 const {makeHandler,parseChefResult}=await import('../api/chef-groq.mjs');
 const token='x'.repeat(32),recipes=[{id:'one',title:'Compote'}];
 let calls=0;
 const env={GROQ_API_KEY:'mock',AYLINA_CHEF_ACCESS_TOKEN:token};
 const handler=makeHandler({env,fetchImpl:async(url,options)=>{calls++;assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');assert.equal(JSON.parse(options.body).model,'openai/gpt-oss-120b');return {ok:true,json:async()=>({choices:[{message:{content:'{"ids":["one"]}'}}]})}},now:()=>10000});
 const req={method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:{style:'simple',recipes}};
 const call=async(request)=>{const r={setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}};await handler(request,r);return r;};
 assert.equal((await call(req)).code,503);
 env.AYLINA_GROQ_FREE_CONFIRMED='1';
 assert.equal((await call({...req,headers:{}})).code,401);
 assert.equal((await call({...req,body:{...req.body,allergies:['milk']}})).code,400);
 assert.equal(calls,0);
 assert.deepEqual((await call(req)).body,{ids:['one']});
 assert.equal((await call(req)).code,429);assert.equal(calls,1);
 assert.equal(parseChefResult('{"ids":["unknown"]}',recipes),null);
 assert.equal(parseChefResult('{"ids":["one","one"]}',recipes),null);
});
