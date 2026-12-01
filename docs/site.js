"use strict";
const $=s=>document.querySelector(s);
const translations={
  "ru": {
    "skip": "К содержанию",
    "navProducts": "Продукты",
    "navDownloads": "Загрузки",
    "navServices": "Услуги",
    "navAbout": "О бренде",
    "headline": "От вёрстки к технологиям.",
    "intro": "Создаём практичные цифровые продукты для работы, бизнеса и повседневной жизни.",
    "openWork": "Открыть VRSTK WORK →",
    "browse": "О продукте ↓",
    "workStage": "Веб-версия доступна · Android готовится",
    "workIntro": "Твой график. Твоё время. Твои деньги. Бесплатный календарь, расчёт заработка, финансовый журнал и отчёты.",
    "calendarLink": "Открыть бесплатный календарь смен →",
    "workSchedule": "Календарь смен",
    "workScheduleDesc": "Графики 2/2, 3/3, 5/2 и произвольные циклы. Индивидуальные смены и шаблоны.",
    "workTime": "Рабочее время",
    "workTimeDesc": "Учёт часов, перерывов, ночных смен и переработок.",
    "workPay": "Прогноз заработка",
    "workPayDesc": "Настраиваемая ставка и доплаты. Ориентировочный расчёт, не расчётный лист работодателя.",
    "workNotice": "Веб-версия работает бесплатно, без регистрации. Android-приложение ещё не выпущено.",
    "downloadsTitle": "Центр загрузок",
    "downloadsDesc": "Официальные версии продуктов VRSTK.",
    "downloadWeb": "Веб-приложение доступно бесплатно, без регистрации.",
    "downloadAndroid": "Android: APK ещё не опубликован. Ссылка появится после официального выпуска.",
    "aboutTitle": "Всё началось с вёрстки.",
    "aboutText": "VRSTK — согласные буквы слова «вёрстка». От макетов Figma и веб-интерфейсов — к собственной экосистеме практичных цифровых продуктов.",
    "aboutPrinciples": "Понятные интерфейсы. Практичная автоматизация. Проверяемые результаты.",
    "more": "Открыть репозиторий бренда ↗",
    "servicesTitle": "Направления студии",
    "servicesIntro": "Развиваем собственные продукты и готовим услуги для бизнеса.",
    "serviceWeb": "Адаптивные сайты, лендинги и веб-приложения.",
    "serviceApps": "Практичные Android-приложения и утилиты.",
    "serviceAutomation": "Автоматизация повторяющихся процессов и обработка данных.",
    "servicesNotice": "Коммерческие предложения, цены и канал связи готовятся. Сейчас наш главный продукт — VRSTK WORK.",
    "github": "Репозиторий VRSTK ↗",
    "light": "Светлая тема",
    "dark": "Тёмная тема"
  },
  "en": {
    "skip": "Skip to content",
    "navProducts": "Products",
    "navDownloads": "Downloads",
    "navServices": "Services",
    "navAbout": "About",
    "headline": "From layout to technology.",
    "intro": "We build practical digital products for work, business and everyday life.",
    "openWork": "Open VRSTK WORK →",
    "browse": "About the product ↓",
    "workStage": "Web version available · Android planned",
    "workIntro": "Your schedule. Your time. Your earnings. Free shift calendar, earnings calculator, financial journal and reports.",
    "calendarLink": "Open free shift calendar →",
    "workSchedule": "Shift calendar",
    "workScheduleDesc": "2/2, 3/3, 5/2 and custom cycles. Individual shifts and templates.",
    "workTime": "Working hours",
    "workTimeDesc": "Track hours, breaks, night shifts and overtime.",
    "workPay": "Earnings estimate",
    "workPayDesc": "Configurable rates and extra pay. An estimate, not an employer payslip.",
    "workNotice": "The web version is free and requires no account. The Android app is not released yet.",
    "downloadsTitle": "Download center",
    "downloadsDesc": "Official versions of VRSTK products.",
    "downloadWeb": "The web app is free and requires no account.",
    "downloadAndroid": "Android: no APK has been published yet. A link will appear after the official release.",
    "aboutTitle": "It started with web layout.",
    "aboutText": "VRSTK comes from the consonants of the Russian word for layout. From Figma designs and web interfaces to our own ecosystem of practical digital products.",
    "aboutPrinciples": "Clear interfaces. Practical automation. Verifiable results.",
    "more": "Explore the brand repository ↗",
    "servicesTitle": "Studio capabilities",
    "servicesIntro": "We build our own products and are preparing services for businesses.",
    "serviceWeb": "Responsive websites, landing pages and web applications.",
    "serviceApps": "Practical Android apps and utilities.",
    "serviceAutomation": "Automation of repetitive workflows and data processing.",
    "servicesNotice": "Commercial offers, pricing and contact options are in preparation. Our main product is VRSTK WORK.",
    "github": "VRSTK repository ↗",
    "light": "Light theme",
    "dark": "Dark theme"
  }
};
function stored(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
let lang=stored("vrstk-lang","ru")==="en"?"en":"ru",theme=stored("vrstk-theme","dark")==="light"?"light":"dark";
function render(){
 document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
 document.title=lang==="ru"?"VRSTK — От вёрстки к технологиям":"VRSTK — Ideas into Technology";
 document.querySelectorAll("[data-i]").forEach(el=>{el.textContent=translations[lang][el.dataset.i]});
 const h=$("h1"),lines=lang==="ru"?["От вёрстки","к технологиям"]:["From layout","to technology"],dot=document.createElement("span");dot.textContent=".";h.replaceChildren(document.createTextNode(lines[0]),document.createElement("br"),document.createTextNode(lines[1]),dot);
 $("#lang").textContent=lang==="ru"?"EN":"RU";$("#lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("#theme").textContent=theme==="dark"?"☀":"☾";$("#theme").setAttribute("aria-label",translations[lang][theme==="dark"?"light":"dark"]);
}
$("#lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";store("vrstk-lang",lang);render()});
$("#theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";store("vrstk-theme",theme);render()});
$("#year").textContent=new Date().getFullYear();render();
