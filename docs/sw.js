"use strict";
const CACHE="vrstk-shell-website-dev.7";
const root=self.registration.scope;
const paths=["./","index.html","site.css","site.js","pwa.js","manifest.webmanifest","assets/logo-dark.svg","assets/logo-light.svg","assets/symbol-dark.svg","assets/symbol-light.svg","assets/pwa/icon-192.png","assets/pwa/icon-512.png","assets/pwa/maskable-512.png","assets/fonts/fonts.css","assets/fonts/FiraSans-Regular.woff2","assets/fonts/FiraSans-Medium.woff2","assets/fonts/FiraSans-SemiBold.woff2","assets/fonts/FiraSans-Bold.woff2","assets/fonts/FiraSans-ExtraBold.woff2","assets/fonts/FiraCode-Variable.ttf"];
const pages=["./","index.html","work-calendar.html"];
paths.push("work-calendar.html","work-start.js","work-storage-guard.js","work-calendar.js","work-profiles.js","work-backup.js","work-finance.js","work-reports.js","work-calendar.css","assets/social/vrstk-share.png");
const studioPages=["index.html","products/index.html","products/work/index.html","about/index.html","support/index.html","privacy/index.html","404.html","en/index.html","en/products/index.html","en/products/work/index.html","en/about/index.html","en/support/index.html","en/privacy/index.html","en/404.html"];
paths.push(...studioPages.filter(p=>p!=="index.html"),"studio-assets/studio.css","studio-assets/studio.js","studio-assets/studio-pwa.js");
pages.push(...studioPages.filter(p=>p!=="index.html"));
const urls=new Set(paths.map(p=>new URL(p,root).href));
const navigation=new Map(pages.map(p=>[new URL(p,root).href,new URL(p,root).href]));
for(const page of studioPages.filter(p=>p.endsWith("/index.html")))navigation.set(new URL(page.slice(0,-10),root).href,new URL(page,root).href);
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...urls].map(url=>new Request(url,{cache:"reload"}))))));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("vrstk-shell-")&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||!u.href.startsWith(root)||u.origin!==self.location.origin)return;
 const key=new URL(u.pathname,u.origin).href;
 if(req.mode==="navigate"){
  if(!navigation.has(key))return;
  const cachedKey=navigation.get(key);
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const stored=await cache.match(cachedKey);if(stored)return stored;try{return await fetch(req)}catch{return new Response("VRSTK: offline",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}})());return;
 }
 if(!urls.has(key))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(key)||fetch(req)})());
});

// Never force activation over an existing WORK editor. Even legacy clients may send this message.
// The browser activates the waiting worker when all clients of the previous worker are gone.
self.addEventListener("message",event=>{
 if(event.data?.type==="ACTIVATE_UPDATE"){
  event.ports[0]?.postMessage({type:"UPDATE_DEFERRED",reason:"close-all-previous-clients"});
 }
});
