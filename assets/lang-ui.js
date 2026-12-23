/* Interface bhasha — bhaari hissa (13 Dec 2026, lazy file):
   English dictionary load/apply aur pehli baar aane par
   language chunav. extras.js ka stub switch button banata
   hai, pref watcher wahi sambhalta hai, aur is file ko sirf
   English pref par turant ya pehli baar 700ms par load karta
   hai — returning Hindi user ise download nahi karta. */
(function () {
  if (window.__erLangUi) return;
  window.__erLangUi = 1;
  var KEY = "erUiLang";
  function pref() {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  function paint() {
    if (window.__erLangPaint) window.__erLangPaint();
  }
  var queue = null;
  function loadDict(cb) {
    if (window.ER_I18N_EN) { cb(); return; }
    if (queue) { queue.push(cb); return; }
    queue = [cb];
    var s = document.createElement("script");
    s.src = "assets/i18n-en.js";
    s.async = true;
    s.onload = function () {
      var q = queue; queue = null;
      q.forEach(function (f) { f(); });
    };
    s.onerror = function () { queue = null; };
    document.head.appendChild(s);
  }
  /* Dictionary split (13 Dec 2026): lazy hissa idle par, ya
     pehli lazy screen (test/practice/study) khulne par turant
     — __erLoadI18nLazy app.js/extras.js ke loader bulate hain.
     Judte hi erI18nAdd poora page dobara translate karta hai. */
  var lazyQueue = null, lazyDone = false;
  function loadLazyDict(cb) {
    if (lazyDone) { if (cb) cb(); return; }
    if (lazyQueue) { if (cb) lazyQueue.push(cb); return; }
    lazyQueue = cb ? [cb] : [];
    var s = document.createElement("script");
    s.src = "assets/i18n-en-lazy.js";
    s.async = true;
    s.onload = function () {
      lazyDone = true;
      var q = lazyQueue; lazyQueue = null;
      q.forEach(function (f) { f(); });
    };
    s.onerror = function () { lazyQueue = null; };
    document.head.appendChild(s);
  }
  window.__erLoadI18nLazy = function () {
    if (pref() === "en") loadLazyDict();
  };
  function scheduleLazyDict() {
    if (window.requestIdleCallback)
      requestIdleCallback(function () { loadLazyDict(); },
                          { timeout: 2500 });
    else setTimeout(loadLazyDict, 1200);
  }
  function setInstrLangEn() {
    ["instr-lang", "instr-lang-top", "instr-lang-declare"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.disabled && el.value !== "en") {
        el.value = "en";
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  function applyEn() {
    document.documentElement.lang = "en";
    loadDict(function () {
      if (window.erI18nApply) window.erI18nApply();
      setInstrLangEn();
      scheduleLazyDict();
    });
  }
  window.__erLangApplyEn = applyEn;
  /* pref watcher extras stub mein hai (wahi login/logout aur
     dusre tab ka badlaav pakadta hai) */
  /* pehli baar aane par chhota language chunav — ek tap mein band,
     dobara pareshan nahi karta; band karne par default Hindi */
  var askTimer = null;
  function stopAsk() {
    if (askTimer) { clearInterval(askTimer); askTimer = null; }
  }
  function busyScreen() {
    return !!document.querySelector(
      ".player-page, #begin-test, .modal-overlay:not([hidden])");
  }
  function maybeAsk() {
    try {
      if (localStorage.getItem(KEY) || localStorage.getItem("erUiLangAsked"))
        return;
    } catch (e) { return; }
    if (document.getElementById("er-lang-ask")) return;
    if (busyScreen()) { setTimeout(maybeAsk, 1500); return; }
    var box = document.createElement("div");
    box.className = "er-lang-ask";
    box.id = "er-lang-ask";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "भाषा चुनें / Choose your language");
    box.innerHTML = '<button type="button" class="x" aria-label="बंद करें / Close">✕</button>' +
      '<p>भाषा चुनें / Choose your language</p>' +
      '<div class="row"><button type="button" data-ask-lang="hi">हिंदी</button>' +
      '<button type="button" data-ask-lang="en">English</button></div>';
    document.body.appendChild(box);
    function done() {
      try { localStorage.setItem("erUiLangAsked", "1"); } catch (e) {}
      stopAsk();
      box.remove();
    }
    box.querySelector(".x").addEventListener("click", done);
    box.querySelectorAll("[data-ask-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.getAttribute("data-ask-lang");
        done();
        if (v === "en" && window.__erSetUiLang) window.__erSetUiLang("en");
        else {
          try { localStorage.setItem(KEY, "hi"); } catch (e) {}
          window.erUiLangPref = "hi"; paint();
        }
      });
    });
  }
  maybeAsk();
  askTimer = setInterval(function () {
    var box = document.getElementById("er-lang-ask");
    if (!box) {
      try {
        if (localStorage.getItem(KEY) ||
            localStorage.getItem("erUiLangAsked")) stopAsk();
      } catch (e) { stopAsk(); }
      return;
    }
    if (busyScreen()) { box.remove(); setTimeout(maybeAsk, 1500); }
  }, 1000);
})();
