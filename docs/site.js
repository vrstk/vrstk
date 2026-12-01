"use strict";
const $=s=>document.querySelector(s);
const translations={
  "ru": {
    "skip": "К содержанию",
    "navProducts": "VRSTK WORK",
    "navAbout": "О студии",
    "headline": "Твой график. Твоё время. Твои деньги.",
    "intro": "Календарь смен, учёт рабочих часов, расчёт заработка и личные финансы — в одном приложении.",
    "openWork": "Открыть VRSTK WORK",
    "browse": "Возможности",
    "heroNote": "Бесплатно · Без регистрации",
    "features": "Возможности VRSTK WORK",
    "workSchedule": "Календарь смен",
    "workScheduleDesc": "Графики 2/2, 3/3, 5/2 и свои циклы. Настраивайте отдельные смены.",
    "workTime": "Рабочее время",
    "workTimeDesc": "Учитывайте часы, перерывы, ночные смены и переработки.",
    "workPay": "Заработок и финансы",
    "workPayDesc": "Оценивайте заработок, записывайте выплаты и авансы.",
    "workReports": "Отчёты и профили",
    "workReportsDesc": "Ведите несколько рабочих профилей, экспортируйте отчёты и резервные копии.",
    "workNotice": "Веб-версия работает бесплатно, без регистрации. Android-приложение ещё не выпущено.",
    "installTitle": "Как пользоваться на телефоне?",
    "installText": "Откройте VRSTK WORK в браузере. Если браузер поддерживает установку веб-приложений, используйте его меню «Установить приложение» или «Добавить на главный экран».",
    "privacyTitle": "Где хранятся мои данные?",
    "privacyText": "Введённые рабочие и финансовые данные сохраняются локально в браузере. Делайте резервные копии в настройках WORK: очистка данных браузера может удалить записи.",
    "estimate": "Расчёт заработка ориентировочный и не заменяет расчётный лист работодателя.",
    "aboutTitle": "От вёрстки к технологиям.",
    "aboutText": "VRSTK — независимая технологическая студия. Название возникло из согласных букв слова «вёрстка»: ВРСТК → VRSTK. Создаём практичные цифровые продукты для работы, бизнеса и повседневной жизни.",
    "footer": "Независимая технологическая студия",
    "light": "Светлая тема",
    "dark": "Тёмная тема"
  },
  "en": {
    "skip": "Skip to content",
    "navProducts": "VRSTK WORK",
    "navAbout": "About",
    "headline": "Your schedule. Your time. Your earnings.",
    "intro": "Shift calendar, working hours, earnings estimates and personal finances — in one app.",
    "openWork": "Open VRSTK WORK",
    "browse": "Features",
    "heroNote": "Free · No account required",
    "features": "VRSTK WORK features",
    "workSchedule": "Shift calendar",
    "workScheduleDesc": "2/2, 3/3, 5/2 and custom cycles. Edit individual shifts.",
    "workTime": "Working hours",
    "workTimeDesc": "Track hours, breaks, night shifts and overtime.",
    "workPay": "Earnings and finances",
    "workPayDesc": "Estimate earnings and record payments and advances.",
    "workReports": "Reports and profiles",
    "workReportsDesc": "Manage multiple work profiles, export reports and backups.",
    "workNotice": "The web version is free and requires no account. The Android app is not released yet.",
    "installTitle": "How do I use it on my phone?",
    "installText": "Open VRSTK WORK in your browser. If your browser supports web app installation, choose Install app or Add to home screen from its menu.",
    "privacyTitle": "Where is my data stored?",
    "privacyText": "Your entered work and financial data is stored locally in the browser. Make backups in WORK settings: clearing browser data may erase your records.",
    "estimate": "Earnings estimates are approximate and do not replace an employer payslip.",
    "aboutTitle": "From layout to technology.",
    "aboutText": "VRSTK is an independent technology studio. Its name comes from the consonants of the Russian word for layout: ВРСТК → VRSTK. We build practical products for work, business and everyday life.",
    "footer": "Independent technology studio",
    "light": "Light theme",
    "dark": "Dark theme"
  }
};
function stored(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
let lang=stored("vrstk-lang","ru")==="en"?"en":"ru",theme=stored("vrstk-theme","dark")==="light"?"light":"dark";
function render(){
 document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;
 document.title=lang==="ru"?"VRSTK — Календарь смен и заработок":"VRSTK — Shift calendar and earnings";
 document.querySelectorAll("[data-i]").forEach(el=>{el.textContent=translations[lang][el.dataset.i]});
 $("#lang").textContent=lang==="ru"?"EN":"RU";$("#lang").setAttribute("aria-label",lang==="ru"?"English":"Русский");$("#theme").textContent=theme==="dark"?"☀":"☾";$("#theme").setAttribute("aria-label",translations[lang][theme==="dark"?"light":"dark"]);
}
$("#lang").addEventListener("click",()=>{lang=lang==="ru"?"en":"ru";store("vrstk-lang",lang);render()});
$("#theme").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";store("vrstk-theme",theme);render()});
$("#year").textContent=new Date().getFullYear();render();
