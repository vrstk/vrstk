"use strict";
// Build a two-file emergency overlay only; never deploy or modify docs/.
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),crypto=require("node:crypto"),assert=require("node:assert/strict"),vm=require("node:vm");
const repo=path.resolve(__dirname,".."),docs=path.join(repo,"docs");
const baseline="38810fada49e48c6138c01d27824a556bb8d9e1f";
const rollbackCache="vrstk-shell-website-rollback-dev.7";
const git=(...args)=>cp.execFileSync("git",args,{cwd:repo,maxBuffer:16*1024*1024});
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
function prepare(output){
 const dest=path.resolve(output);
 if(dest===repo||dest===docs||dest.startsWith(docs+path.sep)||fs.existsSync(dest))throw Error("Choose a new output directory outside docs; existing paths are forbidden");
 const parentReal=fs.realpathSync(path.dirname(dest)),resolved=path.join(parentReal,path.basename(dest));
 if(resolved===docs||resolved.startsWith(docs+path.sep))throw Error("Output resolves inside docs");
 // Fail closed if any baseline public asset besides the two overlay files has changed.
 const entries=git("ls-tree","-r","-z",baseline,"--","docs").toString("utf8").split("\0").filter(Boolean);
 let checked=0;
 for(const entry of entries){
  const m=entry.match(/^\d+ blob ([0-9a-f]{40})\t(.+)$/);
  if(!m)throw Error("Unexpected baseline entry: "+entry);
  const [,sha,name]=m;if(name==="docs/index.html"||name==="docs/sw.js")continue;
  const bytes=fs.readFileSync(path.join(repo,name));
  const actual=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  assert.equal(actual,sha,"Baseline asset changed: "+name);checked++;
 }
 const index=git("show",baseline+":docs/index.html");
 const raw=git("show",baseline+":docs/sw.js").toString("utf8");
 const oldHandler='self.addEventListener("message",event=>{if(event.data?.type==="ACTIVATE_UPDATE")self.skipWaiting()});';
 assert.equal(raw.split(oldHandler).length,2,"Unexpected legacy activation handler");
 assert.equal(raw.split('const CACHE="vrstk-shell-ecosystem-rc.4";').length,2,"Unexpected legacy cache");
 const safe=raw.replace('const CACHE="vrstk-shell-ecosystem-rc.4";','const CACHE="'+rollbackCache+'";').replace(oldHandler,'// Deferred emergency rollback: preserve open WORK editors.\nself.addEventListener("message",event=>{if(event.data?.type==="ACTIVATE_UPDATE")event.ports[0]?.postMessage({type:"UPDATE_DEFERRED",reason:"close-all-previous-clients"})});');
 assert.doesNotMatch(safe,/\bskipWaiting\s*\(/);new vm.Script(safe);
 const worker=Buffer.from(safe);
 const metadata={format:"VRSTK-WEBSITE-ROLLBACK-OVERLAY-v1",baseline,sourceCommit:git("rev-parse","HEAD").toString().trim(),rollbackCache,baselineAssetsVerified:checked,files:{"index.html":hash(index),"sw.js":hash(worker)},policy:"Natural activation only. Same origin, same scope, no storage changes. Retain all other assets."};
 fs.mkdirSync(dest);fs.writeFileSync(path.join(dest,"index.html"),index,{flag:"wx"});fs.writeFileSync(path.join(dest,"sw.js"),worker,{flag:"wx"});fs.writeFileSync(path.join(dest,"ROLLBACK.json"),JSON.stringify(metadata,null,2)+"\n",{flag:"wx"});
 console.log("Prepared rollback overlay; "+checked+" baseline assets verified; no deployment.");
 return metadata;
}
module.exports={prepare,rollbackCache};
if(require.main===module){if(process.argv.length!==3)throw Error("Usage: node scripts/prepare-website-rollback.cjs NEW_OUTPUT_DIRECTORY");prepare(process.argv[2])}
