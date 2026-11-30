import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1024,height:844}});
 page.on('console',m=>{if(m.type()==='error')console.log('BROWSER',m.text().slice(0,250));});
 page.on('requestfailed',r=>console.log('NETWORK',new URL(r.url()).hostname,r.failure()?.errorText));
 page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await page.locator('[data-mode=ia]').click();
 await page.locator('#adaptiveCategory').selectOption('Chocolat');
 await page.locator('#adaptiveSuggest').click();
 const card=page.locator('[data-recipe=cacao]');
 await card.waitFor({state:'visible'});
 await card.locator('details').last().locator('summary').click();
 await card.locator('.culinary-ai-start').click();
 await page.waitForFunction(()=>!document.querySelector('[data-recipe=cacao] .culinary-ai-start').disabled,{},{timeout:200000});
 const status=await card.locator('.culinary-ai-status').innerText();
 console.log('REAL_AI_RESULT',status);
 assert.match(status,/modèle local, puis recalculée/);
 assert.match(await card.locator('.chef-output').innerText(),/Glucides estimés/);
 console.log('REAL_AI_INFERENCE_OK');
}finally{await browser.close();}
