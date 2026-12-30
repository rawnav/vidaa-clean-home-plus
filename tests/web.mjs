// Check the installable shell with fake browser caches. No network or TV required.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const base = new URL('../web/',import.meta.url);
const read = p => fs.readFileSync(new URL(p,base),'utf8');
const scope = 'https://example.invalid/vidaa-clean-home-plus/';
const events = {}, entries = new Set();
const self = {registration:{scope}, clients:{claim(){}},addEventListener:(k,fn)=>events[k]=fn};
const shell = {addAll(urls){
  for (const url of urls) {
    assert.ok(url.startsWith(scope));
    assert.ok(fs.statSync(new URL(url.slice(scope.length)||'index.html',base)).size>0);
    entries.add(url);
  }
},match:r=>entries.has(r.url)?'cached':null};
const caches = {open:async()=>shell,keys:async()=>['unrelated'],delete:()=>assert.fail('Unrelated cache')};
new vm.Script(read('home.js'));
vm.runInNewContext(read('offline.js'),{URL,self,caches});
let done;
for(const type of ['install','activate']){
  events[type]({waitUntil:p=>{done=p;}});
  await done;
}
const manifest=JSON.parse(read('app.webmanifest'));
assert.equal(new URL(manifest.start_url,scope).href,scope);
for(const asset of [...manifest.icons.map(i=>i.src),'home.css','home.js','app.webmanifest']) {
  assert.ok(entries.has(scope+asset));
}
for (const url of [scope,scope+'home.js',scope+'index.html']) {
  events.fetch({request:{url,method:'GET'},respondWith:p=>{done=p;}});
  assert.equal(await done,'cached');
}
for (const url of ['https://example.invalid/other/',scope+'?private', 'https://service.invalid/']) {
  events.fetch({request:{url,method:'GET'},respondWith:()=>assert.fail('Unexpected request intercepted')});
}
console.log('Browser assets, manifest and offline scope passed.');
