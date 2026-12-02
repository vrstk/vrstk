"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),cp=require("node:child_process");
const root=path.resolve(__dirname,"../docs"),out=path.resolve(__dirname,"../website-performance");
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".ttf":"font/ttf",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith("/vrstk/"))return res.writeHead(404).end();
 let f=path.resolve(root,decodeURIComponent(u.pathname.slice(7)));if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(403).end();
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 const ext=path.extname(f),body=fs.readFileSync(f);res.setHeader("Content-Type",types[ext]||"application/octet-stream");res.setHeader("Cache-Control","no-store");res.setHeader("Vary","Accept-Encoding");
 if(/\bgzip\b/.test(req.headers["accept-encoding"]||"")&&[".html",".js",".css",".svg",".webmanifest"].includes(ext)){res.setHeader("Content-Encoding","gzip");res.end(zlib.gzipSync(body))}else res.end(body);
}catch(e){res.writeHead(500).end(String(e))}});
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 browser=await chromium.launch();
 const profiles=[{name:"desktop-local",viewport:{width:1440,height:900},cpu:1,latencyMs:0,downloadBps:-1,uploadBps:-1},{name:"mobile-throttled",viewport:{width:390,height:844},cpu:4,latencyMs:150,downloadBps:200000,uploadBps:93750}];
 const routes=["index.html","products/work/index.html","en/index.html"],samples=[];
 for(const profile of profiles)for(const route of routes)for(let run=1;run<=3;run++){
 const context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:1,serviceWorkers:"block",colorScheme:"dark",isMobile:profile.name==="mobile-throttled",hasTouch:profile.name==="mobile-throttled"});
 try{
 const external=[],errors=[];await context.route("**/*",r=>{if(r.request().url().startsWith(origin+"/"))return r.continue();external.push(r.request().url());return r.abort()});
 await context.addInitScript(()=>{window.lab={lcp:0,cls:0,session:0,first:-1,last:-1,fcp:0};const m=window.lab;
 new PerformanceObserver(list=>{for(const e of list.getEntries())m.lcp=e.startTime}).observe({type:"largest-contentful-paint",buffered:true});
 new PerformanceObserver(list=>{for(const e of list.getEntries()){if(e.hadRecentInput)continue;if(m.first<0||e.startTime-m.last>=1000||e.startTime-m.first>=5000){m.first=e.startTime;m.session=0}m.last=e.startTime;m.session+=e.value;m.cls=Math.max(m.cls,m.session)}}).observe({type:"layout-shift",buffered:true});
 new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.name==="first-contentful-paint")m.fcp=e.startTime}).observe({type:"paint",buffered:true});
 });
 const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
 const cdp=await context.newCDPSession(page);await cdp.send("Network.enable");await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
 await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:profile.latencyMs,downloadThroughput:profile.downloadBps,uploadThroughput:profile.uploadBps});
 await cdp.send("Emulation.setCPUThrottlingRate",{rate:profile.cpu});
 const response=await page.goto(origin+"/vrstk/"+route,{waitUntil:"load",timeout:60000});assert.equal(response.status(),200);
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1500);
 const m=await page.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0],r=performance.getEntriesByType("resource");return {lcpMs:Math.round(window.lab.lcp),fcpMs:Math.round(window.lab.fcp),cls:Number(window.lab.cls.toFixed(5)),loadMs:Math.round(n.loadEventEnd),requests:r.length+1,encodedBytes:r.reduce((s,e)=>s+e.encodedBodySize,n.encodedBodySize),transferBytes:r.reduce((s,e)=>s+e.transferSize,n.transferSize),codeFont:r.some(e=>e.name.includes("FiraCode-Variable.ttf"))}});
 assert.ok(m.lcpMs>0&&m.fcpMs>0,"paint metrics missing");assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.equal(m.codeFont,false);assert.ok(m.encodedBytes<=1024*1024);assert.ok(m.requests<=41);
 samples.push({profile:profile.name,route,run,...m});console.log(JSON.stringify(samples.at(-1)));
 }finally{await context.close()}
 }
 const summary=profiles.flatMap(p=>routes.map(route=>{const rows=samples.filter(s=>s.profile===p.name&&s.route===route);return {profile:p.name,route,lcpMedianMs:median(rows.map(x=>x.lcpMs)),fcpMedianMs:median(rows.map(x=>x.fcpMs)),clsMedian:median(rows.map(x=>x.cls)),loadMedianMs:median(rows.map(x=>x.loadMs)),maxTransferBytes:Math.max(...rows.map(x=>x.transferBytes)),maxRequests:Math.max(...rows.map(x=>x.requests))}}));
 const report={commit:cp.execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),browser:browser.version(),profiles,samples,summary,limitations:"Synthetic Chromium lab, local gzip HTTP server, cold cache, SW blocked, 3 samples per route/profile, no field CWV or INP. LCP/CLS captured after load, fonts and 1.5s settle. Timing goals advisory, not release claims."};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log("VRSTK lab summary "+JSON.stringify(summary));
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
