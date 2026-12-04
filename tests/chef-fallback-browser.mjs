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
 await page.locator('#adaptiveCategory').selectOption('Goûter');
 await page.locator('#adaptiveSearch').fill('sablé');
 await page.locator('#adaptiveParts').fill('4');
 await page.locator('#adaptiveSuggest').tap();
 for(const id of ['sables-beurre','sables-riz-citron']){
  const sable=page.locator('#adaptiveCards [data-recipe='+id+']');
  await sable.getByText(/^Glucides estimés/).waitFor();
  assert.match(await sable.innerText(),/Préparation pas à pas/);
 }
 await page.locator('[data-mode=profile]').tap();
 await page.locator('#foodProfile input[value=milk]').check();
 await page.locator('[data-mode=ia]').tap();
 await page.locator('#adaptiveSuggest').tap();
 assert.match(await page.locator('#adaptiveStatus').innerText(),/vos exclusions/);
 assert.equal(await page.locator('#adaptiveCards article').count(),0);
 await page.getByRole('button',{name:'Voir d’autres recettes de cette catégorie'}).tap();
 await page.locator('#adaptiveCards article').first().waitFor();
 assert.equal(await page.locator('#adaptiveCategory').inputValue(),'Goûter');
 assert.equal(await page.locator('#foodProfile input[value=milk]').isChecked(),true);
 await page.locator('#adaptiveSearch').fill('inexistant-zz');
 await page.locator('#adaptiveSuggest').tap();
 assert.match(await page.locator('#adaptiveStatus').innerText(),/ne correspond à cette recherche/);
 assert.deepEqual(errors,[]);
 console.log('Chef still shows recipes when Ciqual is unavailable and restores estimates after retry.');
}finally{await browser.close();}
