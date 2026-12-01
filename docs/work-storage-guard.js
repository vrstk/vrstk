"use strict";
// Optimistic stale-tab guard. Not a cross-document transaction or mutex.
(function(root){
 const journalKey="vrstk-work-journal-v1";
 // Record multi-key write intent before modifying data. Never replay a journal automatically.
 function journaledBatch(storage,changes,writer){
  if(storage.getItem(journalKey)!==null)throw Error("pending journal");
  const entries=changes.map(([key,after])=>({key,before:storage.getItem(key),after})).filter(x=>x.before!==x.after);
  if(entries.length<2)return writer();
  if(storage.getItem(journalKey)!==null)throw Error("pending journal");
  const raw=JSON.stringify({version:1,entries});
  storage.setItem(journalKey,raw);
  try{writer()}catch(error){
   if(storage.getItem(journalKey)===raw&&entries.every(x=>storage.getItem(x.key)===x.before))storage.removeItem(journalKey);
   throw error;
  }
  if(storage.getItem(journalKey)!==raw||!entries.every(x=>storage.getItem(x.key)===x.after))throw Error("pending journal");
  storage.removeItem(journalKey);
 }
 // Diagnostics are read-only: a pending journal may belong to another live tab.
 function inspectJournal(storage){
  try{
   const raw=storage.getItem(journalKey);if(raw===null)return {state:"none",count:0};
   const journal=JSON.parse(raw),allowed=/^vrstk-work-(?:calendar|overrides|events|templates|month-pay|finance)-v1(?:::p-[a-f0-9]{32})?$/,seen=new Set();
   if(journal?.version!==1||!Array.isArray(journal.entries)||journal.entries.length<2||journal.entries.length>121)return {state:"invalid",count:0};
   const valid=(key,value)=>{if(value===null)return true;if(typeof value!=="string")return false;try{const v=JSON.parse(value);return key.split("::")[0]==="vrstk-work-templates-v1"?Array.isArray(v):!!v&&typeof v==="object"&&!Array.isArray(v)}catch{return false}};
   for(const e of journal.entries){if(!e||typeof e.key!=="string"||!(allowed.test(e.key)||e.key==="vrstk-work-profiles-v1")||seen.has(e.key)||!valid(e.key,e.before)||!valid(e.key,e.after)||e.before===e.after)return {state:"invalid",count:0};seen.add(e.key)}
   const read=()=>journal.entries.map(e=>storage.getItem(e.key)),values=read(),again=read(),count=values.length;
   if(storage.getItem(journalKey)!==raw||values.some((v,i)=>v!==again[i]))return {state:"unstable",count};
   let before=0,after=0;for(let i=0;i<count;i++){const e=journal.entries[i];if(values[i]===e.before)before++;else if(values[i]===e.after)after++;else return {state:"diverged",count}}
   return {state:before===count?"before":after===count?"after":"mixed",count,before,after};
  }catch{return {state:"invalid",count:0}}
 }
 // Only acknowledge a journal when every record is already on the same side.
 // Mixed recovery is deliberately deferred until domain-level validation is available.
 function acknowledgeJournal(storage,session,expectedRaw){
  if(!session||session.reason()!=="")throw Error("exclusive session required");
  if(typeof expectedRaw!=="string"||storage.getItem(journalKey)!==expectedRaw)throw Error("journal changed");
  const result=inspectJournal(storage);
  if(!["before","after"].includes(result.state))throw Error("unsafe recovery");
  if(storage.getItem(journalKey)!==expectedRaw||session.reason()!=="")throw Error("journal changed");
  storage.removeItem(journalKey);
  if(storage.getItem(journalKey)!==null)throw Error("journal removal failed");
  return result.state;
 }
 // A rollback is limited to a validated, single-profile calendar transaction.
 function rollbackPreview(storage,validate){
  const raw=storage.getItem(journalKey);if(inspectJournal(storage).state!=="mixed")throw Error("unsafe rollback");
  const entries=JSON.parse(raw).entries,parts=entries.map(e=>e.key.split("::")),suffix=parts[0][1]||"",base=parts.map(p=>p[0]).sort().join(",");
  if(parts.some(p=>(p[1]||"")!==suffix)||!["vrstk-work-events-v1,vrstk-work-overrides-v1","vrstk-work-calendar-v1,vrstk-work-month-pay-v1"].includes(base))throw Error("unsupported transaction");
  const keys=["calendar","overrides","events","templates","month-pay","finance"].map(k=>"vrstk-work-"+k+"-v1");
  const snapshot=keys.map(k=>[k,storage.getItem(k+(suffix?"::"+suffix:""))]);
  const data=side=>Object.fromEntries(snapshot.map(([k,v])=>{const e=entries.find(x=>x.key===k+(suffix?"::"+suffix:"")),value=e?e[side]:v;return [k,value===null?null:JSON.parse(value)]}));
  validate(data("before"));validate(data("after"));
  if(storage.getItem(journalKey)!==raw||inspectJournal(storage).state!=="mixed"||snapshot.some(([k,v])=>storage.getItem(k+(suffix?"::"+suffix:""))!==v))throw Error("changed");
  return {raw,snapshot,suffix,keys:parts.map(p=>p[0]),changes:entries.filter(e=>storage.getItem(e.key)!==e.before).length};
 }
 function rollbackJournal(storage,session,preview,validate){
  if(!session||session.reason()!=="")throw Error("exclusive session required");
  const fresh=rollbackPreview(storage,validate);
  if(JSON.stringify(fresh)!==JSON.stringify(preview))throw Error("changed");
  const entries=JSON.parse(fresh.raw).entries;
  for(const e of entries){
   if(session.reason()!==""||storage.getItem(journalKey)!==fresh.raw)throw Error("changed");
   const value=storage.getItem(e.key);if(value===e.before)continue;if(value!==e.after)throw Error("diverged");
   if(e.before===null)storage.removeItem(e.key);else storage.setItem(e.key,e.before);
  }
  if(inspectJournal(storage).state!=="before"||session.reason()!==""||storage.getItem(journalKey)!==fresh.raw)throw Error("incomplete rollback");
  return acknowledgeJournal(storage,session,fresh.raw);
 }
 function createGuard(storage,keys,onBlocked=()=>{},initial=new Map(),access=()=>""){
  const expected=new Map();let reason="";
  function block(code){if(!reason){reason=code;onBlocked(code)}}
  try{if(storage.getItem(journalKey)!==null)block("journal");for(const key of keys){const raw=initial.has(key)?initial.get(key):storage.getItem(key);if(raw!==null){const value=JSON.parse(raw),array=key.split("::")[0]==="vrstk-work-templates-v1";if(array?!Array.isArray(value):!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid storage")}expected.set(key,raw)}if(access())block(access())}catch{block("read")}
  function check(){if(!reason){try{if(access())block(access());if(storage.getItem(journalKey)!==null)block("journal");for(const [key,raw] of expected)if(storage.getItem(key)!==raw){block("conflict");break}}catch{block("read")}}if(reason)throw Error("storage "+reason)}
  function write(changes,writer){check();try{writer()}catch(error){try{check()}catch{}throw error}for(const [key,value] of changes)if(expected.has(key))expected.set(key,value);check()}
  function external(event){if(event.key===journalKey)return;if(event.key===null||expected.has(event.key)&&event.newValue!==expected.get(event.key))block("conflict")}
  return {check,write,external,reason:()=>reason||access()};
 }
 // Emergency export preserves original strings, including malformed JSON and unregistered profile keys.
 function recoverySnapshot(storage,now=new Date()){
  const allowed=/^vrstk-work-(?:profiles|calendar|overrides|events|templates|month-pay|finance|journal)-v1(?:::p-[a-f0-9]{32})?$/;
  function collect(){const keys=[];for(let i=0;i<storage.length;i++){const key=storage.key(i);if(typeof key==="string"&&allowed.test(key))keys.push(key)}return [...new Set(keys)].sort().map(key=>[key,storage.getItem(key)])}
  const entries=collect(),again=collect();if(JSON.stringify(entries)!==JSON.stringify(again)||entries.some(([,v])=>v===null))throw Error("storage changed");
  return {format:"VRSTK-WORK-RECOVERY",version:1,createdAt:now.toISOString(),entries:Object.fromEntries(entries)};
 }
 // Exclusive origin-wide coordination primitive. Only cooperating callers participate.
 const lockName="vrstk-work-storage-v1";
 async function withWriteLock(locks,action){
  if(!locks||typeof locks.request!=="function")throw Error("storage lock unsupported");
  if(typeof action!=="function")throw TypeError("action");
  return locks.request(lockName,{mode:"exclusive",ifAvailable:true},async lock=>{
   if(!lock)throw Error("storage lock busy");
   return await action();
  });
 }
 // Hold a single writer lease for the document lifetime, including synchronous legacy save paths.
 function acquireSession(locks){
  return new Promise(resolve=>{
   let reason="lockPending",releaseHold=null,settled=false;
   const session={reason:()=>reason,release(){if(!reason)reason="lockLost";if(releaseHold){const release=releaseHold;releaseHold=null;release()}}};
   const finish=()=>{if(!settled){settled=true;resolve(session)}};
   if(!locks||typeof locks.request!=="function"){reason="lockUnsupported";finish();return}
   try{Promise.resolve(locks.request(lockName,{mode:"exclusive",ifAvailable:true},lock=>{
    if(!lock){reason="lockBusy";finish();return}
    return new Promise(release=>{releaseHold=release;reason="";finish()});
   })).then(()=>{if(!reason)reason="lockLost";finish()},()=>{reason=settled?"lockLost":"lockUnsupported";finish()})}
   catch{reason="lockUnsupported";finish()}
  });
 }
 const api={createGuard,recoverySnapshot,journaledBatch,journalKey,inspectJournal,withWriteLock,lockName,acquireSession,acknowledgeJournal,rollbackPreview,rollbackJournal};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.WorkStorageGuard=api;
})(typeof globalThis!=="undefined"?globalThis:this);
