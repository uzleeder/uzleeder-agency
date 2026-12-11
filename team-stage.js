/* Team stage (/team): the teammates are frames stacked one under another, like a design prototype. The stage
   stays pinned while you scroll, and scrolling moves the frames up through it: the next teammate's frame
   rises in, its huge name and portrait (or logo) moving at their own speeds. When scrolling stops it settles
   on the nearest teammate. Name tabs, arrows and the "next" card scroll the page to a teammate. Full screen: the frame fills the window.
   Built from the team cards already on the page (static HTML, or the Control Center list that script.js
   renders), so it follows the CMS and the language switch; the cards stay in the DOM for no-JS and search. */
(function () {
  "use strict";
  var d = document, sec = d.getElementById("team");
  if (!sec) return;
  var head = sec.querySelector(".sec-head");
  if (!head) return;

  var STR = {
    en: { react: "Tap to get a reaction from", next: "Meet the next teammate", prev: "Previous teammate", nextBtn: "Next teammate", label: "Team", human: "Human", tabs: "Teammates", hint: "Scroll" },
    uz: { react: "Reaksiyasini ko‘ring:", next: "Keyingi jamoadosh bilan tanishing", prev: "Oldingi jamoadosh", nextBtn: "Keyingi jamoadosh", label: "Jamoa", human: "Inson", tabs: "Jamoadoshlar", hint: "Aylantiring" },
    ru: { react: "Вызвать реакцию:", next: "Следующий в команде", prev: "Предыдущий участник", nextBtn: "Следующий участник", label: "Команда", human: "Человек", tabs: "Участники", hint: "Листайте" },
    fa: { react: "واکنش بگیرید از", next: "آشنایی با هم‌تیمی بعدی", prev: "هم‌تیمی قبلی", nextBtn: "هم‌تیمی بعدی", label: "تیم", human: "انسان", tabs: "هم‌تیمی‌ها", hint: "اسکرول" },
    ar: { react: "استدرج رد فعل من", next: "تعرّف على زميل الفريق التالي", prev: "الزميل السابق", nextBtn: "الزميل التالي", label: "الفريق", human: "إنسان", tabs: "أعضاء الفريق", hint: "مرّر" }
  };
  var lang = function () { var l = (d.documentElement.getAttribute("lang") || "en").slice(0, 2); return STR[l] ? l : "en"; };
  var s = function (k) { return STR[lang()][k]; };
  // a stage colour per teammate (deep enough for white text); unknown names take one from the rotation
  // each AI teammate's signature colour comes from its role in the UzLeeder 12-robot ability system (Dec 2026)
  var COLORS = { max: "#1f4fd6", chatgpt: "#1d63c4", codex: "#2e8a20", "claude code": "#c2651c", perplexity: "#7334c4", gemini: "#3d55b8",
    elevenlabs: "#0f7f99", higgsfield: "#b0268c", claude: "#a37c0d", cursor: "#4f5d70", n8n: "#b3202e", midjourney: "#1d8a44", notebooklm: "#4a3fb8" };
  // the role each AI teammate plays, and its motto
  var ROLE_OF = { chatgpt: "explorer", codex: "developer", "claude code": "strategist", perplexity: "analyst", gemini: "innovator", elevenlabs: "communicator",
    higgsfield: "artist", claude: "traveler", cursor: "builder", n8n: "guardian", midjourney: "creative", notebooklm: "scholar" };
  var ROLES = {
    en: { explorer: ["The Explorer", "Navigate. Discover."], developer: ["The Developer", "Code. Build."], strategist: ["The Strategist", "Plan. Optimize."],
      analyst: ["The Analyst", "Analyze. Predict."], innovator: ["The Innovator", "Create. Inspire."], communicator: ["The Communicator", "Connect. Engage."],
      artist: ["The Artist", "Design. Imagine."], traveler: ["The Traveler", "Explore. Travel."], builder: ["The Builder", "Construct. Scale."],
      guardian: ["The Guardian", "Protect. Secure."], creative: ["The Creative", "Express. Entertain."], scholar: ["The Scholar", "Learn. Teach."] },
    uz: { explorer: ["Kashfiyotchi", "Yo‘l topadi. Kashf etadi."], developer: ["Dasturchi", "Kod yozadi. Quradi."], strategist: ["Strateg", "Rejalashtiradi. Takomillashtiradi."],
      analyst: ["Tahlilchi", "Tahlil qiladi. Bashorat qiladi."], innovator: ["Innovator", "Yaratadi. Ilhomlantiradi."], communicator: ["Muloqotchi", "Bog‘laydi. Jalb qiladi."],
      artist: ["Rassom", "Dizayn qiladi. Tasavvur qiladi."], traveler: ["Sayyoh", "O‘rganadi. Sayohat qiladi."], builder: ["Quruvchi", "Quradi. Kengaytiradi."],
      guardian: ["Himoyachi", "Himoya qiladi. Xavfsiz saqlaydi."], creative: ["Ijodkor", "Ifoda etadi. Quvontiradi."], scholar: ["Olim", "O‘rganadi. O‘rgatadi."] },
    ru: { explorer: ["Исследователь", "Ориентируется. Открывает."], developer: ["Разработчик", "Пишет код. Строит."], strategist: ["Стратег", "Планирует. Оптимизирует."],
      analyst: ["Аналитик", "Анализирует. Прогнозирует."], innovator: ["Новатор", "Создаёт. Вдохновляет."], communicator: ["Коммуникатор", "Связывает. Вовлекает."],
      artist: ["Художник", "Проектирует. Воображает."], traveler: ["Путешественник", "Исследует. Путешествует."], builder: ["Строитель", "Строит. Масштабирует."],
      guardian: ["Страж", "Защищает. Охраняет."], creative: ["Творец", "Выражает. Развлекает."], scholar: ["Учёный", "Учится. Учит."] },
    fa: { explorer: ["کاوشگر", "مسیریابی. کشف."], developer: ["توسعه‌دهنده", "کدنویسی. ساختن."], strategist: ["استراتژیست", "برنامه‌ریزی. بهینه‌سازی."],
      analyst: ["تحلیلگر", "تحلیل. پیش‌بینی."], innovator: ["نوآور", "خلق. الهام‌بخشی."], communicator: ["ارتباط‌گر", "ارتباط. تعامل."],
      artist: ["هنرمند", "طراحی. تخیل."], traveler: ["مسافر", "کاوش. سفر."], builder: ["سازنده", "ساخت. گسترش."],
      guardian: ["نگهبان", "محافظت. ایمنی."], creative: ["خلاق", "بیان. سرگرمی."], scholar: ["دانشمند", "یادگیری. آموزش."] },
    ar: { explorer: ["المستكشف", "يرشد. يكتشف."], developer: ["المطوّر", "يبرمج. يبني."], strategist: ["الاستراتيجي", "يخطط. يحسّن."],
      analyst: ["المحلّل", "يحلّل. يتنبأ."], innovator: ["المبتكر", "يبدع. يُلهم."], communicator: ["المتواصل", "يربط. يشارك."],
      artist: ["الفنان", "يصمّم. يتخيّل."], traveler: ["الرحّالة", "يستكشف. يسافر."], builder: ["البنّاء", "يبني. يوسّع."],
      guardian: ["الحارس", "يحمي. يؤمّن."], creative: ["المبدع", "يعبّر. يُمتع."], scholar: ["العالِم", "يتعلّم. يعلّم."] }
  };
  function roleOf(m) { var r = !m.human && ROLE_OF[m.name.toLowerCase()]; return r ? ROLES[lang()][r] : null; }
  var ROT = ["#1f4fd6", "#0e7a5c", "#c45a2c", "#4a3d8c", "#11696d", "#b8335a", "#5f7f1f"];
  // Row-major sprite order, with logo centers and optional widths as percentages of each tile.
  var ARTWORK = [
    ["chatgpt", 59, 70], ["claude code", 57, 70], ["codex", 56, 69], ["claude", 57, 71],
    ["gemini", 59, 66], ["perplexity", 57, 66], ["cursor", 56, 66], ["higgsfield", 56, 65],
    ["midjourney", 54, 67], ["elevenlabs", 55, 65], ["notebooklm", 30.5, 38.2, 5, " earpiece"], ["n8n", 56, 65]
  ];
  var HEAD_CUTS = [59, 56, 55, 55, 53, 53, 54, 54, 58, 54, 54, 55];
  // Legs, in sprite pixels of each 384×341 tile: left edge, the gap between the legs, right edge, hip line.
  // The legs are cut out of the picture so they can step; everything else stays one piece.
  var LEGS = [[148, 207, 266, 284], [147, 200, 256, 292], [140, 198, 257, 288], [146, 199, 259, 298], [151, 208, 263, 278], [145, 201, 259, 286],
    [142, 198, 255, 286], [142, 198, 256, 286], [145, 199, 256, 300], [143, 197, 255, 280], [142, 198, 256, 290], [143, 198, 256, 284]];
  // Eye centers in sprite pixels, in row-major tile order.
  var EYES = [
    [[214.5, 137.5], [258.5, 140]], [[202.5, 132], [244, 135]], [[203, 132], [245, 134.5]], [[200, 139.5], [239.5, 142]],
    [[213, 125], [253.5, 128]], [[210.5, 122.5], [250.5, 126]], [[209, 126], [249.5, 129.5]], [[207.5, 122], [245.5, 126]],
    [[213, 127.5], [253, 129.5]], [[208, 123], [248, 125.5]], [[207, 128], [242, 130]], [[209, 125.5], [249, 128]]
  ];
  var FOUNDER_PHOTO = "/projects/max-founder.jpg";
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var txt = function (el, q) { var n = el.querySelector(q); return n ? n.textContent.trim() : ""; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function readTeam() {
    var out = [];
    var f = sec.querySelector(".team-lead .tm-card");
    if (f) out.push({ human: true, name: txt(f, "h3"), role: txt(f, ".tm-role"), desc: txt(f, ".tm-desc"), rule: txt(f, ".tm-rule"), photo: FOUNDER_PHOTO });
    Array.prototype.forEach.call(sec.querySelectorAll("#aiTeam .tm-card"), function (c) {
      var img = c.querySelector(".tm-avatar img");
      out.push({ human: false, name: txt(c, "h3"), role: txt(c, ".tm-role"), desc: txt(c, ".tm-desc"), icon: img ? img.getAttribute("src") : "" });
    });
    return out.filter(function (m) { return m.name; }).map(function (m, i) {
      m.artwork = m.human ? -1 : ARTWORK.findIndex(function (tile) { return tile[0] === m.name.toLowerCase(); });
      m.color = COLORS[m.human ? "max" : m.name.toLowerCase()] || ROT[i % ROT.length];
      return m;
    });
  }
  function avatar(m) {
    if (m.human) return '<img src="' + esc(m.photo) + '" alt="" loading="lazy" decoding="async"/>';
    if (m.icon) return '<img src="' + esc(m.icon) + '" alt="" loading="lazy" decoding="async"/>';
    return '<svg viewBox="0 0 48 44" aria-hidden="true"><use href="#brand-mark"/></svg>';
  }

  function artwork(m) {
    var x = (m.artwork % 4) * 100 / 3, y = Math.floor(m.artwork / 4) * 50;
    var tile = ARTWORK[m.artwork];
    var eyelids = EYES[m.artwork].map(function (eye) {
      return '<span class="ts-eyelid" style="left:' + (eye[0] / 384 * 100).toFixed(2) +
        "%;top:" + (eye[1] / (1024 / 3) * 100).toFixed(2) + '%"></span>';
    }).join("");
    var logo = m.icon ? '<span class="ts-artwork-logo' + (tile[4] || "") + '" style="left:' + tile[1] + "%;top:" + tile[2] + "%;width:" + (tile[3] || 9) + '%">' + avatar(m) + "</span>" : "";
    var g = LEGS[m.artwork], px = function (v) { return (v / 384 * 100).toFixed(2) + "%"; };
    var legs = ";--ts-leg-l:" + px(g[0]) + ";--ts-leg-m:" + px(g[1]) + ";--ts-leg-r:" + px(g[2]) + ";--ts-hip:" + (g[3] / (1024 / 3) * 100).toFixed(2) + "%";
    return '<span class="ts-artwork" aria-hidden="true" style="background-position:' + x + "% " + y + '%;--ts-head-cut:' + HEAD_CUTS[m.artwork] + "%" + legs + '">' +
      '<span class="ts-leg ts-leg-l"></span><span class="ts-leg ts-leg-r"></span>' + logo + '<span class="ts-eyes">' + eyelids + '</span></span><button type="button" class="ts-react" tabindex="-1" aria-label="' + esc(s("react") + " " + m.name) + '"></button>';
  }

  /* ---------- markup ---------- */
  var root = d.createElement("div");
  root.className = "ts";
  root.innerHTML =
    '<div class="ts-pin">' +
      '<div class="ts-stage" id="tsStage" tabindex="0" role="group" aria-roledescription="carousel">' +
        '<div class="ts-slides"></div>' +
        '<p class="ts-brand"><span>UZLEEDER</span> · <span class="ts-brand-l"></span></p>' +
        '<div class="ts-ctrl"><span class="ts-count" aria-hidden="true"></span>' +
          '<button type="button" class="ts-arrow ts-prev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button>' +
          '<button type="button" class="ts-arrow ts-nextb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div>' +
        '<div class="ts-rail" aria-hidden="true"><i></i></div>' +
        '<p class="ts-hint" aria-hidden="true"><span class="ts-hint-t"></span><i></i></p>' +
        '<p class="ts-live" aria-live="polite"></p>' +
        '<div class="ts-tabs" role="tablist"></div>' +
      "</div>" +
    "</div>";
  head.insertAdjacentElement("afterend", root);
  sec.classList.add("ts-on");

  var stage = root.querySelector(".ts-stage"), slidesEl = root.querySelector(".ts-slides"), tabs = root.querySelector(".ts-tabs");
  var pin = root.querySelector(".ts-pin"), railFill = root.querySelector(".ts-rail i"), live = root.querySelector(".ts-live");
  var team = [], slides = [], cur = -1, pos = 0, step = 400, raf = 0, idle = 0, snapping = false, settled = 0, robots3d = null;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function slideHTML(m, i) {
    var n = team[(i + 1) % team.length];
    return '<div class="ts-slide' + (m.human ? " ts-is-human" : m.artwork >= 0 ? " ts-is-robot" : "") + '" style="--ts-bg:' + m.color + '" aria-hidden="true">' +
      (m.artwork >= 0 ? "" : '<div class="ts-word" dir="ltr" aria-hidden="true"><span style="--ts-len:' + Math.max(3, m.name.length) + '">' + esc(m.name.toUpperCase()) + "</span></div>") +
      '<div class="ts-figure">' + (m.human ? '<span class="ts-photo">' + avatar(m) + "</span>" : m.artwork >= 0 ? artwork(m) : '<span class="ts-tile">' + avatar(m) + "</span>") + "</div>" +
      '<div class="ts-info"><span class="ts-badge">' + esc(m.human ? s("human") : "AI") + "</span>" +
        (roleOf(m) ? '<p class="ts-role-sys"><b>' + esc(roleOf(m)[0]) + "</b><span>" + esc(roleOf(m)[1]) + "</span></p>" : "") +
        '<h3 class="ts-name">' + esc(m.name) + "</h3>" +
        '<p class="ts-role">' + esc(m.role) + "</p>" + (m.rule ? '<p class="ts-rule">' + esc(m.rule) + "</p>" : "") + '<p class="ts-desc">' + esc(m.desc) + "</p></div>" +
      (i < team.length - 1 ? '<button type="button" class="ts-next" tabindex="-1" data-go="' + (i + 1) + '"><span class="ts-next-k">' + esc(s("next")) + '</span><span class="ts-next-n">' + esc(n.name) + "</span>" +
        '<span class="ts-next-th' + (n.human ? " is-human" : "") + '" style="--ts-bg:' + n.color + '">' + avatar(n) + "</span></button>" : "") +
      "</div>";
  }
  function build() {
    slidesEl.innerHTML = team.map(slideHTML).join("");
    slides = Array.prototype.slice.call(slidesEl.children);
    tabs.innerHTML = team.map(function (m, k) {
      return '<button type="button" role="tab" class="ts-tab" aria-controls="tsStage" data-go="' + k + '" style="--ts-bg:' + m.color + '">' +
        '<span class="ts-tab-av' + (m.human ? " is-human" : "") + '" aria-hidden="true">' + avatar(m) + "</span><span>" + esc(m.name) + "</span></button>";
    }).join("");
    root.querySelector(".ts-brand-l").textContent = s("label").toUpperCase();
    root.querySelector(".ts-hint-t").textContent = s("hint");
    root.querySelector(".ts-prev").setAttribute("aria-label", s("prev"));
    root.querySelector(".ts-nextb").setAttribute("aria-label", s("nextBtn"));
    tabs.setAttribute("aria-label", s("tabs"));
    cur = -1;
    layout();
    if (robots3d) robots3d.rebuild();
  }

  /* ---------- scroll ---------- */
  // full screen: the stage pins to the top of the window, as wide as the window (out of the page column);
  // the menu bar floats over it, so the stage's own controls start below the bar
  function pinTop() { return 0; }
  function layout() {
    var nav = d.getElementById("navbar");
    root.style.setProperty("--ts-nav", (nav ? Math.round(nav.getBoundingClientRect().height) : 70) + "px");
    root.style.width = root.style.marginLeft = root.style.marginRight = "";
    var pr = root.getBoundingClientRect(), vw = d.documentElement.clientWidth;   // its place in the page column
    root.style.width = vw + "px";
    if (getComputedStyle(root).direction === "rtl") root.style.marginRight = -(vw - pr.right) + "px";
    else root.style.marginLeft = -pr.left + "px";
    step = Math.max(300, Math.round(innerHeight * 0.6));             // scroll distance per teammate
    root.style.height = (pin.offsetHeight + step * Math.max(0, team.length - 1)) + "px";
    update();
  }
  // where the page must scroll to so teammate i is in the frame
  function scrollFor(i) { return root.getBoundingClientRect().top + scrollY - pinTop() + i * step; }
  function progress() { return clamp((pinTop() - root.getBoundingClientRect().top) / step, 0, Math.max(0, team.length - 1)); }

  function update() {
    raf = 0;
    if (!slides.length) return;
    pos = progress();
    var h = stage.offsetHeight;
    slides.forEach(function (el, i) {
      var dlt = i - pos;                                              // 0 = in the frame, 1 = one frame below, -1 = above
      var on = dlt > -1.02 && dlt < 1.02;
      el.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      // the next frame slides up over the current one, which drifts up a little and dims (a stack of frames)
      el.style.transform = "translate3d(0," + (dlt > 0 ? dlt * h : dlt * h * 0.3).toFixed(1) + "px,0)";
      el.style.setProperty("--d", dlt.toFixed(4));
      el.style.setProperty("--ad", Math.abs(dlt).toFixed(4));
    });
    railFill.style.transform = "scaleY(" + (team.length > 1 ? pos / (team.length - 1) : 1).toFixed(4) + ")";
    var i = clamp(Math.round(pos), 0, team.length - 1);
    if (i !== cur) setCurrent(i);
    stage.classList.toggle("ts-moved", pos > 0.15);
  }
  function setCurrent(i) {
    resetChase();
    cur = i;
    if (robots3d) robots3d.setCurrent(i);
    var m = team[i];
    root.querySelector(".ts-count").textContent = String(i + 1).padStart(2, "0") + " / " + String(team.length).padStart(2, "0");
    stage.setAttribute("aria-label", (i + 1) + " / " + team.length + " — " + m.name);
    live.textContent = m.name + " — " + m.role;
    slides.forEach(function (el, k) { el.setAttribute("aria-hidden", k === i ? "false" : "true"); var b = el.querySelector(".ts-next"); if (b) b.tabIndex = k === i ? 0 : -1; var react = el.querySelector(".ts-react"); if (react) react.tabIndex = k === i ? 0 : -1; });
    Array.prototype.forEach.call(tabs.children, function (b, k) {
      var on = k === i;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("on", on);
      if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    });
  }
  function go(i) {
    if (!team.length) return;
    i = clamp(i, 0, team.length - 1);
    snapping = true; settled = i;
    scrollTo({ top: scrollFor(i), behavior: reduce ? "auto" : "smooth" });
  }
  // when scrolling stops between two teammates, finish the move in the direction of the scroll
  // (a single wheel notch or a short swipe is enough); a tiny nudge goes back to the same teammate
  function settle() {
    if (snapping) { snapping = false; return; }
    var p = progress(), r = root.getBoundingClientRect();
    if (r.top > pinTop() + 2 || r.bottom < pinTop() + pin.offsetHeight - 2) { settled = Math.round(p); return; }   // not pinned
    var i = Math.abs(p - settled) < 0.08 ? settled : p > settled ? Math.ceil(p - 0.001) : Math.floor(p + 0.001);
    i = clamp(i, 0, team.length - 1);
    settled = i;
    if (Math.abs(p - i) * step > 2) { snapping = true; scrollTo({ top: scrollFor(i), behavior: reduce ? "auto" : "smooth" }); }
  }
  addEventListener("scroll", function () {
    if (!raf) raf = requestAnimationFrame(update);
    clearTimeout(idle); idle = setTimeout(settle, 140);
  }, { passive: true });
  addEventListener("resize", function () { layout(); });

  /* ---------- robot motion: it moves like a person chasing the cursor ----------
     A small walk/run cycle, not a glide. When the pointer gets away, the robot first notices (a short reaction
     time, the head turns first), dips into a little wind-up, then sets off: it speeds up and slows down
     smoothly, brakes before it arrives, and leans into the run and back when braking. Its legs step one after
     the other — short steps when walking, high quick ones when running — its weight rocks from foot to foot,
     the body bobs, the planted foot stays on the floor and it squashes a little on every footfall. The body
     turns toward where it is going while the head keeps watching the pointer (and stays level). Running up the
     screen means running away from you, so it gets a little smaller. When it reaches the pointer it crouches,
     jumps for it and lands with a squash. With nothing to chase it walks back to its spot, shifts its weight,
     breathes and looks around. Everything is written into CSS variables on the robot's slide. */
  var M, chase = null, chaseUntil = 0, geo = null, armed = true, reactionTimer = 0, reactingArtwork = null;
  var motionFrame = 0, lastT = 0, inView = false, activeEl = null;
  function now() { return performance.now(); }
  var spring = function (o, k, target, stiff, damp, dt) { o[k + "V"] += ((target - o[k]) * stiff - o[k + "V"] * damp) * dt; o[k] += o[k + "V"] * dt; };
  var VARS = ["--ts-run-x", "--ts-run-y", "--ts-run-ground", "--ts-run-shadow", "--ts-depth", "--ts-lean", "--ts-face", "--ts-sx", "--ts-sy",
    "--ts-look-x", "--ts-look-y", "--ts-leg-l-y", "--ts-leg-l-r", "--ts-leg-l-s", "--ts-leg-r-y", "--ts-leg-r-r", "--ts-leg-r-s"];
  function fresh() {
    return { x: 0, y: 0, vx: 0, vy: 0, mode: "idle", until: 0, gait: 0, phase: 0, stride: 0, strideV: 0, run: 0,
      lean: 0, leanV: 0, face: 0, faceV: 0, sq: 0, sqV: 0, hop: 0, hopV: 0, lx: 0, lxV: 0, ly: 0, lyV: 0, tx: 0, ty: 0,
      glance: 0, shuffle: 0, idleSince: now(), pause: 0 };
  }
  M = fresh();
  function robotOnStage() { return !robots3d && team[cur] && team[cur].artwork >= 0; }
  function flashEyes(art) {
    if (!art) return;
    if (reactingArtwork) reactingArtwork.classList.remove("ts-angry");
    clearTimeout(reactionTimer);
    reactingArtwork = art; art.classList.add("ts-angry");
    reactionTimer = setTimeout(function () { art.classList.remove("ts-angry"); if (reactingArtwork === art) reactingArtwork = null; }, 1100);
  }
  function measure() {
    var f = slides[cur].querySelector(".ts-figure").getBoundingClientRect(), s = stage.getBoundingClientRect();
    var hx = f.left + f.width / 2, hy = f.top + f.height / 2;               // the robot's spot (its frame doesn't move when it runs)
    var nav = parseFloat(getComputedStyle(root).getPropertyValue("--ts-nav")) || 70;
    geo = { w: f.width, h: f.height, hx: hx, hy: hy,
      minX: s.left + f.width * .38 - hx, maxX: s.right - f.width * .38 - hx,
      minY: Math.min(0, s.top + nav + f.height * .45 - hy), maxY: Math.max(0, s.bottom - 76 - f.height * .5 - hy) };
  }
  function tick(t) {
    motionFrame = 0;
    if (!inView || reduce) return;
    var dt = lastT ? Math.min(t - lastT, 40) / 1000 : 1 / 60;
    lastT = t;
    if (robotOnStage()) {
      if (!geo) measure();
      moveRobot(t, dt);
    }
    motionFrame = requestAnimationFrame(tick);
  }
  function moveRobot(t, dt) {
    var w = geo.w, h = geo.h, walkV = w * .62, runV = w * 1.45;
    if (chase && chaseUntil && t > chaseUntil) chase = null;              // a tap on a phone: walk back after a while
    // where it wants to be: next to the pointer (kept on the stage) or back on its spot
    var gx = 0, gy = 0;
    if (chase) { gx = clamp(chase.x, geo.minX, geo.maxX); gy = clamp(chase.y, geo.minY, geo.maxY); }
    var dx = gx - M.x, dy = gy - M.y, dist = Math.hypot(dx, dy), speed = Math.hypot(M.vx, M.vy);
    var reach = chase ? Math.hypot(chase.x - M.x, chase.y - M.y) : 1e9;

    /* --- what it is doing --- */
    if (M.mode === "idle" && t > M.pause) {
      var far = chase ? dist > w * .3 : dist > 3;
      if (far) { M.mode = "notice"; M.until = t + 150 + Math.random() * 130; }          // reaction time: eyes and head first
      else if (chase && armed && reach < w * .24) { M.mode = "crouch"; M.until = t + 120; }
    } else if (M.mode === "notice" && t > M.until) {
      M.gait = dist > w * .75 ? 1 : 0;
      M.mode = "windup"; M.until = t + (M.gait ? 130 : 70);                              // a small dip before setting off
    } else if (M.mode === "windup" && t > M.until) {
      M.mode = "go";
    } else if (M.mode === "go") {
      if (dist > w * 1.1) M.gait = 1;                                                    // the pointer got away: break into a run
      if (chase && armed && reach < w * .24 && speed < runV * .6) { M.mode = "crouch"; M.until = t + 110; }
      else if (dist < Math.max(2, w * .02) && speed < w * .1) { M.mode = "idle"; M.vx = M.vy = 0; M.idleSince = t; }
    } else if (M.mode === "crouch" && t > M.until) {
      M.mode = "air"; M.hopV = -h * 2.2; armed = false; flashEyes(slides[cur].querySelector(".ts-artwork"));   // jump for it
    }
    if (!armed && reach > w * .45) armed = true;

    /* --- moving: speed up and slow down like a body does, brake before arriving --- */
    var vmax = M.gait ? runV : walkV, acc = M.gait ? w * 3.4 : w * 2.4, dec = M.gait ? w * 2.6 : w * 2;
    var wantVx = 0, wantVy = 0;
    if (M.mode === "go" || M.mode === "air") {
      var vdes = Math.min(vmax, Math.sqrt(2 * dec * Math.max(0, dist - 1)));
      if (dist > .5) { wantVx = dx / dist * vdes; wantVy = dy / dist * vdes; }
    }
    var ddx = wantVx - M.vx, ddy = wantVy - M.vy, dd = Math.hypot(ddx, ddy), lim = acc * dt;
    if (dd > lim) { ddx *= lim / dd; ddy *= lim / dd; }
    var ax = ddx / dt;
    M.vx += ddx; M.vy += ddy; M.x += M.vx * dt; M.y += M.vy * dt;
    speed = Math.hypot(M.vx, M.vy);

    /* --- the step cycle --- */
    M.run += ((speed > walkV * 1.1 ? 1 : 0) - M.run) * Math.min(1, dt * 5);              // walking → running blend
    var cadence = 1.8 + 1.7 * M.run;                                                     // steps per second
    var moving = M.mode === "go" && speed > w * .05;
    var shuffling = M.mode === "idle" && t < M.shuffle;
    spring(M, "stride", moving ? clamp(speed / (w * .4), .35, 1) : shuffling ? .3 : 0, 120, 18, dt);
    if (moving || shuffling || M.stride > .02) M.phase += Math.PI * cadence * dt;
    else M.phase = Math.round(M.phase / Math.PI) * Math.PI;                              // both feet down
    var sn = Math.sin(M.phase), st = clamp(M.stride, 0, 1), up = Math.abs(sn);
    var lift = (.022 + .02 * M.run) * h * st, swing = (9 + 10 * M.run) * st;     // the legs are short: lift a little, swing more
    var bob = -up * (.012 + .014 * M.run) * h * st;                                      // highest mid-step
    var dir = Math.abs(M.vx) > w * .03 ? Math.sign(M.vx) : (M.face >= 0 ? 1 : -1);

    /* --- the jump for the pointer --- */
    if (M.mode === "air" || M.hop < 0) {
      M.hop += M.hopV * dt; M.hopV += h * 10 * dt;
      if (M.hop >= 0) { M.hop = 0; M.hopV = 0; M.sqV -= 3.2; M.mode = "idle"; M.idleSince = t; M.pause = t + 650; }
    }
    var airborne = M.hop < 0;

    /* --- body: lean into the run (and back when braking), rock over the planted foot, turn to the way it goes --- */
    var leanT = (M.vx / runV) * 9 + clamp(ax / acc, -1, 1) * 3.5 + sn * (1.6 + 1.4 * M.run) * st;
    if (M.mode === "idle") leanT += Math.sin(t / 1900) * .9;                              // shifting its weight while it waits
    spring(M, "lean", leanT, 70, 13, dt);
    var faceT = moving ? clamp(M.vx / walkV, -1, 1) * .85 : M.lx * .4;
    spring(M, "face", faceT, 55, 12, dt);
    var squashT = M.mode === "windup" ? -.055 : M.mode === "crouch" ? -.09 : 0;
    spring(M, "sq", squashT - (1 - up) * .028 * st * (.4 + M.run), 260, 16, dt);
    var breath = Math.sin(t / 640) * .006 * (1 - st);
    var stretch = airborne ? clamp(-M.hopV / (h * 2.2), -.4, 1) * .06 : 0;
    var sy = 1 + M.sq + breath + stretch, sx = 1 - M.sq * .55 - stretch * .5;

    /* --- head: watches the pointer; looks where it is going otherwise; glances around when idle --- */
    if (chase) { M.tx = clamp((chase.x - M.x) / (w * .8), -1, 1); M.ty = clamp((chase.y - M.y + h * .13) / (h * .65), -1, 1); }
    else if (moving) { M.tx = dir * .55; M.ty = .1; }
    else if (t > M.glance) {
      var r = Math.random();
      M.tx = r < .35 ? 0 : Math.random() * 1.4 - .7; M.ty = r < .35 ? 0 : Math.random() * .7 - .4;
      M.glance = t + 1400 + Math.random() * 2200;
      if (Math.random() < .3 && t - M.idleSince > 3000) M.shuffle = t + 700;             // now and then a little step in place
    }
    spring(M, "lx", M.tx, 95, 13, dt); spring(M, "ly", M.ty, 95, 13, dt);

    /* --- legs: the swinging one lifts and swings forward, the planted one keeps its foot on the floor --- */
    var lL = Math.max(0, sn), lR = Math.max(0, -sn), tuck = airborne ? .016 * h : 0;
    var legL = { y: -(lL * lift + tuck) - bob * (1 - lL), r: Math.cos(M.phase) * swing * dir, s: 1 - lL * .1 * st };
    var legR = { y: -(lR * lift + tuck) - bob * (1 - lR), r: -Math.cos(M.phase) * swing * dir, s: 1 - lR * .1 * st };

    /* --- write it out --- */
    var el = slides[cur];
    if (activeEl && activeEl !== el) clearVars(activeEl);
    activeEl = el;
    var depth = clamp(1 + M.y / h * .14, .82, 1.14), y = M.y + bob + M.hop;
    var sv = function (k, v) { el.style.setProperty(k, v); };
    sv("--ts-run-x", M.x.toFixed(1) + "px"); sv("--ts-run-y", y.toFixed(1) + "px"); sv("--ts-run-ground", M.y.toFixed(1) + "px");
    sv("--ts-run-shadow", clamp(1 + (bob + M.hop) / h * 1.6, .45, 1).toFixed(3)); sv("--ts-depth", depth.toFixed(3));
    sv("--ts-lean", M.lean.toFixed(2) + "deg"); sv("--ts-face", M.face.toFixed(3)); sv("--ts-sx", sx.toFixed(3)); sv("--ts-sy", sy.toFixed(3));
    sv("--ts-look-x", M.lx.toFixed(3)); sv("--ts-look-y", M.ly.toFixed(3));
    sv("--ts-leg-l-y", legL.y.toFixed(1) + "px"); sv("--ts-leg-l-r", legL.r.toFixed(2) + "deg"); sv("--ts-leg-l-s", legL.s.toFixed(3));
    sv("--ts-leg-r-y", legR.y.toFixed(1) + "px"); sv("--ts-leg-r-r", legR.r.toFixed(2) + "deg"); sv("--ts-leg-r-s", legR.s.toFixed(3));
  }
  function startMotion() { if (!motionFrame && inView && !reduce) { lastT = 0; motionFrame = requestAnimationFrame(tick); } }
  function clearVars(el) { VARS.forEach(function (k) { el.style.removeProperty(k); }); }
  // a new teammate starts on its spot, facing forward
  function resetChase() {
    if (activeEl) clearVars(activeEl);
    activeEl = null; M = fresh(); M.glance = now() + 900; chase = null; geo = null; armed = true;
  }
  function aim(e) {
    if (reduce || !robotOnStage()) return;
    measure();
    chase = { x: e.clientX - geo.hx, y: e.clientY - geo.hy };
    chaseUntil = e.pointerType === "mouse" ? 0 : now() + 2600;
    startMotion();
  }
  stage.addEventListener("pointermove", aim, { passive: true });
  stage.addEventListener("pointerdown", aim, { passive: true });          // a tap on a phone: it goes there
  stage.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") chase = null; });
  addEventListener("resize", function () { geo = null; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
    inView = en[0].isIntersecting;
    if (inView) startMotion();
  }).observe(stage);
  else { inView = true; startMotion(); }

  /* ---------- controls ---------- */
  root.addEventListener("click", function (e) {
    var react = e.target.closest(".ts-react");
    if (react) { if (robots3d) robots3d.react(); else flashEyes(react.previousElementSibling); return; }
    var b = e.target.closest("[data-go]");
    if (b) { go(+b.getAttribute("data-go")); return; }
    if (e.target.closest(".ts-prev")) go(cur - 1);
    else if (e.target.closest(".ts-nextb")) go(cur + 1);
  });
  tabs.addEventListener("keydown", function (e) {
    var rtl = getComputedStyle(tabs).direction === "rtl";
    var k = e.key, stepK = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0;
    if (rtl) stepK = -stepK;
    if (k === "Home") stepK = -cur; else if (k === "End") stepK = team.length - 1 - cur;
    if (!stepK) return;
    e.preventDefault();
    var i = clamp(cur + stepK, 0, team.length - 1);
    go(i); tabs.children[i].focus({ preventScroll: true });
  });
  stage.addEventListener("keydown", function (e) {
    if (e.target.closest("button")) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });

  // the cards change when Control Center data arrives or the language switches: follow them
  function rebuild() {
    var t = readTeam();
    if (!t.length) { sec.classList.remove("ts-on"); root.hidden = true; return; }
    root.hidden = false; sec.classList.add("ts-on");
    team = t; build();
  }
  var t0 = null, mo = new MutationObserver(function () { clearTimeout(t0); t0 = setTimeout(rebuild, 60); });
  Array.prototype.forEach.call(sec.querySelectorAll(".team-lead, #aiTeam"), function (n) { mo.observe(n, { childList: true, subtree: true, characterData: true }); });
  mo.observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });
  rebuild();
  addEventListener("load", layout);

  /* ---------- 3D robots ----------
     /team-robots.js turns the AI teammates into 3D characters that walk, run, jump, wave, dance, think, sit and
     work — and chase the cursor. It loads when the stage comes near the screen, only with WebGL and when the
     visitor has not asked for less motion; until then (or without it) the painted portraits above stay. */
  function webgl() {
    try { var c = d.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
  }
  var robotsAsked = false;
  function load3d() {
    if (robotsAsked || reduce || !team.some(function (m) { return m.artwork >= 0; }) || !webgl()) return;
    robotsAsked = true;
    var sc = d.createElement("script");
    sc.src = "/team-robots.js?v=5"; sc.async = true;
    sc.onload = function () {
      if (!window.UzTeamRobots) return;
      try {
        robots3d = window.UzTeamRobots.mount({ stage: stage, slides: function () { return slides; }, team: function () { return team; }, cur: function () { return cur; } });
      } catch (e) { robots3d = null; }
      if (robots3d) { root.classList.add("ts-3d"); resetChase(); }
    };
    d.head.appendChild(sc);
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) load3d(); }, { rootMargin: "800px 0px" }).observe(stage);
  else load3d();
})();
