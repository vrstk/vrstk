"use strict";
// A first-install legacy controllerchange may reload the initial landing document.
// Only the explicit bootstrap call may tolerate this navigation race.
async function poll(fn,label,timeout=30000,{allowInitialNavigation=false,interval=100}={}){
 const deadline=Date.now()+timeout;let last;
 while(Date.now()<deadline){
  try{last=await fn();if(last===true)return;}
  catch(e){
   if(!allowInitialNavigation||!String(e?.message).includes("Execution context was destroyed, most likely because of a navigation"))throw e;
   last={transient:"initial navigation"};
  }
  await new Promise(resolve=>setTimeout(resolve,interval));
 }
 throw Error(label+" timed out: "+JSON.stringify(last));
}
module.exports={poll};
