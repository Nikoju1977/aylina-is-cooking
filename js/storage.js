/* Studio Niko · helpers vague C */
window.safeStorage = window.safeStorage || (function(){var mem=new Map(),overrides=new Set(),ls=null;try{ls=window.localStorage;var t='__niko__';ls.setItem(t,'1');ls.removeItem(t);}catch(e){ls=null;}
return{getItem:function(k){if(overrides.has(k))return mem.get(k)??null;try{if(ls){var v=ls.getItem(k);if(v===null)mem.delete(k);else mem.set(k,v);return v;}}catch(e){}return mem.get(k)??null;},
setItem:function(k,v){v=String(v);mem.set(k,v);try{if(ls){ls.setItem(k,v);overrides.delete(k);return true;}}catch(e){}overrides.add(k);return false;},
removeItem:function(k){mem.delete(k);try{if(ls){ls.removeItem(k);overrides.delete(k);return true;}}catch(e){}overrides.add(k);return false;},
clear:function(){try{if(ls)ls.clear();}catch(e){}mem.clear();overrides.clear();},
key:function(i){try{if(ls)return ls.key(i);}catch(e){}var a=Array.from(mem.keys());return i<a.length?a[i]:null;},
get length(){try{if(ls)return ls.length;}catch(e){}return mem.size;}};})();
window.nikoFetch = window.nikoFetch || function(url,opts){function xhr(){opts=opts||{};return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open((opts.method||'GET'),url,true);if(opts.headers){Object.keys(opts.headers).forEach(function(h){try{x.setRequestHeader(h,opts.headers[h]);}catch(e){}});}x.onload=function(){res({ok:x.status>=200&&x.status<300,status:x.status,statusText:x.statusText,url:url,text:function(){return Promise.resolve(x.responseText);},json:function(){return Promise.resolve(JSON.parse(x.responseText));},headers:{get:function(n){return x.getResponseHeader(n);}}});};x.onerror=function(){rej(new TypeError('Network request failed'));};x.send(opts.body||null);});}
if(window.fetch){return window.fetch(url,opts).catch(function(){return xhr();});}return xhr();};
