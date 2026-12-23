/* ExamRankers Result Card (13 Dec 2026): result page par PNG
   card (Download/Share). Sirf result page dikhne par
   assets/extras.js ke loader se load hota hai; baaki page ise
   download/parse nahi karte. Naam/email/phone card par kabhi
   nahi. */
/* Result Card (13 Dec 2026): result page par ek sundar PNG card
   banta hai — score, sahi/galat/chhoote, Accuracy, samay, test
   ka naam aur tareekh. Download ya seedha share (WhatsApp aadi).
   Naam/email/phone card par KABHI nahi. Hindi mode Devanagari,
   English mode poora English. */
(function () {
  if (window.__erResultCard) return;
  window.__erResultCard = 1;
  function en() { return window.erUiLangPref === "en"; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(num(sec)));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  /* Data: pehle asli attempt record (tb-last-result se mila hua),
     na mile to result page par dikh rahe ank (retry drill). */
  function data() {
    try {
      var last = JSON.parse(sessionStorage.getItem("tb-last-result") || "null");
      var list = JSON.parse(localStorage.getItem("test-book-attempts-v1") || "[]");
      if (last && Array.isArray(list)) {
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r && r.testId === last.testId &&
              r.attemptedAt === last.attemptedAt && r.max > 0) {
            return { name: r.name || "ExamRankers Test", score: num(r.score),
              max: num(r.max), correct: num(r.correct), wrong: num(r.wrong),
              skipped: num(r.skipped), accuracy: num(r.accuracy),
              timeUsed: num(r.timeUsed), at: num(r.attemptedAt) || Date.now(),
              attemptNo: num(r.attemptNo) || 1 };
          }
        }
      }
    } catch (e) {}
    var tiles = document.querySelectorAll(".report-tile .big");
    var bars = document.querySelectorAll(".bar-row .cnt");
    var sub = document.querySelector(".thanks-card .card-sub");
    if (tiles.length < 4 || bars.length < 3) return null;
    var maxEl = document.querySelector(".report-tile .sub2 .num");
    return { name: sub ? sub.textContent.split("·")[0].trim() : "ExamRankers Test",
      score: num(tiles[0].textContent), max: maxEl ? num(maxEl.textContent) : 0,
      correct: num(bars[0].textContent), wrong: num(bars[1].textContent),
      skipped: num(bars[2].textContent),
      accuracy: num(String(tiles[3].textContent).replace("%", "")),
      timeUsed: 0, at: Date.now(), attemptNo: 1 };
  }
  window.erResultCardData = data;
  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text || "").split(/\s+/), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var trial = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(trial).width > maxW && line) {
        lines.push(line); line = words[i];
        if (lines.length === maxLines - 1) {
          var rest = words.slice(i).join(" ");
          while (ctx.measureText(rest + "…").width > maxW && rest.length > 4)
            rest = rest.slice(0, -1);
          lines.push(rest + (rest.length < words.slice(i).join(" ").length ? "…" : ""));
          return lines;
        }
      } else line = trial;
    }
    if (line) lines.push(line);
    return lines.slice(0, maxLines);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function draw(d) {
    var cv = document.createElement("canvas");
    cv.width = 1080; cv.height = 1350;
    var ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return null;
    var g = ctx.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, "#0c1a36"); g.addColorStop(0.62, "#17275c");
    g.addColorStop(1, "#3b2a7a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, 1080, 14);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText("ExamRankers", 540, 118);
    ctx.fillStyle = "#f5b301";
    ctx.font = "700 34px system-ui, sans-serif";
    ctx.fillText(en() ? "100% Free Right Now" : "अभी 100% फ्री", 540, 172);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 44px system-ui, sans-serif";
    var lines = wrap(ctx, d.name, 920, 3);
    lines.forEach(function (ln, i) { ctx.fillText(ln, 540, 262 + i * 56); });
    var y = 262 + lines.length * 56 + 26;
    ctx.fillStyle = "rgba(255,255,255,.10)";
    roundRect(ctx, 90, y, 900, 300, 36); ctx.fill();
    ctx.strokeStyle = "rgba(245,179,1,.65)"; ctx.lineWidth = 3;
    roundRect(ctx, 90, y, 900, 300, 36); ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 36px system-ui, sans-serif";
    ctx.fillText("Score", 540, y + 72);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 150px system-ui, sans-serif";
    ctx.fillText(String(d.score), 540, y + 222);
    ctx.fillStyle = "#f5b301";
    ctx.font = "700 42px system-ui, sans-serif";
    ctx.fillText("/ " + d.max, 540, y + 278);
    y += 348;
    var tiles = [
      [en() ? "Correct" : "सही", d.correct, "#22c55e"],
      [en() ? "Incorrect" : "गलत", d.wrong, "#f87171"],
      [en() ? "Skipped" : "छूटे", d.skipped, "#94a3b8"],
      ["Accuracy", d.accuracy + "%", "#38bdf8"]
    ];
    tiles.forEach(function (t, i) {
      var x = 90 + (i % 2) * 465, ty = y + Math.floor(i / 2) * 196;
      ctx.fillStyle = "rgba(255,255,255,.10)";
      roundRect(ctx, x, ty, 435, 168, 28); ctx.fill();
      ctx.fillStyle = t[2];
      ctx.font = "800 76px system-ui, sans-serif";
      ctx.fillText(String(t[1]), x + 217, ty + 92);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 36px system-ui, sans-serif";
      ctx.fillText(t[0], x + 217, ty + 142);
    });
    y += 196 * 2 + 34;
    /* sahi / galat / chhoote ki patti */
    var total = Math.max(1, d.correct + d.wrong + d.skipped);
    var parts = [[d.correct, "#22c55e"], [d.wrong, "#f87171"], [d.skipped, "#64748b"]];
    var bx = 90;
    parts.forEach(function (p) {
      var w = 900 * p[0] / total;
      if (w > 0) { ctx.fillStyle = p[1]; ctx.fillRect(bx, y, w, 26); bx += w; }
    });
    y += 78;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 36px system-ui, sans-serif";
    var dateTxt = "";
    try {
      dateTxt = new Date(d.at).toLocaleDateString(en() ? "en-IN" : "hi-IN",
        { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {}
    var meta = dateTxt;
    if (d.timeUsed > 0)
      meta += (meta ? "  ·  " : "") + (en() ? "Time " : "समय ") + fmtClock(d.timeUsed);
    if (meta) ctx.fillText(meta, 540, y);
    ctx.fillStyle = "#f5b301";
    ctx.font = "800 40px system-ui, sans-serif";
    ctx.fillText("examrankers.github.io", 540, 1292);
    return cv;
  }
  window.erDrawResultCard = draw;
  function blobOf(cv) {
    return new Promise(function (resolve) {
      if (!cv || !cv.toBlob) { resolve(null); return; }
      try { cv.toBlob(function (b) { resolve(b || null); }, "image/png"); }
      catch (e) { resolve(null); }
    });
  }
  function save(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "examrankers-result.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
  }
  function tell(hi, enText) {
    if (window.erAnnounce) window.erAnnounce(hi, enText);
  }
  var busy = false;
  function act(share) {
    if (busy) return;
    var d = data();
    if (!d) { tell("Result Card नहीं बन पाया", "Could not make the Result Card"); return; }
    busy = true;
    blobOf(draw(d)).then(function (blob) {
      busy = false;
      if (!blob) { tell("Result Card नहीं बन पाया", "Could not make the Result Card"); return; }
      if (share && navigator.share) {
        var file = null;
        try { file = new File([blob], "examrankers-result.png", { type: "image/png" }); } catch (e) {}
        var payload = { title: "ExamRankers",
          text: (en() ? "My score: " : "मेरा स्कोर: ") + d.score + " / " + d.max +
            " · https://examrankers.github.io/" };
        if (file && navigator.canShare && navigator.canShare({ files: [file] }))
          payload.files = [file];
        navigator.share(payload).then(function () {
          tell("Result Card साझा हो गया", "Result Card shared");
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          save(blob);
          tell("Result Card डाउनलोड हो गया", "Result Card downloaded");
        });
      } else {
        save(blob);
        tell("Result Card डाउनलोड हो गया", "Result Card downloaded");
      }
    });
  }
  function labels() {
    var dl = document.getElementById("btn-result-card");
    var sh = document.getElementById("btn-result-share");
    if (dl) dl.textContent = en() ? "📥 Download Result Card" : "📥 Result Card डाउनलोड";
    if (sh) sh.textContent = en() ? "📤 Share" : "📤 साझा करें";
  }
  function inject() {
    var printBtn = document.getElementById("btn-print-result");
    if (!printBtn || !printBtn.parentNode) return;
    if (document.getElementById("btn-result-card")) { labels(); return; }
    var dl = document.createElement("button");
    dl.className = "outline-cyan-btn"; dl.id = "btn-result-card"; dl.type = "button";
    dl.addEventListener("click", function () { act(false); });
    var sh = document.createElement("button");
    sh.className = "outline-cyan-btn"; sh.id = "btn-result-share"; sh.type = "button";
    sh.addEventListener("click", function () { act(true); });
    printBtn.parentNode.insertBefore(dl, printBtn.nextSibling);
    printBtn.parentNode.insertBefore(sh, dl.nextSibling);
    labels();
  }
  var queued = false;
  function queue() {
    if (queued) return; queued = true;
    setTimeout(function () { queued = false; inject(); }, 60);
  }
  function start() {
    inject();
    if (window.MutationObserver && document.body)
      new MutationObserver(queue).observe(document.body,
        { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

