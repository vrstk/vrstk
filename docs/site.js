"use strict";
const $=s=>document.querySelector(s);
const translations={
ru:{skip:"К содержанию",navProducts:"Продукты",navAbout:"О бренде",headline:"От вёрстки к технологиям.",intro:"Создаём цифровые продукты. Исследуем технологии. Автоматизируем сложное.",browse:"Смотреть проекты ↓",github:"Профиль GitHub ↗",catalog:"Экосистема VRSTK",catalogDesc:"Самостоятельные продукты. Единая философия.",all:"Все",media:"Медиа",analytics:"Аналитика",refresh:"Обновить релизы ↻",releaseNote:"Версии и APK отображаются только при наличии опубликованных релизов GitHub.",aboutTitle:"Всё началось с вёрстки.",aboutText:"VRSTK — согласные буквы слова «вёрстка». От макетов Figma и веб-интерфейсов — к Android-приложениям, облачным технологиям и аналитическим системам.",aboutPrinciples:"Понятные интерфейсы. Практичная автоматизация. Проверяемые результаты.",more:"Открыть профиль бренда ↗",loading:"Проверяем релизы…",none:"Опубликованных стабильных релизов нет",error:"Не удалось проверить релизы",release:"Релизы ↗",source:"Код ↗",apk:"APK отсутствует в релизе",checked:"Проверка релизов завершена",partial:"Свежие данные недоступны для некоторых проектов. Резервные сведения отмечены датой.",light:"Светлая тема",dark:"Тёмная тема",details:"Подробнее →"},
en:{skip:"Skip to content",navProducts:"Products",navAbout:"About",headline:"From layout to technology.",intro:"We build digital products. Explore technology. Automate complexity.",browse:"Explore projects ↓",github:"GitHub profile ↗",catalog:"The VRSTK ecosystem",catalogDesc:"Independent products. A shared philosophy.",all:"All",media:"Media",analytics:"Analytics",refresh:"Refresh releases ↻",releaseNote:"Versions and APKs are shown only when published on GitHub Releases.",aboutTitle:"It started with web layout.",aboutText:"VRSTK comes from the consonants of the Russian word for layout. From Figma designs and web interfaces to Android apps, cloud tools and analytics.",aboutPrinciples:"Clear interfaces. Practical automation. Verifiable results.",more:"Explore the brand profile ↗",loading:"Checking releases…",none:"No published stable releases",error:"Unable to check releases",release:"Releases ↗",source:"Source ↗",apk:"No APK in this release",checked:"Release check complete",partial:"Live data unavailable for some projects. Backup information is dated.",light:"Light theme",dark:"Dark theme",details:"Details →"}};
Object.assign(translations.ru,{downloadsTitle:"Центр загрузок",downloadsDesc:"Официальные APK из GitHub Releases. Предварительные версии могут содержать ошибки.",stableChannel:"Обычный релиз",previewChannel:"Предварительный релиз",allChannels:"Все выпуски",onlyStable:"Обычные",onlyPreview:"Предварительные",noDownloads:"В выбранном канале нет доступных APK среди проверенных релизов.",previewNone:"Нет предварительных релизов среди последних 30",previewError:"Не удалось проверить предварительные релизы",navDownloads:"Загрузки",available:"Доступные APK",releaseNote:"Проверяются последний обычный релиз и предварительные релизы среди последних 30 выпусков."});
Object.assign(translations.en,{downloadsTitle:"Download center",downloadsDesc:"Official APKs from GitHub Releases. Pre-releases may contain bugs.",stableChannel:"Regular release",previewChannel:"Pre-release",allChannels:"All channels",onlyStable:"Regular",onlyPreview:"Pre-release",noDownloads:"No available APKs in the selected channel among checked releases.",previewNone:"No pre-release among the latest 30",previewError:"Unable to check pre-releases",navDownloads:"Downloads",available:"Available APKs",releaseNote:"Checks the latest regular release and pre-releases among the latest 30 releases."});
Object.assign(translations.ru,{searchLabel:"Поиск приложений",searchPlaceholder:"Название или функция",found:"Найдено приложений",noMatches:"Ничего не найдено"});
Object.assign(translations.en,{searchLabel:"Find applications",searchPlaceholder:"Name or feature",found:"Applications found",noMatches:"No matches"});
const products=[
["LUMERYX","LUMERYX","media","Управление медиаколлекциями","Media collection management","M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5"],
["GALLERY BRIDGE","GALLERY-BRIDGE","media","Работа с галереями и облачными хранилищами","Gallery and cloud workflows","M3 5h18v14H3z M3 16l5-5 5 5 3-3 5 5 M16 9h.01"],
["MEDIA HUB","MEDIA-HUB","media","Единая медиатека и облачная интеграция","Media library and cloud integration","M6 19a4 4 0 0 1-1-8 7 7 0 0 1 13-1 4.5 4.5 0 0 1 0 9z"],
["ODDYN","ODDYN","analytics","Спортивная аналитика: футбол, хоккей, теннис","Sports analytics: football, hockey, tennis","M4 20V4 M4 20h17 M8 16v-5 M13 16V7 M18 16V3"],
["COLVYRA","COLVYRA","media","Управление файлами и медиаколлекциями","Files and media collections","M3 6h7l3 3h8v11H3z"]];
function stored(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
let lang=stored("vrstk-lang","ru")==="en"?"en":"ru",theme=stored("vrstk-theme","dark")==="light"?"light":"dark",filter="all",channel="all",busy=false,results=new Map(),status="releaseNote";
const t=k=>translations[lang][k];
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function link(text,url){const a=node("a","",text);a.href=url;return a}
function icon(path){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",path);svg.append(p);return svg}
function render(){
document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
document.title=lang==="ru"?"VRSTK — От вёрстки к технологиям":"VRSTK — Ideas into Technology";
document.querySelectorAll("[data-i]").forEach(el=>{el.textContent=t(el.dataset.i)});
const h=$("h1");const lines=lang==="ru"?["От вёрстки","к технологиям"]:["From layout","to technology"];h.replaceChildren(document.createTextNode(lines[0]),document.createElement("br"),document.createTextNode(lines[1]),node("span","","."));
$("#lang").textContent=lang==="ru"?"EN":"RU";$("#lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("#theme").textContent=theme==="dark"?"☀":"☾";$("#theme").setAttribute("aria-label",t(theme==="dark"?"light":"dark"));$("#refresh").disabled=busy;$("#release-note").textContent=t(status);
const grid=$("#products-grid");grid.replaceChildren();const query=$("#catalog-query");query.placeholder=t("searchPlaceholder");const terms=query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let visible=0;
for(const [name,repo,category,ru,en,path] of products){
const card=node("article","product");const ix=lang==="ru"?0:1,meta=CATALOG_INFO[repo];const hay=[name,repo,ru,en,meta?.status.join(" "),meta?.features.flat().join(" ")].join(" ").toLocaleLowerCase();card.hidden=(filter!=="all"&&filter!==category)||!terms.every(term=>hay.includes(term));if(!card.hidden)visible++;
const top=node("div","product-top"),symbol=node("div","product-icon");const img=node("img");img.src="assets/products/"+repo.toLowerCase()+".svg";img.alt="";img.width=64;img.height=64;img.addEventListener("error",()=>symbol.replaceChildren(icon(path)),{once:true});symbol.append(img);
const info=node("div");info.append(node("h3","",name),node("p","small muted","by VRSTK"));top.append(symbol,info);card.append(top,node("p","description",lang==="ru"?ru:en));if(meta)card.append(node("p","catalog-stage",meta.status[ix]));
const section=node("div","release"),r=results.get(repo),base="https://github.com/vrstk/"+repo;
for(const kind of ["stable","preview"]){const item=r?.[kind],block=node("div","channel-summary");
block.append(node("span","small muted",t(kind+"Channel")),node("p","version",item?.state==="ok"?item.tag:t(item?.state==="none"&&kind==="preview"?"previewNone":item?.state==="error"&&kind==="preview"?"previewError":item?.state||(navigator.onLine?"loading":"error")))); 
if(item?.snapshot)block.append(node("p","small muted",snapshotLabel()));
if(item?.state==="ok"&&item.assets.length){const downloads=node("div","downloads"+(kind==="preview"?" preview-downloads":""));for(const a of item.assets)downloads.append(link(a.name,a.url));block.append(downloads)}
section.append(block)}
const links=node("div","product-links");links.append(link(t("details"),repo.toLowerCase()+".html"),link(t("source"),base),link(t("release"),base+"/releases"));section.append(links);card.append(section);grid.append(card)}
$("#catalog-count").textContent=visible?t("found")+": "+visible:t("noMatches");renderDownloads();showChecked();
}
function renderDownloads(){
const grid=$("#download-grid");grid.replaceChildren();let count=0;
for(const [name,repo] of products){const r=results.get(repo);for(const kind of ["stable","preview"]){if(channel!=="all"&&channel!==kind)continue;const item=r?.[kind];if(item?.state!=="ok"||!item.assets.length)continue;
const card=node("article","product download-card");const heading=node("div","product-top");const artwork=node("img","download-icon");artwork.src="assets/products/"+repo.toLowerCase()+".svg";artwork.alt="";artwork.width=48;artwork.height=48;artwork.addEventListener("error",()=>artwork.remove(),{once:true});heading.append(artwork,node("h3","",name));card.append(node("span","small muted",t(kind+"Channel")),heading,node("p","version",item.tag));
if(item.snapshot)card.append(node("p","small muted",snapshotLabel()));
if(item.date){const d=new Date(item.date);if(!Number.isNaN(d.getTime()))card.append(node("p","small muted",d.toLocaleDateString(lang==="ru"?"ru-RU":"en-GB")))}
const downloads=node("div","downloads"+(kind==="preview"?" preview-downloads":""));for(const a of item.assets)downloads.append(link(a.name+(Number.isFinite(a.size)?" · "+(a.size/1048576).toFixed(1)+" MiB":""),a.url));card.append(downloads);const links=node("div","product-links");links.append(link(t("details"),repo.toLowerCase()+".html"));card.append(links);grid.append(card);count+=item.assets.length}}
$("#download-status").textContent=busy?t("loading"):!count?t("noDownloads")+(status==="partial"?" "+t("partial"):""):t("available")+": "+count+(status==="partial"?" · "+t("partial"):"");
}
function normalizeRelease(data,repo){
if(!data||typeof data.tag_name!=="string"||data.draft)throw Error("Invalid release");
const prefix="https://github.com/vrstk/"+repo+"/releases/download/";
const assets=(Array.isArray(data.assets)?data.assets:[]).filter(a=>a&&typeof a.name==="string"&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==="string"&&a.browser_download_url.startsWith(prefix)).map(a=>({name:a.name,url:a.browser_download_url,size:a.size}));
return {state:"ok",tag:data.tag_name,date:data.published_at,assets};
}
async function request(repo,suffix){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{const response=await fetch("https://api.github.com/repos/vrstk/"+repo+"/releases"+suffix,{headers:{Accept:"application/vnd.github+json"},signal:controller.signal});if(response.status===404&&suffix==="/latest")return null;if(!response.ok)throw Error("HTTP "+response.status);return await response.json()}finally{clearTimeout(timer)}}
const CACHE_KEY="vrstk-release-summary-v2",TTL=300000;
let checkedAt=0,fromCache=false,networkEpoch=0,recheck=false;
function readSummary(){try{const x=JSON.parse(sessionStorage.getItem(CACHE_KEY));if(!x||!Number.isFinite(x.at)||Date.now()-x.at<0||Date.now()-x.at>TTL||!Array.isArray(x.rows))return false;
for(const [,repo] of products){const row=x.rows.find(r=>r[0]===repo)?.[1];if(!row||!["stable","preview"].every(k=>["ok","none"].includes(row[k]?.state)))return false;
for(const k of ["stable","preview"]){const item=row[k];if(item.state==="ok"&&(typeof item.tag!=="string"||!Array.isArray(item.assets)||item.assets.some(a=>typeof a.name!=="string"||typeof a.url!=="string"||!a.url.startsWith("https://github.com/vrstk/"+repo+"/releases/download/")||!/\.apk$/i.test(a.name))))return false;}}
results=new Map(x.rows);checkedAt=x.at;fromCache=true;status="checked";return true}catch{return false}}
function saveSummary(){try{sessionStorage.setItem(CACHE_KEY,JSON.stringify({at:checkedAt,rows:[...results]}))}catch{}}
function fallbackRelease(repo,kind){const p=activeReleaseSnapshot.projects[repo];if(!p)return {state:"error"};const r=kind==="stable"?p.stable:p.rows.find(x=>x.prerelease);return {...(r?normalizeRelease(r,repo):{state:"none"}),snapshot:true}}
function snapshotLabel(){return (lang==="ru"?"Резервные данные от ":"Backup data from ")+activeReleaseSnapshot.date+(lang==="ru"?" · актуальность не подтверждена":" · freshness unverified")}
function showChecked(){const el=$("#checked-time");if(!el)return;el.textContent=checkedAt?(lang==="ru"?(fromCache?"Кеш · проверено: ":"Проверено: "):(fromCache?"Cached · checked: ":"Checked: "))+new Date(checkedAt).toLocaleString(lang==="ru"?"ru-RU":"en-GB"):""}
async function check(force=false){if(busy){if(force)recheck=true;return}if(!force&&navigator.onLine&&readSummary()){render();return}if(!navigator.onLine){results.clear();checkedAt=0;status="partial";render();return}busy=true;const epoch=networkEpoch;status="loading";results.clear();checkedAt=0;fromCache=false;render();let failed=false,backupRequest=null;const backup=()=>backupRequest||(backupRequest=loadReleaseSnapshot());
await Promise.all(products.map(async([,repo])=>{const output={};let listed=null;try{listed=await request(repo,"?per_page=30");if(!Array.isArray(listed))throw Error("Invalid response");const previews=listed.filter(r=>r&&r.prerelease&&!r.draft&&typeof r.tag_name==="string").sort((a,b)=>Date.parse(b.published_at||b.created_at||0)-Date.parse(a.published_at||a.created_at||0));output.preview=previews.length?normalizeRelease(previews[0],repo):{state:"none"}}catch{failed=true;await backup();output.preview=fallbackRelease(repo,"preview")}
try{const data=await request(repo,"/latest");if(data?.prerelease)throw Error("Unexpected prerelease");output.stable=data?normalizeRelease(data,repo):{state:"none"}}catch{failed=true;await backup();output.stable=fallbackRelease(repo,"stable")}if(epoch===networkEpoch&&navigator.onLine)results.set(repo,output)}));busy=false;if(epoch!==networkEpoch||!navigator.onLine){results.clear();checkedAt=0;status="partial"}else{status=failed?"partial":"checked";checkedAt=failed?0:Date.now();if(!failed)saveSummary()}render();if(recheck){recheck=false;if(navigator.onLine)check(true)}
}
window.addEventListener("offline",()=>{networkEpoch++;results.clear();checkedAt=0;status="partial";render()});
window.addEventListener("online",()=>check(true));
document.querySelectorAll("[data-channel]").forEach(b=>b.addEventListener("click",()=>{channel=b.dataset.channel;document.querySelectorAll("[data-channel]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderDownloads()}));
$("#lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";store("vrstk-lang",lang);render()});
$("#theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";store("vrstk-theme",theme);render()});
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));render()}));
$("#catalog-query").addEventListener("input",render);$("#refresh").addEventListener("click",()=>check(true));$("#year").textContent=new Date().getFullYear();render();check();
