import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium,devices}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
 const page=await browser.newPage(devices['Pixel 7']);page.setDefaultTimeout(7500);
 let fail=true;const errors=[];
 page.on('pageerror',err=>errors.push(String(err)));
 await page.route('**/data/ciqual-2025.json',r=>fail?r.fulfill({status:503,body:'Unavailable'}):r.continue());
 await page.goto('http://127.0.0.1:4173/');
 await page.getByRole('button',{name:'Créer une recette',exact:true}).tap();
 await page.locator('#adaptiveSearch').fill('Galettes banane');
 await page.locator('#adaptiveSuggest').tap();
 const card=page.locator('#adaptiveCards [data-recipe=galettes]');
 await card.waitFor();
 assert.match(await card.innerText(),/Écraser la banane/);
 assert.match(await card.innerText(),/aucun total calculé/);
 assert.doesNotMatch(await card.innerText(),/Glucides estimés : [0-9]/);
 assert.match(await page.locator('#adaptiveStatus').innerText(),/Calcul nutritionnel indisponible/);
 assert.equal(await page.locator('#adaptiveStatus').evaluate(el=>el===document.activeElement),true);
 fail=false;
 await page.locator('#adaptiveSuggest').tap();
 await card.getByText(/^Glucides estimés/).waitFor();
 assert.match(await card.innerText(),/Écraser la banane/);
 assert.deepEqual(errors,[]);
 console.log('Chef still shows recipes when Ciqual is unavailable and restores estimates after retry.');
}finally{await browser.close();}
