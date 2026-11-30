import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('https://fonts.googleapis.com/**',r=>r.abort());
 let requests=0;
 await page.route('https://world.openfoodfacts.org/**',async route=>{
  requests++;
  assert.match(route.request().url(),/3017620422003/);
  assert.ok(!route.request().url().includes('milk'));
  await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({status:1,product:{code:'3017620422003',product_name:'Fixture de test',ingredients_text:'lait et noisettes',allergens_tags:['en:milk'],traces_tags:['en:peanuts'],nutriments:{carbohydrates_100g:50,sugars_100g:40}}})});
 });
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await page.locator('.tab-ia').click();
 await page.locator('#foodProfile input[value=milk]').check();
 await page.locator('#foodProfile input[value=peanut]').check();
 await page.locator('.tab-item').first().click();
 await page.locator('#offCode').fill('3017620422004');await page.locator('#offSearch').click();
 assert.match(await page.locator('#offStatus').innerText(),/invalide/);assert.equal(requests,0);
 await page.locator('#offCode').fill('3017620422003');await page.locator('#offSearch').click();
 await page.locator('#offDetails').waitFor({state:'visible'});
 assert.match(await page.locator('#offWarning').innerText(),/Lait/);
 assert.match(await page.locator('#offWarning').innerText(),/Arachides/);
 await page.locator('#offAmount').fill('30');await page.locator('#offUnit').selectOption('g');
 await page.locator('#offCalc').click();assert.match(await page.locator('#offResult').innerText(),/Vérifiez/);
 await page.locator('#offConfirm').check();await page.locator('#offCalc').click();
 assert.match(await page.locator('#offResult').innerText(),/15 g/);assert.match(await page.locator('#offResult').innerText(),/12 g/);
 await page.locator('#offCode').fill('3274080005003');assert.equal(await page.locator('#offDetails').isVisible(),false);
 await page.evaluate(()=>Object.defineProperty(globalThis,'BarcodeDetector',{value:undefined,configurable:true}));
 await page.locator('#offCamera').click();assert.match(await page.locator('#offStatus').innerText(),/manuellement/);
 assert.equal(requests,1);assert.deepEqual(errors,[]);
 console.log('OFF_BROWSER_FIXTURE_OK: mobile viewport, exclusions, checksum, lookup, unit confirmation, stale state, camera fallback');
}finally{await browser.close();}
