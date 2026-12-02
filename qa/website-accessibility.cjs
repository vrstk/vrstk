"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process");
const root=path.resolve(__dirname,"../docs"),out=path.resolve(__dirname,"../website-accessibility");
fs.mkdirSync(out,{recursive:true});
const axeFile=require.resolve("axe-core/axe.min.js");
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".ttf":"font/ttf",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith("/vrstk/"))return res.writeHead(404).end();
 res.setHeader("Cache-Control","no-store");
 if(u.pathname==="/vrstk/__qa-axe.js"){res.setHeader("Content-Type","application/javascript");return fs.createReadStream(axeFile).pipe(res)}
 if(u.pathname==="/vrstk/__qa-spacing.css"){res.setHeader("Content-Type","text/css");return res.end("*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}")}
 if(u.pathname==="/vrstk/__qa-resize.css"){res.setHeader("Content-Type","text/css");return res.end("html{font-size:200%!important}")}
 let f=path.resolve(root,decodeURIComponent(u.pathname.slice(7)));if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(403).end();
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader("Content-Type",types[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(res);
}catch(e){res.writeHead(500).end(String(e))}});
const routes=["index.html","products/index.html","products/work/index.html","about/index.html","support/index.html","privacy/index.html","404.html"];
const tags=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22a","wcag22aa","best-practice"];
const result={commit:cp.execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),axe:require("axe-core/package.json").version,cases:[],observations:[],errors:[],status:"failed",limitations:"Automated sampled checks only; best practices and WCAG-tagged findings distinguished; incomplete rules require manual review. Text resize via root CSS, not actual browser zoom; no screen-reader or physical-device certification."};
const compact=items=>items.map(x=>({id:x.id,impact:x.impact,description:x.description,help:x.help,helpUrl:x.helpUrl,tags:x.tags,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary||null}))}));
(async()=>{let browser;
try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port,base=origin+"/vrstk/";
 browser=await chromium.launch();result.browser=browser.version();
 async function scan(page,label){
  if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({url:base+"__qa-axe.js"});
  const data=await page.evaluate(async tags=>await axe.run(document,{runOnly:{type:"tag",values:tags},resultTypes:["violations","incomplete","passes","inapplicable"]}),tags);
  const violations=compact(data.violations),incomplete=compact(data.incomplete);
  const wcag=violations.filter(v=>v.tags.some(t=>/^wcag(?:2a|2aa|21a|21aa|22a|22aa)$/.test(t)));
  result.cases.push({...label,violations,incomplete,passedRules:data.passes.map(x=>x.id),wcagViolations:wcag.length});
  console.log(JSON.stringify({...label,wcag:wcag.map(v=>v.id),other:violations.filter(v=>!wcag.includes(v)).map(v=>v.id),incomplete:incomplete.map(v=>v.id)}));
 }
 for(const theme of ["dark","light"]){
 const ctx=await browser.newContext({colorScheme:theme,serviceWorkers:"block",reducedMotion:"reduce"});
 await ctx.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
 const page=await ctx.newPage();page.on("pageerror",e=>result.errors.push(String(e)));
 for(const width of [390,1440]){await page.setViewportSize({width,height:900});for(const lang of ["ru","en"])for(const route of routes){
  const url=base+(lang==="en"?"en/":"")+route;const response=await page.goto(url);assert.equal(response.status(),200,url);await page.locator("#theme").waitFor({state:"visible"});await page.evaluate(()=>document.fonts.ready);
  await scan(page,{theme,width,lang,route,state:"default"});
  if(width===390){await page.locator("#menutoggle").click();await scan(page,{theme,width,lang,route,state:"menu-open"});await page.keyboard.press("Escape")}
  if(route==="products/work/index.html"){await page.locator(".faq summary").first().click();await scan(page,{theme,width,lang,route,state:"faq-expanded"});}
 }}
 // Record real focus sequence at tablet viewport, including the visual positions of header controls.
 await page.setViewportSize({width:768,height:900});await page.goto(base);await page.locator("#theme").waitFor({state:"visible"});
 const sequence=[];for(let i=0;i<9;i++){await page.keyboard.press("Tab");sequence.push(await page.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,text:(e.getAttribute("aria-label")||e.textContent||"").trim().slice(0,100),top:Math.round(r.top+scrollY),left:Math.round(r.left),inHeader:!!e.closest(".site-header"),nav:!!e.closest("#nav"),outline:getComputedStyle(e).outlineStyle}}))}
 const nav=sequence.filter(e=>e.nav),header=sequence.filter(e=>e.inHeader);const lastNav=nav.at(-1),firstAfter=lastNav?header[header.indexOf(lastNav)+1]:null;
 result.observations.push({theme,kind:"tablet-focus-order",sequence,visualBacktrack:!!(lastNav&&firstAfter&&firstAfter.top+24<lastNav.top)});
 // Keyboard bypass and focus destination at 320 CSS pixels.
 await page.setViewportSize({width:320,height:900});await page.goto(base);await page.keyboard.press("Tab");
 const skip=await page.evaluate(()=>document.activeElement?.classList.contains("skip"));await page.keyboard.press("Enter");
 result.observations.push({theme,kind:"skip-link",firstTab:skip,mainFocused:await page.evaluate(()=>document.activeElement?.id==="main")});
 for(const lang of ["ru","en"])for(const route of routes){
  const url=base+(lang==="en"?"en/":"")+route;await page.goto(url);await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({url:base+"__qa-spacing.css"});
  const spacing=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
  result.observations.push({theme,lang,route,kind:"text-spacing-320",...spacing,overflow:spacing.scrollWidth>spacing.viewport+1});
  await page.setViewportSize({width:768,height:900});await page.goto(url);await page.addStyleTag({url:base+"__qa-resize.css"});await page.evaluate(()=>document.fonts.ready);
  const resize=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize}));
  result.observations.push({theme,lang,route,kind:"text-resize-200",...resize,overflow:resize.scrollWidth>resize.viewport+1});
  await page.setViewportSize({width:320,height:900});
 }
 await ctx.close();
 }
 assert.equal(result.cases.length,92,"audit coverage incomplete");
 const defects=result.cases.filter(x=>x.wcagViolations>0).length;
 const layout=result.observations.filter(x=>x.overflow||x.visualBacktrack||x.firstTab===false||x.mainFocused===false);
 result.summary={cases:result.cases.length,wcagFailingStates:defects,bestPracticeStates:result.cases.filter(x=>x.violations.some(v=>!v.tags.some(t=>/^wcag(?:2a|2aa|21a|21aa|22a|22aa)$/.test(t)))).length,incompleteStates:result.cases.filter(x=>x.incomplete.length).length,observations:result.observations.length,layoutOrKeyboardFindings:layout.length};
 console.log("VRSTK accessibility summary "+JSON.stringify(result.summary));
 assert.equal(result.errors.length,0,"page errors");assert.equal(defects,0,"WCAG-tagged automated violations");assert.equal(layout.length,0,"layout/keyboard findings");
 assert.equal(result.cases.filter(x=>x.violations.some(v=>v.id==="region")).length,0,"unlandmarked page content");
 result.status="passed";
}catch(e){result.error=String(e.stack||e);throw e}
finally{fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(result,null,2)+"\n");if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
