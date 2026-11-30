"use strict";
const $=s=>document.querySelector(s);
const tr={ru:{skip:"К содержанию",catalog:"Продукты",about:"О бренде",back:"← Все приложения",light:"Светлая тема",dark:"Тёмная тема",history:"История релизов",loading:"Загрузка релизов…",empty:"Публичных релизов пока нет.",error:"Не удалось получить релизы.",retry:"Повторить",source:"Исходный код ↗",releases:"Все релизы GitHub ↗",download:"Скачать APK",noapk:"APK не опубликован для этого релиза.",preview:"Предварительный релиз",stable:"Обычный релиз",latest:"Последний доступный релиз",unknown:"Приложение не найдено",notes:"Описание релиза",more:"Показать ещё",screens:"Скриншоты",pending:"Скриншоты пока не опубликованы.",date:"Дата публикации",safety:"Устанавливайте APK только из официального репозитория. Предварительные релизы могут содержать ошибки.",nonotes:"Описание не добавлено.",partial:"Не удалось загрузить следующую страницу."},en:{skip:"Skip to content",catalog:"Products",about:"About",back:"← All products",light:"Light theme",dark:"Dark theme",history:"Release history",loading:"Loading releases…",empty:"No public releases yet.",error:"Unable to fetch releases.",retry:"Retry",source:"Source code ↗",releases:"All GitHub releases ↗",download:"Download APK",noapk:"No APK published for this release.",preview:"Pre-release",stable:"Regular release",latest:"Latest available release",unknown:"Product not found",notes:"Release notes",more:"Show more",screens:"Screenshots",pending:"Screenshots have not been published yet.",date:"Published",safety:"Install APKs only from the official repository. Pre-releases may contain bugs.",nonotes:"No release notes.",partial:"Unable to load the next page."}};
const products={
"LUMERYX":["LUMERYX","Управление медиаколлекциями","Media collection management","M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5"],
"GALLERY-BRIDGE":["GALLERY BRIDGE","Работа с галереями и облачными хранилищами","Gallery and cloud workflows","M3 5h18v14H3z M3 16l5-5 5 5 3-3 5 5 M16 9h.01"],
"MEDIA-HUB":["MEDIA HUB","Единая медиатека и облачная интеграция","Media library and cloud integration","M6 19a4 4 0 0 1-1-8 7 7 0 0 1 13-1 4.5 4.5 0 0 1 0 9z"],
"ODDYN":["ODDYN","Спортивная аналитика: футбол, хоккей, теннис","Sports analytics: football, hockey, tennis","M4 20V4 M4 20h17 M8 16v-5 M13 16V7 M18 16V3"],
"COLVYRA":["COLVYRA","Управление файлами и медиаколлекциями","Files and media collections","M3 6h7l3 3h8v11H3z"]};
function stored(k,d){try{return localStorage.getItem(k)||d}catch{return d}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
let lang=stored("vrstk-lang","ru")==="en"?"en":"ru",theme=stored("vrstk-theme","dark")==="light"?"light":"dark";
const repo=document.body.dataset.product||new URLSearchParams(location.search).get("id"),product=Object.hasOwn(products,repo)?products[repo]:null;
const base="https://github.com/vrstk/"+repo;
const t=k=>tr[lang][k];
let usingSnapshot=false,screenshots=[],rows=[],page=1,hasMore=false,busy=false,error=false,loaded=false;
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function link(txt,url,cls){const a=node("a",cls,txt);a.href=url;return a}
function button(txt,fn){const b=node("button","",txt);b.type="button";b.addEventListener("click",fn);return b}
function icon(path){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",path);svg.append(p);return svg}
function date(value){const d=new Date(value);return Number.isNaN(d.getTime())?"":d.toLocaleDateString(lang==="ru"?"ru-RU":"en-GB",{day:"numeric",month:"long",year:"numeric"})}
function size(n){return Number.isFinite(n)&&n>=0?(n/1048576).toFixed(1)+" MiB":""}
function assets(r){return (Array.isArray(r.assets)?r.assets:[]).filter(a=>a&&typeof a.name==="string"&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==="string"&&a.browser_download_url.startsWith(base+"/releases/download/"))}
function render(){
document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
document.querySelectorAll("[data-p]").forEach(el=>{el.textContent=t(el.dataset.p)});
$("#lang").textContent=lang==="ru"?"EN":"RU";$("#lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("#theme").textContent=theme==="dark"?"☀":"☾";$("#theme").setAttribute("aria-label",t(theme==="dark"?"light":"dark"));
const root=$("#detail");root.replaceChildren();
if(!product){root.append(node("h1","",t("unknown")));for(const [id,p] of Object.entries(products)){const row=node("p");row.append(link(p[0],id.toLowerCase()+".html"));root.append(row)}return}
document.title=product[0]+(lang==="ru"?" — приложение VRSTK":" — VRSTK application");
const hero=node("section","detail-hero"),sym=node("div","product-icon detail-icon");const img=node("img");img.src="assets/products/"+repo.toLowerCase()+".svg";img.alt="";img.width=80;img.height=80;img.addEventListener("error",()=>sym.replaceChildren(icon(product[3])),{once:true});sym.append(img);
hero.append(sym,node("p","eyebrow","ANDROID / BY VRSTK"),node("h1","",product[0]),node("p","subtitle",product[lang==="ru"?1:2]));
const actions=node("div","actions");actions.append(link(t("source"),base,"btn"),link(t("releases"),base+"/releases","btn"));hero.append(actions);root.append(hero);
const ix=lang==="ru"?0:1,metaInfo=CATALOG_INFO[repo];
if(metaInfo){const section=node("section","section product-overview"),list=items=>{const ul=node("ul");for(const v of items)ul.append(node("li","",v[ix]));return ul};
section.append(node("h2","",ix===0?"О приложении":"About the app"),node("p","release-pill",metaInfo.status[ix]),node("h3","",ix===0?"Возможности":"Features"),list(metaInfo.features),node("h3","",ix===0?"Системные требования":"System requirements"),node("p","",metaInfo.requirements[ix]),node("h3","",ix===0?"Ограничения":"Limitations"),list(metaInfo.limits));
const source=node("p","small muted",ix===0?"Сведения по публичной документации и исходному коду main. ":"Based on public documentation and main source code. ");source.append(link(ix===0?"Источник ↗":"Source ↗",base,"text-link"));section.append(source);root.append(section)}
const guide=node("section","section");guide.append(node("h2","",ix===0?"Установка APK":"APK installation"));const steps=node("ol");for(const step of (ix===0?["Выберите APK из официального релиза проекта. Если файла нет, готовая установка через Releases не подтверждена.","Откройте скачанный APK. Android может запросить разрешение на установку из этого источника.","Обновляйте поверх установленной версии только при совместимой подписи. При ошибке подписи не удаляйте приложение без резервной копии данных."]:["Choose an APK from the official project release. If no APK is listed, installation via Releases is not confirmed.","Open the downloaded APK. Android may request permission to install from this source.","Update an existing installation only with a compatible signing certificate. Do not uninstall without backing up your data if signatures differ."]))steps.append(node("li","",step));guide.append(steps);root.append(guide);
const history=node("section","section");history.append(node("h2","",t("history")),node("p","small muted",t("safety")));
if(busy)history.append(node("p","muted",t("loading")));
if(usingSnapshot){history.append(node("p","small muted",(lang==="ru"?"Резервная история от ":"Backup history from ")+activeReleaseSnapshot.date+(lang==="ru"?" · актуальность не подтверждена":" · freshness unverified")));if(!rows.length)history.append(node("p","muted",lang==="ru"?"В резервной истории релизов нет.":"No releases in backup history."))}
if(error){history.append(node("p","muted",t(rows.length?"partial":"error")),button(t("retry"),load))}
if(loaded&&!rows.length&&!busy&&!error)history.append(node("p","muted",t("empty")));
rows.forEach((r,i)=>{
const card=node("article","product release-card");
const meta=node("div","release-meta");meta.append(node("span","release-pill",t(r.prerelease?"preview":"stable")));if(i===0&&rows.length&&!usingSnapshot)meta.append(node("span","small muted",t("latest")));card.append(meta,node("h3","",r.tag_name),node("p","small muted",date(r.published_at)));
if(r.name&&r.name!==r.tag_name)card.append(node("p","",r.name));
const downloads=node("div","downloads");for(const a of assets(r)){const label=a.name+(size(a.size)?" · "+size(a.size):"");downloads.append(link(label,a.browser_download_url))}if(!downloads.children.length)downloads.append(node("span","small muted",t("noapk")));card.append(downloads);
const detail=node("details","release-notes");detail.append(node("summary","",t("notes")),node("pre","",typeof r.body==="string"&&r.body.trim()?r.body:t("nonotes")));card.append(detail);history.append(card)
});
if(hasMore&&!busy&&!error)history.append(button(t("more"),load));root.append(history);
const screens=node("section","section");screens.append(node("h2","",t("screens")));if(!screenshots.length){screens.append(node("p","muted",t("pending")))}else{const gallery=node("div","screenshot-gallery");for(const shot of screenshots){const a=link("",shot.src,"screenshot");a.target="_blank";a.rel="noopener";const im=node("img");im.src=shot.src;im.alt=shot[lang]||product[0];im.loading="lazy";im.addEventListener("error",()=>a.remove(),{once:true});a.append(im,node("span","small muted",im.alt));gallery.append(a)}screens.append(gallery)}root.append(screens)
}
async function load(){if(!product||busy)return;if(!navigator.onLine){rows=[];page=1;usingSnapshot=false;error=true;render();return}if(usingSnapshot){rows=[];page=1;usingSnapshot=false}busy=true;error=false;render();try{const res=await fetch("https://api.github.com/repos/vrstk/"+repo+"/releases?per_page=10&page="+page,{headers:{Accept:"application/vnd.github+json"},signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();if(!Array.isArray(data)||!navigator.onLine)throw Error("Invalid response or offline");const known=new Set(rows.map(r=>r.id));for(const r of data){if(!r||r.draft||typeof r.tag_name!=="string"||known.has(r.id))continue;known.add(r.id);rows.push(r)}rows.sort((a,b)=>(Date.parse(b.published_at||b.created_at)||0)-(Date.parse(a.published_at||a.created_at)||0));hasMore=Boolean(res.headers.get("link")?.includes('rel="next"'))||data.length===10;page++;loaded=true}catch{error=true;if(navigator.onLine&&!rows.length){await loadReleaseSnapshot()}if(navigator.onLine&&!rows.length&&activeReleaseSnapshot.projects[repo]){const backup=activeReleaseSnapshot.projects[repo];rows=backup.rows.slice();if(backup.stable&&!rows.some(r=>r.id===backup.stable.id))rows.push(backup.stable);rows.sort((a,b)=>(Date.parse(b.published_at)||0)-(Date.parse(a.published_at)||0));usingSnapshot=true;hasMore=false}}finally{busy=false;render()}}
window.addEventListener("offline",()=>{rows=[];page=1;usingSnapshot=false;hasMore=false;error=true;render()});
window.addEventListener("online",()=>{if(!busy){rows=[];page=1;usingSnapshot=false;load()}});
$("#lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";store("vrstk-lang",lang);render()});
$("#theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";store("vrstk-theme",theme);render()});
$("#year").textContent=new Date().getFullYear();render();if(product){load();fetch("assets/products/screenshots.json").then(r=>{if(!r.ok)throw Error("HTTP");return r.json()}).then(data=>{screenshots=(Array.isArray(data[repo])?data[repo]:[]).filter(s=>s&&typeof s.src==="string"&&/^assets\/products\/screenshots\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(s.src));render()}).catch(()=>{})}
