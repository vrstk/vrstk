const test=require("node:test");const assert=require("node:assert/strict");const fs=require("node:fs");const path=require("node:path");const crypto=require("node:crypto");const root=path.resolve(__dirname,"../docs");
const expected={
  "manifest.webmanifest": "d8d69df51883a2a76472e9907b9976f6c40d0087",
  "pwa.js": "8225ef02670c27893d42c45d7559749b21fc77f4",
  "site.css": "f6e2c8eb1f48de50414969c4f5379b8d2cea04c7",
  "site.js": "e7603f079bf6513e59ca0980537b62f25f8ef3f3",
  "work-backup.js": "57aeabb0bef39ddae7a1c5c301c1fd6d3d401b4f",
  "work-calendar.css": "1798148625cac397b4b98aad164191faa664645e",
  "work-calendar.html": "620792a12e98fb15405ec9768caf8b0a95c570e0",
  "work-calendar.js": "1c4c682d25569a4a3b3fdc0175f5f3b1d8693226",
  "work-finance.js": "d03d22b0649cbfe6d7aa5db4b0ae2618934bbc82",
  "work-profiles.js": "3f83c53633c2a2d78b9937c5ebedaca935b8d850",
  "work-reports.js": "5af1c89ece8d19d565979c416a801e60335b2d70",
  "work-start.js": "0ebe77280ae78037fb231f4b9553d5a114a555c5",
  "work-storage-guard.js": "6803afb348267c1643a6d392d63503ed1b642e86"
};
const routes=["index.html","products/index.html","products/work/index.html","about/index.html","support/index.html","privacy/index.html","404.html","en/index.html","en/products/index.html","en/products/work/index.html","en/about/index.html","en/support/index.html","en/privacy/index.html","en/404.html"];
test("protected WORK/PWA files match original Git blobs",()=>{for(const [p,sha] of Object.entries(expected)){const bytes=fs.readFileSync(path.join(root,p));const hash=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");assert.equal(hash,sha,p)}});
test("integrated pages: local files, noindex, manifest, original WORK entry",()=>{for(const p of routes){const h=fs.readFileSync(path.join(root,p),"utf8");assert.match(h,/name="robots" content="noindex,nofollow"/);assert.equal((h.match(/<h1(?:\s|>)/g)||[]).length,1,p);assert.match(h,/rel="manifest"/);const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length,p);let work=false;for(const [,u] of h.matchAll(/\b(?:href|src)="([^"]+)"/g)){if(u.startsWith("#")){assert.ok(ids.includes(u.slice(1)),p+u);continue}if(/^https?:/.test(u)){assert.equal(u,"https://vrstk.github.io/vrstk/");continue}const f=u.startsWith("/vrstk/")?path.resolve(root,u.slice(7)):path.resolve(root,path.dirname(p),u);assert.ok(f.startsWith(root+path.sep),u);assert.ok(fs.statSync(f).isFile(),p+":"+u);if(f===path.join(root,"work-calendar.html"))work=true}assert.ok(work,p)}});

test("candidate SW never forces activation, studio UI never sends legacy activation message",()=>{const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8"),ui=fs.readFileSync(path.join(root,"studio-assets/studio-pwa.js"),"utf8");assert.doesNotMatch(sw,/\bskipWaiting\s*\(/);assert.match(sw,/UPDATE_DEFERRED/);assert.doesNotMatch(ui,/ACTIVATE_UPDATE|location\.reload\s*\(/);assert.match(ui,/vrstk-update-status/);});
