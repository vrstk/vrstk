"use strict";
(()=>{const root=new URL("../",document.currentScript.src),en=document.documentElement.lang==="en",t=(ru,eng)=>en?eng:ru;const controls=document.createElement("div");controls.style.cssText="display:flex;flex-wrap:wrap;gap:8px";document.querySelector(".site-preferences").append(controls);const status=document.createElement("p");status.className="wrap muted small";status.setAttribute("role","status");document.querySelector("header").after(status);const install=document.createElement("button");install.type="button";install.id="install-vrstk";install.textContent=t("Установить","Install");controls.append(install);let prompt=null;function sync(){status.hidden=navigator.onLine;status.textContent=t("Офлайн-режим. Доступность сохранённых страниц зависит от установленной версии.","Offline mode. Cached pages depend on the installed version.");install.hidden=!prompt||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}window.addEventListener("online",sync);window.addEventListener("offline",sync);window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;sync()});window.addEventListener("appinstalled",()=>{prompt=null;sync()});install.onclick=async()=>{if(!prompt)return;const p=prompt;prompt=null;sync();try{await p.prompt();await p.userChoice}catch{}};sync();
if(!("serviceWorker" in navigator)||!window.isSecureContext)return;
// Passive update: do not ask any worker (including a rollback worker) to force activation.
const update=document.createElement("p");update.className="muted small";update.id="vrstk-update-status";update.setAttribute("role","status");update.hidden=true;controls.append(update);
navigator.serviceWorker.register(new URL("sw.js",root),{scope:root.href}).then(reg=>{
 const refresh=()=>{update.hidden=!reg.waiting;update.textContent=reg.waiting?t("Обновление готово. Сохраните изменения в WORK и закройте все вкладки и окна VRSTK, затем откройте сайт заново.","Update ready. Save changes in WORK, close all VRSTK tabs and windows, then reopen the site."):""};
 const watch=worker=>worker?.addEventListener("statechange",refresh);
 reg.addEventListener("updatefound",()=>{watch(reg.installing);refresh()});
 watch(reg.installing);watch(reg.waiting);refresh();
 window.addEventListener("pageshow",refresh);document.addEventListener("visibilitychange",refresh);
 navigator.serviceWorker.addEventListener("controllerchange",refresh);
 reg.update().then(refresh).catch(()=>{});
}).catch(e=>console.warn("VRSTK website offline setup:",e));
})();
