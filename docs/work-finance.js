"use strict";
(function(root){
 const MAX=10000000000000,types=["advance","payment","deduction"],currencies=["RUB","EUR","USD"];
 const isMinor=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX;
 function validDate(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"1900-01-01"||s>"2100-12-31")return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
 function validPeriod(month,currency){return typeof month==="string"&&/^\d{4}-\d{2}$/.test(month)&&validDate(month+"-01")&&currencies.includes(currency)}
 function sanitize(raw){const out=Object.create(null);if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;for(const [key,v] of Object.entries(raw)){const [m,c,...rest]=key.split("|");if(rest.length||!validPeriod(m,c)||!v||typeof v!=="object")continue;const rows=[],seen=new Set();for(const x of Array.isArray(v.rows)?v.rows.slice(0,1000):[]){if(!x||typeof x.id!=="string"||!x.id||x.id.length>100||seen.has(x.id)||!types.includes(x.type)||!validDate(x.date)||!isMinor(x.amount)||x.amount===0)continue;seen.add(x.id);rows.push({id:x.id,type:x.type,date:x.date,amount:x.amount,comment:typeof x.comment==="string"?x.comment.slice(0,160):""})}out[key]={confirmed:isMinor(v.confirmed)?v.confirmed:null,rows}}return out}
 function summarize(record,forecast){const confirmed=isMinor(record.confirmed),gross=confirmed?record.confirmed:forecast;if(!isMinor(gross))return null;const deducted=record.rows.filter(x=>x.type==="deduction").reduce((s,x)=>s+x.amount,0),received=record.rows.filter(x=>x.type!=="deduction").reduce((s,x)=>s+x.amount,0),net=gross-deducted;return {confirmed,gross,deducted,received,net,balance:net-received}}
 const api={validDate,validPeriod,sanitize,summarize,isMinor};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(typeof document==="undefined")return;
 const $=id=>document.getElementById(id),key=WorkProfiles.key("vrstk-work-finance-v1");
 let db=Object.create(null),ctx=null,active=null;
 try{db=sanitize(JSON.parse(localStorage.getItem(key)||"{}"))}catch{}
 const copy={
 ru:{title:"Финансовый журнал",hint:"Операции относятся к выбранному расчётному месяцу и валюте, даже если выплата была позже. Удержания вводятся вручную.",unavailable:"Исправьте параметры календаря для расчёта прогноза.",accrued:"Начислено до удержаний",deducted:"Удержано",net:"К выплате",received:"Получено",balance:"Остаток к получению",overpaid:"Превышение ожидаемой выплаты",confirmed:"Подтверждённое начисление до удержаний",close:"Зафиксировать начисление",reopen:"Снять фиксацию",closeHint:"Фиксация сохраняет сумму начисления, а не весь календарь. Выплаты и удержания можно добавлять позже.",add:"Добавить операцию",kind:"Тип",date:"Дата операции",amount:"Сумма",comment:"Комментарий",save:"Добавить",history:"История операций",advance:"Аванс",payment:"Выплата",deduction:"Удержание",remove:"Удалить",empty:"Операций пока нет",forecast:"Прогноз: зависит от текущих настроек.",fixed:"Начисление зафиксировано.",error:"Не удалось сохранить данные. Проверьте сумму, дату и доступность хранилища.",deleteConfirm:"Удалить эту операцию?",reopenConfirm:"Снять фиксацию и снова использовать текущий прогноз?"},
 en:{title:"Financial journal",hint:"Transactions belong to the selected pay month and currency, even if paid later. Enter deductions manually.",unavailable:"Correct the calendar settings to calculate the forecast.",accrued:"Gross accrual",deducted:"Deductions",net:"Expected net pay",received:"Received",balance:"Remaining expected pay",overpaid:"Amount above expected pay",confirmed:"Confirmed gross accrual",close:"Fix accrual",reopen:"Remove fixation",closeHint:"Fixing saves the gross amount, not the entire calendar. Payments and deductions can be added later.",add:"Add transaction",kind:"Type",date:"Transaction date",amount:"Amount",comment:"Comment",save:"Add",history:"Transaction history",advance:"Advance",payment:"Payment",deduction:"Deduction",remove:"Delete",empty:"No transactions yet",forecast:"Forecast: depends on current settings.",fixed:"Accrual is fixed.",error:"Could not save. Check the amount, date and storage availability.",deleteConfirm:"Delete this transaction?",reopenConfirm:"Remove fixation and use the current forecast again?"}
 };
 function record(){return db[active]||{confirmed:null,rows:[]}}
 function store(next){try{const updated=Object.assign(Object.create(null),db,{[active]:next});const raw=JSON.stringify(updated);WorkProfiles.guard.write([[key,raw]],()=>localStorage.setItem(key,raw));db=updated;$("finance-error").hidden=true;document.dispatchEvent(new Event("work-finance-changed"));return true}catch{fail();return false}}
 function fail(){$("finance-error").textContent=copy[ctx?.lang==="en"?"en":"ru"].error;$("finance-error").hidden=false}
 function amount(id){const n=$(id).valueAsNumber,m=Math.round(n*100);return isMinor(m)&&Math.abs(n*100-m)<.001?m:null}
 function render(next){
  const k=validPeriod(next.month,next.currency)?next.month+"|"+next.currency:null,changed=k!==active;ctx=next;active=k;const t=copy[ctx.lang==="en"?"en":"ru"];
  document.querySelectorAll("[data-fin]").forEach(el=>{el.textContent=t[el.dataset.fin]});
  $("finance-period").textContent=active?ctx.month+" · "+ctx.currency:"";
  if(changed){$("finance-error").hidden=true;$("finance-add").reset();$("finance-date").value=active?ctx.month+"-01":""}
  const r=record(),s=active?summarize(r,ctx.grossMinor):null;
  $("finance-content").hidden=!s;$("finance-unavailable").hidden=!!s;
  if(!s)return;
  const money=n=>new Intl.NumberFormat(ctx.lang==="en"?"en-GB":"ru-RU",{style:"currency",currency:ctx.currency}).format(n/100);
  for(const [id,n] of [["finance-gross",s.gross],["finance-deductions",s.deducted],["finance-net",s.net],["finance-paid",s.received],["finance-balance",Math.abs(s.balance)]])$(id).textContent=money(n);
  $("finance-balance-label").textContent=s.balance>=0?t.balance:t.overpaid;$("finance-status").textContent=s.confirmed?t.fixed:t.forecast;
  $("finance-close-form").hidden=s.confirmed;$("finance-closed").hidden=!s.confirmed;
  if(!s.confirmed&&document.activeElement!==$("finance-confirmed"))$("finance-confirmed").value=(s.gross/100).toFixed(2);
  const list=$("finance-history");list.replaceChildren();
  if(!r.rows.length){const box=document.createElement("div"),title=document.createElement("strong"),hint=document.createElement("p");box.className="work-empty";title.textContent=t.empty;hint.textContent=ctx.lang==="en"?"Add an advance, payment or deduction using the form above.":"Добавьте аванс, выплату или удержание через форму выше.";box.append(title,hint);list.append(box)}
  for(const x of [...r.rows].sort((a,b)=>b.date.localeCompare(a.date))){const row=document.createElement("div");row.className="finance-row";const body=document.createElement("div"),name=document.createElement("strong"),detail=document.createElement("p"),sum=document.createElement("span"),button=document.createElement("button");name.textContent=t[x.type];detail.textContent=x.date+(x.comment?" · "+x.comment:"");detail.className="small muted";body.append(name,detail);sum.textContent=money(x.amount);button.type="button";button.textContent=t.remove;button.dataset.remove=x.id;button.addEventListener("click",()=>{if(confirm(t.deleteConfirm)&&store({...record(),rows:record().rows.filter(y=>y.id!==x.id)}))render(ctx)});row.append(body,sum,button);list.append(row)}
 }
 $("finance-close-form").addEventListener("submit",e=>{e.preventDefault();const n=amount("finance-confirmed");if(!active||n===null||record().confirmed!==null){fail();return}if(store({...record(),confirmed:n}))render(ctx)});
 $("finance-reopen").addEventListener("click",()=>{if(active&&confirm(copy[ctx.lang==="en"?"en":"ru"].reopenConfirm)&&store({...record(),confirmed:null}))render(ctx)});
 $("finance-add").addEventListener("submit",e=>{e.preventDefault();const n=amount("finance-amount"),date=$("finance-date").value,type=$("finance-kind").value,r=record();if(!active||!n||!validDate(date)||!types.includes(type)||r.rows.length>=1000){fail();return}const id=typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);if(store({...r,rows:[...r.rows,{id,date,type,amount:n,comment:$("finance-comment").value.slice(0,160)}]})){$("finance-amount").value="";$("finance-comment").value="";render(ctx)}});
 root.WorkFinance={...api,render,reportRecords:()=>db};
})(typeof globalThis!=="undefined"?globalThis:this);
