"use strict";
const CACHE="vrstk-shell-ecosystem-rc.2";
const root=self.registration.scope;
const paths=["./","index.html","site.css","site.js","pwa.js","manifest.webmanifest","assets/logo-dark.svg","assets/logo-light.svg","assets/symbol-dark.svg","assets/symbol-light.svg","assets/pwa/icon-192.png","assets/pwa/icon-512.png","assets/pwa/maskable-512.png","assets/fonts/fonts.css","assets/fonts/FiraSans-Regular.woff2","assets/fonts/FiraSans-Medium.woff2","assets/fonts/FiraSans-SemiBold.woff2","assets/fonts/FiraSans-Bold.woff2","assets/fonts/FiraSans-ExtraBold.woff2","assets/fonts/FiraCode-Variable.ttf"];
const pages=["./","index.html","work-calendar.html"];
paths.push("work-calendar.html","work-start.js","work-storage-guard.js","work-calendar.js","work-profiles.js","work-backup.js","work-finance.js","work-reports.js","work-calendar.css","assets/social/vrstk-share.png");
const urls=new Set(paths.map(p=>new URL(p,root).href));
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...urls].map(url=>new Request(url,{cache:"reload"}))))));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("vrstk-shell-")&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||!u.href.startsWith(root)||u.origin!==self.location.origin)return;
 const key=new URL(u.pathname,u.origin).href;
 if(req.mode==="navigate"){
  if(!pages.map(p=>new URL(p,root).href).includes(key))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const stored=await cache.match(key);if(stored)return stored;try{return await fetch(req)}catch{return new Response("VRSTK: offline",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}})());return;
 }
 if(!urls.has(key))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(key)||fetch(req)})());
});

self.addEventListener("message",event=>{if(event.data?.type==="ACTIVATE_UPDATE")self.skipWaiting()});
