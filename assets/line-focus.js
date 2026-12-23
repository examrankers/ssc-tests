/* ExamRankers line focus (13 Dec 2026).
   Padhne ki suvidha mein chuna gaya opt-in reading band:
   upar-neeche halka andhera, beech ki patti saaf. Sirf tab
   load hota hai jab user ise chalu kare ya saved pasand ho;
   aam pehle page par iska code download nahi hota. Overlay
   click/touch/keyboard kabhi nahi rokta (pointer-events:none),
   isliye test ke button aur option hamesha kaam karte hain. */
window.__erLineFocus = 1;
(function () {
  var root = null, top = null, band = null, bottom = null;
  var enabled = false, raf = 0;
  var y = Math.round((window.innerHeight || 600) / 2);

  function prefOn() {
    try {
      var v = JSON.parse(localStorage.getItem("erA11y") || "{}");
      return !!v.lineFocus;
    } catch (e) { return false; }
  }
  function bandHeight() {
    var h = window.innerHeight || 600;
    var base = Math.max(68, Math.min(116, Math.round(h * 0.17)));
    if (document.documentElement.classList.contains("er-a11y-huge"))
      base = Math.round(base * 1.18);
    else if (document.documentElement.classList.contains("er-a11y-big"))
      base = Math.round(base * 1.1);
    return Math.min(base, Math.max(56, h - 24));
  }
  function paint() {
    raf = 0;
    if (!root || !enabled) return;
    var h = window.innerHeight || 600;
    var bh = bandHeight();
    y = Math.max(bh / 2, Math.min(h - bh / 2, y));
    var start = Math.round(y - bh / 2);
    var end = Math.round(y + bh / 2);
    top.style.height = start + "px";
    band.style.top = start + "px";
    band.style.height = (end - start) + "px";
    bottom.style.top = end + "px";
    root.setAttribute("data-band-y", String(Math.round(y)));
    root.setAttribute("data-band-height", String(end - start));
  }
  function schedule() {
    if (!raf) raf = window.requestAnimationFrame(paint);
  }
  function moveTo(nextY) {
    if (!enabled || typeof nextY !== "number" || !isFinite(nextY)) return;
    y = nextY;
    schedule();
  }
  function ensure() {
    if (root) return;
    if (window.__erExtrasStyle) {
      __erExtrasStyle("er-line-focus-style",
        ".er-line-focus{position:fixed;inset:0;z-index:10050;" +
        "pointer-events:none}" +
        ".er-line-focus .er-lf-dim{position:absolute;left:0;right:0;" +
        "background:rgba(5,15,32,.46)}" +
        ".er-line-focus .er-lf-top{top:0}" +
        ".er-line-focus .er-lf-bottom{bottom:0}" +
        ".er-line-focus .er-lf-band{position:absolute;left:0;right:0;" +
        "border-top:2px solid rgba(249,115,22,.95);" +
        "border-bottom:2px solid rgba(249,115,22,.95);" +
        "box-shadow:0 -10px 24px rgba(5,15,32,.20)," +
        "0 10px 24px rgba(5,15,32,.20)}" +
        "html.er-a11y-contrast .er-line-focus .er-lf-dim{" +
        "background:rgba(0,0,0,.58)}");
    }
    root = document.createElement("div");
    root.className = "er-line-focus";
    root.id = "er-line-focus";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = '<div class="er-lf-dim er-lf-top"></div>' +
      '<div class="er-lf-band"></div>' +
      '<div class="er-lf-dim er-lf-bottom"></div>';
    document.body.appendChild(root);
    top = root.querySelector(".er-lf-top");
    band = root.querySelector(".er-lf-band");
    bottom = root.querySelector(".er-lf-bottom");
  }
  function apply(on) {
    enabled = typeof on === "boolean" ? on : prefOn();
    document.documentElement.classList.toggle(
      "er-a11y-linefocus", enabled);
    if (!enabled) {
      if (root) root.hidden = true;
      return false;
    }
    ensure();
    root.hidden = false;
    schedule();
    return true;
  }
  window.erLineFocusApply = apply;

  document.addEventListener("pointermove", function (ev) {
    /* Touch par scroll ke saath patti ungli ke peeche na bhaage;
       mouse/pen se padhte hue patti saath chale. */
    if (ev.pointerType === "touch") return;
    moveTo(ev.clientY);
  }, { passive: true });
  document.addEventListener("pointerdown", function (ev) {
    moveTo(ev.clientY);
  }, { passive: true });
  document.addEventListener("focusin", function (ev) {
    var t = ev.target;
    if (!enabled || !t || !t.getBoundingClientRect) return;
    if (t === document.body || t === document.documentElement) return;
    var r = t.getBoundingClientRect();
    if (r.height > 0 && r.bottom > 0 && r.top < window.innerHeight)
      moveTo(r.top + r.height / 2);
  });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("orientationchange", schedule,
    { passive: true });
  window.addEventListener("storage", function (ev) {
    if (ev.key === "erA11y") apply();
  });
  apply();
})();
