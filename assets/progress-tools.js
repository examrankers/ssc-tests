/* ExamRankers progress tools (13 Dec 2026 speed split).
   Pasandeeda test toggle, bookmark badge/key/clear,
   galti-notebook (recordMistakes + ginti), sandeh-soochi
   (reports list/copy/open) aur section-test button ka poora
   code pehle app.js mein tha aur har page par parse hota tha,
   jabki ye sirf taara/report click, series page, 'Meri
   padhai' card ya test khatm hone par chahiye. Ab ye file
   tabhi lazy load hoti hai (home-study / home-series /
   player-shared se pehle, ya seedhe click par); pehla page
   halka khulta hai. bmLoad/bmSave/erFavLoad/erFavBtnHtml
   app.js mein rehte hain — homepage card unse ginati aur
   taara dikhate hain. Data sirf isi browser ka hai.
   Naya sudhaar yahin karo, app.js mein nahi. */
      function erFavToggle(id) {
        if (!id) return;
        if (!erRequireLogin(function () { erFavToggle(id); })) return;
        var list = erFavLoad(), i = list.indexOf(id), on;
        if (i >= 0) { list.splice(i, 1); on = false; }
        else { list.unshift(id); on = true; }
        erFavSave(list);
        /* page par dikh rahe saare taare aur card ki chhantai
           pehchan wahin badal do — page dobara nahi banta,
           khoj/scroll waisa hi rehta hai */
        document.querySelectorAll("[data-er-fav]").forEach(function (b) {
          if (b.getAttribute("data-er-fav") !== id) return;
          b.classList.toggle("on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
          b.setAttribute("aria-label", on ? "पसंदीदा से हटाएँ" : "पसंदीदा में जोड़ें");
          b.setAttribute("title", on ? "पसंदीदा से हटाएँ" : "पसंदीदा में जोड़ें");
        });
        document.querySelectorAll(".cat-card[data-sf-fav]").forEach(function (card) {
          var btn = card.querySelector("[data-er-fav]");
          if (btn && btn.getAttribute("data-er-fav") === id)
            card.setAttribute("data-sf-fav", on ? "1" : "0");
        });
        /* pasandeeda card se hataya to pankti wahin hata do;
           aakhri pankti gayi to card (aur khaali samooh) bhi */
        if (!on) {
          var row = document.querySelector('[data-er-fav-row="' + id + '"]');
          if (row) {
            var card = row.closest("#er-fav-card");
            row.remove();
            if (card && !card.querySelector("[data-er-fav-row]")) {
              var group = card.closest(".er-study-group");
              card.remove();
              if (group && !group.querySelector(".tb-card")) {
                var chip = document.querySelector('[data-er-study-jump="' + group.id + '"]');
                if (chip) chip.remove();
                group.remove();
              }
            }
          }
        }
        if (typeof applyHomeSearch === "function") applyHomeSearch();
      }
      function bmKey(t, i) {
        if (t && t.__srcIds && t.__srcIds[i]) return { pid: t.__srcIds[i], qi: (t.__origIdx ? t.__origIdx[i] : i) };
        return { pid: (t && t.__srcId) || (t && t.id) || "", qi: (t && t.__origIdx) ? t.__origIdx[i] : i };
      }
      function bmBadgeHtml(c) {
        var n = c && c.id ? (bmLoad()[c.id] || []).length : 0;
        if (!n) return "";
        return '<button class="bm-badge" type="button" data-bm-drill="' + esc(c.id) + '" title="बुकमार्क किए सवालों की प्रैक्टिस करें">' + TB_ICONS.bookmark + '<span><span class="num">' + n + '</span> बुकमार्क</span></button>';
      }
      function mistLoad() {
        try { var s = JSON.parse(localStorage.getItem("erMistakes") || "null"); return (s && typeof s === "object" && !Array.isArray(s)) ? s : {}; } catch (e) { return {}; }
      }
      function mistSave(m) { try { localStorage.setItem("erMistakes", JSON.stringify(m)); } catch (e) {} }
      function recordMistakes(t, r) {
        if (!t || !t.questions || !r || !r.answers) return;
        var m = mistLoad(), now = Date.now(), DAY = 86400000, changed = false;
        t.questions.forEach(function (q, i) {
          if (!q || q.del || q.unv) return;
          var k = bmKey(t, i);
          if (!k.pid || typeof k.qi !== "number" || k.qi < 0) return;
          var ans = r.answers[i];
          if (ans === -1 || ans == null) return;
          var paper = m[k.pid] || (m[k.pid] = {});
          var e = paper[k.qi];
          if (ans !== q.a) {
            paper[k.qi] = { n: (e && e.n ? e.n : 0) + 1, gap: 1, due: now + DAY, last: now, why: (e && e.why) || "" };
            changed = true;
          } else if (e) {
            var gap = (e.gap || 1) * 2;
            if (gap >= 32) delete paper[k.qi];
            else paper[k.qi] = { n: e.n || 1, gap: gap, due: now + gap * DAY, last: now, why: e.why || "" };
            changed = true;
          }
          if (!Object.keys(paper).length) delete m[k.pid];
        });
        if (!changed) return;
        var all = [];
        Object.keys(m).forEach(function (pid) { Object.keys(m[pid]).forEach(function (qi) { all.push([(m[pid][qi] && m[pid][qi].last) || 0, pid, qi]); }); });
        if (all.length > 2000) {
          all.sort(function (a, b) { return a[0] - b[0]; });
          all.slice(0, all.length - 2000).forEach(function (x) { delete m[x[1]][x[2]]; if (!Object.keys(m[x[1]]).length) delete m[x[1]]; });
        }
        mistSave(m);
      }
      function mistCounts() {
        var m = mistLoad(), now = Date.now(), total = 0, due = 0;
        Object.keys(m).forEach(function (pid) { Object.keys(m[pid]).forEach(function (qi) { total++; if (((m[pid][qi] || {}).due || 0) <= now) due++; }); });
        return { total: total, due: due, map: m };
      }

      var ER_REPORTS = 1;
      function reportsList() {
        var byKey = {}, out = [];
        function add(testId, name, qi, reason, at, hasAttempt) {
          qi = parseInt(qi, 10);
          if (!testId || !(qi >= 0) || !reason) return;
          var k = testId + "|" + qi;
          if (byKey[k]) { if (hasAttempt) byKey[k].hasAttempt = true; return; }
          var cat = findCat(testId);
          var e = { testId: testId, name: (cat && cat.name) || name || testId,
            qi: qi, reason: String(reason), at: at || 0, hasAttempt: !!hasAttempt };
          byKey[k] = e; out.push(e);
        }
        (attempts || []).forEach(function (r) {
          if (!r || !r.reports) return;
          Object.keys(r.reports).forEach(function (qi) {
            add(r.testId, r.name, qi, r.reports[qi], r.attemptedAt, true);
          });
        });
        var map = {};
        try { map = loadProgressMap() || {}; } catch (e) { map = {}; }
        Object.keys(map).forEach(function (testId) {
          var p = map[testId];
          if (!p || !p.reports) return;
          Object.keys(p.reports).forEach(function (qi) {
            add(testId, p.name, qi, p.reports[qi], p.updatedAt, false);
          });
        });
        out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
        return out;
      }
      function reportsRemove(testId, qi) {
        var changed = false;
        (attempts || []).forEach(function (r) {
          if (r && r.testId === testId && r.reports &&
              Object.prototype.hasOwnProperty.call(r.reports, qi)) {
            delete r.reports[qi]; changed = true;
          }
        });
        if (changed) storeAttempts();
        var map = loadProgressMap();
        if (map[testId] && map[testId].reports &&
            Object.prototype.hasOwnProperty.call(map[testId].reports, qi)) {
          delete map[testId].reports[qi];
          storeProgressMap(map); changed = true;
        }
        return changed;
      }
      function reportsClearAll() {
        reportsList().forEach(function (e) { reportsRemove(e.testId, e.qi); });
      }
      function reportsCopyText() {
        var list = reportsList();
        var lines = ["ExamRankers — My Doubt List (" + list.length + " सवाल)"];
        list.forEach(function (e, n) {
          lines.push((n + 1) + ". " + e.name + " — प्रश्न " + (e.qi + 1) +
            " — कारण: " + e.reason + " [" + e.testId + "]");
        });
        return lines.join("\n");
      }
      function reportsCopy(btn) {
        var text = reportsCopyText();
        function done(ok) {
          var st = document.getElementById("er-reports-status");
          if (st) st.textContent = ok ? "सूची copy हो गई ✓ — अब जहाँ चाहो भेज दो।"
            : "Copy नहीं हुआ — सूची ऊपर से खुद चुनकर copy करो।";
          if (btn && ok) btn.textContent = "Copy हो गया ✓";
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); },
            function () { done(false); });
          return;
        }
        try {
          var ta = document.createElement("textarea");
          ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand("copy");
          document.body.removeChild(ta); done(!!ok);
        } catch (e) { done(false); }
      }
      function reportsOpen(testId, qi) {
        var r = null;
        (attempts || []).forEach(function (a) {
          if (!r && a && a.testId === testId && a.reports &&
              Object.prototype.hasOwnProperty.call(a.reports, qi)) r = a;
        });
        if (!r) return false;
        ensureTestData(testId, function (ok) {
          if (!ok) return;
          var t = getTest(testId);
          if (t && t.questions && t.questions[qi]) openSolutions(r, t, qi);
        });
        return true;
      }
      function bmClearPaper(pid) {
        var m = bmLoad();
        delete m[pid];
        bmSave(m);
        renderHome();
      }

      function secTestBtnHtml(examKey, secName, sec) {
        var list = SECTION_DATA[examKey];
        if (!list || list.length < 2 || !sec) return "";
        var ok = false;
        list.forEach(function (s) { if (s[0] === secName) ok = true; });
        if (!ok) return "";
        return '<div class="sec-test-row"><button class="btn btn-primary" type="button" data-sec-test="' + examKey + '|' + esc(secName).replace(/"/g, "&quot;") + '">▶ ' + esc(secName) + ' सेक्शन टेस्ट दो — <span class="num">' + erFmt(sec[1]) + '</span> सवाल</button>' +
          '<span class="sec-test-note">सिर्फ़ अभ्यास।</span></div>';
      }

