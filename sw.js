/* Chat Vibe Check service worker: receives shared audio (Share Target) and keeps the app shell offline. */
var SHELL='cvc-shell-v6-1',SHARE='cvc-share';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(SHELL).then(function(c){return c.addAll(FILES);}).catch(function(){}));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method==='POST'&&/\/share-target$/.test(u.pathname)){
    e.respondWith((async function(){
      var f=null;
      try{var fd=await r.formData();f=fd.get('audio');if(!(f&&f.size!==undefined)){fd.forEach(function(v){if(!f&&v&&v.size!==undefined&&typeof v!=='string')f=v;});}}catch(x){}
      var key=new URL('./shared-audio',self.registration.scope).href;
      var c=await caches.open(SHARE);await c.delete(key);
      if(f){await c.put(key,new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream','X-Name':encodeURIComponent(f.name||'voice.opus')}}));}
      return Response.redirect(new URL('./?shared='+(f?1:0),self.registration.scope).href,303);
    })());
    return;
  }
  if(r.method==='GET'&&u.origin===location.origin){
    e.respondWith(fetch(r).then(function(res){return res;}).catch(function(){return caches.match(r,{ignoreSearch:true});}));
  }
});
