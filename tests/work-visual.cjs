const {chromium}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"../docs"),out=path.resolve(__dirname,"../visual-qa");
const types={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".woff2":"font/woff2",".ttf":"font/ttf"};
const server=http.createServer((req,res)=>{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith("/vrstk/"))return res.writeHead(404).end();const file=path.resolve(root,u.pathname.slice(7));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();res.setHeader("Content-Type",types[path.extname(file)]||"text/plain");fs.createReadStream(file).pipe(res)});
(async()=>{let browser;const records=[];fs.mkdirSync(out,{recursive:true});try{
await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port+"/vrstk/work-calendar.html";browser=await chromium.launch();
for(const [width,height] of [[320,720],[393,873],[1440,900]]){
const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:"ru-RU",timezoneId:"Europe/Moscow",serviceWorkers:"block",reducedMotion:"reduce"});const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(String(e)));
await p.goto(url);await p.locator('.work-nav a[href="#settings"]').click();await p.locator("#month").fill("2026-11");await p.locator("#schedule-group > summary").click();await p.locator("#pattern").selectOption("5/2");await p.locator("#anchor").fill("2026-11-02");await p.locator("#hours").fill("9");await p.locator("#break").fill("60");await p.locator("#schedule-group > summary").click();await p.locator("#pay-group > summary").click();await p.locator("#rate").fill("700");await p.locator("#pay-group > summary").click();
await p.locator('.work-nav a[href="#finance"]').click();await p.locator("#finance-add-panel > summary").click();await p.locator("#finance-kind").selectOption("advance");await p.locator("#finance-date").fill("2026-11-15");await p.locator("#finance-amount").fill("20000");await p.locator("#finance-comment").fill("Тестовый аванс");await p.locator("#finance-add button[type=submit]").click();await p.locator("#finance-add-panel > summary").click();assert.equal(await p.locator("#finance-history .finance-row").count(),1);
for(const theme of ["dark","light"]){
if(await p.locator("html").getAttribute("data-theme")!==theme)await p.locator("#theme").click();
async function capture(name,fullPage=false){await p.evaluate(()=>document.fonts.ready);assert.deepEqual(errors,[]);const file=width+"x"+height+"-"+theme+"-"+name+".png";await p.screenshot({path:path.join(out,file),fullPage,animations:"disabled",caret:"hide"});records.push({file,width,height,theme,screen:name,fullPage});}
for(const [id,name] of [["calendar-title","calendar"],["finance","finance"],["period-panel","reports"],["settings","settings"]]){
await p.locator('.work-nav a[href="#'+id+'"]').click();await p.evaluate(()=>scrollTo(0,0));assert.equal(await p.locator(".work-nav a[aria-current=location]").getAttribute("href"),"#"+id);await capture(name);if(name!=="calendar")await capture(name+"-full",true);
}
await p.locator('.work-nav a[href="#calendar-title"]').click();await p.locator("#calendar-title").click();await capture("month-picker");await p.locator("#picker-cancel").click();await p.locator('[data-date="2026-11-02"]').click();await capture("day-editor");await p.locator("#edit-rate").fill("720");await p.locator("#edit-close").click();await p.locator("#work-confirm").waitFor({state:"visible"});await capture("discard-confirmation");await p.locator("#work-confirm-yes").click();
}
await ctx.close();}
assert.equal(records.length,60);console.log("Captured "+records.length+" visual QA screenshots.");
}finally{fs.writeFileSync(path.join(out,"manifest.json"),JSON.stringify({fixture:"Synthetic test data only; no real user profiles",screenshots:records},null,2));if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
