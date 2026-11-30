import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch();
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),page=await ctx.newPage();
 await page.goto('http://127.0.0.1:4173/');
 await page.locator('[data-mode=profile]').click();
 await page.locator('#offlineEnable').click();
 await page.waitForFunction(()=>navigator.serviceWorker.controller,{},{timeout:95000});
 await page.waitForFunction(()=>document.getElementById('offlineStatus').textContent.includes('installée'));
 await ctx.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('[data-mode=calc]').click();
 await page.locator('#ciqualLoad').click();
 await page.waitForFunction(()=>document.getElementById('ciqualStatus').textContent.includes('3484'));
 await page.locator('#totalG').fill('120');await page.locator('#nbParts').fill('8');await page.locator('#calcButton').click();
 assert.equal(await page.locator('#resG').innerText(),'15.0 g');
 await page.locator('[data-mode=ia]').click();await page.locator('#adaptiveCategory').selectOption('Chocolat');await page.locator('#adaptiveSuggest').click();
 await page.locator('[data-recipe=cacao]').waitFor();assert.match(await page.locator('[data-recipe=cacao] .chef-nutrition').innerText(),/Énergie/);
 const keys=await page.evaluate(async()=>{const names=await caches.keys();const urls=[];for(const n of names.filter(n=>n.startsWith('aylina-is-cooking-static-v1-'))){const c=await caches.open(n);urls.push(...(await c.keys()).map(x=>x.url));}return urls;});
 assert.ok(keys.some(x=>x.endsWith('/data/ciqual-nutrients.json')));assert.ok(keys.every(x=>x.startsWith('http://127.0.0.1:4173/')));
 await page.locator('[data-mode=scan]').click();await page.locator('#offCode').fill('3017620422003');await page.locator('#offSearch').click();await page.waitForFunction(()=>document.getElementById('offStatus').textContent.includes('indisponible'));
 await ctx.setOffline(false);await page.locator('[data-mode=profile]').click();page.on('dialog',d=>d.accept());await page.locator('#offlineDisable').click();
 await page.waitForFunction(()=>document.getElementById('offlineStatus').textContent.includes('supprimée'));
 assert.equal(await page.evaluate(async()=> (await caches.keys()).some(n=>n.startsWith('aylina-is-cooking-static-v1-'))),false);
 console.log('OFFLINE_BROWSER_OK: real service worker, offline reload, Ciqual, chef, nutrition, scanner fails closed, scoped removal');
}finally{await browser.close();}
