"use strict";
const {firefox,webkit}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process");
const engine=process.argv[2];assert.ok(["firefox","webkit"].includes(engine),"Expected firefox or webkit");
const root=path.resolve(__dirname,"../docs"),out=path.resolve(__dirname,"../website-cross-browser-"+engine);
fs.mkdirSync(out,{recursive:true});
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".ttf":"font/ttf",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith("/vrstk/"))return res.writeHead(404).end();
 let f=path.resolve(root,decodeURIComponent(u.pathname.slice(7)));if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(403).end();
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader("Content-Type",types[path.extname(f)]||"application/octet-stream");res.setHeader("Cache-Control","no-store");fs.createReadStream(f).pipe(res);
}catch(e){res.writeHead(500).end(String(e))}});
const routes=["index.html","products/index.html","products/work/index.html","about/index.html","support/index.html","privacy/index.html","404.html"];
(async()=>{let browser,page;const result={engine,commit:cp.execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),cases:0,checks:[],status:"failed"};
try{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const origin="http://127.0.0.1:"+server.address().port,base=origin+"/vrstk/";
 browser=await ({firefox,webkit}[engine]).launch();result.version=browser.version();
 for(const theme of ["dark","light"]){
 const ctx=await browser.newContext({colorScheme:theme,serviceWorkers:"block"});const errors=[],bad=[],external=[];
 await ctx.route("**/*",route=>{if(route.request().url().startsWith(origin+"/"))return route.continue();external.push(route.request().url());return route.abort()});
 page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));page.on("response",r=>{if(r.status()>=400)bad.push(r.status()+" "+r.url())});
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});for(const lang of ["ru","en"])for(const route of routes){
 const url=base+(lang==="en"?"en/":"")+route;const response=await page.goto(url);assert.equal(response.status(),200,url);await page.locator("#theme").waitFor({state:"visible"});await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator("html").getAttribute("lang"),lang,url);assert.equal(await page.locator("html").getAttribute("data-theme"),theme,url);
 assert.equal(await page.locator("h1").count(),1,url);assert.ok(await page.locator("h1").isVisible(),url);
 assert.equal(await page.locator("main").count(),1,url);assert.equal(await page.locator("header").count(),1,url);assert.equal(await page.locator("footer").count(),1,url);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),url+" "+width+" "+theme+" overflow");
 assert.equal(await page.locator(".brand img:visible").count(),1,url);
 assert.ok(await page.locator(".site-header .primary").isVisible(),url);
 assert.equal(await page.locator(".site-header .primary").evaluate(e=>new URL(e.href).pathname),"/vrstk/work-calendar.html",url);
 assert.equal(await page.locator("#theme").getAttribute("aria-labelledby"),"theme-label",url);
 if(lang==="ru"&&route==="index.html"&&width!==320)await page.screenshot({path:path.join(out,theme+"-"+width+"-home.png"),fullPage:true});
 result.cases++;
 }}
 await page.setViewportSize({width:390,height:900});await page.goto(base);await page.locator("#theme").waitFor({state:"visible"});
 // Explicit focus establishes the keyboard starting point independent of OS tab conventions.
 await page.locator(".skip").focus();assert.ok(await page.locator(".skip").evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().bottom>0));
 await page.keyboard.press("Enter");assert.ok(page.url().endsWith("#main"));
 await page.locator("#menutoggle").click();assert.equal(await page.locator("#menutoggle").getAttribute("aria-expanded"),"true");
 await page.locator("#nav a").first().focus();await page.keyboard.press("Escape");assert.equal(await page.locator("#menutoggle").getAttribute("aria-expanded"),"false");
 assert.ok(await page.locator("#menutoggle").evaluate(e=>e===document.activeElement));
 await page.locator("#menutoggle").click();await page.locator("#nav a").first().click();assert.ok(page.url().endsWith("/products/index.html"));
 await page.locator('main a[href$="work/index.html"]').first().click();assert.ok(page.url().endsWith("/products/work/index.html"));
 await page.locator(".faq summary").first().click();assert.ok(await page.locator(".faq details").first().evaluate(e=>e.open));
 await page.locator("a[hreflang=en]").click();assert.equal(await page.locator("html").getAttribute("lang"),"en");
 const other=theme==="dark"?"light":"dark";await page.locator("#theme").selectOption(other);await page.reload();await page.locator('html[data-theme="'+other+'"]').waitFor({state:"attached"});
 await page.locator("#theme").selectOption("system");await page.emulateMedia({colorScheme:other});await page.locator('html[data-theme="'+other+'"]').waitFor({state:"attached"});
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(external,[]);result.checks.push(theme+": keyboard/menu, navigation, FAQ, locale, theme");await ctx.close();page=null;
 }
 for(const theme of ["dark","light"]){const ctx=await browser.newContext({javaScriptEnabled:false,colorScheme:theme,viewport:{width:320,height:900},serviceWorkers:"block"});page=await ctx.newPage();await page.goto(base);assert.ok(await page.locator("h1").isVisible());assert.ok(await page.locator("#nav").isVisible());assert.equal(await page.locator(".brand img:visible").count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator("#nav a").first().click();await page.locator("a[hreflang=en]").click();assert.equal(await page.locator("html").getAttribute("lang"),"en");result.checks.push(theme+": no-JS navigation");await ctx.close();page=null;}
 assert.equal(result.cases,84);result.status="passed";console.log(engine+" "+result.cases+" cases passed");
}catch(e){result.error=String(e.stack||e);if(page)try{await page.screenshot({path:path.join(out,"failure.png"),fullPage:true,timeout:5000})}catch{}throw e}
finally{fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(result,null,2)+"\n");if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
