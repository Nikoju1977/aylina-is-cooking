// Supplementary Ciqual nutrients, same 2025 workbook and food IDs.
const NUTRIENT_META=[['kcal','Énergie','kcal'],['protein','Protéines','g'],['fat','Lipides','g'],['fiber','Fibres','g'],['salt','Sel','g']];
function validateNutrients(data,catalog){
 if(!data||data.doi!=='10.57745/RDMHWY'||data.sourceMd5!=='0d9758ce23f3f13dd63a005bc1bb4f2c'||data.basis!=='100 g'||JSON.stringify(data.fields)!==JSON.stringify(NUTRIENT_META.map(x=>x[0]))||!data.foods||Array.isArray(data.foods)||!Array.isArray(catalog)||catalog.length!==3484||Object.keys(data.foods).length!==catalog.length)throw Error('Catalogue complémentaire invalide');
 const result=new Map();
 for(const f of catalog){
  if(!Object.hasOwn(data.foods,f[0]))throw Error('Identifiant absent');
  const v=data.foods[f[0]];
  if(!Array.isArray(v)||v.length!==5||v.some((n,i)=>n!==null&&(!Number.isFinite(n)||n<0||n>(i===0?1000:100))))throw Error('Valeur complémentaire invalide');
  result.set(f[0],v);
 }
 return result;
}
async function readNutritionAsset(path){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3000);
 try{
  const res=await fetch(path,{credentials:'same-origin',redirect:'error',signal:controller.signal});
  if(!res.ok)throw Error('Catalogue');
  return await res.json();
 }finally{clearTimeout(timeout);}
}
let nutrientPromise=null;
function loadNutrients(catalog){
 if(!nutrientPromise)nutrientPromise=readNutritionAsset('data/ciqual-nutrients.json').then(d=>validateNutrients(d,catalog)).catch(()=>{nutrientPromise=null;return null;});
 return nutrientPromise;
}
function nutrientTotals(rows,parts){
 if(!Array.isArray(rows)||!rows.length||rows.length>50||!Number.isSafeInteger(parts)||parts<1||rows.some(r=>!r||!Number.isFinite(r.mass)||r.mass<=0||r.mass>100000))return null;
 return NUTRIENT_META.map((_,i)=>{
  let sum=0;
  for(const row of rows){const n=row.extra?.[i];if(!Number.isFinite(n)||n<0||n>(i===0?1000:100))return null;sum+=row.mass*n/100;}
  return sum/parts;
 });
}
function nutritionSummary(values){
 if(!values)return 'Nutriments complémentaires non renseignés.';
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
 return NUTRIENT_META.map((m,i)=>m[1]+' : '+(values[i]===null?'non renseigné':fmt(values[i])+' '+m[2])).join(' ; ')+'. Par portion, estimation.';
}
