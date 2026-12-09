/* Partner pages (/partners, /partners/policy): English + Uzbek.
   English stays in the HTML. Uzbek comes from here (header, footer, the notices from /api) and from the
   page's own <template id="pl-uz"> (the main content), swapped in when the visitor picks O'zbek.
   Same language setting as the rest of the site (localStorage "uzleeder_lang", or ?lang=); only en/uz here —
   visitors who chose Russian, Farsi or Arabic elsewhere see English. Uzbek is written in the old spelling;
   /uz-latin.js shows it in the new alphabet. Pages listen for the "pl:lang" event to re-render their own parts. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;

  var UZ = {
    skip: "Kontentga o'tish",
    nav_services: "Xizmatlar", nav_work: "Ishlar", nav_team: "Jamoa", nav_startups: "Startaplar", nav_partners: "Hamkorlar", nav_about: "Haqida",
    nav_contact: "Aloqa", nav_track: "Arizani kuzatish", nav_apply: "Ariza berish",
    foot_home: "Bosh sahifa", foot_policy: "Siyosat", foot_apply: "Ariza berish",
    foot_small: "SALAAM NEW ERA. · © 2026 UzLeeder · Toshkent", foot_small_policy: "uzleeder.uz · © 2026 UzLeeder · Toshkent",
    theme: "Yorug' va qorong'i mavzuni almashtirish", lang: "Tilni tanlash",
    // partners.js — notices and the availability line
    n_version: "<b>{v}</b>-versiya. Oddiy tildagi qisqacha bayon; yakuniy matn tegishli yurisdiksiya va haqiqiy huquqiy munosabat uchun ko'rib chiqilishi kerak. " +
      "Ushbu bildirishnomalarni tasdiqlash universal elektron imzo ham, keng qamrovli maxfiylik shartnomasi ham emas.",
    n_full: "To'liq qoidalar <a href=\"/partners/policy\">UzLeeder hamkorlik dasturi siyosati</a>da ({v}-versiya). Quyidagi shartlar uning qisqacha mazmuni.",
    n_conditions: "Hamkorlik shartlari", n_privacy: "Maxfiylik bildirishnomasi",
    n_org: "Mas'ul tashkilot", n_org_none: "Hali sozlanmagan — sozlanmaguncha arizalar yopiq",
    n_contact: "Maxfiylik bo'yicha aloqa", n_contact_none: "Hali sozlanmagan",
    n_keep: "Yopilgan arizalar saqlanadi", n_keep_days: "{d} kun, so'ng o'chiriladi (hujjatlashtirilgan qonuniy saqlash talabi bo'lmasa)",
    n_open: "Arizalar qabul qilinmoqda — beshta qisqa qadam, taxminan 10 daqiqa.",
    n_closed: "Arizalar hali ochilmagan. Ariza shaklini oldindan ko'rishingiz mumkin; dastur tafsilotlari yakunlangach, yuborish imkoniyati ochiladi.",
    n_fail: "Bildirishnomalarni yuklab bo'lmadi. Iltimos, sahifani yangilang."
  };

  // the notices served by /api (api/_lib/partner-notices.json), by English title. A translation is used only
  // while the English text still starts the same way — if the notices are edited, English shows until this is updated.
  var NOTICES = {
    "Honest representation": ["Halol taqdimot", "Provide accurate skills", "Ko'nikmalaringiz, tajribangiz, portfoliongiz va vakolatingiz haqida aniq ma'lumot bering. Jiddiy noto'g'ri ma'lumot amaldagi shartnomalar va qonunga muvofiq rad etish yoki munosabatni tugatishga olib kelishi mumkin."],
    "Qualification": ["Malaka", "An application is a request", "Ariza — bu so'rov, hamkor maqomi emas. Ko'rib chiqish tegishli dalillar, aniqlashtirishlar, suhbatlar yoki mutanosib va tushuntirilgan amaliy baholashni o'z ichiga olishi mumkin. Avtomatik tasdiqlash ham, qarorning qat'iy muddati ham yo'q."],
    "Qualification pathways": ["Malaka yo'llari", "Qualification uses Path A", "Malaka A yo'li (UzLeeder tayinlagan loyiha: yozma topshiriq, qabul mezonlari, haq to'lash va IP shartlari ish boshlanishidan oldin kelishiladi) yoki B yo'li (siz taklif qilgan mustaqil loyiha; alohida yozma shartnomada boshqacha ko'rsatilmagan bo'lsa, egalik sizda qoladi) orqali o'tkaziladi. Mezonlar ish boshlanishidan oldin ma'lum qilinadi."],
    "Confidentiality": ["Maxfiylik", "Protect authorized non-public", "Sizga ruxsat etilgan, ommaga oshkor qilinmagan mahsulot rejalari, hujjatlar, kirish ma'lumotlari, mijozlar haqidagi ma'lumotlar, kod va muhokamalarni himoya qiling. Ommaviy ma'lumotlar, mustaqil ishlab chiqilgan ishlar, qonuniy olingan ma'lumotlar va qonun talab qilgan oshkor qilishlar bundan mustasno. Alohida maxfiylik shartnomasi talab qilinishi mumkin; ushbu tasdiq keng qamrovli NDA emas."],
    "Intellectual property": ["Intellektual mulk", "Existing work remains", "Mavjud ishlar avvalgi egaligida qoladi. Yangi ishlarning egaligi va ulardan foydalanish tartibi alohida kelishilishi kerak. Sinov boshlanishidan oldin doira, mavjud IP, natijalar, ruxsat etilgan foydalanish, egalik yoki litsenziyalash, haq to'lanadigan yoki to'lanmaydigan maqom, maxfiylik, qabul mezonlari va tugatish shartlarini kelishib oling. Sinovlar katta hajmdagi haq to'lanmaydigan ishlab chiqarish ishini yashirmasligi kerak."],
    "Data protection": ["Ma'lumotlarni himoya qilish", "Use personal and business data", "Shaxsiy va biznes ma'lumotlaridan faqat ruxsat etilgan maqsadlarda, minimal zarur kirish huquqi bilan, xavfsiz saqlash va uzatish orqali foydalaning. Ruxsatsiz ularni ulashmang va tashqi vositalarga kiritmang. Ma'lumot oshkor bo'lganidan shubha qilsangiz, darhol xabar bering. Kirish huquqi tugagach, qonuniy saqlash talablarini hisobga olgan holda ma'lumotlarni qaytaring yoki o'chiring."],
    "Security and access": ["Xavfsizlik va kirish", "Do not share credentials", "Kirish ma'lumotlarini ulashmang, himoya choralarini chetlab o'tmang, aloqasi yo'q loyihalarga kirmang, cheklangan ma'lumotlarni eksport qilmang, ruxsatsiz dasturlar yoki integratsiyalarni o'rnatmang va shaxsiy ma'lumotlarni e'lon qilmang. Tasdiqning o'zi hech qanday loyiha, repozitoriy, production, moliyaviy yoki ma'muriy kirish huquqini bermaydi."],
    "Professional conduct": ["Professional xulq", "Communicate respectfully", "Hurmat bilan muloqot qiling, ishni ishonchli topshiring, fikr-mulohazaga to'g'ri javob bering va bajarilmay qolgan majburiyatlar haqida o'z vaqtida xabar bering. Ta'qib, kamsitish, sabotaj, firibgarlik va resurslardan noto'g'ri foydalanish taqiqlanadi."],
    "Compensation and equity": ["Haq to'lash va ulush", "Participation is not automatically paid", "Ishtirok uchun avtomatik ravishda haq to'lanmaydi va u ulush (equity) bermaydi. Ish boshlanishidan oldin haq to'lash, xarajatlar, to'lov bosqichlari va har qanday ulushni alohida hujjatlashtiring. Haq to'lanmaydigan ishni qabul qilishdan oldin oshkor qiling va uning qonuniyligini amaldagi mehnat va shartnoma qoidalariga ko'ra baholang."],
    "No guaranteed outcomes": ["Kafolatlangan natija yo'q", "Application or acceptance", "Ariza berish yoki qabul qilinish ishga joylashish, daromad, investitsiya, moliyalashtirish, ulush, topshiriqlar, doimiy lavozim, ommaviy qo'llab-quvvatlash, martaba o'sishi yoki tijoriy muvaffaqiyatni kafolatlamaydi."],
    "Suspension and termination": ["To'xtatish va tugatish", "Applications may be declined", "Arizalar rad etilishi, munosabatlar esa qayd etilgan sabab bilan to'xtatilishi yoki tugatilishi mumkin. Imkon qadar arizachilar bahsli faktlarni dastur aloqasi orqali aniqlashtirishi mumkin. Xavfsizlik uchun kirish huquqi darhol cheklanishi mumkin. Yozuvlar saqlash siyosati va amaldagi shartnomalarga muvofiq saqlanadi. Voz kechib bo'lmaydigan qonuniy huquqlar o'z kuchida qoladi."],
    "Review required": ["Ko'rib chiqish talab etiladi", "This plain-language program wording", "Dasturning ushbu oddiy tildagi matni arizalar ochilishidan oldin haqiqiy huquqiy munosabat va tegishli yurisdiksiya uchun ko'rib chiqilishi kerak. Belgilash katakchasi — bu tasdiq, hamma joyda huquqiy jihatdan yetarli elektron imzo ekanligi haqidagi da'vo emas."],
    "Information and purpose": ["Ma'lumotlar va maqsad", "We collect the application fields", "Hamkorlarni baholash, ular bilan bog'lanish va ularni boshqarish uchun ariza maydonlari, dalil havolalari, yozishmalar, baholash uchun topshirilgan ishlar, bildirishnomalar tasdiqlari, qarorlar va onboarding yozuvlarini yig'amiz. Shaxsni tasdiqlovchi raqamlar, parollar, moliyaviy kirish ma'lumotlari, uy manzili yoki keraksiz maxfiy ma'lumotlarni yubormang. Ariza mazmuni analitikaga yuborilmaydi va aloqasi yo'q marketing uchun ishlatilmaydi."],
    "Access and providers": ["Kirish va xizmat ko'rsatuvchilar", "The authorized UzLeeder administrator", "Arizalarni vakolatli UzLeeder administratori ko'rib chiqadi. Arizachilar faqat o'zlariga ruxsat etilgan yozuvlarni ko'radi. Yozuvlarni Vercel hostingi va yopiq Blob xotirasi qayta ishlaydi; hosting xalqaro qayta ishlashni o'z ichiga olishi mumkin. Telegram bildirishnomalari sozlangan bo'lsa, ko'rib chiquvchilar ariza mazmunini emas, faqat ariza raqamini oladi. Arizachilarga avtomatik email yuborish va'da qilinmaydi."],
    "Retention": ["Saqlash muddati", "Declined, withdrawn, closed", "Rad etilgan, qaytarib olingan, yopilgan va tugatilgan munosabatlar sozlangan saqlash muddatidan so'ng, ularning yopiq audit nusxalari bilan birga o'chiriladi. Ochiq arizalar va faol hamkorliklar ko'rib chiqish yoki munosabat davomida saqlanadi va vaqti-vaqti bilan qayta ko'rib chiqilishi kerak. Hujjatlashtirilgan qonuniy saqlash talabi o'chirishni kechiktirishi mumkin; uning sababi va tugash sanasi bo'lishi shart. Yopilgan arizalar sukut bo'yicha cheksiz saqlanmaydi."],
    "Your requests": ["Sizning so'rovlaringiz", "Contact the configured responsible", "Tegishli hollarda ma'lumotlaringizga kirish, ularni tuzatish yoki o'chirishni so'rash uchun quyida ko'rsatilgan aloqa orqali mas'ul tashkilotga murojaat qiling. Shaxsiy ariza bo'limingizda tuzatishlar yuborishingiz, arizani qaytarib olishingiz yoki o'chirishni so'rashingiz mumkin. So'rov sizga tegishli ekanini tekshirishimiz va amaldagi saqlash majburiyatlarini hisobga olishimiz mumkin."],
    "Security and disclosure": ["Xavfsizlik va oshkor qilish", "Private access keys", "Kirishni yopiq kirish kalitlari, server tomonidagi ruxsatlar va audit yozuvlari himoya qiladi. Ma'lumot oshkor bo'lganidan shubha qilsangiz, dastur aloqasi orqali xabar bering; kirish huquqi bekor qilinishi, hodisalar esa talabga ko'ra baholanishi, cheklanishi va xabar qilinishi mumkin. Qonun talab qilganda ma'lumotlar oshkor qilinishi mumkin. Biror maxfiylik qonuni bo'yicha sertifikat yoki muvofiqlik haqida da'vo qilinmaydi."]
  };

  var lang = (function () {
    var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1], s;
    try { s = localStorage.getItem("uzleeder_lang"); } catch (e) {}
    return (q || s) === "uz" ? "uz" : "en";
  })();
  var shown = "en";                                           // what the HTML holds right now
  var main = d.getElementById("main"), tpl = d.getElementById("pl-uz"), mainEn = null;
  var titleEn = d.title, descEl = d.querySelector('meta[name="description"]'), descEn = descEl ? descEl.content : "";

  // t("key", "English") — the Uzbek text when the page is in Uzbek, otherwise the English given
  function t(k, en, vars) {
    var s = lang === "uz" && UZ[k] != null ? UZ[k] : en;
    if (vars) for (var v in vars) s = s.split("{" + v + "}").join(vars[v]);
    return s;
  }
  function notice(title, text) {
    var n = NOTICES[title];
    return lang === "uz" && n && String(text).indexOf(n[1]) === 0 ? [n[0], n[2]] : [title, text];
  }

  /* ---------- the EN/UZ switch, next to the theme button ---------- */
  var wrap = d.createElement("div");
  wrap.className = "lang"; wrap.id = "langWrap";
  wrap.innerHTML = '<button class="lang-btn" id="langBtn" type="button" aria-haspopup="true" aria-expanded="false">' +
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>' +
    '<span id="langLabel">EN</span><svg class="ico chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
    '<div class="lang-menu" role="menu" aria-label="Language">' +
    '<button type="button" class="lang-opt" data-lang="en" role="menuitemradio" lang="en">English</button>' +
    '<button type="button" class="lang-opt" data-lang="uz" role="menuitemradio" lang="uz">O\'zbek</button></div>';
  var tools = d.querySelector(".nav-tools"), themeBtn = d.getElementById("themeToggle");
  if (tools) tools.insertBefore(wrap, themeBtn || tools.firstChild);
  var btn = wrap.querySelector(".lang-btn");
  function setOpen(o) { wrap.classList.toggle("open", o); btn.setAttribute("aria-expanded", o ? "true" : "false"); }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(!wrap.classList.contains("open")); });
  d.addEventListener("click", function (e) { if (!wrap.contains(e.target)) setOpen(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && wrap.classList.contains("open")) { setOpen(false); btn.focus(); } });
  Array.prototype.forEach.call(wrap.querySelectorAll(".lang-opt"), function (o) {
    o.addEventListener("click", function () {
      lang = o.getAttribute("data-lang");
      try { localStorage.setItem("uzleeder_lang", lang); } catch (e) {}
      setOpen(false); apply(); btn.focus();
    });
  });

  function apply() {
    root.setAttribute("lang", lang);                          // first: /uz-latin.js converts only Uzbek pages
    Array.prototype.forEach.call(d.querySelectorAll("[data-i18n]"), function (el) {
      var k = el.getAttribute("data-i18n");
      if (el.__en == null) el.__en = el.innerHTML;
      el.innerHTML = lang === "uz" && UZ[k] != null ? UZ[k] : el.__en;
    });
    Array.prototype.forEach.call(d.querySelectorAll("[data-i18n-label]"), function (el) {
      var k = el.getAttribute("data-i18n-label");
      if (el.__enLabel == null) el.__enLabel = el.getAttribute("aria-label") || "";
      el.setAttribute("aria-label", lang === "uz" && UZ[k] ? UZ[k] : el.__enLabel);
    });
    btn.setAttribute("aria-label", t("lang", "Select language"));
    // the page's main content: English from the HTML, Uzbek from <template id="pl-uz">
    if (main && tpl && lang !== shown) {
      if (mainEn == null) mainEn = main.innerHTML;
      main.innerHTML = lang === "uz" ? tpl.innerHTML : mainEn;
      shown = lang;
      // print buttons inside the swapped content are new elements: wire them to the print dialog again
      Array.prototype.forEach.call(main.querySelectorAll("[data-print]"), function (b) {
        b.addEventListener("click", function () { if (window.PrintKit) window.PrintKit.open(); else window.print(); });
      });
    }
    d.title = lang === "uz" && tpl && tpl.getAttribute("data-title") ? tpl.getAttribute("data-title") : titleEn;
    if (descEl) descEl.content = lang === "uz" && tpl && tpl.getAttribute("data-desc") ? tpl.getAttribute("data-desc") : descEn;
    d.getElementById("langLabel").textContent = lang.toUpperCase();
    Array.prototype.forEach.call(wrap.querySelectorAll(".lang-opt"), function (o) {
      var on = o.getAttribute("data-lang") === lang;
      o.classList.toggle("active", on); o.setAttribute("aria-checked", on ? "true" : "false");
    });
    d.dispatchEvent(new CustomEvent("pl:lang", { detail: { lang: lang } }));
  }

  window.PL = { t: t, notice: notice, get lang() { return lang; } };
  apply();
})();
