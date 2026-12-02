"use strict";
const assert=require("node:assert/strict");
const DAY=86400000;
const BRANCH="phase-06/website-v0.1.0";
const RULES=new Map([["website-next-visual",".github/workflows/website-next-qa.yml"],["work-visual-qa",".github/workflows/website-qa.yml"],["website-performance",".github/workflows/website-next-qa.yml"]]);
function plan(artifacts,runs,now=Date.now()){
 const candidates=[],groups=new Map(),ignored=[];
 for(const a of artifacts){
  const run=runs.get(a.workflow_run?.id),workflow=RULES.get(a.name);
  const created=Date.parse(a.created_at),expires=Date.parse(a.expires_at);
  if(!workflow||!run||run.path!==workflow||run.head_branch!==BRANCH||run.status!=="completed"||!["success","failure","cancelled","timed_out"].includes(run.conclusion)||!Number.isSafeInteger(a.id)||a.id<=0||!Number.isSafeInteger(a.size_in_bytes)||a.size_in_bytes<0||a.expired!==false||!Number.isFinite(created)||!Number.isFinite(expires)||created>now||expires<=now){ignored.push(a.id);continue}
  const record={id:a.id,name:a.name,runId:run.id,created,expires,bytes:a.size_in_bytes,conclusion:run.conclusion};
  candidates.push(record);
  if(run.conclusion==="success"){const list=groups.get(a.name)||[];list.push(record);groups.set(a.name,list)}
 }
 const keep=new Set();
 for(const group of groups.values()){
  const runIds=new Set();
  for(const a of group.sort((a,b)=>b.created-a.created||b.id-a.id)){
   if(runIds.has(a.runId)||runIds.size<3){runIds.add(a.runId);keep.add(a.id)}
  }
 }
 const eligible=candidates.filter(a=>!keep.has(a.id)&&now-a.created>=(a.conclusion==="success"&&a.name!=="website-performance"?3:7)*DAY).sort((a,b)=>a.created-b.created||a.id-b.id);
 return {eligible,protectedLatest:[...keep],ignored};
}
async function main(){
 const repo=process.env.GITHUB_REPOSITORY,token=process.env.GITHUB_TOKEN;
 assert.equal(repo,"vrstk/vrstk","Pilot is restricted to this repository");
 assert.ok(token,"GITHUB_TOKEN is required");
 const apply=process.argv.includes("--apply");assert.ok(process.argv.slice(2).every(a=>a==="--apply"||a==="--dry-run"),"Unknown arguments");assert.ok(!(apply&&process.argv.includes("--dry-run")));
 const api=async(method,endpoint)=>{
  const response=await fetch("https://api.github.com/repos/"+repo+endpoint,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error(method+" "+endpoint+": "+response.status);
  return response.status===204?null:response.json();
 };
 // Read the complete inventory before planning any deletion. Fail closed on pagination cap or missing metadata.
 const artifacts=[],seen=new Set();let done=false;
 for(let page=1;page<=100;page++){
  const result=await api("GET","/actions/artifacts?per_page=100&page="+page);assert.ok(Array.isArray(result.artifacts));
  for(const a of result.artifacts){if(seen.has(a.id))throw Error("Inventory changed during pagination; retry");seen.add(a.id);artifacts.push(a)}
  if(result.artifacts.length<100){done=true;break}
 }
 assert.ok(done,"Inventory page cap reached; no deletion");
 const runs=new Map();
 for(const a of artifacts){if(!RULES.has(a.name)||a.expired||a.workflow_run?.head_branch!==BRANCH)continue;
  const id=a.workflow_run?.id;if(!Number.isSafeInteger(id)||id<=0||runs.has(id))continue;
  const run=await api("GET","/actions/runs/"+id);assert.equal(run.id,id);runs.set(id,run);
 }
 const result=plan(artifacts,runs);
 const batch=result.eligible.slice(0,50);let removed=0,bytes=0;
 const lines=["## VRSTK artifact cleanup",apply?"Mode: APPLY":"Mode: DRY RUN", "Inventory: "+artifacts.length,"Eligible: "+result.eligible.length,"Protected recent successes: "+result.protectedLatest.length,"Batch limit: 50","| ID | Name | Bytes | Result |","|---|---|---:|---|"];
 try{
 for(const a of batch){
  if(apply){
   // Recheck identity immediately before removal. Never touch unknown names or release assets.
   const live=await api("GET","/actions/artifacts/"+a.id);
   assert.equal(live.id,a.id);assert.equal(live.name,a.name);assert.equal(live.workflow_run?.id,a.runId);
   assert.equal(live.expired,false);await api("DELETE","/actions/artifacts/"+a.id);removed++;bytes+=a.bytes;
  }
  lines.push("| "+a.id+" | "+a.name+" | "+a.bytes+" | "+(apply?"Deleted":"Would delete")+" |");
 }
 }finally{
 lines.push("Deleted: "+removed+"; bytes removed: "+bytes+"; planned bytes: "+batch.reduce((s,a)=>s+a.bytes,0));
 const summary=lines.join("\n")+"\n";console.log(summary);if(process.env.VRSTK_CLEANUP_REPORT){require("node:fs").writeFileSync(process.env.VRSTK_CLEANUP_REPORT,JSON.stringify({mode:apply?"apply":"dry-run",inventory:artifacts.length,inventoryBytes:artifacts.reduce((s,a)=>s+(Number.isSafeInteger(a.size_in_bytes)?a.size_in_bytes:0),0),eligible:result.eligible.length,protectedLatest:result.protectedLatest.length,ignored:result.ignored.length,planned:batch,removed,bytes},null,2)+"\n")}if(process.env.GITHUB_STEP_SUMMARY)require("node:fs").appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
 }
}
module.exports={plan,BRANCH,DAY};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
