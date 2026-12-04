import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium,devices}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
const url='http://127.0.0.1:4173/';
try{
 const iphone=await browser.newPage(devices['iPhone 13']);
 const errors=[];
 iphone.on('pageerror',e=>errors.push(String(e)));
 await iphone.goto(url);
 const install=iphone.getByRole('button',{name:'Installer Aylina'});
 const bounds=await install.boundingBox();
 assert.ok(bounds && bounds.height>=44);
 await install.tap();
 const dialog=iphone.getByRole('dialog',{name:'Installer Aylina'});
 assert.match(await dialog.innerText(),/Modifier les actions/);
 await dialog.getByRole('button',{name:'Fermer'}).tap();
 assert.equal(await dialog.isVisible(),false);
 assert.equal(await install.evaluate(el=>document.activeElement===el),true);
 assert.deepEqual(errors,[]);
 await iphone.close();

 const android=await browser.newPage(devices['Pixel 7']);
 await android.goto(url);
 const androidInstall=android.getByRole('button',{name:'Installer Aylina'});
 await androidInstall.tap();
 assert.match(await android.getByRole('dialog').innerText(),/Ouvrez cette page dans Chrome/);
 await android.getByRole('button',{name:'Fermer'}).tap();
 await android.evaluate(()=>{
  window.promptCalls=0;
  const event=new Event('beforeinstallprompt',{cancelable:true});
  event.prompt=async()=>{window.promptCalls++;};
  event.userChoice=Promise.resolve({outcome:'accepted'});
  window.dispatchEvent(event);
 });
 await androidInstall.tap();
 await androidInstall.waitFor({state:'hidden'});
 assert.equal(await android.evaluate(()=>window.promptCalls),1);
 await android.close();

 const installed=await browser.newPage(devices['iPhone 13']);
 await installed.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
 await installed.goto(url);
 assert.equal(await installed.locator('#aylinaInstall').isVisible(),false);
 const manifest=await installed.request.get(url+'manifest.json').then(r=>r.json());
 for(const icon of manifest.icons.filter(i=>i.type==='image/png')){
  const image=await (await installed.request.get(new URL(icon.src,url).href)).body();
  assert.equal(image.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
 }
 console.log('iPhone guide, focus return, Android fallback, simulated native prompt, standalone and PNG icons verified.');
}finally{await browser.close();}
