"use strict";
// Acquire the writer lease before loading the synchronous application modules.
(async()=>{
 const status=document.getElementById("work-startup");
 let session;
 try{
  let locks;try{locks=navigator.locks}catch{}
  session=await WorkStorageGuard.acquireSession(locks);
  window.WorkStorageSession=session;
  window.addEventListener("pagehide",()=>session.release(),{once:true});
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
  for(const file of ["work-profiles.js","work-finance.js","work-reports.js","work-backup.js","work-calendar.js"]){
   await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src=file;script.async=false;script.onload=resolve;script.onerror=()=>reject(Error(file));document.head.append(script)});
  }
  if(!window.WorkProfiles||!window.WorkFinance||!window.WorkReports||!window.WorkBackup||!document.querySelector("#calendar button")&&!document.querySelector("#error:not([hidden])"))throw Error("initialization");
  document.querySelector(".work-app-header").inert=false;document.getElementById("main").inert=false;status.hidden=true;document.documentElement.dataset.workReady="true";
 }catch(error){session?.release();status.textContent="Не удалось запустить VRSTK WORK. Обновите страницу. / Could not start VRSTK WORK. Reload the page.";console.error(error)}
})();
