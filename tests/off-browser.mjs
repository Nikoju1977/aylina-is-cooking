import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('ui-evidence',{recursive:true});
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
 await page.locator('[data-mode=profile]').click();
 await page.locator('#foodProfile input[value=milk]').check();
 await page.locator('#foodProfile input[value=peanut]').check();
 await page.locator('[data-mode=scan]').click();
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
 assert.equal(requests,1);
 await page.locator('[data-mode=profile]').click();
 await page.locator('#foodProfile input[value=gluten]').check();
 await page.locator('[data-mode=ia]').click();
 await page.locator('#adaptiveCategory').selectOption('Fête');
 await page.locator('#adaptiveParts').fill('8');
 await page.locator('#adaptivePantry').fill('Pomme épluchée');
 await page.locator('#adaptiveSuggest').click();
 const cake=page.locator('[data-recipe=gateau]');await cake.waitFor({state:'visible'});
 assert.match(await cake.locator('.chef-output').innerText(),/Farine de riz/);
 assert.match(await cake.locator('.chef-output').innerText(),/Huile de colza/);
 assert.match(await cake.locator('.chef-output').innerText(),/Glucides estimés/);
 assert.match(await cake.locator('.chef-output summary').innerText(),/4 ingrédients/);
 const initial=await cake.locator('.chef-output').innerText();
 await cake.locator('select').last().selectOption('2');
 assert.notEqual(await cake.locator('.chef-output').innerText(),initial);
 await page.locator('[data-mode=profile]').click();
 await page.locator('#foodProfile input[value=egg]').check();
 await page.locator('[data-mode=ia]').click();
 assert.equal(await cake.count(),0);
 await page.locator('#adaptiveSuggest').click();
 await page.waitForFunction(()=>document.getElementById('adaptiveStatus').textContent.includes('Aucune proposition'));
 assert.equal(await cake.count(),0);
 assert.deepEqual(errors,[]);
 for(const width of [320,390,1024,1440]){
  await page.setViewportSize({width,height:844});
  for(const key of ['home','ia','rec','calc','scan','profile','fav','library']){
   const btn=page.locator('[data-mode='+key+']');await btn.click();assert.equal(await btn.getAttribute('aria-current'),'page');
   const screen=page.locator('#screen-'+key);assert.equal(await screen.isVisible(),true);assert.equal(await page.locator('.screen.active').count(),1);
   assert.ok(await screen.evaluate(e=>e.scrollWidth<=e.clientWidth+1),key+' overflow at '+width);
  }
  await page.locator('[data-mode=home]').click();
  await page.screenshot({path:'ui-evidence/home-'+width+'.png'});
 }
 await page.locator('.studio-theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.screenshot({path:'ui-evidence/dark.png'});
 assert.deepEqual(errors,[]);console.log('STUDIO_UI_OK: 8 modes, 4 widths, dark theme and no horizontal overflow');
 console.log('ADAPTIVE_CHEF_BROWSER_OK: exclusions, substitutions, shopping list, recalculation and invalidation');
 console.log('OFF_BROWSER_FIXTURE_OK: mobile viewport, exclusions, checksum, lookup, unit confirmation, stale state, camera fallback');
}finally{await browser.close();}
