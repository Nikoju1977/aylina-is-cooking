import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium,devices}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
 for(const vp of [{...devices['iPhone 13'],viewport:{width:320,height:670}},devices['iPhone 13'],{viewport:{width:1366,height:900}}]){
  const page=await browser.newPage({...vp,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(String(error)));
  await page.goto('http://127.0.0.1:4173/');
  const home=page.locator('#screen-home');
  assert.match(await home.locator('h1').innerText(),/Qu’est-ce qu’on cuisine/);
  const pantry=home.getByRole('button',{name:'Avec ce que j’ai'});
  const recipes=home.getByRole('button',{name:/Trouver une recette/});
  const scanner=home.getByRole('button',{name:/Scanner un produit/});
  const tune=await Promise.all([pantry,recipes,scanner].map(a=>a.boundingBox()));
  for(const a of tune)assert.ok(a && a.x>=0 && a.height>=44 && a.x+a.width<=vp.viewport.width+1);
  assert.ok(tune[0].y+tune[0].height<vp.viewport.height);
  assert.ok(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await pantry.click();
  await page.getByRole('dialog',{name:'Avec ce que j’ai'}).getByRole('button',{name:'Fermer'}).click();
  await recipes.click();assert.equal(await page.locator('#screen-rec').isVisible(),true);
  assert.equal(await page.locator('.tab-bar [data-mode=rec]').getAttribute('aria-current'),'page');
  await page.locator('.tab-bar [data-mode=home]').click();
  await scanner.click();assert.equal(await page.locator('#screen-scan').isVisible(),true);
  await page.locator('.tab-bar [data-mode=home]').click();
  await page.getByRole('button',{name:'Mode sombre'}).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await home.getByRole('button',{name:'Installer Aylina'}).click();
  const install=page.getByRole('dialog',{name:'Installer Aylina'});assert.equal(await install.isVisible(),true);
  await install.getByRole('button',{name:'Fermer'}).click();
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Home layout 320/390/1366 px, touch sizes, shortcuts, theme and installer verified.');
}finally{await browser.close();}
