import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('all seven source assets fit the Autopilot limit; script order preserved',()=>{
 const html=read('index.html');
 const paths=['index.html','styles/base.css','styles/components.css','styles/guide.css','js/storage.js','js/app.js','js/guide.js'];
 for(const p of paths)assert.ok(Buffer.byteLength(read(p))<=8000,p);
 assert.deepEqual([...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]),paths.slice(4));
 for(const p of paths.slice(1,4))assert.ok(html.includes('href="'+p+'"'));
 for(const p of paths.slice(4))new vm.Script(read(p),{filename:p});
});
test('portion arithmetic and invalidation with a minimal DOM fixture',()=>{
 const elements=new Map();
 function el(id){if(!elements.has(id)){const classes=new Set();const handlers={};elements.set(id,{textContent:'',valueAsNumber:NaN,style:{},handlers,classList:{add:v=>classes.add(v),remove:v=>classes.delete(v),contains:v=>classes.has(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)},addEventListener:(k,fn)=>handlers[k]=fn,replaceChildren(){},append(){}})}return elements.get(id);}
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 const context=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>el(Symbol())},safeStorage:storage,localStorage:storage,confirm:()=>false});
 new vm.Script(read('js/app.js')).runInContext(context);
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
 new vm.Script(source).runInContext(context,{timeout:1000});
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
