"use strict";
// Optimistic stale-tab guard. Not a cross-document transaction or mutex.
(function(root){
 const journalKey="vrstk-work-journal-v1";
 // Record multi-key write intent before modifying data. Never replay a journal automatically.
 function journaledBatch(storage,changes,writer){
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
 function createGuard(storage,keys,onBlocked=()=>{},initial=new Map()){
  const expected=new Map();let reason="";
  function block(code){if(!reason){reason=code;onBlocked(code)}}
  try{if(storage.getItem(journalKey)!==null)block("journal");for(const key of keys){const raw=initial.has(key)?initial.get(key):storage.getItem(key);if(raw!==null){const value=JSON.parse(raw),array=key.split("::")[0]==="vrstk-work-templates-v1";if(array?!Array.isArray(value):!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid storage")}expected.set(key,raw)}}catch{block("read")}
  function check(){if(!reason){try{if(storage.getItem(journalKey)!==null)block("journal");for(const [key,raw] of expected)if(storage.getItem(key)!==raw){block("conflict");break}}catch{block("read")}}if(reason)throw Error("storage "+reason)}
  function write(changes,writer){check();try{writer()}catch(error){try{check()}catch{}throw error}for(const [key,value] of changes)if(expected.has(key))expected.set(key,value);check()}
  function external(event){if(event.key===journalKey)return;if(event.key===null||expected.has(event.key)&&event.newValue!==expected.get(event.key))block("conflict")}
  return {check,write,external,reason:()=>reason};
 }
 // Emergency export preserves original strings, including malformed JSON and unregistered profile keys.
 function recoverySnapshot(storage,now=new Date()){
  const allowed=/^vrstk-work-(?:profiles|calendar|overrides|events|templates|month-pay|finance|journal)-v1(?:::p-[a-f0-9]{32})?$/;
  function collect(){const keys=[];for(let i=0;i<storage.length;i++){const key=storage.key(i);if(typeof key==="string"&&allowed.test(key))keys.push(key)}return [...new Set(keys)].sort().map(key=>[key,storage.getItem(key)])}
  const entries=collect(),again=collect();if(JSON.stringify(entries)!==JSON.stringify(again)||entries.some(([,v])=>v===null))throw Error("storage changed");
  return {format:"VRSTK-WORK-RECOVERY",version:1,createdAt:now.toISOString(),entries:Object.fromEntries(entries)};
 }
 const api={createGuard,recoverySnapshot,journaledBatch,journalKey};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.WorkStorageGuard=api;
})(typeof globalThis!=="undefined"?globalThis:this);
