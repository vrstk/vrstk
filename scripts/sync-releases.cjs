"use strict";
const fs=require("node:fs");
const path=require("node:path");
const ids=[]; // Enable only after an approved public Android release repository exists.
const token=process.env.GH_TOKEN;
const target=path.resolve(__dirname,"../release-data/releases.json");
function isApk(a,id){if(!a||typeof a.name!=="string"||!/\.apk$/i.test(a.name)||typeof a.browser_download_url!=="string")return false;try{const u=new URL(a.browser_download_url);return u.protocol==="https:"&&u.hostname==="github.com"&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname.startsWith("/vrstk/"+id+"/releases/download/")&&decodeURIComponent(u.pathname.split("/").pop())===a.name}catch{return false}}
function clean(r,id){
 if(!r||r.draft||typeof r.tag_name!=="string"||!Number.isInteger(r.id))throw Error("Invalid release");
 const prefix="https://github.com/vrstk/"+id+"/releases/download/";
 return {id:r.id,tag_name:r.tag_name,name:typeof r.name==="string"?r.name:"",published_at:r.published_at,created_at:r.created_at,prerelease:r.prerelease===true,draft:false,body:typeof r.body==="string"?r.body.slice(0,6000):"",assets:(Array.isArray(r.assets)?r.assets:[]).filter(a=>isApk(a,id)).map(a=>({name:a.name,size:a.size,browser_download_url:a.browser_download_url}))};
}
async function request(id,suffix){const res=await fetch("https://api.github.com/repos/vrstk/"+id+"/releases"+suffix,{headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(20000)});if(res.status===404&&suffix==="/latest")return null;if(!res.ok)throw Error(id+" HTTP "+res.status);return res.json()}
async function buildSnapshot(fetchReleases=request,now=()=>new Date()){

 const projects={};
 for(const id of ids){const data=await fetchReleases(id,"?per_page=30");if(!Array.isArray(data))throw Error("Invalid list "+id);const stable=await fetchReleases(id,"/latest");if(stable&&(stable.draft||stable.prerelease))throw Error("Unexpected latest "+id);projects[id]={stable:stable?clean(stable,id):null,rows:data.filter(r=>r&&!r.draft).map(r=>clean(r,id)).sort((a,b)=>(Date.parse(b.published_at)||0)-(Date.parse(a.published_at)||0))}}
 return {date:now().toISOString(),projects};
}
async function sync(){
 if(!ids.length){console.log("Release synchronization paused: no approved Android repositories");return}
 if(!token)throw Error("GH_TOKEN required");
 const result=await buildSnapshot();
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target+".tmp",JSON.stringify(result,null,2)+"\n");fs.renameSync(target+".tmp",target);console.log("Release data synchronized for "+ids.length+" projects");
}
if(require.main===module)sync().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={clean,buildSnapshot,isApk};
