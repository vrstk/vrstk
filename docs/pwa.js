"use strict";
(()=>{
const standalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let promptEvent=null;
const button=document.createElement("button");button.type="button";button.id="install-vrstk";button.hidden=true;
const status=document.createElement("p");status.className="pwa-offline small";status.setAttribute("role","status");status.hidden=true;
const header=document.querySelector("header");header.after(status);
const controls=document.querySelector(".controls");controls.prepend(button);
function sync(){const en=document.documentElement.lang==="en";button.textContent=en?"Install":"Установить";button.hidden=!promptEvent||standalone();status.textContent=en?"Offline mode — cached VRSTK WORK is available. Internet is required for updates.":"Офлайн-режим — сохранённая версия VRSTK WORK доступна. Для обновлений нужен интернет.";status.hidden=navigator.onLine;const update=document.getElementById("vrstk-update");if(update)update.textContent=en?"Update":"Обновить сайт";document.querySelector('meta[name="theme-color"]').content=document.documentElement.dataset.theme==="light"?"#FAFAFA":"#09090B"}
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang","data-theme"]});
window.addEventListener("online",sync);window.addEventListener("offline",sync);
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event;sync()});
window.addEventListener("appinstalled",()=>{promptEvent=null;sync()});
button.addEventListener("click",async()=>{if(!promptEvent)return;const event=promptEvent;promptEvent=null;sync();try{await event.prompt();await event.userChoice}catch{}});
sync();
if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("./sw.js",{scope:"./"}).then(reg=>{const offer=()=>{if(!reg.waiting||document.getElementById("vrstk-update"))return;const b=document.createElement("button");b.id="vrstk-update";b.type="button";b.textContent=document.documentElement.lang==="en"?"Update":"Обновить сайт";b.addEventListener("click",()=>{b.disabled=true;reg.waiting?.postMessage({type:"ACTIVATE_UPDATE"})});controls.append(b)};offer();reg.addEventListener("updatefound",()=>{const worker=reg.installing;worker?.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)offer()})});reg.update().catch(()=>{});let reloading=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading)return;reloading=true;location.reload()})}).catch(error=>console.warn("VRSTK offline setup:",error));
})();
