"use strict";
const DAY=86400000;
function dayNumber(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"1900-01-01"||s>"2100-12-31")throw Error("date");
 const t=Date.parse(s+"T00:00:00Z");
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error("date");
 return t/DAY;
}
function calculateCalendar(o){
 const first=dayNumber(o.month+"-01"),anchor=dayNumber(o.anchor);
 const [y,m]=o.month.split("-").map(Number),days=new Date(Date.UTC(y,m,0)).getUTCDate();
 const {on,off,hours,breakMinutes,rate}=o;
 if(![on,off,hours,breakMinutes,rate].every(Number.isFinite)||![on,off,breakMinutes].every(Number.isInteger)||on<1||on>90||off<1||off>90||hours<.25||hours>24||!Number.isInteger(hours*4)||breakMinutes<0||breakMinutes>=hours*60||rate<0||rate>1000000||Math.abs(rate*100-Math.round(rate*100))>1e-6)throw Error("values");
 const cycle=on+off, entries=Array.from({length:days},(_,i)=>({day:i+1,shift:(((first+i-anchor)%cycle)+cycle)%cycle<on}));
 const shifts=entries.filter(d=>d.shift).length,paidMinutes=shifts*(hours*60-breakMinutes);
 return {entries,shifts,paidMinutes,grossMinor:Math.round(paidMinutes*Math.round(rate*100)/60),offset:(new Date(first*DAY).getUTCDay()+6)%7};
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculateCalendar,dayNumber};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const copy={
 ru:{skip:"К содержанию",back:"← К продуктам",title:"Календарь смен.",intro:"Рассчитайте график работы, часы и базовый заработок за месяц.",settings:"Настройки",month:"Месяц",pattern:"График",custom:"Свой цикл",on:"Рабочих дней",off:"Выходных дней",anchor:"Первый рабочий день цикла",hours:"Длительность смены, ч",break:"Неоплачиваемый перерыв, мин",rate:"Оплата за час",currency:"Валюта",reset:"Сбросить настройки",privacy:"Настройки сохраняются только в браузере. Без регистрации и передачи введённых данных.",results:"Итоги месяца",shifts:"Смены",paid:"Оплачиваемые часы",gross:"Базовый заработок",shift:"Смена",rest:"Выходной",note:"Оценка до налогов: смены × (длительность − перерыв) × ставка. Без премий, ночных, праздничных и сверхурочных доплат. Вся смена относится к дате начала, включая переход через полночь. Цикл повторяется и до указанной даты. Это не расчётный лист.",error:"Проверьте значения: перерыв должен быть короче смены, даты и числа — в допустимых пределах.",light:"Светлая тема",dark:"Тёмная тема",week:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"],s:"С",r:"В"},
 en:{skip:"Skip to content",back:"← Products",title:"Shift calendar.",intro:"Calculate your monthly work schedule, hours and base earnings.",settings:"Settings",month:"Month",pattern:"Schedule",custom:"Custom cycle",on:"Work days",off:"Rest days",anchor:"First work day of cycle",hours:"Shift length, hours",break:"Unpaid break, minutes",rate:"Hourly rate",currency:"Currency",reset:"Reset settings",privacy:"Settings stay in this browser. No registration or transmission of entered data.",results:"Monthly totals",shifts:"Shifts",paid:"Paid hours",gross:"Base earnings",shift:"Work shift",rest:"Day off",note:"Gross estimate: shifts × (length − break) × rate. Excludes bonuses, night, holiday and overtime premiums and taxes. Entire shifts count on their start dates, even across midnight. The cycle repeats before the anchor date too. Not a payslip.",error:"Check the values: break must be shorter than the shift; dates and numbers must be in range.",light:"Light theme",dark:"Dark theme",week:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],s:"W",r:"R"}
 };
 function get(k){try{return localStorage.getItem(k)}catch{return null}}
 function put(k,v){try{localStorage.setItem(k,v)}catch{}}
 let lang=get("vrstk-lang")==="en"?"en":"ru",theme=get("vrstk-theme")==="light"?"light":"dark";
 const now=new Date(),date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 const defaults={month:date.slice(0,7),anchor:date,pattern:"2/2",on:"2",off:"2",hours:"12",break:"60",rate:"0",currency:"RUB"},ids=Object.keys(defaults),key="vrstk-work-calendar-v1";
 function restore(data){for(const id of ids)$(id).value=typeof data?.[id]==="string"?data[id]:defaults[id]}
 try{restore({...defaults,...JSON.parse(get(key)||"{}")})}catch{restore(defaults)}
 const value=id=>$(id).value;
 const number=id=>$(id).valueAsNumber;
 function make(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
 function render(){
  const t=copy[lang],locale=lang==="ru"?"ru-RU":"en-GB";
  document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
  document.title=lang==="ru"?"Календарь смен и калькулятор заработка — VRSTK WORK":"Shift calendar and earnings calculator — VRSTK WORK";
  document.querySelectorAll("[data-tr]").forEach(el=>{el.textContent=t[el.dataset.tr]});
  $("lang").textContent=lang==="ru"?"EN":"RU";$("lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label",t[theme==="dark"?"light":"dark"]);
  const custom=value("pattern")==="custom";$("custom-fields").hidden=!custom;$("on").disabled=$("off").disabled=!custom;
  try{
   if(!$("settings").checkValidity()||!["RUB","EUR","USD"].includes(value("currency"))||!["2/2","3/3","5/2","1/3","custom"].includes(value("pattern")))throw Error("form");
   const [on,off]=custom?[number("on"),number("off")]:value("pattern").split("/").map(Number);
   const r=calculateCalendar({month:value("month"),anchor:value("anchor"),on,off,hours:number("hours"),breakMinutes:number("break"),rate:number("rate")});
   $("error").hidden=true;$("result-content").hidden=false;
   $("total-shifts").textContent=r.shifts;
   $("total-hours").textContent=Math.floor(r.paidMinutes/60)+":"+String(r.paidMinutes%60).padStart(2,"0");
   $("total-pay").textContent=new Intl.NumberFormat(locale,{style:"currency",currency:value("currency")}).format(r.grossMinor/100);
   $("calendar-title").textContent=new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(value("month")+"-01T00:00:00Z"));
   $("weekdays").replaceChildren(...t.week.map(d=>make("span",d)));
   const grid=$("calendar");grid.replaceChildren();
   for(let i=0;i<r.offset;i++){const blank=make("div","");blank.setAttribute("aria-hidden","true");grid.append(blank)}
   for(const e of r.entries){const cell=make("div","");cell.className="work-day"+(e.shift?" is-shift":"");cell.setAttribute("aria-label",e.day+": "+(e.shift?t.shift:t.rest));cell.append(make("strong",e.day),make("small",e.shift?t.s:t.r));grid.append(cell)}
   put(key,JSON.stringify(Object.fromEntries(ids.map(id=>[id,value(id)]))));
  }catch{ $("error").textContent=t.error;$("error").hidden=false;$("result-content").hidden=true }
 }
 $("settings").addEventListener("submit",e=>e.preventDefault());$("settings").addEventListener("input",render);$("settings").addEventListener("change",render);
 $("lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";put("vrstk-lang",lang);render()});
 $("theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";put("vrstk-theme",theme);render()});
 $("reset").addEventListener("click",()=>{restore(defaults);render()});
 render();
}
