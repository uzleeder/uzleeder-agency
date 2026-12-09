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
  var COLORS = { max: "#1f4fd6", chatgpt: "#559aaf", "claude code": "#c57743", codex: "#78a833", claude: "#9d6847", gemini: "#546ec0",
    perplexity: "#3f9d9f", cursor: "#9152c9", higgsfield: "#bb901d", midjourney: "#87739b", elevenlabs: "#81818f", notebooklm: "#689742", n8n: "#c64561" };
  var ROT = ["#1f4fd6", "#0e7a5c", "#c45a2c", "#4a3d8c", "#11696d", "#b8335a", "#5f7f1f"];
  // Row-major sprite order, with logo centers and optional widths as percentages of each tile.
  var ARTWORK = [
    ["chatgpt", 59, 70], ["claude code", 57, 70], ["codex", 56, 69], ["claude", 57, 71],
    ["gemini", 59, 66], ["perplexity", 57, 66], ["cursor", 56, 66], ["higgsfield", 56, 65],
    ["midjourney", 54, 67], ["elevenlabs", 55, 65], ["notebooklm", 30.5, 38.2, 5, " earpiece"], ["n8n", 56, 65]
  ];
  var HEAD_CUTS = [59, 56, 55, 55, 53, 53, 54, 54, 58, 54, 54, 55];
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
    return '<span class="ts-artwork" aria-hidden="true" style="background-position:' + x + "% " + y + '%;--ts-head-cut:' + HEAD_CUTS[m.artwork] + '%">' + logo + '<span class="ts-eyes">' + eyelids + '</span></span><button type="button" class="ts-react" tabindex="-1" aria-label="' + esc(s("react") + " " + m.name) + '"></button>';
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
  var team = [], slides = [], cur = -1, pos = 0, step = 400, raf = 0, idle = 0, snapping = false, settled = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function slideHTML(m, i) {
    var n = team[(i + 1) % team.length];
    return '<div class="ts-slide' + (m.human ? " ts-is-human" : "") + '" style="--ts-bg:' + m.color + '" aria-hidden="true">' +
      (m.artwork >= 0 ? "" : '<div class="ts-word" dir="ltr" aria-hidden="true"><span style="--ts-len:' + Math.max(3, m.name.length) + '">' + esc(m.name.toUpperCase()) + "</span></div>") +
      '<div class="ts-figure">' + (m.human ? '<span class="ts-photo">' + avatar(m) + "</span>" : m.artwork >= 0 ? artwork(m) : '<span class="ts-tile">' + avatar(m) + "</span>") + "</div>" +
      '<div class="ts-info"><span class="ts-badge">' + esc(m.human ? s("human") : "AI") + '</span><h3 class="ts-name">' + esc(m.name) + "</h3>" +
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

  var pose = { x: 0, y: 0 }, pointerTarget = { x: 0, y: 0 };
  var poseFrame = 0, poseTime = 0;

  function renderPose(time) {
    var dt = poseTime ? Math.min(time - poseTime, 40) : 16;
    poseTime = time;
    var ease = 1 - Math.exp(-dt / 105);
    pose.x += (pointerTarget.x - pose.x) * ease;
    pose.y += (pointerTarget.y - pose.y) * ease;
    var settled = Math.abs(pose.x - pointerTarget.x) + Math.abs(pose.y - pointerTarget.y) < .002;
    if (settled) { pose.x = pointerTarget.x; pose.y = pointerTarget.y; }
    stage.style.setProperty("--ts-look-x", pose.x.toFixed(3));
    stage.style.setProperty("--ts-look-y", pose.y.toFixed(3));
    poseFrame = settled ? 0 : requestAnimationFrame(renderPose);
    if (settled) poseTime = 0;
  }

  function resetChase() {
    pointerTarget.x = pointerTarget.y = 0;
    if (!poseFrame && (pose.x || pose.y)) poseFrame = requestAnimationFrame(renderPose);
  }

  stage.addEventListener("pointermove", function (e) {
    if (reduce || e.pointerType === "touch" || !team[cur] || team[cur].artwork < 0) return;
    var figure = slides[cur].querySelector(".ts-figure");
    var home = figure.getBoundingClientRect();
    pointerTarget.x = clamp((e.clientX - home.left - home.width * .53) / (home.width * .8), -1, 1);
    pointerTarget.y = clamp((e.clientY - home.top - home.height * .37) / (home.height * .65), -1, 1);
    if (!poseFrame) poseFrame = requestAnimationFrame(renderPose);
  }, { passive: true });
  stage.addEventListener("pointerleave", resetChase);
  stage.addEventListener("pointercancel", resetChase);

  /* ---------- controls ---------- */
  var reactionTimer, reactingArtwork;
  root.addEventListener("click", function (e) {
    var react = e.target.closest(".ts-react");
    if (react) {
      if (reactingArtwork) reactingArtwork.classList.remove("ts-angry");
      clearTimeout(reactionTimer);
      reactingArtwork = react.previousElementSibling;
      reactingArtwork.classList.add("ts-angry");
      reactionTimer = setTimeout(function () {
        reactingArtwork.classList.remove("ts-angry");
        reactingArtwork = null;
      }, 1250);
      return;
    }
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
})();
