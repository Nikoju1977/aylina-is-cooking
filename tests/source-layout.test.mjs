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
