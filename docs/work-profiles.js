"use strict";
(function(root){
 const registryKey="vrstk-work-profiles-v1",colors=["yellow","blue","green","violet","orange","pink"],keys=["vrstk-work-calendar-v1","vrstk-work-overrides-v1","vrstk-work-events-v1","vrstk-work-templates-v1","vrstk-work-month-pay-v1","vrstk-work-finance-v1"],max=20;
 const idOK=id=>typeof id==="string"&&(id==="main"||/^p-[a-f0-9]{32}$/.test(id));
 const str=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
 function cleanProfile(v,id){return {id,name:str(v?.name,60),fullName:str(v?.fullName,120),employer:str(v?.employer,120),job:str(v?.job,120),object:str(v?.object,120),color:colors.includes(v?.color)?v.color:"yellow"}}
 function sanitize(raw){const profiles=[cleanProfile(null,"main")],seen=new Set(["main"]);for(const v of Array.isArray(raw?.profiles)?raw.profiles:[]){if(!v||!idOK(v.id))continue;if(v.id==="main"){profiles[0]=cleanProfile(v,"main");continue}if(seen.has(v.id)||profiles.length>=max)continue;const p=cleanProfile(v,v.id);if(!p.name)continue;profiles.push(p);seen.add(p.id)}return {active:seen.has(raw?.active)?raw.active:"main",profiles}}
 function storageKey(key,id){if(!keys.includes(key))return key;if(!idOK(id))throw Error("profile");return id==="main"?key:key+"::"+id}
 function createProfile(reg,id,values){if(!idOK(id)||id==="main"||reg.profiles.some(p=>p.id===id)||reg.profiles.length>=max)throw Error("profile");const p=cleanProfile(values,id);if(!p.name)throw Error("name");return {active:id,profiles:[...reg.profiles,p]}}
 function updateProfile(reg,id,values){if(!reg.profiles.some(p=>p.id===id))throw Error("profile");const p=cleanProfile(values,id);if(id!=="main"&&!p.name)throw Error("name");return {...reg,profiles:reg.profiles.map(x=>x.id===id?p:x)}}
 const api={registryKey,keys,colors,sanitize,storageKey,createProfile,updateProfile};if(typeof module!=="undefined"&&module.exports)module.exports=api;if(typeof document==="undefined")return;
 const $=id=>document.getElementById(id);
 function read(){return sanitize(JSON.parse(localStorage.getItem(registryKey)||"{}"))}
 let registry;try{registry=read()}catch{registry=sanitize(null)}
 // Capture the active profile once per document: a second tab cannot silently redirect writes.
 const activeId=registry.active;
 let profile=registry.profiles.find(p=>p.id===activeId),lang="ru",creating=false;
 const copy={ru:{title:"Рабочий профиль",choose:"Активный профиль",main:"Основная работа",new:"Добавить профиль",edit:"Редактировать профиль",name:"Название",fullName:"Ф.И.О.",employer:"Работодатель",job:"Должность",object:"Рабочий объект",color:"Цвет",yellow:"Жёлтый",blue:"Синий",green:"Зелёный",violet:"Фиолетовый",orange:"Оранжевый",pink:"Розовый",save:"Сохранить",cancel:"Отмена",hint:"Каждый профиль имеет отдельный график, тарифы, события, шаблоны и финансовый журнал. Данные остаются в браузере.",error:"Не удалось сохранить профиль. Проверьте название, доступность хранилища и лимит 20 профилей.",switchConfirm:"Переключить профиль? Несохранённые изменения формы будут потеряны."},en:{title:"Work profile",choose:"Active profile",main:"Main job",new:"Add profile",edit:"Edit profile",name:"Name",fullName:"Full name",employer:"Employer",job:"Job title",object:"Work site",color:"Color",yellow:"Yellow",blue:"Blue",green:"Green",violet:"Violet",orange:"Orange",pink:"Pink",save:"Save",cancel:"Cancel",hint:"Each profile has its own schedule, rates, events, templates and financial journal. Data stays in this browser.",error:"Could not save profile. Check the name, storage availability and 20-profile limit.",switchConfirm:"Switch profile? Unsaved form edits will be lost."}};
 const label=p=>p.name||copy[lang].main;
 function current(){return {...profile,name:label(profile)}}
 function render(language){lang=language==="en"?"en":"ru";const t=copy[lang];document.querySelectorAll("[data-profile]").forEach(el=>{el.textContent=t[el.dataset.profile]});try{registry=read();profile=registry.profiles.find(p=>p.id===activeId)||profile}catch{}
 const select=$("profile-select");select.replaceChildren();for(const p of registry.profiles){const option=document.createElement("option");option.value=p.id;option.textContent=label(p);select.append(option)}select.value=activeId;$("profile-active").textContent=label(profile);$("profile-active").dataset.color=profile.color;$("profile-new").disabled=registry.profiles.length>=max}
 function open(create){creating=create;const v=create?cleanProfile(null,"main"):profile;for(const k of ["name","fullName","employer","job","object","color"])$("profile-"+k).value=v[k];$("profile-name").required=create||activeId!=="main";$("profile-form").hidden=false;$("profile-error").hidden=true;$("profile-name").focus()}
 function close(){$("profile-form").hidden=true;$("profile-error").hidden=true}
 function fail(){$("profile-error").textContent=copy[lang].error;$("profile-error").hidden=false}
 function saveRegistry(next){localStorage.setItem(registryKey,JSON.stringify(next));registry=next}
 $("profile-new").addEventListener("click",()=>open(true));$("profile-edit").addEventListener("click",()=>open(false));$("profile-cancel").addEventListener("click",close);
 $("profile-select").addEventListener("change",()=>{const id=$("profile-select").value;if(id===activeId)return;if(!confirm(copy[lang].switchConfirm)){$("profile-select").value=activeId;return}try{const reg=read();if(!reg.profiles.some(p=>p.id===id))throw Error("profile");saveRegistry({...reg,active:id});location.reload()}catch{$("profile-select").value=activeId;fail()}});
 $("profile-form").addEventListener("submit",e=>{e.preventDefault();try{const values=Object.fromEntries(["name","fullName","employer","job","object","color"].map(k=>[k,$("profile-"+k).value])),reg=read();if(creating){const id="p-"+crypto.randomUUID().replace(/-/g,"");saveRegistry(createProfile(reg,id,values));location.reload()}else{saveRegistry(updateProfile(reg,activeId,values));profile=registry.profiles.find(p=>p.id===activeId);close();render(lang);document.dispatchEvent(new Event("work-profile-changed"))}}catch{fail()}});
 root.WorkProfiles={...api,key:k=>storageKey(k,activeId),current,render};
})(typeof globalThis!=="undefined"?globalThis:this);
