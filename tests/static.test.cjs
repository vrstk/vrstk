const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"../docs");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const pages=["index.html","work-calendar.html"];
test("all scripts parse",()=>{for(const p of fs.readdirSync(root).filter(p=>p.endsWith(".js")))new vm.Script(read(p),{filename:p})});
test("local HTML links and assets exist",()=>{for(const p of pages){const h=read(p);for(const m of h.matchAll(/\b(?:src|href)="([^"]+)"/g)){const u=m[1];if(/^(?:https?:|#|mailto:)/.test(u))continue;const target=u.split(/[?#]/)[0];if(target)assert.ok(fs.existsSync(path.resolve(root,target)),p+": "+u)}assert.ok(h.includes('name="viewport"'));assert.ok(h.includes('rel="manifest"'))}});
test("canonical and sitemap agree",()=>{const sitemap=read("sitemap.xml");for(const p of pages.filter(p=>p!=="product.html")){const h=read(p);const url=h.match(/rel="canonical" href="([^"]+)"/)[1];assert.ok(sitemap.includes("<loc>"+url+"</loc>"));assert.ok(h.includes('property="og:image"'));for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1])}assert.ok(read("product.html").includes("noindex,follow"))});
test("manifest icons have actual PNG dimensions",()=>{const m=JSON.parse(read("manifest.webmanifest"));assert.equal(m.scope,"./");for(const i of m.icons){const b=fs.readFileSync(path.join(root,i.src));assert.equal(b.subarray(0,8).toString("hex"),"89504e470d0a1a0a");assert.equal(b.readUInt32BE(16)+"x"+b.readUInt32BE(20),i.sizes)}});
test("offline shell files exist and product pages included",()=>{const ctx={self:{registration:{scope:"https://example.test/vrstk/"},addEventListener(){}},URL};vm.createContext(ctx);vm.runInContext(read("sw.js"),ctx);const paths=vm.runInContext("paths",ctx);for(const p of paths)assert.ok(fs.existsSync(path.join(root,p)),p);for(const p of pages)assert.ok(paths.includes(p),p)});
test("public catalog is WORK only, no legacy downloads or metadata",()=>{const h=read("index.html"),s=read("sitemap.xml");assert.doesNotMatch(h,/LUMERYX|GALLERY BRIDGE|MEDIA HUB|ODDYN|COLVYRA|catalog-info\.js|release-sync\.js/);assert.doesNotMatch(h,/href="[^"]+\.apk"/i);assert.ok(h.includes('href="work-calendar.html"'));assert.equal((s.match(/<loc>/g)||[]).length,2);for(const p of ["product","lumeryx","gallery-bridge","media-hub","oddyn","colvyra"]){const html=read(p+".html");assert.ok(html.includes("noindex,follow"));assert.ok(html.includes("url=./#work"));assert.ok(!s.includes(p+".html"))}});
test("all landing copy is bilingual",()=>{const js=read("site.js"),start=js.indexOf("const translations="),end=js.indexOf("function stored");const t=vm.runInNewContext(js.slice(start,end)+";translations");for(const m of read("index.html").matchAll(/data-i="([^"]+)"/g)){assert.ok(t.ru[m[1]],m[1]);assert.ok(t.en[m[1]],m[1])}});

test("consumer landing has no developer links or unavailable sections",()=>{const h=read("index.html");assert.doesNotMatch(h,/github\.com|id="services"|data-i="downloadsTitle"|data-i="navDownloads"/);assert.equal((h.match(/data-i="openWork"/g)||[]).length,2);assert.ok(h.includes('data-i="privacyTitle"'));assert.ok(h.includes('data-i="installTitle"'));assert.equal((h.match(/class="product landing-feature"/g)||[]).length,4)});
