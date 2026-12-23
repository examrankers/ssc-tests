/* ExamRankers status suchna (13 Dec 2026): Mark/Bookmark/
   Clear/raat-mode par chhota sandesh + aria-live ghoshna,
   samay padav 30/15/10/5/1 minute, internet wapas aane par
   bhi. Sirf pehli zaroorat par assets/extras.js ke loader se
   load hota hai; loader ke yaad rakhe pehle sandesh/click
   yahan turant dikh jaate hain. */
/* Status suchna (13 Dec 2026): Mark/Bookmark/Clear/raat-mode par
   chhota sandesh dikhta hai (button kabhi nahi rokta) + aria-live
   ghoshna. Samay padav 30/15/10/5/1 minute, internet wapas aane
   par bhi. Hindi mode Devanagari, English mode poora English. */
(function () {
  if (window.__erStatusToast) return;
  window.__erStatusToast = 1;
  function en() { return window.erUiLangPref === "en"; }
  __erExtrasStyle("er-toast-css",
    ".er-sr-only{position:absolute!important;width:1px;height:1px;" +
    "margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);" +
    "white-space:nowrap;border:0}" +
    "#er-toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));" +
    "transform:translate(-50%,12px);z-index:99990;max-width:min(92vw,440px);" +
    "background:#0c1a36;color:#fff;border:1.5px solid #f5b301;border-radius:999px;" +
    "padding:10px 18px;font:700 14.5px/1.35 system-ui,sans-serif;text-align:center;" +
    "box-shadow:0 10px 28px rgba(10,25,47,.35);opacity:0;pointer-events:none;" +
    "transition:opacity .18s ease,transform .18s ease}" +
    "#er-toast.show{opacity:1;transform:translate(-50%,0)}" +
    "@media(max-width:640px){#er-toast{bottom:calc(104px + env(safe-area-inset-bottom,0px));" +
    "font-size:14px;padding:9px 15px}}" +
    "@media(prefers-reduced-motion:reduce){#er-toast{transition:none;transform:translate(-50%,0)}}");
  var polite = document.createElement("div");
  polite.className = "er-sr-only";
  polite.setAttribute("aria-live", "polite");
  polite.setAttribute("aria-atomic", "true");
  var assertive = document.createElement("div");
  assertive.className = "er-sr-only";
  assertive.setAttribute("aria-live", "assertive");
  assertive.setAttribute("aria-atomic", "true");
  var toast = document.createElement("div");
  toast.id = "er-toast";
  toast.setAttribute("aria-hidden", "true");
  function mount() {
    if (!document.body) return;
    if (!polite.isConnected) document.body.appendChild(polite);
    if (!assertive.isConnected) document.body.appendChild(assertive);
    if (!toast.isConnected) document.body.appendChild(toast);
  }
  mount();
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", mount);
  var hideTimer = null, flip = false, shownAt = 0;
  function hideToast() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    shownAt = 0;
    if (toast) toast.classList.remove("show");
  }
  setInterval(function () {
    if (shownAt && Date.now() - shownAt > 3000) hideToast();
  }, 500);
  function announce(hi, enText, urgent, showToast) {
    mount();
    var msg = en() ? enText : hi;
    flip = !flip;
    var region = urgent ? assertive : polite;
    region.textContent = "";
    setTimeout(function () {
      region.textContent = msg + (flip ? " " : "");
    }, 30);
    if (showToast === false) return;
    toast.textContent = msg;
    toast.classList.add("show");
    shownAt = Date.now();
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hideToast, urgent ? 3000 : 2400);
  }
  window.erAnnounce = function (hi, enText, urgent) {
    announce(hi, enText || hi, !!urgent, true);
  };
  /* Sandesh kaam ke baad ki asal sthiti se — kabhi ulta nahi. */
  function reportClick(s) {
    setTimeout(function () {
      if (!s) return;
      var now = document.getElementById(s.id);
      var on = now ? now.classList.contains("is-on") : !s.on;
      if (s.id === "btn-mark-next") {
        announce("सवाल Review के लिए Mark हुआ",
          "Question marked for review");
      } else if (s.id === "btn-mark") {
        if (on) announce("सवाल Review के लिए Mark हुआ",
          "Question marked for review");
        else announce("Review Mark हट गया", "Review mark removed");
      } else if (s.id === "btn-bookmark") {
        if (on) announce("Bookmark हो गया", "Bookmarked");
        else announce("Bookmark हट गया", "Bookmark removed");
      } else if (s.id === "btn-clear") {
        if (s.answered) announce("जवाब साफ़ हो गया", "Response cleared");
      } else {
        /* test ke beech raat-mode popup nahi (13 Dec 2026):
           button ka naam hi badal jata hai; sirf aria-live
           ghoshna rehti hai, dikhai dene wala sandesh nahi. */
        if (on) announce("Night Mode On", "Night mode on", false, false);
        else announce("Night Mode Off", "Night mode off", false, false);
      }
    }, 60);
  }
  window.addEventListener("hashchange", hideToast);
  window.addEventListener("popstate", hideToast);
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest(
        "#btn-submit-final,#btn-solutions,#btn-analysis," +
        "#btn-retry,#btn-to-home,#ready-begin,#begin-test"))
      hideToast();
  }, true);
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("#btn-mark,#btn-mark-next,#btn-bookmark," +
      "#btn-clear,#btn-night");
    if (!b) return;
    reportClick({
      id: b.id || "btn-night",
      on: b.classList.contains("is-on"),
      answered: !!document.querySelector('[data-opt][aria-pressed="true"]')
    });
  }, true);
  window.addEventListener("online", function () {
    announce("इंटरनेट वापस आ गया", "You are back online");
  });
  /* Samay padav: 30/15 sirf ghoshna, 10/5/1 sandesh bhi. */
  var MARKS = [1800, 900, 600, 300, 60];
  var prevLeft = null, told = {};
  function parseLeft(txt) {
    var p = String(txt || "").trim().split(":").map(Number);
    if (p.some(isNaN) || p.length < 2 || p.length > 3) return null;
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2]
      : p[0] * 60 + p[1];
  }
  function tickTimer() {
    var el = document.getElementById("timer-val");
    if (!el) { prevLeft = null; told = {}; return; }
    var left = parseLeft(el.textContent);
    if (left === null) return;
    if (prevLeft !== null && left > prevLeft + 5) told = {};
    MARKS.forEach(function (m) {
      if (prevLeft !== null && prevLeft > m && left <= m && !told[m]) {
        told[m] = 1;
        var min = m / 60;
        announce("सिर्फ़ " + min + " मिनट बचे हैं",
          "Only " + min + (min === 1 ? " minute" : " minutes") + " left",
          m <= 300, m <= 600);
      }
    });
    prevLeft = left;
  }
  tickTimer();
  setInterval(tickTimer, 1000);
  /* loader ke yaad rakhe pehle sandesh/click turant dikhao */
  var pending = window.__erStatusQueue || [];
  window.__erStatusQueue = [];
  if (pending.length > 1) pending = pending.slice(-1);
  pending.forEach(function (item) {
    if (item[0] === "announce")
      announce(item[1], item[2] || item[1], !!item[3], true);
    else if (item[0] === "click") reportClick(item[1]);
  });
})();

