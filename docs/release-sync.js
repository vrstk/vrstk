"use strict";
// This data source is independent of Pages deployment and browser GitHub API limits.
let activeReleaseSnapshot=RELEASE_SNAPSHOT;
let snapshotPromise=null;
function validSnapshot(data){
 if(!data||typeof data.date!=="string"||!Number.isFinite(Date.parse(data.date))||Date.parse(data.date)>Date.now()+300000||!data.projects)return false;
 return Object.keys(RELEASE_SNAPSHOT.projects).every(id=>{
 const p=data.projects[id];if(!p||!Array.isArray(p.rows)||p.rows.length>30)return false;
 const valid=r=>r&&Number.isInteger(r.id)&&typeof r.tag_name==="string"&&r.draft===false&&typeof r.prerelease==="boolean"&&Array.isArray(r.assets)&&r.assets.every(a=>a&&typeof a.name==="string"&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==="string"&&a.browser_download_url.startsWith("https://github.com/vrstk/"+id+"/releases/download/"));
 return (p.stable===null||(valid(p.stable)&&!p.stable.prerelease))&&p.rows.every(valid);
 });
}
async function loadReleaseSnapshot(){
 if(snapshotPromise)return snapshotPromise;
 snapshotPromise=(async()=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),5000);try{const r=await fetch("https://raw.githubusercontent.com/vrstk/vrstk/main/release-data/releases.json",{cache:"no-cache",signal:c.signal});if(!r.ok)throw Error("HTTP "+r.status);const data=await r.json();if(validSnapshot(data)&&Date.parse(data.date)>=Date.parse(activeReleaseSnapshot.date))activeReleaseSnapshot=data;}catch{}finally{clearTimeout(timer)}return activeReleaseSnapshot;})();
 try{return await snapshotPromise}finally{snapshotPromise=null}
}
