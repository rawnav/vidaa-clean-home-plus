// Version the shell as one unit. Never cache a shortcut destination or a query string.
const prefix = "cleanhome-shell-" + self.registration.scope + "-";
const version = prefix + "1";
const urls = ["./", "index.html", "home.css", "home.js", "home.svg", "app.webmanifest", "icon-192.png", "icon-512.png"]
  .map(s=>new URL(s,self.registration.scope).href);
const photo = new URL("summit.webp",self.registration.scope).href;
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(version).then(cache=>cache.addAll(urls)));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix) && k!==version)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const request=e.request;
  if(request.method!=="GET" || (!urls.includes(request.url) && request.url!==photo))return;
  e.respondWith((async()=>{
    const cache=await caches.open(version);
    const match=await cache.match(request);
    if(match)return match;
    const response=await fetch(request);
    if(response.ok && !response.redirected){
      try{await cache.put(request,response.clone());}catch(_){}
    }
    return response;
  })());
});
