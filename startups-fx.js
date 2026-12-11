// /startups — living venture banners (December 2026): a rippling cloth of dots in the brand's colour
// (from the owner's motion reference) that follows the cursor — the bright fold slides to the pointer and
// the dots bulge and light up under it — while the girih ornament and the logo shift slightly for depth.
// Decorative only; reduced motion → one still frame and no parallax.
(function () {
  "use strict";
  var motion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  var still = Boolean(motion && motion.matches);
  var tiles = [], GAP = 11, R = 120;
  var ptr = { x: -1e4, y: -1e4 };

  function rgb(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || ""); var n = m ? parseInt(m[1], 16) : 0x22b8ff;
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function scan() {
    tiles = tiles.filter(function (t) {
      if (t.el.isConnected) return true;
      if (io) io.unobserve(t.el);
      if (ro) ro.unobserve(t.el);
      return false;
    });
    Array.prototype.forEach.call(document.querySelectorAll(".su-brand"), function (el) {
      if (el.querySelector(":scope > .su-fx")) return;
      var c = document.createElement("canvas");
      c.className = "su-fx"; c.setAttribute("aria-hidden", "true");
      var ctx = c.getContext("2d");
      if (!ctx) return;
      el.insertBefore(c, el.firstChild);
      var t = { el: el, canvas: c, ctx: ctx, w: 0, h: 0, dpr: 0, dirty: true, on: !io, mx: 0.5, my: 0.5, hover: 0, col: rgb(el.getAttribute("data-a1")) };
      tiles.push(t);
      if (io) io.observe(el);
      if (ro) ro.observe(el);
    });
    kick();
  }
  function size(t, r) {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w !== t.w || h !== t.h || dpr !== t.dpr) {
      t.w = w; t.h = h; t.dpr = dpr; t.canvas.width = Math.round(w * dpr); t.canvas.height = Math.round(h * dpr);
      t.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    var txt = t.el.querySelector(".su-brand-txt"), tr = txt && txt.getBoundingClientRect();
    t.text = tr ? { x0: tr.left - r.left - 12, x1: tr.right - r.left + 12, y0: tr.top - r.top - 8, y1: tr.bottom - r.top + 8 } : null;
  }
  function draw(t, time, r) {
    var ctx = t.ctx; if (!ctx) return;
    var W = t.w, H = t.h, c = t.col;
    // ease toward the pointer (or a slow drift when it is away)
    var inside = !still && ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom;
    var tx = inside ? (ptr.x - r.left) / W : 0.62 + 0.16 * Math.sin(time * 0.25), ty = inside ? (ptr.y - r.top) / H : 0.5 + 0.3 * Math.sin(time * 0.31);
    var ease = still ? 1 : 0.08;
    t.mx += (tx - t.mx) * ease; t.my += (ty - t.my) * ease; t.hover += ((inside ? 1 : 0) - t.hover) * (still ? 1 : 0.06);
    if (!still) { t.el.style.setProperty("--mx", (t.mx - 0.5).toFixed(3)); t.el.style.setProperty("--my", (t.my - 0.5).toFixed(3)); }
    var px = t.mx * W, py = t.my * H;
    ctx.clearRect(0, 0, W, H);
    var cols = Math.ceil(W / GAP) + 3, rows = Math.ceil(H / GAP) + 3, k = 7, A = 0.74 / k;
    var base = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
    for (var j = 0; j < rows; j++) {
      var v = j / rows;
      for (var i = 0; i < cols; i++) {
        var u = i / cols;
        // the fold sits where the pointer is; the cloth keeps travelling under it
        var ph = (u - t.mx) * k + Math.sin(v * 2.6 + time * 0.35) * 1.3 - time * 0.6;
        var x = (u + A * Math.sin(ph)) * cols * GAP - GAP * 1.5, y = (j - 1.5) * GAP + Math.sin(u * 3 - v * 4 + time * 0.5) * 9;
        var lit = 0.5 - 0.5 * Math.cos(ph); lit = lit * lit * lit;
        // the pointer: a soft lens that pushes dots out and lights them
        var dx = x - px, dy = y - py, d = Math.sqrt(dx * dx + dy * dy), near = d < R ? 1 - d / R : 0;
        near = near * near * (0.35 + 0.65 * t.hover);
        if (d > 0.01) { x += dx / d * near * 16; y += dy / d * near * 16; }
        var a = 0.08 + 0.55 * lit + 0.7 * near;
        // keep the wordmark readable
        if (t.text && x > t.text.x0 && x < t.text.x1 && y > t.text.y0 && y < t.text.y1) a *= 0.25;
        if (a < 0.03) continue;
        var s = 0.8 + 1.4 * lit + 2 * near;
        ctx.globalAlpha = a > 0.95 ? 0.95 : a;
        ctx.fillStyle = lit + near > 0.55 ? "#ffffff" : base;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { tiles.forEach(function (t) { if (t.el === e.target) t.on = e.isIntersecting; }); });
    kick();
  }, { rootMargin: "80px 0px" }) : null;
  var ro = "ResizeObserver" in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var tile = tiles.find(function (t) { return t.el === entry.target; });
      if (tile) tile.dirty = true;
    });
    kick();
  }) : null;

  var raf = 0, t0 = performance.now();
  function loop(now) {
    raf = 0;
    var live = tiles.filter(function (t) { return t.on; });
    if (!live.length || document.hidden) return;
    var time = still ? 0 : (now - t0) / 1000;
    var bounds = live.map(function (t) { return t.el.getBoundingClientRect(); });
    live.forEach(function (t, i) { if (t.dirty) { size(t, bounds[i]); t.dirty = false; } });
    live.forEach(function (t, i) { draw(t, time, bounds[i]); });
    if (!still) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || still) return;
    ptr.x = e.clientX; ptr.y = e.clientY;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { ptr.x = ptr.y = -1e4; });
  addEventListener("resize", function () { tiles.forEach(function (t) { t.dirty = true; }); kick(); });
  if (motion && motion.addEventListener) motion.addEventListener("change", function () {
    still = motion.matches;
    kick();
  });
  document.addEventListener("visibilitychange", kick);
  // the page re-renders the banners (language, routes, Control Center data): pick up the new ones
  var pending = 0;
  new MutationObserver(function () { if (!pending) pending = setTimeout(function () { pending = 0; scan(); }, 60); })
    .observe(document.body, { childList: true, subtree: true });
  scan();
})();
