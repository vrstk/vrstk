"use strict";
(()=>{
const standalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let promptEvent=null;
const button=document.createElement("button");button.type="button";button.id="install-vrstk";button.hidden=true;
const status=document.createElement("p");status.className="pwa-offline small";status.setAttribute("role","status");status.hidden=true;
const header=document.querySelector("header");header.after(status);
const controls=document.querySelector(".controls");controls.prepend(button);
function sync(){const en=document.documentElement.lang==="en";button.textContent=en?"Install":"Установить";button.hidden=!promptEvent||standalone();status.textContent=en?"Offline mode — release information and APK downloads require internet.":"Офлайн-режим — для проверки релизов и скачивания APK нужен интернет.";status.hidden=navigator.onLine;document.querySelector('meta[name="theme-color"]').content=document.documentElement.dataset.theme==="light"?"#FAFAFA":"#09090B"}
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang","data-theme"]});
window.addEventListener("online",sync);window.addEventListener("offline",sync);
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event;sync()});
window.addEventListener("appinstalled",()=>{promptEvent=null;sync()});
button.addEventListener("click",async()=>{if(!promptEvent)return;const event=promptEvent;promptEvent=null;sync();try{await event.prompt();await event.userChoice}catch{}});
sync();
if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(error=>console.warn("VRSTK offline setup:",error));
})();
