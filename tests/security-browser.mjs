import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const payload='<img src=x onerror="window.__injected=1">';
 await page.addInitScript(value=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('ac_favs',JSON.stringify([{text:value,date:'test'}]));localStorage.setItem('ac_profil','fixture-only');localStorage.setItem('other-app-fixture','keep');sessionStorage.setItem('seeded','1');}},payload);
 await page.goto('http://127.0.0.1:4173/');
 await page.locator('[data-mode=fav]').click();
 assert.match(await page.locator('#favList').innerText(),/onerror/);assert.equal(await page.locator('#favList img').count(),0);assert.equal(await page.evaluate(()=>window.__injected),undefined);
 await page.evaluate(()=>{window.cspEvents=[];document.addEventListener('securitypolicyviolation',e=>window.cspEvents.push(e.effectiveDirective));const s=document.createElement('script');s.textContent='window.__inline=1';document.body.append(s);const b=document.createElement('button');b.setAttribute('onclick','window.__handler=1');document.body.append(b);b.click();});
 assert.equal(await page.evaluate(()=>window.__inline),undefined);assert.equal(await page.evaluate(()=>window.__handler),undefined);
 assert.equal(await page.evaluate(()=>fetch('https://example.invalid/blocked').then(()=>true,()=>false)),false);
 await page.waitForFunction(()=>window.cspEvents.includes('connect-src')&&window.cspEvents.some(x=>x.startsWith('script-src')));
 await page.locator('[data-mode=calc]').click();await page.locator('#totalG').fill('120');await page.locator('#nbParts').fill('8');await page.locator('#calcButton').click();assert.equal(await page.locator('#resG').innerText(),'15.0 g');
 await page.locator('[data-mode=profile]').click();await page.locator('#foodProfile input[value=milk]').check();await page.locator('#foodTerms').fill('private-test-term');
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes('private-test-term'))),false);
 assert.equal(await page.locator('#clearOldProfile').isVisible(),true);assert.match(await page.locator('#privacyLegacyState').innerText(),/détectées/);
 page.on('dialog',d=>d.accept());await page.locator('#clearOldProfile').click();assert.equal(await page.locator('#clearOldProfile').isVisible(),false);assert.match(await page.locator('#privacyLegacyState').innerText(),/supprimées/);assert.ok(await page.evaluate(()=>localStorage.getItem('ac_favs')));assert.equal(await page.locator('#foodTerms').inputValue(),'private-test-term');
 for(const width of [320,360,390,768,1024]){await page.setViewportSize({width,height:700});for(const dock of ['left','right']){await page.evaluate(d=>document.getElementById('studio-niko-embedded-guide').dataset.dock=d,dock);const a=await page.locator('#studio-niko-embedded-guide > summary').boundingBox(),b=await page.locator('.studio-brand').boundingBox(),c=await page.locator('.studio-theme').boundingBox();assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x,'help/brand overlap '+width);assert.ok(a.x+a.width<=c.x||c.x+c.width<=a.x,'help/theme overlap '+width);assert.ok(b.x+b.width<=c.x,'brand/theme overlap '+width);}}
 await Promise.all([page.waitForNavigation(),page.locator('#privacyReset').click()]);await page.locator('[data-mode=profile]').click();assert.equal(await page.locator('#foodTerms').inputValue(),'');assert.equal(await page.locator('#clearOldProfile').isVisible(),false);assert.match(await page.locator('#privacyLegacyState').innerText(),/Aucune ancienne donnée/);assert.equal(await page.locator('#foodProfile input[value=milk]').isChecked(),false);assert.ok(await page.evaluate(()=>localStorage.getItem('ac_favs')));
 await Promise.all([page.waitForNavigation(),page.locator('#privacyErase').click()]);assert.equal(await page.evaluate(()=>localStorage.getItem('ac_favs')),null);assert.equal(await page.evaluate(()=>localStorage.getItem('ac_profil')),null);assert.equal(await page.evaluate(()=>localStorage.getItem('other-app-fixture')),'keep');
 console.log('SECURITY_BROWSER_OK');
}finally{await browser.close();}
