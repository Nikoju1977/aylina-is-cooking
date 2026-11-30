// Open Food Facts is a separate, live, collaborative source (ODbL).
// No profile, ingredient exclusions, portions or camera images sent to the API.
const OFF_TAGS={gluten:'en:gluten',crustaceans:'en:crustaceans',egg:'en:eggs',fish:'en:fish',peanut:'en:peanuts',soy:'en:soybeans',milk:'en:milk',nuts:'en:nuts',celery:'en:celery',mustard:'en:mustard',sesame:'en:sesame-seeds',sulfites:'en:sulphur-dioxide-and-sulphites',lupin:'en:lupin',molluscs:'en:molluscs'};
function offBarcode(raw){
 const s=String(raw).trim();if(!/^(?:\d{8}|\d{12,14})$/.test(s))return null;
 let sum=0;for(let i=s.length-2,k=3;i>=0;i--,k=4-k)sum+=Number(s[i])*k;
 return (10-sum%10)%10===Number(s.at(-1))?s:null;
}
function offNumber(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100?x:null;}
function offRead(d,code){
 if(!d||d.status!==1||!d.product)return null;
 const p=d.product,found=offBarcode(p.code||d.code||'');
 if(!found||found.padStart(14,'0')!==code.padStart(14,'0'))throw Error('Code retourné différent');
 const str=v=>typeof v==='string'?v.slice(0,12000):'';
 const tags=v=>Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,100):null;
 const carbs=offNumber(p.nutriments?.carbohydrates_100g),sugars=offNumber(p.nutriments?.sugars_100g);
 return {code:found,name:str(p.product_name_fr||p.product_name)||'Nom non renseigné',brands:str(p.brands),ingredients:str(p.ingredients_text_fr||p.ingredients_text),allergens:tags(p.allergens_tags),traces:tags(p.traces_tags),carbs,sugars:carbs!==null&&sugars!==null&&sugars<=carbs?sugars:null,modified:Number.isSafeInteger(p.last_modified_t)&&p.last_modified_t>0&&p.last_modified_t<=4102444800?p.last_modified_t:null};
}
function offAssessment(p,excluded,terms){
 const declared=[],traces=[],custom=[],suspected=[];
 for(const id of excluded){
  const tag=OFF_TAGS[id];if(!tag)continue;
  if(p.allergens?.includes(tag))declared.push(FOOD_ALLERGENS[id]);
  if(p.traces?.includes(tag))traces.push(FOOD_ALLERGENS[id]);
  if(!p.allergens?.includes(tag)&&!p.traces?.includes(tag)&&foodWordMatch(id,[p.name,p.ingredients,...(p.allergens||[]),...(p.traces||[])].join(' ')))suspected.push(FOOD_ALLERGENS[id]);
 }
 const hay=foodNormalize([p.name,p.ingredients,...(p.allergens||[]),...(p.traces||[])].join(' '));
 for(const t of terms){const n=foodNormalize(t);if(n&&foodTermMatch(n,hay))custom.push(t);}
 return {declared,traces,custom,suspected,incomplete:!p.ingredients||!p.allergens||!p.traces,warning:declared.length+traces.length+custom.length+suspected.length>0};
}
function offPortion(p,amount,unit,confirmed){
 if(!confirmed||!['g','ml'].includes(unit)||!Number.isFinite(amount)||amount<=0||amount>100000||offNumber(p?.carbs)===null)return null;
 return {carbs:amount*p.carbs/100,sugars:offNumber(p.sugars)===null||p.sugars>p.carbs?null:amount*p.sugars/100};
}
async function offLookup(code,fetcher=globalThis.fetch,signal){
 if(offBarcode(code)!==code)throw Error('Code-barres invalide');
 const fields='code,product_name,product_name_fr,brands,ingredients_text,ingredients_text_fr,allergens_tags,traces_tags,nutriments,last_modified_t';
 const response=await fetcher('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields='+fields+'&lc=fr&app_name=AylinaIsCooking&app_version=1.0&app_platform=Web',{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',headers:{'Accept':'application/json'}});
 if(response.status===404)return null;
 if(!response.ok)throw Error('Service indisponible (HTTP '+response.status+')');
 return offRead(await response.json(),code);
}
