/* ExamRankers extras-lazy (13 Dec 2026 speed split): figure
   zoom, keyboard shortcut, modal focus, status suchna, result
   card aur homepage card (aaj ka sawaal + ulti ginti) ke chhote
   trigger yahan hain. Ye homepage ke pehle paint ke liye zaroori
   nahi, isliye extras.js ka halka stub inhe khaali samay (idle)
   ya pehle sparsh/kunji/scroll par load karta hai — pehla page
   halka khulta hai. Pehla event (figure click, Ctrl+K, sandesh)
   stub yaad rakhkar yahan replay kar deta hai, isliye koi kaam
   chhootta nahi. Bhaari code pehle ki tarah alag fileon mein
   zaroorat par hi load hota hai. Naya aisa trigger yahin jodo,
   extras.js mein nahi. */
/* Figure zoom lazy (13 Dec 2026): badi image ka poora code
   assets/img-zoom.js mein hai aur sirf pehli figure click par
   load hota hai — bina figure wale page use download/parse
   nahi karte. Loader pehli click rok kar yaad rakhta hai aur
   load hote hi wahi click dobara chala deta hai, isliye pehli
   baar bhi figure badi khulti hai aur option galti se nahi
   chunta. */
(function () {
  if (window.__erZoomLoader || window.__erImgZoom) return;
  window.__erZoomLoader = 1;
  var loading = false;
  if (window.__erZoomSeed && !window.__erImgZoom) {
    loading = true;
    var s0 = document.createElement("script");
    s0.src = "assets/img-zoom.js";
    s0.onerror = function () { loading = false; };
    document.head.appendChild(s0);
  }
  document.addEventListener("click", function (e) {
    if (window.__erImgZoom) return;
    var t = e.target;
    if (!t || !t.classList ||
        !(t.classList.contains("q-fig") ||
          t.classList.contains("opt-img"))) return;
    e.preventDefault(); e.stopPropagation();
    window.__erZoomSeed = t;
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/img-zoom.js";
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }, true);
})();

/* Keyboard lazy: poora code assets/keyboard.js mein, sirf
   pehli shortcut kunji (Ctrl/Cmd+K, / ya ?) par load; loader
   wahi kaam load ke turant baad kar deta hai. Test/type karte
   samay loader band rehta hai. */
(function () {
  if (window.__erKeysLoader) return;
  window.__erKeysLoader = 1;
  function en() { return window.erUiLangPref === "en"; }
  function typing(t) {
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
      t.tagName === "SELECT" || t.isContentEditable);
  }
  function busy() {
    return document.querySelector(".player-page,.instr-page") ||
      document.querySelector(".modal-overlay:not([hidden])") ||
      document.querySelector(".er-img-zoom");
  }
  function hasSearch() {
    return !!(document.getElementById("er-hero-search") ||
      document.getElementById("header-search"));
  }
  var loading = false, queue = [];
  if (window.__erKeysEarly) {
    var _early = window.__erKeysEarly;
    window.__erKeysEarly = null;
    setTimeout(function () { load(_early); }, 0);
  }
  function load(action) {
    queue.push(action);
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/keyboard.js";
    s.onload = function () {
      var q = queue; queue = [];
      q.forEach(function (a) {
        if (window.__erKeysAction) window.__erKeysAction(a);
      });
    };
    s.onerror = function () {
      loading = false;
      var q = queue; queue = [];
      /* file na aaye to khoj wala kaam yahin kar do */
      if (q.indexOf("search") >= 0) {
        var hero = document.getElementById("er-hero-search");
        var head = document.getElementById("header-search");
        var box = (hero && hero.offsetParent !== null) ? hero : head;
        if (box) { box.focus(); try { box.select(); } catch (e) {} }
      }
    };
    document.head.appendChild(s);
  }
  document.addEventListener("keydown", function (e) {
    if (window.__erKeys) return; /* asal handler lag chuka */
    if ((e.ctrlKey || e.metaKey) && !e.altKey &&
        (e.key === "k" || e.key === "K")) {
      if (busy() || !hasSearch()) return;
      e.preventDefault(); load("search"); return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing(e.target) || busy()) return;
    if (e.key === "/" && hasSearch()) {
      e.preventDefault(); load("search");
    } else if (e.key === "?") {
      e.preventDefault(); load("help");
    }
  });
  function mark() {
    ["header-search", "er-hero-search"].forEach(function (id) {
      var b = document.getElementById(id);
      if (b && !b.getAttribute("aria-keyshortcuts")) {
        b.setAttribute("aria-keyshortcuts", "Control+K");
        b.title = en() ? "Search tests (Ctrl+K)" : "टेस्ट खोजें (Ctrl+K)";
      }
    });
  }
  mark();
  var markQueued = false;
  new MutationObserver(function () {
    if (markQueued) return; markQueued = true;
    requestAnimationFrame(function () { markQueued = false; mark(); });
  }).observe(document.documentElement,
    { childList: true, subtree: true });
})();

/* Modal focus lazy: poora code assets/modal-focus.js mein,
   sirf pehla modal khulte hi load. Loader kholne wala button
   yaad rakhta hai, scroll band karta hai aur load tak Tab
   rokta hai — pehle modal par bhi focus surakshit rehta hai. */
(function () {
  if (window.__erModalLoader || window.__erModalFocus) return;
  window.__erModalLoader = 1;
  var SEL = ".modal-overlay:not([hidden]),.er-img-zoom,.er-a11y-back,.er-keys-ov";
  var loading = false, queued = false,
      lastOut = window.__erModalEarlyOut || null, prevOv = null;
  function noteOut(e) {
    var t = e.target;
    if (!t || !t.closest || t.closest(SEL)) return;
    var el = t.closest("button,a[href],input,select,textarea,[tabindex]");
    if (el) lastOut = el;
  }
  document.addEventListener("focusin", noteOut, true);
  document.addEventListener("click", noteOut, true);
  function load() {
    if (loading || window.__erModalFocus) return;
    loading = true;
    if (document.body && prevOv === null) {
      prevOv = document.body.style.overflow || "";
      document.body.style.overflow = "hidden";
    }
    window.__erModalSeed = { lastOut: lastOut, prevOv: prevOv };
    var s = document.createElement("script");
    s.src = "assets/modal-focus.js";
    s.onerror = function () {
      loading = false;
      if (document.body && prevOv !== null &&
          !document.querySelector(SEL)) {
        document.body.style.overflow = prevOv; prevOv = null;
      }
    };
    document.head.appendChild(s);
  }
  function check() {
    queued = false;
    if (!window.__erModalFocus && document.querySelector(SEL)) load();
  }
  function queue() {
    if (queued) return; queued = true;
    if (window.requestAnimationFrame) requestAnimationFrame(check);
    else setTimeout(check, 0);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || window.__erModalFocus) return;
    if (document.querySelector(SEL)) { e.preventDefault(); load(); }
  }, true);
  new MutationObserver(queue).observe(document.documentElement,
    { childList: true, subtree: true, attributes: true,
      attributeFilter: ["hidden"] });
  queue();
})();

/* Status suchna lazy: toast/aria-live ka poora code
   assets/status-toast.js mein, sirf pehli zaroorat par load
   (erAnnounce, Mark/Bookmark/Clear/raat-mode click, test ki
   ghadi, internet wapas). Loader pehla sandesh yaad rakhkar
   load ke turant baad dikha deta hai. */
(function () {
  if (window.__erStatusLoader) return;
  window.__erStatusLoader = 1;
  var loading = false,
      queue = window.__erStatusEarlyQueue || [];
  window.__erStatusQueue = queue;
  if (queue.length) setTimeout(load, 0);
  function load() {
    if (loading || window.__erStatusToast) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/status-toast.js";
    s.onload = function () { loading = false; };
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }
  window.erAnnounce = function (hi, enText, urgent) {
    queue.push(["announce", hi, enText, urgent]);
    load();
  };
  document.addEventListener("click", function (e) {
    if (window.__erStatusToast) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("#btn-mark,#btn-mark-next,#btn-bookmark," +
      "#btn-clear,#btn-night");
    if (!b) return;
    queue.push(["click", {
      id: b.id || "btn-night",
      on: b.classList.contains("is-on"),
      answered: !!document.querySelector('[data-opt][aria-pressed="true"]')
    }]);
    load();
  }, true);
  window.addEventListener("online", function () {
    if (window.__erStatusToast) return;
    queue.push(["announce", "इंटरनेट वापस आ गया",
      "You are back online", false]);
    load();
  });
  /* test ki ghadi dikhte hi load — samay padav na chhoote.
     Poll nahi: MutationObserver, ghadi milte hi band, taaki
     homepage par hamesha timer na chale. */
  var obs = null, queued = false;
  function checkTimer() {
    queued = false;
    if (window.__erStatusToast || document.getElementById("timer-val")) {
      if (obs) { obs.disconnect(); obs = null; }
      if (!window.__erStatusToast) load();
      return true;
    }
    return false;
  }
  if (!checkTimer() && window.MutationObserver) {
    obs = new MutationObserver(function () {
      if (queued) return; queued = true;
      if (window.requestAnimationFrame) requestAnimationFrame(checkTimer);
      else setTimeout(checkTimer, 0);
    });
    obs.observe(document.documentElement,
      { childList: true, subtree: true });
  }
})();

/* Result Card lazy: poora code assets/result-card.js mein,
   sirf result page ka print button dikhne par load; card code
   MutationObserver se Download/Share button jodta hai. */
(function () {
  if (window.__erResultCardLoader) return;
  window.__erResultCardLoader = 1;
  var done = false, queued = false;
  function maybe() {
    queued = false;
    if (done || !document.getElementById("btn-print-result")) return;
    done = true;
    var s = document.createElement("script");
    s.src = "assets/result-card.js";
    document.head.appendChild(s);
  }
  function queue() {
    if (queued || done) return; queued = true;
    setTimeout(maybe, 60);
  }
  function start() {
    maybe();
    if (!done && window.MutationObserver && document.body)
      new MutationObserver(queue).observe(document.body,
        { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Homepage card lazy: aaj ka sawaal + ulti ginti ka code
   assets/home-cards.js mein hai aur card homepage ke sabse
   neeche hain, isliye file (aur uske peeche qotd-pool.js)
   homepage khulte hi load NAHI hoti — pehle paint ke baad
   khaali samay (idle) mein load hoti hai, taaki neeche
   pahunchte hi card taiyaar milein aur seedha neeche jaane
   (End/scrollbar) par bhi dikhein; Data Saver/2g par idle
   load nahi, wahan sirf neeche wala hissa paas aane par
   (.site-foot IntersectionObserver rootMargin 1800px, ya
   scroll par neeche se 1600px ke andar) load hoti hai.
   Card MutationObserver se sahi jagah/kram mein judte hain,
   der se load par bhi wahi card dikhta hai. */
(function () {
  if (window.__erHomeCards) return;
  window.__erHomeCards = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var done = false, io = null, mo = null;
  function load() {
    if (done) return;
    done = true;
    if (io) io.disconnect();
    if (mo) mo.disconnect();
    window.removeEventListener("scroll", onScroll);
    if (window.__erLoadI18nLazy) window.__erLoadI18nLazy();
    var s = document.createElement("script");
    s.src = "assets/home-cards.js";
    s.async = true;
    document.head.appendChild(s);
  }
  window.__erLoadHomeCards = load;
  function nearBottom() {
    var de = document.documentElement;
    var h = Math.max(de.scrollHeight, document.body ?
      document.body.scrollHeight : 0);
    return window.scrollY > 300 &&
      h - (window.scrollY + window.innerHeight) < 1600;
  }
  function onScroll() { if (nearBottom()) load(); }
  function watch() {
    if (done) return true;
    var anchor = document.querySelector(".er-final-cta, .site-foot");
    if (!anchor) return false;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) load();
      }, { rootMargin: "1800px 0px" });
      io.observe(anchor);
    }
    return true;
  }
  function start() {
    if (watch()) { /* anchor mil gaya */ }
    else if (window.MutationObserver && document.body) {
      mo = new MutationObserver(function () {
        if (watch() && mo) { mo.disconnect(); mo = null; }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    if (window.scrollY > 300 && nearBottom()) load();
    /* Khaali samay mein pehle se load (13 Dec 2026): homepage
       bahut lamba hai aur scroll par aur badhta hai, isliye
       sirf neeche-paas wale trigger se card aksar der se aate
       the. Idle load se pehla paint halka rehta hai aur card
       neeche taiyaar milte hain. Data Saver/2g/low-data par
       idle load band — wahan scroll trigger hi chalega. */
    try {
      var conn = navigator.connection || {};
      var slow = conn.saveData ||
        /^(slow-)?2g$/.test(conn.effectiveType || "") ||
        (window.erLowDataOn && window.erLowDataOn());
      if (!slow) {
        if (window.requestIdleCallback)
          requestIdleCallback(function () { load(); },
            { timeout: 4000 });
        else setTimeout(load, 3500);
      }
    } catch (e) {}
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile My Study kendra collapse (17 Dec 2026): 97 kendra card
   phone par ~1,900px lete the, Practice Centre bahut neeche
   chala jata tha. Phone par shuru mein 12 kendra, baaki ek
   button se; khoj/samuh-chip/pin par sab match dikhte hain. */
(function () {
  var expanded = false;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refresh(root) {
    var input = root.querySelector("[data-er-kendra-search]");
    var chip = root.querySelector(
      ".er-kendra-chip[aria-pressed='true']" +
      ":not([data-er-kendra-group='all'])");
    var searching = (input && input.value.trim()) || chip;
    root.classList.toggle("er-kendra-collapsed",
      !expanded && !searching);
    var btn = root.querySelector("#er-kendra-more");
    if (btn) {
      var n = root.querySelectorAll(".er-kendra-closed").length;
      btn.textContent = searching
        ? (isEnglish() ? "Search results are shown above"
                       : "खोज के परिणाम ऊपर दिख रहे हैं")
        : expanded
          ? (isEnglish() ? "Show fewer centres ▴"
                         : "कम केंद्र दिखाओ ▴")
          : (isEnglish() ? "Show all " + n + " centres ▾"
                         : "सभी " + n + " केंद्र देखो ▾");
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
  }
  function init() {
    var root = document.getElementById("er-my-study");
    if (!root || root.querySelector("#er-kendra-more")) return;
    var cards = root.querySelectorAll(".er-kendra-closed");
    var search = root.querySelector("#er-kendra-search-card");
    if (!search || cards.length < 20) return;
    cards.forEach(function (c) {
      var pin = c.querySelector(".er-kendra-pin[aria-pressed='true']");
      if (pin) c.classList.add("er-kendra-keep");
    });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "er-kendra-more";
    btn.className = "btn btn-ghost er-kendra-more";
    btn.addEventListener("click", function () {
      expanded = !expanded;
      refresh(root);
      if (!expanded)
        search.scrollIntoView({ block: "start" });
    });
    search.appendChild(btn);
    root.addEventListener("input", function (e) {
      if (e.target.matches("[data-er-kendra-search]"))
        setTimeout(function () { refresh(root); }, 60);
    });
    root.addEventListener("click", function (e) {
      if (e.target.closest(".er-kendra-chip") ||
          e.target.closest("[data-er-kendra-all='1']")) {
        if (e.target.closest("[data-er-kendra-all='1']"))
          expanded = true;
        setTimeout(function () { refresh(root); }, 80);
      }
      var pin = e.target.closest(".er-kendra-pin");
      if (pin) setTimeout(function () {
        var card = pin.closest(".er-kendra-closed");
        if (card) card.classList.toggle("er-kendra-keep",
          pin.getAttribute("aria-pressed") === "true");
      }, 80);
    });
    refresh(root);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; init(); }, 120);
  });
  function start() {
    init();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile series list collapse (17 Dec 2026): ek exam ki series
   page par 36-109 test row phone par hazaron px lete the.
   Phone par pehle 10 test dikhte hain, baaki "aur test dekho"
   button se khulte hain; tab/filter badalne par ginati phir
   se hoti hai, adhura (resume) test hamesha dikhta hai. */
(function () {
  var LIMIT = 10;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refreshPanel(panel) {
    var rows = panel.querySelectorAll(":scope > .test-row");
    var btn = panel.nextElementSibling;
    if (!btn || !btn.classList.contains("er-list-more")) btn = null;
    if (getComputedStyle(panel).display === "none") {
      if (btn) btn.hidden = true;
      return;
    }
    if (rows.length <= LIMIT) {
      panel.classList.add("er-list-open");
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost er-list-more";
      btn.addEventListener("click", function () {
        panel.dataset.erOpen =
          panel.dataset.erOpen === "1" ? "" : "1";
        refreshPanel(panel);
        if (panel.dataset.erOpen !== "1")
          panel.scrollIntoView({ block: "start" });
      });
      panel.parentNode.insertBefore(btn, panel.nextSibling);
    }
    rows.forEach(function (r) {
      if (r.querySelector(".resume-info"))
        r.classList.add("er-row-keep");
    });
    /* ginati ke liye ek pal sab kholo, taaki filter se chhupe
       row aur collapse se chhupe row alag pehchane jaayein */
    panel.classList.add("er-list-open");
    var visible = 0, kept = 0, seen = 0;
    rows.forEach(function (r) {
      if (getComputedStyle(r).display === "none" &&
          !r.classList.contains("er-row-keep")) return;
      visible++;
      var keep = visible <= LIMIT ||
        r.classList.contains("er-row-keep");
      r.classList.toggle("er-row-hidden", !keep);
      if (keep) kept++;
    });
    var open = panel.dataset.erOpen === "1" || visible <= LIMIT;
    panel.classList.toggle("er-list-open", open);
    [...panel.children].forEach(function (c) {
      if (c.classList.contains("test-row")) seen++;
      if (c.classList.contains("year-divider"))
        c.classList.toggle("er-row-divider-hidden",
          !open && seen >= LIMIT);
    });
    if (visible <= LIMIT) { btn.hidden = true; return; }
    btn.hidden = false;
    var rest = visible - kept;
    var label = open
      ? (isEnglish() ? "Show fewer tests ▴"
                     : "कम टेस्ट दिखाओ ▴")
      : (isEnglish() ? "Show " + rest + " more tests ▾"
                     : "और " + rest + " टेस्ट देखो ▾");
    if (btn.textContent !== label) btn.textContent = label;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function init() {
    document.querySelectorAll(".series-panel").forEach(refreshPanel);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; init(); }, 120);
  });
  function start() {
    init();
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
      document.addEventListener("click", function (e) {
        if (e.target.closest("#series-page") &&
            !e.target.closest(".er-list-more"))
          setTimeout(init, 90);
      });
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile PYQ bada update (17 Dec 2026): PYQ page par 384 paper
   card phone par scroll karte-karte page 26,406px lamba ho jata
   tha, Subject-wise hissa upar dab jata tha. Phone par pehle 12
   paper, baaki ek bade button se; khaali exam heading nahi
   dikhta, band haalat mein auto-load bhi rukta hai. Chapter ke
   Part (53 tak) bhi pehle 15, baaki button se; Part khoj par
   saare match dikhte hain. Desktop par sab jaisa tha. */
(function () {
  var PAPER_LIMIT = 12, PART_LIMIT = 15;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function setLabel(btn, label) {
    if (btn.textContent !== label) btn.textContent = label;
  }
  function refreshPapers() {
    var head = document.getElementById("er-pyq-head");
    var sec = document.getElementById("test-sections");
    var btn = document.getElementById("er-papers-more");
    if (!head || !sec || head.hidden ||
        getComputedStyle(head).display === "none" ||
        getComputedStyle(sec).display === "none") {
      if (btn) btn.hidden = true;
      return;
    }
    var shown = Array.prototype.filter.call(
      sec.querySelectorAll(".cat-card"),
      function (c) { return c.style.display !== "none"; });
    if (shown.length <= PAPER_LIMIT) {
      sec.classList.remove("er-papers-collapsed");
      sec.querySelectorAll(".er-paper-hidden,.er-block-hidden," +
        ".er-divider-hidden").forEach(function (e) {
        e.classList.remove("er-paper-hidden", "er-block-hidden",
          "er-divider-hidden");
      });
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "er-papers-more";
      btn.className = "btn btn-ghost er-papers-more";
      btn.addEventListener("click", function () {
        var s = document.getElementById("test-sections");
        s.dataset.erPapersOpen =
          s.dataset.erPapersOpen === "1" ? "" : "1";
        refreshPapers();
        if (s.dataset.erPapersOpen !== "1")
          s.scrollIntoView({ block: "start" });
      });
      sec.parentNode.insertBefore(btn, sec.nextSibling);
    }
    var open = sec.dataset.erPapersOpen === "1";
    shown.forEach(function (c, i) {
      c.classList.toggle("er-paper-hidden", i >= PAPER_LIMIT);
    });
    sec.querySelectorAll(".exam-block,.cat-block")
      .forEach(function (blk) {
        var keep = Array.prototype.some.call(
          blk.querySelectorAll(".cat-card"), function (c) {
            return c.style.display !== "none" &&
              !c.classList.contains("er-paper-hidden");
          });
        blk.classList.toggle("er-block-hidden", !keep);
      });
    sec.querySelectorAll(".cat-grid").forEach(function (g) {
      var pending = [];
      Array.prototype.forEach.call(g.children, function (ch) {
        if (ch.classList.contains("year-divider")) pending.push(ch);
        else if (ch.classList.contains("cat-card") &&
                 ch.style.display !== "none" &&
                 !ch.classList.contains("er-paper-hidden")) {
          pending.forEach(function (d) {
            d.classList.remove("er-divider-hidden");
          });
          pending = [];
        }
      });
      pending.forEach(function (d) {
        d.classList.add("er-divider-hidden");
      });
    });
    sec.classList.toggle("er-papers-collapsed", !open);
    var wrap = document.getElementById("er-more-wrap");
    if (wrap) wrap.hidden = !open;
    var total = shown.length;
    var sc = document.getElementById("search-count");
    if (sc) {
      var m = sc.textContent.replace(/,/g, "")
        .match(/(\d+)\s*(पेपर|papers|टेस्ट|tests)/);
      if (m) total = Math.max(total, parseInt(m[1], 10));
    }
    var rest = total - PAPER_LIMIT;
    btn.hidden = false;
    setLabel(btn, open
      ? (isEnglish() ? "Show fewer papers ▴"
                     : "कम पेपर दिखाओ ▴")
      : (isEnglish() ? "Show " + rest + " more papers ▾"
                     : "और " + rest + " पेपर देखो ▾"));
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function refreshParts() {
    var grid = document.querySelector(
      ".er-pyq-page .er-pyq-ch-grid:has(> [data-pyq-part])");
    var btn = document.getElementById("er-parts-more");
    if (!grid) { if (btn) btn.hidden = true; return; }
    var parts = Array.prototype.slice.call(
      grid.querySelectorAll("[data-pyq-part]"));
    var inp = document.getElementById("er-pyq-part-search");
    var searching = inp && inp.value.trim();
    if (parts.length <= PART_LIMIT || searching) {
      grid.classList.remove("er-parts-collapsed");
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "er-parts-more";
      btn.className = "btn btn-ghost er-parts-more";
      btn.addEventListener("click", function () {
        var g = document.querySelector(
          ".er-pyq-page .er-pyq-ch-grid:has(> [data-pyq-part])");
        if (!g) return;
        g.dataset.erPartsOpen =
          g.dataset.erPartsOpen === "1" ? "" : "1";
        refreshParts();
        if (g.dataset.erPartsOpen !== "1")
          g.scrollIntoView({ block: "start" });
      });
      grid.parentNode.insertBefore(btn, grid.nextSibling);
    } else if (btn.previousElementSibling !== grid) {
      grid.parentNode.insertBefore(btn, grid.nextSibling);
    }
    var open = grid.dataset.erPartsOpen === "1";
    parts.forEach(function (p, i) {
      p.classList.toggle("er-part-hidden", i >= PART_LIMIT);
    });
    grid.classList.toggle("er-parts-collapsed", !open);
    btn.hidden = false;
    setLabel(btn, open
      ? (isEnglish() ? "Show fewer Parts ▴"
                     : "कम Part दिखाओ ▴")
      : (isEnglish()
          ? "Show " + (parts.length - PART_LIMIT) + " more Parts ▾"
          : "और " + (parts.length - PART_LIMIT) + " Part देखो ▾"));
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function refresh() { refreshPapers(); refreshParts(); }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true,
        attributes: true, attributeFilter: ["style", "hidden"] });
      document.addEventListener("input", function (e) {
        if (e.target.id === "er-pyq-part-search")
          setTimeout(refreshParts, 60);
      });
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile home bada update (17 Dec 2026): home par 6 exam-group
   (SSC, Railways, Subject-wise, Defence, Banking, State) ek ke
   neeche ek ~1,432px lete the, page 3,439px lamba tha aur
   "aaj ka sawal" + countdown bahut neeche dab jaate the. Phone
   par pehle 3 group, baaki ek bade button se. Desktop par sab
   jaisa tha. */
(function () {
  var LIMIT = 3;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refresh() {
    var sec = document.getElementById("series-sections");
    var btn = document.getElementById("er-home-cat-more");
    if (!sec || !document.querySelector(".er-hero")) {
      if (btn) btn.hidden = true;
      return;
    }
    var blocks = Array.prototype.slice.call(
      sec.querySelectorAll(":scope > .cat-block"));
    if (blocks.length <= LIMIT) {
      sec.classList.remove("er-home-cat-collapsed");
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "er-home-cat-more";
      btn.className = "btn btn-ghost er-home-cat-more";
      btn.addEventListener("click", function () {
        var s = document.getElementById("series-sections");
        if (!s) return;
        s.dataset.erHomeCatOpen =
          s.dataset.erHomeCatOpen === "1" ? "" : "1";
        refresh();
      });
      sec.parentNode.insertBefore(btn, sec.nextSibling);
    } else if (btn.previousElementSibling !== sec) {
      sec.parentNode.insertBefore(btn, sec.nextSibling);
    }
    var open = sec.dataset.erHomeCatOpen === "1";
    blocks.forEach(function (blk, i) {
      blk.classList.toggle("er-home-cat-hidden", i >= LIMIT);
    });
    sec.classList.toggle("er-home-cat-collapsed", !open);
    var rest = blocks.length - LIMIT;
    var label = open
      ? (isEnglish() ? "Show fewer exam groups ▴"
                     : "कम परीक्षा-समूह दिखाओ ▴")
      : (isEnglish()
          ? "Show " + rest + " more exam groups ▾"
          : "और " + rest + " परीक्षा-समूह देखो ▾");
    if (btn.textContent !== label) btn.textContent = label;
    btn.hidden = false;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile home bada update (17 Dec 2026): My Study lazy-load hokar
   phone par 2,483px khul jaata tha, home 2,759 -> 5,307px ho
   jaata tha aur "aaj ka sawal" + countdown bahut neeche dab
   jaate the. Phone par dono bade hisse (Aaj aur Lakshya / Apna
   Abhyaas Banao) band rahenge, bade 52px button dabane par ek
   khulega, dusra band rahega. Desktop par sab jaisa tha. */
(function () {
  var GROUPS = [
    { id: "er-study-today",
      hi: "आज और लक्ष्य — लक्ष्य, टाइमर, Daily Quiz",
      en: "Today & Goal — goal, timer, Daily Quiz" },
    { id: "er-study-progress",
      hi: "Progress और दोहराव — गलती नोटबुक, Bookmark",
      en: "Progress & Revision — mistake notebook, bookmarks" },
    { id: "er-study-practice",
      hi: "अपना अभ्यास बनाओ — अपना टेस्ट, Progress, केंद्र",
      en: "Build Your Practice — custom test, progress, centres" }
  ];
  /* 19 Dec 2026 mobile bada update: My Study page phone par
     lagbhag khaali tha — accordion ke bade button CSS takraav se
     chhipe the aur dono hisse band the, sirf kendra box dikhta
     tha. Ab My Study (#my-study) mein saare hisse khule milenge,
     Practice (#practice-centre) mein abhyaas wala hissa khula,
     aur home par accordion button inline style se pakka dikhega
     (keval phone par; desktop par sab jaisa tha). */
  function viewMode() {
    var h = window.location.hash || "";
    if (h === "#my-study") return "study";
    if (h === "#practice-centre") return "practice";
    return "home";
  }
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refresh() {
    var study = document.getElementById("er-my-study");
    if (!study || !document.querySelector(".er-hero")) return;
    GROUPS.forEach(function (g) {
      var grp = document.getElementById(g.id);
      if (!grp) return;
      var btn = document.getElementById("er-study-toggle-" + g.id);
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.id = "er-study-toggle-" + g.id;
        btn.className = "btn btn-ghost er-study-toggle";
        btn.addEventListener("click", function () {
          var s = document.getElementById("er-my-study");
          if (!s) return;
          s.dataset.erStudyOpen =
            s.dataset.erStudyOpen === g.id ? "" : g.id;
          refresh();
        });
        grp.parentNode.insertBefore(btn, grp);
      } else if (btn.nextElementSibling !== grp) {
        grp.parentNode.insertBefore(btn, grp);
      }
      var mode = viewMode();
      var open = mode === "study" ? true
        : mode === "practice" ? g.id === "er-study-practice"
        : study.dataset.erStudyOpen === g.id;
      grp.classList.toggle("er-study-group-closed", !open);
      /* Button dikhna CSS takraav par na chhodo: My Study/Practice
         mein hisse khule hain isliye button band, home phone par
         button pakka dikhe, desktop par band. */
      /* Home chhota rahe (Amarjeet ka faisla): wahan keval kendra
         khojo box, accordion button nahi. Saari samagri My Study
         page par khuli milti hai. */
      var showBtn = false;
      btn.style.setProperty("display", showBtn ? "block" : "none",
        "important");
      if (showBtn) {
        btn.style.setProperty("width", "100%", "important");
        btn.style.setProperty("min-height", "52px", "important");
        btn.style.setProperty("margin", "8px 0 2px", "important");
        btn.style.setProperty("padding", "10px 12px", "important");
        btn.style.setProperty("font-size", "14px", "important");
        btn.style.setProperty("font-weight", "800", "important");
        btn.style.setProperty("text-align", "left", "important");
        btn.style.setProperty("border-radius", "12px", "important");
        btn.style.setProperty("white-space", "normal", "important");
      }
      var label = (isEnglish() ? g.en : g.hi) + (open ? " ▴" : " ▾");
      if (btn.textContent !== label) btn.textContent = label;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    /* My Study mein home chhota rakhne wale CSS niyam (group aur
       pehle card chhipaane wale) bhi lag jaate the, isliye page
       khaali dikhta tha. Wahan har group aur uske card inline
       style se pakka dikhao; kendra card band-khula jaisa hai
       waisa rahe (97 kendra ek saath nahi). Home/Practice par
       ye inline style hata do taaki purana roop wapas aaye. */
    var studyMode = viewMode() === "study";
    study.querySelectorAll(".er-study-group").forEach(function (grp) {
      if (studyMode) {
        grp.style.setProperty("display", "block", "important");
        grp.dataset.erStudyForced = "1";
      } else if (grp.dataset.erStudyForced) {
        grp.style.removeProperty("display");
        delete grp.dataset.erStudyForced;
      }
      Array.prototype.forEach.call(grp.children, function (card) {
        if (card.classList.contains("er-kendra-closed")) return;
        if (studyMode) {
          card.style.setProperty("display", "block", "important");
          card.dataset.erStudyForced = "1";
        } else if (card.dataset.erStudyForced) {
          card.style.removeProperty("display");
          delete card.dataset.erStudyForced;
        }
      });
    });
    /* Purane chhote jump button ab inhi bade button ka kaam
       karte hain, isliye phone par dohrao hatao (CSS). */
    study.classList.add("er-study-accordion");
    /* Seedhe #my-study / #practice-centre link se khulne par
       neeche wala button bhi wahi chuna hua dikhe. */
    var mode2 = viewMode();
    if (mode2 !== "home") {
      document.querySelectorAll("[data-er-mnav]").forEach(function (b) {
        if (b.getAttribute("data-er-mnav") === mode2)
          b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
    }
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
    /* Sidebar se My Study dabane par pehla hissa khula mile. */
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("a,button");
      if (!t || !/My Study|Practice/.test(t.textContent || "")) return;
      /* Page dobara render hota hai, isliye kai baar jaancho. */
      [350, 1200, 2500].forEach(function (ms) {
        setTimeout(refresh, ms);
      });
    }, true);
    window.addEventListener("hashchange", function () {
      [100, 800, 2000].forEach(function (ms) {
        setTimeout(refresh, ms);
      });
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile Result bada update (17 Dec 2026): Result page 2,295px
   (360px) tha — neeche chipki action patti mein 8 button 2 pankti
   (112px) mein saamagri dhakte the, aur neeche "Section-wise
   Time" (360px) + "Performance Overview" (249px, Report Card ki
   dohraai) lambe card the. Ab phone par mukhya button
   (Analysis/Solutions/Reattempt/chaute sawaal) ek hi pankti mein,
   Print/Download/Share/Test List "aur vikalp" button ke peeche;
   dono lambe card bade 52px button se band milein, dabane par
   khulein. Desktop par sab jaisa tha (CSS keval <=640px). */
(function () {
  var SECONDARY = ["btn-print-result", "btn-result-card",
    "btn-result-share", "btn-to-home"];
  var CARDS = /^(सेक्शन-वार समय|Section-wise Time|Performance Overview)$/;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refresh() {
    var thanks = document.querySelector(".thanks-card");
    if (!thanks) return;
    var bar = thanks.querySelector(":scope > div");
    if (bar) {
      var firstSecondary = null;
      SECONDARY.forEach(function (id) {
        var el = bar.querySelector("#" + id);
        if (el) {
          if (!el.classList.contains("er-result-secondary"))
            el.classList.add("er-result-secondary");
          if (!firstSecondary) firstSecondary = el;
        }
      });
      var toggle = bar.querySelector(".er-result-more");
      if (!toggle) {
        toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "outline-cyan-btn er-result-more";
        toggle.addEventListener("click", function () {
          bar.classList.toggle("er-actions-open");
          refresh();
        });
        if (firstSecondary) bar.insertBefore(toggle, firstSecondary);
        else bar.appendChild(toggle);
      } else if (firstSecondary &&
                 toggle.nextElementSibling !== firstSecondary &&
                 !bar.classList.contains("er-actions-open")) {
        bar.insertBefore(toggle, firstSecondary);
      }
      var open = bar.classList.contains("er-actions-open");
      var label = isEnglish()
        ? (open ? "Fewer options ▴" : "More options ▾")
        : (open ? "कम विकल्प ▴" : "और विकल्प ▾");
      if (toggle.textContent !== label) toggle.textContent = label;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    var view = thanks.closest(".view-in") || document;
    view.querySelectorAll("section.tb-card").forEach(function (card) {
      var head = card.querySelector("h2, h3");
      if (!head || !CARDS.test(head.textContent.trim())) return;
      var btn = card.previousElementSibling;
      if (!btn || !btn.classList.contains("er-result-toggle")) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-ghost er-result-toggle";
        btn.addEventListener("click", function () {
          card.dataset.erResultOpen =
            card.dataset.erResultOpen === "1" ? "" : "1";
          refresh();
        });
        card.parentNode.insertBefore(btn, card);
      }
      var cardOpen = card.dataset.erResultOpen === "1";
      var closed = !cardOpen;
      if (card.classList.contains("er-result-closed") !== closed)
        card.classList.toggle("er-result-closed", closed);
      var text = head.textContent.trim() + (cardOpen ? " ▴" : " ▾");
      if (btn.textContent !== text) btn.textContent = text;
      btn.setAttribute("aria-expanded", cardOpen ? "true" : "false");
    });
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile Solutions bada update (17 Dec 2026): Solutions page
   2,762px (360px) tha — sawalon ki palette (section summary +
   25 number, 552px) hal ke sabse neeche dabi thi, kisi sawal par
   jaane ke liye poora page scroll karna padta tha. Ab phone par
   palette neeche se khulne wali sheet hai, footer mein
   "☰ Questions" button se kahin se bhi khulti hai, number dabane
   par band hokar wahi sawal khulta hai. Desktop par sab jaisa
   tha (CSS keval <=640px, button phone par hi dikhta hai). */
(function () {
  function refresh() {
    var page = document.querySelector(".player-page");
    if (!page || !page.querySelector(".sol-body")) return;
    var footer = page.querySelector(".player-footer");
    var rail = page.querySelector(".palette-rail");
    if (!footer || !rail) return;
    page.classList.add("er-sol-page");
    var paper = null;
    footer.querySelectorAll("button").forEach(function (b) {
      if (/Question Paper/.test(b.textContent)) paper = b;
    });
    if (paper && !paper.dataset.erOrig && window.innerWidth <= 640) {
      paper.dataset.erOrig = paper.textContent;
      paper.textContent = "Paper";
    }
    if (!footer.querySelector(".er-sol-pal-btn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "foot-btn foot-light er-sol-pal-btn";
      btn.textContent = "☰ Questions";
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", function () {
        var open = page.classList.toggle("er-sol-pal-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      if (paper) footer.insertBefore(btn, paper);
      else footer.appendChild(btn);
    }
    if (!page.querySelector(".er-sol-scrim")) {
      var scrim = document.createElement("div");
      scrim.className = "er-sol-scrim";
      scrim.addEventListener("click", function () {
        page.classList.remove("er-sol-pal-open");
      });
      page.appendChild(scrim);
    }
    if (!rail.dataset.erSolBound) {
      rail.dataset.erSolBound = "1";
      rail.addEventListener("click", function (e) {
        if (e.target.closest(".pal-tile, .pal-close"))
          page.classList.remove("er-sol-pal-open");
      });
    }
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile Instructions bada update (17 Dec 2026): Instructions
   page phone par 1,975px (360px) tha — Declaration aur
   "I am ready to begin" button y=1,513 par, Offline/Pacing/
   Guess/Palette ke lambe panel ke neeche dabe the; test shuru
   karne ke liye poora page scroll karna padta tha. Ab phone par
   Declaration + Ready button Mode/Marking ke turant baad aata
   hai, aur Offline/Pacing/Guess/Palette band mile hue bade
   heading-button hain — dabane par khulte hain, phir band.
   Desktop par sab jaisa tha (CSS keval <=640px). */
(function () {
  var FOLDS = [
    ["pacing", /Pacing|गति योजना/],
    ["guess", /Guess|अनुमान रणनीति/],
    ["palette", /Palette/]
  ];
  function tag(panel, kind) {
    if (!panel || panel.dataset.erFold) return;
    panel.dataset.erFold = kind;
    panel.classList.add("er-instr-fold");
    var head = panel.querySelector("h2, h3");
    if (!head) return;
    head.classList.add("er-instr-fold-head");
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    head.setAttribute("aria-expanded", "false");
    var arrow = document.createElement("span");
    arrow.className = "er-instr-fold-arrow";
    arrow.textContent = "▾";
    head.appendChild(arrow);
    function toggle() {
      if (window.innerWidth > 640) return;
      var open = panel.classList.toggle("er-instr-open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      arrow.textContent = open ? "▴" : "▾";
    }
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  }
  function refresh() {
    var page = document.querySelector(".instr-page");
    if (!page) return;
    tag(page.querySelector(".er-off-panel"), "offline");
    page.querySelectorAll(".instr-panel").forEach(function (panel) {
      if (panel.querySelector(".declare-box")) {
        panel.classList.add("er-instr-declare");
        return;
      }
      var head = panel.querySelector("h2, h3");
      if (!head) return;
      for (var i = 0; i < FOLDS.length; i++) {
        if (FOLDS[i][1].test(head.textContent)) { tag(panel, FOLDS[i][0]); break; }
      }
    });
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile Series/Test-list bada update (17 Dec 2026): series page
   phone par 2,363px (360px) tha — pehla Start Now button y=749
   par tha, kyunki tabs do pankti (82px), filter ke baad Offline
   panel (164px) poora khula test list se pehle aata tha. Ab
   phone par Offline panel band heading-button hai (dabane par
   khulta hai), tabs/filter ek pankti mein side-scroll hote
   hain, head aur test-row compact hain — pehla test turant
   dikhta hai. Desktop par sab jaisa tha (CSS keval <=640px). */
(function () {
  function tag(panel) {
    if (!panel || panel.dataset.erSeriesFold) return;
    panel.dataset.erSeriesFold = "1";
    panel.classList.add("er-series-fold");
    var head = panel.querySelector("h2, h3");
    if (!head) return;
    head.classList.add("er-series-fold-head");
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    head.setAttribute("aria-expanded", "false");
    var arrow = document.createElement("span");
    arrow.className = "er-series-fold-arrow";
    arrow.textContent = "▾";
    head.appendChild(arrow);
    function toggle() {
      if (window.innerWidth > 640) return;
      var open = panel.classList.toggle("er-series-open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      arrow.textContent = open ? "▴" : "▾";
    }
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  }
  function refresh() {
    document.querySelectorAll(".er-offs-panel").forEach(tag);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile PYQ bada update (17 Dec 2026): filter panel phone par
   148px poora khula paper list se pehle aata tha. Ab phone par
   band heading-button hai — dabane par khulta hai, phir band.
   Desktop par button chhupa hai aur panel jaisa tha waisa. */
(function () {
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function label(open) {
    return (isEnglish() ? "Filters" : "फ़िल्टर") +
      (open ? " ▴" : " ▾");
  }
  function tag(panel) {
    if (!panel || panel.dataset.erSfFold) return;
    panel.dataset.erSfFold = "1";
    panel.classList.add("er-sf-folded");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "er-sf-fold-btn";
    btn.textContent = label(false);
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      var open = panel.classList.toggle("er-sf-folded") === false;
      btn.textContent = label(open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    panel.parentNode.insertBefore(btn, panel);
    panel._erSfBtn = btn;
  }
  function refresh() {
    document.querySelectorAll(".er-sf").forEach(function (panel) {
      tag(panel);
      if (panel._erSfBtn)
        panel._erSfBtn.hidden = !!panel.hidden;
    });
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; refresh(); }, 120);
  });
  function start() {
    refresh();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true,
        attributes: true, attributeFilter: ["hidden"] });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* er-m0420 fixer */
(function(){if(window.__erM0420)return;window.__erM0420=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.player-page .tb-topbar',{'min-height':'46px','height':'46px','padding':'1px 6px','gap':'6px'});
  all('.player-page .tb-back',{'width':'38px','height':'38px','min-width':'38px','flex':'0 0 38px'});
  all('.player-page .tb-title-wrap',{'flex':'1 1 auto','min-width':'0'});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'13.5px','line-height':'1.2'});});
  all('.player-page .q-timer',{'padding':'5px 10px','font-size':'14px','min-height':'34px','height':'34px'});
  all('.player-page .fullscreen-btn',{'width':'38px','height':'38px','min-width':'38px','min-height':'38px','flex':'0 0 38px','padding':'0'});
  all('.player-page .tb-sections',{'padding':'4px 6px','gap':'6px','min-height':'50px','height':'50px','box-sizing':'border-box'} /* er-ac1740 */);
  all('.player-page .section-pill',{'height':'36px','min-height':'36px','font-size':'13.5px','padding':'0 6px'});
  all('.player-page .q-head-row',{'padding':'3px 8px 1px' /* er-ac1740 */,'gap':'6px','min-height':'0'});
  all('.player-page .view-select',{'width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','min-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','flex':document.querySelector('.sol-body')?'0 0 calc(50% - 3px)':'0 0 88px' /*er-ac1950*/,'height':'42px','min-height':'42px' /* er-ac1850 */,'font-size':'14.5px','padding':'0 6px'} /* er-ac1740 */);
  all('.player-page .q-tools',{'height':'44px','margin-top':'4px','gap':'6px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'13px','padding':'0 2px'});
  all('.player-page .q-text',{'font-size':'17px','line-height':'1.4','margin-top':'8px','max-height':'25vh','overflow-y':'auto'});
  all('.player-page .opt-rows',{'margin-top':'4px','gap':'6px'});
  all('.player-page .opt-row',{'min-height':'58px','padding':'10px 38px 10px 10px' /*er-ac1900*/,'align-items':'center','flex':'0 0 auto'});
  all('.player-page .opt-rows',{'justify-content':'flex-start'});
  all('.player-page .opt-text',{'font-size':'15.5px','line-height':'1.35'});
  all('.player-page .player-footer',{'padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/,'gap':'7px'});
  all('.player-page .player-footer .foot-btn',{'min-height':'48px','height':'48px','font-size':'13px','letter-spacing':'-.4px','padding':'0 2px'} /* er-ac1740 */);
  all('.player-page .palette-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/,'min-height':'0'});
  all('.player-page .palette-body',{'padding':'8px 12px 10px'});
  all('.player-page .legend-grid',{'gap':'3px 10px','margin':'0 0 6px'});
  all('.player-page .legend-item',{'font-size':'12.5px','padding':'2px 0','gap':'6px'});
  all('.player-page .sec-prog',{'gap':'6px','margin-bottom':'8px'});
  all('.player-page .sec-prog-row',{'padding':'7px 9px','min-height':'0'});
  all('.player-page .sec-prog-name',{'font-size':'13.5px','line-height':'1.2'});
  all('.player-page .sec-prog-meta',{'font-size':'11.5px','line-height':'1.3'});
  all('.player-page .pal-grid2',{'gap':'6px'});
  all('.player-page .pal-tile',{'height':'46px','min-height':'46px','font-size':'15px'});
  all('.player-page .er-stem',{'max-height':'none'});
  all('.player-page .q-no',{'font-size':'16px'});
  all('.player-page .er-pal-actions',{'padding':'8px 12px','gap':'8px'});
  all('.er-cat-card',{'min-height':'0','padding':'9px'});
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'font-size':'13px','white-space':'nowrap','overflow':'hidden','flex':(/Questions/.test(t)?'1.18 1 0':/Previous|Summary/.test(t)?'1.05 1 0':/Mark & Next|Save & Next/.test(t)?'1.28 1 0':/Clear/.test(t)?'0.82 1 0':/Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.55 1 0')});});
  all('.player-page .palette-rail',{'display':'flex','flex-direction':'column','max-height':'100dvh'});
  all('.player-page .palette-body',{'overflow-y':'auto','flex':'1 1 auto','min-height':'0'});
  all('.player-page .er-pal-actions',{'flex':'0 0 auto'});
  all('.er-result-bar',{'display':'flex','gap':'7px','height':'auto','max-height':'none','padding':'6px','align-items':'stretch'});
  document.querySelectorAll('.er-result-bar > *').forEach(function(el){
    if(el.tagName==='BUTTON')set(el,{'flex':'1 1 0','min-width':'0','min-height':'50px','height':'50px','font-size':'13.5px','padding':'4px 2px','white-space':'normal','line-height':'1.15'});
    else set(el,{'display':'none'});});
  document.querySelectorAll('.player-page .q-area').forEach(function(qa){
    if(qa.querySelector('.sol-body')){var qt=qa.querySelector('.q-text');
      set(qt,{'max-height':'none','height':'auto','font-size':'16px','line-height':'1.42','overflow-y':'visible'});
      qa.querySelectorAll('.opt-row').forEach(function(o){set(o,{'min-height':'48px'});});}});
  if(document.querySelector('.er-result-bar')){
    all('.wrap,.content-col',{'padding-bottom':'96px'});
    all('.er-result-bar',{'padding':'6px','gap':'7px'});
    document.querySelectorAll('.er-result-bar > button').forEach(function(el){set(el,{'min-height':'50px','height':'50px'});});}
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0440 fixer */
(function(){if(window.__erM0440)return;window.__erM0440=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  // footer: label ke hisaab se chaudi — Previous/Questions/Summary kate nahi
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    var flex=/Questions/.test(t)?'1.18 1 0':/Previous|Summary/.test(t)?'1.05 1 0':/Mark & Next|Save & Next/.test(t)?'1.28 1 0':/Clear/.test(t)?'0.82 1 0':/Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.7 1 0';
    set(el,{'flex':flex,'font-size':'12.5px','white-space':'nowrap','overflow':'hidden','min-width':'0','padding':'0 2px'});});
  // tools: Bookmark ko zyada jagah
  document.querySelectorAll('.player-page .tool-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Bookmark/.test(t)?'1.4 1 0':/Tools/.test(t)?'0.95 1 0':'0.85 1 0'),'font-size':'13px','white-space':'nowrap','overflow':'hidden','padding':'0 2px'});});
  // test naam zyada dikhe
  all('.player-page .tb-topbar',{'padding':'1px 6px','gap':'6px'});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'12.5px'});});
  all('.player-page .q-timer',{'padding':'5px 8px','font-size':'13px'});
  // lamba sawal: neeche halka fade taaki pata chale aur hai (scroll par hat jaye)
  document.querySelectorAll('.player-page .q-text').forEach(function(el){
    var over=el.scrollHeight>el.clientHeight+4, atEnd=el.scrollTop+el.clientHeight>=el.scrollHeight-4;
    var m='none'; /* er-ac0645 fade hata, strip hai */
    if(el.style.getPropertyValue('-webkit-mask-image')!==m){el.style.setProperty('-webkit-mask-image',m,'important');el.style.setProperty('mask-image',m,'important');}
    if(!el.__erM0440s){el.__erM0440s=1;el.addEventListener('scroll',function(){f();},{passive:true});}});
  // home/list/instr/result kasaa
  all('.er-cat-card',{'min-height':'0','padding':'9px'});
  all('.er-hero',{'padding':'12px'});
  all('.series-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.series-stats',{'gap':'6px','flex-wrap':'wrap','font-size':'13px'});
  all('.er-instr-declare',{'padding':'8px'});
  all('.declare-box',{'font-size':'13px','line-height':'1.25'});
  all('.instr-col',{'padding-bottom':'112px'});
  document.querySelectorAll('.instr-page button,.instr-page [class*=mode]').forEach(function(el){
    if(/^(Exam|Practice|Exam Hall|Section Timer) Mode/.test((el.innerText||'').trim())&&(el.innerText||'').length<90)
      set(el,{'min-height':'0','padding':'10px','height':'auto'});});
  if(document.querySelector('.er-result-bar'))all('.wrap,.content-col',{'padding-bottom':'112px'});
  all('.player-page .legend-item',{'font-size':'12px'});
  all('.player-page .sec-prog-row',{'padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0500 fixer */
(function(){if(window.__erM0500)return;window.__erM0500=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  // header kasaa
  all('.topbar-in',{'padding':'4px 6px','gap':'4px'});
  all('.topbar .brand-text',{'font-size':'13.5px'});
  document.querySelectorAll('.topbar .lang-switch button,.topbar .ui-lang button').forEach(function(el){set(el,{'padding':'0 7px','font-size':'12.5px','height':'36px','min-height':'36px'});});
  all('.topbar .profile-btn',{'width':'40px','height':'40px','min-width':'40px'});
  // home/list khaali jagah kam
  all('.er-cat-card',{'min-height':'0','padding':'9px','gap':'2px'});
  all('.er-cat-counts',{'font-size':'11.5px','line-height':'1.3'});
  document.querySelectorAll('.er-cat-card h3').forEach(function(el){set(el,{'font-size':'14px','line-height':'1.2','margin':'2px 0'});});
  document.querySelectorAll('.topbar .brand-text,.topbar .brand-text *').forEach(function(el){set(el,{'font-size':'13.5px'});});
  document.querySelectorAll('.series-stats > *').forEach(function(el){if(el.offsetParent)set(el,{'min-height':'24px','height':'auto','padding-top':'2px','padding-bottom':'2px','font-size':'12px'});});
  all('.series-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.series-stats',{'gap':'4px 6px','font-size':'12.5px','flex-wrap':'wrap'});
  document.querySelectorAll('.series-stats > *').forEach(function(el){set(el,{'white-space':'nowrap','max-width':'100%'});});
  // test tools/footer: label kinare se na chipke, chaudi label hisaab se
  document.querySelectorAll('.player-page .tool-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Bookmark/.test(t)?'1.35 1 0':/Tools/.test(t)?'0.95 1 0':'0.85 1 0'),'font-size':'13px','height':'44px','min-height':'44px','padding':'0 4px','white-space':'nowrap','overflow':'hidden'});});
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    var flex=/Mark & Next|Save & Next/.test(t)?'1.35 1 0':/Questions/.test(t)?'1.15 1 0':/Previous|Summary/.test(t)?'1.1 1 0':/Clear|Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.7 1 0';
    set(el,{'flex':flex,'font-size':'12px','padding':'0 4px','letter-spacing':'-.2px','white-space':'nowrap','overflow':'hidden','min-width':'0'});});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'12px'});});
  all('.player-page .q-timer',{'font-size':'12.5px','padding':'4px 7px'});
  // palette kasaa
  all('.player-page .sec-prog-row',{'padding':'5px 7px','min-height':'0'});
  all('.player-page .sec-prog-meta',{'font-size':'11.5px','line-height':'1.3'});
  all('.player-page .legend-item',{'font-size':'11.5px','padding':'1px 0'});
  // instructions: declare na tick ho to box par narangi dhyaan, tick hote hi saaf
  document.querySelectorAll('input[type=checkbox]').forEach(function(c){
    set(c,{'width':'26px','height':'26px','min-width':'26px'});
    var box=c.closest('.declare-box,.er-instr-declare')||c.parentElement;
    if(box)set(box,{'box-shadow':c.checked?'none':'0 0 0 2px #f59e0b','border-radius':'14px'});});
  // result patti chaaron ek line
  document.querySelectorAll('.er-result-bar > button').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Analysis|Solutions|Reattempt/.test(t)?'1 1 0':'0.85 1 0'),'font-size':'12.5px','padding':'0 4px','min-width':'0','white-space':'nowrap','overflow':'hidden'});});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class','checked']});}catch(e){}
})();

/* er-m0515 fixer */
(function(){if(window.__erM0515)return;window.__erM0515=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.sidebar',{'padding':'6px 8px 10px'});
  all('.side-brand',{'padding':'2px 4px 6px','min-height':'0'});
  all('.side-nav',{'gap':'2px'});
  all('.side-group',{'padding':'3px 5px','margin':'0 0 5px','gap':'1px'});
  all('.side-label',{'height':'14px','line-height':'14px','margin':'1px 0 2px','padding':'0 6px'});
  all('.sidebar .side-item',{'min-height':'42px','height':'42px','padding':'3px 10px','font-size':'14px','margin':'0'});
  all('.sidebar .side-stats',{'padding':'5px 8px','margin':'4px 2px 2px','font-size':'11px','line-height':'1.3'});
  all('.series-tabs,.series-filter',{'gap':'6px','padding':'2px','margin':'4px 0'});
  all('.series-tabs>button,.series-filter>button',{'min-height':'42px','height':'42px','font-size':'13.5px','padding':'0 12px'});
  all('.player-page select',{'height':'36px','min-height':'36px','max-width':'112px','font-size':'13px','padding':'0 22px 0 10px'});
  all('.player-page .q-text',{'line-height':'1.45'});
  all('.player-page .opt-row',{'min-height':'58px','padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.er-cat-card',{'padding':'8px'});
  all('.er-cat-counts',{'font-size':'11px'});
  all('.report-tiles',{'gap':'6px'});
  all('.report-tile',{'padding':'7px 4px','min-height':'0'});
  all('.er-result-bar',{'bottom':'8px'});
  all('.topbar .lang-switch button,.topbar .ui-lang button',{'min-width':'44px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0535 fixer */
(function(){if(window.__erM0535)return;window.__erM0535=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.topbar-in',{'flex-wrap':'wrap','gap':'4px','padding':'4px 6px 6px','align-items':'center'});
  all('#menu-btn',{'width':'36px','min-width':'36px','height':'42px','flex':'0 0 36px','padding':'0'});
  all('.topbar-brand',{'width':'auto','min-width':'0','flex':'0 0 auto' /*er-c0300*/,'gap':'5px','padding':'0 2px','height':'42px'});
  all('.topbar-brand .brand-mark,.topbar-brand .brand-mark img',{'width':'25px','height':'25px','flex':'0 0 25px'});
  all('.topbar-brand .brand-text,.topbar-brand .brand-text b',{'font-size':'13px','letter-spacing':'-.3px','white-space':'nowrap' /* er-ac1740 */});
  all('.top-icons',{'display':'contents'});
  all('.er-ui-lang',{'flex':'0 0 auto','margin-left':'auto','height':'40px'});
  all('.er-ui-lang button',{'min-width':'42px','width':'auto','height':'40px','padding':'0 7px','font-size':'13px','flex':'0 0 auto','white-space':'nowrap'});
  all('.er-login-btn',{'width':'37px','min-width':'37px','height':'42px','flex':'0 0 37px','padding':'0'});
  all('.er-dots-wrap',{'flex':'0 0 36px','width':'36px','height':'42px','order':'5'});
  all('.er-dots-btn',{'width':'36px','min-width':'36px','height':'42px','padding':'0','font-size':'20px'});
  all('.header-search',{'order':'6','flex':'1 1 100%','height':'40px','min-height':'40px','margin':'2px 0 0'});
  all('.header-search input',{'height':'40px','font-size':'14px'});
  all('.player-page .q-tools',{'gap':'6px','flex-wrap':'nowrap'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','flex':'1 1 0','padding':'0 4px','font-size':'12.5px','white-space':'nowrap'});
  all('.player-page .tb-title-wrap',{'min-width':'0','flex':'1 1 auto'});
  all('.player-page .q-timer',{'flex':'0 0 auto','padding':'5px 9px','font-size':'13px'});
  all('.sections-info-btn',{'min-height':'44px','height':'44px','padding':'0 10px','display':'inline-flex','align-items':'center'});
  all('.series-tabs,.series-filter',{'scroll-padding':'0 14px'});
  all('.mode-card',{'min-height':'0','padding':'10px'});
  all('.instr-next',{'min-height':'52px','height':'52px'});
  all('.declare-box input[type=checkbox]',{'width':'26px','height':'26px','flex':'0 0 26px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0550 fixer */
(function(){if(window.__erM0550)return;window.__erM0550=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.topbar-in',{'gap':'3px','padding':'4px 5px 6px'});
  all('#menu-btn',{'width':'34px','min-width':'34px','flex':'0 0 34px'});
  all('.topbar-brand',{'gap':'4px','padding':'0 1px','overflow':'visible','width':'96px','min-width':'96px','flex':'0 0 96px'});
  all('.topbar-brand .brand-mark,.topbar-brand .brand-mark img',{'width':'22px','height':'22px','flex':'0 0 22px'});
  all('.topbar-brand .brand-text,.topbar-brand .brand-text b',{'font-size':'13px','letter-spacing':'-.3px'});
  all('.er-ui-lang button',{'min-width':'38px','height':'40px','padding':'0 6px','font-size':'12.5px'});
  all('.er-login-btn',{'width':'34px','min-width':'34px','flex':'0 0 34px'});
  all('.er-login-btn img,.er-login-btn svg',{'width':'22px','height':'22px'});
  all('.er-dots-wrap',{'flex':'0 0 34px','width':'34px'});
  all('.er-dots-btn',{'width':'34px','min-width':'34px'});
  all('.section-pill',{'height':'38px','min-height':'38px','font-size':'13px','padding':'0 4px','display':'inline-flex','align-items':'center','justify-content':'center'});
  all('.player-page .q-tools',{'gap':'5px','height':'44px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'12px','letter-spacing':'-.3px','padding':'0 2px'});
  all('.opt-row',{'padding-right':'38px','min-height':'54px'} /* er-ac1830 */);
  all('.opt-text',{'min-width':'0','flex':'1 1 auto','overflow-wrap':'normal','max-width':'none' /* er-ac1850 */});
  all('.opt-wrap>button:not(.opt-row)',{'width':'40px','height':'44px','right':'4px'});
  all('.player-footer button',{'height':'48px','min-height':'48px','font-size':'13px','letter-spacing':'-.4px','white-space':'nowrap','padding':'0 2px'} /* er-ac1740 */);
  all('.mode-card',{'min-height':'0','height':'auto','padding':'7px 10px','gap':'1px'});
  all('.mode-card b',{'font-size':'14px','line-height':'1.25','margin':'0'});
  all('.mode-card span',{'font-size':'11.5px','line-height':'1.3','margin':'0'});
  all('.declare-box',{'min-height':'56px','align-items':'center','padding':'8px 10px'});
  all('.declare-box input[type=checkbox]',{'width':'30px','height':'30px','min-width':'30px','max-width':'30px','min-height':'30px','max-height':'30px','flex':'0 0 30px','align-self':'center','margin':'0'});
  all('.instr-next',{'min-height':'56px','height':'56px','font-size':'15px'});
  all('.legend-item',{'min-height':'26px','font-size':'12px','align-items':'center'});
  all('.pal-sq,.pal-btn',{'height':'42px','min-height':'42px','font-size':'14px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0735 fixer */
(function(){if(window.__erM0735)return;window.__erM0735=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.player-page .tb-topbar',{'min-height':'46px','height':'46px','padding':'1px 6px'});
  all('.player-page .tb-sections',{'min-height':'50px','height':'50px','padding':'4px 6px','box-sizing':'border-box'} /* er-ac1740 */);
  all('.player-page .section-pill',{'height':'36px','min-height':'36px','font-size':'12.5px'});
  all('.player-page .q-head-row',{'padding':'3px 8px 1px' /* er-ac1740 */,'gap':'4px 6px'});
  all('.player-page .q-tools',{'height':'44px','gap':'5px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'12px'});
  all('.player-page .q-head-row select',{'height':'36px','min-height':'36px','max-width':'104px','font-size':'14px','padding':'0 26px 0 12px'});
  all('.player-page .q-area',{'gap':'0','padding':'0 10px 10px'})/*er-ac0450*/;
  all('.player-page .q-text',{'font-size':'16.2px','line-height':'1.34','max-height':'none','margin':'4px 0 0'});
  all('.player-page .opt-rows',{'flex':'0 0 auto','justify-content':'flex-start','margin-top':'4px','gap':'6px','padding':'0 2px'})/*er-ac0450*/;
  all('.player-page .opt-row',{'min-height':'48px','padding-top':'6px','padding-bottom':'6px'});
  all('.player-page .opt-text',{'font-size':'15.5px','line-height':'1.35'});
  all('.player-page .player-footer',{'gap':'6px','padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/});
  all('.player-page .player-footer .foot-marknext',{'flex':'1.3 1 0'});
  all('.player-page .player-footer .foot-clear',{'flex':'.72 1 0'});
  all('.player-page .player-footer .foot-next',{'flex':'1.3 1 0'});
  all('.player-page .player-footer .pal-toggle',{'flex':'.62 1 0','font-size':'12px'});
  all('.player-page .player-footer button',{'height':'48px','min-height':'48px','font-size':'13px','letter-spacing':'-.4px','padding':'0 2px','white-space':'nowrap','overflow':'hidden'} /* er-ac1740 */);
  /* sawal ki unchai asal bachi jagah se: lambe sawal ko zyada, chhote par vikalp turant neeche */
  var area=document.querySelector('.player-page .q-area'),stem=document.querySelector('.player-page .er-stem'),opts=document.querySelector('.player-page .opt-rows'),head=document.querySelector('.player-page .q-head-row');
  if(area&&stem&&opts&&head){
    var avail=area.clientHeight-head.offsetHeight-opts.offsetHeight-16;
    if(avail>80){var content=stem.scrollHeight;var h;if(content<=avail){h=Math.max(44,content);}else{h=Math.floor((avail-10)/22.5)*22.5+6;}set(stem,{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto' /*er-ac1900*/,'padding':'2px 4px 6px 0','margin-bottom':'0'})/*er-ac0450*/;var chip=area.querySelector('.er-stem-more');if(chip){set(chip,{'top':Math.round(stem.offsetTop+stem.offsetHeight+3)+'px','right':'16px'});}}
  }
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0800: Start dabane par test jaldi khule —
   1) test list dikhte hi test ki filein peeche (idle, low priority)
      pehle load, taaki Start par intezaar na ho;
   2) Start dabate hi turant 'test khul raha hai' skeleton,
      Instructions aate hi hat jaye. Dheeme net par khaali
      screen dekhkar student ko lagega nahi ki test atka hai. */
(function(){
  if(window.__erM0800)return; window.__erM0800=1;
  var BUNDLE=["assets/test.css","assets/player-shared.js","assets/test-ui.js"];
  var prefetched={};
  function prefetch(url){
    if(prefetched[url])return; prefetched[url]=1;
    try{
      var l=document.createElement("link");
      l.rel="prefetch"; l.href=url;
      l.as=url.slice(-4)===".css"?"style":"script";
      document.head.appendChild(l);
    }catch(e){}
  }
  function prefetchBundle(){ BUNDLE.forEach(prefetch); }
  function idle(fn){
    if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:2500});
    else setTimeout(fn,600);
  }
  var bundleQueued=false;
  function maybePrefetch(){
    if(bundleQueued)return;
    if(document.querySelector(".start-now,.series-card")){
      bundleQueued=true; idle(prefetchBundle);
    }
  }
  function showOpening(){
    if(document.querySelector(".instr-page"))return;
    if(document.getElementById("er-test-opening"))return;
    var hi=(document.documentElement.lang||"hi").indexOf("en")!==0;
    var d=document.createElement("div");
    d.id="er-test-opening"; d.setAttribute("role","status");
    d.innerHTML='<div class="er-open-spin"></div>'+
      '<div class="er-open-txt">'+(hi?"टेस्ट खुल रहा है…":"Opening your test…")+'</div>'+
      '<div class="er-open-sub">'+(hi?"धीमे इंटरनेट पर थोड़ा समय लग सकता है, पेज बंद न करें।":"On a slow connection this can take a few seconds. Please keep this page open.")+'</div>';
    document.body.appendChild(d);
    var t0=Date.now();
    var iv=setInterval(function(){
      if(document.querySelector(".instr-page,.opt-row")||Date.now()-t0>20000){
        clearInterval(iv); d.remove();
      }
    },200);
  }
  document.addEventListener("pointerdown",function(e){
    var t=e.target;
    if(t.closest&&t.closest(".series-card")) prefetchBundle();
    if(t.closest&&t.closest(".start-now")){
      prefetchBundle();
      showOpening();
    }
  },true);
  try{
    new MutationObserver(maybePrefetch).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  maybePrefetch();
})();

/* er-m0815: lambe sawal ko poori screen par bade aksharon mein
   padhen — sawal ya 'aur' chip dabane par neeche se padhai-patal
   khulta hai, poora sawal (aakriti sahit) ek saath dikhta hai,
   'Vikalp dekhen' dabate hi wapas wahi sawal, jawab waisa hi.
   Chhote sawal par patal nahi khulta. */
(function(){
  if(window.__erM0815)return; window.__erM0815=1;
  function isEn(){
    var sel=document.querySelector('.player-page .q-head-row select');
    if(sel&&sel.value)return sel.value==='en';
    return (document.documentElement.lang||'hi').indexOf('en')===0;
  }
  function closeReader(){
    var r=document.getElementById('er-q-reader');
    if(r)r.remove();
  }
  function openReader(stem){
    closeReader();
    var en=isEn();
    var wrap=document.createElement('div');
    wrap.id='er-q-reader'; wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label',en?'Full question':'पूरा सवाल');
    var clone=stem.cloneNode(true);
    clone.querySelectorAll('.er-stem-more,button').forEach(function(e){e.remove();});
    clone.removeAttribute('style'); clone.className='';
    wrap.innerHTML='<div class="er-qr-sheet"><div class="er-qr-head">'+
      '<span class="er-qr-title">'+(en?'Full question':'पूरा सवाल')+'</span>'+
      '<button type="button" class="er-qr-close">'+(en?'See options':'विकल्प देखें')+'</button></div>'+
      '<div class="er-qr-body"></div></div>';
    wrap.querySelector('.er-qr-body').appendChild(clone);
    document.body.appendChild(wrap);
    wrap.addEventListener('click',function(e){
      if(e.target===wrap||e.target.closest('.er-qr-close'))closeReader();
    });
  }
  document.addEventListener('click',function(e){
    if(window.innerWidth>640)return;
    var stem=e.target.closest?e.target.closest('.player-page .er-stem'):null;
    var chip=e.target.closest?e.target.closest('.player-page .er-stem-more'):null;
    if(chip){
      var s=document.querySelector('.player-page .er-stem');
      if(s){e.preventDefault();e.stopPropagation();openReader(s);}
      return;
    }
    if(!stem)return;
    if(e.target.closest('a,button,select,input'))return;
    if(stem.scrollHeight<=stem.clientHeight+8)return;
    if(window.getSelection&&String(window.getSelection()).length>0)return;
    openReader(stem);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')closeReader();
  });
})();

/* er-m0835: test mein kisi bhi aakriti (sawal ya vikalp) ko dabane
   par woh poori chaudaai mein badi dikhti hai, taaki chhoti tasveer
   mein akshar/aakriti saaf padh sakein. Band karke wapas wahi sawal,
   jawab waisa hi. Vikalp chunna card ke baaki hisse se hota hai. */
(function(){
  if(window.__erM0835)return; window.__erM0835=1;
  function isEn(){
    var sel=document.querySelector('.player-page .q-head-row select');
    if(sel&&sel.value)return sel.value==='en';
    return (document.documentElement.lang||'hi').indexOf('en')===0;
  }
  function closeViewer(){
    var r=document.getElementById('er-fig-viewer');
    if(r)r.remove();
  }
  function openViewer(img){
    closeViewer();
    var en=isEn();
    var wrap=document.createElement('div');
    wrap.id='er-fig-viewer'; wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label',en?'Figure':'आकृति');
    wrap.innerHTML='<div class="er-fv-sheet"><div class="er-fv-head">'+
      '<span class="er-fv-title">'+(en?'Figure':'आकृति')+'</span>'+
      '<button type="button" class="er-fv-close">'+(en?'Back':'वापस जाएँ')+'</button></div>'+
      '<div class="er-fv-body"><img alt=""></div>'+
      '<div class="er-fv-note">'+(en?'Tap the option card to choose the answer':'जवाब चुनने के लिए विकल्प कार्ड पर दबाएँ')+'</div></div>';
    var big=wrap.querySelector('.er-fv-body img');
    big.src=img.currentSrc||img.src; big.alt=img.alt||'';
    document.body.appendChild(wrap);
    wrap.addEventListener('click',function(e){
      if(e.target===wrap||e.target.closest('.er-fv-close'))closeViewer();
    });
  }
  document.addEventListener('click',function(e){
    if(window.innerWidth>640)return;
    var img=e.target.closest?e.target.closest('.player-page .er-stem img,.player-page .opt-row img'):null;
    if(!img)return;
    e.preventDefault(); e.stopPropagation();
    openViewer(img);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')closeViewer();
  });
})();

/* er-m0855: lamba sawal pehle akshar thoda chhota karke aur
   sawal-hisse ko uncha karke poora ek screen par samaaye;
   phir bhi na samaaye to 'aur' chip + padhai-patal pehle
   jaisa. Tools menu bade 2-column button mein khule.
   Practice mein jawab dete hi sahi uttar dikhai de.
   Instructions par checkbox bada (30px). */
(function(){
  if(window.__erM0855)return; window.__erM0855=1;
  var lastAns=null;
  function imp(el,prop,val){
    try{
      if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
        el.style.setProperty(prop,val,'important');
    }catch(e){}
  }
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var chk=document.querySelector('#declare-check');
      if(chk){imp(chk,'width','30px');imp(chk,'height','30px');
        imp(chk,'min-width','30px');imp(chk,'max-width','30px');
        imp(chk,'min-height','30px');imp(chk,'max-height','30px');
        imp(chk,'flex','0 0 30px');}
      var page=document.querySelector('.player-page');
      if(!page)return;
      var tools=page.querySelector('.q-tools.tools-open');
      if(tools){
        imp(tools,'display','grid');
        imp(tools,'grid-template-columns','1fr 1fr');
        imp(tools,'height','auto');
        imp(tools,'max-height','calc(100dvh - 196px)');
        imp(tools,'overflow-y','auto');
        imp(tools,'gap','8px');
        imp(tools,'position','fixed');
        imp(tools,'top','118px');imp(tools,'left','8px');
        imp(tools,'right','8px');imp(tools,'z-index','9999');
        tools.querySelectorAll('button').forEach(function(btn){
          imp(btn,'min-height','52px');
          imp(btn,'height','auto');
          imp(btn,'width','100%');
          imp(btn,'font-size','14px');
          imp(btn,'white-space','normal');
          imp(btn,'grid-column','auto');
        });
      }
      var stem=page.querySelector('.er-stem');
      var q=page.querySelector('.q-text');
      if(q){imp(q,'mask-image','none');imp(q,'-webkit-mask-image','none');}
      if(stem&&q){
        if(stem.scrollHeight>stem.clientHeight+8){
          imp(q,'font-size','15px');imp(q,'line-height','1.34');
          imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
          if(stem.scrollHeight>stem.clientHeight+8){
            imp(q,'font-size','14.5px');imp(q,'line-height','1.3');
            imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
          }
          page.classList.add('er-qfit2');
        }
        if(stem.scrollHeight<=stem.clientHeight+8){
          imp(stem,'margin-bottom','0');
          var chip=page.querySelector('.er-stem-more');
          if(chip)imp(chip,'display','none');
        }
      }
      var ans=page.querySelector('.sol-ans');
      if(ans&&stem&&q){
        imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
        imp(stem,'margin-bottom','0');
        imp(q,'font-size','15px');imp(q,'line-height','1.34');
      }
      page.classList.toggle('er-answered',!!ans);
      if(ans){
        page.querySelectorAll('.opt-row').forEach(function(o){
          imp(o,'min-height','46px');
        });
        if(ans!==lastAns){
          lastAns=ans;
          setTimeout(function(){
            try{ans.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}
          },400);
        }
      }else lastAns=null;
    }catch(e){}
  }
  var queued=false;
  function queue(){
    if(queued)return; queued=true;
    requestAnimationFrame(function(){queued=false;fit();});
  }
  try{
    new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
  }catch(e){}
  0/*er-old18 interval band*/;
  queue();
})();

/* er-m0935: Solutions ek-screen (sawal-hissa santulit unchai,
   vikalp saghan, hal turant neeche dikhe); Result aur
   Instructions mein neeche ki patti ke liye jagah. */
(function(){
  if(window.__erM0935)return; window.__erM0935=1;
  function imp(el,prop,val){try{
    if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
      el.style.setProperty(prop,val,'important');}catch(e){}}
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var page=document.querySelector('.player-page');
      if(page&&page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        var q=page.querySelector('.q-text');
        if(stem){imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-ac1900*/;imp(stem,'height','auto');
          imp(stem,'overflow-y','auto');imp(stem,'margin-bottom','0');}
        if(q){imp(q,'font-size','15px');imp(q,'line-height','1.36');
          imp(q,'max-height','124px');imp(q,'overflow-y','auto');}
        page.querySelectorAll('.opt-row').forEach(function(o){
          imp(o,'min-height','44px');imp(o,'padding-top','5px');
          imp(o,'padding-bottom','5px');imp(o,'font-size','15px');});
        var rows=page.querySelector('.opt-rows');
        if(rows){imp(rows,'gap','5px');imp(rows,'margin-top','4px');}
        var lang=page.querySelector('#player-lang');
        if(lang){imp(lang,'width','88px');imp(lang,'min-width','88px');
          imp(lang,'flex','0 0 88px');imp(lang,'height','42px');
          imp(lang,'min-height','42px');}
        page.querySelectorAll('.er-sol-toolsrow button').forEach(function(b){
          imp(b,'min-height','42px');imp(b,'height','42px');});
        var sol=page.querySelector('.sol-body');
        if(sol)imp(sol,'margin-top','6px');
      }
      if(document.querySelector('.er-result-bar')){
        var m=document.querySelector('main')||document.getElementById('app');
        if(m)imp(m,'padding-bottom','104px');
      }
      var instr=document.querySelector('.instr-page');
      if(instr)imp(instr,'padding-bottom','118px');
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m0950: Vocabulary chip/button bade aur wrap, PYQ khoj
   poori chaudai, test gap kam. */
(function(){
  if(window.__erM0950)return; window.__erM0950=1;
  function imp(el,prop,val){try{
    if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
      el.style.setProperty(prop,val,'important');}catch(e){}}
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var grid=document.querySelector('.er-vocab-grid');
      if(grid){
        imp(grid,'grid-template-columns','1fr');imp(grid,'gap','12px');
        grid.querySelectorAll('button').forEach(function(b){
          imp(b,'min-height','48px');imp(b,'white-space','nowrap');});
        var wrap=grid.parentElement;
        if(wrap)wrap.querySelectorAll('button').forEach(function(b){
          if(grid.contains(b))return;
          imp(b,'min-height','46px');
          if(b.parentElement){imp(b.parentElement,'flex-wrap','wrap');
            imp(b.parentElement,'overflow-x','visible');}});
      }
      document.querySelectorAll('.er-pyq-page input.instr-lang-select').forEach(function(i){
        imp(i,'width','100%');imp(i,'max-width','100%');
        imp(i,'display','block');imp(i,'min-height','52px');});
      var page=document.querySelector('.player-page');
      if(page&&!page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        if(stem)imp(stem,'margin-bottom','0');
        var rows=page.querySelector('.opt-rows');
        if(rows)imp(rows,'margin-top','2px');
      }
      document.querySelectorAll('.lang-wrap button').forEach(function(b){
        imp(b,'min-width','54px');imp(b,'min-height','44px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1010 fixer: inline fixer se ladkar palette/tools/legend bade saaf */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.pal-tile').forEach(function(t){
        imp(t,'height','46px');imp(t,'min-height','46px');imp(t,'font-size','15.5px');});
      document.querySelectorAll('.legend-grid,.pal-legend-rows').forEach(function(g){
        imp(g,'display','grid');imp(g,'grid-template-columns','1.12fr 1fr');imp(g,'gap','6px 10px');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(r){
        imp(r,'white-space','nowrap');imp(r,'font-size','12.5px');imp(r,'min-height','26px');
        if(/Marked and/.test(r.textContent))imp(r,'grid-column','1 / -1');});
      document.querySelectorAll('.q-tools:not(.tools-open)').forEach(function(t){
        imp(t,'height','auto');imp(t,'max-height','none');});
      document.querySelectorAll('.q-tools:not(.tools-open) .tool-btn').forEach(function(b){
        imp(b,'height','44px');imp(b,'min-height','44px');});
      var page=document.querySelector('.player-page');
      if(page&&!page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        if(stem)imp(stem,'margin-bottom','0');
        var rows=page.querySelector('.opt-rows');
        if(rows)imp(rows,'margin-top','2px');
      }
      document.querySelectorAll('.declare-box input[type=checkbox]').forEach(function(c){
        imp(c,'width','32px');imp(c,'height','32px');imp(c,'min-width','32px');
        imp(c,'max-width','32px');imp(c,'min-height','32px');imp(c,'max-height','32px');
        imp(c,'flex','0 0 32px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1030 fixer: purane inline fixer ki barabar-unchai wali bandish
   hatakar vikalp card ko path jitna badhne do, path kata na rahe */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.player-page:not(:has(.sol-body)) .opt-rows').forEach(function(r){imp(r,'height','auto');imp(r,'max-height','calc(100dvh - 468px)');imp(r,'overflow-y','auto');imp(r,'flex','0 1 auto') /*er-e0415*/;});
      document.querySelectorAll('.player-page .opt-wrap').forEach(function(w){
        imp(w,'flex','0 0 auto');imp(w,'height','auto');imp(w,'min-height','52px');});
      document.querySelectorAll('.player-page .opt-row').forEach(function(r){
        imp(r,'flex','0 0 auto');imp(r,'height','auto');imp(r,'min-height','52px');
        imp(r,'overflow','visible');imp(r,'align-items','center');imp(r,'padding','7px 12px');});
      document.querySelectorAll('.player-page .opt-text').forEach(function(t){
        imp(t,'height','auto');imp(t,'max-height','none');imp(t,'overflow','visible');
        imp(t,'line-height','1.32');imp(t,'font-size','15.5px');imp(t,'white-space','normal');});
      document.querySelectorAll('.er-ui-lang button').forEach(function(b){
        imp(b,'min-height','44px');imp(b,'padding','0 7px');});
      document.querySelectorAll('.brand-text').forEach(function(t){
        imp(t,'font-size','14px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.player-page .er-stem').forEach(function(t){
        imp(t,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-ac1900*/;imp(t,'overflow-y','auto');});
      document.querySelectorAll('.declare-box label').forEach(function(l){
        imp(l,'min-height','52px');imp(l,'display','flex');
        imp(l,'align-items','center');imp(l,'gap','10px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1045 fixer: purane inline fixer ke upar hal/sawal/header naap rakho */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.topbar-brand,.topbar-brand span,.topbar-brand em').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'letter-spacing','-.2px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.topbar-brand img').forEach(function(t){
        imp(t,'width','22px');imp(t,'height','22px');});
      document.querySelectorAll('.er-ui-lang button').forEach(function(b){
        imp(b,'min-width','40px');imp(b,'min-height','42px');imp(b,'padding','0 6px');imp(b,'font-size','12.5px');});
      document.querySelectorAll('.player-page .q-text').forEach(function(t){
        imp(t,'-webkit-mask-image','none');imp(t,'mask-image','none');});
      document.querySelectorAll('.player-page:not(.er-sol-page) .er-stem').forEach(function(t){
        /* er-m1825: chhoti unchai par sawal-hissa sikude, vikalp footer ke upar rahen */
        if(window.innerHeight<=760){imp(t,'height','auto');imp(t,'flex','0 1 auto');imp(t,'max-height',window.innerHeight<700?'140px':'none');imp(t,'min-height','0');imp(t,'overflow-y','auto');}
        else{imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','38vh');imp(t,'overflow-y','auto');}});
      document.querySelectorAll('.er-sol-page .q-text').forEach(function(t){
        imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');
        imp(t,'font-size','14.5px');imp(t,'line-height','1.4');});
      document.querySelectorAll('.er-sol-page .er-stem').forEach(function(t){
        imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');});
      document.querySelectorAll('.er-sol-page .opt-row').forEach(function(r){
        imp(r,'height','auto');imp(r,'flex','0 0 auto');imp(r,'min-height','46px');imp(r,'padding','5px 10px');});
      document.querySelectorAll('.er-sol-page .opt-text').forEach(function(t){
        imp(t,'font-size','14.5px');imp(t,'line-height','1.28');});
      document.querySelectorAll('.mode-card').forEach(function(c){
        imp(c,'min-height','0');imp(c,'padding','10px 12px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1105 fixer: hal/result-patti/palette naap purane inline fixer ke upar rakho */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      var sol=document.querySelector('.sol-body');
      if(sol){
        var page=sol.closest('.player-page')||document;
        page.querySelectorAll('.q-text').forEach(function(t){
          imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','clamp(102px,calc(100dvh - 596px),156px)');
          imp(t,'overflow-y','auto');imp(t,'font-size','14.5px');imp(t,'line-height','1.38');});
        page.querySelectorAll('.er-stem').forEach(function(t){
          imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');});
        page.querySelectorAll('.opt-row').forEach(function(r){
          imp(r,'height','auto');imp(r,'flex','0 0 auto');imp(r,'min-height','44px');imp(r,'padding','4px 10px');});
        page.querySelectorAll('.opt-text').forEach(function(t){
          imp(t,'font-size','14.5px');imp(t,'line-height','1.25');});
        page.querySelectorAll('.opt-rows').forEach(function(t){
          imp(t,'gap','6px');imp(t,'margin-top','6px');});
        page.querySelectorAll('.view-select').forEach(function(t){
          imp(t,'min-height','40px');imp(t,'height','40px');});
      } else {
        document.querySelectorAll('.player-page .er-stem').forEach(function(t){
          imp(t,'scrollbar-width','thin');});
      }
      document.querySelectorAll('.er-result-bar').forEach(function(bar){
        imp(bar,'padding','8px 10px');imp(bar,'gap','8px');imp(bar,'min-height','0');imp(bar,'height','auto');
        bar.querySelectorAll('button').forEach(function(b){
          imp(b,'min-height','48px');imp(b,'height','48px');imp(b,'padding','6px 10px');imp(b,'font-size','14px');});});
      document.querySelectorAll('.sec-prog-row').forEach(function(r){
        imp(r,'padding','6px 8px');imp(r,'min-height','0');imp(r,'height','auto');});
      document.querySelectorAll('.sec-prog-name').forEach(function(t){imp(t,'font-size','13px');imp(t,'line-height','1.2');});
      document.querySelectorAll('.sec-prog-meta').forEach(function(t){imp(t,'font-size','11.5px');imp(t,'line-height','1.25');imp(t,'white-space','nowrap');imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'padding','2px 0');imp(t,'min-height','0');});
      document.querySelectorAll('.er-dots-btn').forEach(function(b){
        imp(b,'min-width','40px');imp(b,'width','40px');imp(b,'height','42px');
        imp(b,'min-height','42px');imp(b,'font-size','20px');imp(b,'font-weight','800');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1120 fixer: palette saare number ek screen, instructions chhota, tools/lang/result tap */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.pal-tile').forEach(function(t){
        imp(t,'height','44px');imp(t,'min-height','44px');imp(t,'font-size','15px');imp(t,'padding','0');});
      document.querySelectorAll('.sec-prog-row').forEach(function(r){
        imp(r,'padding','6px 8px');imp(r,'min-height','0');imp(r,'height','auto');});
      document.querySelectorAll('.sec-prog-name').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'line-height','1.2');imp(t,'white-space','nowrap');
        imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');imp(t,'display','block');});
      document.querySelectorAll('.sec-prog-meta').forEach(function(t){
        imp(t,'font-size','11px');imp(t,'line-height','1.25');imp(t,'white-space','nowrap');
        imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');imp(t,'display','block');imp(t,'margin-top','2px');});
      document.querySelectorAll('.legend-grid,.pal-legend-rows').forEach(function(g){
        imp(g,'gap','2px 8px');imp(g,'margin','0 0 4px');imp(g,'padding','0');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'line-height','1.3');imp(t,'padding','1px 0');imp(t,'min-height','0');});
      document.querySelectorAll('.palette-head').forEach(function(t){imp(t,'padding','7px 12px');imp(t,'min-height','0');});
      document.querySelectorAll('.mode-card').forEach(function(t){
        imp(t,'padding','9px 11px');imp(t,'min-height','0');imp(t,'height','auto');});
      document.querySelectorAll('.declare-box input,#declare-check').forEach(function(t){
        imp(t,'width','24px');imp(t,'height','24px');imp(t,'flex','0 0 24px');});
      document.querySelectorAll('.declare-box').forEach(function(t){imp(t,'min-height','48px');});
      document.querySelectorAll('.instr-page').forEach(function(t){imp(t,'padding-bottom','132px');});
      document.querySelectorAll('.q-tools button').forEach(function(t){imp(t,'height','44px');imp(t,'min-height','44px');});
      document.querySelectorAll('.er-ui-lang button,.ui-lang button').forEach(function(t){
        imp(t,'min-width','46px');imp(t,'padding','0 10px');imp(t,'white-space','nowrap');imp(t,'flex','0 0 auto');});
      document.querySelectorAll('.er-result-bar>button').forEach(function(t){
        imp(t,'font-size','13px');imp(t,'padding','6px 4px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.er-sol-toolsrow button').forEach(function(t){
        imp(t,'height','44px');imp(t,'min-height','44px');imp(t,'padding','4px 10px');});
    }catch(e){}
  }
  try{new MutationObserver(function(){fit()}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; fit();
})();

/* er-m1145: page badalte hi turant halka dhacha (skeleton) —
   exam/test card dabate hi safed/khali screen ki jagah dhacha
   dikhe, asal page aate hi apne aap hate. Home ka dhacha bhi
   card aate hi saaf. */
(function(){
  if(window.__erM1145)return; window.__erM1145=1;
  function skelHTML(){
    var h='<div class="sk-bar sk-shim"></div><div class="sk-hero sk-shim"></div>';
    for(var i=0;i<4;i++)h+='<div class="sk-card sk-shim"></div>';
    return h;
  }
  function showNav(){
    if(document.getElementById("er-nav-skel"))return;
    var d=document.createElement("div");
    d.id="er-nav-skel"; d.className="er-skel"; d.setAttribute("role","status");
    d.setAttribute("aria-label","लोड हो रहा है");
    d.innerHTML=skelHTML();
    document.body.appendChild(d);
    var t0=Date.now(), startTxt=document.body.innerText.length;
    var iv=setInterval(function(){
      if(Date.now()-t0>9000){clearInterval(iv);d.remove();return;}
      if(Date.now()-t0>700 && document.querySelector(".instr-page,.opt-row,.series-card,.start-now,.er-exam-page,.test-list")){
        clearInterval(iv); d.remove();
      }
    },180);
  }
  document.addEventListener("pointerdown",function(e){
    if(window.innerWidth>900)return;
    var t=e.target;
    if(t.closest&&t.closest(".er-cat-card,.series-card")) showNav();
  },true);
  var homeIv=setInterval(function(){
    var sk=document.getElementById("er-home-skel");
    if(!sk){clearInterval(homeIv);return;}
    if(document.querySelector(".er-cat-card")){sk.remove();clearInterval(homeIv);}
  },200);
  setTimeout(function(){var sk=document.getElementById("er-home-skel");if(sk)sk.remove();},15000);
})();
/* er-m1225: halki CSS ke saath wahi vyavhaar. */

/* er-m1305 */

/* er-m1825 fixer: chhoti unchai wale phone par poora test ek screen (dono file mein ek jaisa, aakhir mein) */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640||window.innerHeight>760)return;
      document.querySelectorAll('.player-page:not(.er-sol-page) .er-stem').forEach(function(t){
        imp(t,'flex','0 1 auto');imp(t,'max-height','none');imp(t,'min-height','0');imp(t,'overflow-y','auto');});
      document.querySelectorAll('.player-page:not(.er-sol-page) .opt-img').forEach(function(t){
        imp(t,'max-height','42px');imp(t,'width','auto');});
    }catch(e){}
  }
  try{new MutationObserver(function(){fit()}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
  0/*er-old18 interval band*/; fit();
})();
/* er-m1855 stabilizer: ek hi sthir test-screen layout — purane fixers ki ladai se vikalp uchaalna band.
   Test screen ke tay aakaar koi fixer badal hi nahi sakta; baaki sab pehle jaisa. */
(function(){if(window.__erStable1855)return;window.__erStable1855=1;
var canonFigV=false,canonFigT=0;
function canonFig(){var n=Date.now();if(n-canonFigT>250){canonFigT=n;try{canonFigV=!!document.querySelector('.player-page.er-figmode');}catch(e){}}return canonFigV;}
var canonCache=new WeakMap();
function canon(el){
 if(!el||!el.classList||!document.body.classList.contains('player'))return null;
 var small=window.innerHeight<700,fig=canonFig();
 var cn=(typeof el.className==='string')?el.className:'';
 var key=cn+'|'+(small?1:0)+(fig?1:0)+(document.querySelector('.sol-body')?'S':'T'); /*er-ac1935*/
 var hit=canonCache.get(el);if(hit&&hit.k===key)return hit.m;
 var m=canonMap(el,el.classList,small,fig);canonCache.set(el,{k:key,m:m});return m;
} /* er-ac0915: har tatva ka tay aakaar yaad, wahi hisaab hazaaron baar nahi */
function canonMap(el,c,small,fig){
 if(c.contains('q-text'))return document.querySelector('.sol-body')?{'font-size':'16px','line-height':'1.5','margin':'0px','padding-bottom':'0px','height':'144px','max-height':'144px' /*er-c0300*/,'overflow-y':'auto','mask-image':'none'} /*er-ac1935*/:{'font-size':'17px','line-height':'1.5','margin':'0px','padding-bottom':'0px','height':'153px','max-height':'153px' /*er-c0300*/,'overflow-y':'auto','mask-image':'none'}; /*er-ac1900*/
 if(c.contains('er-stem'))return{'flex':'0 0 auto' /*er-c0300*/ /*er-ac1900*/,'transition':'none','min-height':'0px','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)' /*er-ac1900*/ /* er-ac1005: andar ki pankti 23.1px, theek 6 poori pankti, 7vi ki aadhi jhalak band */ /* er-ac0940: theek 6 poori pankti, agli pankti ki aadhi jhalak band */,'overflow-y':'auto','margin':'0px','padding':'2px 4px 2px 0px','padding-bottom':'2px' /*er-c0300*/ /* er-ac0940: neeche khaali jagah se agli pankti na jhalke */ /* er-y0450 */,'scrollbar-width':'none','position':'relative'};
 if(c.contains('opt-rows'))return{'gap':'6px','flex':'0 0 auto' /*er-ac1900*/,'margin':'0px','display':'flex','flex-direction':'column'}; /* er-instr2150 */
 if(c.contains('opt-wrap'))return{'flex':'1 1 auto','display':'flex','min-height':small?'48px':'52px','height':'auto'}; /* er-instr2150 */
 if(c.contains('opt-row'))return{'min-height':document.querySelector('.sol-body')?'54px':'64px' /*er-ac1935*/,'height':'auto','padding':document.querySelector('.sol-body')?'4px 38px 4px 10px':'8px 38px 8px 10px' /*er-ac1935*/ /* er-ac1830 */ /* er-ac0940: X button ki apni jagah, vikalp path uske neeche nahi */,'transition':'none','font-size':'15.5px','line-height':'1.3','flex':'0 0 auto' /*er-ac1935*/,'align-items':'center','margin-top':'0px','margin-bottom':'0px','box-sizing':'border-box','overflow':'visible'}; /* er-instr2150 */
 if(c.contains('opt-text'))return{'font-size':'15.5px','line-height':'1.3'};
 if(c.contains('q-area'))return{'display':'flex','flex-direction':'column','height':'100%','min-height':'0px','justify-content':'flex-start','gap':'0px','padding-top':'0px','padding-bottom':'0px'};
 if(c.contains('player-main'))return{'flex':'1 1 auto','min-height':'0px'};
 if(c.contains('player-footer'))return{'height':small?'60px':'64px','flex':'0 0 auto','box-sizing':'border-box'};
 if(c.contains('foot-btn'))return{'height':small?'46px':'48px','min-height':small?'46px':'48px'};
 if(c.contains('tb-topbar'))return{'height':'auto','min-height':'44px','flex':'0 0 auto','padding-top':'0px','padding-bottom':'0px'}; /* er-instr2150 */
 if(c.contains('tb-sections'))return document.querySelector('.sol-body')?{'height':'auto','min-height':'0','max-height':'none','flex':'0 0 auto','overflow-x':'visible','overflow-y':'visible','display':'flex','flex-wrap':'wrap','align-items':'center'} /*er-ac1935*/:{'height':'44px','min-height':'44px','flex':'0 0 auto','overflow-x':'auto','overflow-y':'hidden','display':'flex','align-items':'center'}; /* er-instr2150 */
 if(c.contains('section-pill'))return{'height':'44px','min-height':'44px','flex':'1 1 0','min-width':'44px','white-space':'nowrap','overflow':'visible','text-overflow':'clip','font-size':'13.5px','line-height':'38px','text-align':'center','padding':'0px 14px'}; /* er-instr2150 */
 if(c.contains('q-prog'))return{'height':'3px','flex':'0 0 auto'};
 if(c.contains('q-head-row'))return document.querySelector('.sol-body')?{'flex':'0 0 auto','margin':'0px','padding':'5px 6px','gap':'4px','height':'46px','min-height':'46px','max-height':'46px','display':'flex','flex-wrap':'nowrap','align-items':'center','overflow':'hidden'} /*er-ac1950*/:{'flex':'0 0 auto','margin':'0px','padding':'2px 6px 0px','gap':'2px 6px','height':'auto','min-height':'0px','display':'flex','flex-wrap':'wrap','align-items':'center'}; /* er-m2005 */
 if(c.contains('q-tools'))return c.contains('tools-open')?{'height':'auto','max-height':'60dvh','flex':'1 1 100%','display':'grid','grid-template-columns':'repeat(3,1fr)','gap':'8px','width':'100%','overflow-y':'auto'}:{'height':small?'40px':'44px','flex':'1 1 100%','display':'flex','gap':'6px','width':'100%','min-width':'0px','max-width':'100%','overflow-x':'auto','flex-wrap':'nowrap'}; /* er-m2005 */
 if(c.contains('tb-sections-right'))return{'height':'34px','min-height':'34px','margin-left':'auto','display':'flex','gap':'4px','flex':'0 0 auto'}; /* er-m2005 */
 if(el.tagName==='BUTTON'&&el.closest&&el.closest('.q-tools'))return{'height':'44px','min-height':'44px','flex':'1 1 0px','min-width':'0px','white-space':'nowrap'}; /* er-m2005 */
 if((el.tagName==='SELECT'||el.tagName==='BUTTON')&&el.closest&&el.closest('.tb-sections-right'))return{'height':'42px','min-height':'42px','width':document.querySelector('.sol-body')?'calc(50% - 3px)':'84px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'84px','padding':'0px 18px 0px 8px','font-size':'13px'} /*er-ac2020*/; /* er-m2005 */
 if(el.tagName==='IMG'&&el.closest&&el.closest('.opt-row'))return{'height':fig?'42px':(small?'44px':'52px'),'max-height':fig?'42px':(small?'44px':'52px'),'width':'auto','max-width':'100%','object-fit':'contain','flex':'0 0 auto'};
 if(c.contains('q-fig'))return{'height':fig?'112px':(small?'116px':'148px'),'min-height':fig?'112px':(small?'116px':'148px'),'max-height':fig?'112px':(small?'116px':'148px'),'margin':'2px 0px','display':'flex','align-items':'center','justify-content':'center','overflow':'hidden','flex':'0 0 auto','box-sizing':'border-box'}; /* er-m1955 */
 if(c.contains('q-no'))return{'height':'21px','line-height':'21px'};
 if(c.contains('q-head-meta'))return{'height':'21px','line-height':'21px'};
 if(el.tagName==='IMG'&&el.closest&&el.closest('.q-fig'))return{'height':'auto','max-height':'100%','min-height':'0px','width':'auto','max-width':'100%','object-fit':'contain','display':'block'};
 return null;
}
var owner=new WeakMap();
try{
 var desc=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'style');
 if(desc&&desc.get&&desc.configurable){
  Object.defineProperty(HTMLElement.prototype,'style',{configurable:true,enumerable:desc.enumerable,get:function(){var s=desc.get.call(this);try{owner.set(s,this);}catch(e){}return s;}});
 }
 var origSet=CSSStyleDeclaration.prototype.setProperty;
 CSSStyleDeclaration.prototype.setProperty=function(prop,val,prio){
  try{var el=owner.get(this),map=el&&canon(el);
   if(map&&Object.prototype.hasOwnProperty.call(map,prop)){val=map[prop];prio='important';}
   /* er-ac0915: wahi maan phir likhne par kuch mat karo - likhawat se saare fixer phir chalte the, yahi chakr test screen ko hilata aur phone ko garam karta tha */
   if(prio==='important'&&this.getPropertyPriority(prop)==='important'&&String(this.getPropertyValue(prop)).replace(/\s+/g,'')===String(val).replace(/\s+/g,''))return;
  }catch(e){}
  return origSet.call(this,prop,val,prio);
 };
 var origRemove=CSSStyleDeclaration.prototype.removeProperty;
 CSSStyleDeclaration.prototype.removeProperty=function(prop){
  try{var el=owner.get(this),map=el&&canon(el);
   if(map&&Object.prototype.hasOwnProperty.call(map,prop))return origSet.call(this,prop,map[prop],'important'),map[prop];
  }catch(e){}
  return origRemove.call(this,prop);
 };
}catch(e){}
function set(el,prop,val){if(el&&el.style.getPropertyValue(prop)!==val)el.style.setProperty(prop,val,'important');}
function fix(){
 var pg=document.querySelector('.player-page');if(!pg)return;
 /* er-m2005: pehli paint se hi settled layout — bhasha/filter aur timer apni jagah par, section kata nahi */
 try{var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right'),tl=pg.querySelector('.q-tools');if(hd&&sr&&sr.parentElement!==hd&&!pg.querySelector('.sol-body'))hd.insertBefore(sr,tl||null);var tm=pg.querySelector('.q-timer'),tr=pg.querySelector('.tb-top-right');if(tm&&tr&&tm.parentElement!==tr)tr.insertBefore(tm,tr.firstChild);pg.querySelectorAll('.q-head-meta > *').forEach(function(ch){if(/^Marks /.test(ch.textContent))ch.textContent=ch.textContent.replace(/^Marks /,'');}); /* er-m2005b */var st=pg.querySelector('.er-stem');if(st){var more=st.scrollHeight>st.clientHeight+6&&st.scrollTop+st.clientHeight<st.scrollHeight-6;var mk=more?'none':'none';if(st.style.webkitMaskImage!==mk){st.style.webkitMaskImage=mk;st.style.maskImage=mk;}}}catch(e){}
 pg.classList.toggle('er-figmode',!!pg.querySelector('.q-fig')); pg.querySelectorAll('.q-fig img,.opt-row img').forEach(function(im){try{if(im.loading!=='eager')im.loading='eager';im.decoding='async';if(im.closest('.q-fig'))im.fetchPriority='high';}catch(e){}}); /* er-m1955 */
 for(var i=1;i<=6;i++)if(pg.classList.contains('er-fit-'+i))pg.classList.remove('er-fit-'+i);
 pg.querySelectorAll('.q-text,.er-stem,.opt-rows,.opt-wrap,.opt-row,.opt-text,.q-area,.player-main,.player-footer,.foot-btn,.tb-topbar,.tb-sections,.section-pill,.q-prog,.q-head-row,.q-tools,.tb-sections-right,.q-tools button,.tb-sections-right select,.tb-sections-right button,.opt-row img,.q-fig,.q-fig img,.q-no,.q-head-meta').forEach(function(el){
  var map=canon(el);if(!map)return;
  for(var prop in map)set(el,prop,map[prop]);
 });
}
var fixing=false,pending=false,mo=null;
function runFix(){pending=false;if(fixing||!document.body.classList.contains('player'))return;fixing=true;try{if(mo)mo.disconnect();canonFigT=0;fix();}catch(e){}finally{fixing=false;try{if(mo)mo.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true});}catch(e){}}}
function schedule(){if(pending||fixing)return;pending=true;setTimeout(runFix,160);}
fix();
try{mo=new MutationObserver(schedule);mo.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true});}catch(e){} /* er-ac0915: apne badlaav par khud phir chalna band, ek saath jama karke 160ms par ek baar */
window.addEventListener('resize',schedule);
document.addEventListener('click',function(){schedule();setTimeout(fix,60);setTimeout(fix,320);},true);
0/*er-old18 interval band*/;
})();

/* er-m2030: phone par kata/glitch khatm — header three-dot screen ke andar,
   Solutions ki neeche wali patti mein label takraav band, palette ki
   section panktI ek saaf line, page khulte hi dhundhla fade band,
   Instructions checkbox ka tap bada. Content/sawal nahi chhua. */
(function(){try{
if(window.__erM2030)return;window.__erM2030=1;
var css="@media(max-width:560px){"
+".topbar-in{padding-left:4px!important;padding-right:4px!important;gap:4px!important;max-width:100vw!important;box-sizing:border-box!important}"
+".er-dots-wrap{flex:0 0 36px!important;width:36px!important;max-width:36px!important}"
+".er-dots-btn{width:36px!important;min-width:36px!important;max-width:36px!important;padding:0!important;margin:0!important}"
+".er-login-btn{flex:0 0 36px!important;width:36px!important;min-width:36px!important;padding:0!important}"
+".er-ui-lang{flex:0 1 auto!important;min-width:0!important}"
+".er-ui-lang button{padding-left:9px!important;padding-right:9px!important}"
+".topbar-brand{flex:0 1 auto!important;min-width:0!important;overflow:hidden!important}"
+".view-in{animation:none!important;opacity:1!important;transform:none!important}"
+".er-sol-page .player-footer{display:flex!important;gap:5px!important;padding:6px!important;box-sizing:border-box!important}"
+".er-sol-page .player-footer .foot-btn{flex:1 1 0!important;min-width:0!important;font-size:12.5px!important;font-weight:700!important;padding:4px 1px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;height:50px!important;min-height:50px!important}"
+".er-sol-page .player-footer .foot-btn:disabled{opacity:.55!important}"
+".sec-prog-meta{font-size:12px!important;line-height:1.35!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}"
+".sec-prog-name{font-size:14.5px!important;line-height:1.25!important}"
+".pal-legend-rows{font-size:13px!important}"
+"#declare-check{width:26px!important;height:26px!important;flex:0 0 auto!important}"
+"label:has(#declare-check){min-height:52px!important;display:flex!important;align-items:center!important;gap:8px!important;padding:6px 10px!important;box-sizing:border-box!important}"
+"}";
var st=document.createElement('style');st.id='er-m2030';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 document.querySelectorAll('.er-dots-btn').forEach(function(e){imp(e,'width','36px');imp(e,'min-width','36px');imp(e,'max-width','36px');});
 document.querySelectorAll('.er-dots-wrap').forEach(function(e){imp(e,'flex','0 0 36px');imp(e,'width','36px');imp(e,'max-width','36px');});
 document.querySelectorAll('.er-sol-page .player-footer .foot-btn').forEach(function(e){
  imp(e,'flex','1 1 0px');imp(e,'min-width','0px');imp(e,'font-size',window.innerWidth<=380?'11.5px':'12.5px');
  imp(e,'padding','4px 1px');imp(e,'white-space','nowrap');imp(e,'overflow','hidden');
  imp(e,'text-overflow','ellipsis');imp(e,'height','50px');imp(e,'min-height','50px');});
 document.querySelectorAll('.sec-prog-meta').forEach(function(e){
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');imp(e,'font-size','11.5px');
  var t=e.textContent;
  if(/Not visited/.test(t))e.textContent=t.replace('Not visited','Left');
 });
 document.querySelectorAll('.pal-legend-row,.legend-item').forEach(function(e){
  e.childNodes.forEach(function(n){if(n.nodeType===3&&/Marked and answered/.test(n.textContent))n.textContent=n.textContent.replace('Marked and answered','Marked + done');});
 });
 document.querySelectorAll('.er-sol-pal-btn').forEach(function(e){
  e.childNodes.forEach(function(n){if(n.nodeType===3&&/Questions/.test(n.textContent))n.textContent=n.textContent.replace(/[^A-Za-z]*Questions/,'Questions');});
 });
 var dc=document.querySelector('#declare-check');
 if(dc){imp(dc,'width','30px');imp(dc,'height','30px');imp(dc,'flex','0 0 30px');}
 document.querySelectorAll('.declare-box').forEach(function(e){imp(e,'min-height','56px');});
}
tidy();
0/*er-old18 interval band*/;
try{new MutationObserver(function(){tidy();}).observe(document.documentElement,{subtree:true,childList:true});}catch(x){}
document.addEventListener('click',function(){setTimeout(tidy,120);setTimeout(tidy,500);setTimeout(tidy,1000);setTimeout(tidy,1400);},true);
}catch(e){}})();

/* er-m2055: test-flow ek-screen pack — palette ke section card ki tooti
   meta panktI ek chhoti line, legend/number ghane par bade tap, Submit
   patti neeche chipki; Solutions mein hal/Save/Report panktI kati nahi;
   Instructions mein Mode card chhote aur declare+begin patti neeche
   chipki taaki Start hamesha dikhe; vikalp mein kata-nishan patla,
   text ko zyada jagah. Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2055)return;window.__erM2055=1;
var css="@media(max-width:560px){"
/* palette ek screen */
+".pal-legend-rows{display:grid!important;grid-template-columns:1fr 1fr!important;gap:2px 10px!important;padding:6px 12px!important}"
+".pal-legend-row{min-height:24px!important;font-size:12.5px!important;display:flex!important;align-items:center!important;gap:6px!important}"
+".sec-prog{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;padding:4px 10px!important}"
+".sec-prog-row{padding:8px 10px!important;min-height:0!important;border-radius:12px!important;text-align:left!important;width:auto!important}"
+".sec-prog-row span:first-child{display:block!important;font-size:14px!important;line-height:1.2!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}"
+".sec-prog-row span:last-child{display:block!important;font-size:11.5px!important;line-height:1.3!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin-top:2px!important}"
+".view-select{min-width:88px!important;width:88px!important;flex:0 0 88px!important}" /* er-ac1850 */
+".pal-grid{gap:6px!important;padding:8px 10px!important}"
+".pal-tile,.pal-btn{min-height:44px!important;height:44px!important;font-size:15px!important;border-radius:10px!important}"
+".pal-actions{position:sticky!important;bottom:0!important;background:#fff!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;gap:8px!important;z-index:5!important}"
+".pal-actions button{min-height:48px!important;font-size:15px!important}"
/* solutions: hal panktI kati nahi */
+".er-sol-page .sol-body{padding-bottom:84px!important}"
+".er-sol-toolsrow{display:flex!important;align-items:center!important;gap:8px!important;min-height:48px!important;padding:6px 2px!important;box-sizing:border-box!important}"
+".er-sol-toolsrow button{min-height:44px!important;flex:1 1 0!important;font-size:14px!important}"
+".er-sol-head{gap:6px!important;row-gap:6px!important}"
/* instructions: chhota + chipki begin patti */
+".instr-page{padding-bottom:92px!important}"
+".instr-panel{padding:12px 14px!important;margin:8px 10px!important;border-radius:14px!important}"
+".instr-list{font-size:14px!important;line-height:1.45!important}"
+".mode-card{min-height:62px!important;padding:10px 12px!important;border-radius:12px!important}"
+".er-instr-declare,.declare-box{position:sticky!important;bottom:0!important;z-index:6!important;background:#fff!important;box-shadow:0 -4px 16px rgba(10,20,60,.14)!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;margin:0!important;border-radius:14px 14px 0 0!important}"
/* vikalp: text ko zyada jagah */
+".opt-row{gap:8px!important;padding:10px 10px!important;min-height:52px!important}"
+".opt-row .opt-elim,.opt-row button[aria-label*=limin]{width:32px!important;min-width:32px!important;height:40px!important;flex:0 0 32px!important;opacity:.55!important}"
+"}";
var st=document.createElement('style');st.id='er-m2055';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 document.querySelectorAll('.sec-prog-row span:last-child').forEach(function(e){
  var t=e.textContent,m=t.match(/Answered\s*(\d+)\/(\d+)\D+(\d+)\s*$/);
  if(m)e.textContent=m[1]+'/'+m[2]+' done · '+m[3]+' left';
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');imp(e,'font-size','11.5px');
 });
 document.querySelectorAll('.sec-prog').forEach(function(e){imp(e,'display','grid');imp(e,'grid-template-columns','1fr 1fr');imp(e,'gap','8px');});
 document.querySelectorAll('.view-select').forEach(function(e,i){var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px'; /*er-ac1950*/ /* er-m2110 */imp(e,'width',w);imp(e,'min-width',w);imp(e,'flex','0 0 '+w);});
 document.querySelectorAll('button').forEach(function(e){var t=e.textContent.trim();if(/^(Pause|Mark|Bookmark|Tools)/.test(t)&&window.innerWidth<=380){imp(e,'font-size','12.5px');imp(e,'padding','0 2px');}});
 document.querySelectorAll('.pal-tile,.pal-btn').forEach(function(e){imp(e,'min-height','44px');imp(e,'height','44px');});
 document.querySelectorAll('.er-sol-toolsrow').forEach(function(e){imp(e,'min-height','48px');imp(e,'align-items','center');});
}
tidy();
0/*er-old18 interval band*/;
try{new MutationObserver(function(){tidy();}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});}catch(x){}
document.addEventListener('click',function(){setTimeout(tidy,80);setTimeout(tidy,300);setTimeout(tidy,700);},true);
}catch(e){}})();

/* er-m2110: phone par kata kuch nahi — 360 par test screen ka 'All' box
   'A.' kata tha (ab poora, bhasha box ke saath ek panktI mein); lambe
   sawal par vikalp kuchle/kate the (ab vikalp hamesha poore, sawal
   apne hisse mein scroll + 'aur' chip); test list ke Chapter/Sectional/
   PYQ aur All/Original/Mock filter chip side-scroll mein kate the (ab
   saare wrap hokar ek saath dikhen, kata chip nahi); Instructions ka
   title/note chhota taaki Mode jaldi dikhe; series card/test card ki
   khaali jagah kam. Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2110)return;window.__erM2110=1;
var css="@media(max-width:560px){"
+".q-head-row select{padding:0 18px 0 8px!important;font-size:13.5px!important}"
+".q-head-meta>*{padding:2px 7px!important;font-size:12px!important}"
+".instr-title{font-size:19px!important;line-height:1.25!important}"
+".instr-sub,.instr-sec-line{font-size:13px!important;line-height:1.4!important}"
+".instr-notes{font-size:12.5px!important;line-height:1.4!important;padding:8px 10px!important}"
+".instr-lang-select{min-height:44px!important;height:44px!important}"
+".mode-card{min-height:56px!important;padding:8px 12px!important}"
+".series-panel{padding:12px 14px!important}"
+".test-row{padding:10px 12px!important;border-radius:14px!important}"
+"}";
var st=document.createElement('style');st.id='er-m2110';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
}catch(e){}})();

/* er-m2145: 'kendra khojo' dabane par page upar-neeche uchhalta tha aur
   kendra card kabhi dikhta kabhi nahi — ab seedha kendra card par rukta
   hai, vishay-wise kendra khule milte hain, user chhue to ruk jaata hai.
   Sidebar mein Install App sabse neeche fold ke paar tha — ab Home ke
   theek neeche, ek screen mein dikhe. Test list mein pehla Start Now
   bottom patti ke peeche aadha kata tha — series head/tab/filter chip
   compact, Start poora ek screen mein. Palette/Solutions ke bhasha/All
   box 34px chhote the — ab 44px tap. Instructions ka declare checkbox
   bada. Result ki neeche wali patti ke chaaron button barabar, kata nahi.
   Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2145)return;window.__erM2145=1;
var css="@media(max-width:560px){"
+".side-group{margin:6px 10px!important;padding:6px!important}"
+".side-brand{min-height:42px!important}"
+".series-head{padding:10px 12px!important;margin-top:6px!important}"
+".series-head h1{font-size:17px!important;margin:0 0 4px!important}"
+".series-tabs{gap:6px!important;padding:4px 2px 6px!important}"
+".series-tabs button{min-height:40px!important;height:40px!important;font-size:13.5px!important;padding:0 6px!important}"
+".view-select{height:44px!important;min-height:44px!important}"
+"#declare-check{width:26px!important;height:26px!important;flex:0 0 26px!important}"
+"}"
+"@media(max-width:380px){"
+".series-head{padding:8px 10px!important}"
+".series-head h1{font-size:16px!important}"
+".series-tabs button{font-size:12.5px!important;min-height:38px!important;height:38px!important}"
+".breadcrumb,.crumbs{margin:4px 0!important;font-size:12.5px!important}"
+"}";
var st=document.createElement('style');st.id='er-m2145';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 /* Install App Home ke theek neeche */
 var items=[].slice.call(document.querySelectorAll('.side-item'));
 var home=null,inst=null;
 items.forEach(function(e){var t=e.textContent.trim();if(/^Home/.test(t))home=e;if(/Install App|ऐप इंस्टॉल/.test(t))inst=e;});
 if(home&&inst&&home.parentNode&&inst.previousElementSibling!==home){
  home.parentNode.insertBefore(inst,home.nextSibling);
 }
 document.querySelectorAll('.view-select').forEach(function(e){imp(e,'height','44px');imp(e,'min-height','44px');});
 var dc2=document.querySelector('#declare-check');
 if(dc2){imp(dc2,'width','26px');imp(dc2,'height','26px');var lb2=dc2.closest('label');if(lb2)imp(lb2,'min-height','48px');}
 /* test list filter chip compact, kata nahi */
 document.querySelectorAll('button').forEach(function(e){
  var t=e.textContent.trim();
  if(e.offsetParent&&/^(All Tests|Original Paper|Mock Test|Memory-Based|किए हुए|बाकी)\s*\(/.test(t)){
   imp(e,'min-height','40px');imp(e,'height','40px');imp(e,'font-size','13px');imp(e,'padding','0 8px');
   if(e.parentNode){imp(e.parentNode,'gap','6px');imp(e.parentNode,'padding-bottom','4px');}
  }
  if(e.offsetParent&&/^(Analysis|Solutions|Reattempt|और विकल्प)/.test(t)){
   imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'font-size','13.5px');
   imp(e,'padding','0 4px');imp(e,'white-space','nowrap');
  }
 });
}
tidy();0/*er-old18 interval band*/;
document.addEventListener('click',function(){setTimeout(tidy,90);setTimeout(tidy,350);},true);
/* kendra: seedha card par, uchhal band */
window.__erGoKendra=function(){/* er-m0035: kendra tap par My Study ka upar hissa jhalak nahi; halka dhacha tab tak jab tak kendra card apni jagah par na aa jaye, phir seedha card dikhe */
 var en=false;try{en=localStorage.getItem('erUiLang')==='en'}catch(e){}
 var ov=document.createElement('div');ov.id='er-kendra-wait';ov.setAttribute('role','status');
 ov.style.cssText='position:fixed;inset:0;z-index:9991;background:var(--bg,#f4f6fb);color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:700 19px system-ui,sans-serif';
 ov.innerHTML='<div style="font-size:34px" aria-hidden="true">🔎</div><div>'+(en?'Find a Study Centre':'केंद्र खोजो')+'</div><div style="font-size:15px;font-weight:600;opacity:.75">'+(en?'Opening…':'खुल रहा है…')+'</div><div style="width:min(320px,86vw);height:14px;border-radius:999px;background:rgba(120,130,160,.25);overflow:hidden"><div style="width:45%;height:100%;border-radius:999px;background:#f97316"></div></div>';
 document.body.appendChild(ov);
 try{location.hash='my-study';}catch(e){}
 var stop=false,t0=Date.now(),opened=false,settled=0;
 function done(){if(ov.parentNode)ov.remove();}
 function userStop(){stop=true;done();}
 window.addEventListener('touchstart',userStop,{passive:true,once:true});
 window.addEventListener('wheel',userStop,{passive:true,once:true});
 var iv=setInterval(function(){
  if(stop||Date.now()-t0>6000){clearInterval(iv);done();return;}
  var card=document.querySelector('#er-kendra-search-card');
  if(!card)return;
  if(!opened){
   var wrap=card.querySelector('.er-kbox-wrap');
   var vis=wrap&&wrap.offsetParent&&wrap.getBoundingClientRect().height>10;
   if(!vis){
    var btn=[].slice.call(card.querySelectorAll('button')).filter(function(b){
     return /विषय के अनुसार|subject-wise/i.test(b.textContent);})[0];
    if(btn)btn.click();
   }
   opened=true;
  }
  var y=card.getBoundingClientRect().top+window.scrollY-172;
  if(Math.abs(window.scrollY-y)>24)window.scrollTo(0,Math.max(0,y));
  var top=card.getBoundingClientRect().top;
  if(top>100&&top<260){settled++;if(settled>=2)done();}else settled=0;
 },60);
};
}catch(e){}})();

/* er-m2155 fixer: chaaron section ek line mein (English chhupa tha),
   bhasha/All chhote box, Pause/Mark/Bookmark/Tools 44px ek line mein. */
(function(){try{
if(window.__erM2155)return;window.__erM2155=1;
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function fix(){
 if(window.innerWidth>640)return;
 var page=document.querySelector('.player-page');if(!page)return;
 page.querySelectorAll('.sections-label').forEach(function(e){imp(e,'display','none');});
 page.querySelectorAll('.tb-sections .section-pill').forEach(function(e){
  imp(e,'flex',/reason/i.test(e.textContent)?'1.45 1 0':/english/i.test(e.textContent)?'1.1 1 0':/gk|general/i.test(e.textContent)?'.85 1 0':'1 1 0');imp(e,'min-width','40px');imp(e,'display','flex');if(e.parentElement){imp(e.parentElement,'display','flex');imp(e.parentElement,'flex','1 1 auto');imp(e.parentElement,'min-width','0');imp(e.parentElement,'gap','3px')}
  imp(e,'align-items','center');imp(e,'justify-content','center');
  imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'padding','0 2px');
  imp(e,'font-size',window.innerWidth<=380?'11.5px':'12px');
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');});
 page.querySelectorAll('.tb-sections-right .view-select').forEach(function(e,i){
  var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px'; /*er-ac1950*/
  imp(e,'width',w);imp(e,'min-width',w);imp(e,'max-width',w);imp(e,'flex','0 0 '+w);
  imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','12.5px');
  imp(e,'padding','0 14px 0 8px');});
 page.querySelectorAll('.q-tools:not(.tools-open) .tool-btn').forEach(function(e){
  if(!e.offsetParent)return;
  imp(e,'height','44px');imp(e,'min-height','44px');});
}
fix();0/*er-old18 interval band*/;
document.addEventListener('click',function(){setTimeout(fix,60);setTimeout(fix,300);},true);
}catch(e){}})();

/* er-m0035: lambe sawal mein card ke andar aur hissa hai to neeche ishara chip; aakhir par pahunche to chip gayab */
(function(){try{
if(window.__erM0035)return;window.__erM0035=1;
var chip=null;
function tick(){
 var stem=document.querySelector('.player-page .er-stem');
 var show=false;
 if(stem&&window.innerWidth<=640&&stem.offsetParent){
  show=stem.scrollHeight-stem.clientHeight>24&&stem.scrollTop<stem.scrollHeight-stem.clientHeight-10;
 }
 if(show){
  if(!chip){chip=document.createElement('div');chip.id='er-stem-hint';chip.setAttribute('aria-hidden','true');
   chip.style.cssText='position:fixed;z-index:65;pointer-events:none;background:rgba(249,115,22,.95);color:#fff;font:700 11px system-ui,sans-serif;padding:3px 8px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap';
   document.body.appendChild(chip);}
  var en=false;try{en=localStorage.getItem('erUiLang')==='en'}catch(e){}
  chip.textContent=en?'More below ↓':'नीचे और है ↓';var r=stem.getBoundingClientRect();var o=document.querySelector('.player-page .opt-row');var ot=o?o.getBoundingClientRect().top:r.bottom;chip.style.top=(ot-30)+'px';chip.style.left='auto';chip.style.right='18px' /* er-ac0905 */; /* er-y0450 */
  chip.style.display='block';
 }else if(chip){chip.style.display='none';}
}
setInterval(tick,450);
document.addEventListener('scroll',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('er-stem'))tick();},true);
}catch(e){}})();

;/*er-ac1950: solutions mein bhasha/filter hamesha sawal-patti mein*/(function(){if(window.__er1950)return;window.__er1950=1;var mv=function(){try{if(window.innerWidth>640)return;var pg=document.querySelector('.player-page');if(!pg||!pg.querySelector('.sol-body'))return;var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right');if(hd&&sr&&sr.parentElement!==hd&&!document.querySelector('.sol-body'))hd.insertBefore(sr,hd.querySelector('.q-tools')) /*er-d0335*/;}catch(e){}};try{new MutationObserver(mv).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}setInterval(mv,1000);mv();})();

;/*er-ac2020: solutions sthir rakho — hal rang/aakar, bhasha box sawal-pankti mein, takraav band*/
(function(){if(window.__er2020)return;window.__er2020=1;
var imp=function(e,k,v){try{e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;var pg=document.querySelector('.player-page');if(!pg||!pg.querySelector('.sol-body'))return;
var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right');
if(hd&&sr&&sr.parentElement!==hd&&!document.querySelector('.sol-body'))hd.insertBefore(sr,hd.querySelector('.q-tools')) /*er-d0335*/;
var sb=pg.querySelector('.sol-body');
imp(sb,'color','#eef1ff');imp(sb,'font-size','15px');imp(sb,'line-height','1.55');
sb.querySelectorAll('li,p,b,summary').forEach(function(e){imp(e,'color','#eef1ff');imp(e,'font-size','15px');imp(e,'line-height','1.55')});
sb.querySelectorAll('.sol-correct-line').forEach(function(e){imp(e,'color','#ffffff');imp(e,'font-weight','700');imp(e,'margin','6px 0')});
sb.querySelectorAll('.sol-subhead').forEach(function(e){imp(e,'color','#ffffff');imp(e,'font-size','16.5px');imp(e,'line-height','1.35');imp(e,'margin','10px 0 6px')});
sb.querySelectorAll('.key-points>li').forEach(function(e){imp(e,'padding','2px 0 2px 34px');imp(e,'margin','0 0 8px')});
Array.prototype.forEach.call(sb.children,function(e){imp(e,'position','static');imp(e,'transform','none');imp(e,'top','auto');imp(e,'left','auto');imp(e,'flex','0 0 auto');imp(e,'width','100%');imp(e,'box-sizing','border-box')});
imp(sb,'display','flex');imp(sb,'flex-direction','column');imp(sb,'flex-wrap','nowrap');imp(sb,'gap','0px');
Array.prototype.forEach.call(sb.children,function(e,i){imp(e,'order',String(i+1))});
var tb=pg.querySelector('.tb-sections');if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'overflow','visible');
tb.querySelectorAll('.section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','12px');imp(e,'padding','0 2px')});}
if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap') /*er-d0335*/;imp(hd,'height','auto') /*er-d0335*/;imp(hd,'max-height','none') /*er-d0335*/;imp(hd,'overflow','hidden');imp(hd,'align-items','center');imp(hd,'gap','4px');imp(hd,'padding','5px 6px')}
if(sr){imp(sr,'display','flex');imp(sr,'gap','4px');imp(sr,'margin-left','0') /*er-b0230*/;imp(sr,'flex','1 1 100%') /*er-b0230*/;imp(sr,'width','100%') /*er-b0230*/;
sr.querySelectorAll('.view-select').forEach(function(e,i){var w='calc(50% - 3px)';imp(e,'width',w);imp(e,'min-width',w);imp(e,'max-width',w);imp(e,'flex','0 0 '+w);imp(e,'height','36px');imp(e,'min-height','36px');imp(e,'font-size','13px');imp(e,'padding','0 18px 0 8px')});}
var qt=sb.querySelector('.q-tools');if(qt&&sb.firstElementChild!==qt)sb.insertBefore(qt,sb.firstElementChild) /*er-b0230*/;if(qt){imp(qt,'order','-2') /*er-b0230*/;imp(qt,'display','flex');imp(qt,'gap','8px');imp(qt,'height','44px');imp(qt,'margin','0');imp(qt,'width','100%');
qt.querySelectorAll('.tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'height','44px');imp(e,'position','static')});}
sb.querySelectorAll('button.er-m0455-toggle,button.helpful-btn').forEach(function(e){imp(e,'color','#14235c');e.querySelectorAll('*').forEach(function(c){imp(c,'color','#14235c')})});
sb.querySelectorAll(':scope>p').forEach(function(e){imp(e,'margin','0 0 8px');var btn=e.querySelector('.tool-btn');if(btn){imp(btn,'width','100%');imp(btn,'height','44px');imp(btn,'position','static')}});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2200: header pill takraav band, test mein taare nahi, lambe sawal par fade sanket*/
(function(){if(window.__er2200)return;window.__er2200=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.tb-topbar .rate-wrap').forEach(function(e){imp(e,'display','none')});
var ti=document.querySelector('.topbar-in .top-icons');if(ti){imp(ti,'display','flex');imp(ti,'align-items','center');imp(ti,'gap','6px');imp(ti,'flex','0 0 auto')}
document.querySelectorAll('.topbar-in .er-m0110-lp').forEach(function(e){imp(e,'padding','0 5px');imp(e,'font-size','12px');imp(e,'height','34px');imp(e,'line-height','34px');imp(e,'white-space','nowrap')});
var lb=document.querySelector('.topbar-in .er-login-btn');if(lb){imp(lb,'flex','0 0 42px');imp(lb,'width','42px');imp(lb,'margin','0')}
document.querySelectorAll('.report-tile .sub2').forEach(function(e){imp(e,'font-size','9.5px');imp(e,'line-height','1.25');imp(e,'white-space','normal');imp(e,'overflow-wrap','anywhere')});
document.querySelectorAll('.report-tile .lbl').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'white-space','nowrap')});
var st=document.querySelector('.player-page .er-stem');
if(st){var more=st.scrollHeight>st.clientHeight+4&&st.scrollTop<st.scrollHeight-st.clientHeight-4;
 if(more!==st.classList.contains('er2200-more'))st.classList.toggle('er2200-more',more);
 if(!st.__er2200){st.__er2200=1;st.addEventListener('scroll',fix,{passive:true});}}
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2230b: header ek pankti sthir, naam kata nahi, result tile/solutions saaf*/
(function(){if(window.__er2230b)return;window.__er2230b=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var ti=document.querySelector('.topbar-in');if(ti){imp(ti,'align-items','center');imp(ti,'column-gap','4px')}
var br=document.querySelector('.topbar-in .brand');if(br){imp(br,'flex','0 0 auto');imp(br,'width','auto');imp(br,'overflow','visible');imp(br,'gap','5px');imp(br,'padding','0')}
var bt=document.querySelector('.topbar-in .brand-text');if(bt){imp(bt,'font-size','11.5px');imp(bt,'letter-spacing','-.3px');imp(bt,'white-space','nowrap');imp(bt,'overflow','visible')}
var ic=document.querySelector('.topbar-in .top-icons');if(ic){imp(ic,'display','flex');imp(ic,'align-items','center');imp(ic,'gap','4px');imp(ic,'flex','0 0 auto');imp(ic,'margin-left','auto')}
document.querySelectorAll('.topbar-in .lang-wrap,.topbar-in .er-ui-lang').forEach(function(e){imp(e,'flex','0 0 78px');imp(e,'width','78px');imp(e,'margin','0')});
var lb=document.querySelector('.topbar-in .er-login-btn');if(lb){imp(lb,'flex','0 0 36px');imp(lb,'width','36px');imp(lb,'height','44px');imp(lb,'margin','0')}
var dw=document.querySelector('.topbar-in .er-dots-wrap');if(dw){imp(dw,'flex','0 0 36px');imp(dw,'width','36px')}
document.querySelectorAll('.topbar-in .er-ui-lang button,.topbar-in .lang-wrap button').forEach(function(e){imp(e,'font-size','11px');imp(e,'padding','0 3px');imp(e,'white-space','nowrap')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'overflow','hidden')});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'max-height','none');imp(e,'height','auto');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .tb-sections .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'order','9');imp(e,'display','flex');imp(e,'justify-content','flex-end');imp(e,'gap','6px');imp(e,'margin-top','4px')});
document.querySelectorAll('.report-tile .sub2').forEach(function(e){imp(e,'font-size','8.5px');imp(e,'letter-spacing','-.2px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'gap','8px');imp(e,'width','100%');imp(e,'background','transparent');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body>p>.tool-btn').forEach(function(e){imp(e,'background','rgba(255,255,255,.12)');imp(e,'color','#fff');imp(e,'width','100%')});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2305: q-head kram sthir, bhasha select sawal par nahi*/
(function(){if(window.__er2305)return;window.__er2305=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var rt=pg.querySelector('.tb-sections > .tb-sections-right');
 var qh=pg.querySelector('.q-head-row');
 if(rt&&qh&&rt.parentElement!==qh&&!document.querySelector('.sol-body')){qh.appendChild(rt);}
});
document.querySelectorAll('.player-page .q-head-row').forEach(function(h){
 imp(h,'display','flex');imp(h,'flex-wrap','wrap');imp(h,'align-items','center');imp(h,'row-gap','4px');imp(h,'column-gap','6px');imp(h,'height','auto');imp(h,'max-height','none');imp(h,'overflow','visible');
 var qn=h.querySelector('.q-no');if(qn){imp(qn,'order','1');imp(qn,'flex','0 0 auto')}
 var mt=h.querySelector('.q-head-meta');if(mt){imp(mt,'order','2');imp(mt,'flex','0 1 auto');imp(mt,'min-width','0')}
 var rt=h.querySelector('.tb-sections-right');if(rt){imp(rt,'order',document.querySelector('.sol-body')?'99':'3');imp(rt,'flex',document.querySelector('.sol-body')?'1 1 100%':'0 0 auto');imp(rt,'width',document.querySelector('.sol-body')?'100%':'auto');imp(rt,'margin',document.querySelector('.sol-body')?'0':'0 0 0 auto');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'align-items','center');
  var sol=!!document.querySelector('.sol-body');
  rt.querySelectorAll('.view-select').forEach(function(s,i){var w=sol?'calc(50% - 3px)':'88px';imp(s,'flex','0 0 '+w);imp(s,'width',w);imp(s,'min-width',w);imp(s,'max-width',w);imp(s,'height','41px');imp(s,'min-height','41px');imp(s,'max-height','41px')});}
 var tl=h.querySelector('.q-tools');if(tl){imp(tl,'order','4');imp(tl,'flex','1 1 100%');imp(tl,'width','100%');imp(tl,'margin','0');
  tl.querySelectorAll('.tool-btn').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'height','41px');imp(t,'min-height','41px');imp(t,'white-space','nowrap');imp(t,'padding','0 2px')});}
});
document.querySelectorAll('.player-page .tb-sections').forEach(function(sec){
 imp(sec,'display','flex');imp(sec,'flex-wrap','wrap');imp(sec,'height','auto');imp(sec,'max-height','none');imp(sec,'overflow','visible');imp(sec,'gap','4px');
 sec.querySelectorAll('.section-pill').forEach(function(p){imp(p,'flex','1 1 0');imp(p,'min-width','0');imp(p,'justify-content','center');imp(p,'text-align','center');imp(p,'white-space','nowrap');imp(p,'overflow','hidden');imp(p,'padding','0 2px')});
 var rt=sec.querySelector('.tb-sections-right');if(rt){imp(rt,'order','9');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'display','flex');imp(rt,'justify-content','space-between');imp(rt,'gap','6px');imp(rt,'margin','4px 0 0');
  rt.querySelectorAll('.view-select').forEach(function(s,i){var w='calc(50% - 3px)';imp(s,'flex','0 0 '+w);imp(s,'width',w);imp(s,'min-width',w);imp(s,'max-width',w);imp(s,'height','41px');imp(s,'min-height','41px')});}
});
document.querySelectorAll('.player-page .er-stem').forEach(function(e){imp(e,'margin-top','6px')});
if(document.querySelector('.sol-body')){
 document.querySelectorAll('.player-page .q-text,.player-page .er-stem').forEach(function(e){imp(e,'max-height','none');imp(e,'height','auto');imp(e,'overflow','visible');imp(e,'margin-bottom','10px')});
 document.querySelectorAll('.player-page .player-footer button').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'font-size','13px');imp(t,'padding','0 4px');imp(t,'white-space','nowrap');imp(t,'overflow','hidden')});
}
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2325: header sthir, neeche active sahi page, kendra poora, placeholder chhota*/
(function(){if(window.__er2325)return;window.__er2325=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var h=(location.hash||'').toLowerCase();
var want='Home';
if(/test-series|#\/exam|#\/test\//.test(h))want='Test';
else if(/search/.test(h))want='Search';
else if(/practice/.test(h))want='Practice';
else if(/my-study|my-progress|attempted|resume|offline|study-plan|doubt|previous-year/.test(h))want='My Study';
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.textContent.indexOf(want)>=0;
 if(on&&!x.classList.contains('active'))x.classList.add('active');
 if(!on&&x.classList.contains('active'))x.classList.remove('active');
});
document.querySelectorAll('.header-search input').forEach(function(i){
 var hi=/[\u0900-\u097F]/.test(i.placeholder||'');
 var p=hi?'टेस्ट खोजें — ALP, CGL, NTPC…':'Search tests — ALP, CGL, NTPC…';
 if(i.placeholder!==p)i.placeholder=p;
});

document.querySelectorAll('.topbar-brand').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'min-width','0');imp(e,'overflow','visible')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 4px');imp(e,'font-size','11.5px');imp(e,'height','36px')});
document.querySelectorAll('.er-login-btn,.er-dots-btn,.topbar-in .icon-btn').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'flex','0 0 44px')});
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.classList.contains('active');
 imp(x,'background',on?'rgb(255,237,213)':'transparent');
 imp(x,'color',on?'rgb(154,52,18)':'');
});
var g=document.getElementById('er-study-practice');
if(g){imp(g,'display','block');
 [].forEach.call(g.children,function(c){imp(c,'width','100%');imp(c,'max-width','100%');imp(c,'box-sizing','border-box');imp(c,'margin-bottom','10px')});}

var kc=document.getElementById('er-kendra-search-card');
if(kc&&kc.parentElement){var kp=kc.parentElement;imp(kp,'display','block');
 [].forEach.call(kp.children,function(c){imp(c,'width','100%');imp(c,'max-width','100%');imp(c,'box-sizing','border-box');imp(c,'margin-bottom','10px')});}

document.querySelectorAll('h2,h3').forEach(function(h){if(h.textContent.indexOf('केंद्र खोजो')>=0||h.textContent.indexOf('Search a Centre')>=0){
 var e=h;for(var i=0;i<3&&e.parentElement;i++){e=e.parentElement;imp(e,'grid-column','1 / -1');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'box-sizing','border-box')}
}});
document.querySelectorAll('.top-icons,.lang-wrap').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'margin-left','auto')});
document.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'margin-left','0')});
document.querySelectorAll('.player-page .sol-body').forEach(function(e){imp(e,'padding-bottom','92px')});
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'border','0');imp(e,'box-shadow','none');imp(e,'background','transparent');imp(e,'overflow','visible')});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',fix);setInterval(fix,400);fix();})();


;/*er-ac2350: header sthir, placeholder poora, neeche active sahi page (inline, lazy ka wait nahi)*/
(function(){if(window.__er2350)return;window.__er2350=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var h=(location.hash||'').toLowerCase();var want='Home';
if(/test-series|#\/exam|#\/test\/|instructions|result|solutions|question-paper|submit/.test(h))want='Test';
else if(/search/.test(h))want='Search';
else if(/practice/.test(h))want='Practice';
else if(/my-study|my-progress|attempted|resume|offline|study-plan|doubt|previous-year/.test(h))want='My Study';
if(want==='Home'&&/Report Card|Solutions|Instructions/.test(document.body?document.body.innerText.slice(0,4000):''))want='Test';
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.textContent.indexOf(want)>=0;
 if(on&&!x.classList.contains('active'))x.classList.add('active');
 if(!on&&x.classList.contains('active'))x.classList.remove('active');
 imp(x,'background',on?'rgb(255,237,213)':'transparent');
 imp(x,'color',on?'rgb(154,52,18)':'rgb(71,85,105)');
});
document.querySelectorAll('.header-search input').forEach(function(i){
 var hi=/[\u0900-\u097F]/.test(i.placeholder||'');
 var p=hi?'टेस्ट खोजें — ALP, CGL, NTPC…':'Search tests — ALP, CGL, NTPC…';
 if(i.placeholder!==p)i.placeholder=p;
});
document.querySelectorAll('.topbar-brand').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'overflow','visible');imp(e,'max-width','none');imp(e,'height','44px');imp(e,'gap','4px');imp(e,'width','auto')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','22px');imp(e,'height','22px');imp(e,'flex','0 0 22px')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'width','auto');imp(e,'flex','0 0 auto');imp(e,'height','44px');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'margin-left','0')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'width','auto');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'height','44px');imp(e,'padding','2px');imp(e,'overflow','hidden');imp(e,'box-sizing','border-box')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 5px');imp(e,'font-size','12px');imp(e,'height','36px');imp(e,'line-height','36px')});
document.querySelectorAll('.er-login-btn,.er-dots-btn,.topbar-in .icon-btn,#menu-btn').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'flex','0 0 44px');imp(e,'margin','0');imp(e,'min-width','44px');imp(e,'max-width','44px')});
document.querySelectorAll('.er-dots-wrap').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'flex','0 0 44px')});
document.querySelectorAll('.top-icons').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'margin-left','auto');imp(e,'gap','3px');imp(e,'height','44px');imp(e,'max-width','none');imp(e,'width','auto')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0010: Solutions/test strip sthir (inline, lazy ka wait nahi)*/
(function(){if(window.__er0010)return;window.__er0010=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','20px');imp(e,'height','20px');imp(e,'flex','0 0 20px')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 3px');imp(e,'font-size','11px');imp(e,'flex','0 0 auto');imp(e,'height','36px');imp(e,'line-height','36px')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'min-width','max-content');imp(e,'width','auto');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap,.top-icons').forEach(function(e){imp(e,'flex-shrink','0')});
document.querySelectorAll('.player-page .tb-sections .tb-sections-right').forEach(function(e){var q=document.querySelector('.player-page .q-head-row');if(q&&e.parentElement!==q&&!document.querySelector('.sol-body'))q.insertBefore(e,q.querySelector('.q-tools')) /*er-d0335*/});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'gap','5px');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'justify-content','center')});
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'display','flex');imp(e,'gap','6px')}); /*er-d0335*/
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right .view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','42px')}); /*er-d0335*/
document.querySelectorAll('.player-page .q-head-row').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'overflow','visible');imp(e,'gap','6px')});
document.querySelectorAll('.player-page .q-head-row select').forEach(function(e){imp(e,'position','static');imp(e,'flex','0 0 96px');imp(e,'width','96px');imp(e,'height','38px');imp(e,'min-height','38px');imp(e,'margin-left','auto')});
document.querySelectorAll('.player-page .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin-top','10px')});
document.querySelectorAll('.player-page .q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap');imp(e,'padding','0 2px')});
document.querySelectorAll('.player-footer').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'padding','8px')});
document.querySelectorAll('.player-footer button,.player-footer .btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'min-height','52px');imp(e,'font-size','13px');imp(e,'white-space','normal');imp(e,'padding','0 3px')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0030: mobile strip sthir (inline, lazy ka wait nahi)*/
(function(){if(window.__er0030)return;window.__er0030=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page .q-head-row').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'min-height','0');imp(e,'flex-wrap','wrap');imp(e,'overflow','visible');imp(e,'gap','6px');imp(e,'align-items','center')});
document.querySelectorAll('.player-page .q-head-row .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin','2px 0 0');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap');imp(e,'padding','0 2px')});
document.querySelectorAll('.player-page .q-head-row select').forEach(function(e){imp(e,'position','static');imp(e,'flex','0 0 88px');imp(e,'width','88px');imp(e,'min-width','88px');imp(e,'height','38px');imp(e,'min-height','38px');imp(e,'margin-left','auto')});
document.querySelectorAll('.player-page .er-stem,.player-page .q-text').forEach(function(e){imp(e,'margin-top','8px');imp(e,'clear','both')});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'min-height','44px');imp(e,'overflow','visible');imp(e,'gap','5px')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'justify-content','center')});
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin','0');imp(e,'order','99')}); /*er-d0335*/
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right .view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','42px');imp(e,'min-height','42px')}); /*er-d0335*/
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body .q-tools .tool-btn').forEach(function(e){imp(e,'height','46px');imp(e,'min-height','46px');imp(e,'font-size','14px')});
document.querySelectorAll('.player-footer').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'padding','8px');imp(e,'position','fixed');imp(e,'left','0');imp(e,'right','0');imp(e,'bottom','0');imp(e,'z-index','60')});
document.querySelectorAll('.player-page').forEach(function(e){imp(e,'padding-bottom','80px')});
document.querySelectorAll('.player-footer button,.player-footer .btn').forEach(function(e){if(e.classList.contains('toggle-btn'))return;imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'min-height','52px');imp(e,'font-size','12.5px');imp(e,'white-space','normal');imp(e,'padding','0 3px')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible');imp(e,'letter-spacing','-.4px')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','20px');imp(e,'height','20px');imp(e,'flex','0 0 20px')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 3px');imp(e,'font-size','10.5px');imp(e,'flex','0 0 auto');imp(e,'height','34px');imp(e,'line-height','34px')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'min-width','max-content');imp(e,'width','auto');imp(e,'overflow','visible');imp(e,'height','42px')});
document.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px');imp(e,'height','40px')});
document.querySelectorAll('.er-dots-wrap,.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px');imp(e,'height','40px')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0105: solutions strip sthir, purane fixer se ladai band*/
(function(){if(window.__er0105)return;window.__er0105=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){if(!pg.querySelector('.sol-body'))return;
var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right');
if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'min-height','0');imp(tb,'overflow','visible');imp(tb,'gap','5px');imp(tb,'padding','6px')}
pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
if(rt){imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'order','99');
rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'width','auto');imp(e,'height','42px');imp(e,'min-height','42px');imp(e,'font-size','14px')});}
pg.querySelectorAll('.q-head-row').forEach(function(h){imp(h,'display','flex');imp(h,'flex-wrap','wrap');imp(h,'height','auto');imp(h,'max-height','none');imp(h,'min-height','0');imp(h,'overflow','visible');imp(h,'gap','6px');imp(h,'align-items','center')});
var sb=pg.querySelector('.sol-body');imp(sb,'display','flex');imp(sb,'flex-direction','column');
sb.querySelectorAll('.q-tools').forEach(function(e){imp(e,'order','-2');imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible');
e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px')});});
pg.querySelectorAll('.player-footer').forEach(function(f){imp(f,'display','flex');imp(f,'flex-wrap','nowrap');imp(f,'gap','6px');imp(f,'padding','8px');imp(f,'position','fixed');imp(f,'left','0');imp(f,'right','0');imp(f,'bottom','0');imp(f,'z-index','60');
f.querySelectorAll('button').forEach(function(b){if(b.offsetParent||b.style.display!=='none'){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'min-height','52px');imp(b,'font-size','12.5px');imp(b,'padding','0 3px')}});});
});}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-ac0135: sthir upari hissa, har file ki copy chalegi taaki aakhiri loaded jeete*/
(function(){window.__er0135=(window.__er0135||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
var sol=!!pg.querySelector('.sol-body');
var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right'),hd=pg.querySelector('.q-head-row');
if(sol){
 if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
 if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'min-height','0');imp(tb,'overflow','visible');imp(tb,'gap','6px');imp(tb,'padding','6px')}
 pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
 pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
 if(rt){imp(rt,'display','flex');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'order','99');imp(rt,'justify-content','space-between');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','0 0 calc(50% - 3px)');imp(e,'min-width','calc(50% - 3px)');imp(e,'max-width','calc(50% - 3px)');imp(e,'width','calc(50% - 3px)');imp(e,'height','42px');imp(e,'min-height','42px');imp(e,'font-size','14px')});}
 if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','0');imp(hd,'overflow','visible');imp(hd,'gap','6px');imp(hd,'align-items','center');imp(hd,'padding','6px 2px');
  hd.querySelectorAll(':scope > *').forEach(function(e){var t=(e.textContent||'').trim();if(/^Question No\.?$/.test(t))imp(e,'display','none')});}
 var sb=pg.querySelector('.sol-body');imp(sb,'display','flex');imp(sb,'flex-direction','column');
 sb.querySelectorAll('.q-tools').forEach(function(e){imp(e,'order','-2');imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px')});});
 pg.querySelectorAll('.player-footer').forEach(function(f){imp(f,'display','flex');imp(f,'flex-wrap','nowrap');imp(f,'gap','6px');imp(f,'padding','8px');imp(f,'position','fixed');imp(f,'left','0');imp(f,'right','0');imp(f,'bottom','0');imp(f,'z-index','60');
  f.querySelectorAll('button').forEach(function(b){if(b.offsetParent){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'min-height','52px');imp(b,'font-size','12.5px');imp(b,'padding','0 3px')}});});
}else{
 if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','0');imp(hd,'overflow','visible');imp(hd,'gap','6px');imp(hd,'align-items','center')}
 if(rt&&hd&&rt.parentElement===hd){imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'margin','0 0 0 auto');imp(rt,'flex','0 0 auto');imp(rt,'order','2');imp(rt,'width','auto');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'width','96px');imp(e,'min-width','96px');imp(e,'max-width','96px');imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','14px')});}
 pg.querySelectorAll('.q-tools').forEach(function(e){if(e.closest('.sol-body'))return;imp(e,'order','3');imp(e,'flex','1 1 100%');imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin','2px 0 0');imp(e,'position','static');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','44px');imp(b,'min-height','44px');imp(b,'font-size','12.5px');imp(b,'padding','0 2px')});});
}
});}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-ac0205: header ek pankti + test upari hissa, har copy chalegi taaki aakhiri loaded jeete*/
(function(){window.__er0205=(window.__er0205||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(t){
 imp(t,'display','flex');imp(t,'flex-wrap','wrap');imp(t,'align-items','center');imp(t,'gap','4px');
 var lw=t.querySelector('.lang-wrap'),ul=t.querySelector('.er-ui-lang');
 if(lw)imp(lw,'display','inline-flex');if(ul)imp(ul,'display','none'); /*er-f0600*/
 var br=t.querySelector('.brand');imp(br,'flex','1 1 auto');imp(br,'min-width','0');imp(br,'overflow','hidden');
 var bt=t.querySelector('.brand-text');imp(bt,'font-size','13px');imp(bt,'white-space','nowrap');
 var bm2=t.querySelector('.brand-mark');imp(bm2,'width','22px');imp(bm2,'height','22px');imp(bm2,'flex','0 0 22px');
 var hs=t.querySelector('.header-search');imp(hs,'flex','1 1 100%');imp(hs,'order','99');imp(hs,'width','100%');
 var ti=t.querySelector('.top-icons');imp(ti,'display','flex');imp(ti,'flex-wrap','nowrap');imp(ti,'gap','4px');imp(ti,'flex','0 0 auto');imp(ti,'margin-left','auto');
 if(ul){imp(ul,'display',document.querySelector('.lang-wrap')?'none':'inline-flex') /*er-f0525*/;imp(ul,'flex','0 0 auto');imp(ul,'white-space','nowrap');imp(ul,'width','auto');imp(ul,'min-width','max-content');imp(ul,'max-width','none');
  ul.querySelectorAll('button').forEach(function(b){imp(b,'padding','6px 8px');imp(b,'font-size','13px');imp(b,'white-space','nowrap')});}
 var ib=t.querySelector('.icon-btn');imp(ib,'flex','0 0 44px');imp(ib,'width','44px');imp(ib,'min-width','44px');imp(ib,'height','44px');
 var lb=t.querySelector('.er-login-btn');imp(lb,'flex','0 0 44px');imp(lb,'width','44px');imp(lb,'min-width','44px');imp(lb,'height','44px');imp(lb,'overflow','hidden');
 var db=t.querySelector('.er-dots-btn');imp(db,'flex','0 0 44px');imp(db,'width','44px');imp(db,'min-width','44px');imp(db,'height','44px');
});
document.querySelectorAll('.player-page').forEach(function(pg){
 if(pg.querySelector('.sol-body'))return;
 var hd=pg.querySelector('.q-head-row');if(!hd)return;
 var rt=hd.querySelector('.tb-sections-right');
 imp(hd,'position','relative');imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'align-items','center');
 imp(hd,'gap','6px');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','44px');imp(hd,'overflow','visible');
 imp(hd,'padding-right','8px') /*er-d0335*/;pg.querySelectorAll('.er0625-strip').forEach(function(e){var q=pg.querySelector('.q-text');var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden')}); /*er-c0300*/
 if(rt){imp(rt,'position','static');imp(rt,'right','auto');imp(rt,'top','auto');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'order','3');imp(rt,'height','44px') /*er-d0335*/;
  imp(rt,'margin','0 0 0 auto');imp(rt,'width','auto');imp(rt,'flex','0 0 auto') /*er-d0335*/;
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'width','96px');imp(e,'min-width','96px');imp(e,'max-width','96px');imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','14px')});}
 hd.querySelectorAll('.q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');
  imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin',rt?'27px -104px 0 0':'2px 0 0');
  imp(e,'position','static');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');
   imp(b,'height','44px');imp(b,'min-height','44px');imp(b,'font-size','13px');imp(b,'padding','0 2px');imp(b,'white-space','nowrap')});});
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-b0230: Solutions sthir upari hissa + Save/Report upar, har copy chalegi*/
(function(){window.__erb0230=(window.__erb0230||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 pg.querySelectorAll('.er0625-strip').forEach(function(e){var q=pg.querySelector('.q-text');var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden')}); /*er-c0300*/
 var sb=pg.querySelector('.sol-body');if(!sb)return;
 var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right');
 if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
 if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'gap','6px');imp(tb,'padding','6px');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'overflow','visible')}
 pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
 pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
 if(rt){imp(rt,'display','flex');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'margin-left','0');imp(rt,'order','99');imp(rt,'justify-content','space-between');imp(rt,'position','static');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','0 0 calc(50% - 3px)');imp(e,'min-width','calc(50% - 3px)');imp(e,'max-width','calc(50% - 3px)');imp(e,'width','calc(50% - 3px)');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'font-size','14px')});}
 imp(sb,'display','flex');imp(sb,'flex-direction','column');
 sb.querySelectorAll('.q-tools').forEach(function(e){
  if(sb.firstElementChild!==e)sb.insertBefore(e,sb.firstElementChild);
  imp(e,'order','-2');imp(e,'position','sticky');imp(e,'top','0');imp(e,'z-index','6');
  imp(e,'display','flex');imp(e,'gap','8px');imp(e,'width','100%');imp(e,'max-width','100%');
  imp(e,'margin','0 0 10px');imp(e,'overflow','visible');imp(e,'background','rgb(16,26,70)');imp(e,'padding','6px 0');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px');imp(b,'white-space','nowrap')});});
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-c0300: sawal poori pankti par kate, strip keval jab aur sawal ho*/
(function(){window.__erc0300=(window.__erc0300||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var sol=!!pg.querySelector('.sol-body');
 var stem=pg.querySelector('.er-stem'),q=pg.querySelector('.q-text');
 if(stem){imp(stem,'flex','0 0 auto');imp(stem,'height',sol?'148px':'84px');imp(stem,'max-height',sol?'148px':'84px') /*er-e0415*/;imp(stem,'min-height','0');imp(stem,'overflow','hidden');imp(stem,'padding','2px 4px 2px 0');imp(stem,'box-sizing','border-box')}
 if(q){imp(q,'font-size',sol?'16px':'17px');imp(q,'line-height','1.5');imp(q,'height',sol?'144px':'153px');imp(q,'max-height',sol?'144px':'153px') /*er-e0415*/;imp(q,'overflow-y','auto');imp(q,'margin','0');imp(q,'padding-bottom','0');imp(q,'scrollbar-width','none');
  if(!q.__erc0300){q.__erc0300=1;q.addEventListener('scroll',function(){fix()},{passive:true})}}
 var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);
 pg.querySelectorAll('.er0625-strip').forEach(function(e){
  imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden');
  imp(e,'height','22px');imp(e,'min-height','22px');imp(e,'margin','2px 0 4px');imp(e,'padding','0');
  imp(e,'font-size','12.5px');imp(e,'line-height','22px');imp(e,'text-align','center')});
 var orows=pg.querySelector('.opt-rows');if(orows)imp(orows,'margin-top','4px');
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-d0335: test head do saaf pankti, bhasha select Tools ke peeche nahi*/
(function(){window.__erd0335=(window.__erd0335||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var sol=!!pg.querySelector('.sol-body');
 var strip=pg.querySelector('.er0625-strip');
 if(strip){imp(strip,'position','static');imp(strip,'flex','0 0 auto');imp(strip,'clear','both')}
 if(sol)return;
 var head=pg.querySelector('.q-head-row');if(!head)return;
 imp(head,'display','flex');imp(head,'flex-wrap','wrap');imp(head,'align-items','center');
 imp(head,'column-gap','6px');imp(head,'row-gap','2px');imp(head,'height','103px');
 imp(head,'min-height','103px');imp(head,'max-height','103px');imp(head,'padding','2px 6px 0');
 imp(head,'flex','0 0 auto');imp(head,'box-sizing','border-box');imp(head,'overflow','hidden');
 var right=head.querySelector('.tb-sections-right');
 if(right){imp(right,'position','static');imp(right,'right','auto');imp(right,'top','auto');
  imp(right,'display','flex');imp(right,'align-items','center');imp(right,'gap','6px');
  imp(right,'margin','0 0 0 auto');imp(right,'width','auto');imp(right,'height','44px');
  imp(right,'min-height','44px');imp(right,'flex','0 0 auto');imp(right,'order','3')}
 head.querySelectorAll('.tb-sections-right .view-select').forEach(function(s){
  imp(s,'width','96px');imp(s,'min-width','96px');imp(s,'max-width','96px');
  imp(s,'height','44px');imp(s,'min-height','44px');imp(s,'max-height','44px');imp(s,'flex','0 0 96px')});
 var qn=head.querySelector('.q-no');if(qn){imp(qn,'display','flex');imp(qn,'align-items','center');imp(qn,'min-height','44px');imp(qn,'order','1')}
 var meta=head.querySelector('.q-head-meta');if(meta){imp(meta,'display','flex');imp(meta,'align-items','center');imp(meta,'min-height','44px');imp(meta,'order','2')}
 var tools=head.querySelector('.q-tools');
 if(tools){imp(tools,'display','flex');imp(tools,'flex','1 1 100%');imp(tools,'width','100%');
  imp(tools,'order','99');imp(tools,'margin','0');imp(tools,'height','44px');imp(tools,'min-height','44px');imp(tools,'gap','6px');
  tools.querySelectorAll('.tool-btn').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'height','44px');imp(t,'min-height','44px')})}
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-e0415: strip jagah hamesha aarakshit, vikalp sthir, head tay unchai*/
(function(){window.__ere0415=(window.__ere0415||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var q=pg.querySelector('.q-text');
 var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);
 pg.querySelectorAll('.er0625-strip').forEach(function(e){
  imp(e,'display','none');imp(e,'visibility',more?'visible':'hidden');
  imp(e,'position','static');imp(e,'flex','0 0 22px');imp(e,'height','22px');
  imp(e,'min-height','22px');imp(e,'max-height','22px');imp(e,'margin','2px 0 4px');
  imp(e,'padding','0');imp(e,'line-height','22px');imp(e,'box-sizing','border-box');imp(e,'clear','both')});
 if(pg.querySelector('.sol-body'))return;
 var stem=pg.querySelector('.er-stem');if(stem){imp(stem,'height','auto');imp(stem,'min-height','0');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)');imp(stem,'flex','0 1 auto');imp(stem,'overflow','hidden')}
 if(q){imp(q,'height','153px');imp(q,'min-height','153px');imp(q,'max-height','153px')}
 pg.querySelectorAll('.opt-row').forEach(function(r){imp(r,'min-height','60px')});
 var orows=pg.querySelector('.opt-rows');if(orows){imp(orows,'margin-top','4px');imp(orows,'flex','0 1 auto');imp(orows,'min-height','0');imp(orows,'overflow-y','auto');imp(orows,'overscroll-behavior','contain');imp(orows,'padding-bottom','4px');
  var ft=pg.querySelector('.player-footer');var ftTop=ft?ft.getBoundingClientRect().bottom-55:window.innerHeight-55;
  var avail=Math.max(132,Math.floor(ftTop-orows.getBoundingClientRect().top-6));
  imp(orows,'max-height',avail+'px')}
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0525: header ek pankti, dohra bhasha pill band, search filter ek pankti, aur-test button neeche, strip tap*/
(function(){window.__erf0525=(window.__erf0525||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(tb){
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');
 imp(tb,'column-gap','4px');imp(tb,'row-gap','6px');imp(tb,'height','auto');imp(tb,'padding','4px 6px 6px');
 var brand=tb.querySelector('.topbar-brand');
 if(brand){imp(brand,'flex','0 1 auto');imp(brand,'width','auto');imp(brand,'max-width','96px');imp(brand,'min-width','0');imp(brand,'order','1');imp(brand,'position','static');imp(brand,'overflow','visible')}
 var menu=tb.querySelector('.icon-btn');if(menu){imp(menu,'flex','0 0 40px');imp(menu,'width','40px');imp(menu,'order','1');imp(menu,'position','static')}
 tb.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'flex','0 0 38px');imp(e,'width','38px');imp(e,'min-width','38px')});
 tb.querySelectorAll('.er-dots-wrap,.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px')});
 tb.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 4px');imp(e,'font-size','11.5px')});
 var icons=tb.querySelector('.top-icons');
 if(icons){imp(icons,'flex','0 0 auto');imp(icons,'width','auto');imp(icons,'order','3');imp(icons,'position','static');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'align-items','center');imp(icons,'gap','4px');imp(icons,'transform','none');imp(icons,'top','auto');imp(icons,'left','auto');imp(icons,'right','auto');imp(icons,'float','none')}
 var search=tb.querySelector('.header-search');
 if(search){imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'max-width','100%');imp(search,'order','4');imp(search,'position','relative');imp(search,'margin','0')}
 var lw=tb.querySelector('.lang-wrap');if(lw){imp(lw,'display','block');lw.querySelectorAll('button').forEach(function(e){imp(e,'display','flex')});lw.querySelectorAll('span').forEach(function(e){imp(e,'display','inline-flex')})}
 tb.querySelectorAll('.er-ui-lang').forEach(function(e){imp(e,'display',lw?'none':'flex');imp(e,'flex','0 0 auto');imp(e,'align-items','center')});
});
document.querySelectorAll('.er-sf').forEach(function(sf){
 if(!sf.dataset.erf0525seen)sf.dataset.erf0525seen=getComputedStyle(sf).display==='none'?'hidden':'open';
 if(sf.dataset.erf0525seen==='hidden')return;
 imp(sf,'display','flex');imp(sf,'flex-wrap','nowrap');imp(sf,'overflow-x','auto');imp(sf,'overflow-y','hidden');
 imp(sf,'gap','6px');imp(sf,'max-height','58px');imp(sf,'scrollbar-width','none');
 sf.querySelectorAll(':scope>*').forEach(function(c){imp(c,'flex','0 0 auto')});
});
if(document.querySelector('.er-sf'))document.querySelectorAll('button').forEach(function(btn){
 if(/^(फ़िल्टर|Filter)\s*[▾▼]?$/.test(btn.textContent.trim()))imp(btn,'display','none')});
document.querySelectorAll('button.btn-primary').forEach(function(btn){
 if(!/और टेस्ट दिखाओ|Show more tests/.test(btn.textContent))return;
 imp(btn,'position','static');imp(btn,'transform','none');imp(btn,'margin','14px auto 18px');imp(btn,'display','block');
 imp(btn,'order','99');
 var block=btn.closest('main')||btn.closest('.exam-block,.cat-block,section')||btn.parentElement;
 if(block&&btn.dataset.erf0525!=='1'&&block.lastElementChild!==btn){block.appendChild(btn);btn.dataset.erf0525='1'}
});
document.querySelectorAll('.player-page').forEach(function(pg){if(!pg.offsetParent&&getComputedStyle(pg).position!=='fixed')return;
 var q=pg.querySelector('.q-text');if(!q)return;
 var overflow=q.scrollHeight>q.clientHeight+8;
 var atBottom=q.scrollTop+q.clientHeight>=q.scrollHeight-8;
 pg.querySelectorAll('.er0625-strip').forEach(function(st){imp(st,'display','none')});
 var orows=pg.querySelector('.opt-rows');
 if(orows&&!pg.querySelector('.er-f0525-strip')){
  var ns=document.createElement('div');ns.className='er-f0525-strip';ns.setAttribute('role','button');
  ns.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
   var qq=pg.querySelector('.q-text');if(!qq)return;
   if(qq.scrollTop+qq.clientHeight>=qq.scrollHeight-8)qq.scrollTo({top:0,behavior:'smooth'});
   else qq.scrollBy({top:Math.round(qq.clientHeight*0.8),behavior:'smooth'});});
  orows.parentElement.insertBefore(ns,orows);
 }
 pg.querySelectorAll('.er-f0525-strip').forEach(function(st){
  imp(st,'display','block');imp(st,'visibility',overflow?'visible':'hidden');
  imp(st,'height','26px');imp(st,'min-height','26px');imp(st,'max-height','26px');imp(st,'flex','0 0 26px');
  imp(st,'line-height','26px');imp(st,'font-size','13px');imp(st,'font-weight','700');
  imp(st,'color','#7a2e00');imp(st,'background','#ffd9a8');imp(st,'border-radius','999px');imp(st,'cursor','pointer');
  var label=atBottom&&overflow?'सवाल का पहला हिस्सा ↑':'सवाल का बाकी हिस्सा ↓';
  if(st.textContent.trim()!==label)st.textContent=label;
  if(st.dataset.erf0525!=='1'){st.dataset.erf0525='1';st.setAttribute('role','button');
   st.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
    var qq=pg.querySelector('.q-text');if(!qq)return;
    if(qq.scrollTop+qq.clientHeight>=qq.scrollHeight-8)qq.scrollTo({top:0,behavior:'smooth'});
    else qq.scrollBy({top:Math.round(qq.clientHeight*0.8),behavior:'smooth'});});}
 });
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0600: bhasha pill sthir ek hi, PYQ banner padding, Instructions Mode upar + Begin chhota, kuch dhaka nahi*/
(function(){window.__erf0600=(window.__erf0600||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(tb){
 var lw=tb.querySelector('.lang-wrap');
 if(lw){imp(lw,'display','inline-flex');imp(lw,'visibility','visible');imp(lw,'opacity','1');imp(lw,'flex','0 0 auto');imp(lw,'min-width','78px');imp(lw,'align-items','center')}
 tb.querySelectorAll('.er-ui-lang').forEach(function(e){imp(e,'display','none')});
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');imp(tb,'column-gap','4px');imp(tb,'row-gap','6px');
 var brand=tb.querySelector('.topbar-brand');if(brand){imp(brand,'order','1');imp(brand,'flex','0 1 auto');imp(brand,'max-width','96px');imp(brand,'position','static')}
 var menu=tb.querySelector('.icon-btn');if(menu){imp(menu,'order','1');imp(menu,'flex','0 0 40px');imp(menu,'width','40px');imp(menu,'position','static')}
 var icons=tb.querySelector('.top-icons');if(icons){imp(icons,'order','3');imp(icons,'flex','0 0 auto');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'align-items','center');imp(icons,'gap','4px');imp(icons,'position','static');imp(icons,'transform','none')}
 var search=tb.querySelector('.header-search');if(search){imp(search,'order','4');imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'position','relative');imp(search,'margin','0')}
});
document.querySelectorAll('.er-pyq-band').forEach(function(b){
 imp(b,'padding','12px 16px');imp(b,'box-sizing','border-box');imp(b,'overflow','visible');
 b.querySelectorAll('.er-pyq-band-text').forEach(function(t){imp(t,'padding-left','2px');imp(t,'overflow','visible')});
 b.querySelectorAll('h2,p').forEach(function(t){imp(t,'margin-left','0');imp(t,'padding-left','0');imp(t,'text-indent','0');imp(t,'letter-spacing','normal');imp(t,'overflow','visible')});
});
document.querySelectorAll('.instr-page').forEach(function(pg){
 pg.querySelectorAll('.instr-col > *,#instr-main > *').forEach(function(e){imp(e,'margin-top','0');imp(e,'margin-bottom','6px')});
 pg.querySelectorAll('.instr-notes').forEach(function(e){imp(e,'padding','6px 8px')});
 pg.querySelectorAll('.instr-title').forEach(function(e){imp(e,'font-size','19px');imp(e,'line-height','1.28');imp(e,'margin','4px 0 2px')});
 pg.querySelectorAll('.instr-sub,.instr-sec-line').forEach(function(e){imp(e,'font-size','13px');imp(e,'line-height','1.35');imp(e,'margin','0 0 4px')});
 pg.querySelectorAll('.er1610-chip').forEach(function(e){imp(e,'min-height','36px');imp(e,'height','36px');imp(e,'font-size','13px')});
 pg.querySelectorAll('.instr-lang-select').forEach(function(e){imp(e,'min-height','48px');imp(e,'height','48px')});
 pg.querySelectorAll('.instr-notes,.instr-notes p').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'line-height','1.3');imp(e,'margin','0 0 6px')});
 pg.querySelectorAll('.er1300-mode-head').forEach(function(e){imp(e,'font-size','15px');imp(e,'margin','6px 0 4px')});
 pg.querySelectorAll('.mode-row').forEach(function(e){imp(e,'display','grid');imp(e,'grid-template-columns','1fr 1fr');imp(e,'gap','6px');imp(e,'margin','0 0 8px')});
 pg.querySelectorAll('.mode-card').forEach(function(e){imp(e,'min-height','56px');imp(e,'padding','5px 8px');imp(e,'gap','2px')});
 pg.querySelectorAll('.mode-card b,.mode-card strong').forEach(function(e){imp(e,'font-size','13.5px');imp(e,'line-height','1.22')});
 pg.querySelectorAll('.mode-card span,.mode-card small,.mode-card p').forEach(function(e){imp(e,'font-size','11px');imp(e,'line-height','1.2')});
 pg.querySelectorAll('#ready-begin').forEach(function(e){imp(e,'min-height','52px');imp(e,'height','52px');imp(e,'font-size','16px')});
 pg.querySelectorAll('.declare-box').forEach(function(e){imp(e,'min-height','44px');imp(e,'margin','0 0 6px')});
 var mh=pg.querySelector('.er1300-mode-head'),mr=pg.querySelector('.mode-row');
 if(mh&&mr&&mh.parentElement){var mp=mh.parentElement;imp(mp,'display','flex');imp(mp,'flex-direction','column');imp(mh,'order','10');imp(mr,'order','11');
  mp.querySelectorAll(':scope > .instr-panel').forEach(function(p){if(!p.classList.contains('er0540-declare'))imp(p,'order','20')});
  mp.querySelectorAll(':scope > .er-off-panel').forEach(function(p){imp(p,'order','30')});}
 var dec=pg.querySelector('.er0540-declare');
 if(dec){imp(dec,'padding','8px 10px');imp(dec,'left','8px');imp(dec,'right','8px');imp(dec,'width','auto');imp(dec,'box-sizing','border-box');dec.querySelectorAll('.er-ac0020-hint').forEach(function(h){imp(h,'display','none')})}
 var col=pg.querySelector('.instr-col');if(col)imp(col,'padding-bottom','168px');
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0640: test poori chaudaai, tools sawal se alag, vikalp gap, footer safe*/
(function(){window.__erf0640=(window.__erf0640||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 imp(pg,'width','100%');imp(pg,'max-width','100%');imp(pg,'margin-left','0');imp(pg,'margin-right','0');imp(pg,'box-sizing','border-box');
 pg.querySelectorAll('.q-area').forEach(function(e){imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin-left','0');imp(e,'margin-right','0');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'margin','4px 0 6px');imp(e,'position','relative');imp(e,'z-index','3');imp(e,'clear','both')});
 pg.querySelectorAll('.q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'padding','0 4px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap')});
 pg.querySelectorAll('.er-stem').forEach(function(e){imp(e,'position','relative');imp(e,'z-index','1');imp(e,'margin-top','6px');imp(e,'max-height','clamp(102px,calc(100dvh - 596px),156px)');imp(e,'padding-top','2px');imp(e,'clear','both')});
 pg.querySelectorAll('.opt-row').forEach(function(e){imp(e,'margin','0 0 6px');imp(e,'min-height','54px');imp(e,'padding-top','6px');imp(e,'padding-bottom','6px');imp(e,'position','relative');imp(e,'transform','none');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.player-footer').forEach(function(e){imp(e,'padding-bottom','calc(8px + env(safe-area-inset-bottom))');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.q-head-row').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'flex-wrap','wrap');imp(e,'overflow','visible')});
 pg.querySelectorAll('.opt-wrap').forEach(function(e){imp(e,'height','auto');imp(e,'min-height','70px');imp(e,'flex','0 0 auto')});
 pg.querySelectorAll('.opt-rows').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'gap','0px')});
 var wr=document.querySelector('main.wrap');if(wr&&document.body.classList.contains('player'))imp(wr,'padding','0');
 pg.querySelectorAll('.player-footer button').forEach(function(e){imp(e,'min-height','48px');imp(e,'white-space','nowrap')});
});
var strips=[...document.querySelectorAll('.player-page *')].filter(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0});strips.forEach(function(e,i){var t=e;while(t.parentElement&&t.parentElement.children.length===1&&t.parentElement.className&&String(t.parentElement.className).indexOf('strip')>-1)t=t.parentElement;if(i<strips.length-1)imp(t,'display','none')});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);var last=0;var tick0640=function(t){if(t-last>200){last=t;fix()}requestAnimationFrame(tick0640)};requestAnimationFrame(tick0640);})();

;/*er-f0715: header sthir, lamba sawal jagah ke hisaab se, strip keval zarurat par*/
(function(){if(window.__erf0715)return;window.__erf0715=1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fixHeader=function(){var tb=document.querySelector('.topbar-in');if(!tb)return;
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');imp(tb,'column-gap','2px');imp(tb,'padding-left','6px');imp(tb,'padding-right','6px');imp(tb,'row-gap','6px');imp(tb,'height','auto');imp(tb,'min-height','52px');imp(tb,'max-height','none');imp(tb,'box-sizing','border-box');imp(tb,'position','relative');
 var icon=tb.querySelector(':scope>.icon-btn'),brand=tb.querySelector(':scope>.brand'),icons=tb.querySelector(':scope>.top-icons'),search=tb.querySelector(':scope>.header-search');
 if(icon){imp(icon,'order','0');imp(icon,'flex','0 0 36px');imp(icon,'width','36px');imp(icon,'min-width','36px');imp(icon,'max-width','36px');imp(icon,'height','44px')}
 if(brand){imp(brand,'order','1');imp(brand,'flex','0 0 110px');imp(brand,'width','110px');imp(brand,'max-width','110px');imp(brand,'gap','3px');imp(brand,'font-size','15px');imp(brand,'padding','0 2px');imp(brand,'min-width','0');imp(brand,'height','44px');imp(brand,'overflow','hidden');imp(brand,'white-space','nowrap')}
 if(icons){imp(icons,'order','2');imp(icons,'flex','0 0 auto');imp(icons,'width','auto');imp(icons,'max-width','190px');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'flex-wrap','nowrap');imp(icons,'align-items','center');imp(icons,'gap','2px');imp(icons,'height','44px');imp(icons,'min-height','44px');imp(icons,'max-height','44px');imp(icons,'position','static')}
 if(search){imp(search,'display',document.querySelector('.instr-page,.player-page')?'none':'flex');imp(search,'order','3');imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'max-width','100%');imp(search,'box-sizing','border-box')}
 tb.querySelectorAll('.brand-mark').forEach(function(e){imp(e,'width','22px');imp(e,'height','22px');imp(e,'flex','0 0 22px')});
 tb.querySelectorAll('.brand-text').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'letter-spacing','-.3px');imp(e,'white-space','nowrap')});
 tb.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'width','38px');imp(e,'min-width','38px');imp(e,'max-width','38px');imp(e,'flex','0 0 38px');imp(e,'height','44px');imp(e,'margin','0')});
 tb.querySelectorAll('input').forEach(function(e){imp(e,'text-align','left')});
 tb.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'max-width','80px');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'align-items','center')});
 tb.querySelectorAll('.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 36px');imp(e,'width','36px');imp(e,'min-width','36px');imp(e,'max-width','36px');imp(e,'height','44px');imp(e,'min-height','44px')});
};
var fixStem=function(){var pg=document.querySelector('.player-page');if(!pg)return;
 var stem=pg.querySelector('.er-stem');if(!stem)return;
 var opts=[...pg.querySelectorAll('.opt-row')].filter(function(e){return e.offsetParent});
 opts.forEach(function(e){imp(e,'min-height','58px');imp(e,'margin','0 0 8px');imp(e,'padding-top','7px');imp(e,'padding-bottom','7px');imp(e,'box-sizing','border-box')});
 var footer=pg.querySelector('.player-footer');
 var strip=[...pg.querySelectorAll('*')].find(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0});
 var stripBox=strip;while(stripBox&&stripBox.parentElement&&stripBox.parentElement.children.length===1&&String(stripBox.parentElement.className).indexOf('strip')>-1)stripBox=stripBox.parentElement;
 var lh=parseFloat(getComputedStyle(stem).lineHeight)||25.5;
 var stemTop=stem.getBoundingClientRect().top;
 var footerTop=footer?footer.getBoundingClientRect().top:window.innerHeight;
 var optsH=opts.reduce(function(a,e){return a+e.getBoundingClientRect().height+8},0);
 var stripH=stripBox?Math.max(stripBox.getBoundingClientRect().height,22)+12:0;
 var avail=footerTop-stemTop-optsH-stripH-14;
 var lines=Math.max(3,Math.min(6,Math.floor(avail/lh)));
 var target=Math.round(lines*lh+8);
 if(stem.scrollHeight<=target+4){imp(stem,'height','auto');imp(stem,'max-height','none');if(stripBox)imp(stripBox,'display','none')}
 else{imp(stem,'height',target+'px');imp(stem,'max-height',target+'px');if(stripBox)imp(stripBox,'display','')}
 imp(stem,'overflow-y','auto');
};
var busy=false,queued=false;
var fix=function(){if(window.innerWidth>640||busy)return;busy=true;try{fixHeader();fixStem()}catch(x){}busy=false};
var queue=function(){if(queued)return;queued=true;setTimeout(function(){queued=false;fix()},0);requestAnimationFrame(function(){fix()})};
fix();[0,200,600,1500].forEach(function(d){setTimeout(fix,d)});
setInterval(fix,400);
window.addEventListener('hashchange',queue);window.addEventListener('resize',queue);
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.nodeType===1&&(t.closest&&t.closest('.topbar-in,.player-page'))){queue();break}}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true})}catch(x){}
})();

;/*er-f0810: header/test geometry lock - purane fixer badlein to paint se pehle wapas pakka aakaar*/
(function(){if(window.__erf0810)return;window.__erf0810=1;
var MAP=new WeakMap();
try{var _sp=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(k,v,p){try{var m=MAP.get(this);if(m&&Object.prototype.hasOwnProperty.call(m,k))v=m[k]}catch(x){}return _sp.call(this,k,v,p)}}catch(x){}
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var set=function(e,o){if(!e)return;try{var m=MAP.get(e.style)||{};for(var k in o)m[k]=o[k];MAP.set(e.style,m)}catch(x){}for(var k in o)imp(e,k,o[k])};
var fixHeader=function(){var tb=document.querySelector('.topbar-in');if(!tb)return;
 set(tb,{'display':'flex','flex-wrap':'wrap','align-items':'center','column-gap':'2px','row-gap':'6px','gap':'6px 2px','padding':'4px 6px 6px','margin':'0','height':'auto','min-height':'54px','max-height':'none','box-sizing':'border-box','position':'relative'});
 set(tb.querySelector(':scope>.icon-btn'),{'order':'0','flex':'0 0 36px','width':'36px','min-width':'36px','max-width':'36px','height':'44px','min-height':'44px'});
 set(tb.querySelector(':scope>.brand'),{'order':'1','flex':'0 0 118px','width':'118px','min-width':'0','max-width':'118px','height':'44px','overflow':'hidden','white-space':'nowrap','padding':'0 2px','gap':'3px','font-size':'15px','margin':'0'});
 set(tb.querySelector(':scope>.top-icons'),{'order':'2','flex':'0 0 auto','width':'auto','max-width':'190px','margin-left':'auto','display':'flex','flex-wrap':'nowrap','align-items':'center','gap':'2px','height':'44px','min-height':'44px','max-height':'44px','position':'static'});
 var search=tb.querySelector(':scope>.header-search');
 if(search)set(search,{'display':document.querySelector('.instr-page,.player-page')?'none':'flex','order':'10','flex':'1 1 100%','width':'100%','max-width':'100%','height':'40px','min-height':'40px','max-height':'40px','box-sizing':'border-box','margin':'0'});
 tb.querySelectorAll('.brand-mark').forEach(function(e){set(e,{'width':'22px','height':'22px','flex':'0 0 22px'})});
 tb.querySelectorAll('.brand-text').forEach(function(e){set(e,{'font-size':'12.5px','letter-spacing':'-.3px','white-space':'nowrap'})});
 tb.querySelectorAll('.lang-wrap').forEach(function(e){set(e,{'order':'3','flex':'0 0 80px','width':'80px','min-width':'80px','max-width':'80px','height':'44px','min-height':'44px','max-height':'44px','display':'flex','flex-wrap':'nowrap','align-items':'center','margin':'0'})});
 tb.querySelectorAll('.er-login-btn').forEach(function(e){set(e,{'order':'4','flex':'0 0 38px','width':'38px','min-width':'38px','max-width':'38px','height':'44px','min-height':'44px','margin':'0'})});
 tb.querySelectorAll('.er-dots-wrap').forEach(function(e){set(e,{'order':'5','flex':'0 0 40px','width':'40px','min-width':'40px','max-width':'40px','height':'44px','min-height':'44px','margin':'0'})});
 tb.querySelectorAll('.er-dots-btn').forEach(function(e){set(e,{'flex':'0 0 40px','width':'40px','min-width':'40px','max-width':'40px','height':'44px','min-height':'44px'})});
 tb.querySelectorAll('input').forEach(function(e){imp(e,'text-align','left')});
};
var stemKey='',stemH='',stemMax='',stripEl=null,stripDisp='';
var fixTest=function(force){var pg=document.querySelector('.player-page');if(!pg)return;
 var opts=pg.querySelectorAll('.opt-row');
 opts.forEach(function(e){if(e.offsetParent)set(e,{'min-height':'58px','margin':'0 0 8px','padding-top':'7px','padding-bottom':'7px','box-sizing':'border-box'})});
 var stem=pg.querySelector('.er-stem');if(!stem)return;
 var key=stem.textContent.length+'|'+window.innerWidth+'x'+window.innerHeight+'|'+opts.length;
 if(force||key!==stemKey){stemKey=key;
  var vis=[...opts].filter(function(e){return e.offsetParent});
  var footer=pg.querySelector('.player-footer');
  stripEl=[...pg.querySelectorAll('*')].find(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0})||null;
  while(stripEl&&stripEl.parentElement&&stripEl.parentElement.children.length===1&&String(stripEl.parentElement.className).indexOf('strip')>-1)stripEl=stripEl.parentElement;
  var lh=parseFloat(getComputedStyle(stem).lineHeight)||25.5;
  var footerTop=footer?footer.getBoundingClientRect().top:window.innerHeight;
  var optsH=vis.reduce(function(a,e){return a+e.getBoundingClientRect().height+8},0);
  var stripH=stripEl?Math.max(stripEl.getBoundingClientRect().height,22)+12:0;
  var avail=footerTop-stem.getBoundingClientRect().top-optsH-stripH-14;
  var lines=Math.max(3,Math.min(6,Math.floor(avail/lh)));
  var target=Math.round(lines*lh+8);
  if(stem.scrollHeight<=target+4){stemH='auto';stemMax='none';stripDisp='none'}
  else{stemH=target+'px';stemMax=target+'px';stripDisp=''}
 }
 set(stem,{'height':stemH,'max-height':stemMax,'overflow-y':'auto'});
 if(stripEl&&stripEl.isConnected)imp(stripEl,'display',stripDisp);
};
var busy=false;
var fix=function(force){if(window.innerWidth>640||busy)return;busy=true;try{fixHeader();fixTest(force)}catch(x){}busy=false};
fix(true);[0,200,600,1500].forEach(function(d){setTimeout(function(){fix(true)},d)});
setInterval(fix,400);
window.addEventListener('hashchange',function(){stemKey='';setTimeout(function(){fix(true)},50)});
window.addEventListener('resize',function(){stemKey='';fix(true)});
try{new MutationObserver(function(ms){if(busy||window.innerWidth>640)return;for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.nodeType===1&&t.closest&&t.closest('.topbar-in,.player-page')){fix(false);break}}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true})}catch(x){}
})();
