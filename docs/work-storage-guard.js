"use strict";
// Optimistic stale-tab guard. Not a cross-document transaction or mutex.
(function(root){
 function createGuard(storage,keys,onBlocked=()=>{},initial=new Map()){
  const expected=new Map();let reason="";
  function block(code){if(!reason){reason=code;onBlocked(code)}}
  try{for(const key of keys){const raw=initial.has(key)?initial.get(key):storage.getItem(key);if(raw!==null){const value=JSON.parse(raw),array=key.split("::")[0]==="vrstk-work-templates-v1";if(array?!Array.isArray(value):!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid storage")}expected.set(key,raw)}}catch{block("read")}
  function check(){if(!reason){try{for(const [key,raw] of expected)if(storage.getItem(key)!==raw){block("conflict");break}}catch{block("read")}}if(reason)throw Error("storage "+reason)}
  function write(changes,writer){check();try{writer()}catch(error){try{check()}catch{}throw error}for(const [key,value] of changes)if(expected.has(key))expected.set(key,value);check()}
  function external(event){if(event.key===null||expected.has(event.key)&&event.newValue!==expected.get(event.key))block("conflict")}
  return {check,write,external,reason:()=>reason};
 }
 const api={createGuard};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.WorkStorageGuard=api;
})(typeof globalThis!=="undefined"?globalThis:this);
