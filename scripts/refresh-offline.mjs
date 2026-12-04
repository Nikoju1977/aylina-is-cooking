// Run after any change to a public asset: node scripts/refresh-offline.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const html=readFileSync('index.html','utf8');
const icons=JSON.parse(readFileSync('manifest.json','utf8')).icons.map(icon=>icon.src);
const paths=[...new Set(['index.html','manifest.json','icon.svg',...icons,'sw.js','data/ciqual-2025.json','data/ciqual-nutrients.json',...[...html.matchAll(/(?:src|href)="((?:js|styles|icons)\/[^"]+)"/g)].map(m=>m[1])])].sort();
const files=paths.map(path=>{const b=readFileSync(path);return [path,createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')];});
let h=14695981039346656037n;
for(const c of JSON.stringify(files))h=BigInt.asUintN(64,(h^BigInt(c.charCodeAt(0)))*1099511628211n);
const output='// Generated snapshot manifest; git blob hashes check version consistency.\nself.AYLINA_OFFLINE='+JSON.stringify({version:h.toString(16).padStart(16,'0'),files})+';\n';
if(process.argv.includes('--check'))assert.equal(readFileSync('offline-version.js','utf8'),output,'Run node scripts/refresh-offline.mjs after changing public assets');
else writeFileSync('offline-version.js',output);
