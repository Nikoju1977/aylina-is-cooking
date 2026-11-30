// Real Transformers.js inference in an isolated browser worker. No inference API.
const MODEL='onnx-community/SmolLM2-135M-Instruct-ONNX-MHA';
const REVISION='37bbe7146c8153dea2e8dbaa85184461ce8124a3';
let generator=null,busy=false;
self.onmessage=async({data})=>{
 const {id,prompt}=data||{};if(busy||!Number.isSafeInteger(id)||typeof prompt!=='string'||prompt.length>5000)return;
 busy=true;
 try{
  self.postMessage({id,type:'progress',stage:'loading'});
  if(!generator){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
   env.allowLocalModels=false;env.useBrowserCache=true;
   // Single thread works on ordinary GitHub Pages without cross-origin isolation.
   env.backends.onnx.wasm.numThreads=1;
   generator=await pipeline('text-generation',MODEL,{revision:REVISION,device:'wasm',dtype:'q4'});
  }
  self.postMessage({id,type:'progress',stage:'generating'});
  const chat=[{role:'user',content:prompt}];
  const out=await generator(chat,{max_new_tokens:8,do_sample:false,return_full_text:false});
  const result=out?.[0]?.generated_text;
  const text=typeof result==='string'?result:Array.isArray(result)&&result.at(-1)?.role==='assistant'?result.at(-1).content:null;
  self.postMessage({id,type:'result',text:typeof text==='string'?text.trim().slice(0,100):null});
 }catch{self.postMessage({id,type:'error'});}finally{busy=false;}
};
