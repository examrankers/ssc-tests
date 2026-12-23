/* ExamRankers test/tools shared helpers (13 Dec 2026 speed split).
   Ye helper pehle app.js mein the aur har page par parse hote the,
   jabki inka bulawa sirf test (test-ui.js) aur tools (tools-ui.js)
   se aata hai. Ab ye file un dono se pehle lazy load hoti hai
   (erLoadPlayerShared), pehla page halka rehta hai.
   Naya test/tools helper yahan jodo; home/shell ka code app.js mein. */
      function _T(h, e) { return window.erUiLangPref === "en" ? e : h; }
      /* Pacing coach (13 Dec 2026): kul samay ka 10% aakhiri
         review ke liye bachakar, bache samay ko sawalon mein
         baanto. Instructions mein checkpoint plan, test ke
         beech timer ke saath live "aage/peeche" chip. Sirf
         salah hai — timer/scoring bilkul nahi badalta. */
      function erPacePlan(t) {
        if (!t || !t.minutes || !t.questions || t.questions.length < 8) return null;
        var total = t.minutes * 60, n = t.questions.length;
        var buffer = Math.round(total * 0.10), usable = total - buffer;
        return { total: total, buffer: buffer, usable: usable, perQ: usable / n,
          checks: [0.25, 0.5, 0.75].map(function (f) {
            return { min: Math.round(total * f / 60),
                     q: Math.min(n, Math.round(n * (total * f) / usable)) };
          }) };
      }
      function erPacePerQText(plan) {
        var sec = Math.round(plan.perQ);
        if (sec >= 90) {
          var m = Math.floor(sec / 60), r = sec % 60;
          return _T("हर सवाल ~" + m + " मिनट" + (r ? " " + r + " सेकंड" : ""),
                    "~" + m + " min" + (r ? " " + r + " sec" : "") + " per question");
        }
        return _T("हर सवाल ~" + sec + " सेकंड", "~" + sec + " sec per question");
      }
      function erPaceLabel(s) {
        var plan = s && erPacePlan(s.test);
        if (!plan) return null;
        var n = s.test.questions.length;
        var answered = 0;
        (s.answers || []).forEach(function (a) { if (a >= 0) answered++; });
        var expected = Math.min(n, (s.elapsed || 0) / plan.usable * n);
        var diff = Math.round(answered - expected);
        var title = _T("गति योजना: अभी तक ~" + Math.round(expected) + " सवाल होने चाहिए थे, हुए " + answered + "। " + erPacePerQText(plan) + " (आख़िरी " + Math.max(1, Math.round(plan.buffer / 60)) + " मिनट review के लिए)।",
                       "Pacing plan: about " + Math.round(expected) + " questions should be done by now, " + answered + " done. " + erPacePerQText(plan) + " (last " + Math.max(1, Math.round(plan.buffer / 60)) + " min kept for review).");
        if ((s.elapsed || 0) < 30)
          return { cls: "pace-plan", text: erPacePerQText(plan), title: title };
        if (diff >= 1)
          return { cls: "pace-ahead", text: _T("गति आगे +" + diff, "Ahead +" + diff), title: title };
        if (diff <= -1)
          return { cls: "pace-behind", text: _T("गति पीछे −" + (-diff), "Behind −" + (-diff)), title: title };
        return { cls: "pace-ok", text: _T("गति ठीक है", "On pace"), title: title };
      }
      function erPaceChipHtml(s) {
        var p = erPaceLabel(s);
        if (!p) return "";
        return '<span class="q-pace ' + p.cls + '" id="pace-chip" title="' + esc(p.title) + '">' + esc(p.text) + "</span>";
      }
      function erPacePaint(s) {
        var el = document.getElementById("pace-chip");
        if (!el) return;
        var p = erPaceLabel(s);
        if (!p) { el.remove(); return; }
        if (el.textContent !== p.text) el.textContent = p.text;
        el.className = "q-pace " + p.cls;
        el.title = p.title;
      }
      /* Anumaan ranneeti / Guess strategy (13 Dec 2026):
         negative marking mein anumaan kab faaydemand hai, iska
         seedha hisaab. Break-even accuracy = neg/(marks+neg):
         isse zyada sahi hone ki ummeed ho tabhi anumaan ausat
         mein ank deta hai. EV = ausat ank prati anumaan.
         Sirf salah hai — scoring bilkul nahi badalta. */
      function erGuessMath(t) {
        if (!t || !t.questions || t.questions.length < 8) return null;
        var marks = t.marksEach || 0, neg = t.negEach || 0;
        if (!(marks > 0)) return null;
        var counts = {}, n = 4, best = 0;
        t.questions.slice(0, 60).forEach(function (q) {
          var c = q ? ((q.o || q.options || []).length) : 0;
          if (c >= 2 && c <= 6) counts[c] = (counts[c] || 0) + 1;
        });
        Object.keys(counts).forEach(function (k) {
          if (counts[k] > best) { best = counts[k]; n = +k; }
        });
        function ev(left) { return marks / left - neg * (left - 1) / left; }
        return { marks: marks, neg: neg, options: n,
          breakEven: neg > 0 ? Math.round(neg / (marks + neg) * 100) : 0,
          evRandom: ev(n),
          evElim1: n > 2 ? ev(n - 1) : null,
          evElim2: n > 3 ? ev(n - 2) : null };
      }
      function erEvText(v) {
        var r = Math.round(v * 100) / 100;
        return (r > 0 ? "+" : "") + r;
      }
      /* Result par faisla: aapki accuracy break-even se upar thi
         ya neeche, aur chhode sawalon par andhaa anumaan ausat
         mein kya deta (anumaanit, pakka nahi). */
      function erGuessVerdictHtml(r, t) {
        var g = erGuessMath(t);
        if (!g || g.neg <= 0 || r.mode === "practice") return "";
        var acc = r.accuracy || 0, good = acc >= g.breakEven;
        var html = '<p class="guess-line ' + (good ? "guess-good" : "guess-bad") + '">' +
          _T('अनुमान रणनीति: ', 'Guess strategy: ') +
          _T('इस टेस्ट में अनुमान तभी फ़ायदेमंद है जब सही होने की उम्मीद <b class="num">',
             'In this test a guess pays off only when your chance of being right is above <b class="num">') +
          g.breakEven + '%</b>' +
          _T(' से ज़्यादा हो। आपकी Accuracy <b class="num">', '. Your accuracy was <b class="num">') +
          acc + '%</b> — ' +
          (good
            ? _T('अनुमान लगाने से औसतन फ़ायदा हुआ।', 'guessing worked in your favour on average.')
            : _T('अगली बार सिर्फ़ पक्के जवाब दें, बाकी छोड़ दें।', 'next time answer only the sure ones and skip the rest.'));
        if (r.skipped > 0) {
          var gain = Math.round(r.skipped * g.evRandom * 100) / 100;
          html += ' ' + _T('छोड़े हुए <b class="num">', 'Guessing blindly on the <b class="num">') +
            r.skipped + '</b>' +
            _T(' सवालों पर अंधा अनुमान औसतन <b class="num">', ' skipped questions would have given about <b class="num">') +
            erEvText(gain) + '</b>' +
            _T(' अंक देता (अनुमानित)।', ' marks on average (estimated).');
        }
        return html + '</p>';
      }
      function saveLastResult(r) {
        try { sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify({ testId: r.testId, attemptedAt: r.attemptedAt })); } catch (e) {}
      }
      function bankYearCounts(items) {
        var counts = {}, years = [], total = 0;
        (items || []).forEach(function (it) {
          var y = paperYear(it.c);
          if (!y) return;
          if (!counts[y]) { counts[y] = 0; years.push(y); }
          counts[y]++; total++;
        });
        years.sort(function (a, b) { return b - a; });
        return { years: years, counts: counts, total: total };
      }
      function bankYearQuestions(items, year) {
        var q = 0;
        (items || []).forEach(function (it) {
          if (year && paperYear(it.c) !== year) return;
          q += (it.c.questions ? it.c.questions.length : 0);
        });
        return q;
      }
      function bankYearLine(items) {
        var yc = bankYearCounts(items);
        if (!yc.years.length) return "";
        return yc.years.map(function (y) { return y + ' (<span class="num">' + yc.counts[y] + '</span>)'; }).join(' · ');
      }
      function bankAllYears() {
        var counts = {}, years = [], total = 0;
        CATEGORIES.forEach(function (c) {
          if (c.id.indexOf("-an-") !== -1) return;
          var y = paperYear(c);
          if (!y) return;
          if (!counts[y]) { counts[y] = 0; years.push(y); }
          counts[y]++; total++;
        });
        years.sort(function (a, b) { return b - a; });
        return { years: years, counts: counts, total: total };
      }
      function bankYearChipsHtml(years, counts, activeYear) {
        if (!years || !years.length) return "";
        var h = '<div class="bank-year-chips" role="group" aria-label="साल चुनें">';
        h += '<button class="bank-year-chip' + (!activeYear ? ' is-active' : '') + '" type="button" data-pyq-year-chip="">सभी साल</button>';
        years.forEach(function (y) {
          h += '<button class="bank-year-chip' + (activeYear === y ? ' is-active' : '') + '" type="button" data-pyq-year-chip="' + y + '">' + y + ' · <span class="num">' + counts[y] + '</span> पेपर</button>';
        });
        return h + '</div>';
      }
      /* Solution bhasha pehchan (17 Dec 2026): kuch papers
         (NDA/CDS jaise English-only, PYQ mein 1,830 sawal) mein
         hal sirf English mein q.e mein hai aur ee khaali hai.
         Pehle English mode mein galat note aata tha ki English
         hal nahi hai aur Hindi hal dikhaya ja raha hai, jabki
         dikh raha hal English hi tha. Ab bhasha pehchankar
         sahi label/note lagta hai. */
      function erSolEnOnly(q) {
        var e = String((q && q.e) || "");
        if (String((q && (q.e_en || q.ee)) || "").trim()) return false;
        var dev = (e.match(/[\u0900-\u097F]/g) || []).length;
        var lat = (e.match(/[A-Za-z]/g) || []).length;
        if (!/[A-Za-z]{3,}/.test(e)) return false;
        if (dev === 0) return true;
        /* English solution with a few stray Hindi words (e.g. a placeholder
           or a Hindi meaning in brackets) is still English-only. */
        return lat >= 300 && dev / (dev + lat) < 0.25;
      }
      function qEnExp(q) {
        return q.e_en || q.ee || (erSolEnOnly(q) ? q.e : "");
      }
      function stemFigHtml(q, lang) {
        var hi = figSrcs(q.img), en = figSrcs(q.imgE || q.img), list;
        if (lang === "en") list = en;
        else if (lang === "both" && q.imgE && q.imgE !== q.img) list = hi.concat(en.filter(function (x) { return hi.indexOf(x) < 0; }));
        else list = hi.length ? hi : en;
        return list.map(function (src) { return figImgHtml(src, "q-fig", "प्रश्न की आकृति"); }).join("");
      }
      function optFigSrcs(q, oi, lang) {
        var hi = figSrcs(q.oi && q.oi[oi]), en = figSrcs((q.oiE && q.oiE[oi]) || (q.oi && q.oi[oi]));
        if (lang === "en") return en;
        if (lang === "both" && q.oiE && q.oiE[oi] && (!q.oi || q.oiE[oi] !== q.oi[oi])) return hi.concat(en.filter(function (x) { return hi.indexOf(x) < 0; }));
        return hi.length ? hi : en;
      }
      function optFigHtml(q, oi, lang, letter) {
        return optFigSrcs(q, oi, lang).map(function (src) { return figImgHtml(src, "opt-img", "विकल्प " + (letter || "") + " की आकृति"); }).join("");
      }
      function qBothStemHtml(hi, en) {
        if (sameLangText(hi, en)) {
          return '<p class="q-text">' + esc(normLangText(hi) ? hi : en) + '</p>';
        }
        if (String(hi || "").length + String(en || "").length > 700) {
          return '<p class="q-text">' + esc(hi) + '</p>' +
            '<p class="q-text q-passage-en"><span class="lang-slash" aria-hidden="true">/</span> ' +
            '<span class="q-en-inline" lang="en">' + esc(en) + '</span></p>';
        }
        return '<p class="q-text">' + bilingualHtml(hi, en, "q-en-inline") + '</p>';
      }
      function confPillsHtml(s, i, locked) {
        if (locked) return "";
        var cur = (s.conf && s.conf[i]) || 0;
        return '<div class="conf-row" role="group" aria-label="How sure are you?">' +
          '<span class="conf-q">How sure?</span>' +
          [1, 2, 3].map(function (v) {
            return '<button class="conf-pill' + (cur === v ? " is-on" : "") +
              '" data-conf="' + v + '" type="button" aria-pressed="' + (cur === v) + '">' +
              CONF_LBL[v] + "</button>";
          }).join("") + "</div>";
      }
      function starsHtml(rating) {
        var h = '<span class="rate-stars" role="group" aria-label="Rate the Test">';
        for (var k = 1; k <= 5; k++) {
          h += '<button class="star-btn' + (rating >= k ? ' filled' : '') + '" type="button" data-star="' + k + '" aria-label="' + k + ' star">' + TB_ICONS.star + '</button>';
        }
        return h + '</span>';
      }
      function bindStars(getSet) {
        app.querySelectorAll("[data-star]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = parseInt(b.getAttribute("data-star"), 10);
            getSet(v);
            app.querySelectorAll("[data-star]").forEach(function (x) {
              x.classList.toggle("filled", parseInt(x.getAttribute("data-star"), 10) <= v);
            });
          });
        });
      }
      function playerTopbarHtml(t, rating, subText) {
        return '<div class="tb-topbar">' +
          ((window.session && window.session.mode === "hall") ? '' : '<button class="tb-back" id="player-back" type="button" aria-label="वापस जाएँ">' + TB_ICONS.back + '</button>') +
          '<div class="tb-title-wrap"><b>Tests</b><span>' + esc(t.name) + (subText ? ' · ' + esc(subText) : '') + '</span></div>' +
          '<div class="tb-top-right">' +
            ((window.session && window.session.mode === "hall") ? '' : '<span class="rate-wrap"><span class="rate-label">Rate the Test</span>' + starsHtml(rating || 0) + '</span>') +
            '<button class="fullscreen-btn" id="btn-fullscreen" data-fullscreen-btn type="button" aria-pressed="' + (fsOn ? 'true' : 'false') + '" aria-label="' + (fsOn ? 'Exit Full Screen' : 'Full Screen') + '" title="' + (fsOn ? 'Exit Full Screen' : 'Full Screen') + '">' + TB_ICONS.expand + '<span class="fs-label">' + (fsOn ? 'Exit Full Screen' : 'Switch Full Screen') + '</span></button>' +
            ((window.session && window.session.mode === "hall") ? '' : '<button class="analytics-tab" id="player-analytics" type="button">ANALYTICS</button>') +
          '</div>' +
        '</div>';
      }
      function examSectionsOrdered(ex) {
        if (!ex) return [];
        var list = SECTION_DATA[ex.key];
        if (list) return list.map(function (s) { return [s[0], s[1]]; });
        return ex.sections || [];
      }
      function singleSectionLabel(t) { var k = t ? examKeyOf(t.id) : ""; return (MIXED_EXAM_KEYS.indexOf(k) !== -1) ? "मिश्रित" : "Test"; }
      function origSectionTableHtml(t, r) {
        var rows = origIdxSectionRows(t, r);
        if (!rows) return "";
        var worst = null;
        rows.forEach(function (x) { if (x.st.wrong > 0 && (!worst || x.st.wrong > worst.st.wrong || (x.st.wrong === worst.st.wrong && x.st.acc < worst.st.acc))) worst = x; });
        var trs = rows.map(function (x) {
          return '<tr' + (worst && x.sec.name === worst.sec.name ? ' class="worst-row"' : '') + '><td data-label="Section">' + esc(x.sec.name) + '</td>' +
            '<td data-label="Questions" class="num">' + x.st.q + '</td>' +
            '<td data-label="Attempted" class="num">' + x.st.attempted + '</td>' +
            '<td data-label="Correct" class="num">' + x.st.correct + '</td>' +
            '<td data-label="Incorrect" class="num">' + x.st.wrong + '</td>' +
            '<td data-label="Score" class="num">' + x.st.score + '</td>' +
            '<td data-label="Accuracy" class="num">' + x.st.acc + '%</td>' +
            '<td data-label="Time" class="num">' + fmtClock(x.st.time) + '</td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>सेक्शन-वार स्कोर — मूल पेपर के अनुसार</h2>' +
          '<table class="tb-table resp-table"><thead><tr><th>Section</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Incorrect</th><th>Score</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>' + trs + '</tbody></table>' +
          (worst ? '<p class="worst-line">सबसे ज़्यादा गलती: <b>' + esc(worst.sec.name) + '</b> — <span class="num">' + worst.st.wrong + '</span> गलत · एक्यूरेसी <span class="num">' + worst.st.acc + '%</span></p>' + bmWorstSectionBtnHtml(t, worst) : '') +
          '</section>';
      }
      function sectionIndexOf(t, qi) { var secs = getSections(t); for (var k = 0; k < secs.length; k++) { if (qi >= secs[k].from && qi <= secs[k].to) return k; } return 0; }
      function worstSectionOf(t, r) {
        var secs = getSections(t);
        if (!secs || secs.length <= 1) return null;
        var worst = null;
        secs.forEach(function (sec) {
          var st = sectionStats(t, r, sec);
          if (st.wrong > 0 && (!worst || st.wrong > worst.st.wrong || (st.wrong === worst.st.wrong && st.acc < worst.st.acc))) worst = { sec: sec, st: st };
        });
        return worst;
      }
      function maxTimeLineHtml(t, r) {
        var m = maxSectionTime(t, r);
        if (!m) return "";
        return '<p class="worst-line">' + _T('सबसे ज़्यादा समय: ', 'Most time: ') + '<b>' + esc(m.sec.name) + '</b> — <span class="num">' + fmtClock(m.time) + '</span> · ' + _T('कुल समय का ', 'of total time ') + '<span class="num">' + Math.round(m.time / m.total * 100) + '%</span></p>';
      }
      function slowestHtml(t, r) {
        if (!Array.isArray(r.qTimes)) return "";
        var rows = [];
        t.questions.forEach(function (q, i) {
          var tm = r.qTimes[i] || 0;
          if (tm > 0 && !q.del) rows.push({ i: i, tm: tm, q: q });
        });
        if (rows.length < 3) return "";
        rows.sort(function (a, b) { return b.tm - a.tm; });
        var top = rows.slice(0, 5);
        var trs = top.map(function (x) {
          var ans = r.answers ? r.answers[x.i] : -1;
          var st = ans == null || ans < 0 ? _T("छूटा", "Skipped") : (ans === x.q.a ? _T("सही", "Correct") : _T("गलत", "Wrong"));
          return '<tr><td data-label="' + _T("सवाल", "Question") + '" class="num">Q.' + (x.i + 1) + '</td>' +
            '<td data-label="' + _T("समय", "Time") + '" class="num">' + fmtTime(x.tm) + '</td>' +
            '<td data-label="' + _T("नतीजा", "Result") + '"><span class="slow-st">' + st + '</span></td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>' + _T('सबसे धीमे 5 सवाल', 'Slowest 5 Questions') + '</h2>' +
          '<p class="card-sub">' + _T('सबसे ज़्यादा समय वाले सवाल।', 'Questions that took the most time.') + '</p>' +
          '<table class="tb-table resp-table slowest-table"><thead><tr><th>' + _T('सवाल', 'Question') + '</th><th>' + _T('समय', 'Time') + '</th><th>' + _T('नतीजा', 'Result') + '</th></tr></thead><tbody>' + trs + '</tbody></table></section>';
      }
      function sectionTimeHtml(t, r) {
        var secs = getSections(t);
        if (!secs || secs.length < 2) return "";
        var total = 0, rows = [];
        secs.forEach(function (sec) { var st = sectionStats(t, r, sec); total += st.time; rows.push({ sec: sec, st: st }); });
        if (total <= 0) return "";
        var m = maxSectionTime(t, r);
        var trs = rows.map(function (x) {
          var pct = Math.round(x.st.time / total * 100);
          var avgTxt = x.st.attempted > 0 ? fmtTime(Math.round(x.st.time / x.st.attempted)) : "—";
          return '<tr' + (m && x.sec.name === m.sec.name ? ' class="worst-row"' : '') + '><td data-label="Section">' + esc(x.sec.name) + '</td>' +
            '<td data-label="' + _T("समय", "Time") + '" class="num">' + fmtClock(x.st.time) + '</td>' +
            '<td data-label="' + _T("कुल समय का %", "% of total time") + '" class="num">' + pct + '%</td>' +
            '<td data-label="' + _T("प्रति सवाल", "Per question") + '" class="num">' + avgTxt + '</td></tr>';
        }).join("");
        return '<section class="tb-card"><h2>' + _T('सेक्शन-वार समय', 'Section-wise Time') + '</h2>' +
          '<table class="tb-table resp-table"><thead><tr><th>Section</th><th>' + _T('समय', 'Time') + '</th><th>' + _T('कुल समय का %', '% of total time') + '</th><th>' + _T('प्रति सवाल', 'Per question') + '</th></tr></thead><tbody>' + trs + '</tbody></table>' +
          maxTimeLineHtml(t, r) +
          '<p class="yct-note">' + _T('सवाल पर लगा समय।', 'Time spent on questions.') + '</p></section>';
      }
      function yctWeakChapters() {
        var latest = {};
        attempts.forEach(function (r) {
          if (!r.testId || (r.testId.indexOf("yct-") !== 0 && !erChapterKindOf(r.testId))) return;
          if (!latest[r.testId] || (r.attemptedAt || 0) > (latest[r.testId].attemptedAt || 0)) latest[r.testId] = r;
        });
        var byCh = {};
        Object.keys(latest).forEach(function (tid) {
          var r = latest[tid];
          var ch = yctChapterOfId(tid);
          if (!ch) return;
          var t = getTest(tid);
          if (!t) return;
          if (!byCh[ch.chapter]) byCh[ch.chapter] = { label: yctChapterLabel({ c: { name: t.name } }), attempted: 0, correct: 0 };
          byCh[ch.chapter].attempted += (r.correct + r.wrong);
          byCh[ch.chapter].correct += r.correct;
        });
        var rows = Object.keys(byCh).map(function (k) {
          var b = byCh[k];
          return { key: k, label: b.label, attempted: b.attempted, acc: b.attempted ? Math.round(b.correct / b.attempted * 100) : 0 };
        }).filter(function (x) { return x.attempted >= 10; });
        rows.sort(function (a, b) { return a.acc - b.acc || b.attempted - a.attempted; });
        return rows.slice(0, 3);
      }
      function sectionsStripHtml(lang, langLock, filter, filterOpts, t, currentIdx,showSubmit) {
        lang = (langLock === "en" || langLock === "hi") ? langLock : (lang === "en" ? "en" : "hi");
        var langOpts = [["hi", "हिंदी"], ["en", "English"]].map(function (o) {
          return '<option value="' + o[0] + '"' + (lang === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join("");
        var fOpts = filterOpts.map(function (o) {
          return '<option value="' + o[0] + '"' + (filter === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join("");
        var secs = getSections(t);
        var curSec = sectionIndexOf(t, currentIdx || 0);
        var pills = secs.map(function (sec, k) {
          var ER_SEC_EN={"रीज़निंग":"Reasoning","सामान्य जागरूकता":"General Awareness","मात्रात्मक योग्यता":"Quantitative Aptitude","अंग्रेज़ी":"English","गणित":"Maths","सामान्य ज्ञान":"General Knowledge","सामान्य विज्ञान":"General Science","संख्यात्मक योग्यता":"Numerical Ability","अंकगणित":"Arithmetic","विज्ञान":"Science","अंग्रेज़ी/हिंदी":"English/Hindi"};
          var full = ER_SEC_EN[sec.name] || erSecDisplayName(sec.name);
          /* Mobile strip (17 Dec 2026): chaaron section ek line mein
             poore dikhein, isliye pill par chhota naam, poora naam
             title/aria mein. Desktop par bhi yahi saaf chhota naam. */
          var short = full;
          if (/general awareness|general knowledge/i.test(full)) short = "GK";
          else if (/quantitative|numerical|arithmetic/i.test(full)) short = "Maths";
          else if (/reasoning/i.test(full)) short = "Reasoning";
          else if (/english/i.test(full) && /hindi/i.test(full)) short = "Eng/Hindi";
          else if (full.length > 13 && secs.length > 3) short = full.split(/[\s/&]+/)[0];
          return '<span class="section-pill' + (k === curSec ? ' is-current' : '') + '" data-sec="' + k + '" role="button" tabindex="0" title="' + esc(full) + '" aria-label="' + esc(full) + '">' + esc(short) + '</span>';
        }).join("");
        return '<div class="tb-sections">' +
          '<div><span class="sections-label">SECTIONS</span>' + pills +
          (t && t.sections && showSubmit !== false ? '<button class="yct-submit-sec" id="btn-submit-section" type="button">Submit Section</button>' : '') + '</div>' +
          '<div class="tb-sections-right">' +
            '<select class="view-select" id="player-lang" aria-label="भाषा चुनें / View in language"' + (langLock ? ' disabled' : '') + '>' + langOpts + '</select>' +
            ((window.session && window.session.mode === "hall") ? '' : '<select class="view-select" id="player-filter" aria-label="Filter questions">' + fOpts + '</select>') +
          '</div>' +
        '</div>';
      }
      function qpaperPlainHtml(t, lang) {
        var _qpSecs = getSections(t);
        var items = t.questions.map(function (q, qi) {
          var head = "";
          if (_qpSecs.length > 1) {
            for (var _k = 0; _k < _qpSecs.length; _k++) {
              if (_qpSecs[_k].from === qi) head = '<div class="qpaper-sec-head">' + esc(_qpSecs[_k].name) + ' <span class="num">(Q.' + (_qpSecs[_k].from + 1) + '–' + (_qpSecs[_k].to + 1) + ')</span></div>';
            }
          }
          return head + '<div class="qpaper-plain-item"><span class="num">Q.' + (qi + 1) + '</span> ' + qStemHtml(q, lang, t) + stemFigHtml(q, lang) + '</div>';
        }).join("");
        return '<div class="qpaper-plain"><h2>Question Paper</h2>' + items +
          '<div class="qpaper-back-row"><button class="cyan-btn" id="qpaper-back" type="button">Back</button></div></div>';
      }
      function attemptDateStr(ts) {
        if (!ts) return "";
        try {
          return new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
        } catch (e) { return ""; }
      }
      function donutHtml(parts, centreTop, centreSub) {
        var total = 0;
        parts.forEach(function (x) { total += Math.max(0, x.value); });
        var r = 52, circ = 2 * Math.PI * r, off = 0, circles = "";
        circles += '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="#edf1f6" stroke-width="17"/>';
        if (total > 0) {
          parts.forEach(function (x) {
            var v = Math.max(0, x.value);
            if (!v) return;
            var seg = circ * v / total;
            circles += '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + x.color + '" stroke-width="17" stroke-dasharray="' + seg + ' ' + (circ - seg) + '" stroke-dashoffset="' + (-off) + '"/>';
            off += seg;
          });
        }
        return '<div class="donut-box"><svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">' + circles + '</svg>' +
          '<div class="donut-centre"><b class="num">' + centreTop + '</b><span>' + centreSub + '</span></div></div>';
      }
      function resultMeta(r, t) {
        var effQ = r.effQ != null ? r.effQ : (r.correct + r.wrong + r.skipped);
        var attempted = r.correct + r.wrong;
        var pct = r.max > 0 ? Math.max(0, Math.min(100, Math.round(r.score / r.max * 100))) : 0;
        return { effQ: effQ, attempted: attempted, pct: pct };
      }
      function negLostOf(r, t) {
        if (!r || !t || r.mode !== "exam" || !r.wrong || !t.questions) return 0;
        var lost = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a !== -1 && a !== q.a) lost += (q.neg != null ? q.neg : (t.negEach || 0));
        });
        return Math.round(lost * 100) / 100;
      }
      function startWrongRetry(r, t) {
        var rt = wrongRetryTest(r, t);
        if (!rt) return;
        startTest(rt, "practice", null, r.lang === "en" ? "en" : "hi");
      }
      function startSkippedRetry(r, t) {
        var rt = skippedRetryTest(r, t);
        if (!rt) return;
        startTest(rt, "practice", null, r.lang === "en" ? "en" : "hi");
      }
      function skippedRetryBtnHtml(r, t) {
        var rt = skippedRetryTest(r, t);
        if (!rt) return "";
        return '<button class="outline-cyan-btn" id="btn-skipped-retry" type="button">' + _T('छूटे सवाल फिर से', 'Skipped Questions Again') + ' <span class="num">(' + rt.questions.length + ')</span></button>';
      }
      function bmResultBtnHtml(t) {
        var pid = (t && t.__srcId) || (t && t.id) || "";
        var n = pid ? ((bmLoad()[pid] || []).length) : 0;
        if (!n) return "";
        return '<button class="outline-cyan-btn" id="btn-bm-retry" type="button">' + TB_ICONS.bookmark + ' ' + _T('बुकमार्क वाले सवाल फिर से', 'Bookmarked Questions Again') + ' <span class="num">(' + n + ')</span></button>';
      }
      function nightToggle() { nightApply(nightSet(!nightGet())); }
      function erSpeakRateSet(r) {
        try { localStorage.setItem("erSpeakRate", String(r)); } catch (e) {}
      }
      function erSpeakToggle() {
        var b = document.getElementById("btn-speak");
        if (erSpeakBusy()) { erSpeakStop(); return; }
        var parts = [];
        var qt = document.querySelector(".player-page .q-text");
        if (qt && qt.textContent.trim()) parts.push(erSpeakNodeText(qt));
        document.querySelectorAll(".player-page .opt-row .opt-text, .player-page .opt .opt-text").forEach(function (el, idx) {
          var tx = erSpeakNodeText(el);
          if (tx) parts.push("विकल्प " + String.fromCharCode(65 + idx) + ". " + tx);
        });
        var sol = document.querySelector(".player-page .feedback .sol");
        if (sol) parts.push("हल। " + erSpeakNodeText(sol));
        if (!parts.length) return;
        erSpeakText(parts.join(". "), b);
      }
      function erSpeakPauseToggle() {
        if (!erSpeakBusy()) return;
        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          else window.speechSynthesis.pause();
        } catch (e) {}
        erSpeakPaint();
      }
      function bmHas(pid, qi) {
        if (!pid) return false;
        var m = bmLoad();
        return !!(m[pid] && m[pid].indexOf(qi) !== -1);
      }
      function bmToggle(pid, qi) {
        if (!pid) return false;
        var m = bmLoad();
        var a = m[pid] || [];
        var j = a.indexOf(qi);
        if (j === -1) { a.push(qi); a.sort(function (x, y) { return x - y; }); m[pid] = a; }
        else { a.splice(j, 1); if (a.length) m[pid] = a; else delete m[pid]; }
        bmSave(m);
        return j === -1;
      }
      function mistResultNoteHtml(r) {
        if (!r || !(r.wrong > 0)) return "";
        var c = mistCounts();
        return '<p class="card-sub" style="flex-basis:100%;margin-top:4px;">📓 ' + _T('इस टेस्ट के गलत सवाल तुम्हारी <b>गलती नोटबुक</b> में सहेज लिए गए (कुल ', 'Wrong questions of this test are saved in your <b>Mistake Notebook</b> (total ') + '<span class="num">' + c.total + '</span>' + _T(')।', ').') + '</p>';
      }
      function bmWorstSectionBtnHtml(t, worst) {
        if (!worst) return "";
        var pid = (t && t.__srcId) || (t && t.id) || "";
        var n = pid ? bmCountInPaperSection(pid, worst.sec) : 0;
        if (!n) return "";
        return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button class="outline-cyan-btn" type="button" data-bm-sec-drill="' + esc(pid) + '" data-bm-sec="' + encodeURIComponent(worst.sec.name) + '">' + TB_ICONS.bookmark + ' ' + esc(worst.sec.name) + ' के बुकमार्क फिर से <span class="num">(' + n + ')</span></button></div>';
      }
      function bmWorstChapterBtnHtml(worst) {
        if (!worst || !worst.key) return "";
        var n = bmCountInYctChapter(worst.key);
        if (!n) return "";
        return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button class="outline-cyan-btn" type="button" data-bm-ch-drill="' + esc(worst.key) + '">' + TB_ICONS.bookmark + ' ' + esc(worst.label) + ' के बुकमार्क फिर से <span class="num">(' + n + ')</span></button></div>';
      }
      function startSectionTest(examKey, secName) {
        erLoadTools(function (ok) {
          if (ok) startSectionTest(examKey, secName);
        });
      }
      function prevAttemptHtml(r) {
        var p = prevAttemptOf(r);
        if (!p) return "";
        var curPct = r.max > 0 ? Math.max(0, Math.min(100, Math.round(r.score / r.max * 100))) : 0;
        var prevPct = p.max > 0 ? Math.max(0, Math.min(100, Math.round(p.score / p.max * 100))) : 0;
        var dScore = Math.round((r.score - p.score) * 100) / 100;
        var dAcc = r.accuracy - p.accuracy;
        function deltaHtml(d, unit) {
          if (d > 0) return '<b class="num" style="color:#12a150;">\u25b2 +' + d + unit + '</b>';
          if (d < 0) return '<b class="num" style="color:#e23b3b;">\u25bc \u2212' + Math.abs(d) + unit + '</b>';
          return '<b class="num" style="color:#64748b;">= 0' + unit + '</b>';
        }
        var pDate = attemptDateStr(p.attemptedAt);
        return '<section class="tb-card prev-cmp" aria-label="पिछले attempt से तुलना">' +
          '<h2>\u092a\u093f\u091b\u0932\u0947 attempt \u0938\u0947 \u0924\u0941\u0932\u0928\u093e</h2>' +
          '<div class="prev-cmp-rows">' +
            '<div class="prev-cmp-row"><span>\u092a\u093f\u091b\u0932\u093e attempt' + (p.attemptNo ? ' <span class="num">#' + p.attemptNo + '</span>' : '') + (pDate ? ' \u00b7 ' + pDate : '') + '</span><span><span class="num">' + p.score + ' / ' + p.max + '</span> \u00b7 <span class="num">' + prevPct + '%</span> \u00b7 \u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940 <span class="num">' + p.accuracy + '%</span></span></div>' +
            '<div class="prev-cmp-row"><span>\u092f\u0939 attempt' + (r.attemptNo ? ' <span class="num">#' + r.attemptNo + '</span>' : '') + '</span><span><span class="num">' + r.score + ' / ' + r.max + '</span> \u00b7 <span class="num">' + curPct + '%</span> \u00b7 \u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940 <span class="num">' + r.accuracy + '%</span></span></div>' +
            '<div class="prev-cmp-row"><span>\u092c\u0926\u0932\u093e\u0935 (\u0938\u094d\u0915\u094b\u0930)</span><span>' + deltaHtml(dScore, '') + ' \u0905\u0902\u0915</span></div>' +
            '<div class="prev-cmp-row"><span>\u092c\u0926\u0932\u093e\u0935 (\u090f\u0915\u094d\u092f\u0942\u0930\u0947\u0938\u0940)</span><span>' + deltaHtml(dAcc, '%') + '</span></div>' +
          '</div>' +
          '<p class="card-sub" style="margin-top:8px;">\u0938\u093f\u0930\u094d\u092b\u093c \u0906\u092a\u0915\u0947 \u0905\u092a\u0928\u0947 attempts \u0938\u0947 \u2014 \u0907\u0938 \u091f\u0947\u0938\u094d\u091f \u0915\u093e \u092a\u093f\u091b\u0932\u093e attempt\u0964</p>' +
        '</section>';
      }
      function secTimerBannerHtml(s, t) {
        if (!s.secTimer) return "";
        var secs = secTimerSecs(t);
        if (!secs) return "";
        var sec = secs[s.secIdx] || secs[0];
        return '<div class="er-sec-banner" id="er-sec-banner" role="status">⏱️ <b>' +
          esc(sec.name) + '</b><span>सेक्शन <span class="num">' + (s.secIdx + 1) +
          '/' + secs.length + '</span></span><span>बचा समय <b class="num" id="er-sec-left">' +
          fmtTime(Math.max(0, s.secLeft || 0)) + '</b></span>' +
          '<span>समय खत्म होते ही अगला सेक्शन खुलेगा — वापस नहीं जा सकेंगे।</span>' +
          (s.secMsg ? '<span>' + esc(s.secMsg) + '</span>' : '') + '</div>';
      }
      function secQpaperHtml(s, t, lang) {
        var sec = secTimerRange(s, t);
        if (!sec) return qpaperPlainHtml(t, lang);
        var items = "";
        for (var qi = sec.from; qi <= sec.to && qi < t.questions.length; qi++) {
          items += '<div class="qpaper-plain-item"><span class="num">Q.' + (qi + 1) +
            '</span> ' + qStemHtml(t.questions[qi], lang, t) +
            stemFigHtml(t.questions[qi], lang) + '</div>';
        }
        return '<div class="qpaper-plain"><h2>Question Paper — ' + esc(sec.name) +
          '</h2><p class="lang-note">सेक्शन टाइमर मोड में सिर्फ़ चालू सेक्शन के सवाल दिखते हैं।</p>' +
          items + '<div class="qpaper-back-row"><button class="cyan-btn" id="qpaper-back" type="button">Back</button></div></div>';
      }
      function renderSolutions(r, t, keepScroll) {
        erLoadTools(function (ok) {
          if (ok) renderSolutions(r, t, keepScroll);
        });
      }
      function yctSubjectChapterCounts(examKey) {
        var bySub = {};
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch) return;
          if (!bySub[ch.kind]) bySub[ch.kind] = { subject: ch.subject, chapters: {}, tests: 0, questions: 0 };
          bySub[ch.kind].chapters[ch.chapter] = true;
          bySub[ch.kind].tests++;
          bySub[ch.kind].questions += c.questions.length;
        });
        var kinds = examKey && BOOK_SUBJECT_KINDS[examKey] ? BOOK_SUBJECT_KINDS[examKey]
          : ["phy", "che", "bio", "com", "env", "gk", "comp", "sscsel", "sscchsl", "sscmts", "upgk", "engphy", "engche", "engbio", "engcom", "engenv", "enggk", "engmaths", "rpf"];
        return kinds.filter(function (k) { return !!bySub[k]; }).map(function (k) {
          var b = bySub[k];
          return { kind: k, subject: b.subject, chapters: Object.keys(b.chapters).length, tests: b.tests, questions: b.questions };
        });
      }
      function yctSubjectChapterStats(kind) {
        var order = [], byCh = {};
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch || ch.kind !== kind) return;
          if (!byCh[ch.chapter]) { byCh[ch.chapter] = { key: ch.chapter, label: yctChapterLabel({ c: c }), tests: 0, questions: 0, attempted: 0, correct: 0 }; order.push(byCh[ch.chapter]); }
          byCh[ch.chapter].tests++;
          byCh[ch.chapter].questions += c.questions.length;
        });
        var latest = {};
        attempts.forEach(function (r) {
          if (!r.testId) return;
          var ch = yctChapterOfId(r.testId);
          if (!ch || ch.kind !== kind) return;
          if (!latest[r.testId] || (r.attemptedAt || 0) > (latest[r.testId].attemptedAt || 0)) latest[r.testId] = r;
        });
        Object.keys(latest).forEach(function (tid) {
          var r = latest[tid];
          var ch = yctChapterOfId(tid);
          if (!ch || !byCh[ch.chapter]) return;
          var b = byCh[ch.chapter];
          b.attempted += (r.correct + r.wrong);
          b.correct += r.correct;
        });
        var worst = null;
        order.forEach(function (b) {
          b.wrong = b.attempted - b.correct;
          b.acc = b.attempted ? Math.round(b.correct / b.attempted * 100) : null;
          if (b.wrong > 0 && (!worst || b.wrong > worst.wrong || (b.wrong === worst.wrong && (b.acc || 0) < (worst.acc || 0)))) worst = b;
        });
        return { chapters: order, worst: worst };
      }
      function bankPaperRow(it) {
        var c = it.c;
        var enParts = (c.en || "").split("·");
        var dateLine = enParts.length > 1 ? enParts.slice(1).join("·").trim() : "";
        /* paper row: real section breakup. Single-subject paper (CDS/NDA)
           mein sirf wahi subject; verified exams mein verified counts;
           mixed exams mein exam pattern counts (composition — सवाल
           मिले-जुले क्रम में हैं, order nahi); AFCAT mein koi breakup
           nahi (order/counts paper ke hisaab se badalte hain); galat
           size wale paper (PO Mains, ALP 69Q) mein bhi nahi. */
        var brHtml = "";
        var subj = paperSubjectName(c.id);
        if (subj) {
          brHtml = '<span class="sec-breakup">सेक्शन: <b>' + esc(subj) + '</b> · <span class="num">' + c.questions.length + '</span> सवाल</span>';
        } else if (examKeyOf(c.id) !== "afcat" && !isBookExam(examKeyOf(c.id))) {
          var bl = bankSectionsForKey(examKeyOf(c.id));
          var btot = 0;
          bl.forEach(function (s) { btot += s[1]; });
          if (bl.length && btot === c.questions.length) {
            brHtml = '<span class="sec-breakup">सेक्शन: ' + sectionBreakupText(bl) + (MIXED_EXAM_KEYS.indexOf(examKeyOf(c.id)) !== -1 ? ' · सवाल मिले-जुले क्रम में' : '') + '</span>';
          }
        }
        return '<div class="bank-row"><div class="bank-row-main"><b>' + esc(c.name) + '</b>' +
          '<span>' + (dateLine ? esc(dateLine) + ' · ' : '') + '<span class="num">' + c.questions.length + '</span> सवाल · <span class="num">' + (c.minutes || 10) + '</span> मिनट' + (c.negLabel ? ' · −' + esc(c.negLabel) + ' नेगेटिव' : ' · कोई नेगेटिव नहीं') + '</span>' + brHtml + '</div>' +
          '<div class="bank-row-actions"><button class="btn btn-primary btn-sm" type="button" data-pyq-bank-start="' + c.id + '">शुरू करो</button>' + '</div></div>';
      }

/* PYQ analysis poora data (13 Dec 2026 speed split): pehle
   app.js mein tha aur har page par parse hota tha. Ab test/tools
   ke saath lazy load hota hai; home ka section breakup app.js ke
   chhote PYQ_SECTIONS map se banta hai. */
var PYQ_ANALYSIS = {"generated":"2026-12-12","papers":1791,"questions":138609,"repeatedTotal":56,"newTests":21,"exams":[{"key":"ntpc","title":"RRB NTPC CBT-1","file":"rrb-ntpc.html","papers":108,"years":{"2026":4,"2025":104},"totalQ":10800,"effQ":10800,"qpp":"100","minutes":90,"neg":"1/3","sections":[["गणित",30],["रीज़निंग",30],["सामान्य जागरूकता",40]],"note":"","repeated":8,"mock":"pyqntpc-an-mock1","rep":null},{"key":"ycthin","title":"सामान्य विज्ञान (हिंदी)","file":"yct-hindi.html","papers":121,"years":{"2026":121},"totalQ":10973,"effQ":10973,"qpp":"28 / 77 / 78 / 80 / 81 / 83 / 84 / 86 / 87 / 89 / 90 / 91 / 92 / 93 / 94 / 95 / 96 / 97 / 98 / 99","minutes":90,"neg":"1/3","sections":[["भौतिकी",1822],["रसायन विज्ञान",1925],["जीव विज्ञान",2002],["कंप्यूटर",680],["पर्यावरण",502],["सामान्य ज्ञान",4042]],"note":"","repeated":0,"mock":null,"rep":null},{"key":"bookshin","title":"कंप्यूटर + SSC + UP GK (हिंदी)","file":"books-hindi.html","rep":null,"papers":147,"years":{},"totalQ":12684,"effQ":12684,"qpp":"11–104","minutes":"11–100","neg":"−1/3 / −1/4","sections":[["कंप्यूटर",6553],["SSC Selection Post",1604],["SSC CHSL Tier-I",1703],["SSC MTS/Havaldar",1530],["उत्तर प्रदेश सामान्य ज्ञान",1294]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"ycteng","title":"English Tests — Science, GK, Maths, RPF","file":"yct-english.html","rep":null,"papers":254,"years":{},"totalQ":21749,"effQ":21749,"qpp":"1–100","minutes":"1–100","neg":"−1/3","sections":[["Physics",2300],["Chemistry",2185],["Biology",2000],["Computer",739],["Environment",588],["General Knowledge",5491],["Mathematics",6646],["RPF Constable Practice",1800]],"repeated":0,"mock":null,"note":"Subject → Chapter → Part"},{"key":"reasoning","title":"तर्कशक्ति","file":"reasoning.html","rep":null,"papers":71,"years":{},"totalQ":5988,"effQ":5988,"qpp":"2–100","minutes":"10–60","neg":"−1/4","sections":[["सामान्य बुद्धिमत्ता एवं तर्कशक्ति",5988]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"pcsgs","title":"सामान्य अध्ययन (PCS)","file":"pcs-gs.html","rep":null,"papers":419,"years":{},"totalQ":25580,"effQ":25580,"qpp":"1–100","minutes":"1–100","neg":"−1/3","sections":[["सामान्य विज्ञान एवं प्रौद्योगिकी (PCS)",4910],["भारतीय संविधान एवं राजव्यवस्था (PCS)",2940],["भारतीय अर्थव्यवस्था, कृषि एवं जनसांख्यिकी (PCS)",1306],["भारतीय संविधान एवं राजव्यवस्था (UPSC)",1329],["भारत एवं विश्व का भूगोल",4568],["प्राचीन एवं मध्यकालीन भारत का इतिहास",3081],["आधुनिक भारत एवं राष्ट्रीय आंदोलन",3259],["भारतीय अर्थव्यवस्था एवं सामाजिक विकास (UPSC)",1542],["सामान्य विज्ञान एवं प्रौद्योगिकी (UPSC)",1665],["पर्यावरण एवं पारिस्थितिकी",980]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"secctl","title":"Section Controller","file":"section-controller.html","rep":null,"papers":15,"years":{},"totalQ":1500,"effQ":1500,"qpp":"100","minutes":"100","neg":"−1/3","sections":[["Section Controller Practice",1500]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"railsubj","title":"Railway Subject-wise Test","file":"railway-subject.html","rep":null,"papers":84,"years":{},"totalQ":6851,"effQ":6851,"qpp":"4–100","minutes":"4–120","neg":"−1/3","sections":[["NTPC तर्कशक्ति",2087],["JE Mechanical Stage-II",1054],["ECG Technician",1931],["Health & Malaria Inspector",1719],["ALP Basic Science & Engineering",60]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"upsi","title":"UP Police SI","file":"up-police-si.html","rep":null,"papers":203,"years":{},"totalQ":7471,"effQ":7471,"qpp":"25–50","minutes":"25–50","neg":"−1/4","sections":[["मूल विधि",1944],["सामान्य ज्ञान एवं संविधान",1733],["मानसिक अभिरुचि एवं तर्कशक्ति",1882],["संख्यात्मक एवं मानसिक योग्यता",1912]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"lekhpal","title":"लेखपाल","file":"lekhpal.html","rep":null,"papers":24,"years":{},"totalQ":2251,"effQ":2251,"qpp":"59–100","minutes":"59–100","neg":"−1/4","sections":[["लेखपाल मुख्य परीक्षा",2251]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"mppsc","title":"MPPSC","file":"mppsc.html","rep":null,"papers":13,"years":{},"totalQ":1008,"effQ":1008,"qpp":"34–100","minutes":"34–100","neg":"−2/3","sections":[["मध्य प्रदेश सामान्य अध्ययन",1008]],"repeated":0,"mock":null,"note":"विषय → अध्याय → भाग"},{"key":"alp","title":"RRB ALP CBT-1","file":"rrb-alp.html","papers":45,"years":{"2026":9,"2025":11,"2024":15,"2018":10},"totalQ":3369,"effQ":3369,"qpp":"75 (एक पेपर 69 सवाल)","minutes":60,"neg":"1/3","sections":[["गणित",20],["रीज़निंग",25],["सामान्य विज्ञान",20],["सामान्य जागरूकता",10]],"note":"","repeated":0,"mock":"pyq2026-an-mock1","rep":null},{"key":"cgl","title":"SSC CGL Tier 1","file":"ssc-cgl.html","papers":39,"years":{"2025":3,"2024":36},"totalQ":3900,"effQ":3900,"qpp":"100","minutes":60,"neg":"0.5","sections":[["सामान्य जागरूकता",25],["रीज़निंग",25],["मात्रात्मक योग्यता",25],["अंग्रेज़ी",25]],"note":"","repeated":2,"mock":"pyqcgl-an-mock1","rep":null},{"key":"chsl","title":"SSC CHSL Tier 1","file":"ssc-chsl.html","papers":39,"years":{"2025":3,"2024":36},"totalQ":3900,"effQ":3900,"qpp":"100","minutes":60,"neg":"0.5","sections":[["सामान्य जागरूकता",25],["रीज़निंग",25],["मात्रात्मक योग्यता",25],["अंग्रेज़ी",25]],"note":"","repeated":9,"mock":"pyqchsl-an-mock1","rep":null},{"key":"gd","title":"SSC GD Constable","file":"ssc-gd.html","papers":29,"years":{"2025":2,"2024":27},"totalQ":2320,"effQ":2320,"qpp":"80","minutes":60,"neg":"0.25","sections":[["रीज़निंग",20],["सामान्य ज्ञान",20],["गणित",20],["अंग्रेज़ी/हिंदी",20]],"note":"","repeated":33,"mock":"pyqgd-an-mock1","rep":"pyqgd-an-rep1"},{"key":"mts","title":"SSC MTS","file":"ssc-mts.html","papers":29,"years":{"2024":3,"2023":26},"totalQ":2610,"effQ":2610,"qpp":"90","minutes":90,"neg":"1 (Session II)","sections":[["संख्यात्मक योग्यता",20],["रीज़निंग",20],["सामान्य जागरूकता",25],["अंग्रेज़ी",25]],"note":"2 सत्र","repeated":1,"mock":"pyqmts-an-mock1","rep":null},{"key":"technician","title":"RRB Technician","file":"rrb-technician.html","papers":27,"years":{"2024":27},"totalQ":2700,"effQ":2700,"qpp":"100","minutes":90,"neg":"1/3","sections":[["गणित",25],["रीज़निंग",25],["सामान्य विज्ञान",40],["सामान्य जागरूकता",10]],"note":"","repeated":2,"mock":"pyqtechnician-an-mock1","rep":null},{"key":"rlypractice","title":"Railway Practice","file":"railway-practice.html","papers":12,"years":{},"totalQ":600,"effQ":600,"qpp":"50","minutes":45,"neg":"1/3","sections":[["Maths",50],["Reasoning",50],["GK/GS",50],["General Science",50]],"note":"","repeated":0,"mock":null,"rep":null},{"key":"afcat","title":"AFCAT","file":"afcat.html","papers":8,"years":{"2025":6,"2024":2},"totalQ":800,"effQ":800,"qpp":"100","minutes":120,"neg":"1","sections":[["सामान्य जागरूकता",25],["वर्बल",25],["संख्यात्मक योग्यता",18],["रीज़निंग",32]],"note":"","repeated":7,"mock":"pyqafcat-an-mock1","rep":null},{"key":"je","title":"RRB JE CBT-1","file":"rrb-je.html","papers":17,"years":{"2024":9,"2019":8},"totalQ":1700,"effQ":1700,"qpp":"100","minutes":90,"neg":"1/3","sections":[["गणित",30],["रीज़निंग",25],["सामान्य जागरूकता",15],["सामान्य विज्ञान",30]],"note":"","repeated":0,"mock":"pyqrrbje-an-mock1","rep":null},{"key":"rpfsi","title":"RPF SI","file":"rpf-si.html","papers":15,"years":{"2024":15},"totalQ":1800,"effQ":1800,"qpp":"120","minutes":90,"neg":"1/3","sections":[["अंकगणित",35],["रीज़निंग",35],["सामान्य जागरूकता",50]],"note":"","repeated":0,"mock":"pyqrpfsi-an-mock1","rep":null},{"key":"bpsc","title":"BPSC CCE Prelims","file":"bpsc.html","papers":13,"years":{"2025":1,"2024":1,"2023":2,"2022":1,"2021":1,"2019":1,"2018":2,"2017":1,"2015":1,"2011":1,"2008":1},"totalQ":1950,"effQ":1950,"qpp":"150","minutes":120,"neg":"नहीं है (नए पेपर में 1/3)","sections":[["सामान्य अध्ययन",150]],"note":"एक ही पेपर — 150 सवाल सामान्य अध्ययन के।","repeated":0,"mock":"pyqbpsc-an-mock1","rep":null},{"key":"cds","title":"CDS","file":"cds.html","papers":12,"years":{"2025":6,"2024":6},"totalQ":1360,"effQ":1360,"qpp":"120 / 120 / 100 (अलग पेपर)","minutes":120,"neg":"0.28","sections":[["अंग्रेज़ी",120],["सामान्य ज्ञान",120],["गणित",100]],"note":"तीन अलग पेपर — हर विषय का अपना पेपर।","repeated":0,"mock":"pyqcds-an-eng-mock1","rep":null},{"key":"ibpspo","title":"IBPS PO","file":"ibps-po.html","papers":11,"years":{"2025":4,"2024":7},"totalQ":1165,"effQ":1165,"qpp":"100 (Prelims; Mains 110/155)","minutes":60,"neg":"0.25","sections":[["अंग्रेज़ी",30],["मात्रात्मक योग्यता",35],["रीज़निंग",35]],"note":"Prelims + Mains","repeated":0,"mock":"pyqibpspo-an-mock1","rep":null},{"key":"nda","title":"NDA","file":"nda.html","papers":8,"years":{"2025":4,"2024":4},"totalQ":1080,"effQ":1080,"qpp":"120 / 150 (अलग पेपर)","minutes":150,"neg":"1.33","sections":[["गणित",120],["GAT",150]],"note":"दो अलग पेपर — गणित और GAT।","repeated":0,"mock":"pyqnda-an-maths-mock1","rep":null},{"key":"agniveer","title":"Agniveer Army GD","file":"agniveer.html","papers":2,"years":{"2025":1,"2024":1},"totalQ":100,"effQ":100,"qpp":"50","minutes":60,"neg":"0.5","sections":[["सामान्य ज्ञान",15],["विज्ञान",15],["गणित",15],["रीज़निंग",5]],"note":"","repeated":0,"mock":"pyqagniveer-an-mock1","rep":null},{"key":"ibps","title":"IBPS Clerk Prelims","file":"ibps-clerk.html","papers":3,"years":{"2025":3},"totalQ":300,"effQ":300,"qpp":"100","minutes":60,"neg":"0.25","sections":[["अंग्रेज़ी",30],["मात्रात्मक योग्यता",35],["रीज़निंग",35]],"note":"","repeated":0,"mock":"pyqibps-an-mock1","rep":null},{"key":"groupd","title":"RRB Group D","file":"rrb-groupd.html","papers":3,"years":{"2025":3},"totalQ":300,"effQ":300,"qpp":"100","minutes":90,"neg":"1/3","sections":[["गणित",25],["रीज़निंग",30],["सामान्य विज्ञान",25],["सामान्य जागरूकता",20]],"note":"","repeated":0,"mock":"pyqgroupd-an-mock1","rep":null}]};

      /* Speed split (13 Dec 2026): ye helper pehle app.js mein
         the, par inka bulawa sirf is file (player-shared) se
         aata hai — ab har page par parse nahi hote. */
      function origIdxSectionRows(t, r) {
        if (!t || !t.__origIdx || !t.__srcId) return null;
        if (getSections(t).length > 1) return null;
        var src = getTest(t.__srcId);
        if (!src || !src.questions) return null;
        var secs = getSections(src);
        if (!secs || secs.length < 2) return null;
        var rows = secs.map(function (sec) { return { sec: sec, st: { q: 0, attempted: 0, correct: 0, wrong: 0, skipped: 0, score: 0, acc: 0, time: 0 } }; });
        var any = false;
        t.__origIdx.forEach(function (orig, i) {
          var q = t.questions[i];
          if (!q || q.del) return;
          var k = -1;
          for (var j = 0; j < secs.length; j++) { if (orig >= secs[j].from && orig <= secs[j].to) { k = j; break; } }
          if (k < 0) return;
          any = true;
          var st = rows[k].st;
          st.q++;
          if (r.qTimes && r.qTimes[i]) st.time += r.qTimes[i];
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) { st.skipped++; return; }
          st.attempted++;
          if (erQOk(q, a)) { st.correct++; st.score += t.marksEach; }
          else { st.wrong++; if (r.mode === "exam") st.score -= (q.neg != null ? q.neg : t.negEach); }
        });
        if (!any) return null;
        rows = rows.filter(function (x) { return x.st.q > 0; });
        if (rows.length < 2) return null;
        rows.forEach(function (x) { x.st.score = Math.round(x.st.score * 100) / 100; x.st.acc = x.st.attempted ? Math.round(x.st.correct / x.st.attempted * 100) : 0; });
        return rows;
      }
      function skippedRetryTest(r, t) {
        if (!r || !t || !t.questions || !r.answers) return null;
        var idx = [];
        t.questions.forEach(function (q, i) {
          if (q.del) return;
          if (r.answers[i] === -1) idx.push(i);
        });
        if (!idx.length) return null;
        var qs = idx.map(function (i) { return t.questions[i]; });
        var orig = idx.map(function (i) { return (t.__origIdx ? t.__origIdx[i] : i); });
        var rt = Object.assign({}, t, {
          id: t.id + "-skipped",
          questions: qs,
          minutes: Math.max(5, qs.length),
          sections: drillSectionsFor(t, orig, "छूटे सवाल"),
          name: t.name + " — छूटे सवाल",
          retryOnly: true,
          __srcId: (t.__srcId || t.id),
          __origIdx: orig
        });
        if (t.__srcIds) rt.__srcIds = idx.map(function (i) { return t.__srcIds[i]; });
        return rt;
      }
      function wrongRetryTest(r, t) {
        var idx = [];
        t.questions.forEach(function (q, i) {
          if (q.del) return;
          if (r.answers && r.answers[i] !== -1 && r.answers[i] !== q.a) idx.push(i);
        });
        if (!idx.length) return null;
        var qs = idx.map(function (i) { return t.questions[i]; });
        var orig = idx.map(function (i) { return (t.__origIdx ? t.__origIdx[i] : i); });
        var rt = Object.assign({}, t, {
          id: t.id + "-wrong",
          questions: qs,
          minutes: Math.max(5, qs.length),
          sections: drillSectionsFor(t, orig, "गलत सवाल"),
          name: t.name + " — गलत सवाल",
          retryOnly: true,
          __srcId: (t.__srcId || t.id),
          __origIdx: orig
        });
        if (t.__srcIds) rt.__srcIds = idx.map(function (i) { return t.__srcIds[i]; });
        return rt;
      }
      function prevAttemptOf(r) {
        if (!r || typeof attempts === "undefined" || !attempts) return null;
        var idx = -1;
        for (var i = 0; i < attempts.length; i++) {
          if (attempts[i] === r || (attempts[i].testId === r.testId && attempts[i].attemptedAt === r.attemptedAt && attempts[i].attemptNo === r.attemptNo)) { idx = i; break; }
        }
        if (idx < 0) return null;
        for (var j = idx + 1; j < attempts.length; j++) {
          if (attempts[j].testId === r.testId) return attempts[j];
        }
        return null;
      }
      function bmCountInPaperSection(pid, sec) {
        var arr = (bmLoad()[pid] || []), n = 0;
        /* drill sections mein from/to drill coordinates hote hain —
           bookmark gin-ti ke liye source-paper wali range (srcFrom/
           srcTo) chahiye; aam sections mein wahi from/to hain. */
        var from = (sec.srcFrom != null ? sec.srcFrom : sec.from);
        var to = (sec.srcTo != null ? sec.srcTo : sec.to);
        arr.forEach(function (qi) { if (qi >= from && qi <= to) n++; });
        return n;
      }
      function maxSectionTime(t, r) {
        var secs = getSections(t);
        if (!secs || secs.length < 2) return null;
        var total = 0, maxT = -1, maxSec = null;
        secs.forEach(function (sec) {
          var tm = sectionStats(t, r, sec).time;
          total += tm;
          if (tm > maxT) { maxT = tm; maxSec = sec; }
        });
        if (total <= 0 || !maxSec) return null;
        return { sec: maxSec, time: maxT, total: total };
      }
      function qStemHtml(q, lang, t) {
        var enQ = qEn(q), hasEn = !!enQ;
        var qEnOnly = t.enOnly || !!q.enOnlyQ, qHiMissing = !!q.hiMissing;
        if (qHiMissing || qEnOnly) return esc(q.q);
        if (lang === "en" && hasEn) return esc(enQ);
        if (lang === "hi" || !hasEn) return esc(q.q);
        return bilingualHtml(q.q, enQ, "qp-en-inline");
      }
      function bmCountInYctChapter(chapterKey) {
        var m = bmLoad(), n = 0;
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch || ch.chapter !== chapterKey) return;
          n += (m[c.id] || []).length;
        });
        return n;
      }
      function figImgHtml(src, cls, alt) {
        return src ? '<img class="' + cls + '" loading="lazy" decoding="async" src="' + esc(src) + '" alt="' + esc(alt || "आकृति") + '">' : "";
      }
      function figSrcs(v) { return !v ? [] : (Array.isArray(v) ? v : [v]).filter(Boolean); }
      function nightSet(v) { try { localStorage.setItem("erNightMode", v ? "1" : "0"); } catch (e) {} return !!v; }

      /* Speed split (13 Dec 2026): detailed solution render,
         language helper, question-font aur 'sawal suno' —
         pehle app.js mein the, har page par parse hote the;
         bulawa sirf test/tools se aata hai. */
      /* ================= DETAILED SOLUTIONS (Hindi, step-by-step) ================= */
      function solStepsOf(eText) {
        var raw = String(eText || "").trim();
        if (!raw) return [];
        /* UI pehle hi sahi-uttar line aur Key Points heading
           dikhata hai; hal ke shuru ka wahi dohra prefix
           ("sahi uttar vikalp (C) hai. mukhya bindu:" /
           "The correct answer is option (C). Key Points:")
           hatao, taaki har hal saaf pehle asli kadam se
           shuru ho. Sirf shuru ka prefix, beech ka text nahi. */
        for (var pi = 0; pi < 3; pi++) {
          var before = raw;
          raw = raw.replace(/^(?:सही उत्तर(?:\s+विकल्प)?|The correct answer(?:\s+is\s+option)?|Correct [Aa]nswer)\s*[:：]?\s*(?:\([A-Ea-e]\)[^।.\n]{0,40}|[^।.\n]{0,30})[।.]\s*/, "");
          raw = raw.replace(/^(?:मुख्य बिंदु|Key Points)\s*[:：]\s*/, "");
          if (raw === before) break;
        }
        if (!raw) return [];
        var steps = [];
        raw.split(/\s*→\s*/).forEach(function (part) {
          part.split(/\s*;\s*/).forEach(function (seg) {
            seg.split(/।\s*/).forEach(function (s) {
              /* English solution ke vakya bhi alag step banein;
                 dashamlav (2.5) par nahi tootta */
              s.split(/\.\s+(?=[A-Z(])/).forEach(function (t) {
                t = t.trim().replace(/^[-•]\s+/, "").replace(/\.$/, "");
                if (t) steps.push(t);
              });
            });
          });
        });
        return steps;
      }
      /* erSolDetailed: "अतिरिक्त जानकारी:" / "Additional Information:"
         wala hissa Key Points se alag section mein dikhta hai */
      function solPartsOf(eText) {
        var raw = String(eText || "").trim();
        var m = raw.match(/(?:^|[।.;]\s*)(अतिरिक्त जानकारी|Additional Information|Additional info)\s*[:：]\s*/i);
        if (!m) return { main: raw, extra: "" };
        var idx = raw.indexOf(m[0]);
        return { main: raw.slice(0, idx).trim(), extra: raw.slice(idx + m[0].length).trim() };
      }
      function solExtraHtml(extraText, lang) {
        var steps = solStepsOf(extraText).filter(function (s) { return s.trim(); });
        if (!steps.length) return "";
        var head = lang === "en" ? "Additional Information" : "अतिरिक्त जानकारी";
        return '<div class="sol-extra"><h3 class="sol-subhead">' + head + '</h3>' +
          '<ul class="key-points">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul></div>';
      }

      function detailedSolHtml(q, hideAns, enExp, langMode) {
        var letters = ["A", "B", "C", "D", "E"];
        var opts = (q.o || []).map(function (o, oi) {
          return String(o || "").trim() ? o : optTextLabel(q, oi, "hi");
        });
        var enOpts = qEnOpts(q);
        var enMode = langMode === "en";
        langMode = enMode ? "en" : "hi";
        var both = false;
        var solParts = solPartsOf(q.e);
        var steps = solStepsOf(solParts.main);
        var enParts = enExp ? solPartsOf(enExp) : null;
        var enSteps = enParts ? solStepsOf(enParts.main).filter(function (s) { return s.trim(); }) : [];
        var hiSteps = erSolEnOnly(q) ? []
          : steps.filter(function (s) { return String(s || "").trim(); });
        var isCalc = /=/.test(q.e || "") && /[0-9]/.test(q.e || "");
        var html = '<div class="sol"><p style="margin:0 0 6px"><button class="tool-btn" type="button" data-er-speak-sol aria-label="' + (enMode ? "Listen to the solution" : "हल आवाज़ में सुनें") + '">' + (enMode ? "🔊 Listen" : "🔊 हल सुनो") + '</button></p>';
        if (!hideAns && !q.del) {
          if (enMode) {
            html += '<div class="sol-ans">The correct answer is (' + erAnsLetters(q) + ') ' +
              esc(enOpts && enOpts[q.a] ? enOpts[q.a] : opts[q.a]) + '</div>';
          } else {
            html += '<div class="sol-ans">सही उत्तर — विकल्प (' + erAnsLetters(q) + '): ' + esc(opts[q.a]) +
              (both && enOpts && enOpts[q.a] && !sameLangText(opts[q.a], enOpts[q.a])
                ? ' <span class="lang-slash" aria-hidden="true">/</span> <span class="sol-en-inline" lang="en">' + esc(enOpts[q.a]) + '</span>' : '') + '</div>';
          }
        }
        if (enMode && !enSteps.length && hiSteps.length)
          html += '<p class="lang-note">English solution is not available for this question — the Hindi solution is shown below.</p>';
        if (!enMode && !hiSteps.length && enSteps.length)
          html += '<p class="lang-note">इस सवाल का हिंदी हल उपलब्ध नहीं है — English हल नीचे दिखाया गया है।</p>';
        html += '<div class="sol-head">' + (both ? 'मुख्य बिंदु / Key Points' : (enMode && enSteps.length ? 'Key Points' : (enMode ? 'मुख्य बिंदु' : 'मुख्य बिंदु'))) +
          (enMode && enSteps.length ? (isCalc ? ' (step-by-step solution):' : ' (understand step by step):')
            : (isCalc ? ' (चरण-दर-चरण हल):' : ' (चरण-दर-चरण समझें):')) + '</div>';
        if (!steps.length) steps = [String(q.e || "")];
        html += '<ol class="sol-steps">';
        if (enMode && enSteps.length)
          enSteps.forEach(function (s) { html += '<li>' + esc(s) + '</li>'; });
        else if (both && enSteps.length) html += solPairStepsHtml(steps, enSteps);
        else steps.forEach(function (s) { html += '<li>' + esc(s) + '</li>'; });
        if (hiSteps.length === 1 && !q.del && !both && !enMode) {
          html += '<li>इसलिए सही उत्तर विकल्प (' + letters[q.a] + ') — “' + esc(opts[q.a]) + '” ही होगा।</li>';
        }
        html += '</ol>';
        var fm = String(q.e || "").match(/[^।;]*=[^।;]*/);
        if (fm && isCalc && !enMode) {
          html += '<div class="sol-note"><b>मुख्य गणना / नियम:</b> ' + esc(fm[0].trim()) + '</div>';
        }
        html += both ? solExtraBothHtml(solParts.extra, enParts.extra)
          : (enSteps.length && (enMode || !hiSteps.length)) ? solExtraHtml(enParts.extra, "en")
          : solExtraHtml(solParts.extra, "hi");
        if (enMode && enSteps.length && hiSteps.length && !sameLangText(q.e, enExp)) {
          html += '<div class="sol-head"><span class="en-chip">हिंदी</span>मुख्य बिंदु</div>' +
            '<ol class="sol-steps">' + hiSteps.map(function (s) {
              return '<li>' + esc(s) + '</li>';
            }).join("") + '</ol>' + solExtraHtml(solParts.extra, "hi");
        }
        if (langMode === "hi" && enSteps.length && hiSteps.length && !sameLangText(q.e, enExp)) {
          html += '<div class="sol-head"><span class="en-chip">EN</span>Key Points</div>' +
            '<ol class="sol-steps">' + enSteps.map(function (s) {
              return '<li>' + esc(s) + '</li>';
            }).join("") + '</ol>' + solExtraHtml(enParts.extra, "en");
        }
        html += enMode
          ? '<div class="sol-note"><b>Remember:</b> try solving it yourself first.</div>'
          : '<div class="sol-note"><b>याद रखें:</b> पहले स्वयं हल करें।</div>';
        html += '</div>';
        return html;
      }

      /* ---- language helpers: per-question English text lives on
         q_en / opts_en / e_en (older papers use the qe / oe / ee aliases) ---- */
      function qEn(q) { return q.q_en || q.qe || ""; }
      function qEnOpts(q) { return q.opts_en || q.oe || null; }
      function isFigPlaceholder(text) { return /^\[.*(चित्र|आकृति|Figure).*\]$/.test(String(text || "").trim()); }
      /* खाली विकल्प पर आकृति label (12 Dec 2026): आकृति वाले
         सवालों में विकल्प का text खाली होता था और button खाली
         दिखता था — अब विकल्प की आकृति का label दिखता है। */
      var ER_OPTFIX = 1;
      function optTextLabel(q, oi, lang) {
        var enOpts = qEnOpts(q);
        var text = (lang === "en" && enOpts && enOpts[oi]) ? enOpts[oi] : (q.o && q.o[oi]);
        if (isFigPlaceholder(text) || !String(text || "").trim())
          return lang === "en" ? "the figure in option " + ["A","B","C","D","E"][oi] : "विकल्प " + ["A","B","C","D","E"][oi] + " की आकृति";
        return text;
      }
      /* Bilingual (both) mode: English Hindi ke bagal mein hi, alag block
         mein nahi. Hindi/English ek jaise hon to ek hi baar dikhta hai.
         English-only sawal (jaise comprehension) mein Hindi field mein bhi
         wahi English text hota hai — use do column mein do baar mat dikhao. */
      function normLangText(x) {
        return String(x == null ? "" : x).replace(/\s+/g, " ").trim();
      }
      function sameLangText(a, b) {
        var x = normLangText(a), y = normLangText(b);
        return !x || !y || x === y;
      }
      function bilingualHtml(hi, en, enCls) {
        var h = String(hi == null ? "" : hi), e = String(en == null ? "" : en);
        if (sameLangText(h, e)) return esc(normLangText(h) ? h : e);
        return esc(h) + ' <span class="lang-slash" aria-hidden="true">/</span> ' +
          '<span class="' + enCls + '" lang="en">' + esc(e) + '</span>';
      }
      /* Both mode ka sawal-stem (11 Dec 2026, screenshot):
         Hindi / English ek hi line mein — do column nahi. Dono text
         ek jaise hon (ya ek khaali ho) to ek hi baar, bina slash.
         Bahut lamba passage ho to English naye paragraph mein
         "/ " se shuru hota hai, taaki padhna aasan rahe. */
      /* Both mode ke hal ke charan: har charan Hindi / English */
      function solPairStepsHtml(hiSteps, enSteps) {
        var n = Math.max(hiSteps.length, enSteps.length), out = [];
        for (var i = 0; i < n; i++) {
          out.push('<li>' + bilingualHtml(hiSteps[i] || "", enSteps[i] || "", "sol-en-inline") + '</li>');
        }
        return out.join("");
      }
      function solExtraBothHtml(hiExtra, enExtra) {
        var hiSteps = solStepsOf(hiExtra).filter(function (s) { return s.trim(); });
        var enSteps = solStepsOf(enExtra).filter(function (s) { return s.trim(); });
        if (!hiSteps.length && !enSteps.length) return "";
        if (!enSteps.length) return solExtraHtml(hiExtra, "hi");
        if (!hiSteps.length) return solExtraHtml(enExtra, "en");
        return '<div class="sol-extra"><h3 class="sol-subhead">अतिरिक्त जानकारी / Additional Information</h3>' +
          '<ul class="key-points">' + solPairStepsHtml(hiSteps, enSteps) + '</ul></div>';
      }

      /* Question font size: 0 chhota / 1 samanya / 2 bada — erQFont me save,
         test screen par A- / A+ button ya + / - key se badle. */
      function qFontGet() { try { var v = parseInt(localStorage.getItem("erQFont"), 10); return (v === 0 || v === 1 || v === 2) ? v : 1; } catch (e) { return 1; } }
      function qFontSet(v) { v = Math.max(0, Math.min(2, v)); try { localStorage.setItem("erQFont", String(v)); } catch (e) {} return v; }
      function qFontApply(v) {
        var pp = document.querySelector(".player-page");
        if (pp) pp.setAttribute("data-qfont", String(v));
        var d = document.getElementById("btn-font-dec"), u = document.getElementById("btn-font-inc");
        if (d) d.disabled = (v <= 0);
        if (u) u.disabled = (v >= 2);
      }
      function qFontStep(d) { qFontApply(qFontSet(qFontGet() + d)); }

      /* Sawal Suno (11 Dec 2026): dikh raha sawal + vikalp browser ki
         awaaz se sunao — accessibility / sun kar yaad karne ke liye. */
      /* Listen (12 Dec 2026): sawaal+vikalp+hal, Hindi/English
         alag awaaz, gati chunav yaad, pause/resume, lambe tukde. */
      var ER_SPEAK2 = 1;
      function erSpeakRateGet() {
        try {
          var r = parseFloat(localStorage.getItem("erSpeakRate"));
          if ([0.75, 1, 1.25, 1.5].indexOf(r) >= 0) return r;
        } catch (e) {}
        return 1;
      }
      function erSpeakBusy() {
        return !!(window.speechSynthesis &&
          (window.speechSynthesis.speaking || window.speechSynthesis.pending));
      }
      function erSpeakPaint() {
        var busy = erSpeakBusy();
        var paused = busy && window.speechSynthesis.paused;
        var b = document.getElementById("btn-speak");
        if (b) {
          b.classList.toggle("is-on", busy);
          b.textContent = busy ? "⏹️ बंद करें" : "🔊 Listen";
          b.setAttribute("aria-pressed", busy ? "true" : "false");
        }
        var p = document.getElementById("btn-speak-pause");
        if (p) {
          p.hidden = !busy;
          p.textContent = paused ? "▶️ Resume" : "⏸️ Stop";
          p.setAttribute("aria-pressed", paused ? "true" : "false");
        }
        document.querySelectorAll("[data-er-speak-sol]").forEach(function (x) {
          var on = busy && x.getAttribute("data-er-speak-on") === "1";
          x.classList.toggle("is-on", on);
          x.textContent = on ? "⏹️ बंद करें" : "🔊 हल सुनो";
        });
      }
      function erSpeakStop() {
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
        document.querySelectorAll("[data-er-speak-on]").forEach(function (x) {
          x.removeAttribute("data-er-speak-on");
        });
        erSpeakPaint();
      }
      function erSpeakChunks(text) {
        var clean = String(text || "").replace(/\s*\/\s*/g, ". ")
          .replace(/\s+/g, " ").trim();
        if (!clean) return [];
        var sents = clean.match(/[^।.!?]+[।.!?]+|[^।.!?]+$/g) || [clean];
        var out = [], cur = "";
        sents.forEach(function (sent) {
          sent = sent.trim();
          if (!sent) return;
          while (sent.length > 220) {
            var cut = sent.lastIndexOf(" ", 220);
            if (cut < 80) cut = 220;
            if (cur) { out.push(cur); cur = ""; }
            out.push(sent.slice(0, cut).trim());
            sent = sent.slice(cut).trim();
          }
          var sentHi = /[\u0900-\u097F]/.test(sent);
          var curHi = /[\u0900-\u097F]/.test(cur);
          if (cur && (sentHi !== curHi ||
              (cur + " " + sent).trim().length > 220)) {
            out.push(cur);
            cur = sent;
          } else {
            cur = (cur + " " + sent).trim();
          }
        });
        if (cur) out.push(cur);
        return out;
      }
      function erSpeakText(text, btn) {
        if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
          if (btn) { btn.disabled = true; btn.textContent = "🔊 आवाज़ उपलब्ध नहीं"; }
          return false;
        }
        var chunks = erSpeakChunks(text);
        if (!chunks.length) return false;
        window.speechSynthesis.cancel();
        document.querySelectorAll("[data-er-speak-on]").forEach(function (x) {
          x.removeAttribute("data-er-speak-on");
        });
        if (btn && btn.hasAttribute("data-er-speak-sol"))
          btn.setAttribute("data-er-speak-on", "1");
        var rate = erSpeakRateGet();
        chunks.forEach(function (chunk, ci) {
          var u = new SpeechSynthesisUtterance(chunk);
          u.lang = /[\u0900-\u097F]/.test(chunk) ? "hi-IN" : "en-IN";
          u.rate = rate;
          if (ci === chunks.length - 1) { u.onend = erSpeakStop; u.onerror = erSpeakStop; }
          window.speechSynthesis.speak(u);
        });
        erSpeakPaint();
        return true;
      }
      function erSpeakNodeText(node) {
        if (!node) return "";
        var clone = node.cloneNode(true);
        clone.querySelectorAll("button, .lang-slash").forEach(function (x) { x.remove(); });
        clone.querySelectorAll("p, li, div, h3, .sol-head, .sol-ans").forEach(function (x) {
          x.appendChild(document.createTextNode(". "));
        });
        return clone.textContent.trim();
      }
      function erSpeakSol(btn) {
        if (erSpeakBusy() && btn.getAttribute("data-er-speak-on") === "1") {
          erSpeakStop(); return;
        }
        var box = btn.closest(".sol, .sol-body, .feedback");
        erSpeakText(erSpeakNodeText(box), btn);
      }

      /* Speed split (13 Dec 2026): test engine (start,
         timer, pause, resume, finish, section-timer) —
         pehle app.js mein tha, har page par parse hota
         tha; bulawa sirf test khulne par aata hai.
         Full Screen app.js mein hi hai. */
      /* jawab badalne ka record: pehla jawab (firstAns) + kitni baar
         badla (changes) — analysis mein 'pehla andaza sahi tha ya
         badalna faydemand raha' dikhane ke liye. Sirf apna data. */
      function noteAnswerPick(s, i, oi) {
        if (!s.firstAns) s.firstAns = s.test.questions.map(function () { return -1; });
        if (!s.changes) s.changes = s.test.questions.map(function () { return 0; });
        if (s.firstAns[i] === -1) s.firstAns[i] = oi;
        else if (s.answers[i] !== -1 && s.answers[i] !== oi) s.changes[i]++;
      }
      /* pakka/andaaza (11 Dec 2026): har sawal par ek tap se batao
         jawab kitna pakka hai — result me "pakka par galat" aur
         "andaaza par sahi" alag dikhta hai. 1=pakka, 2=thoda shak,
         3=andaaza, 0=nahi bataya. Sirf apne attempt ke aankde. */
      var ER_CONF = 1;
      var CONF_LBL = { 1: "✅ Sure", 2: "🤔 Some Doubt", 3: "🎲 Guess" };
      var timerId = null;
      /* Screen Wake Lock (13 Dec 2026): test chalte samay phone ki
         screen apne aap na soye. Pause/finish/exit par chhoot jata
         hai; tab chhupne par browser khud chhod deta hai, wapas
         dikhne par phir lag jata hai. Support na ho to koi error
         nahi — test waise hi chalta hai. */
      var erWakeLock = null, erWakeWanted = false;
      function erWakeAcquire() {
        if (!erWakeWanted || erWakeLock) return;
        if (document.visibilityState !== "visible") return;
        try {
          if (!navigator.wakeLock || !navigator.wakeLock.request) return;
          navigator.wakeLock.request("screen").then(function (lock) {
            if (!erWakeWanted) { try { lock.release(); } catch (e) {} return; }
            erWakeLock = lock;
            lock.addEventListener("release", function () {
              if (erWakeLock === lock) erWakeLock = null;
            });
          }).catch(function () {});
        } catch (e) {}
      }
      function erWakeSet(on) {
        erWakeWanted = !!on;
        if (on) { erWakeAcquire(); return; }
        var lock = erWakeLock; erWakeLock = null;
        if (lock) { try { lock.release(); } catch (e) {} }
      }
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") erWakeAcquire();
      });
      function stopTimer() {
        if (timerId) { clearInterval(timerId); timerId = null; }
        erWakeSet(false);
      }

      /* resume diya ho to wahi sawal, jawab, marks, language aur bacha
         hua time lekar shuru karo — timer reset nahi hota */
      function startTest(t, mode, resume, lang) {
        if (findCat(t.id)) erSaveView({ v: "test", id: t.id });
        /* auto Full Screen: sirf user ke click (transient
           activation) par; page-load deep-link par nahi.
           userActivation na ho to bhi koshish karo. */
        try {
          var ua = navigator.userActivation;
          if (!ua || ua.isActive) enterFullScreenAuto();
        } catch (e) {}
        clearLastResult();
        setInstrMode(false);
        setPlayerMode(true);
        applyYctTheme(t.theme === "yct" || isYctPage());
        session = {
          test: t, mode: mode === "sectional" ? "exam" : mode,
          secTimer: false, secIdx: 0, secLeft: 0, secPer: 0, secMsg: "",
          palHidden: (function(){ try { return localStorage.getItem("erPalHidden") === "1"; } catch (e) { return false; } })(),
          current: resume ? resume.current : 0,
          lang: ((resume ? resume.lang : (t.langLock || lang)) === "en" ? "en" : "hi"),
          answers: resume ? resume.answers.slice() : t.questions.map(function () { return -1; }),
          marked: resume ? resume.marked.slice() : t.questions.map(function () { return false; }),
          checked: resume ? resume.checked.slice() : t.questions.map(function () { return false; }),
          visited: resume && resume.visited ? resume.visited.slice() : t.questions.map(function () { return false; }),
          qTimes: resume && resume.qTimes ? resume.qTimes.slice() : t.questions.map(function () { return 0; }),
          timeLeft: resume ? resume.timeLeft : t.minutes * 60,
          elapsed: resume ? resume.elapsed : 0, finished: false,
          paused: false,
          view: resume && resume.view ? resume.view : "q",
          filter: resume && resume.filter ? resume.filter : "all",
          rating: resume && resume.rating ? resume.rating : 0,
          reports: resume && resume.reports ? Object.assign({}, resume.reports) : {},
          elim: resume && resume.elim ? JSON.parse(JSON.stringify(resume.elim)) : {},
          rough: resume && resume.rough ? Object.assign({}, resume.rough) : {}, roughOpen: false,
          roughDraw: resume && resume.roughDraw ? JSON.parse(JSON.stringify(resume.roughDraw)) : {},
          roughTab: "text", roughTool: "pen", roughColor: 0, roughWidth: 6,
          hl: resume && resume.hl ? JSON.parse(JSON.stringify(resume.hl)) : {},
          calcOpen: false, calcDisp: "0", calcAcc: null, calcOp: null, calcFresh: true,
          firstAns: resume && resume.firstAns ? resume.firstAns.slice() : t.questions.map(function () { return -1; }),
          changes: resume && resume.changes ? resume.changes.slice() : t.questions.map(function () { return 0; }),
          conf: resume && resume.conf ? resume.conf.slice() : t.questions.map(function () { return 0; })
        };
        secTimerInit(session, t, resume, mode);
        saveProgress();
        renderQuestion();
        startTimer();
      }

      /* timer ek hi jagah se chale — Resume dabane par bhi yahi
         dobara chalaya jata hai, taaki timer ruka na reh jaye */
      function startTimer() {
        stopTimer();
        erWakeSet(true);
        var ticks = 0;
        /* wall-clock timer (13 Dec 2026): har tick 1 second maan-ne
           ke bajaye asal beeta samay Date.now() se naapo. Tab
           background mein jaye, screen so jaye ya browser interval
           throttle kare to bhi timer peeche nahi rehta — der se
           aaya tick poora samay ek saath ghata deta hai. Pause mein
           anchor aage badhta rehta hai, pause ka samay nahi katata. */
        var lastTick = Date.now();
        timerId = setInterval(function () {
          if (!session || session.finished) { stopTimer(); return; }
          var now = Date.now();
          if (session.paused) { lastTick = now; return; }
          var delta = Math.floor((now - lastTick) / 1000);
          if (delta < 1) return;
          lastTick += delta * 1000;
          var step = Math.min(delta, Math.max(1, session.timeLeft));
          session.timeLeft -= step; session.elapsed += step; ticks += step;
          if (session.view !== "qpaper" && session.qTimes[session.current] != null) session.qTimes[session.current] += step;
          var el = document.getElementById("timer-val");
          if (el) el.textContent = fmtHMS(Math.max(0, session.timeLeft));
          var fel = document.getElementById("footer-time-val");
          if (fel) fel.textContent = fmtClock(Math.max(0, session.timeLeft));
          erPacePaint(session);
          var qel = document.getElementById("q-time-val");
          if (qel) qel.textContent = fmtTime(session.qTimes[session.current] || 0);
          var tbox = document.getElementById("timer-box");
          if (tbox) { tbox.classList.toggle("warn", session.timeLeft <= 300 && session.timeLeft > 60 && session.test && session.test.minutes * 60 > 300); tbox.classList.toggle("low", session.timeLeft <= 60); }
          /* 5 minute bache: ek baar banner dikhao (shabd + rang, sirf rang
             nahi). Sirf lambe test par — kul samay 5 minute se zyada ho.
             Resume par bacha time 5 minute se kam ho to bhi dikhe. */
          if (session.secTimer) {
            session.secLeft -= step;
            var _sel = document.getElementById("er-sec-left");
            if (_sel) _sel.textContent = fmtTime(Math.max(0, session.secLeft));
            if (session.secLeft <= 0) {
              /* lambi der baad wapas aane par kai section ek saath
                 beete ho sakte hain — ek-ek karke band karo, har
                 section ka beeta samay agle se bhi ghatao; bacha
                 samay aage nahi judta (secTimerAdvance ka niyam). */
              while (session && !session.finished && session.secTimer && session.secLeft <= 0) {
                var over = -session.secLeft;
                var beforeIdx = session.secIdx;
                if (!secTimerAdvance(false)) break;
                if (session.finished || session.secIdx === beforeIdx) break;
                session.secLeft -= over;
              }
              return;
            }
          }
          if (!session.warnShown && !session.warnDismissed && session.timeLeft <= 300 && session.timeLeft > 0 && session.test && session.test.minutes * 60 > 300) { session.warnShown = true; renderQuestion(true); }
          if (session.timeLeft <= 0) { finishTest(true); }
          /* har second localStorage likhne se phone par tap atak sakta
             hai; jawab/navigation/pause/pagehide par turant save hota
             hai, timer wala save 5 second mein ek baar kaafi hai */
          else if (ticks % 5 === 0) { saveProgress(); }
        }, 1000);
      }

      /* Pause flow Testbook jaisa: Pause -> confirm modal -> paused
         modal (section summary + Tests/Resume Test). Confirm khulte
         hi countdown ruk jata hai, taaki sochne mein time na kate;
         Cancel par timer wahin se dobara chalta hai. */
      function pauseTest() {
        if (!session || session.finished || session.mode === "hall") return;
        session.paused = true;
        erWakeSet(false);
        saveProgress();
        var cm = document.getElementById("pause-confirm-modal");
        var pm = document.getElementById("pause-modal");
        if (pm) pm.hidden = true;
        if (cm) cm.hidden = false;
        var cb = document.getElementById("btn-pause-confirm");
        if (cb) cb.focus();
      }
      function confirmPauseTest() {
        if (!session || session.finished) return;
        session.paused = true;
        saveProgress();
        var cm = document.getElementById("pause-confirm-modal");
        var pm = document.getElementById("pause-modal");
        if (cm) cm.hidden = true;
        if (pm) pm.hidden = false;
        var rb = document.getElementById("btn-resume");
        if (rb) rb.focus();
      }
      function unpauseTest() {
        if (!session || session.finished) return;
        session.paused = false;
        var cm = document.getElementById("pause-confirm-modal");
        var pm = document.getElementById("pause-modal");
        if (cm) cm.hidden = true;
        if (pm) pm.hidden = true;
        saveProgress();
        startTimer();
      }
      /* paused modal ka 'Tests' button — progress save karke test
         list (home) par wapas; test Resume Tests se resume hoga */
      function exitPausedToTests() {
        if (!session) return;
        saveProgress();
        stopTimer();
        session = null;
        renderHome();
      }

      var resumeStarting = false;
      function resumeTest(testId) {
        if (!erRequireLogin(function () { resumeTest(testId); })) return;
        if (resumeStarting) return;
        var entry = findCat(testId);
        if (entry && !entryLoaded(entry) && getProgress(testId)) {
          closeDropdowns(); closeSidebar();
          withTestData(testId, function () { resumeTest(testId); });
          return;
        }
        var t = getTest(testId), p = getProgress(testId);
        if (!t) { renderHome(); return; }
        /* saved progress na mile (samay khatm/entry saaf ho gayi) to
           chup-chaap home par phenkne ke bajaye usi test ki
           instructions kholo — tap bekaar nahi jana chahiye */
        if (!p) { closeDropdowns(); closeSidebar(); renderInstructions(testId); return; }
        resumeStarting = true;
        try {
          closeDropdowns(); closeSidebar();
          startTest(t, p.mode, p);
        } finally {
          resumeStarting = false;
        }
      }

      /* ================= RESULT ================= */
      function finishTest(auto) {
        if (!session || session.finished) return;
        session.finished = true;
        stopTimer();
        clearProgress(session.test.id);
        var s = session, t = s.test;
        var correct = 0, wrong = 0, skipped = 0, penalty = 0;
        var grace = 0;
        t.questions.forEach(function (q, i) {
          if (q.del) { grace++; return; } /* nirast/adhura sawal: sabko poore ank */
          if (s.answers[i] === -1) skipped++;
          else if (erQOk(q, s.answers[i])) correct++;
          else { wrong++; penalty += (q.neg != null ? q.neg : t.negEach); }
        });
        var score = (correct + grace) * t.marksEach - (s.mode === "exam" || s.mode === "hall" ? penalty : 0);
        score = Math.round(score * 100) / 100;
        var maxScore = Math.round(t.questions.length * t.marksEach * 100) / 100;
        var attempted = correct + wrong;
        var accuracy = attempted ? Math.round(correct / attempted * 100) : 0;
        var attemptNo = 1;
        attempts.forEach(function (a) { if (a.testId === t.id) attemptNo++; });
        var result = {
          testId: t.id, name: t.name, en: t.en || "", mode: s.mode, lang: s.lang === "en" ? "en" : "hi", score: score, max: maxScore,
          correct: correct, wrong: wrong, skipped: skipped, accuracy: accuracy,
          timeUsed: s.elapsed, answers: s.answers.slice(), auto: auto,
          qTimes: (s.qTimes || []).slice(), marked: (s.marked || []).slice(),
          firstAns: (s.firstAns || []).slice(), changes: (s.changes || []).slice(), conf: (s.conf || []).slice(),
          totalQ: t.questions.length, effQ: t.questions.length,
          minutes: t.minutes, marksEach: t.marksEach, negLabel: t.negLabel,
          attemptedAt: Date.now(), attemptNo: attemptNo, rating: s.rating || 0,
          savedQs: {}, helpful: {}, reports: Object.assign({}, s.reports || {}), reattempt: {},
          rough: (function () { var o = {}; Object.keys(s.rough || {}).forEach(function (k) { if (s.rough[k]) o[k] = s.rough[k]; }); return o; })(),
          roughDraw: (function () { var o = {}; Object.keys(s.roughDraw || {}).forEach(function (k) { if (s.roughDraw[k] && s.roughDraw[k].length) o[k] = JSON.parse(JSON.stringify(s.roughDraw[k])); }); return o; })()
        };
        if (!t.retryOnly) { attempts.unshift(result); storeAttempts(); }
        if (t.dailyKey) recordDailyDone(t, result);
        recordMistakes(t, result); /* galat sawal Galti Notebook me (spaced revision) */ /* retry drill history mein save nahi hota — asli attempt ka record saaf rahe; warna reload par Attempted Tests se gayab ho jayega */
        renderResult(result, t);
        session = null;
      }

      /* सेक्शन टाइमर मोड (11 Dec 2026): हर सेक्शन का अलग बंधा समय —
         समय खत्म होते ही सेक्शन बंद, अगला अपने-आप, वापस नहीं,
         बचा समय आगे नहीं जुड़ता। अंदर mode "exam" ही रहता है। */
      var ER_SECTIONAL = 1;
      function secTimerSecs(t) {
        var secs = getSections(t);
        return (secs && secs.length >= 2) ? secs : null;
      }
      function secTimerPer(t) {
        var secs = secTimerSecs(t);
        if (!secs) return 0;
        return Math.max(60, Math.floor(t.minutes * 60 / secs.length));
      }
      function secTimerRange(s, t) {
        var secs = secTimerSecs(t);
        if (!secs || !s || !s.secTimer) return null;
        return secs[Math.max(0, Math.min(s.secIdx || 0, secs.length - 1))];
      }
      function secTimerInit(s, t, resume, mode) {
        if (mode !== "sectional" && !(resume && resume.secTimer)) return;
        var secs = secTimerSecs(t);
        if (!secs) return;
        s.secTimer = true;
        s.secPer = secTimerPer(t);
        s.secIdx = (resume && typeof resume.secIdx === "number")
          ? Math.max(0, Math.min(Math.floor(resume.secIdx), secs.length - 1)) : 0;
        s.secLeft = (resume && resume.secLeft > 0)
          ? Math.min(s.secPer, Math.floor(resume.secLeft)) : s.secPer;
        var sec = secs[s.secIdx];
        if (s.current < sec.from || s.current > sec.to) s.current = sec.from;
        s.view = "q";
      }
      function secTimerAdvance(manual) {
        var s = session;
        if (!s || s.finished || !s.secTimer) return false;
        var secs = secTimerSecs(s.test);
        if (!secs) return false;
        if (s.secIdx >= secs.length - 1) { finishTest(true); return true; }
        var band = secs[s.secIdx].name;
        s.secIdx++;
        s.secLeft = s.secPer;
        /* बचा समय आगे नहीं जुड़ता — कुल समय भी उतना ही रहता है */
        s.timeLeft = Math.min(s.timeLeft, s.secPer * (secs.length - s.secIdx));
        s.current = secs[s.secIdx].from;
        s.view = "q";
        s.secMsg = manual ? ("“" + band + "” सेक्शन बंद हो गया।")
          : ("समय खत्म — “" + band + "” सेक्शन बंद हो गया।");
        saveProgress();
        renderQuestion();
        return true;
      }

/* Question palette sheet click (13 Dec 2026 speed split):
   pehle app.js mein tha; palette sirf test screen par hai,
   isliye ab player-shared mein hai. */
document.addEventListener("click", function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
        if (t.closest("[data-pal-dots]")) {
          var page = document.querySelector(".player-page");
          if (page) {
            var hidden = page.classList.toggle("pal-hidden");
            if (window.session) window.session.palHidden = hidden;
            try { localStorage.setItem("erPalHidden", hidden ? "1" : "0"); } catch (err) {}
            var railD = document.querySelector('.palette-rail[aria-label="Question palette"]');
            if (railD && hidden) railD.classList.remove("sheet-open");
          }
          return;
        }
        if (t.closest("[data-pal-close]")) {
          var pageC = document.querySelector(".player-page");
          if (pageC) { pageC.classList.add("pal-hidden");
            if (window.session) window.session.palHidden = true;
            try { localStorage.setItem("erPalHidden", "1"); } catch (err) {} }
          var railC = document.querySelector('.palette-rail[aria-label="Question palette"]');
          if (railC) railC.classList.remove("sheet-open");
          var tglC = document.querySelector("[data-pal-toggle]");
          if (tglC) tglC.setAttribute("aria-expanded", "false");
          return;
        }
        var palTgl = t.closest("[data-pal-toggle]");
        if (palTgl) {
          var pageT = document.querySelector(".player-page");
          if (pageT && pageT.classList.contains("pal-hidden")) {
            pageT.classList.remove("pal-hidden");
            if (window.session) window.session.palHidden = false;
            try { localStorage.setItem("erPalHidden", "0"); } catch (err) {}
            palTgl.setAttribute("aria-expanded", "true");
            return;
          }
          var rail = document.querySelector('.palette-rail[aria-label="Question palette"]');
          if (rail) {
            var openSheet = rail.classList.toggle("sheet-open");
            palTgl.setAttribute("aria-expanded", openSheet ? "true" : "false");
          }
          return;
        }
        if (t.closest("[data-pal]")) {
          var rail2 = document.querySelector('.palette-rail[aria-label="Question palette"]');
          if (rail2) rail2.classList.remove("sheet-open");
        }
});
      /* Keyboard shortcuts — test screen (CBT-style): 1-5 / A-E option,
         ArrowRight/N agla sawal, ArrowLeft/P pichhla sawal,
         Home pehla / End aakhri sawal, M mark for
         review, X/Backspace clear response, +/- font size. Sirf test chal raha ho, q view ho,
         koi modal khula na ho aur focus kisi input me na ho tabhi. */
      document.addEventListener("keydown", function (e) {
        if (!session || session.finished || session.paused) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var tg = e.target;
        if (tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.tagName === "SELECT" || tg.isContentEditable)) return;
        if (tg && tg.closest && tg.closest(".calc-box")) return;
        if (document.querySelector(".modal-overlay:not([hidden])")) return;
        var s = session, t = s.test;
        if (!t || !t.questions || s.view !== "q") return;
        var i = s.current, q = t.questions[i], k = e.key, oi = -1;
        if (k >= "1" && k <= "9") oi = parseInt(k, 10) - 1;
        else if (/^[a-eA-E]$/.test(k)) oi = k.toLowerCase().charCodeAt(0) - 97;
        if (oi >= 0) {
          if (q && q.o && oi < q.o.length && !(s.mode === "practice" && s.checked[i])) {
            noteAnswerPick(s, i, oi);
            s.answers[i] = oi;
            if (s.mode === "practice") s.checked[i] = true;
            renderQuestion(true);
          }
          return;
        }
        if (k === "ArrowRight" || k === "n" || k === "N") {
          e.preventDefault();
          var _kSec = secTimerRange(s, t);
          if (_kSec && i >= _kSec.to) {
            if (s.secIdx < secTimerSecs(t).length - 1) secTimerAdvance(true);
            else showSubmitBox();
          }
          else if (i < t.questions.length - 1) { s.current++; s.view = "q"; renderQuestion(); }
          else showSubmitBox();
          return;
        }
        if (k === "Home" || k === "End") {
          e.preventDefault();
          var _kSec3 = secTimerRange(s, t);
          var _tgt = (k === "Home") ? (_kSec3 ? _kSec3.from : 0)
            : (_kSec3 ? _kSec3.to : t.questions.length - 1);
          if (_tgt !== i) { s.current = _tgt; s.view = "q"; renderQuestion(); }
          return;
        }
        if (k === "ArrowLeft" || k === "p" || k === "P") {
          e.preventDefault();
          var _kSec2 = secTimerRange(s, t);
          if (_kSec2 && i <= _kSec2.from) return;
          if (i > 0) { s.current--; s.view = "q"; renderQuestion(); }
          return;
        }
        if (k === "m" || k === "M") { s.marked[i] = !s.marked[i]; renderQuestion(true); return; }
        if (k === "x" || k === "X" || k === "Backspace") {
          e.preventDefault();
          s.answers[i] = -1;
          if (s.mode === "practice") s.checked[i] = false;
          renderQuestion(true);
        }
        if (k === "+" || k === "=") { if (typeof qFontStep === "function") qFontStep(1); return; }
        if (k === "-" || k === "_") { if (typeof qFontStep === "function") qFontStep(-1); return; }
      });


/* Hindi toote-shabd safai (17 Dec 2026 mobile run): kuch papers ke
   Hindi sawal/option mein PDF se aaye zero-width space shabd ko
   beech se tod dete hain (jaise "नि <ZWSP> ष्कर्ष", "के वल", "कु छ").
   Data files badle bina, dikhate samay keval player ke sawal/option/
   hal wale hisse mein ye toote tukde jode jaate hain. Timer, marks,
   button aur scoring par koi asar nahi. */
(function () {
  var JOIN = [
    [/([\u0900-\u097F])\s*\u200b\s*([\u0900-\u097F])/g, "$1$2"],
    [/\u200b/g, ""],
    [/के वल(?=[\s।,;:!?)\]]|$)/g, "केवल"],
    [/कु छ(?=[\s।,;:!?)\]]|$)/g, "कुछ"]
  ];
  function cleanText(s) {
    var out = s;
    for (var i = 0; i < JOIN.length; i++) out = out.replace(JOIN[i][0], JOIN[i][1]);
    return out;
  }
  function cleanRoot(root) {
    if (!root || root.nodeType !== 1) return;
    var scope = root.classList && root.classList.contains("player-page") ? root
      : (root.querySelector ? root.querySelector(".player-page") : null);
    if (!scope && root.closest) scope = root.closest(".player-page");
    if (!scope) return;
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest("script,style,.q-timer,.q-head-row,.player-footer,.tb-topbar,.tb-sections")) return NodeFilter.FILTER_REJECT;
        return /[\u200b]|के वल|कु छ/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) { var v = cleanText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
  }
  var queued = false;
  function queue() {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; cleanRoot(document.body); });
  }
  try {
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    queue();
  } catch (e) {}
})();
