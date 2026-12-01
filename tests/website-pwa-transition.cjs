"use strict";
const {chromium}=require("playwright");const assert=require("node:assert/strict");const http=require("node:http");const fs=require("node:fs");const path=require("node:path");const cp=require("node:child_process");
const root=path.resolve(__dirname,"../docs");const baseline="38810fada49e48c6138c01d27824a556bb8d9e1f";const oldIndex=cp.execFileSync("git",["show",baseline+":docs/index.html"]);const oldSW=cp.execFileSync("git",["show",baseline+":docs/sw.js"]);let version="old";
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".woff2":"font/woff2",".ttf":"font/ttf"};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith("/vrstk/"))return res.writeHead(404).end();if(u.pathname==="/vrstk/__qa-transition.html"){res.setHeader("Content-Type","text/html; charset=utf-8");res.setHeader("Cache-Control","no-store");return res.end("<!doctype html><html lang=ru><title>QA lifecycle harness</title><h1>QA lifecycle harness</h1></html>")}let name=decodeURIComponent(u.pathname.slice(7));let f=path.resolve(root,name);if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader("Cache-Control","no-store");res.setHeader("Content-Type",types[path.extname(f)]||"application/octet-stream");if(version==="old"){if(f===path.join(root,"index.html"))return res.end(oldIndex);if(f===path.join(root,"sw.js"))return res.end(oldSW)}fs.createReadStream(f).pipe(res)}catch(e){res.writeHead(500).end(String(e))}});

const snapshot=page=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith("vrstk-work-")).sort().map(k=>[k,localStorage.getItem(k)])));
async function poll(fn,label,timeout=30000){const deadline=Date.now()+timeout;let last;while(Date.now()<deadline){last=await fn();if(last===true)return;await new Promise(r=>setTimeout(r,100))}throw Error(label+" timed out: "+JSON.stringify(last))}
(async()=>{let browser;try{
await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port+"/vrstk/";browser=await chromium.launch();const ctx=await browser.newContext();const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
await page.goto(url);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
await page.goto(url+"work-calendar.html");await page.waitForFunction(()=>document.documentElement.dataset.workReady==="true");
await page.locator('.work-nav a[href="#settings"]').click();await page.locator("#month").fill("2026-11");await page.locator("#pay-group > summary").click();await page.locator("#rate").fill("451");
await page.waitForFunction(()=>JSON.parse(localStorage.getItem("vrstk-work-calendar-v1")||"{}").rate==="451");
await page.locator('.work-nav a[href="#finance"]').click();await page.locator("#finance-add-panel > summary").click();await page.locator("#finance-kind").selectOption("advance");await page.locator("#finance-date").fill("2026-11-15");await page.locator("#finance-amount").fill("20000");await page.locator("#finance-comment").fill("QA synthetic advance");await page.locator("#finance-add button[type=submit]").click();
assert.equal(await page.locator("#finance-history .finance-row").count(),1);
const before=await snapshot(page);assert.ok(before["vrstk-work-calendar-v1"]);assert.ok(before["vrstk-work-finance-v1"]);assert.match(before["vrstk-work-finance-v1"],/QA synthetic advance/);
console.log("QA seeded persisted WORK settings and finance record.");
// Keep a neutral controlled page open: old/new UI reload handlers must not interrupt lifecycle instrumentation.
async function harness(){await page.goto(url+"__qa-transition.html");await page.waitForFunction(()=>!!navigator.serviceWorker.controller);}
async function transition(target,cache,previousCache){
await harness();
await page.evaluate(()=>{window.qaPreviousController=navigator.serviceWorker.controller;window.qaControllerChanges=0;navigator.serviceWorker.addEventListener("controllerchange",()=>{window.qaControllerChanges++})});
version=target;
await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();if(!reg)throw Error("registration missing");await reg.update()});
let sent=false;
await poll(async()=>{const result=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();const waiting=reg?.waiting;if(waiting){waiting.postMessage({type:"ACTIVATE_UPDATE"});return "sent"}return "waiting unavailable"});sent=result==="sent";return sent||result},"explicit waiting-worker activation");
assert.ok(sent,"ACTIVATE_UPDATE not sent");
await poll(()=>page.evaluate(async({cache,previousCache})=>{const reg=await navigator.serviceWorker.getRegistration(),keys=await caches.keys();const changed=navigator.serviceWorker.controller!==window.qaPreviousController;return changed&&window.qaControllerChanges>0&&reg?.active?.state==="activated"&&!reg.waiting&&keys.includes(cache)&&!keys.includes(previousCache)?true:{changed,changes:window.qaControllerChanges,active:reg?.active?.state,waiting:!!reg?.waiting,keys}}, {cache,previousCache}),"controller switch and cache cleanup");
const cached=await page.evaluate(async({cache,url})=>{const c=await caches.open(cache);const r=await c.match(url+"index.html");return r?await r.text():""},{cache,url});
assert.match(cached,target==="new"?/От вёрстки/:/Твой график/);
assert.deepEqual(await snapshot(page),before,"WORK data during activation "+target);
console.log("PWA "+target+": explicit activation, changed controller, old cache removed, expected home cached and WORK data unchanged.");
}
await transition("new","vrstk-shell-website-dev.4","vrstk-shell-ecosystem-rc.4");
await page.goto(url);assert.match(await page.locator("h1").textContent(),/От вёрстки/);
await ctx.setOffline(true);
for(const route of ["","products/","products/work/index.html","en/support/","about/index.html"]){await page.goto(url+route);assert.ok(await page.locator("h1").isVisible());assert.equal(await page.locator(".site-header .primary").evaluate(el=>new URL(el.href).pathname),"/vrstk/work-calendar.html")}
async function verifyWork(label){await page.goto(url+"work-calendar.html");await page.waitForFunction(()=>document.documentElement.dataset.workReady==="true");assert.deepEqual(await snapshot(page),before,label+" persisted data");await page.locator('.work-nav a[href="#settings"]').click();await page.locator("#pay-group > summary").click();assert.equal(await page.locator("#rate").inputValue(),"451");await page.locator('.work-nav a[href="#finance"]').click();assert.equal(await page.locator("#finance-history .finance-row").count(),1);assert.match(await page.locator("#finance-history").innerText(),/QA synthetic advance/);assert.deepEqual(await snapshot(page),before,label+" after reading UI");console.log(label+": offline WORK rate and advance preserved.");}
await verifyWork("Updated version");
await ctx.setOffline(false);
await transition("old","vrstk-shell-ecosystem-rc.4","vrstk-shell-website-dev.4");
await page.goto(url);assert.match(await page.locator("h1").textContent(),/Твой график/);
await ctx.setOffline(true);await verifyWork("Rolled-back version");
assert.deepEqual(errors,[]);console.log("PWA transition old -> new -> old; offline routes and synthetic WORK records preserved.");await ctx.close();
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
