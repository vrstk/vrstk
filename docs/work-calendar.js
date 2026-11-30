"use strict";
const DAY=86400000;
function dayNumber(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"1900-01-01"||s>"2100-12-31")throw Error("date");
 const t=Date.parse(s+"T00:00:00Z");
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error("date");
 return t/DAY;
}
function validShift(hours,breakMinutes){return Number.isFinite(hours)&&hours>=.25&&hours<=24&&Number.isInteger(hours*4)&&Number.isInteger(breakMinutes)&&breakMinutes>=0&&breakMinutes<hours*60}
function moneyOK(n,max=1000000){return Number.isFinite(n)&&n>=0&&n<=max&&Math.abs(n*100-Math.round(n*100))<1e-6}
function validTariffs(rows,paidMinutes){return Array.isArray(rows)&&rows.length<=20&&rows.every(r=>r&&typeof r.name==="string"&&r.name.trim().length>0&&r.name.length<=60&&Number.isInteger(r.minutes)&&r.minutes>0&&r.minutes<=1440&&Number.isInteger(r.factor100)&&r.factor100>=100&&r.factor100<=1000)&&rows.reduce((s,r)=>s+r.minutes,0)<=paidMinutes}
function tariffParts(d){const rows=d.tariffs||[],remaining=d.paidMinutes-rows.reduce((s,r)=>s+r.minutes,0);return [...(remaining>0?[{name:"",minutes:remaining,factor100:100}]:[]),...rows]}
function tariffBreakdown(c,rate){const groups=new Map();let numerator=0;for(const d of c.entries){if(!d.shift)continue;const cents=Math.round((d.hourlyRate??rate)*100);for(const r of tariffParts(d)){const key=JSON.stringify([r.name,r.factor100]),g=groups.get(key)||{name:r.name,factor100:r.factor100,minutes:0,numerator:0};const n=r.minutes*cents*r.factor100;g.minutes+=r.minutes;g.numerator+=n;numerator+=n;groups.set(key,g)}}let allocated=0;const rows=[...groups.values()].map(g=>{const amount=Math.floor(g.numerator/6000);allocated+=amount;return {...g,amount}});const total=Math.round(numerator/6000);const order=rows.map((r,i)=>({i,rem:r.numerator%6000})).sort((a,b)=>b.rem-a.rem||a.i-b.i);for(let i=0;i<total-allocated;i++)rows[order[i].i].amount++;return {total,rows:rows.map(({numerator,...r})=>r)}}
function validOverride(v){return v&&typeof v==="object"&&(v.type==="rest"||(["day","night"].includes(v.type)&&validShift(v.hours,v.breakMinutes)&&[v.hourlyRate,v.shiftRate].every(rate=>rate==null||moneyOK(rate))&&(v.tariffs==null||validTariffs(v.tariffs,v.hours*60-v.breakMinutes))))}
function sanitizeOverrides(raw){
 const out=Object.create(null);
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const [date,v] of Object.entries(raw)){try{dayNumber(date);if(validOverride(v))out[date]=v.type==="rest"?{type:"rest"}:{type:v.type,hours:v.hours,breakMinutes:v.breakMinutes,...(v.hourlyRate==null?{}:{hourlyRate:v.hourlyRate}),...(v.shiftRate==null?{}:{shiftRate:v.shiftRate}),...(v.tariffs?.length?{tariffs:v.tariffs.map(r=>({name:r.name,minutes:r.minutes,factor100:r.factor100}))}:{})}}catch{}}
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
 return {day:i+1,date,planned,shift,type,hours:duration,breakMinutes:pause,paidMinutes:duration*60-pause,hourlyRate:v?.hourlyRate??null,shiftRate:v?.shiftRate??null,tariffs:v?.tariffs||[],edited:!!v};
 });
 const shifts=entries.filter(d=>d.shift).length,paidMinutes=entries.reduce((s,d)=>s+d.paidMinutes,0),nightShifts=entries.filter(d=>d.type==="night").length,extraShifts=entries.filter(d=>d.shift&&!d.planned).length;
 return {entries,shifts,paidMinutes,nightShifts,extraShifts,grossMinor:Math.round(paidMinutes*Math.round(rate*100)/60),offset:(new Date(first*DAY).getUTCDay()+6)%7};
}
function calculatePay(c,p){
 const {mode="hourly",rate=0,norm=160,quantity=0,nightBonus=0,bonus=0,coefficient=1}=p;
 if(!["hourly","shift","salary","piece"].includes(mode)||!moneyOK(rate,mode==="salary"?10000000:mode==="piece"?100000:1000000)||!moneyOK(nightBonus)||!moneyOK(bonus,10000000)||!Number.isInteger(quantity)||quantity<0||quantity>100000||!Number.isFinite(norm)||norm<.25||norm>744||!Number.isInteger(norm*4)||!moneyOK(coefficient,10)||coefficient<1)throw Error("pay");
 const cents=n=>Math.round(n*100);
 let base;
 if(mode==="hourly")base=tariffBreakdown(c,rate).total;
 else if(mode==="shift")base=c.entries.reduce((sum,d)=>sum+(d.shift?cents(d.shiftRate??rate):0),0);
 else if(mode==="salary")base=Math.round(cents(rate)*c.paidMinutes/(norm*60));
 else base=cents(rate)*quantity;
 const adjusted=Math.round(base*cents(coefficient)/100),factor=adjusted-base,night=cents(nightBonus)*c.nightShifts,extra=cents(bonus);
 return {base,factor,night,bonus:extra,total:adjusted+night+extra};
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculateCalendar,dayNumber,sanitizeOverrides,calculatePay,tariffBreakdown,validTariffs};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const copy={
 ru:{skip:"К содержанию",back:"← К продуктам",title:"Календарь смен.",intro:"Рассчитайте график работы, часы и базовый заработок за месяц.",settings:"Настройки",month:"Месяц",pattern:"График",custom:"Свой цикл",on:"Рабочих дней",off:"Выходных дней",anchor:"Первый рабочий день цикла",hours:"Длительность смены, ч",break:"Неоплачиваемый перерыв, мин",rate:"Оплата за час",currency:"Валюта",reset:"Сбросить настройки",privacy:"Настройки сохраняются только в браузере. Без регистрации и передачи введённых данных.",results:"Итоги месяца",shifts:"Смены",paid:"Оплачиваемые часы",gross:"Базовый заработок",shift:"Смена",rest:"Выходной",note:"Оценка до налогов: смены × (длительность − перерыв) × ставка. Без премий, ночных, праздничных и сверхурочных доплат. Вся смена относится к дате начала, включая переход через полночь. Цикл повторяется и до указанной даты. Это не расчётный лист.",error:"Проверьте значения: перерыв должен быть короче смены, даты и числа — в допустимых пределах.",light:"Светлая тема",dark:"Тёмная тема",week:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"],s:"С",r:"В"},
 en:{skip:"Skip to content",back:"← Products",title:"Shift calendar.",intro:"Calculate your monthly work schedule, hours and base earnings.",settings:"Settings",month:"Month",pattern:"Schedule",custom:"Custom cycle",on:"Work days",off:"Rest days",anchor:"First work day of cycle",hours:"Shift length, hours",break:"Unpaid break, minutes",rate:"Hourly rate",currency:"Currency",reset:"Reset settings",privacy:"Settings stay in this browser. No registration or transmission of entered data.",results:"Monthly totals",shifts:"Shifts",paid:"Paid hours",gross:"Base earnings",shift:"Work shift",rest:"Day off",note:"Gross estimate: shifts × (length − break) × rate. Excludes bonuses, night, holiday and overtime premiums and taxes. Entire shifts count on their start dates, even across midnight. The cycle repeats before the anchor date too. Not a payslip.",error:"Check the values: break must be shorter than the shift; dates and numbers must be in range.",light:"Light theme",dark:"Dark theme",week:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],s:"W",r:"R"}
 };
 Object.assign(copy.ru,{editHint:"Нажмите на дату, чтобы изменить смену.",editTitle:"Редактирование дня",dayShift:"Дневная смена",nightShift:"Ночная смена",kind:"Тип дня",save:"Сохранить",cancel:"Отмена",restore:"По графику",editError:"Проверьте длительность и перерыв.",night:"Ночные смены",extra:"Внеплановые смены",edited:"Изменено вручную",n:"Н",d:"Д",note:"Оценка до налогов: сумма оплачиваемых минут × почасовая ставка. Без премий, ночных, праздничных и сверхурочных доплат. Ночная смена — отметка типа смены, а не расчёт ночных часов. Вся смена относится к дате начала. Цикл повторяется и до указанной даты. Это не расчётный лист."});
 Object.assign(copy.en,{editHint:"Select a date to edit its shift.",editTitle:"Edit day",dayShift:"Day shift",nightShift:"Night shift",kind:"Day type",save:"Save",cancel:"Cancel",restore:"Use schedule",editError:"Check shift length and break.",night:"Night shifts",extra:"Extra shifts",edited:"Manually edited",n:"N",d:"D",note:"Gross estimate: total paid minutes × hourly rate. Excludes bonuses, night, holiday and overtime premiums and taxes. Night shift is a label, not a calculation of night hours. Entire shifts count on their start dates. The cycle repeats before the anchor date too. Not a payslip."});
 Object.assign(copy.ru,{"payMode":"Система оплаты","hourly":"Почасовая","perShift":"За смену","salaryMode":"Окладная","piece":"Сдельная","shiftRate":"Ставка за смену","salary":"Оклад за норму часов","norm":"Норма часов за месяц","pieceRate":"Цена за единицу","quantity":"Единиц за выбранный месяц","nightBonus":"Доплата за ночную смену","bonus":"Премия за выбранный месяц","coefficient":"Коэффициент к базовому заработку","payDetails":"Начисления","basePay":"База","factorPay":"Надбавка по коэффициенту","nightPay":"Ночные доплаты","bonusPay":"Премия","totalGross":"Итого до налогов","customRate":"Индивидуальная ставка за час или смену","rateHint":"Пусто — общая ставка. Ставки за час и за смену сохраняются независимо.","monthlyHint":"Премия, объём работ и норма часов сохраняются отдельно для выбранного месяца. Общие ставки и график применяются ко всем месяцам.","reset":"Сбросить общие настройки","note":"Оклад пропорционален оплачиваемым часам относительно введённой нормы, без ограничения сверху. Сдельная оплата = цена × объём. Коэффициент применяется только к базе; ночная доплата — за смену с отметкой «ночная», не за отдельные ночные часы. Вся смена относится к дате начала. Без налогов и автоматических законодательных доплат. Это оценка, не расчётный лист."});
 Object.assign(copy.en,{"payMode":"Pay method","hourly":"Hourly","perShift":"Per shift","salaryMode":"Salary","piece":"Piecework","shiftRate":"Pay per shift","salary":"Salary for target hours","norm":"Monthly target hours","pieceRate":"Price per unit","quantity":"Units in selected month","nightBonus":"Bonus per night shift","bonus":"Bonus for selected month","coefficient":"Base pay multiplier","payDetails":"Pay breakdown","basePay":"Base","factorPay":"Multiplier addition","nightPay":"Night shift bonuses","bonusPay":"Bonus","totalGross":"Total before taxes","customRate":"Individual hourly or shift rate","rateHint":"Blank uses the default rate. Hourly and per-shift overrides are stored independently.","monthlyHint":"Bonus, output and target hours are stored separately for each month. General rates and schedules apply to all months.","reset":"Reset general settings","note":"Salary is proportional to paid hours versus the entered target, without a cap. Piecework = price × output. Multiplier applies only to base pay; night bonus applies to every shift marked night, not individual night hours. Entire shifts count on their start dates. Excludes taxes and automatic statutory premiums. An estimate, not a payslip."});
 Object.assign(copy.ru,{tariffTitle:"Тарифы внутри смены",tariffHint:"Укажите оплачиваемые часы и минуты по повышенному тарифу. Остаток автоматически относится к основному тарифу. Общий коэффициент применяется дополнительно.",tariffName:"Название",tariffHours:"Часы",tariffMinutes:"Минуты",tariffFactor:"Коэффициент",tariffAdd:"Добавить тариф",tariffRemove:"Удалить",tariffMain:"Основной тариф",tariffSummary:"По тарифам (до общего коэффициента и доплат)",tariffError:"Сумма часов по тарифам не должна превышать оплачиваемое время; проверьте названия и коэффициенты."});
 Object.assign(copy.en,{tariffTitle:"Shift tariffs",tariffHint:"Enter paid hours and minutes at an increased tariff. Remaining time uses the base tariff. The global multiplier applies additionally.",tariffName:"Name",tariffHours:"Hours",tariffMinutes:"Minutes",tariffFactor:"Multiplier",tariffAdd:"Add tariff",tariffRemove:"Remove",tariffMain:"Base tariff",tariffSummary:"Tariffs (before global multiplier and bonuses)",tariffError:"Tariff time must not exceed paid time; check names and multipliers."});
 function get(k){try{return localStorage.getItem(k)}catch{return null}}
 function put(k,v){try{localStorage.setItem(k,v)}catch{}}
 let lang=get("vrstk-lang")==="en"?"en":"ru",theme=get("vrstk-theme")==="light"?"light":"dark";
 const now=new Date(),date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 const defaults={month:date.slice(0,7),anchor:date,pattern:"2/2",on:"2",off:"2",hours:"12",break:"60",rate:"0",currency:"RUB",payMode:"hourly",shiftRate:"0",salary:"0",pieceRate:"0",nightBonus:"0",coefficient:"1"},ids=Object.keys(defaults),key="vrstk-work-calendar-v1";
 function restore(data){for(const id of ids)$(id).value=typeof data?.[id]==="string"?data[id]:defaults[id]}
 try{restore({...defaults,...JSON.parse(get(key)||"{}")})}catch{restore(defaults)}
 const overrideKey="vrstk-work-overrides-v1";
 let overrides=Object.create(null),selected=null,lastResult=null,settingsSignature="";
 try{overrides=sanitizeOverrides(JSON.parse(get(overrideKey)||"{}"))}catch{}
 const monthlyKey="vrstk-work-month-pay-v1",monthlyDefaults={norm:"160",quantity:"0",bonus:"0"},monthlyIds=Object.keys(monthlyDefaults);
 let monthly=Object.create(null),loadedMonth=null;
 try{const raw=JSON.parse(get(monthlyKey)||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))for(const [m,v] of Object.entries(raw)){try{dayNumber(m+"-01");if(v&&typeof v==="object")monthly[m]=Object.fromEntries(monthlyIds.map(id=>[id,typeof v[id]==="string"?v[id]:monthlyDefaults[id]]))}catch{}}}catch{}
 function loadMonth(){const m=$("month").value;if(m===loadedMonth)return;loadedMonth=m;for(const id of monthlyIds)$(id).value=monthly[m]?.[id]??monthlyDefaults[id]}
 const value=id=>$(id).value;
 const number=id=>$(id).valueAsNumber;
 function make(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
 function addTariffRow(r={name:"",minutes:0,factor100:120}){const t=copy[lang],row=make("div","");row.className="tariff-row";for(const [key,label,type,val,min,max,step] of [["name",t.tariffName,"text",r.name],["hours",t.tariffHours,"number",Math.floor(r.minutes/60),0,24,1],["minutes",t.tariffMinutes,"number",r.minutes%60,0,59,1],["factor",t.tariffFactor,"number",r.factor100/100,1,10,.01]]){const wrap=make("label",label),input=document.createElement("input");input.type=type;input.dataset.tariff=key;input.value=val;input.required=true;if(type==="text")input.maxLength=60;else{input.min=min;input.max=max;input.step=step}wrap.append(input);row.append(wrap)}const button=make("button",t.tariffRemove);button.type="button";button.addEventListener("click",()=>row.remove());row.append(button);$("tariff-rows").append(row)}
 function readTariffs(){return [...$("tariff-rows").children].map(row=>{const get=k=>row.querySelector('[data-tariff="'+k+'"]');const hours=get("hours").valueAsNumber,minutes=get("minutes").valueAsNumber,factor=get("factor").valueAsNumber;return {name:get("name").value.trim(),minutes:hours*60+minutes,factor100:Math.round(factor*100)}})}
 function editorFields(){const rest=value("edit-kind")==="rest";$("edit-fields").hidden=rest;$("edit-hours").disabled=$("edit-break").disabled=rest;const useRate=["hourly","shift"].includes(value("payMode"));$("edit-rate-field").hidden=rest||!useRate;$("edit-rate").disabled=rest||!useRate;const show=!rest&&value("payMode")==="hourly";$("edit-tariffs").hidden=!show;$("edit-tariffs").querySelectorAll("input").forEach(i=>i.disabled=!show)}
 function openEditor(entry){selected=entry.date;$("edit-date").textContent=entry.date;$("edit-kind").value=entry.type;$("edit-hours").value=entry.shift?entry.hours:value("hours");$("edit-break").value=entry.shift?entry.breakMinutes:value("break");$("edit-rate").value=(value("payMode")==="shift"?entry.shiftRate:entry.hourlyRate)??"";$("edit-error").hidden=true;$("tariff-rows").replaceChildren();for(const r of entry.tariffs)addTariffRow(r);editorFields();$("editor").hidden=false;$("edit-kind").focus()}
 function closeEditor(){const previous=selected;selected=null;$("editor").hidden=true;$("edit-error").hidden=true;return previous}
 function focusDate(date){if(date)document.querySelector('[data-date="'+date+'"]')?.focus()}
 function saveOverrides(){put(overrideKey,JSON.stringify(overrides))}
 function render(){
  loadMonth();settingsSignature=JSON.stringify([...ids,...monthlyIds].map(id=>value(id)));
  const t=copy[lang],locale=lang==="ru"?"ru-RU":"en-GB";
  document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
  document.title=lang==="ru"?"Календарь смен и калькулятор заработка — VRSTK WORK":"Shift calendar and earnings calculator — VRSTK WORK";
  document.querySelectorAll("[data-tr]").forEach(el=>{el.textContent=t[el.dataset.tr]});
  $("lang").textContent=lang==="ru"?"EN":"RU";$("lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label",t[theme==="dark"?"light":"dark"]);
  const custom=value("pattern")==="custom";$("custom-fields").hidden=!custom;$("on").disabled=$("off").disabled=!custom;
  const mode=value("payMode");document.querySelectorAll("[data-pay-mode]").forEach(el=>{const show=el.dataset.payMode===mode;el.hidden=!show;el.querySelectorAll("input").forEach(i=>i.disabled=!show)});
  try{
   if(!$("settings").checkValidity()||!["RUB","EUR","USD"].includes(value("currency"))||!["2/2","3/3","5/2","1/3","custom"].includes(value("pattern")))throw Error("form");
   const [on,off]=custom?[number("on"),number("off")]:value("pattern").split("/").map(Number);
   const r=calculateCalendar({month:value("month"),anchor:value("anchor"),on,off,hours:number("hours"),breakMinutes:number("break"),rate:mode==="hourly"?number("rate"):0,overrides});
   const rateId={hourly:"rate",shift:"shiftRate",salary:"salary",piece:"pieceRate"}[mode];if(!rateId)throw Error("mode");
   const pay=calculatePay(r,{mode,rate:number(rateId),norm:mode==="salary"?number("norm"):160,quantity:mode==="piece"?number("quantity"):0,nightBonus:number("nightBonus"),bonus:number("bonus"),coefficient:number("coefficient")});
   const breakdown=mode==="hourly"?tariffBreakdown(r,number("rate")):null;$("tariff-summary").hidden=!breakdown;const tariffList=$("tariff-summary-rows");tariffList.replaceChildren();if(breakdown){const fmt=new Intl.NumberFormat(locale,{style:"currency",currency:value("currency")});for(const g of breakdown.rows){const row=make("div",""),name=make("dt",(g.name||t.tariffMain)+" ×"+(g.factor100/100)+" · "+Math.floor(g.minutes/60)+":"+String(g.minutes%60).padStart(2,"0")),amount=make("dd",fmt.format(g.amount/100));row.append(name,amount);tariffList.append(row)}}
   lastResult=r;
   WorkFinance.render({month:value("month"),currency:value("currency"),grossMinor:pay.total,lang});
   if(selected&&!r.entries.some(e=>e.date===selected))closeEditor();
   $("error").hidden=true;$("result-content").hidden=false;
   $("total-shifts").textContent=r.shifts;$("total-night").textContent=r.nightShifts;$("total-extra").textContent=r.extraShifts;
   $("total-hours").textContent=Math.floor(r.paidMinutes/60)+":"+String(r.paidMinutes%60).padStart(2,"0");
   const money=new Intl.NumberFormat(locale,{style:"currency",currency:value("currency")});for(const [id,n] of [["total-pay",pay.total],["pay-base",pay.base],["pay-factor",pay.factor],["pay-night",pay.night],["pay-bonus",pay.bonus]])$(id).textContent=money.format(n/100);
   $("calendar-title").textContent=new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(value("month")+"-01T00:00:00Z"));
   $("weekdays").replaceChildren(...t.week.map(d=>make("span",d)));
   const grid=$("calendar");grid.replaceChildren();
   for(let i=0;i<r.offset;i++){const blank=make("div","");blank.setAttribute("aria-hidden","true");grid.append(blank)}
   for(const e of r.entries){const cell=make("button","");cell.type="button";cell.dataset.date=e.date;cell.className="work-day"+(e.shift?" is-shift":"")+(e.type==="night"?" is-night":"")+(e.edited?" is-edited":"");const name=e.type==="night"?t.nightShift:e.shift?t.dayShift:t.rest;cell.setAttribute("aria-label",e.date+": "+name+(e.edited?", "+t.edited:""));cell.append(make("strong",e.day),make("small",(e.type==="night"?t.n:e.shift?t.d:t.r)+(e.edited?" *":"")));cell.addEventListener("click",()=>openEditor(e));grid.append(cell)}
   put(key,JSON.stringify(Object.fromEntries(ids.map(id=>[id,value(id)]))));monthly[loadedMonth]=Object.fromEntries(monthlyIds.map(id=>[id,value(id)]));put(monthlyKey,JSON.stringify(monthly));
  }catch{ lastResult=null;WorkFinance.render({month:value("month"),currency:value("currency"),grossMinor:null,lang});closeEditor();$("error").textContent=t.error;$("error").hidden=false;$("result-content").hidden=true }
 }
 $("settings").addEventListener("submit",e=>e.preventDefault());const settingsChanged=()=>{const signature=JSON.stringify([...ids,...monthlyIds].map(id=>value(id)));if(signature===settingsSignature)return;closeEditor();render()};$("settings").addEventListener("input",settingsChanged);$("settings").addEventListener("change",settingsChanged);
 $("edit-kind").addEventListener("change",editorFields);$("tariff-add").addEventListener("click",()=>{if($("tariff-rows").children.length<20)addTariffRow()});
 $("editor").addEventListener("submit",e=>{e.preventDefault();if(!selected||!lastResult)return;const type=value("edit-kind"),previous=overrides[selected]||{},mode=value("payMode"),v=type==="rest"?{type}:{type,hours:number("edit-hours"),breakMinutes:number("edit-break"),...(previous.hourlyRate==null?{}:{hourlyRate:previous.hourlyRate}),...(previous.shiftRate==null?{}:{shiftRate:previous.shiftRate})};if(type!=="rest"&&["hourly","shift"].includes(mode)){const field=mode==="hourly"?"hourlyRate":"shiftRate";if(value("edit-rate")==="")delete v[field];else v[field]=number("edit-rate")}if(type!=="rest"){const tariffs=mode==="hourly"?readTariffs():previous.tariffs||[];if(!validTariffs(tariffs,v.hours*60-v.breakMinutes)){$("edit-error").textContent=copy[lang].tariffError;$("edit-error").hidden=false;return}if(tariffs.length)v.tariffs=tariffs}if(!validOverride(v)){$("edit-error").textContent=copy[lang].editError;$("edit-error").hidden=false;return}overrides[selected]=v;saveOverrides();const date=closeEditor();render();focusDate(date)});
 $("edit-cancel").addEventListener("click",()=>focusDate(closeEditor()));
 $("edit-restore").addEventListener("click",()=>{if(!selected)return;delete overrides[selected];saveOverrides();const date=closeEditor();render();focusDate(date)});
 $("lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";put("vrstk-lang",lang);render()});
 $("theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";put("vrstk-theme",theme);render()});
 $("reset").addEventListener("click",()=>{closeEditor();restore(defaults);render()});
 render();
}
