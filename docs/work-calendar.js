"use strict";
const DAY=86400000;
function dayNumber(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"1900-01-01"||s>"2100-12-31")throw Error("date");
 const t=Date.parse(s+"T00:00:00Z");
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error("date");
 return t/DAY;
}
function validShift(hours,breakMinutes){return Number.isFinite(hours)&&hours>=.25&&hours<=24&&Number.isInteger(hours*4)&&Number.isInteger(breakMinutes)&&breakMinutes>=0&&breakMinutes<hours*60}
function validOverride(v){return v&&typeof v==="object"&&(v.type==="rest"||(["day","night"].includes(v.type)&&validShift(v.hours,v.breakMinutes)))}
function sanitizeOverrides(raw){
 const out=Object.create(null);
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const [date,v] of Object.entries(raw)){try{dayNumber(date);if(validOverride(v))out[date]=v.type==="rest"?{type:"rest"}:{type:v.type,hours:v.hours,breakMinutes:v.breakMinutes}}catch{}}
 return out;
}
function calculateCalendar(o){
 const first=dayNumber(o.month+"-01"),anchor=dayNumber(o.anchor);
 const [y,m]=o.month.split("-").map(Number),days=new Date(Date.UTC(y,m,0)).getUTCDate();
 const {on,off,hours,breakMinutes,rate}=o;
 if(![on,off,hours,breakMinutes,rate].every(Number.isFinite)||![on,off,breakMinutes].every(Number.isInteger)||on<1||on>90||off<1||off>90||hours<.25||hours>24||!Number.isInteger(hours*4)||breakMinutes<0||breakMinutes>=hours*60||rate<0||rate>1000000||Math.abs(rate*100-Math.round(rate*100))>1e-6)throw Error("values");
 const cycle=on+off, overrides=sanitizeOverrides(o.overrides), entries=Array.from({length:days},(_,i)=>{
 const date=o.month+"-"+String(i+1).padStart(2,"0"), planned=(((first+i-anchor)%cycle)+cycle)%cycle<on, v=overrides[date];
 const type=v?v.type:planned?"day":"rest",shift=type!=="rest";
 const duration=shift?(v?v.hours:hours):0,pause=shift?(v?v.breakMinutes:breakMinutes):0;
 return {day:i+1,date,planned,shift,type,hours:duration,breakMinutes:pause,paidMinutes:duration*60-pause,edited:!!v};
 });
 const shifts=entries.filter(d=>d.shift).length,paidMinutes=entries.reduce((s,d)=>s+d.paidMinutes,0),nightShifts=entries.filter(d=>d.type==="night").length,extraShifts=entries.filter(d=>d.shift&&!d.planned).length;
 return {entries,shifts,paidMinutes,nightShifts,extraShifts,grossMinor:Math.round(paidMinutes*Math.round(rate*100)/60),offset:(new Date(first*DAY).getUTCDay()+6)%7};
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculateCalendar,dayNumber,sanitizeOverrides};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const copy={
 ru:{skip:"К содержанию",back:"← К продуктам",title:"Календарь смен.",intro:"Рассчитайте график работы, часы и базовый заработок за месяц.",settings:"Настройки",month:"Месяц",pattern:"График",custom:"Свой цикл",on:"Рабочих дней",off:"Выходных дней",anchor:"Первый рабочий день цикла",hours:"Длительность смены, ч",break:"Неоплачиваемый перерыв, мин",rate:"Оплата за час",currency:"Валюта",reset:"Сбросить настройки",privacy:"Настройки сохраняются только в браузере. Без регистрации и передачи введённых данных.",results:"Итоги месяца",shifts:"Смены",paid:"Оплачиваемые часы",gross:"Базовый заработок",shift:"Смена",rest:"Выходной",note:"Оценка до налогов: смены × (длительность − перерыв) × ставка. Без премий, ночных, праздничных и сверхурочных доплат. Вся смена относится к дате начала, включая переход через полночь. Цикл повторяется и до указанной даты. Это не расчётный лист.",error:"Проверьте значения: перерыв должен быть короче смены, даты и числа — в допустимых пределах.",light:"Светлая тема",dark:"Тёмная тема",week:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"],s:"С",r:"В"},
 en:{skip:"Skip to content",back:"← Products",title:"Shift calendar.",intro:"Calculate your monthly work schedule, hours and base earnings.",settings:"Settings",month:"Month",pattern:"Schedule",custom:"Custom cycle",on:"Work days",off:"Rest days",anchor:"First work day of cycle",hours:"Shift length, hours",break:"Unpaid break, minutes",rate:"Hourly rate",currency:"Currency",reset:"Reset settings",privacy:"Settings stay in this browser. No registration or transmission of entered data.",results:"Monthly totals",shifts:"Shifts",paid:"Paid hours",gross:"Base earnings",shift:"Work shift",rest:"Day off",note:"Gross estimate: shifts × (length − break) × rate. Excludes bonuses, night, holiday and overtime premiums and taxes. Entire shifts count on their start dates, even across midnight. The cycle repeats before the anchor date too. Not a payslip.",error:"Check the values: break must be shorter than the shift; dates and numbers must be in range.",light:"Light theme",dark:"Dark theme",week:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],s:"W",r:"R"}
 };
 Object.assign(copy.ru,{editHint:"Нажмите на дату, чтобы изменить смену.",editTitle:"Редактирование дня",dayShift:"Дневная смена",nightShift:"Ночная смена",kind:"Тип дня",save:"Сохранить",cancel:"Отмена",restore:"По графику",editError:"Проверьте длительность и перерыв.",night:"Ночные смены",extra:"Внеплановые смены",edited:"Изменено вручную",n:"Н",d:"Д",note:"Оценка до налогов: сумма оплачиваемых минут × почасовая ставка. Без премий, ночных, праздничных и сверхурочных доплат. Ночная смена — отметка типа смены, а не расчёт ночных часов. Вся смена относится к дате начала. Цикл повторяется и до указанной даты. Это не расчётный лист."});
 Object.assign(copy.en,{editHint:"Select a date to edit its shift.",editTitle:"Edit day",dayShift:"Day shift",nightShift:"Night shift",kind:"Day type",save:"Save",cancel:"Cancel",restore:"Use schedule",editError:"Check shift length and break.",night:"Night shifts",extra:"Extra shifts",edited:"Manually edited",n:"N",d:"D",note:"Gross estimate: total paid minutes × hourly rate. Excludes bonuses, night, holiday and overtime premiums and taxes. Night shift is a label, not a calculation of night hours. Entire shifts count on their start dates. The cycle repeats before the anchor date too. Not a payslip."});
 function get(k){try{return localStorage.getItem(k)}catch{return null}}
 function put(k,v){try{localStorage.setItem(k,v)}catch{}}
 let lang=get("vrstk-lang")==="en"?"en":"ru",theme=get("vrstk-theme")==="light"?"light":"dark";
 const now=new Date(),date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 const defaults={month:date.slice(0,7),anchor:date,pattern:"2/2",on:"2",off:"2",hours:"12",break:"60",rate:"0",currency:"RUB"},ids=Object.keys(defaults),key="vrstk-work-calendar-v1";
 function restore(data){for(const id of ids)$(id).value=typeof data?.[id]==="string"?data[id]:defaults[id]}
 try{restore({...defaults,...JSON.parse(get(key)||"{}")})}catch{restore(defaults)}
 const overrideKey="vrstk-work-overrides-v1";
 let overrides=Object.create(null),selected=null,lastResult=null,settingsSignature="";
 try{overrides=sanitizeOverrides(JSON.parse(get(overrideKey)||"{}"))}catch{}
 const value=id=>$(id).value;
 const number=id=>$(id).valueAsNumber;
 function make(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
 function editorFields(){const rest=value("edit-kind")==="rest";$("edit-fields").hidden=rest;$("edit-hours").disabled=$("edit-break").disabled=rest}
 function openEditor(entry){selected=entry.date;$("edit-date").textContent=entry.date;$("edit-kind").value=entry.type;$("edit-hours").value=entry.shift?entry.hours:value("hours");$("edit-break").value=entry.shift?entry.breakMinutes:value("break");$("edit-error").hidden=true;editorFields();$("editor").hidden=false;$("edit-kind").focus()}
 function closeEditor(){const previous=selected;selected=null;$("editor").hidden=true;$("edit-error").hidden=true;return previous}
 function focusDate(date){if(date)document.querySelector('[data-date="'+date+'"]')?.focus()}
 function saveOverrides(){put(overrideKey,JSON.stringify(overrides))}
 function render(){
  settingsSignature=JSON.stringify(ids.map(id=>value(id)));
  const t=copy[lang],locale=lang==="ru"?"ru-RU":"en-GB";
  document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
  document.title=lang==="ru"?"Календарь смен и калькулятор заработка — VRSTK WORK":"Shift calendar and earnings calculator — VRSTK WORK";
  document.querySelectorAll("[data-tr]").forEach(el=>{el.textContent=t[el.dataset.tr]});
  $("lang").textContent=lang==="ru"?"EN":"RU";$("lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label",t[theme==="dark"?"light":"dark"]);
  const custom=value("pattern")==="custom";$("custom-fields").hidden=!custom;$("on").disabled=$("off").disabled=!custom;
  try{
   if(!$("settings").checkValidity()||!["RUB","EUR","USD"].includes(value("currency"))||!["2/2","3/3","5/2","1/3","custom"].includes(value("pattern")))throw Error("form");
   const [on,off]=custom?[number("on"),number("off")]:value("pattern").split("/").map(Number);
   const r=calculateCalendar({month:value("month"),anchor:value("anchor"),on,off,hours:number("hours"),breakMinutes:number("break"),rate:number("rate"),overrides});
   lastResult=r;
   if(selected&&!r.entries.some(e=>e.date===selected))closeEditor();
   $("error").hidden=true;$("result-content").hidden=false;
   $("total-shifts").textContent=r.shifts;$("total-night").textContent=r.nightShifts;$("total-extra").textContent=r.extraShifts;
   $("total-hours").textContent=Math.floor(r.paidMinutes/60)+":"+String(r.paidMinutes%60).padStart(2,"0");
   $("total-pay").textContent=new Intl.NumberFormat(locale,{style:"currency",currency:value("currency")}).format(r.grossMinor/100);
   $("calendar-title").textContent=new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(value("month")+"-01T00:00:00Z"));
   $("weekdays").replaceChildren(...t.week.map(d=>make("span",d)));
   const grid=$("calendar");grid.replaceChildren();
   for(let i=0;i<r.offset;i++){const blank=make("div","");blank.setAttribute("aria-hidden","true");grid.append(blank)}
   for(const e of r.entries){const cell=make("button","");cell.type="button";cell.dataset.date=e.date;cell.className="work-day"+(e.shift?" is-shift":"")+(e.type==="night"?" is-night":"")+(e.edited?" is-edited":"");const name=e.type==="night"?t.nightShift:e.shift?t.dayShift:t.rest;cell.setAttribute("aria-label",e.date+": "+name+(e.edited?", "+t.edited:""));cell.append(make("strong",e.day),make("small",(e.type==="night"?t.n:e.shift?t.d:t.r)+(e.edited?" *":"")));cell.addEventListener("click",()=>openEditor(e));grid.append(cell)}
   put(key,JSON.stringify(Object.fromEntries(ids.map(id=>[id,value(id)]))));
  }catch{ lastResult=null;closeEditor();$("error").textContent=t.error;$("error").hidden=false;$("result-content").hidden=true }
 }
 $("settings").addEventListener("submit",e=>e.preventDefault());const settingsChanged=()=>{const signature=JSON.stringify(ids.map(id=>value(id)));if(signature===settingsSignature)return;closeEditor();render()};$("settings").addEventListener("input",settingsChanged);$("settings").addEventListener("change",settingsChanged);
 $("edit-kind").addEventListener("change",editorFields);
 $("editor").addEventListener("submit",e=>{e.preventDefault();if(!selected||!lastResult)return;const type=value("edit-kind"),v=type==="rest"?{type}:{type,hours:number("edit-hours"),breakMinutes:number("edit-break")};if(!validOverride(v)){$("edit-error").textContent=copy[lang].editError;$("edit-error").hidden=false;return}overrides[selected]=v;saveOverrides();const date=closeEditor();render();focusDate(date)});
 $("edit-cancel").addEventListener("click",()=>focusDate(closeEditor()));
 $("edit-restore").addEventListener("click",()=>{if(!selected)return;delete overrides[selected];saveOverrides();const date=closeEditor();render();focusDate(date)});
 $("lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";put("vrstk-lang",lang);render()});
 $("theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";put("vrstk-theme",theme);render()});
 $("reset").addEventListener("click",()=>{closeEditor();restore(defaults);render()});
 render();
}
