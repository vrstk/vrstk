const test=require("node:test"),assert=require("node:assert/strict");const {sanitize,summarize,validDate,validPeriod}=require("../docs/work-finance.js");
const rows=[{id:"a",type:"advance",date:"2026-12-01",amount:2500000,comment:""},{id:"b",type:"payment",date:"2026-12-10",amount:4500000,comment:""},{id:"c",type:"deduction",date:"2026-11-30",amount:1365000,comment:""}];
test("financial balance, forecast and fixation",()=>{const r={confirmed:null,rows};assert.deepEqual(summarize(r,10500000),{confirmed:false,gross:10500000,deducted:1365000,received:7000000,expenses:0,reimbursed:0,expenseBalance:0,net:9135000,balance:2135000});assert.equal(summarize({...r,confirmed:10500000},99999999).balance,2135000);assert.equal(summarize({...r,confirmed:0},10500000).gross,0);assert.equal(summarize(r,null),null)});
test("overpayment is signed, currency and period isolated, sanitize bad and duplicate operations",()=>{const d=sanitize({"2026-11|RUB":{confirmed:100,rows:[...rows,rows[0],{id:"bad",type:"advance",date:"2026-02-30",amount:100}]},"2026-11|EUR":{confirmed:50,rows:[]},"2026-13|RUB":{confirmed:0,rows:[]}});assert.equal(Object.keys(d).length,2);assert.equal(d["2026-11|RUB"].rows.length,3);assert.equal(summarize(d["2026-11|RUB"],0).balance,100-1365000-7000000);assert.equal(d["2026-11|EUR"].confirmed,50);assert.equal(validDate("2024-02-29"),true);assert.equal(validDate("2026-02-29"),false);assert.equal(validPeriod("2026-11","JPY"),false)});

test("expense claims and reimbursements never reduce wage balance",()=>{const r={confirmed:null,rows:[...rows,{id:"d",type:"expense",date:"2026-11-15",amount:2030000,comment:"Travel"},{id:"e",type:"reimbursement",date:"2026-11-30",amount:1500000,comment:"Travel"}]};const clean=sanitize({"2026-11|RUB":r})["2026-11|RUB"];assert.equal(clean.rows.length,5);const s=summarize(clean,10500000);assert.equal(s.balance,2135000);assert.equal(s.expenseBalance,530000);assert.equal(s.expenses,2030000);assert.equal(s.reimbursed,1500000);assert.equal(summarize({...r,rows:[{type:"reimbursement",amount:100}]},0).expenseBalance,-100)});

const {cumulative}=require("../docs/work-finance.js");
test("cumulative separates confirmed past wages and compensation, ignores future months and currencies",()=>{
 const row=(id,type,amount,date="2027-01-15")=>({id,type,amount,date});
 const db=sanitize({
 "2026-09|RUB":{confirmed:100000,rows:[row("a","payment",60000),row("b","deduction",10000),row("c","expense",5000)]},
 "2026-10|RUB":{confirmed:null,rows:[row("d","advance",20000),row("e","reimbursement",1000)]},
 "2026-11|RUB":{confirmed:null,rows:[row("f","payment",40000),row("g","expense",3000),row("h","reimbursement",2000)]},
 "2026-12|RUB":{confirmed:999999,rows:[]},
 "2026-09|EUR":{confirmed:999999,rows:[]}
 });
 assert.deepEqual(cumulative(db,"2026-11","RUB",100000),{priorWage:30000,priorExpenses:4000,wage:90000,expenses:5000,unconfirmedPrior:1,usesForecast:true});
 assert.equal(cumulative(db,"2026-11","RUB",null).wage,null);
 assert.equal(cumulative(db,"2026-11","RUB",null).expenses,5000);
 db["2026-11|RUB"].confirmed=0;
 assert.equal(cumulative(db,"2026-11","RUB",100000).wage,-10000);
 assert.equal(cumulative(db,"2026-11","RUB",100000).usesForecast,false);
 assert.equal(cumulative(db,"2026-09","RUB",0).priorWage,0);
 assert.equal(cumulative(db,"2026-11","JPY",0),null);
 assert.deepEqual(cumulative({},"2026-11","USD",0),{priorWage:0,priorExpenses:0,wage:0,expenses:0,unconfirmedPrior:0,usesForecast:true});
});
test("cumulative keeps signed overpayments and rejects out-of-range aggregates",()=>{
 const rows=Array.from({length:1000},(_,i)=>({id:String(i),type:"payment",date:"2026-01-01",amount:10000000000000}));
 const db=sanitize({"2026-01|RUB":{confirmed:0,rows},"2026-02|RUB":{confirmed:0,rows:[{id:"r",type:"reimbursement",date:"2026-02-01",amount:500}]}});
 const s=cumulative(db,"2026-02","RUB",0);assert.equal(s.priorWage,null);assert.equal(s.wage,null);assert.equal(s.expenses,-500);assert.equal(s.unconfirmedPrior,0);
});
