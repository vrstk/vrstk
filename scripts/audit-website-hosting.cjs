"use strict";
// Passive public HTTP audit. Never sends authentication or follows redirects to unrelated hosts.
const fs=require("node:fs"),path=require("node:path"),dns=require("node:dns/promises");
const allowed=new Set(["vrstk.github.io","vrstk.ru","www.vrstk.ru"]);
const headers=["content-type","content-encoding","cache-control","strict-transport-security","content-security-policy","x-content-type-options","x-frame-options","referrer-policy","permissions-policy","location","x-robots-tag"];
const roots=["https://vrstk.github.io/vrstk/","https://vrstk.ru/"];
async function probe(url){
 const chain=[];try{
 for(let i=0;i<5;i++){
 const u=new URL(url);if(!allowed.has(u.hostname)||!["http:","https:"].includes(u.protocol)||u.username||u.password)throw Error("unapproved redirect destination");
 const response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(12000),headers:{"User-Agent":"VRSTK-Public-Hosting-Audit/1.0"}});
 const entry={url,status:response.status,headers:Object.fromEntries(headers.map(k=>[k,response.headers.get(k)]))};chain.push(entry);
 if(response.status>=300&&response.status<400&&response.headers.has("location")){await response.body?.cancel();url=new URL(response.headers.get("location"),url).href;continue}
 if(/text\/html/i.test(entry.headers["content-type"]||"")){const reader=response.body.getReader();let total=0,chunks=[];while(total<131072){const {done,value}=await reader.read();if(done)break;chunks.push(value);total+=value.length}await reader.cancel();const html=Buffer.concat(chunks).toString("utf8");entry.title=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()||null;entry.canonical=html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1]||null;entry.metaRobots=html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)/i)?.[1]||null;}else await response.body?.cancel();
 return {chain};
 }
 return {chain,error:"redirect limit reached"};
 }catch(e){return {chain,error:e.message}}
}
(async()=>{const targets=roots.flatMap(root=>[root,root.replace("https:","http:"),root+"robots.txt",root+"sitemap.xml",root+"work-calendar.html",root+"__vrstk_qa_missing_20261202__"]);
const records=await Promise.all(targets.map(async url=>({requested:url,...await probe(url)})));
const dnsResults=await Promise.all([...allowed].map(async host=>{try{return {host,addresses:await dns.lookup(host,{all:true})}}catch(e){return {host,error:e.code||e.message}}}));
const report={checkedAt:new Date().toISOString(),scope:"Existing public hosting only; candidate not deployed; no credentials; observed headers and redirects, no attack testing.",records,dnsResults};const out=path.resolve(__dirname,"../website-performance");fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,"hosting.json"),JSON.stringify(report,null,2)+"\n");console.log("VRSTK public hosting audit "+JSON.stringify(report));})().catch(e=>{console.error(e);process.exitCode=1});
