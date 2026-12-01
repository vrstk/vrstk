"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {clean,buildSnapshot,isApk}=require("../scripts/sync-releases.cjs");
const ids=["LUMERYX","GALLERY-BRIDGE","MEDIA-HUB","ODDYN","COLVYRA"];
const item=(id,tag="v1",pre=false)=>({id:pre?2:1,tag_name:tag,name:tag,published_at:pre?"2026-01-02T00:00:00Z":"2026-01-01T00:00:00Z",created_at:"2026-01-01T00:00:00Z",draft:false,prerelease:pre,body:"test",assets:[{name:"app.apk",size:1024,browser_download_url:"https://github.com/vrstk/"+id+"/releases/download/"+tag+"/app.apk"}]});
test("APK filter verifies host, repository, filename and normalized path",()=>{const a=item("ODDYN").assets[0];assert.ok(isApk(a,"ODDYN"));for(const url of ["https://evil.example/app.apk","https://github.com/vrstk/OTHER/releases/download/v1/app.apk","https://github.com/vrstk/ODDYN/releases/download/../../other/app.apk","https://github.com/vrstk/ODDYN/releases/download/v1/different.apk","https://github.com/vrstk/ODDYN/releases/download/v1/app.apk?redirect=x"])assert.equal(isApk({...a,browser_download_url:url},"ODDYN"),false)});
test("drafts rejected, non-APK assets omitted",()=>{const r=item("ODDYN");r.assets.push({name:"notes.zip",browser_download_url:r.assets[0].browser_download_url});assert.equal(clean(r,"ODDYN").assets.length,1);assert.throws(()=>clean({...r,draft:true},"ODDYN"))});
test("release synchronization is paused until a public Android repository is approved",async()=>{let calls=0;const data=await buildSnapshot(async()=>{calls++;throw Error("unexpected request")});assert.equal(calls,0);assert.deepEqual(data.projects,{})});
