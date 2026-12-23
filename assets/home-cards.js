/* ExamRankers homepage card (13 Dec 2026): aaj ka sawaal
   (roz ka sawaal, pichhle din, vishay abhyaas, saptahik quiz,
   galat sawaal phir se) aur pariksha ulti ginti. Sirf homepage
   par assets/extras.js ke loader se load hota hai; baaki page
   ise download/parse nahi karte. __erExtrasStyle extras.js se
   milta hai (woh pehle load hota hai). */
/* Aaj ka Sawaal / Question of the Day (13 Dec 2026): homepage par
   hero ke neeche roz ek naya sawaal (IST tareekh se chuna hua,
   sabke liye ek hi). Jawaab tap karte hi sahi/galat rang, chhota
   hal, lagatar dinon ki ginati (streak) aur share. Jawaab usi
   din ke liye save rehta hai — page dobara kholne par wahi
   sthiti dikhti hai. Hindi mode Devanagari, English mode poora
   English. Koi personal jaankari nahi. */
(function () {
  if (window.__erQotd) return;
  window.__erQotd = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  /* [vishayHi, vishayEn, sawaalHi, sawaalEn, vikalpHi, vikalpEn,
      sahiIndex, halHi, halEn] */
  /* Sawaal sangrah alag file mein hai (90 sawaal) — sirf
     homepage par lazy load hota hai, baaki page halke rehte
     hain. [vishayHi, vishayEn, sawaalHi, sawaalEn, vikalpHi,
     vikalpEn, sahiIndex, halHi, halEn] */
  function __erQotdInit(POOL) {
  function en() { return window.erUiLangPref === "en"; }
  function todayStr() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata",
        year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) +
        "-" + ("0" + d.getDate()).slice(-2);
    }
  }
  function shiftDay(s, delta) {
    var p = s.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + delta));
    return d.toISOString().slice(0, 10);
  }
  function pick(s) {
    var p = s.split("-");
    var days = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
    /* 14 Dec 2026 se pehle ke din purane 36-sawaal chakr se hi
       banein, taaki aaj aur pichhle sawaal na badlein; uske baad
       poore 90 sawaal chalein. */
    var n = s < "2026-12-14" ? 36 : POOL.length;
    return POOL[((days * 7 + 3) % n + n) % n];
  }
  function load() {
    try { return JSON.parse(localStorage.getItem("erQotd") || "null") || {}; }
    catch (e) { return {}; }
  }
  function save(st) {
    try { localStorage.setItem("erQotd", JSON.stringify(st)); } catch (e) {}
  }
  __erExtrasStyle("er-qotd-css",
    ".er-qotd{margin:16px 0;padding:18px;border-radius:18px;color:#fff;" +
    "background:linear-gradient(135deg,#0c1a36,#2b2a72 60%,#4c1d95);" +
    "box-shadow:0 10px 28px rgba(12,26,54,.28)}" +
    ".er-qotd-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;" +
    "justify-content:space-between}" +
    ".er-qotd-title{font:800 18px/1.3 system-ui,sans-serif}" +
    ".er-qotd-chip{background:#f59e0b;color:#1c1207;border-radius:999px;" +
    "padding:3px 12px;font:700 13px/1.6 system-ui,sans-serif}" +
    ".er-qotd-streak{background:rgba(255,255,255,.16);border-radius:999px;" +
    "padding:3px 12px;font:700 13px/1.6 system-ui,sans-serif}" +
    ".er-qotd-q{margin:12px 0 14px;font:700 19px/1.55 system-ui,sans-serif}" +
    ".er-qotd-opts{display:grid;grid-template-columns:1fr;gap:10px}" +
    "@media(min-width:560px){.er-qotd-opts{grid-template-columns:1fr 1fr}}" +
    ".er-qotd-opt{min-height:52px;text-align:left;border:2px solid " +
    "rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;" +
    "border-radius:14px;padding:12px 14px;cursor:pointer;" +
    "font:600 16px/1.45 system-ui,sans-serif}" +
    ".er-qotd-opt:hover:not(:disabled){border-color:#f59e0b}" +
    ".er-qotd-opt:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-opt:disabled{cursor:default;opacity:.92}" +
    ".er-qotd-opt.is-right{background:#15803d;border-color:#4ade80}" +
    ".er-qotd-opt.is-wrong{background:#b91c1c;border-color:#f87171}" +
    ".er-qotd-note{margin-top:14px;background:rgba(255,255,255,.12);" +
    "border-left:4px solid #f59e0b;border-radius:10px;padding:12px 14px;" +
    "font:600 15px/1.6 system-ui,sans-serif}" +
    ".er-qotd-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;" +
    "justify-content:space-between;margin-top:14px;" +
    "font:600 14px/1.5 system-ui,sans-serif}" +
    ".er-qotd-share{background:#f59e0b;color:#1c1207;border:0;" +
    "border-radius:999px;padding:10px 18px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-share:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-arch-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-arch-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-arch{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-arch-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;" +
    "justify-content:space-between;font:800 16px/1.4 system-ui,sans-serif;margin-bottom:12px}" +
    ".er-qotd-arch-reset{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:9px 16px;cursor:pointer;font:800 14px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-arch-item{background:rgba(255,255,255,.08);border:1px solid " +
    "rgba(255,255,255,.18);border-radius:14px;padding:14px;margin-bottom:12px}" +
    ".er-qotd-arch-meta{font:700 13px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-arch-q{margin:6px 0 10px;font:700 16px/1.55 system-ui,sans-serif}" +
    ".er-qotd-arch-opts{display:grid;grid-template-columns:1fr;gap:8px}" +
    "@media(min-width:560px){.er-qotd-arch-opts{grid-template-columns:1fr 1fr}}" +
    ".er-qotd-aopt{min-height:48px;text-align:left;border:2px solid " +
    "rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff;" +
    "border-radius:12px;padding:10px 12px;cursor:pointer;" +
    "font:600 15px/1.45 system-ui,sans-serif}" +
    ".er-qotd-aopt:hover:not(:disabled){border-color:#f59e0b}" +
    ".er-qotd-aopt:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-aopt:disabled{cursor:default;opacity:.92}" +
    ".er-qotd-aopt.is-right{background:#15803d;border-color:#4ade80}" +
    ".er-qotd-aopt.is-wrong{background:#b91c1c;border-color:#f87171}" +
    ".er-qotd-arch-note{margin-top:10px;background:rgba(255,255,255,.12);" +
    "border-left:4px solid #f59e0b;border-radius:10px;padding:10px 12px;" +
    "font:600 14px/1.6 system-ui,sans-serif}" +
    ".er-qotd-drill-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-drill-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-drill{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-drill-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:12px}" +
    ".er-qotd-subs{display:flex;flex-wrap:wrap;gap:8px}" +
    ".er-qotd-sub{background:rgba(255,255,255,.1);color:#fff;border:2px solid " +
    "rgba(255,255,255,.35);border-radius:999px;padding:9px 14px;cursor:pointer;" +
    "font:700 14px/1.2 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-sub:hover{border-color:#f59e0b}" +
    ".er-qotd-sub:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-sub small{color:#fbbf24;font-weight:800}" +
    ".er-qotd-prog{height:10px;border-radius:999px;background:rgba(255,255,255,.18);" +
    "overflow:hidden;margin:4px 0 12px}" +
    ".er-qotd-prog i{display:block;height:100%;background:#f59e0b;border-radius:999px}" +
    ".er-qotd-drill-meta{font:700 13px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-drill-q{margin:6px 0 12px;font:700 17px/1.55 system-ui,sans-serif}" +
    ".er-qotd-drill-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}" +
    ".er-qotd-next{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:10px 20px;cursor:pointer;font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-next:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-score{font:800 20px/1.5 system-ui,sans-serif;margin:6px 0}" +
    ".er-qotd-week-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-week-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-week{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-week-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:8px}" +
    ".er-qotd-week-info{font:600 14px/1.6 system-ui,sans-serif;opacity:.92;margin:0 0 12px}" +
    ".er-qotd-pal{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}" +
    ".er-qotd-pal button{width:44px;height:44px;border-radius:12px;cursor:pointer;" +
    "background:rgba(255,255,255,.1);color:#fff;border:2px solid rgba(255,255,255,.35);" +
    "font:800 15px/1 system-ui,sans-serif}" +
    ".er-qotd-pal button.is-done{background:#f59e0b;color:#1c1207;border-color:#f59e0b}" +
    ".er-qotd-pal button.is-cur{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-pal button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-aopt.is-picked{background:#f59e0b;color:#1c1207;border-color:#fbbf24}" +
    ".er-qotd-week-warn{margin-top:10px;font:700 14px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-mist-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-mist-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-mist{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-mist-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:8px}" +
    ".er-qotd-mist-info{font:600 14px/1.6 system-ui,sans-serif;opacity:.92;margin:0 0 12px}" +
    ".er-qotd-mist-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}" +
    ".er-qotd-mist-chip{background:rgba(255,255,255,.1);color:#fff;border:2px solid " +
    "rgba(255,255,255,.35);border-radius:999px;padding:7px 12px;" +
    "font:700 14px/1.2 system-ui,sans-serif}" +
    ".er-qotd-mist-chip small{color:#fbbf24;font-weight:800}");

  /* Pichhle 14 din ka sangrah (13 Dec 2026): roz ke sawaal
     tareekh se bante hain, isliye pichhle dinon ke sawaal bina
     server ke wahi ke wahi dikhte hain. Abhyaas ka jawaab alag
     save hota hai — aaj ki streak par koi asar nahi. */
  var archiveOpen = false;

  /* Vishay Abhyaas / Subject Practice (13 Dec 2026): aaj-ke-sawaal
     ke 90-sawaal sangrah se vishay chun kar 5-sawaal ka chhota
     abhyaas — ek-ek sawaal, turant hal, aakhir mein score. Har
     chakr mein agle sawaal aate hain, isliye dohraav kam hota hai.
     Jawaab alag save hota hai — streak/archive par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var drillOpen = false;

  /* Saptahik Quiz / Weekly Quiz (13 Dec 2026): pichhle 7 din ke
     aaj-ke-sawaal ek saath, pariksha wale dhang se — jawab badla
     ja sakta hai, sahi-galat sirf jama (submit) karne ke baad
     dikhta hai, phir poori samiksha hal ke saath. Jawaab alag
     save hota hai — streak/archive/drill par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var weekOpen = false;
  var weekConfirm = false;
  function weekLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdWeek") || "null") || {}; }
    catch (e) { return {}; }
  }
  function weekSave(s) {
    try { localStorage.setItem("erQotdWeek", JSON.stringify(s)); } catch (e) {}
  }
  function weekItems(day) {
    var out = [];
    for (var k = 7; k >= 1; k--) {
      var d = shiftDay(day, -k);
      out.push([d, pick(d)]);
    }
    return out;
  }
  function renderWeek(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-week";
    var items = weekItems(day), total = items.length;
    var st = weekLoad();
    if (st.end !== day) st = { end: day, best: (st.best && st.best.end === day) ? st.best : null };
    var head = document.createElement("div");
    head.className = "er-qotd-week-head";
    head.textContent = lang === "en" ?
      "🏆 Weekly quiz — past 7 days" : "🏆 Weekly Quiz — पिछले 7 दिन";
    panel.appendChild(head);
    function footBtn(text, cls, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = text;
      b.addEventListener("click", fn);
      return b;
    }
    if (!Array.isArray(st.answers)) {
      var info = document.createElement("p");
      info.className = "er-qotd-week-info";
      info.textContent = (lang === "en" ?
        total + " questions (" + fmtDay(items[0][0], lang) + " – " +
          fmtDay(items[total - 1][0], lang) + "). Exam style: you can " +
          "change answers, and the result with explanations comes " +
          "after you submit." :
        total + " सवाल (" + fmtDay(items[0][0], lang) + " – " +
          fmtDay(items[total - 1][0], lang) + ")। परीक्षा वाला ढंग: " +
          "जवाब बदला जा सकता है, Result और हल जमा करने के बाद दिखेंगे।") +
        (st.best ? (lang === "en" ?
          " Best so far: " + st.best.score + "/" + total + "." :
          " अब तक का सबसे अच्छा: " + total + " में से " + st.best.score + "।") : "");
      panel.appendChild(info);
      var foot0 = document.createElement("div");
      foot0.className = "er-qotd-drill-foot";
      foot0.appendChild(footBtn(lang === "en" ? "▶ Start weekly quiz" :
        "▶ Weekly Quiz शुरू करें", "er-qotd-next", function () {
        weekConfirm = false;
        weekSave({ end: day, answers: [null, null, null, null, null, null, null],
          idx: 0, submitted: false, best: st.best || null });
        render(card);
      }));
      panel.appendChild(foot0);
      card.appendChild(panel);
      return;
    }
    var right = 0, wrong = 0, blank = 0;
    items.forEach(function (pair, k) {
      var a = st.answers[k];
      if (typeof a !== "number") blank++;
      else if (a === pair[1][6]) right++;
      else wrong++;
    });
    if (st.submitted) {
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)";
      panel.appendChild(score);
      var sum = document.createElement("p");
      sum.className = "er-qotd-week-info";
      sum.textContent = lang === "en" ?
        "Correct " + right + " · Wrong " + wrong + " · Left " + blank +
          (st.best ? " · Best " + st.best.score + "/" + total : "") :
        "सही " + right + " · गलत " + wrong + " · छोड़े " + blank +
          (st.best ? " · सबसे अच्छा " + total + " में से " + st.best.score : "");
      panel.appendChild(sum);
      items.forEach(function (pair, k) {
        var d = pair[0], q = pair[1], choice = st.answers[k];
        var box = document.createElement("div");
        box.className = "er-qotd-arch-item";
        box.setAttribute("data-day", d);
        var meta = document.createElement("div");
        meta.className = "er-qotd-arch-meta";
        meta.textContent = (k + 1) + ". " + fmtDay(d, lang) + " · " +
          (lang === "en" ? q[1] : q[0]);
        box.appendChild(meta);
        var qp = document.createElement("p");
        qp.className = "er-qotd-arch-q";
        qp.textContent = lang === "en" ? q[3] : q[2];
        box.appendChild(qp);
        var opts = document.createElement("div");
        opts.className = "er-qotd-arch-opts";
        (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-qotd-aopt"; b.disabled = true;
          b.textContent = "ABCD".charAt(i) + ". " + text;
          if (i === q[6]) b.classList.add("is-right");
          else if (i === choice) b.classList.add("is-wrong");
          opts.appendChild(b);
        });
        box.appendChild(opts);
        var note = document.createElement("div");
        note.className = "er-qotd-arch-note";
        note.textContent = (typeof choice !== "number" ?
          (lang === "en" ? "⏭ Left unanswered. " : "⏭ छोड़ा गया। ") :
          choice === q[6] ?
            (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
            (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
          (lang === "en" ? q[8] : q[7]);
        box.appendChild(note);
        panel.appendChild(box);
      });
      var footR = document.createElement("div");
      footR.className = "er-qotd-drill-foot";
      footR.appendChild(footBtn(lang === "en" ? "↺ Retake weekly quiz" :
        "↺ फिर से Weekly Quiz", "er-qotd-next", function () {
        weekConfirm = false;
        weekSave({ end: day, answers: [null, null, null, null, null, null, null],
          idx: 0, submitted: false, best: st.best || null });
        render(card);
      }));
      panel.appendChild(footR);
      card.appendChild(panel);
      return;
    }
    var idx = Math.min(Math.max(st.idx || 0, 0), total - 1);
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round(((total - blank) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    var pal = document.createElement("div");
    pal.className = "er-qotd-pal";
    items.forEach(function (pair, k) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = String(k + 1);
      b.setAttribute("aria-label", (lang === "en" ? "Question " : "सवाल ") + (k + 1));
      if (typeof st.answers[k] === "number") b.classList.add("is-done");
      if (k === idx) b.classList.add("is-cur");
      b.addEventListener("click", function () {
        var cur = weekLoad(); cur.idx = k; weekConfirm = false;
        weekSave(cur); render(card);
      });
      pal.appendChild(b);
    });
    panel.appendChild(pal);
    var pair = items[idx], q = pair[1], choice = st.answers[idx];
    var meta2 = document.createElement("div");
    meta2.className = "er-qotd-drill-meta";
    meta2.textContent = (lang === "en" ?
      "Question " + (idx + 1) + " of " + total : "सवाल " + (idx + 1) + " / " + total) +
      " · " + fmtDay(pair[0], lang) + " · " + (lang === "en" ? q[1] : q[0]) +
      (lang === "en" ? " · Answered " + (total - blank) + "/" + total :
        " · जवाब दिए " + (total - blank) + "/" + total);
    panel.appendChild(meta2);
    var qp2 = document.createElement("p");
    qp2.className = "er-qotd-drill-q";
    qp2.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp2);
    var opts2 = document.createElement("div");
    opts2.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      if (choice === i) b.classList.add("is-picked");
      b.setAttribute("aria-pressed", choice === i ? "true" : "false");
      b.textContent = "ABCD".charAt(i) + ". " + text;
      b.addEventListener("click", function () {
        var cur = weekLoad();
        if (!Array.isArray(cur.answers) || cur.submitted) return;
        cur.answers[idx] = i; weekConfirm = false;
        weekSave(cur); render(card);
      });
      opts2.appendChild(b);
    });
    panel.appendChild(opts2);
    if (weekConfirm && blank > 0) {
      var warn = document.createElement("div");
      warn.className = "er-qotd-week-warn";
      warn.setAttribute("aria-live", "polite");
      warn.textContent = lang === "en" ?
        blank + (blank === 1 ? " question is" : " questions are") +
          " still left — press Submit again to finish anyway." :
        blank + " सवाल बचे हैं — फिर भी पूरा करना हो तो जमा करें फिर दबाएँ।";
      panel.appendChild(warn);
    }
    var foot = document.createElement("div");
    foot.className = "er-qotd-drill-foot";
    if (idx > 0) foot.appendChild(footBtn(lang === "en" ? "← Previous" :
      "← पिछला सवाल", "er-qotd-arch-btn", function () {
      var cur = weekLoad(); cur.idx = idx - 1; weekConfirm = false;
      weekSave(cur); render(card);
    }));
    if (idx < total - 1) foot.appendChild(footBtn(lang === "en" ?
      "Next question →" : "अगला सवाल →", "er-qotd-next", function () {
      var cur = weekLoad(); cur.idx = idx + 1; weekConfirm = false;
      weekSave(cur); render(card);
    }));
    foot.appendChild(footBtn(lang === "en" ? "✓ Submit" : "✓ जमा करें",
      "er-qotd-next", function () {
      var cur = weekLoad();
      var left = cur.answers.filter(function (a) {
        return typeof a !== "number";
      }).length;
      if (left > 0 && !weekConfirm) {
        weekConfirm = true; render(card); return;
      }
      weekConfirm = false;
      cur.submitted = true;
      var sc = 0;
      items.forEach(function (p2, k) {
        if (cur.answers[k] === p2[1][6]) sc++;
      });
      if (!cur.best || sc > cur.best.score)
        cur.best = { end: day, score: sc };
      weekSave(cur); render(card);
      if (window.erAnnounce) window.erAnnounce(lang === "en" ?
        "Weekly quiz submitted. Score " + sc + " of " + total :
        "Weekly Quiz जमा हो गया। स्कोर " + total + " में से " + sc);
    }));
    panel.appendChild(foot);
    card.appendChild(panel);
  }

  /* Galat Sawaal Phir Se / Mistake Practice (13 Dec 2026): aaj ke
     sawaal, pichhle 14 din, vishay abhyaas aur saptahik quiz —
     jahan-jahan jawab galat hua, woh sawaal ek jagah ikattha
     hokar phir se abhyaas hote hain (dohraav hata kar). Sahi
     karne par "seekh liye" ginati badhti hai. Jawaab alag save
     hota hai — streak/archive/drill/week par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var mistakeOpen = false;
  function mistLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdMistakes") || "null") || {}; }
    catch (e) { return {}; }
  }
  function mistSave(s) {
    try { localStorage.setItem("erQotdMistakes", JSON.stringify(s)); } catch (e) {}
  }
  function mistSrcLabel(code, lang) {
    var m = {
      today: ["आज का सवाल", "Question of the Day"],
      past: ["पिछले सवाल", "Past questions"],
      drill: ["विषय अभ्यास", "Subject practice"],
      week: ["Weekly Quiz", "Weekly quiz"]
    };
    var v = m[code] || m.today;
    return lang === "en" ? v[1] : v[0];
  }
  function mistakePool(day) {
    var seen = {}, out = [];
    function add(qi, src) {
      if (typeof qi !== "number" || qi < 0 || qi >= POOL.length) return;
      if (seen[qi]) return;
      seen[qi] = 1; out.push([qi, src]);
    }
    var st = load();
    if (st.d === day && typeof st.choice === "number") {
      var tq = pick(day);
      if (st.choice !== tq[6]) add(POOL.indexOf(tq), "today");
    }
    var hist = histLoad();
    for (var k = 1; k <= 14; k++) {
      var d = shiftDay(day, -k), q = pick(d);
      if (typeof hist[d] === "number" && hist[d] !== q[6])
        add(POOL.indexOf(q), "past");
    }
    var dr = drillLoad();
    if (Array.isArray(dr.set) && Array.isArray(dr.answers)) {
      dr.set.forEach(function (qi, i) {
        if (typeof dr.answers[i] === "number" &&
            POOL[qi] && dr.answers[i] !== POOL[qi][6]) add(qi, "drill");
      });
    }
    var wk = weekLoad();
    if (wk.end === day && wk.submitted && Array.isArray(wk.answers)) {
      weekItems(day).forEach(function (pair, i) {
        if (typeof wk.answers[i] === "number" &&
            wk.answers[i] !== pair[1][6])
          add(POOL.indexOf(pair[1]), "week");
      });
    }
    return out;
  }
  function renderMistakes(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-mist";
    var st = mistLoad();
    var head = document.createElement("div");
    head.className = "er-qotd-mist-head";
    head.textContent = lang === "en" ?
      "🔁 Practise your mistakes" : "🔁 Mistake Practice";
    panel.appendChild(head);
    function footBtn(text, cls, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = text;
      b.addEventListener("click", fn);
      return b;
    }
    if (!Array.isArray(st.set) || !st.set.length) {
      var pool = mistakePool(day);
      var info = document.createElement("p");
      info.className = "er-qotd-mist-info";
      if (!pool.length) {
        info.textContent = (lang === "en" ?
          "No wrong questions yet. Questions you get wrong in the " +
          "daily question, past questions, subject practice or the " +
          "weekly quiz will collect here for another try." :
          "अभी कोई गलत सवाल नहीं है। आज के सवाल, पिछले सवाल, विषय " +
          "अभ्यास या Weekly Quiz में जो सवाल गलत होगा, वह यहाँ " +
          "इकट्ठा होकर फिर से अभ्यास के लिए आएगा।") +
          (st.mastered ? (lang === "en" ?
            " Mastered so far: " + st.mastered + "." :
            " अब तक सीख लिए: " + st.mastered + " सवाल।") : "");
        panel.appendChild(info);
        card.appendChild(panel);
        return;
      }
      info.textContent = (lang === "en" ?
        pool.length + (pool.length === 1 ? " wrong question" :
          " wrong questions") + " collected. Practise them again " +
          "one by one — the explanation comes right after each answer." :
        pool.length + " गलत सवाल इकट्ठा हुए हैं। एक-एक करके फिर से " +
        "अभ्यास करें — हर जवाब के तुरंत बाद हल दिखेगा।") +
        (st.mastered ? (lang === "en" ?
          " Mastered so far: " + st.mastered + "." :
          " अब तक सीख लिए: " + st.mastered + " सवाल।") : "");
      panel.appendChild(info);
      var bySub = {}, order = [];
      pool.forEach(function (pair) {
        var q = POOL[pair[0]], key = q[1];
        if (!bySub[key]) { bySub[key] = { hi: q[0], en: q[1], n: 0 }; order.push(bySub[key]); }
        bySub[key].n++;
      });
      var chips = document.createElement("div");
      chips.className = "er-qotd-mist-chips";
      order.forEach(function (s) {
        var c = document.createElement("span");
        c.className = "er-qotd-mist-chip";
        c.textContent = (lang === "en" ? s.en : s.hi) + " ";
        var sm = document.createElement("small");
        sm.textContent = "(" + s.n + ")";
        c.appendChild(sm);
        chips.appendChild(c);
      });
      panel.appendChild(chips);
      var foot0 = document.createElement("div");
      foot0.className = "er-qotd-drill-foot";
      foot0.appendChild(footBtn(lang === "en" ?
        "▶ Start mistake practice" : "▶ गलत सवाल अभ्यास शुरू करें",
        "er-qotd-next", function () {
          var cur = mistLoad();
          mistSave({ set: mistakePool(day), idx: 0, answers: [],
            mastered: cur.mastered || 0 });
          render(card);
        }));
      panel.appendChild(foot0);
      card.appendChild(panel);
      return;
    }
    var total = st.set.length;
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round((Math.min(st.idx || 0, total) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    if ((st.idx || 0) >= total) {
      var right = 0, stillWrong = [];
      st.set.forEach(function (pair, k) {
        if (st.answers[k] === POOL[pair[0]][6]) right++;
        else stillWrong.push(pair);
      });
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)";
      panel.appendChild(score);
      var sum = document.createElement("p");
      sum.className = "er-qotd-mist-info";
      sum.textContent = stillWrong.length ? (lang === "en" ?
        stillWrong.length + " still to learn. Mastered so far: " +
          (st.mastered || 0) + "." :
        stillWrong.length + " सवाल अभी सीखने बाकी हैं। अब तक सीख लिए: " +
          (st.mastered || 0) + " सवाल।") : (lang === "en" ?
        "All correct this time. Mastered so far: " +
          (st.mastered || 0) + "." :
        "इस बार सब सही हुए। अब तक सीख लिए: " +
          (st.mastered || 0) + " सवाल।");
      panel.appendChild(sum);
      var footD = document.createElement("div");
      footD.className = "er-qotd-drill-foot";
      if (stillWrong.length) {
        footD.appendChild(footBtn(lang === "en" ?
          "↺ Retry the still-wrong ones" : "↺ फिर गलत हुए सवाल दोहराएँ",
          "er-qotd-next", function () {
            var cur = mistLoad(), wrong = [];
            cur.set.forEach(function (pair, k) {
              if (cur.answers[k] !== POOL[pair[0]][6]) wrong.push(pair);
            });
            mistSave({ set: wrong, idx: 0, answers: [],
              mastered: cur.mastered || 0 });
            render(card);
          }));
      }
      footD.appendChild(footBtn(lang === "en" ?
        "Check for new mistakes" : "नए गलत सवाल देखें",
        "er-qotd-arch-btn", function () {
          var cur = mistLoad();
          mistSave({ mastered: cur.mastered || 0 });
          render(card);
        }));
      panel.appendChild(footD);
      card.appendChild(panel);
      return;
    }
    var pair = st.set[st.idx], q = POOL[pair[0]];
    var choice = st.answers[st.idx];
    var meta = document.createElement("div");
    meta.className = "er-qotd-drill-meta";
    meta.textContent = (lang === "en" ?
      "Question " + (st.idx + 1) + " of " + total :
      "सवाल " + (st.idx + 1) + " / " + total) +
      " · " + (lang === "en" ? q[1] : q[0]) +
      " · " + mistSrcLabel(pair[1], lang);
    panel.appendChild(meta);
    var qp = document.createElement("p");
    qp.className = "er-qotd-drill-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp);
    var opts = document.createElement("div");
    opts.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (typeof choice === "number") {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = mistLoad();
        if (!Array.isArray(cur.set) ||
            typeof cur.answers[cur.idx] === "number") return;
        cur.answers[cur.idx] = i;
        mistSave(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (lang === "en" ? "Correct answer" : "सही जवाब") :
          (lang === "en" ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
    var foot2 = document.createElement("div");
    foot2.className = "er-qotd-drill-foot";
    if (typeof choice === "number") {
      var note = document.createElement("div");
      note.className = "er-qotd-arch-note";
      note.textContent = (choice === q[6] ?
        (lang === "en" ? "✅ Correct now! " : "✅ अब सही हुआ! ") :
        (lang === "en" ? "❌ Not yet. " : "❌ अभी भी गलत। ")) +
        (lang === "en" ? q[8] : q[7]);
      panel.appendChild(note);
      foot2.appendChild(footBtn(st.idx + 1 >= total ?
        (lang === "en" ? "See score →" : "स्कोर देखें →") :
        (lang === "en" ? "Next question →" : "अगला सवाल →"),
        "er-qotd-next", function () {
          var cur = mistLoad();
          cur.idx = (cur.idx || 0) + 1;
          if (cur.idx >= cur.set.length && !cur.counted) {
            var r = 0;
            cur.set.forEach(function (p2, k) {
              if (cur.answers[k] === POOL[p2[0]][6]) r++;
            });
            cur.mastered = (cur.mastered || 0) + r;
            cur.counted = true;
          }
          mistSave(cur); render(card);
        }));
    }
    foot2.appendChild(footBtn(lang === "en" ?
      "Leave this list" : "यह सूची छोड़ें", "er-qotd-arch-btn",
      function () {
        var cur = mistLoad();
        mistSave({ mastered: cur.mastered || 0 });
        render(card);
      }));
    panel.appendChild(foot2);
    card.appendChild(panel);
  }
  function drillLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdDrill") || "null") || {}; }
    catch (e) { return {}; }
  }
  function drillSave(s) {
    try { localStorage.setItem("erQotdDrill", JSON.stringify(s)); } catch (e) {}
  }
  function subjectList() {
    var seen = {}, out = [];
    POOL.forEach(function (q, i) {
      if (!seen[q[1]]) { seen[q[1]] = { hi: q[0], en: q[1], idx: [] }; out.push(seen[q[1]]); }
      seen[q[1]].idx.push(i);
    });
    return out;
  }
  function drillSet(sub, round) {
    var n = Math.min(5, sub.idx.length), out = [];
    for (var k = 0; k < n; k++) out.push(sub.idx[(round * n + k) % sub.idx.length]);
    return out;
  }
  function renderDrill(card, lang) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-drill";
    var st = drillLoad();
    var subs = subjectList();
    var sub = null;
    subs.forEach(function (s) { if (s.en === st.subject) sub = s; });
    var head = document.createElement("div");
    head.className = "er-qotd-drill-head";
    if (!sub || !Array.isArray(st.set) || !st.set.length) {
      head.textContent = lang === "en" ?
        "🎯 Subject practice — pick a subject" :
        "🎯 Subject Practice — विषय चुनें";
      panel.appendChild(head);
      var wrap = document.createElement("div");
      wrap.className = "er-qotd-subs";
      subs.forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "er-qotd-sub";
        b.setAttribute("data-subject", s.en);
        b.textContent = (lang === "en" ? s.en : s.hi) + " ";
        var sm = document.createElement("small");
        sm.textContent = "(" + s.idx.length + ")";
        b.appendChild(sm);
        b.addEventListener("click", function () {
          var cur = drillLoad();
          var rounds = cur.rounds || {};
          var round = rounds[s.en] || 0;
          drillSave({ subject: s.en, set: drillSet(s, round),
            idx: 0, answers: [], rounds: rounds });
          render(card);
        });
        wrap.appendChild(b);
      });
      panel.appendChild(wrap);
      card.appendChild(panel);
      return;
    }
    var total = st.set.length;
    var done = st.idx >= total;
    head.textContent = "🎯 " + (lang === "en" ? sub.en : sub.hi) +
      (lang === "en" ? " practice" : " अभ्यास");
    panel.appendChild(head);
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round((Math.min(st.idx, total) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    if (done) {
      var right = 0;
      st.set.forEach(function (qi, k) { if (st.answers[k] === POOL[qi][6]) right++; });
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = (lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)");
      panel.appendChild(score);
      var foot = document.createElement("div");
      foot.className = "er-qotd-drill-foot";
      var again = document.createElement("button");
      again.type = "button"; again.className = "er-qotd-next";
      again.textContent = lang === "en" ? "↺ Next 5 questions" : "↺ अगले 5 सवाल";
      again.addEventListener("click", function () {
        var cur = drillLoad(), rounds = cur.rounds || {};
        rounds[sub.en] = (rounds[sub.en] || 0) + 1;
        drillSave({ subject: sub.en,
          set: drillSet(sub, rounds[sub.en]), idx: 0, answers: [],
          rounds: rounds });
        render(card);
      });
      var change = document.createElement("button");
      change.type = "button"; change.className = "er-qotd-arch-btn";
      change.textContent = lang === "en" ? "Change subject" : "विषय बदलें";
      change.addEventListener("click", function () {
        var cur = drillLoad();
        drillSave({ rounds: cur.rounds || {} });
        render(card);
      });
      foot.appendChild(again); foot.appendChild(change);
      panel.appendChild(foot);
      card.appendChild(panel);
      return;
    }
    var q = POOL[st.set[st.idx]];
    var choice = st.answers[st.idx];
    var meta = document.createElement("div");
    meta.className = "er-qotd-drill-meta";
    meta.textContent = (lang === "en" ?
      "Question " + (st.idx + 1) + " of " + total :
      "सवाल " + (st.idx + 1) + " / " + total);
    panel.appendChild(meta);
    var qp = document.createElement("p");
    qp.className = "er-qotd-drill-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp);
    var opts = document.createElement("div");
    opts.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (typeof choice === "number") {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = drillLoad();
        if (!Array.isArray(cur.set) || typeof cur.answers[cur.idx] === "number") return;
        cur.answers[cur.idx] = i;
        drillSave(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (lang === "en" ? "Correct answer" : "सही जवाब") :
          (lang === "en" ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
    if (typeof choice === "number") {
      var note = document.createElement("div");
      note.className = "er-qotd-arch-note";
      note.textContent = (choice === q[6] ?
        (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
        (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
        (lang === "en" ? q[8] : q[7]);
      panel.appendChild(note);
      var foot2 = document.createElement("div");
      foot2.className = "er-qotd-drill-foot";
      var next = document.createElement("button");
      next.type = "button"; next.className = "er-qotd-next";
      next.textContent = st.idx + 1 >= total ?
        (lang === "en" ? "See score →" : "स्कोर देखें →") :
        (lang === "en" ? "Next question →" : "अगला सवाल →");
      next.addEventListener("click", function () {
        var cur = drillLoad();
        cur.idx = (cur.idx || 0) + 1;
        drillSave(cur); render(card);
      });
      foot2.appendChild(next);
      panel.appendChild(foot2);
    }
    card.appendChild(panel);
  }
  function histLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdHist") || "null") || {}; }
    catch (e) { return {}; }
  }
  function histSave(h) {
    try { localStorage.setItem("erQotdHist", JSON.stringify(h)); } catch (e) {}
  }
  function fmtDay(s, lang) {
    var p = s.split("-");
    var hi = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई",
      "अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
    var enm = ["January","February","March","April","May","June","July",
      "August","September","October","November","December"];
    return (+p[2]) + " " + (lang === "en" ? enm[+p[1] - 1] : hi[+p[1] - 1]);
  }
  function renderArchive(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-arch";
    var hist = histLoad(), done = 0, right = 0, items = [];
    for (var k = 1; k <= 14; k++) {
      var d = shiftDay(day, -k), q = pick(d);
      items.push([d, q]);
      if (typeof hist[d] === "number") {
        done++; if (hist[d] === q[6]) right++;
      }
    }
    var head = document.createElement("div");
    head.className = "er-qotd-arch-head";
    var ht = document.createElement("span");
    ht.textContent = (lang === "en" ?
      "Past 14 days — practise again" :
      "पिछले 14 दिन — फिर से अभ्यास करें") +
      (done ? (lang === "en" ? " · " + right + "/" + done + " correct" :
        " · " + done + " में से " + right + " सही") : "");
    head.appendChild(ht);
    if (done) {
      var reset = document.createElement("button");
      reset.type = "button"; reset.className = "er-qotd-arch-reset";
      reset.textContent = lang === "en" ? "↺ Practise again" : "↺ फिर से अभ्यास";
      reset.addEventListener("click", function () {
        histSave({}); render(card);
        if (window.erAnnounce) window.erAnnounce(lang === "en" ?
          "Past questions reset" : "पिछले सवाल फिर से शुरू");
      });
      head.appendChild(reset);
    }
    panel.appendChild(head);
    items.forEach(function (pair) {
      var d = pair[0], q = pair[1], choice = hist[d];
      var box = document.createElement("div");
      box.className = "er-qotd-arch-item";
      box.setAttribute("data-day", d);
      var meta = document.createElement("div");
      meta.className = "er-qotd-arch-meta";
      meta.textContent = fmtDay(d, lang) + " · " +
        (lang === "en" ? q[1] : q[0]);
      box.appendChild(meta);
      var qp = document.createElement("p");
      qp.className = "er-qotd-arch-q";
      qp.textContent = lang === "en" ? q[3] : q[2];
      box.appendChild(qp);
      var opts = document.createElement("div");
      opts.className = "er-qotd-arch-opts";
      (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "er-qotd-aopt";
        b.textContent = "ABCD".charAt(i) + ". " + text;
        if (typeof choice === "number") {
          b.disabled = true;
          if (i === q[6]) b.classList.add("is-right");
          else if (i === choice) b.classList.add("is-wrong");
        }
        b.addEventListener("click", function () {
          var h = histLoad();
          if (typeof h[d] === "number") return;
          h[d] = i; histSave(h); render(card);
          if (window.erAnnounce) window.erAnnounce(i === q[6] ?
            (lang === "en" ? "Correct answer" : "सही जवाब") :
            (lang === "en" ? "Wrong answer" : "गलत जवाब"));
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
      if (typeof choice === "number") {
        var note = document.createElement("div");
        note.className = "er-qotd-arch-note";
        note.textContent = (choice === q[6] ?
          (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
          (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
          (lang === "en" ? q[8] : q[7]);
        box.appendChild(note);
      }
      panel.appendChild(box);
    });
    card.appendChild(panel);
  }
  function render(card) {
    var lang = en() ? "en" : "hi", day = todayStr(), q = pick(day), st = load();
    var answered = st.d === day && typeof st.choice === "number";
    card.setAttribute("data-lang", lang);
    card.setAttribute("data-day", day);
    card.innerHTML = "";
    var top = document.createElement("div"); top.className = "er-qotd-top";
    var title = document.createElement("span"); title.className = "er-qotd-title";
    title.textContent = lang === "en" ? "🌟 Question of the Day" : "🌟 आज का सवाल";
    var chip = document.createElement("span"); chip.className = "er-qotd-chip";
    chip.textContent = lang === "en" ? q[1] : q[0];
    top.appendChild(title); top.appendChild(chip);
    if (st.streak > 0) {
      var sk = document.createElement("span"); sk.className = "er-qotd-streak";
      sk.textContent = "🔥 " + st.streak + (lang === "en" ?
        (st.streak === 1 ? " day streak" : " days streak") :
        " दिन लगातार");
      top.appendChild(sk);
    }
    card.appendChild(top);
    var qp = document.createElement("p"); qp.className = "er-qotd-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    card.appendChild(qp);
    var opts = document.createElement("div"); opts.className = "er-qotd-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-opt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (answered) {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === st.choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = load();
        if (cur.d === day && typeof cur.choice === "number") return;
        cur.streak = (cur.lastDay === shiftDay(day, -1)) ?
          (cur.streak || 0) + 1 : 1;
        cur.lastDay = day; cur.d = day; cur.choice = i;
        cur.total = (cur.total || 0) + 1;
        if (i === q[6]) cur.correct = (cur.correct || 0) + 1;
        save(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (en() ? "Correct answer" : "सही जवाब") :
          (en() ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    var foot = document.createElement("div"); foot.className = "er-qotd-foot";
    if (answered) {
      var note = document.createElement("div"); note.className = "er-qotd-note";
      note.setAttribute("aria-live", "polite");
      note.textContent = (st.choice === q[6] ?
        (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
        (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
        (lang === "en" ? q[8] : q[7]);
      card.appendChild(note);
      var stat = document.createElement("span");
      stat.textContent = (lang === "en" ? "So far: " : "अब तक: ") +
        (st.correct || 0) + "/" + (st.total || 0) +
        (lang === "en" ? " correct · New question tomorrow" :
          " सही · कल नया सवाल आएगा");
      foot.appendChild(stat);
    } else {
      var hint = document.createElement("span");
      hint.textContent = lang === "en" ?
        "Tap an option — a new question every day" :
        "एक विकल्प चुनें — रोज़ नया सवाल";
      foot.appendChild(hint);
    }
    var share = document.createElement("button");
    share.type = "button"; share.className = "er-qotd-share";
    share.textContent = lang === "en" ? "📤 Share" : "📤 Share";
    share.addEventListener("click", function () {
      var text = (en() ? "🌟 Question of the Day: " : "🌟 आज का सवाल: ") +
        (en() ? q[3] : q[2]) + " https://examrankers.github.io/";
      if (navigator.share) {
        navigator.share({ title: "ExamRankers", text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (window.erAnnounce) window.erAnnounce(en() ?
            "Question copied" : "सवाल कॉपी हो गया");
        }).catch(function () {});
      }
    });
    var archBtn = document.createElement("button");
    archBtn.type = "button"; archBtn.className = "er-qotd-arch-btn";
    archBtn.setAttribute("aria-expanded", archiveOpen ? "true" : "false");
    archBtn.textContent = archiveOpen ?
      (lang === "en" ? "🗂 Hide past questions" : "🗂 Hide Past Questions") :
      (lang === "en" ? "🗂 Past questions" : "🗂 Past Questions");
    archBtn.addEventListener("click", function () {
      archiveOpen = !archiveOpen;
      if (archiveOpen) { drillOpen = false; weekOpen = false; mistakeOpen = false; }
      render(card);
    });
    var drillBtn = document.createElement("button");
    drillBtn.type = "button"; drillBtn.className = "er-qotd-drill-btn";
    drillBtn.setAttribute("aria-expanded", drillOpen ? "true" : "false");
    drillBtn.textContent = drillOpen ?
      (lang === "en" ? "🎯 Hide subject practice" : "🎯 Hide Subject Practice") :
      (lang === "en" ? "🎯 Subject practice" : "🎯 Subject Practice");
    drillBtn.addEventListener("click", function () {
      drillOpen = !drillOpen;
      if (drillOpen) { archiveOpen = false; weekOpen = false; mistakeOpen = false; }
      render(card);
    });
    var weekBtn = document.createElement("button");
    weekBtn.type = "button"; weekBtn.className = "er-qotd-week-btn";
    weekBtn.setAttribute("aria-expanded", weekOpen ? "true" : "false");
    weekBtn.textContent = weekOpen ?
      (lang === "en" ? "🏆 Hide weekly quiz" : "🏆 Hide Weekly Quiz") :
      (lang === "en" ? "🏆 Weekly quiz" : "🏆 Weekly Quiz");
    weekBtn.addEventListener("click", function () {
      weekOpen = !weekOpen;
      if (weekOpen) { archiveOpen = false; drillOpen = false; mistakeOpen = false; }
      render(card);
    });
    var mistBtn = document.createElement("button");
    mistBtn.type = "button"; mistBtn.className = "er-qotd-mist-btn";
    mistBtn.setAttribute("aria-expanded", mistakeOpen ? "true" : "false");
    mistBtn.textContent = mistakeOpen ?
      (lang === "en" ? "🔁 Hide mistake practice" : "🔁 Hide Mistake Practice") :
      (lang === "en" ? "🔁 Mistake practice" : "🔁 Mistake Practice");
    mistBtn.addEventListener("click", function () {
      mistakeOpen = !mistakeOpen;
      if (mistakeOpen) { archiveOpen = false; drillOpen = false; weekOpen = false; }
      render(card);
    });
    foot.appendChild(mistBtn);
    foot.appendChild(weekBtn);
    foot.appendChild(drillBtn);
    foot.appendChild(archBtn);
    foot.appendChild(share);
    card.appendChild(foot);
    if (mistakeOpen) renderMistakes(card, lang, day);
    if (weekOpen) renderWeek(card, lang, day);
    if (drillOpen) renderDrill(card, lang);
    if (archiveOpen) renderArchive(card, lang, day);
  }
  function ensure() {
    var home = document.querySelector(".tb-home");
    if (!home) return;
    /* sirf asal homepage (13 Dec 2026): exam series /
       side-only / search mode mein hero chhupa hota hai,
       wahan ye card kahin nahi dikhna chahiye. */
    var hero = home.querySelector(".er-hero");
    if (!hero || hero.style.display === "none") {
      var oldCard = home.querySelector(".er-qotd");
      if (oldCard) oldCard.remove();
      return;
    }
    var card = home.querySelector(".er-qotd");
    if (card) {
      /* sabse neeche rakho: peeche sirf countdown card ho sakta hai */
      var nx = card.nextElementSibling;
      if (nx && !nx.classList.contains("er-cd") &&
          !nx.classList.contains("site-foot")) {
        var ft = home.querySelector(".site-foot");
        if (ft) home.insertBefore(card, ft); else home.appendChild(card);
      }
      if (card.getAttribute("data-lang") !== (en() ? "en" : "hi") ||
          card.getAttribute("data-day") !== todayStr()) render(card);
      return;
    }
    if (!home.querySelector(".er-hero")) return;
    card = document.createElement("section");
    card.className = "er-qotd";
    card.setAttribute("data-home-extra", "");
    card.setAttribute("aria-label", en() ?
      "Question of the Day" : "आज का सवाल");
    var ft0 = home.querySelector(".site-foot");
    if (ft0) home.insertBefore(card, ft0); else home.appendChild(card);
    render(card);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { ensure(); })
      .observe(app, { childList: true, subtree: true });
  }
  ensure();
  }
  if (window.__erQotdPool) __erQotdInit(window.__erQotdPool);
  else {
    var __erQotdScript = document.createElement("script");
    __erQotdScript.src = "assets/qotd-pool.js";
    __erQotdScript.onload = function () {
      if (window.__erQotdPool) __erQotdInit(window.__erQotdPool);
    };
    document.head.appendChild(__erQotdScript);
  }
})();

/* Pariksha Ulti Ginti / Exam Countdown (13 Dec 2026): homepage par
   aaj-ke-sawaal card ke neeche. Chhatra apni pariksha ka naam aur
   tareekh khud daalta hai (koi nakli tareekh nahi), card roz bache
   din, hafte aur roz-ke-lakshya se kul abhyaas ka hisaab dikhata
   hai. Sab kuch usi ke browser mein save rehta hai. Hindi mode
   Devanagari, English mode poora English. Personal jaankari nahi. */
(function () {
  if (window.__erCountdown) return;
  window.__erCountdown = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var PRESETS = ["SSC CGL", "SSC CHSL", "SSC GD", "SSC MTS", "RRB NTPC",
    "RRB ALP", "RRB Group D", "IBPS PO", "IBPS Clerk", "NDA", "CDS",
    "AFCAT", "UP Police", "BPSC"];
  function en() { return window.erUiLangPref === "en"; }
  function todayStr() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata",
        year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) +
        "-" + ("0" + d.getDate()).slice(-2);
    }
  }
  function dayNum(s) {
    var p = s.split("-");
    return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }
  function load() {
    try { return JSON.parse(localStorage.getItem("erExamCountdown") || "null"); }
    catch (e) { return null; }
  }
  function save(st) {
    try {
      if (st) localStorage.setItem("erExamCountdown", JSON.stringify(st));
      else localStorage.removeItem("erExamCountdown");
    } catch (e) {}
  }
  function fmtDate(s, lang) {
    var p = s.split("-");
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    try {
      return new Intl.DateTimeFormat(lang === "en" ? "en-IN" : "hi-IN",
        { timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
          weekday: "long" }).format(d);
    } catch (e) { return s; }
  }
  function num(n, lang) {
    try { return n.toLocaleString(lang === "en" ? "en-IN" : "hi-IN"); }
    catch (e) { return String(n); }
  }
  __erExtrasStyle("er-countdown-css",
    ".er-cd{margin:16px 0;padding:18px;border-radius:18px;color:#fff;" +
    "background:linear-gradient(135deg,#431407,#7c2d12 45%,#0c1a36);" +
    "box-shadow:0 10px 28px rgba(12,26,54,.28)}" +
    ".er-cd-title{font:800 18px/1.3 system-ui,sans-serif}" +
    ".er-cd-sub{margin:6px 0 0;font:600 14px/1.55 system-ui,sans-serif;" +
    "color:rgba(255,255,255,.88)}" +
    ".er-cd-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 12px}" +
    ".er-cd-chip{background:rgba(255,255,255,.12);color:#fff;" +
    "border:1.5px solid rgba(255,255,255,.4);border-radius:999px;" +
    "padding:8px 14px;cursor:pointer;font:700 14px/1 system-ui,sans-serif;" +
    "min-height:40px}" +
    ".er-cd-chip.on{background:#f59e0b;color:#1c1207;border-color:#f59e0b}" +
    ".er-cd-chip:focus-visible,.er-cd-btn:focus-visible," +
    ".er-cd input:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-cd-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}" +
    ".er-cd input{flex:1 1 160px;min-height:48px;border-radius:12px;" +
    "border:1.5px solid rgba(255,255,255,.4);padding:10px 14px;" +
    "background:rgba(255,255,255,.95);color:#141a24;" +
    "font:600 16px/1.4 system-ui,sans-serif}" +
    ".er-cd label{display:block;font:700 13px/1.4 system-ui,sans-serif;" +
    "margin-bottom:6px;color:rgba(255,255,255,.9)}" +
    ".er-cd-field{flex:1 1 160px}.er-cd-field input{width:100%;box-sizing:border-box}" +
    ".er-cd-btn{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:12px 22px;cursor:pointer;font:800 15px/1 system-ui,sans-serif;" +
    "min-height:48px}" +
    ".er-cd-btn.ghost{background:rgba(255,255,255,.14);color:#fff;" +
    "border:1.5px solid rgba(255,255,255,.45)}" +
    ".er-cd-err{margin-top:10px;font:700 14px/1.5 system-ui,sans-serif;" +
    "color:#fecaca}" +
    ".er-cd-big{display:flex;flex-wrap:wrap;gap:16px;align-items:center;" +
    "margin-top:10px}" +
    ".er-cd-days{font:900 64px/1 system-ui,sans-serif;color:#fbbf24}" +
    ".er-cd-days small{display:block;font:800 15px/1.3 system-ui,sans-serif;" +
    "color:#fff;margin-top:4px}" +
    ".er-cd-tiles{display:grid;grid-template-columns:repeat(auto-fit," +
    "minmax(130px,1fr));gap:10px;margin-top:14px}" +
    ".er-cd-tile{background:rgba(255,255,255,.12);border-radius:14px;" +
    "padding:12px 14px;font:600 14px/1.5 system-ui,sans-serif}" +
    ".er-cd-tile b{display:block;font:800 20px/1.3 system-ui,sans-serif;" +
    "color:#fbbf24}" +
    ".er-cd-bar{height:12px;border-radius:999px;margin-top:14px;" +
    "background:rgba(255,255,255,.18);overflow:hidden}" +
    ".er-cd-bar i{display:block;height:100%;border-radius:999px;" +
    "background:linear-gradient(90deg,#f59e0b,#f97316)}" +
    ".er-cd-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}");
  var editing = false;
  function sig() {
    var st = load();
    return (en() ? "en" : "hi") + "|" + todayStr() + "|" +
      (editing ? "edit" : "view") + "|" + JSON.stringify(st || null);
  }
  function render(card) {
    var lang = en() ? "en" : "hi", st = load(), today = todayStr();
    card.setAttribute("data-sig", sig());
    card.innerHTML = "";
    var title = document.createElement("div");
    title.className = "er-cd-title";
    title.textContent = lang === "en" ? "⏳ Exam Countdown" :
      "⏳ Exam Countdown";
    card.appendChild(title);
    if (!st || editing) { renderForm(card, lang, st, today); return; }
    var left = dayNum(st.date) - dayNum(today);
    var sub = document.createElement("p"); sub.className = "er-cd-sub";
    sub.textContent = st.name + " · " + fmtDate(st.date, lang);
    card.appendChild(sub);
    var big = document.createElement("div"); big.className = "er-cd-big";
    var days = document.createElement("div"); days.className = "er-cd-days";
    if (left > 0) {
      days.textContent = num(left, lang);
      var sm = document.createElement("small");
      sm.textContent = lang === "en" ?
        (left === 1 ? "day to go" : "days to go") :
        (left === 1 ? "दिन बाकी" : "दिन बाकी");
      days.appendChild(sm);
    } else if (left === 0) {
      days.textContent = lang === "en" ? "Today!" : "आज ही है!";
      var sm2 = document.createElement("small");
      sm2.textContent = lang === "en" ? "All the best 🎯" :
        "शुभकामनाएँ 🎯";
      days.appendChild(sm2);
    } else {
      days.textContent = lang === "en" ? "Done" : "हो गई";
      var sm3 = document.createElement("small");
      sm3.textContent = lang === "en" ?
        "Set your next exam date" : "अगली परीक्षा की तारीख़ डालें";
      days.appendChild(sm3);
    }
    big.appendChild(days);
    card.appendChild(big);
    if (left > 0) {
      var daily = st.daily || 50;
      var tiles = document.createElement("div"); tiles.className = "er-cd-tiles";
      var weeks = Math.floor(left / 7), rem = left % 7;
      var t1 = document.createElement("div"); t1.className = "er-cd-tile";
      var b1 = document.createElement("b");
      b1.textContent = lang === "en" ?
        weeks + (weeks === 1 ? " week" : " weeks") +
          (rem ? " " + rem + (rem === 1 ? " day" : " days") : "") :
        weeks + " सप्ताह" + (rem ? " " + rem + " दिन" : "");
      t1.appendChild(b1);
      t1.appendChild(document.createTextNode(lang === "en" ?
        "time left" : "समय बाकी"));
      tiles.appendChild(t1);
      var t2 = document.createElement("div"); t2.className = "er-cd-tile";
      var b2 = document.createElement("b");
      b2.textContent = num(daily, lang);
      t2.appendChild(b2);
      t2.appendChild(document.createTextNode(lang === "en" ?
        "questions a day (your target)" : "सवाल रोज़ (आपका लक्ष्य)"));
      tiles.appendChild(t2);
      var t3 = document.createElement("div"); t3.className = "er-cd-tile";
      var b3 = document.createElement("b");
      b3.textContent = num(daily * left, lang);
      t3.appendChild(b3);
      t3.appendChild(document.createTextNode(lang === "en" ?
        "questions you can still practise" :
        "सवाल अभी अभ्यास हो सकते हैं"));
      tiles.appendChild(t3);
      card.appendChild(tiles);
      if (st.setOn && dayNum(st.date) > dayNum(st.setOn)) {
        var total = dayNum(st.date) - dayNum(st.setOn);
        var done = Math.min(total, Math.max(0, dayNum(today) - dayNum(st.setOn)));
        var bar = document.createElement("div"); bar.className = "er-cd-bar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        var pct = Math.round(done * 100 / total);
        bar.setAttribute("aria-valuenow", String(pct));
        bar.setAttribute("aria-label", lang === "en" ?
          "Preparation time used" : "तैयारी का समय बीता");
        var fill = document.createElement("i");
        fill.style.width = pct + "%";
        bar.appendChild(fill);
        card.appendChild(bar);
        var note = document.createElement("p"); note.className = "er-cd-sub";
        note.textContent = lang === "en" ?
          pct + "% of your preparation time is used — make every day count." :
          "तैयारी के समय का " + pct + "% बीत गया — हर दिन काम का बनाएँ।";
        card.appendChild(note);
      }
    }
    var foot = document.createElement("div"); foot.className = "er-cd-foot";
    var edit = document.createElement("button");
    edit.type = "button"; edit.className = "er-cd-btn ghost";
    edit.textContent = lang === "en" ? "✏️ Change" : "✏️ बदलें";
    edit.addEventListener("click", function () { editing = true; render(card); });
    foot.appendChild(edit);
    var share = document.createElement("button");
    share.type = "button"; share.className = "er-cd-btn";
    share.textContent = lang === "en" ? "📤 Share" : "📤 Share";
    share.addEventListener("click", function () {
      var text = left > 0 ?
        (en() ? "⏳ " + left + " days left for " + st.name +
          " — practising daily on ExamRankers (100% Free Right Now) " :
          "⏳ " + st.name + " में " + left +
          " दिन बाकी — रोज़ अभ्यास ExamRankers पर (अभी 100% फ्री) ") +
          "https://examrankers.github.io/" :
        "ExamRankers https://examrankers.github.io/";
      if (navigator.share) {
        navigator.share({ title: "ExamRankers", text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (window.erAnnounce) window.erAnnounce(en() ?
            "Countdown copied" : "उलटी गिनती कॉपी हो गई");
        }).catch(function () {});
      }
    });
    foot.appendChild(share);
    card.appendChild(foot);
  }
  function draft() {
    try { return JSON.parse(sessionStorage.getItem("erCdDraft") || "null") || {}; }
    catch (e) { return {}; }
  }
  function setDraft(d) {
    try {
      if (d) sessionStorage.setItem("erCdDraft", JSON.stringify(d));
      else sessionStorage.removeItem("erCdDraft");
    } catch (e) {}
  }
  function renderForm(card, lang, st, today) {
    var dr = draft();
    var sub = document.createElement("p"); sub.className = "er-cd-sub";
    sub.textContent = lang === "en" ?
      "Pick your exam and its date — see the days left and your daily plan every time you open this page." :
      "अपनी परीक्षा और उसकी तारीख़ चुनें — हर बार पेज खोलने पर बचे दिन और रोज़ की योजना दिखेगी।";
    card.appendChild(sub);
    var chips = document.createElement("div"); chips.className = "er-cd-chips";
    var nameInput, dateInput, daily = dr.daily || (st && st.daily) || 50;
    PRESETS.forEach(function (name) {
      var c = document.createElement("button");
      c.type = "button"; c.className = "er-cd-chip";
      if ((dr.name || (st && st.name)) === name) c.classList.add("on");
      c.textContent = name;
      c.addEventListener("click", function () {
        nameInput.value = name;
        var d0 = draft(); d0.name = name; setDraft(d0);
        chips.querySelectorAll(".er-cd-chip").forEach(function (x) {
          x.classList.toggle("on", x === c);
        });
      });
      chips.appendChild(c);
    });
    card.appendChild(chips);
    var row = document.createElement("div"); row.className = "er-cd-row";
    var f1 = document.createElement("div"); f1.className = "er-cd-field";
    var l1 = document.createElement("label");
    l1.textContent = lang === "en" ? "Exam name" : "परीक्षा का नाम";
    nameInput = document.createElement("input");
    nameInput.type = "text"; nameInput.maxLength = 60;
    nameInput.placeholder = lang === "en" ? "e.g. SSC CGL" : "जैसे SSC CGL";
    nameInput.value = dr.name || (st ? st.name : "");
    nameInput.addEventListener("input", function () {
      var d1 = draft(); d1.name = nameInput.value; setDraft(d1);
    });
    l1.htmlFor = nameInput.id = "er-cd-name";
    f1.appendChild(l1); f1.appendChild(nameInput);
    row.appendChild(f1);
    var f2 = document.createElement("div"); f2.className = "er-cd-field";
    var l2 = document.createElement("label");
    l2.textContent = lang === "en" ? "Exam date" : "परीक्षा की तारीख़";
    dateInput = document.createElement("input");
    dateInput.type = "date"; dateInput.min = today;
    dateInput.value = dr.date || (st ? st.date : "");
    dateInput.addEventListener("change", function () {
      var d2 = draft(); d2.date = dateInput.value; setDraft(d2);
    });
    l2.htmlFor = dateInput.id = "er-cd-date";
    f2.appendChild(l2); f2.appendChild(dateInput);
    row.appendChild(f2);
    card.appendChild(row);
    var dlabel = document.createElement("p"); dlabel.className = "er-cd-sub";
    dlabel.textContent = lang === "en" ? "Daily question target:" :
      "रोज़ कितने सवाल का लक्ष्य?";
    card.appendChild(dlabel);
    var dchips = document.createElement("div"); dchips.className = "er-cd-chips";
    [25, 50, 100, 200].forEach(function (n) {
      var c = document.createElement("button");
      c.type = "button"; c.className = "er-cd-chip" + (n === daily ? " on" : "");
      c.textContent = String(n);
      c.setAttribute("data-cd-daily", String(n));
      c.addEventListener("click", function () {
        daily = n;
        var d3 = draft(); d3.daily = n; setDraft(d3);
        dchips.querySelectorAll(".er-cd-chip").forEach(function (x) {
          x.classList.toggle("on", x === c);
        });
      });
      dchips.appendChild(c);
    });
    card.appendChild(dchips);
    var err = document.createElement("div"); err.className = "er-cd-err";
    err.setAttribute("aria-live", "polite");
    var foot = document.createElement("div"); foot.className = "er-cd-foot";
    var ok = document.createElement("button");
    ok.type = "button"; ok.className = "er-cd-btn";
    ok.textContent = lang === "en" ? "⏳ Start countdown" :
      "⏳ उलटी गिनती शुरू करें";
    ok.addEventListener("click", function () {
      var name = nameInput.value.trim(), date = dateInput.value;
      if (!name) {
        err.textContent = lang === "en" ? "Please enter the exam name." :
          "कृपया परीक्षा का नाम लिखें।";
        nameInput.focus(); return;
      }
      if (!date || dayNum(date) < dayNum(today)) {
        err.textContent = lang === "en" ?
          "Please pick today or a future date." :
          "कृपया आज या आगे की तारीख़ चुनें।";
        dateInput.focus(); return;
      }
      var onChip = dchips.querySelector(".er-cd-chip.on");
      if (onChip) daily = +onChip.getAttribute("data-cd-daily") || daily;
      save({ name: name, date: date, daily: daily,
        setOn: (st && st.setOn && st.date === date) ? st.setOn : today });
      setDraft(null);
      editing = false; render(card);
      if (window.erAnnounce) window.erAnnounce(en() ?
        "Exam countdown saved" : "Exam Countdown save हो गई");
    });
    foot.appendChild(ok);
    if (st) {
      var cancel = document.createElement("button");
      cancel.type = "button"; cancel.className = "er-cd-btn ghost";
      cancel.textContent = lang === "en" ? "Cancel" : "रद्द करें";
      cancel.addEventListener("click", function () {
        editing = false; render(card);
      });
      foot.appendChild(cancel);
      var remove = document.createElement("button");
      remove.type = "button"; remove.className = "er-cd-btn ghost";
      remove.textContent = lang === "en" ? "🗑 Remove" : "🗑 हटाएँ";
      remove.addEventListener("click", function () {
        save(null); setDraft(null); editing = false; render(card);
        if (window.erAnnounce) window.erAnnounce(en() ?
          "Exam countdown removed" : "Exam Countdown हट गई");
      });
      foot.appendChild(remove);
    }
    card.appendChild(err);
    card.appendChild(foot);
  }
  function ensure() {
    var home = document.querySelector(".tb-home");
    if (!home) return;
    /* sirf asal homepage (13 Dec 2026): exam series /
       side-only / search mode mein hero chhupa hota hai,
       wahan ye card kahin nahi dikhna chahiye. */
    var hero = home.querySelector(".er-hero");
    if (!hero || hero.style.display === "none") {
      var oldCard = home.querySelector(".er-cd");
      if (oldCard) oldCard.remove();
      return;
    }
    var card = home.querySelector(".er-cd");
    if (card) {
      var nx2 = card.nextElementSibling;
      if (nx2 && !nx2.classList.contains("site-foot")) {
        var ft2 = home.querySelector(".site-foot");
        if (ft2) home.insertBefore(card, ft2); else home.appendChild(card);
      }
      if (card.getAttribute("data-sig") !== sig()) render(card);
      return;
    }
    if (!home.querySelector(".er-hero")) return;
    card = document.createElement("section");
    card.className = "er-cd";
    card.setAttribute("data-home-extra", "");
    card.setAttribute("aria-label", en() ? "Exam Countdown" :
      "Exam Countdown");
    var ft3 = home.querySelector(".site-foot");
    if (ft3) home.insertBefore(card, ft3); else home.appendChild(card);
    render(card);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { ensure(); })
      .observe(app, { childList: true, subtree: true });
  }
  ensure();
  setInterval(ensure, 1000);
  document.addEventListener("click", function () {
    setTimeout(ensure, 60);
  }, true);
})();

/* Homepage half expander ab assets/home-render.js ke
   aakhir mein hai (13 Dec 2026): "sabhi dekho / kam dekho"
   button pehle home render ke saath hi lagte hain, is 77 KB
   file ke idle load ka intezaar nahi karte — lambe list pehle
   khule dikhkar baad mein sikudte nahi (layout jump nahi),
   aur Data Saver par bhi button milte hain. */
__erExtrasStyle("", ".tb-home .er-final-cta{margin-top:14px;padding:18px 22px}.tb-home .site-foot{margin-top:16px}.tb-home .er-faq summary{padding:8px 0}");
