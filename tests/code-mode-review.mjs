// Explicit Code Mode adapter review of a real 3-file candidate. No remote AI.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=mkdtempSync(join(tmpdir(),'aylina-cmx-'));
const engine='48acd212aa1fa0abe8e3ebdb155b93b3816084c4',base='1588912fe452daf0e26f4cba442e6395d0d5b088';
const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});
try{
 git(root,'init','--quiet');git(root,'fetch','--quiet','--depth=1','https://github.com/Nikoju1977/AutoCoder-Studio-Niko.git',engine);
 git(root,'checkout','--quiet','--detach',engine);
 const {runCodeMode}=await import(pathToFileURL(join(root,'code-mode-x.mjs')).href);
 git('.','fetch','--quiet','--depth=1','https://github.com/Nikoju1977/aylina-is-cooking.git',base);
 const paths=['index.html','js/culinary-library.js','offline-version.js','js/dut-local.js','scripts/dut_local.py','scripts/dut_server.py','scripts/download_dut.py'],name=p=>p.split('/').at(-1);
 const originals=paths.slice(0,3).map(p=>({name:name(p),content:git('.','show',base+':'+p)}));
 const candidate=paths.map(p=>({name:name(p),content:readFileSync(p,'utf8')}));
 const result=await runCodeMode({prompt:'Review bounded local DUT inference and allowed-candidate interface',files:originals,maxAttempts:1,generate:async()=>({files:candidate})});
 assert.equal(result.status,'review_required');assert.deepEqual(result.proposal,candidate);assert.deepEqual(result.audit.findings,[]);
 console.log('CODE_MODE_REVIEW '+JSON.stringify({engine,base,status:result.status,providerCalls:0,adapter:'reviewed_candidate',findings:result.audit.findings,files:candidate.map(f=>({name:f.name,sha256:createHash('sha256').update(f.content).digest('hex')}))}));
}finally{rmSync(root,{recursive:true,force:true});}
