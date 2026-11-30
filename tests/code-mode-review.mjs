// Explicit Code Mode adapter review of a real 3-file candidate. No remote AI.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=mkdtempSync(join(tmpdir(),'aylina-cmx-'));
const engine='48acd212aa1fa0abe8e3ebdb155b93b3816084c4',base='ff2fc39a7b1759d8e48cef53baf17a7e55e32da8';
const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});
try{
 git(root,'init','--quiet');git(root,'fetch','--quiet','--depth=1','https://github.com/Nikoju1977/AutoCoder-Studio-Niko.git',engine);
 git(root,'checkout','--quiet','--detach',engine);
 const {runCodeMode}=await import(pathToFileURL(join(root,'code-mode-x.mjs')).href);
 git('.','fetch','--quiet','--depth=1','https://github.com/Nikoju1977/aylina-is-cooking.git',base);
 const paths=['js/studio-ui.js','styles/studio.css','styles/studio-components.css','styles/discovery.css','offline-version.js'],name=p=>p.split('/').at(-1);
 const originals=paths.map(p=>({name:name(p),content:git('.','show',base+':'+p)}));
 const candidate=paths.map(p=>({name:name(p),content:readFileSync(p,'utf8')}));
 const result=await runCodeMode({prompt:'Review original vector motion design, reduced motion and responsive layout',files:originals,maxAttempts:1,generate:async()=>({files:candidate})});
 assert.equal(result.status,'review_required');assert.deepEqual(result.proposal,candidate);assert.deepEqual(result.audit.findings,[]);
 console.log('CODE_MODE_REVIEW '+JSON.stringify({engine,base,status:result.status,providerCalls:0,adapter:'reviewed_candidate',findings:result.audit.findings,files:candidate.map(f=>({name:f.name,sha256:createHash('sha256').update(f.content).digest('hex')}))}));
}finally{rmSync(root,{recursive:true,force:true});}
