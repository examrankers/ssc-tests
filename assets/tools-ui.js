/* ExamRankers tools code (12 Dec 2026 speed split 2).
   My Progress (dashboard), Study Plan (plan), सवाल खोज
   (qsearch) aur प्रश्न-पत्र प्रिंट — pehle ye sab assets/app.js
   mein tha aur har page par load hota tha. Ab pehli baar inmein
   se koi page khulne par hi load hota hai (erLoadTools).
   Naya sudhaar yahin karo; planLoad/planSave app.js mein bhi
   hain (diag ke liye), dono jagah ek jaisa rakho. */

      /* My Progress (11 Dec 2026): सारे अपने attempts जोड़कर
         Accuracy, score trend, कमज़ोर/मज़बूत क्षेत्र और अगला कदम।
         सिर्फ़ अपना डेटा — दूसरों का कोई आँकड़ा नहीं। */
      function _T(h, e) { return window.erUiLangPref === "en" ? e : h; }
      var ER_DASHBOARD = 1;
      var erDashRange = 0; /* 0 = सभी समय, 30 / 7 = दिन */
      function dashAttempts() {
        var list = (attempts || []).slice();
        if (erDashRange > 0) {
          var from = Date.now() - erDashRange * 86400000;
          list = list.filter(function (r) { return r.attemptedAt >= from; });
        }
        return list;
      }
      function dashGroupOf(r) {
        var cat = findCat(r.testId);
        if (cat) {
          var subj = customSubjectOf(cat);
          if (subj) {
            var ch = customChapterOf(cat);
            return { key: "s||" + subj + "||" + ch,
              label: subj + " — " + ch, drill: "subject||" + subj + "||" + ch };
          }
          var ek = examKeyOf(cat.id), title = ek;
          customExamList().forEach(function (e) {
            if (e.key === ek) title = e.title;
          });
          return { key: "e||" + ek, label: title, drill: "exam||" + ek };
        }
        return { key: "n||" + r.name, label: r.name, drill: "" };
      }
      function dashStats(list) {
        var st = { tests: list.length, correct: 0, wrong: 0, skipped: 0,
          time: 0, scorePctSum: 0, scoreN: 0, best: null, groups: {},
          modes: {} };
        list.forEach(function (r) {
          st.correct += r.correct || 0;
          st.wrong += r.wrong || 0;
          st.skipped += r.skipped || 0;
          st.time += r.timeUsed || 0;
          if (r.max > 0) {
            var pct = Math.round(r.score / r.max * 100);
            st.scorePctSum += pct; st.scoreN++;
            if (!st.best || pct > st.best.pct) st.best = { pct: pct, name: r.name };
          }
          var g = dashGroupOf(r);
          if (!st.groups[g.key]) st.groups[g.key] = { label: g.label,
            drill: g.drill, correct: 0, wrong: 0, tests: 0 };
          st.groups[g.key].correct += r.correct || 0;
          st.groups[g.key].wrong += r.wrong || 0;
          st.groups[g.key].tests++;
          var mk = r.mode || "exam";
          if (!st.modes[mk]) st.modes[mk] = { tests: 0, correct: 0, wrong: 0 };
          st.modes[mk].tests++;
          st.modes[mk].correct += r.correct || 0;
          st.modes[mk].wrong += r.wrong || 0;
        });
        st.done = st.correct + st.wrong;
        st.acc = st.done ? Math.round(st.correct * 100 / st.done) : 0;
        st.avgPct = st.scoreN ? Math.round(st.scorePctSum / st.scoreN) : 0;
        st.groupList = Object.keys(st.groups).map(function (k) {
          var g = st.groups[k];
          g.done = g.correct + g.wrong;
          g.acc = g.done ? Math.round(g.correct * 100 / g.done) : 0;
          return g;
        }).filter(function (g) { return g.done >= 5; });
        st.weak = st.groupList.slice().sort(function (a, b) {
          return a.acc - b.acc || b.wrong - a.wrong;
        }).slice(0, 8);
        st.strong = st.groupList.slice().sort(function (a, b) {
          return b.acc - a.acc || b.done - a.done;
        }).slice(0, 3);
        return st;
      }
      function dashBar(pct, color) {
        return '<div style="height:10px;border-radius:99px;background:var(--line);' +
          'overflow:hidden;margin:6px 0" role="progressbar" aria-valuenow="' + pct +
          '" aria-valuemin="0" aria-valuemax="100" aria-label="Accuracy ' + pct + '%">' +
          '<div style="height:100%;width:' + Math.max(0, Math.min(100, pct)) +
          '%;background:' + color + ';border-radius:99px"></div></div>';
      }
      function dashKpi(label, value) {
        return '<div style="flex:1 1 130px;border:1px solid var(--line);' +
          'border-radius:12px;padding:12px"><div style="color:var(--muted);' +
          'font-size:13px">' + label + '</div><div style="font-size:22px;' +
          'font-weight:800">' + value + '</div></div>';
      }
      function dashGroupRow(g, weak) {
        var color = g.acc >= 70 ? "#15803d" : (g.acc >= 45 ? "#b45309" : "#b91c1c");
        return '<div class="er-dash-row" style="padding:12px 0;' +
          'border-bottom:1px solid var(--line)">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;' +
          'justify-content:space-between"><div style="flex:1 1 220px;min-width:0">' +
          '<b>' + esc(g.label) + '</b><br><span class="num">' + g.tests +
          '</span> टेस्ट · सही <span class="num">' + g.correct +
          '</span> · गलत <span class="num">' + g.wrong +
          '</span> · Accuracy <b class="num">' + g.acc + '%</b></div>' +
          (weak && g.drill
            ? '<button type="button" class="btn btn-primary" data-dash-drill="' +
              esc(g.drill).replace(/"/g, "&quot;") + _T("\">Practice Test बनाओ</button>", "\">Create a Practice Test</button>")
            : '') + '</div>' + dashBar(g.acc, color) + '</div>';
      }

      /* Taiyaari Score / Exam Readiness (13 Dec 2026): bade
         mock-test sites jaisa ek saaf score, par sirf apne
         data se — dusre students se koi tulna nahi. Paanch
         hisse: Accuracy (35), sawal karne ki dar (15),
         lagataar abhyaas (20), revision ki haalat (15),
         hafte ke sawal (15). Galti notebook khaali ho to
         revision hissa ginati se bahar aur baaki hisso ka
         bhaar usi anupaat mein — nakli ank nahi. */
      function erReadinessHtml() {
        var all = (attempts || []).filter(function (r) { return r && r.attemptedAt; });
        if (!all.length) return "";
        var now = Date.now(), DAY = 86400000;
        var recent = all.filter(function (r) { return r.attemptedAt >= now - 30 * DAY; });
        var base = recent.length ? recent : all;
        var correct = 0, wrong = 0, skipped = 0;
        base.forEach(function (r) {
          correct += r.correct || 0; wrong += r.wrong || 0; skipped += r.skipped || 0;
        });
        var done = correct + wrong;
        if (!done) return "";
        var acc = Math.round(correct * 100 / done);
        var attemptRate = Math.round(done * 100 / Math.max(1, done + skipped));
        var days = {};
        all.forEach(function (r) {
          if (r.attemptedAt >= now - 14 * DAY) {
            var d = new Date(r.attemptedAt);
            days[d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate()] = 1;
          }
        });
        var activeDays = Object.keys(days).length;
        var consistency = Math.min(100, Math.round(activeDays * 100 / 10));
        var weekQ = 0;
        all.forEach(function (r) {
          if (r.attemptedAt >= now - 7 * DAY) weekQ += (r.correct || 0) + (r.wrong || 0);
        });
        var dailyGoal = 50;
        try {
          var g = JSON.parse(localStorage.getItem("erGoal") || "null");
          if (g && g.daily) dailyGoal = Math.max(10, Math.min(500, parseInt(g.daily, 10) || 50));
        } catch (e) {}
        var volume = Math.min(100, Math.round(weekQ * 100 / (dailyGoal * 7)));
        var parts = [
          { key: "acc", w: 35, pct: acc,
            label: _T("Accuracy", "Accuracy"),
            note: _T("पिछले 30 दिन: ", "Last 30 days: ") + correct + "/" + done,
            advice: _T("Accuracy सबसे कम है — कमज़ोर क्षेत्र का अभ्यास और गलती नोटबुक का रिवीजन पहले करो।",
                       "Accuracy is the weakest part — practise your weak areas and revise the Mistake Notebook first.") },
          { key: "rate", w: 15, pct: attemptRate,
            label: _T("सवाल करने की दर", "Attempt Rate"),
            note: _T("छूटे सवाल: ", "Skipped: ") + skipped,
            advice: _T("बहुत सवाल छूट रहे हैं — पहले आसान सवाल पूरे करो, कठिन सवाल अंत के लिए छोड़ो।",
                       "Many questions are being skipped — finish the easy ones first and leave hard ones for the end.") },
          { key: "cons", w: 20, pct: consistency,
            label: _T("लगातार अभ्यास", "Consistency"),
            note: _T("14 दिन में ", "Active ") + activeDays + _T(" दिन अभ्यास (10 दिन = पूरा अंक)", " of 14 days (10 days = full marks)"),
            advice: _T("अभ्यास में अंतर आ रहा है — रोज़ थोड़ा-थोड़ा टेस्ट देना लंबे अंतर से बेहतर है।",
                       "Practice has gaps — a little testing every day beats long breaks.") },
          { key: "vol", w: 15, pct: volume,
            label: _T("हफ़्ते के सवाल", "Weekly Questions"),
            note: _T("7 दिन में ", "Last 7 days: ") + weekQ + "/" + (dailyGoal * 7) + _T(" सवाल", " questions"),
            advice: _T("इस हफ़्ते सवाल कम हुए हैं — रोज़ का लक्ष्य पूरा करने के लिए एक छोटा टेस्ट और जोड़ो।",
                       "Question volume is low this week — add one short test a day to reach your daily goal.") }
        ];
        var mist = (typeof mistCounts === "function") ? mistCounts() : null;
        if (mist && mist.total > 0) {
          var rev = Math.round((mist.total - mist.due) * 100 / mist.total);
          parts.splice(3, 0, { key: "rev", w: 15, pct: rev,
            label: _T("रिवीजन की हालत", "Revision Health"),
            note: _T("गलती नोटबुक: ", "Mistake Notebook: ") + mist.due + "/" + mist.total + _T(" आज बाकी", " due today"),
            advice: _T("रिवीजन बाकी है — आज का रिवीजन पूरा करो, वही सवाल दोबारा गलत होने से बचेंगे।",
                       "Revision is pending — finish today's revision so the same questions do not go wrong again.") });
        }
        var wSum = 0, score = 0, weak = null;
        parts.forEach(function (x) {
          wSum += x.w; score += x.pct * x.w;
          if (!weak || x.pct < weak.pct) weak = x;
        });
        score = Math.round(score / wSum);
        var grade = score >= 80 ? _T("मज़बूत तैयारी", "Strong preparation")
          : score >= 60 ? _T("अच्छी तैयारी", "Good preparation")
          : score >= 40 ? _T("तैयारी बढ़ रही है", "Preparation is building up")
          : _T("शुरुआत का दौर", "Early stage");
        var color = score >= 60 ? "#15803d" : (score >= 40 ? "#b45309" : "#b91c1c");
        var rows = parts.map(function (x) {
          var c = x.pct >= 70 ? "#15803d" : (x.pct >= 45 ? "#b45309" : "#b91c1c");
          return '<div style="margin-top:12px"><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between">' +
            '<span><b>' + x.label + '</b> <span style="color:var(--muted)">(' + x.note + ')</span></span>' +
            '<b class="num">' + x.pct + '%</b></div>' + dashBar(x.pct, c) + '</div>';
        }).join("");
        return '<section class="tb-card" data-er-readiness="1" aria-label="' +
          _T("तैयारी स्कोर", "Exam Readiness Score") + '" style="margin-bottom:16px">' +
          '<h2>' + _T("🎯 तैयारी स्कोर", "🎯 Exam Readiness Score") + '</h2>' +
          '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:8px">' +
          '<div class="num" style="font-size:44px;font-weight:800;line-height:1;color:' + color + '">' + score +
          '<span style="font-size:20px;color:var(--muted)">/100</span></div>' +
          '<div style="flex:1;min-width:200px"><b>' + grade + '</b>' +
          '<p style="margin:4px 0 0;color:var(--muted)">' +
          _T("यह स्कोर केवल आपके अपने टेस्ट डेटा से है — किसी और से तुलना नहीं।",
             "This score uses only your own test data — no comparison with anyone else.") +
          '</p></div></div>' + rows +
          (weak && weak.pct < 70
            ? '<p style="margin-top:14px"><b>' + _T("सबसे पहले सुधारो: ", "Improve first: ") +
              weak.label + ' (' + weak.pct + '%)</b> — ' + weak.advice + '</p>'
            : '<p style="margin-top:14px">' +
              _T("सभी हिस्से अच्छे हैं — इसी लय को बनाए रखो।",
                 "Every part looks good — keep this rhythm going.") + '</p>') +
          '</section>';
      }
      function renderDashboard() {
        erSaveView({ v: "dashboard" });
        if (!erRequireLogin(function () { renderDashboard(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        var list = dashAttempts();
        var st = dashStats(list);
        var chips = [[0, "सभी समय"], [30, "30 दिन"], [7, "7 दिन"]].map(function (c) {
          return '<button type="button" class="er-cat-pill' +
            (erDashRange === c[0] ? " active" : "") + '" data-dash-range="' + c[0] +
            '" aria-pressed="' + (erDashRange === c[0] ? "true" : "false") + '">' +
            c[1] + '</button>';
        }).join("");
        var body;
        if (!list.length) {
          body = '<section class="tb-card" aria-label="My Progress">' +
            '<h2>My Progress</h2>' +
            '<p>इस समय में कोई टेस्ट नहीं दिया गया है। टेस्ट देने के बाद ' +
            'यहाँ Accuracy, कमज़ोर क्षेत्र और अगला कदम दिखेगा।</p>' +
            '<p><button class="btn btn-primary" type="button" data-dash-home>' +
            'टेस्ट सूची देखें</button></p></section>';
        } else {
          var trend = list.slice(0, 10).reverse();
          var maxPct = 1;
          trend.forEach(function (r) {
            if (r.max > 0) maxPct = Math.max(maxPct, Math.round(r.score / r.max * 100));
          });
          var trendHtml = '<div style="display:flex;align-items:end;gap:6px;' +
            'margin-top:10px">' + trend.map(function (r) {
              var pct = r.max > 0 ? Math.round(r.score / r.max * 100) : 0;
              var h = pct > 0 ? Math.max(8, Math.round(pct * 72 / maxPct)) : 3;
              var d = new Date(r.attemptedAt);
              var dl = d.getDate() + "/" + (d.getMonth() + 1);
              return '<div style="flex:1;text-align:center;min-width:0">' +
                '<div class="num" style="font-size:12px;font-weight:700">' + pct + '%</div>' +
                '<div role="img" aria-label="' + esc(r.name).replace(/"/g, "&quot;") +
                ': ' + pct + '%" style="height:' + h + 'px;margin:4px auto;width:70%;' +
                'max-width:36px;border-radius:5px 5px 0 0;background:var(--accent,#0e7490)"></div>' +
                '<div class="num" style="font-size:12px;color:var(--muted)">' + dl + '</div></div>';
            }).join("") + '</div>';
          var modeNames = { exam: "Exam mode", practice: "Practice mode", hall: "Exam Hall mode" };
          var modeHtml = Object.keys(st.modes).map(function (mk) {
            var m = st.modes[mk], md = m.correct + m.wrong;
            return '<p style="margin:6px 0"><b>' + (modeNames[mk] || mk) +
              '</b> · <span class="num">' + m.tests + '</span> टेस्ट · Accuracy ' +
              '<b class="num">' + (md ? Math.round(m.correct * 100 / md) : 0) + '%</b></p>';
          }).join("");
          var nextHtml = "";
          if (st.weak.length && st.weak[0].acc < 70) {
            var w0 = st.weak[0];
            nextHtml = '<section class="tb-card" aria-label="अगला कदम" ' +
              'style="margin-bottom:16px"><h2>अगला कदम</h2>' +
              '<p>सबसे कमज़ोर क्षेत्र <b>' + esc(w0.label) + '</b> है — Accuracy ' +
              '<b class="num">' + w0.acc + '%</b>। पहले इसी का अभ्यास करो।</p>' +
              (w0.drill ? '<p><button class="btn btn-primary" type="button" ' +
                'data-dash-drill="' + esc(w0.drill).replace(/"/g, "&quot;") +
                _T("\">इसी क्षेत्र का टेस्ट बनाओ</button></p>", "\">Create a test for this area</button></p>") : '') + '</section>';
          }
          body = erReadinessHtml() + nextHtml +
            '<section class="tb-card" aria-label="My Progress" style="margin-bottom:16px">' +
            '<h2>My Progress</h2>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">' +
            dashKpi("टेस्ट दिए", '<span class="num">' + st.tests + '</span>') +
            dashKpi("सवाल किए", '<span class="num">' + st.done + '</span>') +
            dashKpi("Accuracy", '<span class="num">' + st.acc + '%</span>') +
            dashKpi("औसत स्कोर", '<span class="num">' + st.avgPct + '%</span>') +
            dashKpi("सबसे अच्छा स्कोर", st.best
              ? '<span class="num">' + st.best.pct + '%</span>' : "—") +
            dashKpi(_T("छूटे सवाल", "Skipped Questions"), '<span class="num">' + st.skipped + '</span>') +
            dashKpi("कुल समय", '<span class="num">' + fmtClock(st.time) + '</span>') +
            dashKpi("औसत समय / सवाल", st.done
              ? '<span class="num">' + Math.round(st.time / st.done) + '</span> सेकंड' : "—") +
            '</div>' +
            (st.best ? '<p style="margin-top:10px">सबसे अच्छा टेस्ट: <b>' +
              esc(st.best.name) + '</b></p>' : '') +
            '<h3 style="margin-top:18px">पिछले टेस्टों का स्कोर</h3>' + trendHtml +
            '<h3 style="margin-top:18px">Mode के हिसाब से</h3>' + modeHtml +
            '</section>' +
            '<section class="tb-card" aria-label="कमज़ोर क्षेत्र" style="margin-bottom:16px">' +
            '<h2>कमज़ोर क्षेत्र</h2>' +
            (st.weak.length
              ? st.weak.map(function (g) { return dashGroupRow(g, true); }).join("")
              : '<p>अभी इतना डेटा नहीं है — कुछ टेस्ट और दो।</p>') + '</section>' +
            '<section class="tb-card" aria-label="मज़बूत क्षेत्र">' +
            '<h2>मज़बूत क्षेत्र</h2>' +
            (st.strong.length
              ? st.strong.map(function (g) { return dashGroupRow(g, false); }).join("")
              : '<p>अभी इतना डेटा नहीं है — कुछ टेस्ट और दो।</p>') + '</section>';
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-dash-back>← वापस जाएँ</button></p>' +
          '<div class="er-cat-pills" role="group" aria-label="समय चुनो" ' +
          'style="margin:10px 0 16px">' + chips + '</div>' + body + '</div>';
        window.scrollTo(0, 0);
      }
      function dashDrill(spec) {
        var parts = String(spec || "").split("||");
        var cfg = customCfgLoad();
        if (parts[0] === "subject" && parts[1]) {
          cfg.src = "subject"; cfg.subject = parts[1]; cfg.chapter = parts[2] || "";
        } else if (parts[0] === "exam" && parts[1]) {
          cfg.src = "exam"; cfg.exam = parts[1];
        } else return;
        erCustomError = "";
        customCfgSave();
        renderCustomBuilder();
      }
      /* Study Plan (11 Dec 2026): परीक्षा + दिन + रोज़ का समय
         चुनो, असली टेस्टों से दिन-वार योजना बनती है। सिर्फ़ अपना
         डेटा — दूसरों का कोई आँकड़ा नहीं। */
      var ER_PLAN = 1;
      var erPlanDraft = { exam: "", days: 15, per: 60 };
      function planLoad() {
        try {
          var p = JSON.parse(localStorage.getItem("erPlan") || "null");
          return (p && p.exam && Array.isArray(p.plan)) ? p : null;
        } catch (e) { return null; }
      }
      function planSave(p) {
        try {
          if (p) localStorage.setItem("erPlan", JSON.stringify(p));
          else localStorage.removeItem("erPlan");
        } catch (e) {}
      }
      function planDateStr(d) {
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
          "-" + String(d.getDate()).padStart(2, "0");
      }
      function planDayDate(start, i) {
        var p = String(start).split("-");
        var d = new Date(+p[0], +p[1] - 1, +p[2]);
        d.setDate(d.getDate() + i);
        return d;
      }
      function planTodayIdx(p) {
        var start = planDayDate(p.start, 0); start.setHours(0, 0, 0, 0);
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var i = Math.round((today - start) / 86400000);
        return Math.max(0, Math.min(p.plan.length - 1, i));
      }
      function planBuild(exam, days, per) {
        var doneIds = {};
        (attempts || []).forEach(function (r) { doneIds[r.testId] = 1; });
        var pool = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === exam;
        }).sort(function (a, b) {
          var da = doneIds[a.id] ? 1 : 0, db = doneIds[b.id] ? 1 : 0;
          if (da !== db) return da - db;
          return String(a.name).localeCompare(String(b.name), "hi");
        });
        var plan = [], idx = 0;
        for (var d = 0; d < days; d++) {
          if (days >= 7 && (d + 1) % 7 === 0) { plan.push([]); continue; }
          var day = [], used = 0;
          while (idx < pool.length && day.length < 4) {
            var c = pool[idx];
            var mins = c.minutes || 30;
            if (day.length && used + mins > per) break;
            day.push(c.id); used += mins; idx++;
            if (used >= per) break;
          }
          plan.push(day);
        }
        var title = exam;
        customExamList().forEach(function (e) {
          if (e.key === exam) title = e.title;
        });
        return { exam: exam, title: title, days: days, per: per,
          start: planDateStr(new Date()), plan: plan, done: {} };
      }
      function planIsDone(p, id) {
        if (p.done && p.done[id]) return true;
        return (attempts || []).some(function (r) { return r.testId === id; });
      }
      function planTestRow(p, id) {
        var c = findCat(id);
        if (!c) return "";
        var done = planIsDone(p, id);
        var q = c.__eff != null ? c.__eff : c.questions.length;
        return '<div class="er-plan-row" style="display:flex;flex-wrap:wrap;' +
          'gap:8px;align-items:center;justify-content:space-between;' +
          'padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0">' +
          (done ? "✓ " : "") + "<b>" + esc(c.name) + "</b><br>" +
          '<span class="num">' + q + "</span> सवाल · " +
          '<span class="num">' + (c.minutes || 30) + "</span> मिनट" +
          (done ? " · हो गया" : "") + "</div>" +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" data-plan-start="' +
          esc(id).replace(/"/g, "&quot;") + '">शुरू करो</button>' +
          '<button type="button" class="btn btn-ghost" data-plan-done="' +
          esc(id).replace(/"/g, "&quot;") + '" aria-pressed="' +
          (done ? "true" : "false") + '">' +
          (done ? "हो गया ✓" : "हो गया") + "</button></span></div>";
      }
      function planDayHtml(p, i, todayIdx) {
        var d = planDayDate(p.start, i);
        var label = "दिन " + (i + 1) + " · " + d.getDate() + "/" +
          (d.getMonth() + 1) + (i === todayIdx ? " · आज" : "");
        var ids = p.plan[i] || [];
        var inner;
        if (p.days >= 7 && (i + 1) % 7 === 0) {
          inner = "<p>दोहराव का दिन — नया टेस्ट नहीं। कमज़ोर क्षेत्र देखकर " +
            "उन्हीं का अभ्यास करो।</p>" +
            '<p><button type="button" class="btn btn-primary" data-dash-open>' +
            "My Progress देखो</button></p>";
        } else if (!ids.length) {
          inner = "<p>इस दिन के लिए टेस्ट नहीं बचा — हल्का दिन, पुराने " +
            "टेस्ट दोहरा लो।</p>";
        } else {
          inner = ids.map(function (id) { return planTestRow(p, id); }).join("");
        }
        return '<section class="tb-card er-plan-day" aria-label="' + label +
          '" style="margin-bottom:12px' +
          (i === todayIdx ? ";outline:2px solid var(--accent,#0e7490)" : "") +
          '"><h3 style="margin:0 0 6px">' + label + "</h3>" + inner + "</section>";
      }
      function renderPlan() {
        erSaveView({ v: "plan" });
        if (!erRequireLogin(function () { renderPlan(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        var p = planLoad();
        var body;
        if (!p) {
          var exams = customExamList();
          if (!erPlanDraft.exam && exams.length) erPlanDraft.exam = exams[0].key;
          var opts = exams.map(function (e) {
            return '<option value="' + esc(e.key).replace(/"/g, "&quot;") + '"' +
              (e.key === erPlanDraft.exam ? " selected" : "") + ">" +
              esc(e.title) + " (" + e.tests + " टेस्ट)</option>";
          }).join("");
          function chips(group, vals, cur, suffix) {
            return vals.map(function (v) {
              return '<button type="button" class="er-cat-pill' +
                (cur === v ? " active" : "") + '" data-plan-chip="' + group +
                ":" + v + '" aria-pressed="' + (cur === v ? "true" : "false") +
                '">' + v + suffix + "</button>";
            }).join("");
          }
          body = '<section class="tb-card" aria-label="Study Plan बनाओ">' +
            "<h2>Study Plan बनाओ</h2>" +
            "<p>परीक्षा, दिन और रोज़ का समय चुनो — रोज़ का काम तय हो जाएगा। " +
            "बिना दिए टेस्ट पहले आएँगे, हर सातवाँ दिन दोहराव का होगा।</p>" +
            '<label style="display:block;margin:14px 0 6px;font-weight:700" ' +
            'for="er-plan-exam">परीक्षा</label>' +
            '<select id="er-plan-exam" style="width:100%;padding:10px;' +
            'border-radius:10px;border:1px solid var(--line);' +
            'background:var(--card,#fff);color:inherit">' + opts + "</select>" +
            '<p style="margin:16px 0 6px;font-weight:700">कितने दिन</p>' +
            '<div class="er-cat-pills" role="group" aria-label="कितने दिन">' +
            chips("days", [7, 15, 30], erPlanDraft.days, " दिन") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">रोज़ कितना समय</p>' +
            '<div class="er-cat-pills" role="group" aria-label="रोज़ कितना समय">' +
            chips("per", [30, 60, 120], erPlanDraft.per, " मिनट") + "</div>" +
            '<p style="margin-top:18px"><button type="button" ' +
            'class="btn btn-primary" data-plan-create>योजना बनाओ</button></p>' +
            "</section>";
        } else {
          var todayIdx = planTodayIdx(p);
          var total = 0, doneN = 0;
          p.plan.forEach(function (ids) {
            ids.forEach(function (id) {
              total++; if (planIsDone(p, id)) doneN++;
            });
          });
          var pct = total ? Math.round(doneN * 100 / total) : 0;
          var order = [todayIdx];
          for (var i = 0; i < p.plan.length; i++) {
            if (i !== todayIdx) order.push(i);
          }
          body = '<section class="tb-card" aria-label="मेरी Study Plan" ' +
            'style="margin-bottom:16px"><h2>मेरी Study Plan</h2>' +
            "<p><b>" + esc(p.title) + "</b> · " + p.days + " दिन · रोज़ " +
            p.per + " मिनट · आज दिन " + (todayIdx + 1) + "</p>" +
            '<div style="height:10px;border-radius:99px;background:var(--line);' +
            'overflow:hidden;margin:8px 0" role="progressbar" aria-valuenow="' +
            pct + '" aria-valuemin="0" aria-valuemax="100" ' +
            'aria-label="योजना की Progress ' + pct + '%">' +
            '<div style="height:100%;width:' + pct +
            '%;background:var(--accent,#0e7490);border-radius:99px"></div></div>' +
            "<p>" + doneN + " / " + total + " टेस्ट हो गए (" + pct + "%)</p>" +
            '<p><button type="button" class="btn btn-ghost" data-plan-clear>' +
            "योजना बदलो</button></p></section>" +
            order.map(function (i) {
              return planDayHtml(p, i, todayIdx);
            }).join("");
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-plan-back>' +
          "← वापस जाएँ</button></p>" + body + "</div>";
        window.scrollTo(0, 0);
      }
      /* सवाल खोज (11 Dec 2026): परीक्षा चुनो, शब्द लिखो — उस परीक्षा
         के सभी Tests के सवालों में खोज। सूची assets/qs/<exam>.js से
         सिर्फ़ चुनी परीक्षा की आती है, पेज हल्का रहता है। */
      var ER_QSEARCH = 1;
      var erQsState = { exam: "cgl", q: "", sec: "", yr: "", sort: "", typ: "", mine: "", where: "", loading: {}, failed: {}, declined: {}, okData: {}, dl: {}, shown: 50, seq: 0 };
      function qsIndex(exam) { return window["__ER_QS_" + exam] || null; }
      /* खोज डेटा-समझदार (12 Dec 2026): Question List कई MB की है —
         आकार पहले दिखे, कम डेटा मोड में पुष्टि के बाद ही खुले,
         डाउनलोड की Progress और रद्द करने का बटन रहे। */
      var ER_QSDATA = 1;
      var QS_SIZES = {"rlypractice":145725,"afcat":1035719,"agniveer":82258,"alp":1821565,"bookshin":8328162,"bpsc":1453521,"cds":729746,"cgl":1536355,"chsl":1273298,"gd":1034491,"groupd":188484,"ibps":96118,"ibpspo":778922,"je":904544,"lekhpal":1621184,"mppsc":656875,"mts":1244358,"nda":577033,"ntpc":6014699,"pcsgs":19216678,"reasoning":3474158,"rpfsi":1060787,"secctl":927076,"technician":1387270,"upsi":4591014,"ycteng":12529961,"ycthin":7308422,"railsubj":5809830};
      function qsSize(key) { return QS_SIZES[key] || 0; }
      /* खोज सूची हिस्सों में (12 Dec 2026): बड़ी सूची छोटे हिस्सों
         में खुलती है — पहला हिस्सा आते ही result दिखने लगता है,
         बाकी हिस्से पीछे खुलते रहते हैं। रद्द करने पर खुले हिस्से
         बचे रहते हैं और दोबारा खोलने पर वहीं से आगे बढ़ता है। */
      var ER_QSPART = 1;
      var QS_PARTS = {"alp":3,"bookshin":10,"ntpc":8,"pcsgs":23,"reasoning":5,"upsi":6,"ycteng":15,"ycthin":9,"railsubj":7};
      function qsParts(key) { return QS_PARTS[key] || 1; }
      function qsComplete(key) {
        var idx = qsIndex(key);
        return !!idx && (!idx.parts || (idx.got || 1) >= idx.parts);
      }
      function qsPartUrl(key, p) {
        return qsParts(key) > 1
          ? "assets/qs/" + key + "-p" + p + ".js"
          : "assets/qs/" + key + ".js";
      }
      function qsRemainBytes(key) {
        if (qsComplete(key)) return 0;
        var idx = qsIndex(key), total = qsParts(key);
        var got = idx ? Math.min(idx.got || 1, total) : 0;
        return Math.round(qsSize(key) * (total - got) / total);
      }
      function qsFmtSize(b) {
        if (!b) return "";
        if (b >= 1048576)
          return (Math.round(b / 104857.6) / 10) + " MB";
        return Math.max(1, Math.round(b / 1024)) + " KB";
      }
      function qsLowData() {
        try {
          return !!(window.erLowDataOn && window.erLowDataOn());
        } catch (e) { return false; }
      }
      function qsEtaText(bytes) {
        try {
          var c = navigator.connection;
          if (c && c.downlink) {
            var sec = bytes * 8 / (c.downlink * 1e6);
            if (sec >= 90)
              return "लगभग " + Math.ceil(sec / 60) +
                " मिनट लग सकते हैं।";
            if (sec >= 8)
              return "लगभग " + Math.ceil(sec) +
                " सेकंड लग सकते हैं।";
          }
        } catch (e) {}
        return "";
      }
      function qsDataGate(key) {
        var bytes = qsSize(key);
        if (!bytes || bytes < 262144) return true;
        if (erQsState.okData[key] || erQsState.okData.__all)
          return true;
        if (!qsLowData()) return true;
        var msg = "कम डेटा मोड चालू है।\n\n\"" + qsExamTitle(key) +
          "\" की Question List लगभग " + qsFmtSize(bytes) + " की है। " +
          qsEtaText(bytes) + "\n\nफिर भी खोलें?";
        if (window.confirm(msg)) {
          erQsState.okData[key] = 1;
          delete erQsState.declined[key];
          return true;
        }
        erQsState.declined[key] = 1;
        return false;
      }
      function qsDlBar(pct) {
        return '<span style="display:inline-block;vertical-align:middle;' +
          'width:150px;max-width:45%;height:10px;border:1px solid ' +
          'var(--line,#ccc);border-radius:6px;overflow:hidden">' +
          '<span style="display:block;height:100%;width:' + pct +
          '%;background:#0c7a43"></span></span>';
      }
      function qsDlHtml() {
        var all = erQsState.exam === "__all";
        var exams = customExamList().filter(function (e) {
          return all || e.key === erQsState.exam;
        });
        var loaded = exams.filter(function (e) {
          return qsComplete(e.key);
        });
        var remain = exams.reduce(function (a, e) {
          return a + qsRemainBytes(e.key);
        }, 0);
        var active = Object.keys(erQsState.dl).filter(function (k) {
          return all || k === erQsState.exam;
        });
        if (active.length) {
          var k = active[0], d = erQsState.dl[k];
          return '<p style="margin:6px 0">Question List खुल रही है — ' +
            esc(qsExamTitle(k)) +
            (d.parts > 1
              ? ' · हिस्सा <b class="num">' + d.part + "/" +
                d.parts + "</b>"
              : "") +
            " · " + qsDlBar(d.pct || 0) +
            ' <b class="num">' + (d.pct || 0) + "%</b>" +
            (qsSize(k)
              ? ' <span class="num">(' + qsFmtSize(d.got || 0) +
                " / " + qsFmtSize(qsSize(k)) + ")</span>"
              : "") +
            ' <button type="button" class="btn btn-ghost" ' +
            'data-qs-cancel="' + esc(k) + '">रद्द करो</button></p>';
        }
        var declinedKey = all
          ? (erQsState.declined.__all ? "__all" : "")
          : (erQsState.declined[erQsState.exam]
              ? erQsState.exam : "");
        if (declinedKey && remain) {
          return '<p style="margin:6px 0"><b>Question List नहीं खोली ' +
            "गई</b> — लगभग " + qsFmtSize(remain) +
            " डेटा लगेगा। " + qsEtaText(remain) +
            ' <button type="button" class="btn btn-primary" ' +
            'data-qs-force="' + esc(declinedKey) +
            '">फिर भी खोलो</button></p>';
        }
        if (!remain && exams.length) {
          return '<p style="margin:6px 0">✓ Question List तैयार है — ' +
            "दोबारा डेटा नहीं लगेगा।</p>";
        }
        if (remain) {
          return '<p style="margin:6px 0">' +
            (all
              ? "<b class=\"num\">" + loaded.length + "/" +
                exams.length + "</b> परीक्षा की सूची तैयार है। " +
                "बाकी सूची लगभग " + qsFmtSize(remain) + " की है।"
              : "इस परीक्षा की Question List लगभग " +
                qsFmtSize(remain) + " की है।") +
            (qsLowData()
              ? " कम डेटा मोड चालू है — खोलने से पहले पूछा जाएगा।"
              : "") + "</p>";
        }
        return "";
      }
      function qsDlPaint() {
        var el = document.getElementById("er-qs-dl");
        if (el) el.innerHTML = qsDlHtml();
      }
      function qsForceLoad(key) {
        if (key === "__all") {
          erQsState.okData.__all = 1;
          delete erQsState.declined.__all;
          qsDlPaint(); qsPaintResults();
          if (erQsState.q.trim().length >= 2) qsLoadAll();
          else qsLoadAll();
          return;
        }
        erQsState.okData[key] = 1;
        delete erQsState.declined[key];
        delete erQsState.failed[key];
        qsDlPaint(); qsPaintResults();
        qsLoad(key, function () { qsDlPaint(); qsPaintResults(); },
          function () { qsPaintResults(); });
      }
      function qsCancelLoad(key) {
        var d = erQsState.dl[key];
        erQsState.declined[key] = 1;
        if (erQsState.exam === "__all") {
          erQsState.seq++;
          erQsState.declined.__all = 1;
        }
        if (d && d.xhr) {
          try { d.xhr.abort(); } catch (e) {}
        }
        qsDlPaint(); qsPaintResults();
      }

      function qsLoad(exam, cb, onPart) {
        if (qsComplete(exam)) { cb(true); return; }
        if (erQsState.loading[exam]) {
          erQsState.loading[exam].push({ cb: cb, onPart: onPart });
          return;
        }
        if (erQsState.exam !== "__all" && !qsDataGate(exam)) {
          qsDlPaint(); cb(false); return;
        }
        erQsState.loading[exam] = [{ cb: cb, onPart: onPart }];
        var finished = false;
        var totalParts = qsParts(exam);
        function done(ok) {
          if (finished) return;
          finished = true;
          var q = erQsState.loading[exam] || [];
          delete erQsState.loading[exam];
          delete erQsState.dl[exam];
          if (!ok && !erQsState.declined[exam])
            erQsState.failed[exam] = 1;
          qsDlPaint();
          q.forEach(function (f) { f.cb(ok); });
        }
        function partDone(p) {
          var idx = qsIndex(exam);
          var got = idx ? (idx.got || 1) : 0;
          if (!idx || got < p) { done(false); return; }
          var q = erQsState.loading[exam] || [];
          qsDlPaint();
          q.forEach(function (f) { if (f.onPart) f.onPart(); });
          if (p >= totalParts) { done(true); return; }
          loadPart(p + 1);
        }
        function fallback(p) {
          if (finished) return;
          var s = document.createElement("script");
          s.src = qsPartUrl(exam, p);
          s.onload = function () { partDone(p); };
          s.onerror = function () { done(false); };
          document.head.appendChild(s);
        }
        function loadPart(p) {
          if (finished) return;
          try {
            var xhr = new XMLHttpRequest();
            var baseGot = Math.round(
              qsSize(exam) * (p - 1) / totalParts);
            erQsState.dl[exam] = { xhr: xhr, pct: Math.round(
              (p - 1) * 100 / totalParts), got: baseGot,
              part: p, parts: totalParts };
            xhr.open("GET", qsPartUrl(exam, p), true);
            xhr.onprogress = function (ev) {
              var d = erQsState.dl[exam];
              if (!d) return;
              d.got = baseGot + (ev.loaded || 0);
              var total = qsSize(exam);
              d.pct = total
                ? Math.min(99, Math.round(d.got * 100 / total)) : 0;
              qsDlPaint();
            };
            xhr.onload = function () {
              if (xhr.status >= 200 && xhr.status < 300) {
                try { (0, eval)(xhr.responseText); } catch (e) {}
                var idx = qsIndex(exam);
                if (idx && (idx.got || 1) >= p) { partDone(p); return; }
              }
              fallback(p);
            };
            xhr.onerror = function () { fallback(p); };
            xhr.onabort = function () { done(false); };
            xhr.send();
            qsDlPaint();
          } catch (e) { fallback(p); }
        }
        var cur = qsIndex(exam);
        loadPart(cur ? Math.min((cur.got || 1) + 1, totalParts) : 1);
      }
      function qsHighlight(text, terms) {
        var out = esc(text);
        terms.forEach(function (term) {
          if (!term) return;
          var low = out.toLowerCase(), at = low.indexOf(term);
          if (at < 0) return;
          out = out.slice(0, at) + "<mark>" +
            out.slice(at, at + term.length) + "</mark>" +
            out.slice(at + term.length);
        });
        return out;
      }
      var ER_QSALL = 1;
      function qsExamTitle(key) {
        var list = customExamList();
        for (var i = 0; i < list.length; i++) {
          if (list[i].key === key) return list[i].title;
        }
        return key;
      }
      function qsLoadAll() {
        var remainKeys = customExamList().map(function (e) {
          return e.key;
        }).filter(function (k) {
          return !qsComplete(k) && !erQsState.failed[k];
        });
        var remainBytes = remainKeys.reduce(function (a, k) {
          return a + qsRemainBytes(k);
        }, 0);
        if (remainBytes >= 262144 && !erQsState.okData.__all &&
            qsLowData()) {
          var msg = "कम डेटा मोड चालू है।\n\nसभी परीक्षाओं की " +
            "Question List लगभग " + qsFmtSize(remainBytes) +
            " की है। " + qsEtaText(remainBytes) +
            "\n\nफिर भी खोलें?";
          if (!window.confirm(msg)) {
            erQsState.declined.__all = 1;
            qsDlPaint(); qsPaintResults();
            return;
          }
          erQsState.okData.__all = 1;
          delete erQsState.declined.__all;
        }
        var seq = ++erQsState.seq;
        var keys = customExamList().map(function (e) { return e.key; });
        var i = 0;
        function next() {
          if (seq !== erQsState.seq || erQsState.exam !== "__all") return;
          if (i >= keys.length) { qsPaintResults(); return; }
          var key = keys[i++];
          if (qsComplete(key) || erQsState.failed[key]) {
            next(); return;
          }
          qsLoad(key, function () { qsPaintResults(); next(); },
            function () { qsPaintResults(); });
        }
        next();
      }
      /* खंड छँटाई (12 Dec 2026): har hit ka asal khand */
      var ER_QSSEC = 1;
      var qsSecCache = {};
      function qsSecOf(testId, qi) {
        var secs = qsSecCache[testId];
        if (!secs) {
          var cat = findCat(testId);
          secs = [];
          if (cat) {
            var list = getSections(cat);
            if (list.length > 1 || (list[0] && list[0].name !== "Test")) secs = list;
            else {
              var subj = paperSubjectName(cat.id) || customSubjectOf(cat);
              if (subj) secs = [{ name: subj, from: 0, to: 1e9 }];
            }
          }
          qsSecCache[testId] = secs;
        }
        for (var i = 0; i < secs.length; i++)
          if (qi >= secs[i].from && qi <= secs[i].to) return secs[i].name;
        return "बिना खंड";
      }
      /* साल छँटाई (12 Dec 2026): har hit ka asal paper saal */
      var ER_QSYR = 1;
      var qsYrCache = {};
      function qsYrOf(testId) {
        if (!(testId in qsYrCache)) {
          var cat = findCat(testId);
          qsYrCache[testId] = cat ? (paperYear(cat) || 0) : 0;
        }
        return qsYrCache[testId];
      }
      /* खोज से Practice Test (12 Dec 2026) */
      var ER_QSPRAC = 1;
      function qsStartPractice(n) {
        var pool = (erQsState.viewHits || []).slice();
        if (pool.length < 5) return;
        customShuffle(pool);
        pool.sort(function (a, b) {
          var ca = findCat(a.testId), cb = findCat(b.testId);
          var ha = ca && ca.questions && ca.questions[0] ? 0 : 1;
          var hb = cb && cb.questions && cb.questions[0] ? 0 : 1;
          return ha - hb;
        });
        var want = Math.min(n, pool.length);
        showTestLoading({ name: "खोज अभ्यास बन रहा है" });
        var collected = [], seenQ = {}, loadedSrc = {}, loads = 0, i = 0;
        function finish() {
          if (collected.length < 5) { renderQSearch(); return; }
          var groups = {}, groupOrder = [];
          collected.forEach(function (it) {
            if (!groups[it.sec]) { groups[it.sec] = []; groupOrder.push(it.sec); }
            groups[it.sec].push(it.q);
          });
          var qs = [], sections = [];
          groupOrder.forEach(function (sec) {
            var from = qs.length;
            groups[sec].forEach(function (q) { qs.push(q); });
            sections.push({ name: sec, from: from, to: qs.length - 1 });
          });
          var word = String(erQsState.q || "").trim();
          var test = {
            id: "qs-practice-" + Date.now(),
            name: "खोज अभ्यास" + (word ? " — " + word : ""),
            en: "Search Practice" + (word ? " · " + word : ""),
            questions: qs,
            minutes: qs.length,
            marksEach: 1,
            negEach: 0,
            negLabel: "0",
            sections: sections,
            retryOnly: true,
            __opts: qs.map(function (q) {
              return String((q.o && q.o.length) || 4);
            }).join("")
          };
          startTest(test, "practice", null, "both");
        }
        function next() {
          if (!document.getElementById("tb-loading")) return;
          if (collected.length >= want || i >= pool.length) {
            finish(); return;
          }
          var h = pool[i++];
          var cat0 = findCat(h.testId);
          var fresh = !(cat0 && cat0.questions && cat0.questions[0]);
          if (fresh && !loadedSrc[h.testId] && loads >= 25) {
            next(); return;
          }
          ensureTestData(h.testId, function (ok) {
            if (fresh && !loadedSrc[h.testId]) {
              loadedSrc[h.testId] = 1; loads++;
            }
            if (ok) {
              var cat = findCat(h.testId);
              var q = cat && cat.questions ? cat.questions[h.qi] : null;
              if (q && !q.del && !q.unv && q.o && q.o.length >= 2 &&
                  typeof q.a === "number" && q.a >= 0 &&
                  q.a < q.o.length) {
                var key = String(q.q || "").replace(/\s+/g, " ")
                  .trim().slice(0, 140);
                if (!seenQ[key]) {
                  seenQ[key] = 1;
                  collected.push({ q: q, sec: h.sec });
                }
              }
            }
            next();
          });
        }
        next();
      }
      /* सहेजी खोज + हाल की खोज + क्रम (12 Dec 2026) */
      var ER_QSSAVED = 1;
      function qsListLoad(key) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (!Array.isArray(s)) return [];
          return s.filter(function (x) {
            return x && typeof x.q === "string" && x.q.trim().length >= 2;
          }).map(function (x) {
            return { q: String(x.q).slice(0, 80),
              exam: String(x.exam || "cgl"),
              sec: String(x.sec || ""), yr: String(x.yr || ""),
              typ: String(x.typ || ""),
              mine: String(x.mine || ""),
              where: String(x.where || "") };
          });
        } catch (e) { return []; }
      }
      function qsListSave(key, list) {
        try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
      }
      function qsCurrentItem() {
        return { q: String(erQsState.q || "").trim().slice(0, 80),
          exam: erQsState.exam, sec: erQsState.sec || "",
          yr: erQsState.yr || "", typ: erQsState.typ || "",
          mine: erQsState.mine || "",
          where: erQsState.where || "" };
      }
      function qsSameItem(a, b) {
        return a.q === b.q && a.exam === b.exam &&
          a.sec === b.sec && a.yr === b.yr &&
          (a.typ || "") === (b.typ || "") &&
          (a.mine || "") === (b.mine || "") &&
          (a.where || "") === (b.where || "");
      }
      function qsIsSaved() {
        var cur = qsCurrentItem();
        return qsListLoad("erQsSaved").some(function (x) {
          return qsSameItem(x, cur);
        });
      }
      function qsSaveCurrent() {
        var cur = qsCurrentItem();
        if (cur.q.length < 2) return;
        var list = qsListLoad("erQsSaved").filter(function (x) {
          return !qsSameItem(x, cur);
        });
        list.unshift(cur);
        qsListSave("erQsSaved", list.slice(0, 20));
      }
      function qsRecordRecent() {
        var cur = qsCurrentItem();
        if (cur.q.length < 2) return;
        var list = qsListLoad("erQsRecent").filter(function (x) {
          return !qsSameItem(x, cur);
        });
        list.unshift(cur);
        qsListSave("erQsRecent", list.slice(0, 10));
        qsPaintSaved();
      }
      var qsRecentTimer = null;
      function qsRecordSoon() {
        clearTimeout(qsRecentTimer);
        var q = String(erQsState.q || "").trim();
        if (q.length < 2) return;
        qsRecentTimer = setTimeout(function () {
          if (String(erQsState.q || "").trim() === q &&
              (erQsState.viewHits || []).length) qsRecordRecent();
        }, 1500);
      }
      function qsItemLabel(x) {
        var bits = [x.q];
        if (x.exam && x.exam !== "__all") bits.push(qsExamTitle(x.exam));
        else if (x.exam === "__all") bits.push("सभी परीक्षा");
        if (x.sec) bits.push(x.sec);
        if (x.yr) bits.push(x.yr === "0" ? "बिना साल" : x.yr);
        if (x.typ && qsTypeLabel(x.typ)) bits.push(qsTypeLabel(x.typ));
        if (x.mine && qsMineLabel(x.mine)) bits.push(qsMineLabel(x.mine));
        if (x.where && qsWhereLabel(x.where)) bits.push(qsWhereLabel(x.where));
        return bits.join(" · ");
      }
      function qsSavedHtml() {
        var saved = qsListLoad("erQsSaved");
        var recent = qsListLoad("erQsRecent");
        var html = "";
        if (saved.length) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>सहेजी खोज:</b>' +
            saved.map(function (x, i) {
              return '<span style="display:inline-flex;gap:2px">' +
                '<button type="button" class="er-sf-chip" ' +
                'data-qs-saved="' + i + '">' + esc(qsItemLabel(x)) +
                '</button><button type="button" class="er-sf-chip" ' +
                'data-qs-saved-del="' + i + '" aria-label="सहेजी खोज ' +
                'हटाएँ: ' + esc(x.q).replace(/"/g, "&quot;") +
                '" title="हटाएँ">×</button></span>';
            }).join("") + "</p>";
        }
        if (recent.length) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>हाल की खोज:</b>' +
            recent.map(function (x, i) {
              return '<button type="button" class="er-sf-chip" ' +
                'data-qs-recent="' + i + '">' + esc(qsItemLabel(x)) +
                "</button>";
            }).join("") +
            '<button type="button" class="er-sf-chip" ' +
            'data-qs-recent-clear>साफ़ करो</button></p>';
        }
        return html;
      }
      function qsPaintSaved() {
        var box = document.getElementById("er-qs-saved");
        if (box) box.innerHTML = qsSavedHtml();
      }
      function qsQlen(h) {
        return h.r[2].length +
          (h.r[3] && h.r[3] !== h.r[2] ? h.r[3].length + 3 : 0);
      }
      function qsApplyItem(x) {
        if (!x) return;
        erQsState.exam = x.exam || "cgl";
        erQsState.q = x.q;
        erQsState.sec = x.sec || "";
        erQsState.yr = x.yr || "";
        erQsState.typ = x.typ || "";
        erQsState.mine = x.mine || "";
        erQsState.where = x.where || "";
        erQsState.shown = 50;
        erQsState.seq++;
        renderQSearch();
      }
      /* सवाल के प्रकार की छँटाई (12 Dec 2026) */
      var ER_QSTYPE = 1;
      var QS_TYPES = [
        ["fig", "चित्र वाला", /चित्र|आकृति|छवि|figure|diagram/i],
        ["table", "तालिका/ग्राफ वाला",
         /तालिका|सारणी|ग्राफ|चार्ट|table|graph|chart/i],
        ["match", "मिलान वाला",
         /मिलान|सुमेलित|सही जोड़ी|match the|matching/i],
        ["stmt", "कथन-निष्कर्ष",
         /कथन|निष्कर्ष|तर्क|धारणा|statement|conclusion|argument|assumption/i],
        ["fill", "रिक्त स्थान",
         /रिक्त स्थान|_{2,}|\.{3,}|fill in the blank/i],
        ["calc", "गणना वाला",
         /प्रतिशत|औसत|अनुपात|ब्याज|लाभ|हानि|percent|average|ratio|interest|profit|loss/i],
        ["order", "क्रम वाला",
         /क्रम में लग|क्रमबद्ध|कालक्रम|arrange|chronolog/i],
        ["code", "कूट/श्रृंखला",
         /कूट|श्रृंखला|अनुक्रम|code language|number series|letter series|sequence/i],
        ["odd", "विषम/अलग",
         /विषम|odd one|odd-one|अलग है|भिन्न है/i],
        ["neg", "नहीं/गलत वाला",
         /नहीं है|नहीं हैं|गलत है|असत्य|not correct|incorrect/i]
      ];
      function qsTypeLabel(key) {
        for (var i = 0; i < QS_TYPES.length; i++)
          if (QS_TYPES[i][0] === key) return QS_TYPES[i][1];
        return "";
      }
      function qsTypesOf(h) {
        if (!h.typs) {
          var t = h.r[2] + " " + (h.r[3] || "");
          h.typs = QS_TYPES.filter(function (x) {
            return x[2].test(t);
          }).map(function (x) { return x[0]; });
        }
        return h.typs;
      }
      function qsHasType(h, key) {
        return !key || qsTypesOf(h).indexOf(key) >= 0;
      }
      /* खोज में मेरी स्थिति (12 Dec 2026) */
      var ER_QSMINE = 1;
      var QS_MINE = [
        ["wrong", "मेरे गलत"],
        ["saved", "सहेजे हुए"],
        ["skipped", "छोड़े हुए"],
        ["done", "किए हुए टेस्ट"],
        ["fresh", "बिना किए टेस्ट"]
      ];
      function qsMineLabel(key) {
        for (var i = 0; i < QS_MINE.length; i++)
          if (QS_MINE[i][0] === key) return QS_MINE[i][1];
        return "";
      }
      function qsMineMaps() {
        var bm = (typeof bmLoad === "function") ? bmLoad() : {};
        var mist = (typeof mistLoad === "function") ? mistLoad() : {};
        var latest = {};
        (attempts || []).forEach(function (a) {
          if (a && a.testId && !latest[a.testId]) latest[a.testId] = a;
        });
        return { bm: bm, mist: mist, latest: latest,
          has: Object.keys(bm).length || Object.keys(mist).length ||
            Object.keys(latest).length };
      }
      function qsMineStatus(h, maps) {
        if (!h.mst) {
          var tid = h.idx.tests[h.r[0]], qi = h.r[1];
          var att = maps.latest[tid] || null;
          h.mst = {
            wrong: !!(maps.mist[tid] && maps.mist[tid][qi] != null),
            saved: Array.isArray(maps.bm[tid]) &&
              maps.bm[tid].indexOf(qi) >= 0,
            skipped: !!(att && Array.isArray(att.answers) &&
              att.answers[qi] === -1),
            done: !!att,
            fresh: !att
          };
        }
        return h.mst;
      }
      function qsMineOk(h, key, maps) {
        return !key || !!qsMineStatus(h, maps)[key];
      }
      function qsMineBadges(h, maps) {
        var s = qsMineStatus(h, maps), out = "";
        if (s.wrong) out += " · <b>गलत किया था</b>";
        if (s.saved) out += " · <b>सहेजा हुआ</b>";
        if (s.skipped) out += " · <b>छोड़ा था</b>";
        return out;
      }
      /* खोज विकल्पों में भी (12 Dec 2026) */
      var ER_QSOPT = 1;
      /* खोज सूची पूरी + हल के शब्दों से खोज (12 Dec 2026): सभी
         परीक्षाओं की सूची है; हल का शब्द लिखने से भी सवाल मिलता
         है और result पर "हल में मिला" दिखता है। */
      var ER_QSFIX = 1;
      var QS_WHERE = [
        ["q", "सवाल में मिला"],
        ["opt", "विकल्प में मिला"],
        ["sol", "हल में मिला"]
      ];
      function qsWhereLabel(key) {
        for (var i = 0; i < QS_WHERE.length; i++)
          if (QS_WHERE[i][0] === key) return QS_WHERE[i][1];
        return "";
      }
      function qsWhereOk(h) {
        return !erQsState.where || h.where === erQsState.where;
      }
      /* खोज में समानार्थी शब्द (12 Dec 2026): Hindi शब्द से
         English वाले सवाल और English शब्द से Hindi वाले सवाल भी
         मिलते हैं; नुक़्ता/चंद्रबिंदु/देवनागरी अंक का अंतर नहीं
         रोकता। */
      var ER_QSSYN = 1;
      var QS_SYN = [
        ["संविधान", "constitution"], ["संसद", "parliament"],
        ["राष्ट्रपति", "president"], ["प्रधानमंत्री", "prime minister"],
        ["राज्यपाल", "governor"], ["न्यायालय", "court"],
        ["न्यायपालिका", "judiciary"], ["चुनाव", "election"],
        ["मतदान", "voting"], ["अनुच्छेद", "article"],
        ["मौलिक अधिकार", "fundamental rights"],
        ["नागरिकता", "citizenship"], ["पंचायत", "panchayat"],
        ["विधानसभा", "legislative assembly"],
        ["लोकसभा", "lok sabha"], ["राज्यसभा", "rajya sabha"],
        ["नदी", "river"], ["पर्वत", "mountain"], ["पठार", "plateau"],
        ["जलवायु", "climate"], ["मानसून", "monsoon"],
        ["वर्षा", "rainfall"], ["बारिश", "rain"],
        ["मिट्टी", "soil"], ["फसल", "crop"], ["सिंचाई", "irrigation"],
        ["बंदरगाह", "port"], ["राजधानी", "capital"],
        ["महाद्वीप", "continent"], ["महासागर", "ocean"],
        ["द्वीप", "island"], ["मरुस्थल", "desert"],
        ["रेगिस्तान", "desert"], ["ज्वालामुखी", "volcano"],
        ["भूकंप", "earthquake"], ["प्रकाश", "light"],
        ["संश्लेषण", "synthesis"], ["गुरुत्वाकर्षण", "gravitation"],
        ["गुरुत्व", "gravity"], ["वेग", "velocity"],
        ["त्वरण", "acceleration"], ["ऊर्जा", "energy"],
        ["विद्युत", "electricity"], ["चुंबक", "magnet"],
        ["चुम्बक", "magnet"], ["ध्वनि", "sound"], ["दर्पण", "mirror"],
        ["लेंस", "lens"], ["अम्ल", "acid"], ["क्षार", "alkali"],
        ["लवण", "salt"], ["धातु", "metal"], ["अधातु", "non-metal"],
        ["परमाणु", "atom"], ["अणु", "molecule"], ["तत्व", "element"],
        ["यौगिक", "compound"], ["कोशिका", "cell"],
        ["जीवाणु", "bacteria"], ["विषाणु", "virus"],
        ["विटामिन", "vitamin"], ["प्रोटीन", "protein"],
        ["रक्त", "blood"], ["हृदय", "heart"], ["मस्तिष्क", "brain"],
        ["पाचन", "digestion"], ["श्वसन", "respiration"],
        ["प्रजनन", "reproduction"], ["आनुवंशिक", "genetic"],
        ["पर्यावरण", "environment"], ["प्रदूषण", "pollution"],
        ["जैविक", "biological"], ["मुगल", "mughal"],
        ["स्वतंत्रता", "independence"], ["गांधी", "gandhi"],
        ["नेहरू", "nehru"], ["अकबर", "akbar"], ["अशोक", "ashoka"],
        ["मौर्य", "maurya"], ["प्रतिशत", "percentage"],
        ["लाभ", "profit"], ["हानि", "loss"], ["ब्याज", "interest"],
        ["अनुपात", "ratio"], ["औसत", "average"],
        ["त्रिभुज", "triangle"], ["वृत्त", "circle"],
        ["वर्ग", "square"], ["आयत", "rectangle"], ["कोण", "angle"],
        ["क्षेत्रफल", "area"], ["परिमाप", "perimeter"],
        ["आयतन", "volume"], ["समीकरण", "equation"],
        ["भिन्न", "fraction"], ["संख्या", "number"],
        ["अभाज्य", "prime"], ["श्रृंखला", "series"],
        ["कूट", "coding"], ["दिशा", "direction"],
        ["कंप्यूटर", "computer"], ["सॉफ्टवेयर", "software"],
        ["हार्डवेयर", "hardware"], ["इंटरनेट", "internet"],
        ["मुद्रा", "currency"], ["बजट", "budget"],
        ["मुद्रास्फीति", "inflation"], ["बेरोजगारी", "unemployment"],
        ["गरीबी", "poverty"], ["जनसंख्या", "population"],
        ["साक्षरता", "literacy"], ["रेलवे", "railway"],
        ["परीक्षा", "examination"], ["प्रश्न", "question"],
        ["उत्तर", "answer"], ["विकल्प", "option"],
        ["अध्याय", "chapter"], ["विषय", "subject"],
        ["इतिहास", "history"], ["भूगोल", "geography"],
        ["विज्ञान", "science"], ["गणित", "mathematics"],
        ["अर्थशास्त्र", "economics"], ["राजनीति", "politics"],
        ["संधि", "treaty"], ["सेना", "army"], ["नौसेना", "navy"],
        ["वायुसेना", "air force"], ["अंतरिक्ष", "space"],
        ["उपग्रह", "satellite"], ["ग्रह", "planet"],
        ["सूर्य", "solar"], ["चंद्रमा", "moon"], ["तारा", "star"],
        ["पृथ्वी", "earth"], ["तापमान", "temperature"],
        ["दबाव", "pressure"], ["घनत्व", "density"],
        ["गति", "motion"], ["दूरी", "distance"],
        ["लंबाई", "length"], ["चौड़ाई", "breadth"],
        ["ऊंचाई", "height"], ["गहराई", "depth"],
        ["द्रव्यमान", "mass"], ["तरल", "liquid"], ["ठोस", "solid"],
        ["वाष्प", "vapour"], ["बर्फ", "ice"], ["पानी", "water"],
        ["वन्यजीव", "wildlife"], ["अभयारण्य", "sanctuary"],
        ["नृत्य", "dance"], ["संगीत", "music"],
        ["त्योहार", "festival"], ["भाषा", "language"],
        ["साहित्य", "literature"], ["कवि", "poet"],
        ["लेखक", "author"], ["हिंदी", "hindi"],
        ["अंग्रेजी", "english"], ["व्याकरण", "grammar"],
        ["पर्यायवाची", "synonym"], ["विलोम", "antonym"],
        ["मुहावरा", "idiom"], ["लोकोक्ति", "proverb"],
        ["संधि विच्छेद", "sandhi"], ["समास", "samas"],
        ["उपसर्ग", "prefix"], ["प्रत्यय", "suffix"],
        ["संज्ञा", "noun"], ["सर्वनाम", "pronoun"],
        ["विशेषण", "adjective"], ["क्रिया", "verb"],
        ["कारक", "case"], ["लिंग", "gender"], ["वचन", "number"],
        ["काल", "tense"]
      ];
      function qsNorm(s) {
        return String(s || "").toLowerCase().normalize("NFC")
          .replace(/[०-९]/g, function (d) {
            return "०१२३४५६७८९".indexOf(d);
          })
          .replace(/\u093c/g, "")
          .replace(/\u0901/g, "\u0902")
          .replace(/[\u200c\u200d]/g, "");
      }
      var qsSynMap = null;
      function qsSynBuild() {
        if (qsSynMap) return qsSynMap;
        qsSynMap = {};
        QS_SYN.forEach(function (g) {
          var norm = g.map(qsNorm);
          g.forEach(function (w, i) {
            qsSynMap[norm[i]] = g;
          });
        });
        return qsSynMap;
      }
      function qsExpand(term) {
        var map = qsSynBuild();
        var t = qsNorm(term);
        var out = [t], seen = {};
        seen[t] = 1;
        function addGroup(g) {
          g.forEach(function (w) {
            var n = qsNorm(w);
            if (!seen[n]) { seen[n] = 1; out.push(n); }
          });
        }
        if (map[t]) addGroup(map[t]);
        else if (t.length >= 4) {
          Object.keys(map).forEach(function (k) {
            if (k.length >= 4 &&
                (k.indexOf(t) === 0 || t.indexOf(k) === 0))
              addGroup(map[k]);
          });
        }
        return out;
      }
      function qsSynNote(terms, termAlts) {
        var bits = [];
        terms.forEach(function (term, i) {
          var extra = termAlts[i].filter(function (a) {
            return a !== qsNorm(term);
          });
          if (extra.length)
            bits.push("<b>" + esc(term) + "</b> के साथ <b>" +
              extra.map(esc).join("</b>, <b>") + "</b>");
        });
        if (!bits.length) return "";
        return "<p>समानार्थी शब्द भी खोजे गए — " +
          bits.join(" · ") +
          " — ताकि दूसरी भाषा वाले सवाल भी मिलें।</p>";
      }
      function qsResultsHtml() {
        var all = erQsState.exam === "__all";
        var exams = customExamList().filter(function (e) {
          return all || e.key === erQsState.exam;
        });
        var totalQs = 0, loaded = 0, anyLoaded = 0;
        exams.forEach(function (e) {
          totalQs += e.qs;
          if (qsComplete(e.key)) loaded++;
          if (qsIndex(e.key)) anyLoaded++;
        });
        var terms = erQsState.q.toLowerCase().split(/\s+/)
          .filter(function (w) { return w.length >= 2; });
        var termAlts = terms.map(qsExpand);
        var hlTerms = [];
        termAlts.forEach(function (alts) {
          alts.forEach(function (a) {
            if (hlTerms.indexOf(a) < 0) hlTerms.push(a);
          });
        });
        if (!terms.length) {
          return "<p>ऊपर शब्द लिखो — " +
            (all ? "सभी परीक्षाओं के" : "इस परीक्षा के") +
            " <b class=\"num\">" + erFmt(totalQs) +
            "</b> सवालों में खोज होगी।" +
            (all ? " शब्द लिखते ही परीक्षाएँ एक-एक करके खोजी जाएँगी।" : "") +
            "</p>";
        }
        if (!anyLoaded) {
          var dk = all
            ? (erQsState.declined.__all ? "__all" : "")
            : (erQsState.declined[erQsState.exam]
                ? erQsState.exam : "");
          if (dk) {
            return "<p><b>Question List नहीं खोली गई</b> — कम डेटा " +
              "मोड में डेटा बचाया गया है।</p>" +
              '<p><button type="button" class="btn btn-primary" ' +
              'data-qs-force="' + esc(dk) +
              '">Question List खोलो</button></p>';
          }
          return "<p>Question List खुल रही है, थोड़ा इंतज़ार करो…</p>";
        }
        var hits = [], seen = {}, perExam = {};
        exams.forEach(function (e) {
          var idx = qsIndex(e.key);
          if (!idx) return;
          for (var i = 0; i < idx.rows.length; i++) {
            var r = idx.rows[i];
            if (!r._nq) {
              r._nq = qsNorm(r[2] + " " + r[3]);
              r._no = r._nq + " " + qsNorm(r[4] || "");
              r._n = r._no + " " + qsNorm(r[5] || "");
            }
            var hayQ = r._nq, hayO = r._no, hay = r._n, ok = true,
              inQ = true, inO = true;
            for (var j = 0; j < termAlts.length; j++) {
              var alts = termAlts[j], hitAny = false, hitQ = false,
                hitO = false;
              for (var k2 = 0; k2 < alts.length; k2++) {
                if (hay.indexOf(alts[k2]) >= 0) hitAny = true;
                if (hayQ.indexOf(alts[k2]) >= 0) hitQ = true;
                if (hayO.indexOf(alts[k2]) >= 0) hitO = true;
              }
              if (!hitAny) { ok = false; break; }
              if (!hitQ) inQ = false;
              if (!hitO) inO = false;
            }
            if (!ok) continue;
            var dk = r[2] + "|" + r[3];
            if (seen[dk]) continue;
            seen[dk] = 1;
            hits.push({ r: r, idx: idx, exam: e.key,
              where: inQ ? "q" : (inO ? "opt" : "sol"),
              sec: qsSecOf(idx.tests[r[0]], r[1]),
              yr: qsYrOf(idx.tests[r[0]]) });
            perExam[e.key] = (perExam[e.key] || 0) + 1;
          }
        });
        var progress = "";
        if (all && loaded < exams.length) {
          progress = "<p>अभी <b class=\"num\">" + loaded + "/" +
            exams.length + "</b> परीक्षा की पूरी सूची खोजी गई — " +
            "बाकी हिस्से खुल रहे हैं, result बढ़ता रहेगा।</p>";
        } else if (!all && exams.length &&
            !qsComplete(exams[0].key) && qsIndex(exams[0].key)) {
          var pidx = qsIndex(exams[0].key);
          progress = "<p>सूची के <b class=\"num\">" +
            (pidx.got || 1) + "/" + (pidx.parts || 1) +
            "</b> हिस्से खोजे गए — बाकी खुल रहे हैं, " +
            "result बढ़ता रहेगा।</p>";
        }
        if (!hits.length) {
          return progress + qsSynNote(terms, termAlts) +
            "<p>कोई सवाल नहीं मिला। दूसरा शब्द लिखकर देखो।</p>";
        }
        if (erQsState.sec && !hits.some(function (h) {
          return h.sec === erQsState.sec; })) erQsState.sec = "";
        if (erQsState.yr && !hits.some(function (h) {
          return String(h.yr) === erQsState.yr; })) erQsState.yr = "";
        if (erQsState.typ && !hits.some(function (h) {
          return qsHasType(h, erQsState.typ); })) erQsState.typ = "";
        var mineMaps = qsMineMaps();
        if (erQsState.where && !hits.some(function (h) {
          return h.where === erQsState.where; })) erQsState.where = "";
        var secBase = hits.filter(function (h) {
          return (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var yrBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var typBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h); });
        var mineBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) && qsWhereOk(h); });
        var whereBase = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps); });
        var perWhere = {};
        whereBase.forEach(function (h) {
          perWhere[h.where] = (perWhere[h.where] || 0) + 1;
        });
        var perMine = {};
        mineBase.forEach(function (h) {
          var st = qsMineStatus(h, mineMaps);
          QS_MINE.forEach(function (x) {
            if (st[x[0]]) perMine[x[0]] = (perMine[x[0]] || 0) + 1;
          });
        });
        var perTyp = {};
        typBase.forEach(function (h) {
          qsTypesOf(h).forEach(function (k) {
            perTyp[k] = (perTyp[k] || 0) + 1;
          });
        });
        var perSec = {}, secOrder = [];
        secBase.forEach(function (h) {
          if (!perSec[h.sec]) { perSec[h.sec] = 0; secOrder.push(h.sec); }
          perSec[h.sec]++;
        });
        secOrder.sort(function (a, b) { return perSec[b] - perSec[a]; });
        var perYr = {}, yrOrder = [];
        yrBase.forEach(function (h) {
          var yk = String(h.yr);
          if (!perYr[yk]) { perYr[yk] = 0; yrOrder.push(yk); }
          perYr[yk]++;
        });
        yrOrder.sort(function (a, b) { return (+b) - (+a); });
        var view = hits.filter(function (h) {
          return (!erQsState.sec || h.sec === erQsState.sec) &&
            (!erQsState.yr || String(h.yr) === erQsState.yr) &&
            qsHasType(h, erQsState.typ) &&
            qsMineOk(h, erQsState.mine, mineMaps) && qsWhereOk(h);
        });
        if (erQsState.sort === "new") {
          view.sort(function (a, b) { return (b.yr || 0) - (a.yr || 0); });
        } else if (erQsState.sort === "old") {
          view.sort(function (a, b) {
            return (a.yr || 9999) - (b.yr || 9999);
          });
        } else if (erQsState.sort === "short") {
          view.sort(function (a, b) {
            return qsQlen(a) - qsQlen(b);
          });
        } else if (erQsState.sort === "long") {
          view.sort(function (a, b) {
            return qsQlen(b) - qsQlen(a);
          });
        }
        var shown = view.slice(0, erQsState.shown || 50);
        var html = progress + qsSynNote(terms, termAlts) +
          "<p><b class=\"num\">" + erFmt(view.length) +
          "</b> सवाल मिले" +
          (erQsState.sec ? " — खंड: <b>" + esc(erQsState.sec) + "</b>" : "") +
          (erQsState.yr ? " — साल: <b class=\"num\">" +
            (erQsState.yr === "0" ? "बिना साल" : erQsState.yr) + "</b>" : "") +
          (erQsState.typ ? " — प्रकार: <b>" +
            esc(qsTypeLabel(erQsState.typ)) + "</b>" : "") +
          (erQsState.mine ? " — स्थिति: <b>" +
            esc(qsMineLabel(erQsState.mine)) + "</b>" : "") +
          (erQsState.where ? " — कहाँ मिला: <b>" +
            esc(qsWhereLabel(erQsState.where)) + "</b>" : "") +
          ((erQsState.sec || erQsState.yr || erQsState.typ ||
            erQsState.mine || erQsState.where)
            ? " (कुल <b class=\"num\">" + erFmt(hits.length) + "</b>)" : "") +
          (view.length > shown.length
            ? " — पहले <b class=\"num\">" + shown.length + "</b> दिख रहे हैं"
            : "") + "।</p>";
        erQsState.viewHits = view.map(function (h) {
          return { testId: h.idx.tests[h.r[0]], qi: h.r[1], sec: h.sec };
        });
        if (view.length >= 5) {
          var pracBtns = [10, 25, 50].filter(function (n) {
            return view.length >= n;
          });
          if (!pracBtns.length) pracBtns = [view.length];
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
            'align-items:center"><b>इन सवालों से Practice Test:</b>' +
            pracBtns.map(function (n) {
              return '<button type="button" class="btn btn-primary" ' +
                'data-qs-practice="' + n + '">' +
                '<span class="num">' + n + '</span> सवाल</button>';
            }).join("") +
            "<span>हर सवाल के बाद सही जवाब और हल तुरंत दिखेगा।</span></p>";
        }
        html += '<p style="display:flex;gap:6px;flex-wrap:wrap;' +
          'align-items:center"><b>क्रम:</b>' +
          [["", "सामान्य"], ["new", "नया साल पहले"],
           ["old", "पुराना साल पहले"], ["short", "छोटा सवाल पहले"],
           ["long", "लंबा सवाल पहले"]].map(function (o) {
            return '<button type="button" class="er-sf-chip' +
              ((erQsState.sort || "") === o[0] ? " active" : "") +
              '" data-qs-sort="' + o[0] + '" aria-pressed="' +
              ((erQsState.sort || "") === o[0]) + '">' + o[1] +
              "</button>";
          }).join("") +
          (qsIsSaved()
            ? '<span><b>यह खोज सहेजी हुई है ✓</b></span>'
            : '<button type="button" class="btn btn-ghost" ' +
              'data-qs-save>यह खोज सहेजो</button>') + "</p>";
        if (secOrder.length > 1 || erQsState.sec) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>खंड:</b>" +
            '<button type="button" class="er-sf-chip' + (!erQsState.sec ? " active" : "") +
            '" data-qs-sec="" aria-pressed="' + (!erQsState.sec) + '">सभी खंड<small>' +
            erFmt(secBase.length) + "</small></button>" +
            secOrder.map(function (sn) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.sec === sn ? " active" : "") +
                '" data-qs-sec="' + esc(sn).replace(/"/g, "&quot;") +
                '" aria-pressed="' + (erQsState.sec === sn) + '">' +
                esc(sn) + "<small>" + erFmt(perSec[sn]) + "</small></button>";
            }).join("") + "</p>";
        }
        if (yrOrder.length > 1 || erQsState.yr) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>साल:</b>" +
            '<button type="button" class="er-sf-chip' + (!erQsState.yr ? " active" : "") +
            '" data-qs-yr="" aria-pressed="' + (!erQsState.yr) + '">सभी साल<small>' +
            erFmt(yrBase.length) + "</small></button>" +
            yrOrder.map(function (yk) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.yr === yk ? " active" : "") +
                '" data-qs-yr="' + yk +
                '" aria-pressed="' + (erQsState.yr === yk) + '">' +
                (yk === "0" ? "बिना साल" : yk) +
                "<small>" + erFmt(perYr[yk]) + "</small></button>";
            }).join("") + "</p>";
        }
        var typChips = QS_TYPES.filter(function (x) {
          return perTyp[x[0]] || erQsState.typ === x[0];
        });
        if (typChips.length > 1 || erQsState.typ) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>सवाल का प्रकार:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.typ ? " active" : "") +
            '" data-qs-typ="" aria-pressed="' + (!erQsState.typ) +
            '">सभी प्रकार<small>' + erFmt(typBase.length) +
            "</small></button>" +
            typChips.map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.typ === x[0] ? " active" : "") +
                '" data-qs-typ="' + x[0] + '" aria-pressed="' +
                (erQsState.typ === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perTyp[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (mineMaps.has || erQsState.mine) {
          var mineChips = QS_MINE.filter(function (x) {
            return perMine[x[0]] || erQsState.mine === x[0];
          });
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>मेरी स्थिति:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.mine ? " active" : "") +
            '" data-qs-mine="" aria-pressed="' + (!erQsState.mine) +
            '">सभी सवाल<small>' + erFmt(mineBase.length) +
            "</small></button>" +
            mineChips.map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.mine === x[0] ? " active" : "") +
                '" data-qs-mine="' + x[0] + '" aria-pressed="' +
                (erQsState.mine === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perMine[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (!view.length) {
          html += "<p>इस छँटाई में कोई सवाल नहीं मिला — " +
            "ऊपर से छँटाई बदलकर देखो।</p>";
        }
        if (perWhere.opt || perWhere.sol || erQsState.where) {
          html += '<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            "<b>कहाँ मिला:</b>" +
            '<button type="button" class="er-sf-chip' +
            (!erQsState.where ? " active" : "") +
            '" data-qs-where="" aria-pressed="' + (!erQsState.where) +
            '">सभी<small>' + erFmt(whereBase.length) +
            "</small></button>" +
            QS_WHERE.filter(function (x) {
              return perWhere[x[0]] || erQsState.where === x[0];
            }).map(function (x) {
              return '<button type="button" class="er-sf-chip' +
                (erQsState.where === x[0] ? " active" : "") +
                '" data-qs-where="' + x[0] + '" aria-pressed="' +
                (erQsState.where === x[0]) + '">' + x[1] +
                "<small>" + erFmt(perWhere[x[0]] || 0) +
                "</small></button>";
            }).join("") + "</p>";
        }
        if (all) {
          var chips = Object.keys(perExam).map(function (k) {
            return esc(qsExamTitle(k)) + ": <b class=\"num\">" +
              perExam[k] + "</b>";
          }).join(" · ");
          if (chips) html += "<p>" + chips + "</p>";
        }
        html += shown.map(function (h) {
          var r = h.r, testId = h.idx.tests[r[0]];
          var cat = findCat(testId);
          var qText = qsHighlight(r[2], hlTerms);
          if (r[3] && r[3] !== r[2]) {
            qText += ' <span class="lang-slash" aria-hidden="true">/</span> ' +
              '<span lang="en">' + qsHighlight(r[3], hlTerms) + "</span>";
          }
          return '<div class="er-qs-row" style="padding:12px 0;' +
            'border-bottom:1px solid var(--line)">' +
            "<p style=\"margin:0 0 6px\">" + qText + "</p>" +
            (h.where === "opt" && r[4]
              ? "<p style=\"margin:0 0 6px\"><b>विकल्प:</b> " +
                qsHighlight(r[4], hlTerms) + "</p>" : "") +
            (h.where === "sol" && r[5]
              ? "<p style=\"margin:0 0 6px\"><b>हल के शब्द:</b> " +
                qsHighlight(r[5], hlTerms) + "</p>" : "") +
            '<p style="margin:0 0 8px">' +
            (all ? "<b>" + esc(qsExamTitle(h.exam)) + "</b> · " : "") +
            "<b>" + esc(cat ? cat.name : testId) +
            '</b> · सवाल <span class="num">' + (r[1] + 1) +
            "</span> · खंड: <b>" + esc(h.sec) + "</b>" +
            (h.yr ? " · साल: <b class=\"num\">" + h.yr + "</b>" : "") +
            qsMineBadges(h, mineMaps) +
            (h.where === "opt" ? " · <b>विकल्प में मिला</b>" : "") +
            (h.where === "sol" ? " · <b>हल में मिला</b>" : "") +
            "</p>" +
            '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" data-qs-ans="' +
            esc(testId).replace(/"/g, "&quot;") + ":" + r[1] +
            '">जवाब देखो</button>' +
            '<button type="button" class="btn btn-ghost" data-qs-open="' +
            esc(testId).replace(/"/g, "&quot;") +
            '">टेस्ट खोलो</button></span>' +
            '<div class="er-qs-sol" hidden></div></div>';
        }).join("");
        if (view.length > shown.length) {
          html += '<p style="margin-top:14px"><button type="button" ' +
            'class="btn btn-primary" data-qs-more>और सवाल दिखाओ (' +
            erFmt(view.length - shown.length) + " बचे)</button></p>";
        }
        return html;
      }
      function qsPaintResults() {
        var box = document.getElementById("er-qs-results");
        if (box) box.innerHTML = qsResultsHtml();
      }
      function renderQSearch() {
        erSaveView({ v: "qsearch" });
        if (!erRequireLogin(function () { renderQSearch(); })) return;
        var exams = customExamList();
        if (erQsState.exam !== "__all" &&
            !exams.some(function (e) { return e.key === erQsState.exam; }) &&
            exams.length) erQsState.exam = exams[0].key;
        var totalAll = exams.reduce(function (a, e) { return a + e.qs; }, 0);
        var totalBytes = exams.reduce(function (a, e) {
          return a + qsSize(e.key);
        }, 0);
        var opts = '<option value="__all"' +
          (erQsState.exam === "__all" ? " selected" : "") +
          ">सभी परीक्षा · " + erFmt(totalAll) + " सवाल · सूची ~" +
          qsFmtSize(totalBytes) + "</option>" +
          exams.map(function (e) {
          return '<option value="' + esc(e.key) + '"' +
            (e.key === erQsState.exam ? " selected" : "") + ">" +
            esc(e.title) + " · " + erFmt(e.qs) + " सवाल" +
            (qsComplete(e.key) ? " · तैयार ✓"
              : qsIndex(e.key) ? " · सूची खुल रही है"
              : qsSize(e.key)
                ? " · सूची ~" + qsFmtSize(qsSize(e.key)) : "") +
            "</option>";
        }).join("");
        app.innerHTML =
          '<div class="wrap" style="max-width:820px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-qs-back>' +
          "← वापस जाएँ</button></p>" +
          '<section class="tb-card" aria-label="Search Questions">' +
          "<h2>Search Questions</h2>" +
          "<p>सभी परीक्षा या एक परीक्षा चुनो और शब्द लिखो — सभी Tests के " +
          "सवालों, उनके विकल्पों और हल के शब्दों में खोज होगी। " +
          "Hindi शब्द लिखो तो " +
          "English वाले सवाल भी मिलेंगे और English शब्द से Hindi वाले भी — " +
          "जैसे संविधान / constitution। " +
          "बड़ी सूची हिस्सों में खुलती है — पहला हिस्सा आते ही " +
          "result दिखने लगता है।</p>" +
          '<p><label>परीक्षा<br><select id="er-qs-exam" ' +
          'style="max-width:100%;padding:8px">' + opts + "</select></label></p>" +
          '<div id="er-qs-dl">' + qsDlHtml() + "</div>" +
          '<p><input id="er-qs-input" type="search" value="' +
          esc(erQsState.q).replace(/"/g, "&quot;") + '" ' +
          'placeholder="शब्द लिखो — जैसे: प्रकाश संश्लेषण / photosynthesis" ' +
          'aria-label="सवाल खोजने का शब्द" ' +
          'style="width:100%;box-sizing:border-box;padding:10px"></p>' +
          '<div id="er-qs-saved">' + qsSavedHtml() + '</div>' +
          '<div id="er-qs-results"></div>' +
          "</section></div>";
        window.scrollTo(0, 0);
        qsPaintResults();
        if (erQsState.exam === "__all") {
          if (erQsState.q.trim().length >= 2) qsLoadAll();
        } else {
          qsLoad(erQsState.exam, function () { qsPaintResults(); },
          function () { qsPaintResults(); });
        }
        var sel = document.getElementById("er-qs-exam");
        if (sel) sel.addEventListener("change", function () {
          erQsState.exam = sel.value;
          erQsState.sec = "";
          erQsState.yr = "";
          erQsState.shown = 50;
          erQsState.seq++;
          delete erQsState.failed[sel.value];
          qsPaintResults();
          if (sel.value === "__all") {
            if (erQsState.q.trim().length >= 2) qsLoadAll();
          } else {
            qsLoad(sel.value, function () { qsPaintResults(); },
            function () { qsPaintResults(); });
          }
        });
        var inp = document.getElementById("er-qs-input");
        if (inp) {
          var timer = null;
          inp.addEventListener("input", function () {
            erQsState.q = inp.value;
            erQsState.sec = "";
            erQsState.yr = "";
            erQsState.shown = 50;
            clearTimeout(timer);
            timer = setTimeout(function () {
              qsPaintResults(); qsRecordSoon();
              if (erQsState.exam === "__all" &&
                  erQsState.q.trim().length >= 2) qsLoadAll();
            }, 200);
          });
          inp.focus();
        }
      }
      /* प्रश्न-पत्र PDF (11 Dec 2026): प्रश्न-पत्र / उत्तर-कुंजी /
         हल सहित — चुनी भाषा में साफ़ A4 प्रिंट पेज; प्रिंट में
         Save as PDF चुनने से PDF बन जाता है। */
      var ER_PAPERPDF = 1;
      function erPaperText(hi, en, lang, single) {
        if (!single && lang === "both" && en) return bilingualHtml(hi, en, "qp-en-inline");
        if (!single && lang === "en" && en) return esc(en);
        return esc(hi);
      }
      function erPaperHtml(t, lang, kind) {
        var letters = ["A", "B", "C", "D", "E"];
        var title = kind === "key" ? "उत्तर-कुंजी"
          : kind === "sol" ? "हल सहित प्रश्न-पत्र" : "प्रश्न-पत्र";
        var secs = getSections(t);
        var totalMarks = Math.round(t.questions.length * t.marksEach * 100) / 100;
        var body = "";
        if (kind === "key") {
          body += '<div class="key-grid">' + t.questions.map(function (q, qi) {
            var ans = (q.del || q.unv)
              ? "सभी को अंक" 
              : "(" + erAnsLetters(q) + ") " + erPaperText(
                  (q.o || [])[q.a] || "",
                  qEnOpts(q) ? qEnOpts(q)[q.a] : "", lang,
                  t.enOnly || q.enOnlyQ || q.hiMissing);
            return '<div class="key-cell"><b>Q.' + (qi + 1) + "</b> " + ans + "</div>";
          }).join("") + "</div>";
        } else {
          body += t.questions.map(function (q, qi) {
            var head = "";
            if (secs.length > 1) {
              for (var k = 0; k < secs.length; k++) {
                if (secs[k].from === qi) {
                  head = '<h2 class="sec">' + esc(secs[k].name) +
                    " (Q." + (secs[k].from + 1) + "–" + (secs[k].to + 1) + ")</h2>";
                }
              }
            }
            var single = t.enOnly || q.enOnlyQ || q.hiMissing;
            var enOpts = qEnOpts(q);
            var opts = (q.o || []).map(function (o, oi) {
              var mark = kind === "sol" && erQOk(q, oi) && !q.del && !q.unv;
              return '<li' + (mark ? ' class="right"' : "") + ">(" +
                letters[oi] + ") " +
                erPaperText(o, enOpts ? enOpts[oi] : "", lang, single) +
                optFigHtml(q, oi, lang, letters[oi]) +
                (mark ? " ✓" : "") + "</li>";
            }).join("");
            var h = head + '<div class="q"><p class="stem"><b>Q.' + (qi + 1) +
              "</b> " + erPaperText(q.q, qEn(q), lang, single) + "</p>" +
              stemFigHtml(q, lang);

            h += '<ol class="opts">' + opts + "</ol>";
            if (kind === "sol") h += detailedSolHtml(q, false, qEnExp(q), window.erUiLangPref === "en" ? "en" : "both");
            return h + "</div>";
          }).join("");
        }
        var base = String(location.href).split("#")[0];
        return "<!DOCTYPE html><html lang=\"hi\"><head><meta charset=\"utf-8\">" +
          "<base href=\"" + esc(base).replace(/"/g, "&quot;") + "\">" +
          "<title>" + esc(t.name) + " — " + title + " — ExamRankers</title>" +
          "<style>" +
          "@page{size:A4;margin:14mm 12mm;@bottom-center{content:\"ExamRankers — पेज \" counter(page) \" / \" counter(pages);font-size:10px;color:#555}}" +
          "body{font-family:system-ui,'Noto Sans Devanagari',sans-serif;color:#111;font-size:14px;line-height:1.55;margin:0}" +
          ".bar{position:sticky;top:0;background:#0b5cad;color:#fff;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
          ".bar button{background:#fff;color:#0b5cad;border:0;border-radius:8px;padding:8px 14px;font-size:14px;font-weight:700;cursor:pointer}" +
          ".page{max-width:820px;margin:0 auto;padding:18px 14px 40px}" +
          "header{text-align:center;border-bottom:2px solid #0b5cad;padding-bottom:10px;margin-bottom:14px}" +
          "header .brand{font-size:22px;font-weight:800;color:#0b5cad}" +
          "header h1{font-size:17px;margin:4px 0}" +
          "header .meta{font-size:13px;color:#333}" +
          ".sec{background:#e8f2fb;border:1px solid #bcd8f2;border-radius:8px;padding:6px 10px;font-size:15px;break-after:avoid}" +
          ".q{padding:10px 0;border-bottom:1px solid #ddd;break-inside:avoid}" +
          ".stem{margin:0 0 6px}" +
          ".opts{list-style:none;margin:0;padding:0 0 0 18px;display:grid;grid-template-columns:1fr 1fr;gap:2px 18px}" +
          ".opts li.right{font-weight:700;color:#0a6b2d}" +
          ".note{color:#a33;margin:2px 0}" +
          ".q-fig,.opt-img{max-width:100%;height:auto;display:block;margin:6px 0}" +
          ".key-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 14px}" +
          ".key-cell{border:1px solid #ddd;border-radius:8px;padding:6px 9px;break-inside:avoid}" +
          ".sol{margin-top:8px}.sol-ans{font-weight:700;color:#0a6b2d}.sol-head{font-weight:700;margin-top:6px}" +
          "@media print{.bar{display:none}.page{padding:0;max-width:none}}" +
          "@media (max-width:560px){.opts{grid-template-columns:1fr}}" +
          "</style></head><body>" +
          '<div class="bar"><button type="button" onclick="window.print()">प्रिंट / PDF बनाओ</button>' +
          "<span>PDF के लिए प्रिंट में Save as PDF चुनो।</span></div>" +
          '<div class="page"><header><div class="brand">ExamRankers</div>' +
          "<h1>" + esc(t.name) + " — " + title + "</h1>" +
          '<div class="meta">सवाल: ' + t.questions.length + " · अंक: " +
          totalMarks + " · समय: " + t.minutes + " मिनट · अभी 100% फ्री</div></header>" +
          body + "</div></body></html>";
      }
      function erPrintPaper(testId, lang, kind) {
        var t = getTest(testId);
        if (!t || !t.questions || !t.questions.length) return false;
        var html = erPaperHtml(t, lang || "both", kind || "paper");
        /* Link audit (12 Dec 2026): print bhi isi tab mein — alag tab nahi.
           Chhupa iframe bana kar usi se print dialog khulta hai. */
        try {
          var oldFr = document.getElementById("er-print-frame");
          if (oldFr) oldFr.remove();
          var fr = document.createElement("iframe");
          fr.id = "er-print-frame";
          fr.setAttribute("aria-hidden", "true");
          fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
          document.body.appendChild(fr);
          var fd = fr.contentWindow.document;
          fd.open(); fd.write(html); fd.close();
          setTimeout(function () {
            try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) {}
          }, 700);
          return true;
        } catch (e) {}
        /* iframe na bane to wahi page file ki tarah download kar do */
        var blob = new Blob([html], { type: "text/html;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "ExamRankers-" + kind + ".html";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        return true;
      }
      /* Study Plan — कमज़ोर क्षेत्र पहले (11 Dec 2026):
         असली attempts की Accuracy से योजना का क्रम तय होता है।
         सिर्फ़ अपना डेटा — दूसरों का कोई आँकड़ा नहीं। */
      var ER_PLAN2 = 1;
      function planWeakMap() {
        var map = {};
        try {
          var st = dashStats(attempts || []);
          (st.groupList || []).forEach(function (g) {
            map[g.label] = g;
          });
        } catch (e) {}
        return map;
      }
      function planGroupLabel(c) {
        var subj = customSubjectOf(c);
        if (subj) return subj + " — " + customChapterOf(c);
        var ek = examKeyOf(c.id), title = ek;
        customExamList().forEach(function (e) {
          if (e.key === ek) title = e.title;
        });
        return title;
      }
      function planWeakAcc(c, map) {
        var g = map[planGroupLabel(c)];
        return g ? g.acc : null;
      }
      function planAttemptOf(id) {
        var list = attempts || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].testId === id) return list[i];
        }
        return null;
      }
      function planFocusLabel(f) {
        if (f === "new") return "सिर्फ़ नए टेस्ट";
        if (f === "balanced") return "संतुलित";
        return "कमज़ोर क्षेत्र पहले";
      }
      function planBuild(exam, days, per, focus) {
        focus = focus || erPlanDraft.focus || "weak";
        var map = planWeakMap();
        var pool = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === exam;
        });
        function accOf(c) {
          var a = planWeakAcc(c, map);
          return a == null ? 65 : a;
        }
        function byWeak(a, b) {
          var da = planAttemptOf(a.id) ? 1 : 0;
          var db = planAttemptOf(b.id) ? 1 : 0;
          if (da !== db) return da - db;
          if (accOf(a) !== accOf(b)) return accOf(a) - accOf(b);
          return String(a.name).localeCompare(String(b.name), "hi");
        }
        var ordered;
        if (focus === "new") {
          ordered = pool.filter(function (c) {
            return !planAttemptOf(c.id);
          }).sort(byWeak);
          if (!ordered.length) ordered = pool.slice().sort(byWeak);
        } else if (focus === "balanced") {
          var sorted = pool.slice().sort(byWeak);
          var weakPart = sorted.filter(function (c) {
            return accOf(c) < 70 && !planAttemptOf(c.id);
          });
          var restPart = sorted.filter(function (c) {
            return weakPart.indexOf(c) < 0;
          });
          ordered = [];
          while (weakPart.length || restPart.length) {
            if (weakPart.length) ordered.push(weakPart.shift());
            if (restPart.length) ordered.push(restPart.shift());
          }
        } else {
          ordered = pool.slice().sort(byWeak);
        }
        /* दोहराव के लिए: दिए गए कमज़ोर टेस्ट पहले */
        var revPool = pool.filter(function (c) {
          var r = planAttemptOf(c.id);
          return r && (r.wrong || 0) > 0;
        }).sort(function (a, b) { return accOf(a) - accOf(b); });
        var plan = [], revDays = [], idx = 0, revIdx = 0;
        var usedMain = {};
        for (var d = 0; d < days; d++) {
          if (days >= 7 && (d + 1) % 7 === 0) {
            revDays.push(d);
            var revDay = [];
            while (revIdx < revPool.length && revDay.length < 3) {
              var rc = revPool[revIdx++];
              if (!usedMain[rc.id]) revDay.push(rc.id);
            }
            plan.push(revDay);
            continue;
          }
          var day = [], used = 0;
          while (idx < ordered.length && day.length < 4) {
            var c = ordered[idx];
            var mins = c.minutes || 30;
            if (day.length && used + mins > per) break;
            day.push(c.id); usedMain[c.id] = 1; used += mins; idx++;
            if (used >= per) break;
          }
          plan.push(day);
        }
        var title = exam;
        customExamList().forEach(function (e) {
          if (e.key === exam) title = e.title;
        });
        return { exam: exam, title: title, days: days, per: per,
          focus: focus, start: planDateStr(new Date()), plan: plan,
          revDays: revDays, done: {}, diag: diagPlanData(exam) };
      }
      function planRowDone(p, id, isRev) {
        if (isRev) return !!(p.done && p.done["rev:" + id]);
        return planIsDone(p, id);
      }
      function planTestRow(p, id, isRev) {
        var c = findCat(id);
        if (!c) return "";
        var done = planRowDone(p, id, isRev);
        var q = c.__eff != null ? c.__eff : c.questions.length;
        var att = planAttemptOf(id);
        var acc = planWeakAcc(c, planWeakMap());
        var badge = "";
        if (isRev) badge = "दोहराव";
        else if (acc != null && acc < 70) {
          badge = "कमज़ोर क्षेत्र · Accuracy " + acc + "%";
        } else if (!att) badge = "नया";
        else {
          var dn = (att.correct || 0) + (att.wrong || 0);
          badge = "दिया गया" + (dn
            ? " · Accuracy " + Math.round((att.correct || 0) * 100 / dn) + "%"
            : "");
        }
        var doneKey = isRev ? "rev:" + id : id;
        return '<div class="er-plan-row" style="display:flex;flex-wrap:wrap;' +
          'gap:8px;align-items:center;justify-content:space-between;' +
          'padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0">' +
          (done ? "✓ " : "") + "<b>" + esc(c.name) + "</b><br>" +
          '<span class="num">' + q + "</span> सवाल · " +
          '<span class="num">' + (c.minutes || 30) + "</span> मिनट · " +
          esc(badge) + (done ? " · हो गया" : "") + "</div>" +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" data-plan-start="' +
          esc(id).replace(/"/g, "&quot;") + '">शुरू करो</button>' +
          '<button type="button" class="btn btn-ghost" data-plan-done="' +
          esc(doneKey).replace(/"/g, "&quot;") + '" aria-pressed="' +
          (done ? "true" : "false") + '">' +
          (done ? "हो गया ✓" : "हो गया") + "</button></span></div>";
      }
      function planIsRevDay(p, i) {
        if (p.revDays) return p.revDays.indexOf(i) >= 0;
        return p.days >= 7 && (i + 1) % 7 === 0;
      }
      function planDayHtml(p, i, todayIdx) {
        var d = planDayDate(p.start, i);
        var isRev = planIsRevDay(p, i);
        var label = "दिन " + (i + 1) + " · " + d.getDate() + "/" +
          (d.getMonth() + 1) + (i === todayIdx ? " · आज" : "") +
          (isRev ? " · दोहराव का दिन" : "");
        var ids = p.plan[i] || [];
        var inner;
        if (isRev && !ids.length) {
          inner = "<p>दोहराव का दिन — नया टेस्ट नहीं। कमज़ोर क्षेत्र देखकर " +
            "उन्हीं का अभ्यास करो।</p>" +
            '<p><button type="button" class="btn btn-primary" data-dash-open>' +
            "My Progress देखो</button></p>";
        } else if (!ids.length) {
          inner = "<p>इस दिन के लिए टेस्ट नहीं बचा — हल्का दिन, पुराने " +
            "टेस्ट दोहरा लो।</p>";
        } else {
          inner = (isRev
            ? "<p>दोहराव का दिन — ये टेस्ट फिर से दो, सही जवाब और हल " +
              "हर सवाल के बाद दिखेगा।</p>"
            : "") +
            ids.map(function (id) {
              return planTestRow(p, id, isRev);
            }).join("") +
            (isRev
              ? '<p><button type="button" class="btn btn-ghost" data-dash-open>' +
                "My Progress देखो</button></p>"
              : "");
        }
        inner += planDiagRowHtml(p, i, isRev);
        return '<section class="tb-card er-plan-day" aria-label="' + label +
          '" style="margin-bottom:12px' +
          (i === todayIdx ? ";outline:2px solid var(--accent,#0e7490)" : "") +
          '"><h3 style="margin:0 0 6px">' + label + "</h3>" + inner + "</section>";
      }

      /* Study Plan Calendar/Print (13 Dec 2026): योजना फोन के
         Calendar में .ics से उतरे (रोज़ सुबह 7 बजे, 15 मिनट पहले
         याद दिलाए) और साफ़ Print भी हो — कोई server नहीं। */
      function erPlanIcsEsc(t) {
        return String(t == null ? "" : t).replace(/\\/g, "\\\\")
          .replace(/;/g, "\\;").replace(/,/g, "\\,")
          .replace(/\r?\n/g, "\\n");
      }
      function erPlanIcsFold(line) {
        var out = [];
        while (line.length > 40) {
          out.push(line.slice(0, 40)); line = " " + line.slice(40);
        }
        out.push(line); return out.join("\r\n");
      }
      function erPlanDayLines(p, i) {
        if (planIsRevDay(p, i))
          return [_T("दोहराव का दिन — कमज़ोर क्षेत्र का अभ्यास करो।",
            "Revision day - practise your weak areas.")];
        var ids = p.plan[i] || [];
        if (!ids.length)
          return [_T("हल्का दिन — पुराने टेस्ट दोहरा लो।",
            "Light day - revise old tests.")];
        return ids.map(function (id) {
          var c = findCat(id); if (!c) return "";
          var q = c.__eff != null ? c.__eff : (c.questions || []).length;
          return c.name + " (" + q + " " +
            _T("सवाल", "questions") + ", " + (c.minutes || 30) + " " +
            _T("मिनट", "minutes") + ")" +
            (planRowDone(p, id, false) ? " ✓" : "");
        }).filter(Boolean);
      }
      function erPlanIcsText(p) {
        function dt(d, hh, mm) {
          return d.getFullYear() +
            String(d.getMonth() + 1).padStart(2, "0") +
            String(d.getDate()).padStart(2, "0") + "T" +
            String(hh).padStart(2, "0") +
            String(mm).padStart(2, "0") + "00";
        }
        var lines = ["BEGIN:VCALENDAR", "VERSION:2.0",
          "PRODID:-//ExamRankers//Study Plan//HI",
          "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
        p.plan.forEach(function (_ids, i) {
          var d = planDayDate(p.start, i);
          var endMin = 7 * 60 + Math.max(15, p.per || 60);
          lines.push("BEGIN:VEVENT");
          lines.push("UID:examrankers-plan-" + p.start + "-" + i +
            "@examrankers.github.io");
          lines.push("DTSTAMP:" + dt(new Date(),
            new Date().getHours(), new Date().getMinutes()));
          lines.push("DTSTART:" + dt(d, 7, 0));
          lines.push("DTEND:" + dt(d, Math.floor(endMin / 60) % 24,
            endMin % 60));
          lines.push(erPlanIcsFold("SUMMARY:" + erPlanIcsEsc(
            "ExamRankers Study Plan — " + (p.title || "") + " · " +
            _T("दिन", "Day") + " " + (i + 1))));
          lines.push(erPlanIcsFold("DESCRIPTION:" + erPlanIcsEsc(
            erPlanDayLines(p, i).join("\n") +
            "\nhttps://examrankers.github.io/")));
          lines.push("URL:https://examrankers.github.io/");
          lines.push("BEGIN:VALARM", "TRIGGER:-PT15M",
            "ACTION:DISPLAY",
            erPlanIcsFold("DESCRIPTION:" + erPlanIcsEsc(
              _T("आज की पढ़ाई का समय हो गया!",
                "Time for today's study!"))),
            "END:VALARM", "END:VEVENT");
        });
        lines.push("END:VCALENDAR");
        return lines.join("\r\n") + "\r\n";
      }
      function erPlanDownloadIcs() {
        var p = planLoad(); if (!p) return;
        var blob = new Blob([erPlanIcsText(p)],
          { type: "text/calendar;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "examrankers-study-plan.ics";
        document.body.appendChild(a); a.click();
        setTimeout(function () {
          URL.revokeObjectURL(a.href); a.remove();
        }, 800);
      }
      function erPlanPrint() {
        var p = planLoad(); if (!p) return;
        var rows = p.plan.map(function (_ids, i) {
          var d = planDayDate(p.start, i);
          return "<tr><td>" + _T("दिन", "Day") + " " + (i + 1) +
            "<br>" + d.getDate() + "/" + (d.getMonth() + 1) + "/" +
            d.getFullYear() + "</td><td>" +
            erPlanDayLines(p, i).map(function (x) {
              return esc(x);
            }).join("<br>") + "</td><td style='width:34px'></td></tr>";
        }).join("");
        var w = window.open("", "_blank");
        if (!w) { window.print(); return; }
        w.document.write("<!doctype html><html lang='" +
          (window.erUiLangPref === "en" ? "en" : "hi") +
          "'><head><meta charset='utf-8'><title>ExamRankers Study Plan</title>" +
          "<style>body{font-family:system-ui,sans-serif;margin:24px;color:#111}" +
          "h1{font-size:20px}table{border-collapse:collapse;width:100%}" +
          "td{border:1px solid #999;padding:8px;vertical-align:top}" +
          "@media print{button{display:none}}</style></head><body>" +
          "<h1>ExamRankers — Study Plan · " + esc(p.title || "") +
          "</h1><p>" + p.days + " " + _T("दिन", "days") + " · " +
          _T("रोज़", "daily") + " " + p.per + " " +
          _T("मिनट", "minutes") +
          " · https://examrankers.github.io/</p>" +
          "<table>" + rows + "</table>" +
          "<p><button onclick='window.print()'>" +
          _T("Print करो", "Print") + "</button></p></body></html>");
        w.document.close();
      }

      function renderPlan() {
        erSaveView({ v: "plan" });
        if (!erRequireLogin(function () { renderPlan(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        setTabs("results");
        if (!erPlanDraft.focus) erPlanDraft.focus = "weak";
        var p = planLoad();
        var body;
        if (!p) {
          var exams = customExamList();
          if (!erPlanDraft.exam && exams.length) erPlanDraft.exam = exams[0].key;
          var opts = exams.map(function (e) {
            return '<option value="' + esc(e.key).replace(/"/g, "&quot;") + '"' +
              (e.key === erPlanDraft.exam ? " selected" : "") + ">" +
              esc(e.title) + " (" + e.tests + " टेस्ट)</option>";
          }).join("");
          function chips(group, vals, cur, suffix) {
            return vals.map(function (v) {
              return '<button type="button" class="er-cat-pill' +
                (cur === v ? " active" : "") + '" data-plan-chip="' + group +
                ":" + v + '" aria-pressed="' + (cur === v ? "true" : "false") +
                '">' + v + suffix + "</button>";
            }).join("");
          }
          var focusVals = [["weak", "कमज़ोर क्षेत्र पहले"],
            ["balanced", "संतुलित"], ["new", "सिर्फ़ नए टेस्ट"]];
          var focusChips = focusVals.map(function (f) {
            return '<button type="button" class="er-cat-pill' +
              (erPlanDraft.focus === f[0] ? " active" : "") +
              '" data-plan-focus="' + f[0] + '" aria-pressed="' +
              (erPlanDraft.focus === f[0] ? "true" : "false") + '">' +
              f[1] + "</button>";
          }).join("");
          var weakList = [];
          try {
            weakList = (dashStats(attempts || []).weak || [])
              .filter(function (g) { return g.acc < 70; }).slice(0, 3);
          } catch (e) {}
          var weakNote = weakList.length
            ? "<p>तुम्हारे कमज़ोर क्षेत्र: " + weakList.map(function (g) {
                return "<b>" + esc(g.label) + "</b> (Accuracy " + g.acc + "%)";
              }).join(" · ") + " — इनके टेस्ट योजना में पहले आएँगे।</p>"
            : "<p>टेस्ट देने के बाद कमज़ोर क्षेत्र अपने आप योजना में " +
              "पहले आने लगेगा।</p>";
          weakNote += diagPlanFormNote(erPlanDraft.exam);
          body = '<section class="tb-card" aria-label="Study Plan बनाओ">' +
            "<h2>Study Plan बनाओ</h2>" +
            "<p>परीक्षा, दिन और रोज़ का समय चुनो — रोज़ का काम तय हो जाएगा। " +
            "हर सातवाँ दिन दोहराव का होगा।</p>" + weakNote +
            '<label style="display:block;margin:14px 0 6px;font-weight:700" ' +
            'for="er-plan-exam">परीक्षा</label>' +
            '<select id="er-plan-exam" style="width:100%;padding:10px;' +
            'border-radius:10px;border:1px solid var(--line);' +
            'background:var(--card,#fff);color:inherit">' + opts + "</select>" +
            '<p style="margin:16px 0 6px;font-weight:700">कितने दिन</p>' +
            '<div class="er-cat-pills" role="group" aria-label="कितने दिन">' +
            chips("days", [7, 15, 30], erPlanDraft.days, " दिन") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">रोज़ कितना समय</p>' +
            '<div class="er-cat-pills" role="group" aria-label="रोज़ कितना समय">' +
            chips("per", [30, 60, 120], erPlanDraft.per, " मिनट") + "</div>" +
            '<p style="margin:16px 0 6px;font-weight:700">क्रम कैसा हो</p>' +
            '<div class="er-cat-pills" role="group" aria-label="क्रम कैसा हो">' +
            focusChips + "</div>" +
            '<p style="margin-top:18px"><button type="button" ' +
            'class="btn btn-primary" data-plan-create>योजना बनाओ</button></p>' +
            "</section>";
        } else {
          var todayIdx = planTodayIdx(p);
          var total = 0, doneN = 0, missed = [];
          p.plan.forEach(function (ids, i) {
            var isRev = planIsRevDay(p, i);
            ids.forEach(function (id) {
              total++;
              if (planRowDone(p, id, isRev)) doneN++;
              else if (i < todayIdx) missed.push({ id: id, isRev: isRev });
            });
          });
          var pct = total ? Math.round(doneN * 100 / total) : 0;
          var order = [todayIdx];
          for (var i = 0; i < p.plan.length; i++) {
            if (i !== todayIdx) order.push(i);
          }
          var missedHtml = missed.length
            ? '<section class="tb-card" aria-label="पिछला बचा काम" ' +
              'style="margin-bottom:12px;outline:2px solid #b45309">' +
              "<h3 style=\"margin:0 0 6px\">पिछला बचा काम (" +
              missed.length + " टेस्ट)</h3>" +
              "<p>पहले ये पूरे करो, फिर आज का काम।</p>" +
              missed.slice(0, 8).map(function (m) {
                return planTestRow(p, m.id, m.isRev);
              }).join("") + "</section>"
            : "";
          body = '<section class="tb-card" aria-label="मेरी Study Plan" ' +
            'style="margin-bottom:16px"><h2>मेरी Study Plan</h2>' +
            "<p><b>" + esc(p.title) + "</b> · " + p.days + " दिन · रोज़ " +
            p.per + " मिनट · " + esc(planFocusLabel(p.focus)) +
            " · आज दिन " + (todayIdx + 1) + "</p>" +
            planDiagHeadNote(p) + planDiagRefreshNote(p) +
            '<div style="height:10px;border-radius:99px;background:var(--line);' +
            'overflow:hidden;margin:8px 0" role="progressbar" aria-valuenow="' +
            pct + '" aria-valuemin="0" aria-valuemax="100" ' +
            'aria-label="योजना की Progress ' + pct + '%">' +
            '<div style="height:100%;width:' + pct +
            '%;background:var(--accent,#0e7490);border-radius:99px"></div></div>' +
            "<p>" + doneN + " / " + total + " टेस्ट हो गए (" + pct + "%) · " +
            (total - doneN) + " टेस्ट बचे</p>" +
            '<p style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-ghost" data-plan-shift>' +
            "आज से फिर शुरू करो</button>" +
            '<button type="button" class="btn btn-ghost" data-plan-ics>' +
            _T("📅 Calendar में डालो", "📅 Add to Calendar") +
            '</button>' +
            '<button type="button" class="btn btn-ghost" data-plan-print>' +
            _T("🖨️ Print Plan", "🖨️ Print Plan") + '</button>' +
            '<button type="button" class="btn btn-ghost" data-plan-clear>' +
            "योजना बदलो</button></p>" +
            "<p style=\"color:var(--muted)\">" +
            _T("Calendar file डाउनलोड होगी — उसे खोलते ही रोज़ सुबह 7 बजे की पढ़ाई और 15 मिनट पहले का reminder फोन में लग जाएगा।",
              "A calendar file will download - open it to add daily 7 AM study events with a 15-minute reminder.") +
            "</p></section>" + missedHtml +
            order.map(function (i) {
              return planDayHtml(p, i, todayIdx);
            }).join("");
        }
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-plan-back>' +
          "← वापस जाएँ</button></p>" + body + "</div>";
        var planExamSel = document.getElementById("er-plan-exam");
        if (planExamSel) planExamSel.addEventListener("change", function () {
          erPlanDraft.exam = planExamSel.value;
          renderPlan();
        });
        window.scrollTo(0, 0);
      }

      /* ===== Speed split 3 (12 Dec 2026): अपना टेस्ट खुद
         बनाओ, स्तर जाँच, अध्याय-वार पढ़ाई Progress — app.js se
         yahan aaya, erLoadTools par load hota hai. Homepage
         card ke sahayak (customSubjectList, sylSummary aadi)
         app.js mein hain. ===== */
      /* अपना टेस्ट खुद बनाओ (11 Dec 2026): परीक्षा/विषय/अध्याय,
         सवाल, समय, mode और भाषा खुद चुनो — सवाल मौजूदा पेपरों से
         ही आते हैं, नए सवाल नहीं बनते। */
      var ER_CUSTOM_BUILDER = 1;
      var erCustomCfg = null;
      function customCfgLoad() {
        if (erCustomCfg) return erCustomCfg;
        var d = { src: "exam", exam: "", subject: "", chapter: "",
          count: 25, minutes: 0, mode: "exam", level: "mix", fresh: "on",
          lang: (window.erUiLangPref === "en" ? "en" : "both") };
        try {
          var s = JSON.parse(localStorage.getItem("erCustomCfg") || "null");
          if (s && typeof s === "object") {
            for (var k in d) if (s[k] != null) d[k] = s[k];
          }
        } catch (e) {}
        if (["exam", "subject", "weak"].indexOf(d.src) === -1) d.src = "exam";
        if (["mix", "easy", "med", "hard"].indexOf(d.level) === -1) d.level = "mix";
        if (["on", "off"].indexOf(d.fresh) === -1) d.fresh = "on";
        erCustomCfg = d;
        return d;
      }
      function customCfgSave() {
        try { localStorage.setItem("erCustomCfg", JSON.stringify(erCustomCfg)); } catch (e) {}
      }
      function customExamList() {
        var out = [];
        EXAM_CATALOG.forEach(function (cat) {
          cat.exams.forEach(function (def) {
            var tests = 0, qs = 0;
            CATEGORIES.forEach(function (c) {
              if (examKeyOf(c.id) === def.key) {
                tests++; qs += (c.__eff != null ? c.__eff : c.questions.length);
              }
            });
            if (tests) out.push({ key: def.key, title: def.title, tests: tests, qs: qs });
          });
        });
        return out;
      }
      /* Smart Test (14 Dec 2026): star sawal ki lambai, vikalp,
         hal ke charan aur ankon se anumaanit hai — UI mein ye
         saaf likha hai, pakka daava nahi. Seema asal sawalon ke
         vitaran se naapi gayi (lagbhag teen barabar hisse). */
      function customLevelOf(q) {
        var ql = String((q && q.q) || "").length;
        var ol = 0;
        ((q && q.o) || []).forEach(function (x) { ol += String(x).length; });
        var el = String((q && q.e) || "").length;
        var nums = (String((q && q.q) || "").match(/\d+/g) || []).length;
        var fig = (q && (q.img || String(q.q || "").indexOf("[आकृति") !== -1)) ? 0.7 : 0;
        var sc = ql / 90 + ol / 60 + el / 220 + nums * 0.15 + fig;
        return sc < 2.3 ? "easy" : (sc > 3.45 ? "hard" : "med");
      }
      function customLevelLabel(level) {
        return level === "easy" ? _T("Easy स्तर", "Easy level")
          : level === "med" ? _T("Medium स्तर", "Medium level")
          : level === "hard" ? _T("Hard स्तर", "Hard level")
          : _T("सभी स्तर", "All levels");
      }
      /* Dohraav-rok: Smart/Custom test mein aaye sawal yaad rahte
         hain (erSmartSeen, sirf isi browser mein); "naye sawal"
         chalu ho to woh dobara nahi aate. Kamzor test ki asal
         galti wale sawal isse bahar hain — unka dohraav hi ilaaj hai. */
      function customSeenLoad() {
        try {
          var v = JSON.parse(localStorage.getItem("erSmartSeen") || "null");
          return (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
        } catch (e) { return {}; }
      }
      function customSeenMark(items) {
        var seen = customSeenLoad(), now = Date.now();
        items.forEach(function (it) {
          if (it.pid && typeof it.qi === "number") seen[it.pid + "|" + it.qi] = now;
        });
        var keys = Object.keys(seen);
        if (keys.length > 6000) {
          keys.sort(function (a, b) { return seen[a] - seen[b]; });
          keys.slice(0, keys.length - 6000).forEach(function (k) { delete seen[k]; });
        }
        try { localStorage.setItem("erSmartSeen", JSON.stringify(seen)); } catch (e) {}
      }
      /* Kamzor adhyay: galti-notebook (erMistakes) se adhyay/khand
         ka vajan — jitni baar galat, utna zyada; samay poora
         (due) ho to aur vajan. Sirf apna data, doosron ka nahi. */
      function customWeakInfo() {
        var m = {};
        try {
          m = (typeof mistLoad === "function") ? mistLoad()
            : JSON.parse(localStorage.getItem("erMistakes") || "{}");
        } catch (e) { m = {}; }
        if (!m || typeof m !== "object") m = {};
        var now = Date.now(), groups = {}, papers = {}, exact = {}, total = 0;
        Object.keys(m).forEach(function (pid) {
          var cat = null;
          try { cat = findCat(pid); } catch (e) {}
          if (!cat) return;
          Object.keys(m[pid] || {}).forEach(function (qi) {
            var e = m[pid][qi] || {};
            var w = (e.n || 1) + (((e.due || 0) <= now) ? 1 : 0);
            total++;
            exact[pid + "|" + qi] = 1;
            if (!papers[pid]) papers[pid] = { cat: cat, w: 0, n: 0 };
            papers[pid].w += w; papers[pid].n++;
            var label = "";
            try {
              var subj = customSubjectOf(cat);
              label = subj ? subj + " — " + customChapterOf(cat)
                : customSecName(cat, +qi, "");
            } catch (e2) {}
            if (!label) label = cat.name || pid;
            if (!groups[label]) groups[label] = { label: label, w: 0, n: 0 };
            groups[label].w += w; groups[label].n++;
          });
        });
        return {
          total: total, exact: exact,
          groups: Object.keys(groups).map(function (k) { return groups[k]; })
            .sort(function (a, b) { return b.w - a.w || b.n - a.n; }).slice(0, 5),
          papers: Object.keys(papers).map(function (k) { return papers[k]; })
            .sort(function (a, b) { return b.w - a.w || b.n - a.n; })
            .slice(0, 12).map(function (x) { return x.cat; })
        };
      }
      function customPool(cfg) {
        if (cfg.src === "weak") return customWeakInfo().papers;
        if (cfg.src === "subject") {
          return CATEGORIES.filter(function (c) {
            return customSubjectOf(c) === cfg.subject &&
              (!cfg.chapter || customChapterOf(c) === cfg.chapter);
          });
        }
        return CATEGORIES.filter(function (c) { return examKeyOf(c.id) === cfg.exam; });
      }
      function customSourceLabel(cfg) {
        if (cfg.src === "weak") return _T("कमज़ोर अध्याय", "Weak chapters");
        if (cfg.src === "subject") {
          return cfg.subject + (cfg.chapter ? " — " + cfg.chapter : "");
        }
        var list = customExamList();
        for (var i = 0; i < list.length; i++) {
          if (list[i].key === cfg.exam) return list[i].title;
        }
        return "परीक्षा";
      }
      function customChip(group, value, label, on) {
        return '<button type="button" class="er-cat-pill' + (on ? " active" : "") +
          '" data-custom-chip="' + group + ":" + value + '" aria-pressed="' +
          (on ? "true" : "false") + '">' + label + '</button>';
      }
      function customSelect(id, label, options, value) {
        var opts = options.map(function (o) {
          return '<option value="' + esc(o.value).replace(/"/g, "&quot;") + '"' +
            (o.value === value ? " selected" : "") + '>' + esc(o.label) + '</option>';
        }).join("");
        return '<label style="display:block;margin:14px 0 6px;font-weight:700">' + label + '</label>' +
          '<select id="' + id + '" aria-label="' + label + '" style="width:100%;max-width:560px;' +
          'min-height:48px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;' +
          'background:var(--surface);color:var(--ink);font:inherit">' + opts + '</select>';
      }
      var erCustomError = "";
      function renderCustomBuilder() {
        erSaveView({ v: "builder" });
        if (!erRequireLogin(function () { renderCustomBuilder(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var cfg = customCfgLoad();
        var exams = customExamList();
        var subjects = customSubjectList();
        if (!cfg.exam && exams.length) cfg.exam = exams[0].key;
        if (!cfg.subject && subjects.length) cfg.subject = subjects[0].name;
        var chapters = cfg.src === "subject" ? customChapterList(cfg.subject) : [];
        if (cfg.chapter && !chapters.some(function (c) { return c.name === cfg.chapter; })) {
          cfg.chapter = "";
        }
        var pool = customPool(cfg);
        var poolQ = 0;
        pool.forEach(function (c) { poolQ += (c.__eff != null ? c.__eff : c.questions.length); });
        var minutes = cfg.minutes || cfg.count;
        var srcHtml =
          '<div class="er-cat-pills" role="group" aria-label="स्रोत चुनो">' +
          customChip("src", "exam", _T("परीक्षा से", "From exam"), cfg.src === "exam") +
          customChip("src", "subject", _T("विषय से", "From subject"), cfg.src === "subject") +
          customChip("src", "weak", _T("🎯 कमज़ोर अध्याय", "🎯 Weak chapters"), cfg.src === "weak") +
          '</div>';
        var pickHtml = "";
        if (cfg.src === "weak") {
          var wi = customWeakInfo();
          if (wi.total && wi.groups.length) {
            pickHtml = '<div style="margin:14px 0;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px">' +
              '<b>' + _T("तुम्हारी गलतियों से सबसे कमज़ोर अध्याय", "Your weakest chapters from your mistakes") + '</b>' +
              '<ul style="margin:8px 0 0;padding-left:20px">' +
              wi.groups.map(function (g) {
                return '<li>' + esc(g.label) + ' — <span class="num">' + g.n + '</span> ' +
                  _T("गलतियाँ", "mistakes") + '</li>';
              }).join("") + '</ul>' +
              '<p style="margin:8px 0 0;color:var(--muted)">' +
              _T("टेस्ट में वही सवाल शामिल होंगे जिनमें गलती हुई थी, साथ में उन्हीं अध्यायों के नए सवाल।",
                 "The test includes the questions you got wrong, plus new questions from the same chapters.") +
              '</p></div>';
          } else {
            pickHtml = '<p role="alert" style="margin:14px 0;color:#b91c1c;font-weight:700">' +
              _T("अभी गलती-notebook खाली है — पहले कोई टेस्ट दो, गलतियाँ अपने आप यहाँ जुड़ेंगी। तब तक परीक्षा या विषय से टेस्ट बनाओ।",
                 "Your mistake notebook is empty — take a test first and mistakes will collect here. Till then, build a test from an exam or subject.") +
              '</p>';
          }
        } else if (cfg.src === "exam") {
          pickHtml = customSelect("er-custom-exam", "परीक्षा चुनो",
            exams.map(function (e) {
              return { value: e.key, label: e.title + " · " + e.tests + " टेस्ट · " + e.qs + " सवाल" };
            }), cfg.exam);
        } else {
          pickHtml = customSelect("er-custom-subject", "विषय चुनो",
            subjects.map(function (s) {
              return { value: s.name, label: s.name + " · " + s.tests + " टेस्ट · " + s.qs + " सवाल" };
            }), cfg.subject);
          pickHtml += customSelect("er-custom-chapter", "अध्याय चुनो",
            [{ value: "", label: "सभी अध्याय" }].concat(chapters.map(function (c) {
              return { value: c.name, label: c.name + " · " + c.qs + " सवाल" };
            })), cfg.chapter);
        }
        var countHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">कितने सवाल</label>' +
          '<div class="er-cat-pills" role="group" aria-label="सवालों की संख्या">' +
          [10, 25, 50, 100].map(function (n) {
            return customChip("count", n, String(n), cfg.count === n);
          }).join("") + '</div>';
        var timeHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">समय</label>' +
          '<div class="er-cat-pills" role="group" aria-label="समय चुनो">' +
          customChip("minutes", 0, "स्वतः (" + cfg.count + " मिनट)", !cfg.minutes) +
          [10, 20, 30, 60, 90].map(function (n) {
            return customChip("minutes", n, n + " मिनट", cfg.minutes === n);
          }).join("") + '</div>';
        var modeHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">तरीका</label>' +
          '<div class="er-cat-pills" role="group" aria-label="तरीका चुनो">' +
          customChip("mode", "practice", "अभ्यास", cfg.mode === "practice") +
          customChip("mode", "exam", "परीक्षा", cfg.mode === "exam") +
          customChip("mode", "hall", "Exam Hall", cfg.mode === "hall") +
          customChip("mode", "sectional", "सेक्शन टाइमर", cfg.mode === "sectional") +
          '</div>';
        var levelHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">' +
          _T("सवाल का स्तर", "Question level") + '</label>' +
          '<div class="er-cat-pills" role="group" aria-label="' +
          _T("सवाल का स्तर चुनो", "Choose question level") + '">' +
          customChip("level", "mix", _T("सभी स्तर", "All levels"), cfg.level === "mix") +
          customChip("level", "easy", "Easy", cfg.level === "easy") +
          customChip("level", "med", "Medium", cfg.level === "med") +
          customChip("level", "hard", "Hard", cfg.level === "hard") +
          '</div>' +
          '<p style="margin:6px 0 0;color:var(--muted);font-size:13px">' +
          _T("स्तर सवाल की लंबाई और हल के चरणों से अनुमानित है।",
             "Level is estimated from question length and solution steps.") + '</p>';
        var freshHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">' +
          _T("दोहराव", "Repetition") + '</label>' +
          '<div class="er-cat-pills" role="group" aria-label="' +
          _T("दोहराव चुनो", "Choose repetition") + '">' +
          customChip("fresh", "on", _T("सिर्फ़ नए सवाल", "Only new questions"), cfg.fresh === "on") +
          customChip("fresh", "off", _T("दोहराव चलेगा", "Repeats allowed"), cfg.fresh === "off") +
          '</div>';
        var langHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">भाषा</label>' +
          '<div class="er-cat-pills" role="group" aria-label="भाषा चुनो">' +
          customChip("lang", "both", "दोनों", cfg.lang === "both") +
          customChip("lang", "hi", "हिंदी", cfg.lang === "hi") +
          customChip("lang", "en", "English", cfg.lang === "en") +
          '</div>';
        var enough = poolQ >= 5 && cfg.src !== "weak" ||
          (cfg.src === "weak" && customWeakInfo().total > 0 && poolQ >= 5);
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-custom-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="अपना टेस्ट खुद बनाओ">' +
          '<h2>अपना टेस्ट खुद बनाओ</h2>' +
          srcHtml + pickHtml + countHtml + levelHtml + freshHtml + timeHtml + modeHtml + langHtml +
          '<p style="margin-top:16px"><b>' + esc(customSourceLabel(cfg)) + '</b> से ' +
          '<span class="num">' + Math.min(cfg.count, poolQ) + '</span> सवाल · ' +
          '<span class="num">' + minutes + '</span> मिनट' +
          ' · ' + esc(customLevelLabel(cfg.level)) +
          (cfg.fresh === "on" ? ' · ' + _T("सिर्फ़ नए सवाल", "Only new questions") : '') +
          (poolQ < cfg.count ? ' · इस स्रोत में कुल <span class="num">' + poolQ + '</span> सवाल हैं' : '') +
          '</p>' +
          (erCustomError ? '<p role="alert" style="color:#b91c1c;font-weight:700">' + esc(erCustomError) + '</p>' : '') +
          '<p><button class="btn btn-primary" type="button" id="er-custom-start"' +
          (enough ? '' : ' disabled') + '>टेस्ट शुरू करो</button></p>' +
          '</section></div>';
        window.scrollTo(0, 0);
        app.querySelectorAll("[data-custom-chip]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = b.getAttribute("data-custom-chip").split(":");
            var key = p[0], val = p.slice(1).join(":");
            if (key === "count" || key === "minutes") val = +val;
            cfg[key] = val;
            if (key === "src" || key === "subject") cfg.chapter = "";
            erCustomError = "";
            customCfgSave();
            renderCustomBuilder();
          });
        });
        var exSel = document.getElementById("er-custom-exam");
        if (exSel) exSel.addEventListener("change", function () {
          cfg.exam = exSel.value; erCustomError = ""; customCfgSave(); renderCustomBuilder();
        });
        var subSel = document.getElementById("er-custom-subject");
        if (subSel) subSel.addEventListener("change", function () {
          cfg.subject = subSel.value; cfg.chapter = ""; erCustomError = "";
          customCfgSave(); renderCustomBuilder();
        });
        var chSel = document.getElementById("er-custom-chapter");
        if (chSel) chSel.addEventListener("change", function () {
          cfg.chapter = chSel.value; erCustomError = ""; customCfgSave(); renderCustomBuilder();
        });
        var startBtn = document.getElementById("er-custom-start");
        if (startBtn) startBtn.addEventListener("click", function () {
          if (erLoggedIn) enterFullScreenAuto();
          startCustomTest();
        });
      }
      function customShuffle(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        return arr;
      }
      function customSecName(entry, idx, fallback) {
        var secs = entry.sections;
        if (secs) {
          for (var i = 0; i < secs.length; i++) {
            if (idx >= secs[i].from && idx <= secs[i].to) return secs[i].name;
          }
        }
        return fallback;
      }
      function startCustomTest() {
        var cfg = customCfgLoad();
        customCfgSave();
        var pool = customPool(cfg);
        if (!pool.length) {
          erCustomError = "इस स्रोत में टेस्ट नहीं मिला — दूसरा स्रोत चुनो।";
          renderCustomBuilder();
          return;
        }
        var label = customSourceLabel(cfg);
        var weakInfo = cfg.src === "weak" ? customWeakInfo() : null;
        var seenQ = cfg.fresh === "on" ? customSeenLoad() : {};
        var order = cfg.src === "weak" ? pool.slice() : customShuffle(pool.slice());
        var collected = [], seen = {}, usedSrc = [];
        showTestLoading({ name: "अपना टेस्ट बन रहा है" });
        var i = 0, loaded = 0;
        function finish() {
          if (collected.length < 5) {
            erCustomError = "इतने सवाल नहीं मिले — दूसरा स्रोत या कम सवाल चुनो।";
            renderCustomBuilder();
            return;
          }
          var groups = {}, groupOrder = [];
          collected.forEach(function (it) {
            if (!groups[it.sec]) { groups[it.sec] = []; groupOrder.push(it.sec); }
            groups[it.sec].push(it);
          });
          var qs = [], sections = [], srcIds = [], origIdx = [];
          groupOrder.forEach(function (sec) {
            var from = qs.length;
            customShuffle(groups[sec]).forEach(function (it) {
              qs.push(it.q); srcIds.push(it.pid); origIdx.push(it.qi);
            });
            sections.push({ name: sec, from: from, to: qs.length - 1 });
          });
          customSeenMark(collected);
          var negCount = {}, marksCount = {}, negLabelOf = {};
          usedSrc.forEach(function (c) {
            var neg = (c.neg != null ? c.neg : 0.25);
            negCount[neg] = (negCount[neg] || 0) + 1;
            negLabelOf[neg] = (c.negLabel != null ? c.negLabel : String(neg));
            var mk = (c.marksEach != null ? c.marksEach : 1);
            marksCount[mk] = (marksCount[mk] || 0) + 1;
          });
          function mostCommon(map, dflt) {
            var best = dflt, bestN = -1;
            Object.keys(map).forEach(function (k) {
              if (map[k] > bestN) { bestN = map[k]; best = k; }
            });
            return best;
          }
          var neg = +mostCommon(negCount, 0.25);
          var test = {
            id: "custom-" + Date.now(),
            name: "अपना टेस्ट — " + label +
              (cfg.level !== "mix" ? " · " + customLevelLabel(cfg.level) : ""),
            en: "Custom Test · " + label +
              (cfg.level !== "mix" ? " · " + cfg.level : ""),
            questions: qs,
            minutes: cfg.minutes || qs.length,
            marksEach: +mostCommon(marksCount, 1),
            negEach: neg,
            negLabel: negLabelOf[neg] || String(neg),
            sections: sections,
            __srcIds: srcIds,
            __origIdx: origIdx,
            retryOnly: true,
            __opts: qs.map(function (q) {
              return String((q.o && q.o.length) || 4);
            }).join("")
          };
          startTest(test, cfg.mode, null, cfg.lang);
        }
        function next() {
          if (!document.getElementById("tb-loading")) return;
          var loadCap = (cfg.level !== "mix" || cfg.src === "weak") ? 24 : 14;
          if (collected.length >= cfg.count || i >= order.length || loaded >= loadCap) {
            finish();
            return;
          }
          var entry = order[i++];
          ensureTestData(entry.id, function (ok) {
            loaded++;
            if (ok) {
              var full = findCat(entry.id);
              if (full && full.questions) {
                var valid = [], mistakeFirst = [];
                full.questions.forEach(function (q, qi) {
                  if (!q || q.del || q.unv) return;
                  if (!q.o || q.o.length < 2) return;
                  if (typeof q.a !== "number" || q.a < 0 || q.a >= q.o.length) return;
                  var isMist = !!(weakInfo && weakInfo.exact[entry.id + "|" + qi]);
                  if (cfg.level !== "mix" && customLevelOf(q) !== cfg.level) return;
                  if (cfg.fresh === "on" && !isMist && seenQ[entry.id + "|" + qi]) return;
                  if (isMist) mistakeFirst.push(qi); else valid.push(qi);
                });
                customShuffle(valid);
                valid = mistakeFirst.concat(valid);
                var remainingTests = Math.max(1, Math.min(4, order.length - i + 1));
                var take = Math.max(2, Math.ceil((cfg.count - collected.length) / remainingTests));
                var added = 0;
                for (var vi = 0; vi < valid.length && added < take &&
                     collected.length < cfg.count; vi++) {
                  var q = full.questions[valid[vi]];
                  var key = String(q.q || "").replace(/\s+/g, " ").trim().slice(0, 140) +
                    "|" + (q.o || []).join("|").slice(0, 80);
                  if (seen[key]) continue;
                  seen[key] = 1;
                  var secLabel = label;
                  if (cfg.src === "subject") secLabel = cfg.subject;
                  else if (cfg.src === "weak") {
                    try {
                      var sbj = customSubjectOf(full);
                      secLabel = sbj ? sbj + " — " + customChapterOf(full)
                        : customSecName(full, valid[vi], label);
                    } catch (e3) { secLabel = customSecName(full, valid[vi], label); }
                  } else secLabel = customSecName(full, valid[vi], label);
                  collected.push({
                    q: q, pid: entry.id, qi: valid[vi], sec: secLabel
                  });
                  added++;
                }
                if (added) usedSrc.push(full);
              }
            }
            next();
          });
        }
        next();
      }

      /* स्तर जाँच (12 Dec 2026): परीक्षा चुनो — हर खंड से बराबर
         असली सवाल आते हैं, result पर खंड-वार स्तर (कमज़ोर पहले),
         कमज़ोर खंड का सीधा अभ्यास और पिछली जाँचों का इतिहास।
         सवाल मौजूदा पेपरों से ही आते हैं; इतिहास सिर्फ़ इसी
         browser में (erDiag) रहता है। */
      var ER_DIAG = 1;
      var erDiagError = "";
      function diagCfgLoad() {
        var d = { exam: "", count: 25, lang: (window.erUiLangPref === "en" ? "en" : "both"), mist: "on" };
        try {
          var s = JSON.parse(localStorage.getItem("erDiagCfg") || "null");
          if (s && typeof s === "object") {
            for (var k in d) if (s[k] != null) d[k] = s[k];
          }
        } catch (e) {}
        if ([15, 25, 40].indexOf(+d.count) === -1) d.count = 25;
        if (["both", "hi", "en"].indexOf(d.lang) === -1) d.lang = "both";
        if (["on", "off"].indexOf(d.mist) === -1) d.mist = "on";
        return d;
      }
      function diagCfgSave(cfg) {
        try { localStorage.setItem("erDiagCfg", JSON.stringify(cfg)); } catch (e) {}
      }
      function diagHistLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erDiag") || "null");
          return Array.isArray(s) ? s : [];
        } catch (e) { return []; }
      }
      function diagHistSave(h) {
        try { localStorage.setItem("erDiag", JSON.stringify(h.slice(0, 30))); } catch (e) {}
      }
      /* स्तर जाँच -> Study Plan (12 Dec 2026): जाँच के कमज़ोर
         खंड योजना में रोज़ के अभ्यास बनकर अपने आप जुड़ते हैं। */
      var ER_DIAGPLAN = 1;
      function diagLatest(exam) {
        var h = diagHistLoad();
        for (var i = 0; i < h.length; i++) {
          if (h[i].exam === exam) return h[i];
        }
        return null;
      }
      function diagWeakSecs(exam) {
        var e = diagLatest(exam);
        if (!e) return [];
        return (e.secs || []).filter(function (s) {
          return s.attempted >= 3 && s.acc < 75;
        }).sort(function (a, b) { return a.acc - b.acc; })
          .slice(0, 4).map(function (s) {
            return { name: s.name, acc: s.acc };
          });
      }
      function diagPlanData(exam) {
        var secs = diagWeakSecs(exam);
        if (!secs.length) return null;
        var e = diagLatest(exam);
        return { at: e.at, acc: e.acc, secs: secs };
      }
      function diagSecNames(secs) {
        return secs.map(function (s) {
          return "<b>" + esc(s.name) + "</b> (" + s.acc + "%)";
        }).join(" · ");
      }
      function diagPlanFormNote(exam) {
        var d = diagPlanData(exam);
        if (!d)
          return "<p>🎯 स्तर जाँच करोगे तो कमज़ोर खंड का रोज़ अभ्यास " +
            "योजना में अपने आप जुड़ जाएगा।</p>";
        return "<p>🎯 स्तर जाँच (" + diagDate(d.at) +
          ") के कमज़ोर खंड: " + diagSecNames(d.secs) +
          " — इनका रोज़ अभ्यास योजना में अपने आप जुड़ेगा।</p>";
      }
      function planDiagHeadNote(p) {
        if (!p.diag || !p.diag.secs || !p.diag.secs.length) return "";
        return "<p>🎯 स्तर जाँच के कमज़ोर खंड: " +
          diagSecNames(p.diag.secs) +
          " — हर दिन एक खंड का अभ्यास नीचे दिया है।</p>";
      }
      function planDiagRowHtml(p, i, isRev) {
        if (isRev || !p.diag || !p.diag.secs || !p.diag.secs.length)
          return "";
        var n = i - Math.floor((i + 1) / 7);
        var s = p.diag.secs[n % p.diag.secs.length];
        var done = !!(p.done && p.done["diag:" + i]);
        return '<div class="er-plan-diag-row" style="display:flex;' +
          'flex-wrap:wrap;gap:8px;align-items:center;' +
          'justify-content:space-between;padding:10px 0;' +
          'border-top:1px dashed var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0">' +
          (done ? "✓ " : "") + "🎯 <b>खंड अभ्यास — " + esc(s.name) +
          "</b><br>स्तर जाँच में सटीकता <span class=\"num\">" + s.acc +
          "%</span> · <span class=\"num\">15</span> सवाल" +
          (done ? " · हो गया" : "") + "</div>" +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" ' +
          'data-diag-practice="' + esc(s.name).replace(/"/g, "&quot;") +
          '" data-diag-exam="' +
          esc(p.exam).replace(/"/g, "&quot;") +
          '">अभ्यास शुरू करो</button>' +
          '<button type="button" class="btn btn-ghost" ' +
          'data-plan-done="diag:' + i + '" aria-pressed="' +
          (done ? "true" : "false") + '">' +
          (done ? "हो गया ✓" : "हो गया") + "</button></span></div>";
      }
      /* दोबारा स्तर जाँच -> योजना ताज़ा (12 Dec 2026): नई जाँच
         होते ही उसी परीक्षा की योजना के कमज़ोर खंड अपने आप बदलते
         हैं, सुधार दिखता है और अगली जाँच की तारीख़ रहती है। */
      var ER_DIAGREFRESH = 1;
      var erDiagLastRefresh = null;
      function diagPrevEntry(exam, excludeId) {
        var h = diagHistLoad();
        for (var i = 0; i < h.length; i++) {
          if (h[i].exam === exam && h[i].id !== excludeId) return h[i];
        }
        return null;
      }
      function diagSecMap(e) {
        var m = {};
        ((e && e.secs) || []).forEach(function (s) { m[s.name] = s; });
        return m;
      }
      function diagRefreshPlan(entry) {
        var prev = diagPrevEntry(entry.exam, entry.id);
        var prevMap = diagSecMap(prev), nowMap = diagSecMap(entry);
        var improved = [], graduated = [];
        (entry.secs || []).forEach(function (s) {
          var p = prevMap[s.name];
          if (!p || p.attempted < 3 || s.attempted < 3) return;
          if (s.acc > p.acc)
            improved.push({ name: s.name, from: p.acc, to: s.acc });
          if (p.acc < 75 && s.acc >= 75) graduated.push(s.name);
        });
        var info = { id: entry.id, at: entry.at, exam: entry.exam,
          prevAcc: prev ? prev.acc : null, acc: entry.acc,
          improved: improved, graduated: graduated,
          weak: diagWeakSecs(entry.exam), planUpdated: false };
        try {
          var p = planLoad();
          if (p && p.exam === entry.exam) {
            p.diag = diagPlanData(entry.exam);
            p.diagRefresh = { at: entry.at,
              prevAcc: info.prevAcc, acc: entry.acc,
              improved: improved, graduated: graduated };
            planSave(p);
            info.planUpdated = true;
          }
        } catch (e) {}
        erDiagLastRefresh = info;
        return info;
      }
      function diagDeltaText(from, to) {
        var d = to - from;
        return '<b class="num">' + (d > 0 ? "+" : "") + d + '%</b>';
      }
      function diagCompareHtml(e) {
        var prev = diagPrevEntry(e.exam, e.id);
        if (!prev) return "";
        var prevMap = diagSecMap(prev);
        var rows = (e.secs || []).filter(function (s) {
          var p = prevMap[s.name];
          return p && p.attempted >= 3 && s.attempted >= 3;
        }).map(function (s) {
          var p = prevMap[s.name];
          return '<div style="display:flex;flex-wrap:wrap;gap:8px;' +
            'justify-content:space-between;padding:6px 0;' +
            'border-bottom:1px dashed var(--line)"><span><b>' +
            esc(s.name) + '</b></span><span><span class="num">' +
            p.acc + '%</span> → <span class="num">' + s.acc +
            '%</span> · ' + diagDeltaText(p.acc, s.acc) +
            '</span></div>';
        }).join("");
        if (!rows) return "";
        return '<h3 style="margin:14px 0 4px">पिछली जाँच से सुधार</h3>' +
          '<p>कुल सटीकता <span class="num">' + prev.acc +
          '%</span> → <span class="num">' + e.acc + '%</span> · ' +
          diagDeltaText(prev.acc, e.acc) + '</p>' + rows;
      }
      function diagRefreshHtml(e) {
        var info = erDiagLastRefresh;
        if (!info || info.id !== e.id || !info.planUpdated) return "";
        var parts = [];
        if (info.graduated.length)
          parts.push("मज़बूत हो गए: <b>" +
            info.graduated.map(esc).join(", ") + "</b>");
        if (info.weak.length)
          parts.push("अब रोज़ अभ्यास इन खंडों का होगा: " +
            diagSecNames(info.weak));
        else
          parts.push("अब कोई कमज़ोर खंड नहीं बचा — रोज़ का खंड " +
            "अभ्यास योजना से हट गया।");
        return '<p role="status" style="margin-top:12px;padding:10px;' +
          'border:1px solid var(--line);border-radius:8px">' +
          '✓ <b>Study Plan अपने आप ताज़ा हो गई।</b> ' +
          parts.join(" · ") + '</p>';
      }
      function diagRecheckDue(exam) {
        var e = diagLatest(exam);
        if (!e) return null;
        var due = (e.at || 0) + 7 * 24 * 3600 * 1000;
        return { at: e.at, due: due, isDue: Date.now() >= due };
      }
      function diagRecheckHtml(exam) {
        var r = diagRecheckDue(exam);
        if (!r || !r.isDue) return "";
        return '<p role="status" style="padding:10px;border:1px solid ' +
          'var(--line);border-radius:8px">🎯 पिछली स्तर जाँच को ' +
          'सात दिन से ज़्यादा हो गए (' + diagDate(r.at) +
          ') — फिर जाँच करोगे तो सुधार पता चलेगा और योजना अपने ' +
          'आप ताज़ा हो जाएगी।</p>';
      }
      function planDiagRefreshNote(p) {
        var out = "";
        var rf = p.diagRefresh;
        if (rf) {
          var parts = [];
          if (rf.prevAcc != null)
            parts.push(_T("सटीकता <span class=\"num\">", "Accuracy <span class=\"num\">") + rf.prevAcc +
              '%</span> → <span class="num">' + rf.acc + '%</span>');
          if (rf.graduated && rf.graduated.length)
            parts.push("मज़बूत हो गए: <b>" +
              rf.graduated.map(esc).join(", ") + "</b>");
          if (!p.diag || !p.diag.secs || !p.diag.secs.length)
            parts.push("अब कोई कमज़ोर खंड नहीं बचा");
          out += '<p>✓ योजना <span class="num">' + diagDate(rf.at) +
            '</span> की स्तर जाँच से ताज़ा हुई' +
            (parts.length ? " — " + parts.join(" · ") : "") + '।</p>';
        }
        var r = diagRecheckDue(p.exam);
        if (r) {
          out += r.isDue
            ? '<p>🎯 फिर स्तर जाँच का समय हो गया है — नई जाँच से ' +
              'योजना अपने आप ताज़ा हो जाएगी। ' +
              '<button type="button" class="btn btn-ghost" ' +
              'data-diag-open>फिर स्तर जाँच करो</button></p>'
            : '<p>🎯 अगली स्तर जाँच: <span class="num">' +
              diagDate(r.due) + '</span> के बाद।</p>';
        }
        return out;
      }
      /* स्तर जाँच में पिछली गलतियाँ पहले (12 Dec 2026): गलती
         नोटबुक के अध्याय/खंड पहले आते हैं, वही सवाल नहीं दोहरता। */
      var ER_DIAGMIST = 1;
      function diagMistChapKey(c) {
        if (!c) return "";
        var subj = "";
        try { subj = customSubjectOf(c); } catch (e) {}
        if (!subj) return "";
        return subj + " — " + customChapterOf(c);
      }
      function diagMistInfo(examKey) {
        var info = { total: 0, exact: {}, pids: {}, chap: {}, sec: {} };
        if (!examKey) return info;
        var m = {};
        try { m = mistLoad(); } catch (e) {}
        Object.keys(m).forEach(function (pid) {
          var ek = "";
          try { ek = examKeyOf(pid); } catch (e) {}
          if (ek !== examKey) return;
          var cat = null;
          try { cat = findCat(pid); } catch (e) {}
          var ck = diagMistChapKey(cat);
          Object.keys(m[pid] || {}).forEach(function (qi) {
            info.total++;
            info.exact[pid + "|" + qi] = 1;
            info.pids[pid] = (info.pids[pid] || 0) + 1;
            if (ck) info.chap[ck] = (info.chap[ck] || 0) + 1;
            if (cat) {
              var sn = customSecName(cat, +qi, "");
              if (sn) info.sec[sn] = (info.sec[sn] || 0) + 1;
            }
          });
        });
        return info;
      }
      function diagMistTop(map, n) {
        return Object.keys(map).map(function (k) {
          return { name: k, n: map[k] };
        }).sort(function (a, b) { return b.n - a.n; }).slice(0, n || 3);
      }
      function diagMistTopLabels(info) {
        var labels = diagMistTop(info.chap, 3).map(function (x) {
          return x.name;
        });
        if (!labels.length)
          labels = diagMistTop(info.sec, 3).map(function (x) {
            return x.name;
          });
        return labels;
      }
      function diagMistHtml(cfg) {
        var info = diagMistInfo(cfg.exam);
        var head = '<label style="display:block;margin:14px 0 6px;' +
          'font-weight:700">पिछली गलतियों के अध्याय पहले</label>';
        if (!info.total)
          return head + "<p>इस परीक्षा की गलती नोटबुक अभी खाली है — " +
            "टेस्ट दोगे तो गलत सवालों के अध्याय और खंड यहाँ दिखेंगे " +
            "और अगली स्तर जाँच में पहले आएँगे।</p>";
        var top = diagMistTopLabels(info);
        var on = cfg.mist !== "off";
        return head +
          '<div class="er-cat-pills" role="group" ' +
          'aria-label="पिछली गलतियाँ पहले रखो या नहीं">' +
          diagChip("mist", "on", "हाँ, पहले रखो", on) +
          diagChip("mist", "off", "नहीं, सामान्य जाँच", !on) +
          "</div>" +
          "<p>गलती नोटबुक में इस परीक्षा के <b class=\"num\">" +
          info.total + "</b> गलत सवाल हैं" +
          (top.length ? " — सबसे ज़्यादा गलती: <b>" +
            top.map(esc).join("</b> · <b>") + "</b>" : "") +
          "।" + (on
            ? " जाँच में इन्हीं अध्यायों/खंडों के नए सवाल पहले आएँगे; " +
              "वही गलत सवाल दोहराया नहीं जाएगा।"
            : " सामान्य जाँच में हर खंड से बराबर सवाल आएँगे।") +
          "</p>";
      }
      function diagMistResultNote(e) {
        if (!e || !e.mistTotal) return "";
        return "<p>📓 यह जाँच पिछली <b class=\"num\">" +
          e.mistTotal + "</b> गलतियों के अध्याय/खंड पहले रखकर " +
          "बनी थी — वही सवाल दोहराए नहीं गए" +
          (e.mistTop && e.mistTop.length
            ? "; सबसे ज़्यादा गलती वाले क्षेत्र: <b>" +
              e.mistTop.map(esc).join("</b> · <b>") + "</b>"
            : "") + "।</p>";
      }
      function diagLevel(acc, attempted) {
        if (!attempted || attempted < 3)
          return { label: "और सवाल चाहिए", color: "#b45309" };
        if (acc >= 75) return { label: "मज़बूत", color: "#15803d" };
        if (acc >= 55) return { label: "ठीक-ठाक", color: "#0e7490" };
        if (acc >= 35) return { label: "सुधार चाहिए", color: "#b45309" };
        return { label: "शुरुआत से मज़बूत करो", color: "#b91c1c" };
      }
      function diagDate(ts) {
        var d = new Date(ts || Date.now());
        function p(n) { return (n < 10 ? "0" : "") + n; }
        return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
      }
      function diagChip(group, value, label, on) {
        return '<button type="button" class="er-cat-pill' + (on ? " active" : "") +
          '" data-diag-chip="' + group + ":" + value + '" aria-pressed="' +
          (on ? "true" : "false") + '">' + label + '</button>';
      }
      function diagSecRowsHtml(secs, examKey) {
        var sorted = secs.slice().sort(function (a, b) {
          var aa = a.attempted >= 3 ? a.acc : 101;
          var bb = b.attempted >= 3 ? b.acc : 101;
          return aa - bb;
        });
        return sorted.map(function (s) {
          var lv = diagLevel(s.acc, s.attempted);
          var w = Math.max(0, Math.min(100, s.acc || 0));
          return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;' +
            'justify-content:space-between"><b>' + esc(s.name) + '</b>' +
            '<span style="color:' + lv.color + ';font-weight:700">' + lv.label +
            '</span></div>' +
            '<div style="height:10px;border-radius:99px;background:var(--line);' +
            'overflow:hidden;margin:6px 0" role="progressbar" aria-valuenow="' + w +
            '" aria-valuemin="0" aria-valuemax="100" aria-label="' +
            esc(s.name).replace(/"/g, "&quot;") + ' सटीकता ' + w + '%">' +
            '<div style="height:100%;width:' + w + '%;background:' + lv.color +
            '"></div></div>' +
            '<span class="num">' + s.correct + '/' + s.attempted +
            '</span> सही · सटीकता <span class="num">' + s.acc + '%</span>' +
            (examKey && s.attempted >= 3 && s.acc < 75
              ? ' <button type="button" class="btn btn-ghost" data-diag-practice="' +
                esc(s.name).replace(/"/g, "&quot;") + '" data-diag-exam="' +
                esc(examKey).replace(/"/g, "&quot;") +
                '">इस खंड का अभ्यास</button>'
              : "") +
            '</div>';
        }).join("");
      }
      function diagHistHtml() {
        var h = diagHistLoad();
        if (!h.length)
          return '<p>अभी कोई स्तर जाँच नहीं हुई। पहली जाँच से पता चलेगा ' +
            'कौन-सा खंड मज़बूत है और कहाँ सुधार चाहिए।</p>';
        var rows = h.slice(0, 5).map(function (e, idx) {
          var prev = null;
          for (var i = idx + 1; i < h.length; i++) {
            if (h[i].exam === e.exam) { prev = h[i]; break; }
          }
          var delta = "";
          if (prev) {
            var dd = e.acc - prev.acc;
            delta = ' · पिछली जाँच से <b class="num">' +
              (dd > 0 ? "+" : "") + dd + '%</b>';
          }
          var weak = (e.secs || []).filter(function (s) {
            return s.attempted >= 3;
          }).sort(function (a, b) { return a.acc - b.acc; })[0];
          return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
            '<b>' + esc(e.title || "परीक्षा") + '</b> · <span class="num">' +
            diagDate(e.at) + '</span><br>सटीकता <b class="num">' + e.acc +
            '%</b> · <span class="num">' + e.correct + '/' +
            (e.correct + e.wrong) + '</span> सही' + delta +
            (weak ? '<br>सबसे कमज़ोर खंड: <b>' + esc(weak.name) +
              '</b> (<span class="num">' + weak.acc + '%</span>)' : "") +
            '</div>';
        }).join("");
        return rows +
          '<p style="margin-top:12px"><button type="button" class="btn btn-ghost" ' +
          'data-diag-clear>जाँच का इतिहास मिटाओ</button></p>';
      }
      function renderDiag() {
        erSaveView({ v: "diag" });
        if (!erRequireLogin(function () { renderDiag(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var cfg = diagCfgLoad();
        var exams = customExamList();
        if (!cfg.exam || !exams.some(function (e) { return e.key === cfg.exam; }))
          cfg.exam = exams.length ? exams[0].key : "";
        var title = "";
        exams.forEach(function (e) { if (e.key === cfg.exam) title = e.title; });
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-diag-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="स्तर जाँच">' +
          '<h2>🎯 स्तर जाँच</h2>' +
          '<p>परीक्षा चुनो — हर खंड से बराबर असली सवाल आएँगे। ' +
          'अंत में खंड-वार स्तर मिलेगा: कौन-सा खंड मज़बूत है, कहाँ सुधार चाहिए।</p>' +
          customSelect("er-diag-exam", "परीक्षा",
            exams.map(function (e) {
              return { value: e.key,
                label: e.title + " · " + erFmt(e.qs) + " सवाल" };
            }), cfg.exam) +
          '<label style="display:block;margin:14px 0 6px;font-weight:700">सवाल</label>' +
          '<div class="er-cat-pills" role="group" aria-label="सवाल चुनो">' +
          diagChip("count", "15", "15 सवाल · 15 मिनट", cfg.count === 15) +
          diagChip("count", "25", "25 सवाल · 25 मिनट", cfg.count === 25) +
          diagChip("count", "40", "40 सवाल · 40 मिनट", cfg.count === 40) +
          '</div>' +
          '<label style="display:block;margin:14px 0 6px;font-weight:700">भाषा</label>' +
          '<div class="er-cat-pills" role="group" aria-label="भाषा चुनो">' +
          diagChip("lang", "both", "दोनों", cfg.lang === "both") +
          diagChip("lang", "hi", "हिंदी", cfg.lang === "hi") +
          diagChip("lang", "en", "English", cfg.lang === "en") +
          '</div>' + diagMistHtml(cfg) +
          (erDiagError ? '<p role="alert" style="color:#b91c1c;font-weight:700">' +
            esc(erDiagError) + '</p>' : '') +
          '<p style="margin-top:16px"><button class="btn btn-primary" type="button" ' +
          'id="er-diag-start"' + (cfg.exam ? '' : ' disabled') +
          '>स्तर जाँच शुरू करो — ' + esc(title) + '</button></p>' +
          '</section>' +
          '<section class="tb-card" aria-label="पिछली स्तर जाँच" style="margin-top:16px">' +
          '<h2>पिछली स्तर जाँच</h2>' + diagRecheckHtml(cfg.exam) +
          diagHistHtml() +
          '</section></div>';
        window.scrollTo(0, 0);
        var sel = document.getElementById("er-diag-exam");
        if (sel) sel.addEventListener("change", function () {
          cfg.exam = sel.value; erDiagError = "";
          diagCfgSave(cfg); renderDiag();
        });
        app.querySelectorAll("[data-diag-chip]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = b.getAttribute("data-diag-chip").split(":");
            if (p[0] === "count") cfg.count = +p[1];
            else if (p[0] === "mist") cfg.mist = p[1];
            else cfg.lang = p[1];
            erDiagError = "";
            diagCfgSave(cfg); renderDiag();
          });
        });
        var startBtn = document.getElementById("er-diag-start");
        if (startBtn) startBtn.addEventListener("click", function () {
          if (erLoggedIn) enterFullScreenAuto();
          diagCfgSave(cfg);
          startDiag(cfg.exam, cfg.count, cfg.lang, "",
            cfg.mist !== "off");
        });
      }
      function diagMostCommon(map, dflt) {
        var best = dflt, bestN = -1;
        Object.keys(map).forEach(function (k) {
          if (map[k] > bestN) { bestN = map[k]; best = k; }
        });
        return best;
      }
      function startDiag(examKey, count, lang, focusSec, useMist) {
        var exams = customExamList(), title = "परीक्षा";
        exams.forEach(function (e) { if (e.key === examKey) title = e.title; });
        var pool = CATEGORIES.filter(function (c) {
          return examKeyOf(c.id) === examKey;
        });
        if (!pool.length) {
          erDiagError = "इस परीक्षा में टेस्ट नहीं मिला — दूसरी परीक्षा चुनो।";
          renderDiag();
          return;
        }
        var mistInfo = (useMist && !focusSec)
          ? diagMistInfo(examKey) : null;
        if (mistInfo && !mistInfo.total) mistInfo = null;
        var order = customShuffle(pool.slice());
        if (mistInfo) {
          order.sort(function (a, b) {
            function w(c) {
              return (mistInfo.chap[diagMistChapKey(c)] || 0) * 3 +
                (mistInfo.pids[c.id] || 0);
            }
            return w(b) - w(a);
          });
        }
        var buckets = {}, secOrder = [], seen = {}, usedSrc = [];
        showTestLoading({ name: focusSec ? "खंड अभ्यास बन रहा है" : "स्तर जाँच बन रही है" });
        var i = 0, loaded = 0;
        function bucketTotal() {
          return secOrder.reduce(function (a, s) {
            return a + buckets[s].length;
          }, 0);
        }
        function finish() {
          var picked = [];
          secOrder.forEach(function (s) {
            customShuffle(buckets[s]);
            if (mistInfo) buckets[s].sort(function (a, b) {
              return (b.mw || 0) - (a.mw || 0);
            });
          });
          if (mistInfo) secOrder.sort(function (a, b) {
            return (mistInfo.sec[b] || 0) - (mistInfo.sec[a] || 0);
          });
          var round = 0, progressed = true;
          while (picked.length < count && progressed) {
            progressed = false;
            for (var si = 0; si < secOrder.length &&
                 picked.length < count; si++) {
              var b = buckets[secOrder[si]];
              if (round < b.length) {
                picked.push(b[round]);
                progressed = true;
              }
            }
            round++;
          }
          if (picked.length < 5) {
            erDiagError = "इतने सवाल नहीं मिले — दूसरी परीक्षा चुनो।";
            renderDiag();
            return;
          }
          var groups = {}, groupOrder = [];
          picked.forEach(function (it) {
            if (!groups[it.sec]) { groups[it.sec] = []; groupOrder.push(it.sec); }
            groups[it.sec].push(it);
          });
          var qs = [], sections = [], srcIds = [], origIdx = [];
          groupOrder.forEach(function (sec) {
            var from = qs.length;
            groups[sec].forEach(function (it) {
              qs.push(it.q); srcIds.push(it.pid); origIdx.push(it.qi);
            });
            sections.push({ name: sec, from: from, to: qs.length - 1 });
          });
          var negCount = {}, marksCount = {}, negLabelOf = {};
          usedSrc.forEach(function (c) {
            var neg = (c.neg != null ? c.neg : 0.25);
            negCount[neg] = (negCount[neg] || 0) + 1;
            negLabelOf[neg] = (c.negLabel != null ? c.negLabel : String(neg));
            var mk = (c.marksEach != null ? c.marksEach : 1);
            marksCount[mk] = (marksCount[mk] || 0) + 1;
          });
          var neg = +diagMostCommon(negCount, 0.25);
          var test = {
            id: (focusSec ? "diagfocus-" : "diag-") + Date.now(),
            name: focusSec
              ? "खंड अभ्यास — " + focusSec
              : "स्तर जाँच — " + title,
            en: focusSec ? "Section Practice · " + focusSec
              : "Level Check · " + title,
            questions: qs,
            minutes: qs.length,
            marksEach: +diagMostCommon(marksCount, 1),
            negEach: neg,
            negLabel: negLabelOf[neg] || String(neg),
            sections: sections,
            retryOnly: true,
            __srcIds: srcIds,
            __origIdx: origIdx,
            __diag: focusSec ? null : { exam: examKey, title: title,
              mist: mistInfo ? { total: mistInfo.total,
                top: diagMistTopLabels(mistInfo) } : null },
            __opts: qs.map(function (q) {
              return String((q.o && q.o.length) || 4);
            }).join("")
          };
          startTest(test, focusSec ? "practice" : "exam", null, lang || "both");
        }
        function next() {
          if (!document.getElementById("tb-loading")) return;
          var enough = bucketTotal() >= count * 3 &&
            (focusSec || secOrder.length >= 2 || loaded >= 6);
          if ((enough && loaded >= 3) || i >= order.length || loaded >= 10) {
            finish();
            return;
          }
          var entry = order[i++];
          ensureTestData(entry.id, function (ok) {
            loaded++;
            if (ok) {
              var full = findCat(entry.id);
              if (full && full.questions) {
                var added = 0;
                full.questions.forEach(function (q, qi) {
                  if (!q || q.del || q.unv) return;
                  if (!q.o || q.o.length < 2) return;
                  if (typeof q.a !== "number" || q.a < 0 ||
                      q.a >= q.o.length) return;
                  var sec = customSecName(full, qi, title);
                  if (focusSec && sec !== focusSec) return;
                  var key = String(q.q || "").replace(/\s+/g, " ")
                    .trim().slice(0, 140) + "|" +
                    (q.o || []).join("|").slice(0, 80);
                  if (seen[key]) return;
                  if (mistInfo && mistInfo.exact[full.id + "|" + qi])
                    return;
                  seen[key] = 1;
                  if (!buckets[sec]) { buckets[sec] = []; secOrder.push(sec); }
                  buckets[sec].push({ q: q, sec: sec, pid: full.id,
                    qi: qi, mw: mistInfo
                      ? (mistInfo.sec[sec] || 0) * 2 +
                        (mistInfo.chap[diagMistChapKey(full)] || 0) * 3 +
                        (mistInfo.pids[full.id] ? 1 : 0)
                      : 0 });
                  added++;
                });
                if (added) usedSrc.push(full);
              }
            }
            next();
          });
        }
        next();
      }
      function diagRecord(t, r) {
        if (!t || !t.__diag || !r) return null;
        var secs = getSections(t).map(function (sec) {
          var st = sectionStats(t, r, sec);
          return { name: sec.name, q: st.q, attempted: st.attempted,
            correct: st.correct, wrong: st.wrong, acc: st.acc };
        });
        var entry = {
          id: t.id, at: r.attemptedAt || Date.now(),
          exam: t.__diag.exam, title: t.__diag.title,
          count: r.totalQ, correct: r.correct, wrong: r.wrong,
          skipped: r.skipped, acc: r.accuracy,
          score: r.score, max: r.max, secs: secs,
          mistTotal: (t.__diag.mist && t.__diag.mist.total) || 0,
          mistTop: (t.__diag.mist && t.__diag.mist.top) || []
        };
        var h = diagHistLoad();
        if (!h.some(function (e) { return e.id === entry.id; })) {
          h.unshift(entry);
          diagHistSave(h);
          diagRefreshPlan(entry);
        }
        return entry;
      }
      function diagResultHtml(r, t) {
        if (!t || !t.__diag || !r) return "";
        var e = diagRecord(t, r);
        if (!e) return "";
        var lv = diagLevel(e.acc, e.correct + e.wrong);
        var weak = e.secs.filter(function (s) {
          return s.attempted >= 3;
        }).sort(function (a, b) { return a.acc - b.acc; })[0];
        return '<section class="tb-card" aria-label="स्तर जाँच की रिपोर्ट">' +
          '<h2>🎯 स्तर जाँच — ' + esc(e.title) + '</h2>' +
          '<p>कुल स्तर: <b style="color:' + lv.color + '">' + lv.label +
          '</b> · सटीकता <b class="num">' + e.acc + '%</b></p>' +
          diagSecRowsHtml(e.secs, e.exam) +
          (weak
            ? '<p style="margin-top:12px">पहले <b>' + esc(weak.name) +
              '</b> खंड मज़बूत करो — ऊपर उसी खंड का अभ्यास बटन है।</p>'
            : '') +
          diagMistResultNote(e) +
          diagCompareHtml(e) + diagRefreshHtml(e) +
          '<p style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-primary" data-diag-plan="' +
          esc(e.exam).replace(/"/g, "&quot;") +
          '">इससे Study Plan बनाओ</button>' +
          '<button type="button" class="btn btn-ghost" data-diag-open>' +
          'फिर स्तर जाँच करो</button></p>' +
          '</section>';
      }
      /* अध्याय-वार पढ़ाई Progress (11 Dec 2026): हर अध्याय की स्थिति
         खुद निशान करो — बाकी / चल रहा है / हो गया / दोहराना है।
         अध्याय वही हैं जो साइट के टेस्टों में सच में हैं; Progress
         सिर्फ़ अपने निशानों से बनती है। */
      var ER_SYLLABUS = 1;
      var ER_SYL_STATES = ["बाकी है", "चल रहा है", "हो गया", "दोहराना है"];
      function sylRowHtml(map, c, now) {
        var st = sylState(map, c.subject, c.chapter);
        var e = map[sylKey(c.subject, c.chapter)];
        var due = st === 2 && e && e.t && (now - e.t > 7 * 24 * 3600 * 1000);
        var colors = ["", "#b45309", "#15803d", "#b91c1c"];
        return '<div class="er-syl-row" style="display:flex;flex-wrap:wrap;gap:8px;' +
          'align-items:center;justify-content:space-between;padding:12px 0;' +
          'border-bottom:1px solid var(--line)">' +
          '<div style="flex:1 1 220px;min-width:0"><b>' + esc(c.chapter) + '</b>' +
          (due ? ' <span style="color:#b91c1c;font-weight:700">· दोहराव का समय</span>' : '') +
          '<br><span class="num">' + c.tests + '</span> टेस्ट · <span class="num">' +
          c.qs + '</span> सवाल</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-ghost" data-syl-cycle="' +
          esc(c.subject).replace(/"/g, "&quot;") + '" data-syl-ch="' +
          esc(c.chapter).replace(/"/g, "&quot;") + '" aria-label="' +
          esc(c.chapter).replace(/"/g, "&quot;") + ' की स्थिति बदलो, अभी ' +
          ER_SYL_STATES[st] + '"' +
          (colors[st] ? ' style="color:' + colors[st] + ';font-weight:700"' : '') +
          '>' + ER_SYL_STATES[st] + '</button>' +
          '<button type="button" class="btn btn-ghost" data-syl-test="' +
          esc(c.subject).replace(/"/g, "&quot;") + '" data-syl-ch="' +
          esc(c.chapter).replace(/"/g, "&quot;") + '">टेस्ट बनाओ</button>' +
          '</div></div>';
      }
      function renderSyllabus(keepScroll) {
        erSaveView({ v: "syllabus" });
        if (!erRequireLogin(function () { renderSyllabus(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var subjects = customSubjectList();
        if (!subjects.length) { renderHome(); return; }
        if (!erSylView.subject ||
            !subjects.some(function (s) { return s.name === erSylView.subject; })) {
          erSylView.subject = subjects[0].name;
        }
        var map = sylLoad(), now = Date.now();
        var sum = sylSummary();
        var all = sylAllChapters();
        var queue = all.filter(function (c) {
          var st = sylState(map, c.subject, c.chapter);
          var e = map[sylKey(c.subject, c.chapter)];
          return st === 3 || (st === 2 && e && e.t &&
            now - e.t > 7 * 24 * 3600 * 1000);
        });
        var subjChapters = customChapterList(erSylView.subject).map(function (ch) {
          return { subject: erSylView.subject, chapter: ch.name,
            tests: ch.tests, qs: ch.qs };
        });
        var subjDone = subjChapters.filter(function (c) {
          return sylState(map, c.subject, c.chapter) === 2;
        }).length;
        var subjPct = subjChapters.length
          ? Math.round(subjDone * 100 / subjChapters.length) : 0;
        var q = erSylView.q.trim().toLowerCase();
        var shown = subjChapters.filter(function (c) {
          if (erSylView.filter >= 0 &&
              sylState(map, c.subject, c.chapter) !== erSylView.filter) return false;
          if (q && c.chapter.toLowerCase().indexOf(q) === -1) return false;
          return true;
        });
        var subjHtml = '<label style="display:block;margin:14px 0 6px;font-weight:700">विषय चुनो</label>' +
          '<select id="er-syl-subject" aria-label="विषय चुनो" style="width:100%;max-width:560px;' +
          'min-height:48px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;' +
          'background:var(--surface);color:var(--ink);font:inherit">' +
          subjects.map(function (s) {
            return '<option value="' + esc(s.name).replace(/"/g, "&quot;") + '"' +
              (s.name === erSylView.subject ? " selected" : "") + '>' +
              esc(s.name) + '</option>';
          }).join("") + '</select>';
        var filterHtml = '<div class="er-cat-pills" role="group" aria-label="स्थिति से छाँटो" style="margin-top:14px">' +
          [[-1, "सभी"], [0, "बाकी है"], [1, "चल रहा है"], [2, "हो गया"], [3, "दोहराना है"]]
            .map(function (f) {
              return '<button type="button" class="er-cat-pill' +
                (erSylView.filter === f[0] ? " active" : "") +
                '" data-syl-filter="' + f[0] + '" aria-pressed="' +
                (erSylView.filter === f[0] ? "true" : "false") + '">' + f[1] + '</button>';
            }).join("") + '</div>';
        var queueHtml = queue.length
          ? '<section class="tb-card" aria-label="दोहराव की कतार" style="margin-bottom:16px">' +
            '<h2>दोहराव की कतार</h2><p><span class="num">' + queue.length +
            '</span> अध्याय दोहराने हैं।</p>' +
            queue.slice(0, 20).map(function (c) {
              return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;' +
                'justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)">' +
                '<div style="flex:1 1 220px;min-width:0"><b>' + esc(c.chapter) + '</b><br>' +
                esc(c.subject) + '</div>' +
                '<button type="button" class="btn btn-ghost" data-syl-test="' +
                esc(c.subject).replace(/"/g, "&quot;") + '" data-syl-ch="' +
                esc(c.chapter).replace(/"/g, "&quot;") + '">टेस्ट बनाओ</button></div>';
            }).join("") + '</section>'
          : "";
        app.innerHTML =
          '<div class="wrap" style="max-width:760px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-syl-back>← वापस जाएँ</button></p>' +
          queueHtml +
          '<section class="tb-card" aria-label="अध्याय-वार पढ़ाई Progress">' +
          '<h2>अध्याय-वार पढ़ाई Progress</h2>' +
          '<p>कुल <b><span class="num">' + sum.pct + '%</span> हो गया</b> · ' +
          '<span class="num">' + sum.done + ' / ' + sum.total + '</span> अध्याय · ' +
          '<span class="num">' + sum.doing + '</span> चल रहे · ' +
          '<span class="num">' + sum.revise + '</span> दोहराने हैं · ' +
          '<span class="num">' + sum.left + '</span> बाकी</p>' +
          sylBar(sum.pct) +
          subjHtml +
          '<p style="margin-top:12px"><b>' + esc(erSylView.subject) + '</b> — ' +
          '<span class="num">' + subjPct + '%</span> हो गया (<span class="num">' +
          subjDone + ' / ' + subjChapters.length + '</span> अध्याय)</p>' +
          sylBar(subjPct) +
          '<label style="display:block;margin:14px 0 6px;font-weight:700">अध्याय खोजो</label>' +
          '<input id="er-syl-search" type="search" value="' +
          esc(erSylView.q).replace(/"/g, "&quot;") +
          '" placeholder="अध्याय का नाम लिखो" aria-label="अध्याय खोजो" ' +
          'style="width:100%;max-width:560px;min-height:48px;padding:10px 12px;' +
          'border:1.5px solid var(--line);border-radius:12px;background:var(--surface);' +
          'color:var(--ink);font:inherit">' +
          filterHtml +
          '<p style="margin-top:10px">स्थिति वाले बटन को दबाओ — बाकी है → चल रहा है → हो गया → दोहराना है।</p>' +
          (shown.length
            ? shown.map(function (c) { return sylRowHtml(map, c, now); }).join("")
            : '<p><b>कोई अध्याय नहीं मिला</b> — खोज या छँटाई बदलकर देखो।</p>') +
          '</section></div>';
        window.scrollTo(0, y);
        var sel = document.getElementById("er-syl-subject");
        if (sel) sel.addEventListener("change", function () {
          erSylView.subject = sel.value; erSylView.q = ""; renderSyllabus();
        });
        var inp = document.getElementById("er-syl-search");
        if (inp) inp.addEventListener("input", function () {
          erSylView.q = inp.value;
          var pos = inp.selectionStart;
          renderSyllabus(true);
          var again = document.getElementById("er-syl-search");
          if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
        });
      }
      function sylCycle(subject, chapter) {
        var map = sylLoad();
        var next = (sylState(map, subject, chapter) + 1) % 4;
        if (next === 0) delete map[sylKey(subject, chapter)];
        else map[sylKey(subject, chapter)] = { s: next, t: Date.now() };
        sylSave(map);
        renderSyllabus(true);
      }
      function sylStartTest(subject, chapter) {
        var cfg = customCfgLoad();
        cfg.src = "subject"; cfg.subject = subject; cfg.chapter = chapter;
        erCustomError = "";
        customCfgSave();
        renderCustomBuilder();
      }

      /* ===== Speed split 4 (12 Dec 2026): फ्लैशकार्ड,
         बुकमार्क ड्रिल, सेक्शन टेस्ट, Daily Quiz — app.js
         se yahan aaya, erLoadTools par load hota hai.
         Homepage card ke sahayak (dailyQuizHtml,
         bookmarksHtml aadi) app.js mein hain. ===== */
      /* Bookmark flashcard (11 Dec 2026): Anki/Quizlet-style flip-card
         revision sirf apne bookmark sawalon se. Timer nahi, history
         me nahi jata, dusro ka data nahi. */
      function erFlashShuffle(a) {
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erFlashStart(pid) {
        if (!erRequireLogin(function () { erFlashStart(pid); })) return;
        var m = bmLoad();
        var pids = pid ? [pid] : Object.keys(m).filter(function (p) { return m[p] && m[p].length; });
        pids = pids.filter(function (p) { return m[p] && m[p].length && findCat(p); });
        if (!pids.length) { renderHome(); return; }
        var cards = [], step = 0;
        function loadNext() {
          if (step >= pids.length) {
            if (!cards.length) { renderHome(); return; }
            erFlash = { cards: erFlashShuffle(cards), i: 0, shown: false, known: 0, again: [] };
            erFlashRender();
            return;
          }
          var p = pids[step];
          ensureTestData(p, function () {
            var src = getTest(p);
            if (src && src.questions) {
              (m[p] || []).forEach(function (qi) {
                if (qi >= 0 && qi < src.questions.length) {
                  cards.push({ q: src.questions[qi], src: src.name, qi: qi });
                }
              });
            }
            step++; loadNext();
          });
        }
        loadNext();
      }
      function erFlashClose() {
        erFlash = null;
        var ov = document.getElementById("er-flash-modal");
        if (ov) ov.remove();
      }
      function erFlashRate(known) {
        if (!erFlash || !erFlash.shown) return;
        var card = erFlash.cards[erFlash.i];
        if (known) erFlash.known++; else erFlash.again.push(card);
        erFlash.i++; erFlash.shown = false;
        erFlashRender();
      }
      function erFlashRender() {
        if (!erFlash) return;
        var ov = document.getElementById("er-flash-modal");
        if (!ov) {
          ov = document.createElement("div");
          ov.className = "modal-overlay";
          ov.id = "er-flash-modal";
          ov.setAttribute("role", "dialog");
          ov.setAttribute("aria-modal", "true");
          ov.setAttribute("aria-label", "फ्लैशकार्ड रिवीजन");
          document.body.appendChild(ov);
        }
        ov.hidden = false;
        var total = erFlash.cards.length;
        var body, foot;
        if (erFlash.i >= total) {
          body = '<p style="font-size:17px;">🎉 रिवीजन पूरा! <b class="num">' + total + '</b> कार्ड में से ' +
            '<b class="num">' + erFlash.known + '</b> याद थे, <b class="num">' + erFlash.again.length +
            '</b> फिर देखने हैं।</p>' +
            (erFlash.again.length
              ? '<p style="color:var(--muted);">जो याद नहीं हुए, उन्हें एक बार फिर देख लो — वही सबसे ज़्यादा काम आएगा।</p>'
              : '<p style="color:var(--muted);">सभी कार्ड याद हैं। बहुत बढ़िया!</p>');
          foot = (erFlash.again.length
              ? '<button class="cyan-btn" type="button" data-flash-again="1">🔁 जो याद नहीं, उन्हें फिर से (<span class="num">' + erFlash.again.length + '</span>)</button>'
              : '') +
            '<button class="outline-cyan-btn" type="button" data-flash-close="1">बंद करें</button>';
        } else {
          var card = erFlash.cards[erFlash.i];
          var q = card.q;
          var letters = ["A", "B", "C", "D", "E"];
          var enOpts = qEnOpts(q);
          var opts = (q.o || []).map(function (o, oi) {
            var right = erFlash.shown && erQOk(q, oi);
            return '<div data-flash-opt="' + oi + '" style="padding:10px 12px;margin:8px 0;border:1.5px solid ' +
              (right ? "#16a34a" : "var(--line)") + ';border-radius:10px;' +
              (right ? "background:#dcfce7;font-weight:700;" : "") + '">' +
              '<b>' + letters[oi] + '.</b> ' + bilingualHtml(o, enOpts ? enOpts[oi] : "", "opt-en-inline") +
              (right ? ' ✅' : '') + '</div>';
          }).join("");
          body = '<p style="color:var(--muted);margin:0 0 6px;">' + esc(card.src) +
            ' · प्रश्न <span class="num">' + (card.qi + 1) + '</span></p>' +
            '<div style="font-size:17px;line-height:1.65;">' + bilingualHtml(q.q, qEn(q), "qp-en-inline") + '</div>' +
            stemFigHtml(q, "both") + opts +
            (erFlash.shown
              ? '<div data-flash-sol="1" style="margin-top:12px;padding:12px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;line-height:1.7;">' +
                '<b>सही जवाब: ' + letters[q.a] + '</b>' +
                (q.e ? '<br>' + esc(q.e) : '') + '</div>'
              : '<p style="color:var(--muted);">पहले मन में जवाब सोचो, फिर "जवाब देखें" दबाओ।</p>');
          foot = erFlash.shown
            ? '<button class="outline-cyan-btn" type="button" data-flash-rate="0">🔁 फिर देखना है</button>' +
              '<button class="cyan-btn" type="button" data-flash-rate="1">✅ याद है</button>'
            : '<button class="cyan-btn" type="button" data-flash-show="1">जवाब देखें</button>' +
              '<button class="outline-cyan-btn" type="button" data-flash-close="1">बंद करें</button>';
        }
        ov.innerHTML = '<div class="modal-card narrow" style="max-width:640px;">' +
          '<div class="modal-head-cyan">🃏 फ्लैशकार्ड रिवीजन · <span class="num">' +
          Math.min(erFlash.i + 1, total) + '/' + total + '</span></div>' +
          '<div class="modal-body">' + body + '</div>' +
          '<div class="modal-foot">' + foot + '</div></div>';
        var first = ov.querySelector(".modal-foot button");
        if (first) first.focus();
      }
      function startBookmarkDrill(pid) {
        if (!erRequireLogin(function () { startBookmarkDrill(pid); })) return;
        var idx = (bmLoad()[pid] || []).slice().sort(function (a, b) { return a - b; });
        if (!idx.length) { renderHome(); return; }
        withTestData(pid, function () {
          var src = getTest(pid);
          if (!src || !src.questions) { renderHome(); return; }
          var valid = idx.filter(function (qi) { return qi >= 0 && qi < src.questions.length; });
          if (!valid.length) { renderHome(); return; }
          var qs = valid.map(function (qi) { return src.questions[qi]; });
          var bt = Object.assign({}, src, {
            id: pid + "-bm",
            questions: qs,
            minutes: Math.max(5, qs.length),
            sections: drillSectionsFor(src, valid, "बुकमार्क"),
            name: src.name + " — बुकमार्क",
            retryOnly: true,
            __srcId: pid,
            __origIdx: valid
          });
          startTest(bt, "practice", null, "both");
        });
      }
      /* कमज़ोर सेक्शन के बुकमार्क: Result/Analysis par "सबसे ज़्यादा
         गलती" wale section ke bookmark kiye sawalon ki seedhi drill.
         Sirf us section ke andar wale bookmark (sec.from..sec.to),
         retryOnly — history me nahi jati. Us section me 0 bookmark
         ho to button dikhta hi nahi. Section ka naam URL-encoded
         attribute me jata hai (data-bm-sec), taaki Hindi/space wale
         naam bhi toote nahi. */
      function startBookmarkDrillSection(pid, secName) {
        if (!erRequireLogin(function () { startBookmarkDrillSection(pid, secName); })) return;
        var idx = (bmLoad()[pid] || []).slice().sort(function (a, b) { return a - b; });
        if (!idx.length) { renderHome(); return; }
        withTestData(pid, function () {
          var src = getTest(pid);
          if (!src || !src.questions) { renderHome(); return; }
          var sec = null;
          getSections(src).forEach(function (s) { if (s.name === secName) sec = s; });
          if (!sec) { renderHome(); return; }
          var valid = idx.filter(function (qi) { return qi >= sec.from && qi <= sec.to && qi >= 0 && qi < src.questions.length; });
          if (!valid.length) { renderHome(); return; }
          var qs = valid.map(function (qi) { return src.questions[qi]; });
          var bt = Object.assign({}, src, {
            id: pid + "-bm",
            questions: qs,
            minutes: Math.max(5, qs.length),
            sections: [{ name: "बुकमार्क · " + secName, from: 0, to: qs.length - 1 }],
            name: src.name + " — बुकमार्क · " + secName,
            retryOnly: true,
            __srcId: pid,
            __origIdx: valid
          });
          startTest(bt, "practice", null, "both");
        });
      }
      /* सेक्शन टेस्ट (sectional practice): bank mein section khulne par
         us section ke sawalon ka chhota abhyaas test — Testbook/CAT
         series jaisi sectional practice, sirf verified sections par.
         Paper: us exam ka pehla (naveenatam) paper jiske sawal pattern
         se EXACTLY milte hon (IBPS PO Mains 110/155Q bahar — Prelims
         paper chuna jata hai). Drill practice-mode hai (retryOnly) —
         history mein nahi jata; drill ke andar ek hi section dikhta
         hai. BPSC (ek section) / mixed / AFCAT / CDS-NDA / YCT /
         mocks mein button dikhta hi nahi. */
      function startSectionTest(examKey, secName) {
        if (!erRequireLogin(function () { startSectionTest(examKey, secName); })) return;
        var list = SECTION_DATA[examKey];
        if (!list || list.length < 2) return;
        var secCount = 0, total = 0;
        list.forEach(function (s) { total += s[1]; if (s[0] === secName) secCount = s[1]; });
        if (!secCount) return;
        var pick = null;
        pyqBankPapers(examKey).forEach(function (it) {
          if (pick) return;
          if (it.c.questions && it.c.questions.length === total) pick = it.c;
        });
        if (!pick) { renderHome(); return; }
        withTestData(pick.id, function () {
          var src = getTest(pick.id);
          if (!src || !src.questions) { renderHome(); return; }
          var secs = verifiedSectionsFor(src);
          if (!secs) { renderHome(); return; }
          var sec = null;
          secs.forEach(function (s) { if (s.name === secName) sec = s; });
          if (!sec) { renderHome(); return; }
          var idx = [];
          for (var i = sec.from; i <= sec.to && i < src.questions.length; i++) { if (src.questions[i] && !src.questions[i].del) idx.push(i); }
          if (!idx.length) { renderHome(); return; }
          var qs = idx.map(function (i) { return src.questions[i]; });
          var st = Object.assign({}, src, {
            id: pick.id + "-sec",
            questions: qs,
            minutes: Math.max(5, qs.length),
            sections: [{ name: secName, from: 0, to: qs.length - 1 }],
            name: src.name + " — " + secName + " सेक्शन टेस्ट",
            retryOnly: true,
            __srcId: pick.id,
            __origIdx: idx
          });
          startTest(st, "practice", null, "both");
        });
      }
      /* कमज़ोर अध्याय के बुकमार्क: YCT Result/Analysis par "सबसे ज़्यादा
         गलती" wale अध्याय के bookmark kiye sawalon ki seedhi drill.
         Ek अध्याय ke kai भाग (part tests) hote hain — drill un sab
         papers ke bookmark jodti hai (retryOnly — history me nahi
         jati). Bookmark toggle sahi paper par lage, isliye drill test
         me __srcIds (har sawal ka asal paper) + __origIdx rehte hain;
         bmKey __srcIds ko pehle dekhta hai. Us अध्याय me 0 bookmark
         ho to button dikhta hi nahi. */
      function startBookmarkDrillChapter(chapterKey) {
        if (!erRequireLogin(function () { startBookmarkDrillChapter(chapterKey); })) return;
        var m = bmLoad(), pairs = [];
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch || ch.chapter !== chapterKey) return;
          var arr = (m[c.id] || []).slice().sort(function (a, b) { return a - b; });
          if (arr.length) pairs.push({ pid: c.id, idx: arr });
        });
        if (!pairs.length) { renderHome(); return; }
        var label = "";
        pairs.forEach(function (p) { var t0 = getTest(p.pid); if (t0 && !label) label = yctChapterLabel({ c: { name: t0.name } }); });
        var pids = pairs.map(function (p) { return p.pid; });
        var step = 0;
        (function loadNext() {
          if (step >= pids.length) {
            var qs = [], srcIds = [], origIdx = [], src0 = null;
            pairs.forEach(function (p) {
              var src = getTest(p.pid);
              if (!src || !src.questions) return;
              if (!src0) src0 = src;
              p.idx.forEach(function (qi) {
                if (qi >= 0 && qi < src.questions.length) { qs.push(src.questions[qi]); srcIds.push(p.pid); origIdx.push(qi); }
              });
            });
            if (!qs.length || !src0) { renderHome(); return; }
            var bt = Object.assign({}, src0, {
              id: "yct-" + chapterKey + "-bm",
              questions: qs,
              minutes: Math.max(5, qs.length),
              sections: [{ name: "बुकमार्क · " + label, from: 0, to: qs.length - 1 }],
              name: label + " — बुकमार्क",
              retryOnly: true,
              __srcIds: srcIds,
              __origIdx: origIdx
            });
            startTest(bt, "practice", null, "both");
            return;
          }
          ensureTestData(pids[step], function (ok) { if (!ok) { renderHome(); return; } step++; loadNext(); });
        })();
      }

      function dailyQuizTest(key) {
        var pick = dailyQuizPick(key);
        if (!pick) return null;
        var src = getTest(pick.paperId);
        if (!src || !src.questions || !src.questions.length) return null;
        var valid = [];
        src.questions.forEach(function (q, i) {
          if (!q || q.del || q.unv) return;
          if (!q.o || q.o.length < 2) return;
          if (typeof q.a !== "number" || q.a < 0 || q.a >= q.o.length) return;
          valid.push(i);
        });
        if (!valid.length) return null;
        var rnd = dailyQuizRand(pick.seed ^ 0x9e3779b9);
        var idx = valid.slice();
        for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp; }
        idx = idx.slice(0, 10);
        var qs = idx.map(function (i) { return src.questions[i]; });
        var opts = idx.map(function (i) { var q = src.questions[i]; return String((q.o && q.o.length) || 4); }).join("");
        return Object.assign({}, src, {
          id: "daily-" + pick.key,
          questions: qs,
          minutes: 10,
          sections: [{ name: "Daily Quiz", from: 0, to: qs.length - 1 }],
          name: "Daily Quiz — " + dailyQuizDateLabel(pick.key),
          en: "Daily Quiz · " + pick.key,
          retryOnly: true,
          dailyKey: pick.key,
          sourceName: src.name,
          __opts: opts,
          __srcId: pick.paperId,
          __origIdx: idx
        });
      }
      function startDailyQuiz() {
        if (!erRequireLogin(function () { startDailyQuiz(); })) return;
        var pick = dailyQuizPick();
        if (!pick) { renderHome(); return; }
        withTestData(pick.paperId, function () {
          var dt = dailyQuizTest();
          if (!dt) { renderHome(); return; }
          startTest(dt, "practice", null, "both");
        });
      }
      function renderPyqAnalysis() {
        erSaveView({ v: "pyqanalysis" });
        clearLastResult();
        setInstrMode(false);
        setPlayerMode(false);
        setTabs("home");
        closeDropdowns(); closeSidebar();
        var A = (typeof PYQ_ANALYSIS !== "undefined" && PYQ_ANALYSIS) ? PYQ_ANALYSIS : null;
        if (!A) { renderHome(); return; }
        var exHtml = A.exams.map(function (ex) {
          var _exSecs = examSectionsOrdered(ex);
          var total = 0;
          _exSecs.forEach(function (s) { total += s[1]; });
          var bars = _exSecs.map(function (s) {
            var pct = total > 0 ? Math.round(s[1] / total * 100) : 0;
            return '<div class="pyq-bar-row"><span>' + esc(s[0]) + '</span>' +
              '<span class="bar-track"><span class="bar-fill" style="width:' + pct + '%;background:var(--tb-cyan)"></span></span>' +
              '<span class="num">' + erFmt(s[1]) + ' (' + pct + '%)</span></div>';
          }).join("");
          var yrs = Object.keys(ex.years || {}).sort();
          var yrTxt = yrs.length ? (yrs[0] === yrs[yrs.length - 1] ? yrs[0] : yrs[0] + "–" + yrs[yrs.length - 1]) : "";
          var acts = "";
          if (ex.mock) acts += '<button class="btn btn-primary btn-sm" type="button" data-pyq-mock="' + ex.mock + '" data-pyq-file="' + ex.file + '">Mixed Mock दो</button>';
          if (ex.rep) acts += '<button class="btn btn-primary btn-sm" type="button" data-pyq-mock="' + ex.rep + '" data-pyq-file="' + ex.file + '">Most Repeated दो</button>';
          acts += '<button class="btn btn-ghost btn-sm" type="button" data-pyq-papers="' + ex.key + '" data-pyq-file="' + ex.file + '">View All Papers</button>';
          return '<div class="pyq-card"><h3>' + esc(ex.title) + '</h3>' +
            '<p class="pyq-meta">' + erFmt(ex.papers) + ' पेपर' + (yrTxt ? ' · ' + yrTxt : '') + ' · ' + esc(ex.qpp) + ' सवाल/पेपर · ' + ex.minutes + ' मिनट · नेगेटिव ' + esc(ex.neg) + '</p>' +
            bars +
            (ex.note ? '<p class="pyq-rep">' + esc(ex.note) + '</p>' : '') +
            (isBookExam(ex.key) ? yctChapterCountsHtml(ex.key) : "") +
            '<p class="pyq-rep">2 अलग papers में दोहराए गए सवाल: <b class="num">' + erFmt(ex.repeated || 0) + '</b> · कुल सवाल: <b class="num">' + erFmt(ex.totalQ) + '</b></p>' +
            '<div class="pyq-actions">' + acts + '</div></div>';
        }).join("");
        app.innerHTML =
          '<div class="view-in">' +
          '<div class="pyq-top-row"><button class="btn btn-ghost btn-sm" type="button" id="pyq-back">← वापस</button>' +
          '<button class="btn btn-primary btn-sm" type="button" data-pyq-bank>Question Bank देखें</button></div>' +
          '<h2 class="section-title" style="margin-top:10px;">PYQ Analysis — पिछले प्रश्न-पत्रों का विश्लेषण</h2>' +
          
          '<div class="pyq-sum">' +
            '<div><b class="num">' + erFmt(A.papers) + '</b><span>असली पेपर</span></div>' +
            '<div><b class="num">' + erFmt(A.questions) + '</b><span>कुल सवाल</span></div>' +
            '<div><b class="num">' + A.exams.length + '</b><span>परीक्षाएँ</span></div>' +
            '<div><b class="num">' + erFmt(A.repeatedTotal) + '</b><span>दोहराए गए सवाल (2 papers में)</span></div>' +
            '<div><b class="num">' + erFmt(A.newTests) + '</b><span>नए Analysis टेस्ट</span></div>' +
          '</div>' +
          '<div class="pyq-grid">' + exHtml + '</div>' +
          '<p class="pyq-note">नोट: Mixed Mock के सवाल असली पेपरों से लिए गए हैं।</p>' +
          '</div>';
        document.getElementById("pyq-back").addEventListener("click", function () { renderHome(); });
        app.querySelectorAll("[data-pyq-mock]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = b.getAttribute("data-pyq-mock"), file = b.getAttribute("data-pyq-file");
            if (findCat(id)) { renderInstructions(id); return; }
            window.location.href = file + "?test=" + encodeURIComponent(id);
          });
        });
        app.querySelectorAll("[data-pyq-papers]").forEach(function (b) {
          b.addEventListener("click", function () {
            var key = b.getAttribute("data-pyq-papers"), file = b.getAttribute("data-pyq-file");
            var here = (window.location.pathname || "").split("/").pop() || "index.html";
            if (here === file) { renderHome(key); return; }
            window.location.href = file;
          });
        });
        window.scrollTo(0, 0);
      }
      /* Attempted Tests khoj/chhantai/kram + CSV (13 Dec 2026):
         bahut saare attempt ho jaane par purana test dhoondhna
         mushkil tha — naam khoj, mode filter, score/accuracy/
         tareekh kram aur chhanti hui soochi ki CSV download.
         Data sirf apna attempt data hai, kisi aur ka nahi. */
      var erAttView = { q: "", mode: "all", sort: "new" };
      function attPct(r) {
        return r && r.max > 0 ? Math.round(r.score / r.max * 100) : 0;
      }
      function attFiltered() {
        var q = erAttView.q.trim().toLowerCase();
        var list = (attempts || []).map(function (r, ri) {
          return { r: r, ri: ri };
        }).filter(function (x) {
          if (erAttView.mode !== "all" &&
              (x.r.mode || "practice") !== erAttView.mode) return false;
          if (q && String(x.r.name || "").toLowerCase().indexOf(q) < 0)
            return false;
          return true;
        });
        list.sort(function (a, b) {
          if (erAttView.sort === "old")
            return (a.r.attemptedAt || 0) - (b.r.attemptedAt || 0);
          if (erAttView.sort === "score")
            return attPct(b.r) - attPct(a.r) ||
              (b.r.attemptedAt || 0) - (a.r.attemptedAt || 0);
          if (erAttView.sort === "scoreLow")
            return attPct(a.r) - attPct(b.r) ||
              (b.r.attemptedAt || 0) - (a.r.attemptedAt || 0);
          if (erAttView.sort === "acc")
            return (b.r.accuracy || 0) - (a.r.accuracy || 0) ||
              (b.r.attemptedAt || 0) - (a.r.attemptedAt || 0);
          return (b.r.attemptedAt || 0) - (a.r.attemptedAt || 0);
        });
        return list;
      }
      function attCsvCell(v) {
        var t = String(v == null ? "" : v);
        if (/^[=+\-@]/.test(t)) t = "'" + t;
        return '"' + t.replace(/"/g, '""') + '"';
      }
      function attDownloadCsv() {
        var list = attFiltered();
        if (!list.length) return;
        var head = [_T("तारीख़", "Date"), _T("टेस्ट", "Test"),
          _T("मोड", "Mode"), _T("स्कोर", "Score"),
          _T("कुल अंक", "Max Marks"), "Score %",
          _T("सही", "Correct"), _T("गलत", "Wrong"),
          _T("छूटे", "Skipped"), "Accuracy %",
          _T("समय (सेकंड)", "Time (seconds)")];
        var lines = [head.map(attCsvCell).join(",")];
        list.forEach(function (x) {
          var r = x.r, d = r.attemptedAt ? new Date(r.attemptedAt) : null;
          var ds = d ? d.getFullYear() + "-" +
            String(d.getMonth() + 1).padStart(2, "0") + "-" +
            String(d.getDate()).padStart(2, "0") : "";
          lines.push([ds, r.name || "", r.mode || "practice",
            r.score, r.max, attPct(r), r.correct, r.wrong,
            r.skipped, r.accuracy, r.timeUsed || 0]
            .map(attCsvCell).join(","));
        });
        var blob = new Blob(["\ufeff" + lines.join("\r\n")],
          { type: "text/csv;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "examrankers-attempts.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }
      function renderAttempts(keepScroll) {
        erSaveView({ v: "attempts" });
        clearLastResult();
        if (!erRequireLogin(function () { renderAttempts(); })) return;
        setInstrMode(false);
        setPlayerMode(false);
        applyYctTheme(isYctPage());
        setTabs("results");
        /* beech mein chhuta (submit na hua) test bhi yahi dikhe —
           pehle woh sirf home par tha, isliye Attempted Tests mein
           dhoondhne par nahi milta tha */
        var adhure = allProgress();
        var adhureHtml = "";
        if (adhure.length) {
          adhureHtml =
            '<section class="resume-section" aria-label="Resume Tests">' +
              '<div class="resume-head"><h2>Resume Tests</h2><span class="resume-count num">' + adhure.length + '</span>' +
              '<p>Resume Test Resume।</p></div>' +
              '<div class="resume-list">' +
              adhure.map(function (p) {
                return '<div class="resume-row"><div class="resume-main"><b>' + esc(p.name) + '</b>' +
                  '<span><span class="num">' + p.answered + '/' + p.total + '</span> सवाल, <span class="num">' + fmtTime(p.timeLeft) + '</span> बचा · ' + (p.mode === "practice" ? "Practice mode" : "Exam mode") + '</span></div>' +
                  '<div class="resume-actions">' +
                    '<button class="btn btn-primary btn-sm" type="button" data-resume="' + p.testId + '">Resume</button>' +
                    '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + p.testId + '">नए सिरे से शुरू करें</button>' +
                  '</div></div>';
              }).join("") +
              '</div></section>';
        }
        if (!attempts.length && !adhure.length) {
          app.innerHTML = '<div class="view-in"><h2 class="section-title">Attempted Tests</h2>' +
            '<div class="empty-note">अभी तक कोई टेस्ट नहीं दिया गया है।<br>अभी कोई रिज़ल्ट नहीं।</div>' +
            '<div style="text-align:center;margin-top:18px;"><button class="cyan-btn" id="empty-to-home" type="button">टेस्ट सूची देखें</button></div></div>';
          document.getElementById("empty-to-home").addEventListener("click", function () { renderHome(); });
          window.scrollTo(0, 0);
          return;
        }
        var attList = attFiltered();
        var attSel = 'style="min-height:44px;padding:8px 10px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit;max-width:100%"';
        function attOpt(v, label, cur) {
          return '<option value="' + v + '"' +
            (cur === v ? " selected" : "") + '>' + label + '</option>';
        }
        var attTools =
          '<section class="tb-card" data-er-att-tools="1" aria-label="' +
          _T("Attempted Tests खोज और छँटाई",
             "Attempted Tests search and filter") +
          '" style="margin:12px 0;padding:14px">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;' +
          'align-items:center">' +
          '<input id="er-att-search" type="search" value="' +
          esc(erAttView.q).replace(/"/g, "&quot;") +
          '" placeholder="' +
          _T("टेस्ट का नाम खोजो", "Search test name") +
          '" aria-label="' +
          _T("टेस्ट का नाम खोजो", "Search test name") +
          '" style="flex:1 1 220px;min-height:44px;padding:8px 12px;' +
          'border:1.5px solid var(--line);border-radius:10px;' +
          'background:var(--card,#fff);color:inherit">' +
          '<select id="er-att-mode" aria-label="' +
          _T("Mode चुनो", "Choose mode") + '" ' + attSel + '>' +
          attOpt("all", _T("सभी Mode", "All Modes"), erAttView.mode) +
          attOpt("exam", "Exam mode", erAttView.mode) +
          attOpt("practice", "Practice mode", erAttView.mode) +
          attOpt("hall", "Exam Hall mode", erAttView.mode) +
          '</select>' +
          '<select id="er-att-sort" aria-label="' +
          _T("क्रम चुनो", "Choose order") + '" ' + attSel + '>' +
          attOpt("new", _T("सबसे नया पहले", "Newest first"),
            erAttView.sort) +
          attOpt("old", _T("सबसे पुराना पहले", "Oldest first"),
            erAttView.sort) +
          attOpt("score", _T("Score ज़्यादा पहले", "Highest score"),
            erAttView.sort) +
          attOpt("scoreLow", _T("Score कम पहले", "Lowest score"),
            erAttView.sort) +
          attOpt("acc", _T("Accuracy ज़्यादा पहले",
            "Highest accuracy"), erAttView.sort) +
          '</select>' +
          '<button class="btn btn-ghost" type="button" ' +
          'data-att-csv' + (attList.length ? "" : " disabled") +
          '>CSV Download</button>' +
          ((erAttView.q || erAttView.mode !== "all" ||
            erAttView.sort !== "new")
            ? '<button class="btn btn-ghost" type="button" ' +
              'data-att-clear>' + _T("साफ़ करो", "Clear") +
              '</button>' : '') +
          '</div>' +
          '<p aria-live="polite" style="margin:10px 0 0;' +
          'color:var(--muted)"><span class="num">' + attList.length +
          '</span> / <span class="num">' + attempts.length +
          '</span> ' + _T("टेस्ट दिख रहे हैं", "tests shown") +
          '</p></section>';
        var rows = attList.map(function (x) {
          var r = x.r, ri = x.ri;
          var t = getTest(r.testId);
          var totalQ = r.totalQ != null ? r.totalQ : (t ? t.questions.length : (r.correct + r.wrong + r.skipped));
          var mins = r.minutes != null ? r.minutes : (t ? t.minutes : 0);
          var pct = r.max > 0 ? Math.max(0, Math.min(100, Math.round(r.score / r.max * 100))) : 0;
          var dateStr = attemptDateStr(r.attemptedAt);
          return '<div class="attempted-card">' +
            '<div class="attempted-main">' +
              (catIconOf(r.testId) ? '<span class="series-head-ic" aria-hidden="true">' + catIconOf(r.testId) + '</span>' : '') +
              '<div style="min-width:0;"><h3>' + esc(r.name) + '</h3>' +
              '<p class="attempted-meta"><span><b class="num">' + totalQ + '</b> Questions</span><span class="sep">|</span>' +
              '<span><b class="num">' + r.max + '</b> Marks</span><span class="sep">|</span>' +
              '<span><b class="num">' + mins + '</b> Mins</span><span class="sep">|</span>' +
              '<span>' + (r.mode === "exam" ? _T("एग्ज़ाम मोड", "Exam Mode") : (r.mode === "hall" ? _T("एग्ज़ाम हॉल मोड", "Exam Hall Mode") : _T("प्रैक्टिस मोड", "Practice Mode"))) + '</span></p>' +
              (dateStr ? '<p class="attempted-date">Attempted on ' + dateStr + ' · Attempt <span class="num">' + (r.attemptNo || 1) + '</span></p>' : '') +
              '</div></div>' +
            '<div class="attempted-score">' +
              '<div class="score-line"><span>Score</span><span class="num">' + r.score + ' / ' + r.max + ' (' + pct + '%)</span></div>' +
              '<span class="bar-track" style="display:block;"><span class="bar-fill" style="width:' + pct + '%;background:var(--tb-cyan)"></span></span>' +
              '<p class="attempted-date">सही: <span class="num">' + r.correct + '</span> · गलत: <span class="num">' + r.wrong + '</span> · Accuracy: <span class="num">' + r.accuracy + '%</span> · समय: <span class="num">' + fmtClock(r.timeUsed) + '</span></p>' +
              attemptSectionLineHtml(r, t) +
              maxTimeLineHtml(t, r) +
            '</div>' +
            '<div class="attempted-actions">' +
              '<button class="outline-cyan-btn" type="button" data-att-reattempt="' + ri + '">Reattempt</button>' +
              '<button class="cyan-btn" type="button" data-att-analysis="' + ri + '">Analysis</button>' +
              '<button class="outline-cyan-btn" type="button" data-att-solution="' + ri + '">Solution</button>' +
            '</div>' +
          '</div>';
        }).join("");
        app.innerHTML = '<div class="view-in"><h2 class="section-title">Attempted Tests</h2>' +
          '<p class="section-sub">दिए गए टेस्ट (सबसे नया सबसे ऊपर)।</p>' +
          '<p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" type="button" data-dash-open>My Progress देखो</button>' +
          '<button class="btn btn-ghost" type="button" data-plan-open>Study Plan</button></p>' +
          adhureHtml + attTools +
          (rows || '<div class="empty-note">' +
            _T("इस खोज/छँटाई में कोई टेस्ट नहीं मिला।",
               "No test matches this search/filter.") +
            '</div>') + '</div>';
        var attSearch = document.getElementById("er-att-search");
        if (attSearch) attSearch.addEventListener("input", function () {
          erAttView.q = attSearch.value;
          var pos = attSearch.selectionStart, y = window.scrollY;
          renderAttempts(true);
          var again = document.getElementById("er-att-search");
          if (again) {
            again.focus();
            try { again.setSelectionRange(pos, pos); } catch (e) {}
          }
          window.scrollTo(0, y);
        });
        var attMode = document.getElementById("er-att-mode");
        if (attMode) attMode.addEventListener("change", function () {
          erAttView.mode = attMode.value; renderAttempts(true);
        });
        var attSort = document.getElementById("er-att-sort");
        if (attSort) attSort.addEventListener("change", function () {
          erAttView.sort = attSort.value; renderAttempts(true);
        });
        var attCsv = app.querySelector("[data-att-csv]");
        if (attCsv) attCsv.addEventListener("click", attDownloadCsv);
        var attClear = app.querySelector("[data-att-clear]");
        if (attClear) attClear.addEventListener("click", function () {
          erAttView = { q: "", mode: "all", sort: "new" };
          renderAttempts(true);
        });
        app.querySelectorAll("[data-att-reattempt]").forEach(function (b) {
          b.addEventListener("click", function () {
            renderInstructions(attempts[parseInt(b.getAttribute("data-att-reattempt"), 10)].testId);
          });
        });
        app.querySelectorAll("[data-att-analysis]").forEach(function (b) {
          b.addEventListener("click", function () {
            var r = attempts[parseInt(b.getAttribute("data-att-analysis"), 10)];
            withTestData(r.testId, function () { renderAnalysis(r, getTest(r.testId)); });
          });
        });
        app.querySelectorAll("[data-att-solution]").forEach(function (b) {
          b.addEventListener("click", function () {
            var r = attempts[parseInt(b.getAttribute("data-att-solution"), 10)];
            withTestData(r.testId, function () { openSolutions(r, getTest(r.testId), 0); });
          });
        });
        if (!keepScroll) window.scrollTo(0, 0);
      }

      /* ===== Speed split 5 (12 Dec 2026): Analysis aur
         Solutions — app.js se yahan aaya, erLoadTools par
         load hota hai. Result page idle samay mein ise
         pehle se load kar deta hai. ===== */
      function renderAnalysis(r, t) {
        if (findCat(r.testId))
          erSaveView({ v: "analysis", id: r.testId, at: r.attemptedAt });
        clearLastResult();
        setInstrMode(false);
        setPlayerMode(false);
        applyYctTheme(t.theme === "yct" || isYctPage());
        setTabs("results");
        var m = resultMeta(r, t);
        var grade = m.pct >= 80 ? "Excellent" : m.pct >= 60 ? "Good" : m.pct >= 40 ? "Average" : "Needs Improvement";
        var _negLost = negLostOf(r, t);
        var dateStr = attemptDateStr(r.attemptedAt);
        var dateShort = r.attemptedAt ? new Date(r.attemptedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
        function seg(count, color) {
          var w = m.effQ > 0 ? (count / m.effQ * 100) : 0;
          return '<span style="width:' + w + '%;background:' + color + '" title="' + count + '"></span>';
        }
        function statRow(icon, bg, color, label, value, valCls) {
          return '<div class="stat-row2"><span class="ic" style="background:' + bg + ';color:' + color + '">' + icon + '</span>' +
            label + '<b class="num ' + valCls + '">' + value + '</b></div>';
        }
        var sectionalRow = function (label, st, bold, worst) {
          var marks = st ? Math.round(st.q * t.marksEach * 100) / 100 : r.max;
          var effQ = st ? st.q : m.effQ;
          var att = st ? st.attempted : m.attempted;
          var cor = st ? st.correct : r.correct;
          var wr = st ? st.wrong : r.wrong;
          var sk = st ? st.skipped : r.skipped;
          var sc = st ? st.score : r.score;
          var ac = st ? st.acc : r.accuracy;
          var tm = st ? st.time : r.timeUsed;
          return '<tr' + (bold ? ' class="total-row"' : (worst ? ' class="worst-row"' : '')) + '>' +
            '<td data-label="Section">' + esc(label) + '</td>' +
            '<td data-label="Marks" class="num">' + marks + '</td>' +
            '<td data-label="Questions" class="num">' + effQ + '</td>' +
            '<td data-label="Attempted" class="num">' + att + '</td>' +
            '<td data-label="Correct" class="num">' + cor + '</td>' +
            '<td data-label="Incorrect" class="num">' + wr + '</td>' +
            '<td data-label="Skipped" class="num">' + sk + '</td>' +
            '<td data-label="Score" class="num">' + sc + '</td>' +
            '<td data-label="Accuracy" class="num">' + ac + '%</td>' +
            '<td data-label="Time Taken" class="num">' + fmtClock(tm) + '</td>' +
            '<td data-label="Date">' + dateShort + '</td></tr>';
        };
        var _derivedSecs = derivedSectionsFor(t);
        var _secs = _derivedSecs || getSections(t);
        var _aWorst = worstSectionOf(t, r);
        var sectionalRowsHtml = _secs.map(function (sec) {
          return sectionalRow(sec.name, sectionStats(t, r, sec), false, _aWorst && _aWorst.sec.name === sec.name);
        }).join("") + sectionalRow("Total", null, true);
        var worstSectionLineHtml = (_aWorst && _secs.length > 1)
          ? '<p class="worst-line">' + _T('सबसे ज़्यादा गलती: ', 'Most mistakes: ') + '<b>' + esc(_aWorst.sec.name) + '</b> — <span class="num">' + _aWorst.st.wrong + '</span> ' + _T('गलत · एक्यूरेसी', 'wrong · Accuracy') + ' <span class="num">' + _aWorst.st.acc + '%</span></p>' + bmWorstSectionBtnHtml(t, _aWorst) : '';
        var maxTimeLine = maxTimeLineHtml(t, r);
        var weakChaptersHtml = "";
        if (t.theme === "yct") {
          var weak = yctWeakChapters();
          weakChaptersHtml = '<section class="tb-card yct-weak"><h3>' + _T('कमज़ोर अध्याय (Weak Chapters)', 'Weak Chapters') + '</h3>' +
            (weak.length
              ? weak.map(function (w) { return '<div class="yct-weak-row"><span>' + esc(w.label) + '</span><span><span class="num">' + w.attempted + '</span> ' + _T('सवाल', 'questions') + ' · <b class="num">' + w.acc + '%</b></span></div>' + bmWorstChapterBtnHtml(w); }).join("") +
                '<p class="yct-note">' + _T('सिर्फ़ आपके attempts से।', 'From your attempts only.') + '</p>'
              : (yctHasAttempts()
                ? '<p class="yct-note">' + _T('कमज़ोर अध्याय के लिए किसी अध्याय में 10 सवाल पूरे करो।', 'Complete 10 questions in a chapter to see weak chapters.') + '</p>'
                : '<p class="yct-note">' + _T('अभी कोई attempt नहीं।', 'No attempt yet.') + '</p>')) +
            '</section>';
        }
        var chapterSummaryHtml = "";
        if (t.theme === "yct") {
          var _ch = yctChapterOfId(r.testId);
          if (_ch) {
            var _cs = yctChapterStats(_ch.chapter);
            /* poore subject ke har chapter se kitna aaya + kitni galti —
               latest attempt per test (yctWeakChapters wala pattern) */
            var _sub = yctSubjectChapterStats(_ch.kind);
            var _chRows = _sub.chapters.map(function (b) {
              var isCur = b.key === _ch.chapter;
              var isWorst = _sub.worst && _sub.worst.key === b.key;
              return '<tr' + (isWorst ? ' class="worst-row"' : '') + '><td data-label="Chapter">' + esc(b.label) + (isCur ? ' · <b>' + _T('यह अध्याय', 'This chapter') + '</b>' : '') + '</td>' +
                '<td data-label="Questions" class="num">' + erFmt(b.questions) + '</td>' +
                '<td data-label="Attempted" class="num">' + b.attempted + '</td>' +
                '<td data-label="Correct" class="num">' + b.correct + '</td>' +
                '<td data-label="Incorrect" class="num">' + b.wrong + '</td>' +
                '<td data-label="Accuracy" class="num">' + (b.acc == null ? '—' : b.acc + '%') + '</td></tr>';
            }).join("");
            var _worstChLine = _sub.worst
              ? '<p class="worst-line">' + _T('सबसे ज़्यादा गलती: ', 'Most mistakes: ') + '<b>' + esc(_sub.worst.label) + '</b> — <span class="num">' + _sub.worst.wrong + '</span> ' + _T('गलत · एक्यूरेसी', 'wrong · Accuracy') + ' <span class="num">' + (_sub.worst.acc == null ? '—' : _sub.worst.acc + '%') + '</span></p>' + bmWorstChapterBtnHtml(_sub.worst) : '';
            chapterSummaryHtml = '<section class="tb-card yct-weak"><h3>' + _T('इस अध्याय का सार (Chapter Summary)', 'Chapter Summary') + '</h3>' +
              '<div class="yct-weak-row"><span>' + esc(_cs.label || _ch.subject) + '</span><span><span class="num">' + _cs.tests + '</span> ' + _T('टेस्ट', 'tests') + ' · <span class="num">' + erFmt(_cs.questions) + '</span> ' + _T('सवाल', 'questions') + '</span></div>' +
              (_cs.attempted
                ? '<div class="yct-weak-row"><span>' + _T('तुम्हारी एक्यूरेसी (इस अध्याय में)', 'Your accuracy (in this chapter)') + '</span><span><span class="num">' + _cs.correct + '/' + _cs.attempted + '</span> ' + _T('सही', 'correct') + ' · <b class="num">' + _cs.acc + '%</b></span></div>' +
                  '<p class="yct-note">सिर्फ़ आपके attempts से।</p>'
                : '<p class="yct-note">' + _T('इस अध्याय में अभी कोई attempt नहीं।', 'No attempt in this chapter yet.') + '</p>') +
              '<h3 style="margin-top:14px;">' + _T('अध्याय-वार: किस अध्याय से कितना आया', 'Chapter-wise: how much came from each chapter') + '</h3>' +
              '<table class="tb-table resp-table"><thead><tr><th>Chapter</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Incorrect</th><th>Accuracy</th></tr></thead><tbody>' + _chRows + '</tbody></table>' +
              _worstChLine +
              '</section>';
          }
        }

        app.innerHTML =
          '<div class="view-in">' +
          '<h2 class="section-title" style="margin-bottom:2px;">Test Analysis</h2>' +
          '<section class="tb-card analysis-head">' +
            '<div class="ah-main">' +
              (catIconOf(r.testId) ? '<span class="series-head-ic" aria-hidden="true">' + catIconOf(r.testId) + '</span>' : '') +
              '<div><h1>' + esc(r.name) + '</h1>' +
              '<p class="attempt-meta">Attempt <span class="num">' + (r.attemptNo || 1) + '</span>' + (dateStr ? ', Attempted on ' + dateStr : '') + ' · ' + (r.mode === "exam" ? _T("एग्ज़ाम मोड", "Exam Mode") : (r.mode === "hall" ? _T("एग्ज़ाम हॉल मोड", "Exam Hall Mode") : _T("प्रैक्टिस मोड", "Practice Mode"))) + '</p></div>' +
            '</div>' +
            '<div class="ah-right">' +
              '<span class="rate-wrap on-light"><span class="rate-label">Rate the Test</span>' + starsHtml(r.rating || 0) + '</span>' +
              '<button class="cyan-btn" id="btn-solutions" type="button">Solutions</button>' +
            '</div>' +
          '</section>' +

          prevAttemptHtml(r) +
          '<section class="tb-card">' +
            '<h2>Overall Summary</h2>' +
            '<div class="overall-flex">' +
              '<div class="gauge-box">' +
                '<svg width="230" height="122" viewBox="0 0 230 122" aria-hidden="true">' +
                  '<path d="M25 110 A90 90 0 0 1 205 110" fill="none" stroke="#edf1f6" stroke-width="17" stroke-linecap="round"/>' +
                  '<path d="M25 110 A90 90 0 0 1 205 110" fill="none" stroke="#00a9ce" stroke-width="17" stroke-linecap="round" stroke-dasharray="' + (Math.PI * 90 * Math.max(0, Math.min(1, r.max > 0 ? r.score / r.max : 0))) + ' ' + (Math.PI * 90) + '"/>' +
                '</svg>' +
                '<div class="gauge-centre"><b class="num">' + r.score + '</b><span>Out of <span class="num">' + r.max + '</span></span></div>' +
                '<span class="grade-label">' + grade + '</span>' +
              '</div>' +
              '<div class="stat-rows">' +
                statRow(TB_ICONS.target, "#e6f7fb", "#0090c1", "Accuracy", r.accuracy + "%", "c-cyan") +
                statRow(TB_ICONS.list, "#eef2ff", "#42526a", "Attempted", m.attempted + " / " + m.effQ, "") +
                statRow(TB_ICONS.tick, "#e2f4e9", "#12a150", "Correct", r.correct, "c-green") +
                statRow(TB_ICONS.cross, "#fbe7e7", "#e23b3b", "Incorrect", r.wrong, "c-red") +
                (_negLost > 0 ? statRow(TB_ICONS.cross, "#fbe7e7", "#e23b3b", _T("नेगेटिव से कटे अंक", "Marks lost to negative marking"), "−" + _negLost, "c-red") : '') +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="tb-card">' +
            '<h2>Sectional Summary</h2>' +
            '<table class="tb-table sectional-table resp-table"><thead><tr>' +
              '<th>Section</th><th>Marks</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Incorrect</th><th>Skipped</th><th>Score</th><th>Accuracy</th><th>Time Taken</th><th>Date</th>' +
            '</tr></thead><tbody>' + sectionalRowsHtml + '</tbody></table>' +
            worstSectionLineHtml +
            maxTimeLine +
            '<div class="stacked-bar" aria-hidden="true">' + seg(r.correct, "#12a150") + seg(r.wrong, "#e23b3b") + seg(r.skipped, "#cbd5e1") + '</div>' +
          '</section>' +

          nextStepHtml(r, t) +
          secOrderHtml(r, t) +
          optPatternHtml(r, t) +
          longOptHtml(r, t) +
          negStemHtml(r, t) +
          stmtHtml(r, t) +
          calcQHtml(r, t) +
          allNoneHtml(r, t) +
          dateQHtml(r, t) +
          placeQHtml(r, t) +
          abbrQHtml(r, t) +
          matchQHtml(r, t) +
          orderQHtml(r, t) +
          figQHtml(r, t) +
          tableQHtml(r, t) +
          passageQHtml(r, t) +
          vocabQHtml(r, t) +
          confHtml(r, t) +
          halfHtml(r, t) +
          timeSplitHtml(r, t) +
          progressHtml(r, t) +
          speedHtml(r, t) +
          skippedHtml(r, t) +
          streakHtml(r, t) +
          mpmHtml(r, t) +
          revisionHtml(r, t) +
          weakSevHtml(r, t) +
          boostHtml(r, t) +
          ansChangeHtml(r, t) +
          slowestHtml(t, r) +
          origSectionTableHtml(t, r) +
          chapterSummaryHtml +
          weakChaptersHtml +
          '<section class="tb-card">' +
            '<h2>' + (t.theme === "yct" ? "Marks Distribution" : "Question Distribution") + '</h2>' +
            '<div class="stacked-bar" aria-hidden="true">' + seg(r.correct, "#12a150") + seg(r.skipped, "#f2b705") + seg(r.wrong, "#e23b3b") + '</div>' +
            '<div class="stack-legend">' +
              '<span class="row"><span class="swatch" style="background:#12a150"></span>Correct <b class="num">' + r.correct + '</b></span>' +
              '<span class="row"><span class="swatch" style="background:#f2b705"></span>Unattempted <b class="num">' + r.skipped + '</b></span>' +
              '<span class="row"><span class="swatch" style="background:#e23b3b"></span>Incorrect <b class="num">' + r.wrong + '</b></span>' +
            '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;">' +
              '<button class="cyan-btn" id="btn-solutions2" type="button">Solutions</button>' +
              '<button class="outline-cyan-btn" id="btn-retry" type="button">Reattempt</button>' +
              (r.wrong > 0 ? '<button class="outline-cyan-btn" id="btn-wrong-retry" type="button">Mistake Practice <span class="num">(' + r.wrong + ')</span></button>' : '') + skippedRetryBtnHtml(r, t) + bmResultBtnHtml(t) + '<button class="outline-cyan-btn" id="btn-print-result" type="button">' + _T('🖨️ रिज़ल्ट प्रिंट करें', '🖨️ Print Result') + '</button>' +
              '<button class="outline-cyan-btn" id="btn-attempted" type="button">Attempted Tests</button>' +
            '</div>' +
          '</section>' +
          '</div>';

        bindStars(function (v) { r.rating = v; storeAttempts(); });
        document.getElementById("btn-solutions").addEventListener("click", function () { openSolutions(r, t, 0); });
        document.getElementById("btn-solutions2").addEventListener("click", function () { openSolutions(r, t, 0); });
        document.getElementById("btn-retry").addEventListener("click", function () { renderInstructions(r.testId); });
        var bwr2 = document.getElementById("btn-wrong-retry");
        if (bwr2) bwr2.addEventListener("click", function () { startWrongRetry(r, t); });
        var bsr2 = document.getElementById("btn-skipped-retry");
        if (bsr2) bsr2.addEventListener("click", function () { startSkippedRetry(r, t); });
        var bbm2 = document.getElementById("btn-bm-retry");
        if (bbm2) bbm2.addEventListener("click", function () { startBookmarkDrill(t.__srcId || t.id); });
        var bpr2 = document.getElementById("btn-print-result");
        if (bpr2) bpr2.addEventListener("click", function () { window.print(); });
        document.getElementById("btn-attempted").addEventListener("click", renderAttempts);
        bindNextStep(r, t);
        window.scrollTo(0, 0);
      }

      var solState = { key: "", idx: 0, view: "q", reattemptOn: false, filter: "all" };
      function openSolutions(r, t, idx) {
        clearLastResult();
        solState = { key: r.testId + "@" + (r.attemptedAt || 0), idx: idx || 0, view: "q", reattemptOn: false, filter: "all" };
        renderSolutions(r, t);
      }

      function renderSolutions(r, t, keepScroll) {
        if (findCat(r.testId))
          erSaveView({ v: "solutions", id: r.testId, at: r.attemptedAt,
                       idx: solState.idx || 0 });
        setInstrMode(false);
        setPlayerMode(true);
        applyYctTheme(t.theme === "yct" || isYctPage());
        setTabs("results");
        if (solState.key !== r.testId + "@" + (r.attemptedAt || 0)) {
          solState = { key: r.testId + "@" + (r.attemptedAt || 0), idx: 0, view: "q", reattemptOn: false, filter: "all" };
        }
        r.savedQs = r.savedQs || {}; r.helpful = r.helpful || {};
        r.reports = r.reports || {}; r.reattempt = r.reattempt || {};
        var scrollY = window.scrollY || 0;
        var i = Math.max(0, Math.min(solState.idx, t.questions.length - 1));
        solState.idx = i;
        var q = t.questions[i];
        var letters = ["A", "B", "C", "D", "E"];
        var lang = t.langLock || r.lang || "both";
        var mine = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
        var state = q.del ? "deleted" : (mine === -1 ? "skip" : (erQOk(q, mine) ? "ok" : "bad"));
        /* Re-attempt fresh (13 Dec 2026): toggle ON par purana
           sahi/galat rang, badge, marks, solution sab chhupe;
           naya jawab chunne ke baad hi dikhe. */
        var reChoice = (solState.reattemptOn && r.reattempt[i] != null) ? r.reattempt[i] : null;
        var reFresh = solState.reattemptOn && reChoice == null;
        var reDone = solState.reattemptOn && reChoice != null;
        var enQ = qEn(q), enOpts = qEnOpts(q), enExp = qEnExp(q);
        var hasEn = !!enQ;
        var enList = enOpts ? enOpts.map(function (x, oi) {
          return String(x == null ? "" : x).trim() ? x : q.o[oi];
        }) : q.o;
        var qTime = (r.qTimes && r.qTimes[i]) || 0;
        var negTxt = q.neg != null ? String(q.neg) : (t.negLabel || "0.25");
        var marksPill = reFresh ? ""
          : reDone
            ? (erQOk(q, reChoice) && !q.del
              ? '<span class="meta-pill pill-ok">Marks +' + (Math.round(t.marksEach * 100) / 100) + '</span>'
              : '<span class="meta-pill pill-bad">Marks 0</span>')
            : state === "ok"
              ? '<span class="meta-pill pill-ok">Marks +' + (Math.round(t.marksEach * 100) / 100) + '</span>'
              : state === "bad"
                ? '<span class="meta-pill pill-bad">Marks ' + (r.mode === "exam" && negTxt !== "0" ? "−" + negTxt : "0") + '</span>'
                : '<span class="meta-pill pill-ok">Marks +' + (Math.round(t.marksEach * 100) / 100) + '</span>';
        var statePill = reFresh ? ""
          : reDone
            ? (erQOk(q, reChoice) && !q.del
              ? '<span class="meta-pill pill-ok">Correct</span>'
              : '<span class="meta-pill pill-bad">Incorrect</span>')
            : state === "ok" ? '<span class="meta-pill pill-ok">Correct</span>'
              : state === "bad" ? '<span class="meta-pill pill-bad">Incorrect</span>'
              : state === "deleted" ? '<span class="meta-pill pill-ok">Correct</span>'
              : '<span class="meta-pill pill-skip">Unattempted</span>';

        function solOpts(list, enBilingual, figLang) {
          return '<div class="opt-rows">' + list.map(function (opt, oi) {
            var cls = "opt-row", inner = '<span class="dot"></span>';
            if (!reFresh && !q.del && erQOk(q, oi)) { cls += " right"; inner = TB_ICONS.tick; }
            else if (!reFresh && !q.del && (reDone ? reChoice : mine) === oi && (reDone ? reChoice : mine) !== q.a) { cls += " wrong"; inner = TB_ICONS.cross; }
            if (reDone && reChoice === oi) cls += " re-chosen";
            var optLabel = 'Option ' + letters[oi] + ': ' + optTextLabel(q, oi, figLang || lang) +
              (reFresh ? '' :
               !q.del && erQOk(q, oi) ? ' — Correct answer' :
               (!q.del && (reDone ? reChoice : mine) === oi && (reDone ? reChoice : mine) !== q.a) ? ' — Your incorrect answer' : '');
            return '<button class="' + cls + '" data-reopt="' + oi + '" type="button" aria-label="' + esc(optLabel).replace(/"/g, "&quot;") + '"' + (solState.reattemptOn ? "" : " disabled") + '>' +
              '<span class="radio" aria-hidden="true">' + inner + '</span>' +
              '<span class="opt-letter num">' + letters[oi] + '</span>' +
              '<span class="opt-text">' + optFigHtml(q, oi, figLang || lang, letters[oi]) + ((optFigSrcs(q, oi, figLang || lang).length && isFigPlaceholder(opt) && (!enBilingual || isFigPlaceholder(enBilingual[oi]))) ? '' : (enBilingual ? bilingualHtml(opt, enBilingual[oi], "opt-en-inline") : esc(opt))) + '</span></button>';
          }).join("") + '</div>';
        }
        var bodyHtml = "";
        var qEnOnly = t.enOnly || !!q.enOnlyQ, qHiMissing = !!q.hiMissing;
        if (qHiMissing || qEnOnly) {
          bodyHtml = '<p class="q-text">' + esc(q.q) + '</p>' + stemFigHtml(q, lang) + solOpts(q.o, null, lang);
        } else if (lang === "en" && hasEn) {
          bodyHtml = '<p class="q-text">' + esc(enQ) + '</p>' + stemFigHtml(q, "en") + solOpts(enList, null, "en");
        } else if (lang === "hi" || !hasEn) {
          bodyHtml = ((lang === "en" && /[\u0900-\u097F]/.test(q.q || "")) ? '<p class="lang-note">English is not available for this question — it is shown in Hindi.</p>' : '') +
            '<p class="q-text">' + esc(q.q) + '</p>' + stemFigHtml(q, "hi") + solOpts(q.o, null, "hi");
        } else {
          bodyHtml = qBothStemHtml(q.q, enQ) + stemFigHtml(q, "both") +
            solOpts(q.o, enOpts, "both");
        }

        /* Solution Testbook format mein: 'The correct answer is...'
           line, phir bahut detailed Key Points; galat ya chhoote
           sawal par Mistake Points bhi. Koi extra section nahi. */
        var solParts = solPartsOf(q.e);
        var steps = solStepsOf(solParts.main);
        if (!steps.length) steps = [String(solParts.main || q.e || "")];
        var isCalc = /=/.test(q.e || "") && /[0-9]/.test(q.e || "");
        var correctLine = "";
        if (!q.del) {
          if (lang === "en") correctLine = "The correct answer is (" + letters[q.a] + ") " + esc(optTextLabel(q, q.a, "en"));
          else if (lang === "hi" || !hasEn) correctLine = "सही उत्तर है — विकल्प (" + letters[q.a] + "): " + esc(optTextLabel(q, q.a, "hi"));
          else correctLine = "सही उत्तर है — विकल्प (" + letters[q.a] + "): " + esc(optTextLabel(q, q.a, "hi")) + (enOpts && !sameLangText(q.o[q.a], enList[q.a]) ? " / The correct answer is (" + letters[q.a] + ") " + esc(enList[q.a]) : "");
        }
        var solBoth = lang === "both" && !!enExp && !sameLangText(q.e, enExp);
        var enParts = enExp ? solPartsOf(enExp) : null;
        var enSteps = enParts ? solStepsOf(enParts.main).filter(function (s) { return s.trim(); }) : [];
        var hiSteps = (typeof erSolEnOnly === "function" && erSolEnOnly(q)) ? []
          : steps.filter(function (s) { return String(s || "").trim(); });
        /* Solution bhasha (12 Dec 2026): English medium mein English
           solution pehle, Hindi neeche; Hindi medium mein Hindi pehle,
           English neeche; dono mode mein Hindi / English slash jodi.
           Ek hi bhasha ka solution ho to imaandaari se note. */
        var keyPoints = "", solExtraBlock = "", enSolBlock = "", solLangNote = "";
        function solBlockHtml(head, stepList, extraHtml, chip) {
          return '<h3 class="sol-subhead">' + (chip || "") + head + '</h3>' +
            '<ul class="key-points">' + stepList.map(function (st) {
              return '<li>' + esc(st) + '</li>';
            }).join("") + '</ul>' + extraHtml;
        }
        if (solBoth && enSteps.length) {
          keyPoints = solPairStepsHtml(steps, enSteps);
          solExtraBlock = solExtraBothHtml(solParts.extra, enParts.extra);
        } else if (lang === "en" && enSteps.length) {
          keyPoints = enSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          solExtraBlock = solExtraHtml(enParts.extra, "en");
          if (hiSteps.length && !sameLangText(q.e, enExp))
            enSolBlock = solBlockHtml("मुख्य बिंदु", hiSteps,
              solExtraHtml(solParts.extra, "hi"),
              '<span class="en-chip">हिंदी</span>');
        } else if (lang === "en") {
          keyPoints = hiSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          solExtraBlock = solExtraHtml(solParts.extra, "hi");
          if (hiSteps.length)
            solLangNote = '<p class="lang-note">English solution is not available for this question — the Hindi solution is shown below.</p>';
        } else if (!hiSteps.length && enSteps.length) {
          keyPoints = enSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          solExtraBlock = solExtraHtml(enParts.extra, "en");
          solLangNote = '<p class="lang-note">इस सवाल का हिंदी हल उपलब्ध नहीं है — English हल नीचे दिखाया गया है।</p>';
        } else {
          keyPoints = hiSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          solExtraBlock = solExtraHtml(solParts.extra, "hi");
          if (enSteps.length && !sameLangText(q.e, enExp))
            enSolBlock = solBlockHtml("Key Points", enSteps,
              solExtraHtml(enParts.extra, "en"),
              '<span class="en-chip">EN</span>');
        }
        if (hiSteps.length === 1 && !q.del && !solBoth && lang !== "en") {
          keyPoints += '<li>इसलिए सही उत्तर विकल्प (' + letters[q.a] + ') — “' + esc(optTextLabel(q, q.a, "hi")) + '” ही होगा।</li>';
        }
        var fm = String(q.e || "").match(/[^।;]*=[^।;]*/);
        if (fm && isCalc && lang !== "en" && hiSteps.length) keyPoints += '<li><b>मुख्य गणना / नियम:</b> ' + esc(fm[0].trim()) + '</li>';
        keyPoints += lang === "en"
          ? '<li><b>Remember:</b> try solving it yourself first.</li>'
          : '<li><b>याद रखें:</b> पहले स्वयं हल करें।</li>';
        if (state === "ok" && qTime > 0 && t.minutes > 0 && t.questions.length && qTime > 2 * (t.minutes * 60 / t.questions.length)) {
          keyPoints += lang === "en"
            ? '<li>Correct, but it took long: <b class="num">' + fmtTime(qTime) + '</b>.</li>'
            : '<li>सही, पर समय ज़्यादा लगा: <b class="num">' + fmtTime(qTime) + '</b>।</li>';
        }

        var mistakePoints = "";
        if (lang === "en") {
          if (state === "bad") {
            mistakePoints += '<li>You chose option (' + letters[mine] + ') “' + esc(optTextLabel(q, mine, "en")) + '”, while the correct answer is option (' + letters[q.a] + ') “' + esc(optTextLabel(q, q.a, "en")) + '”.</li>';
            mistakePoints += '<li>' + (isCalc
              ? 'Write out every step while solving.'
              : 'Read the question once more.') + '</li>';
          } else if (state === "skip") {
            mistakePoints += '<li>This question was skipped — the correct answer was option (' + letters[q.a] + ') “' + esc(optTextLabel(q, q.a, "en")) + '”.</li>';
            mistakePoints += '<li>' + ((r.mode === "exam" && negTxt !== "0")
              ? 'It is fine to skip when you are not sure.'
              : 'Try solving the skipped question.') + '</li>';
          }
        } else if (state === "bad") {
          mistakePoints += '<li>आपने विकल्प (' + letters[mine] + ') “' + esc(optTextLabel(q, mine, "hi")) + '” चुना, जबकि सही उत्तर विकल्प (' + letters[q.a] + ') “' + esc(optTextLabel(q, q.a, "hi")) + '” है।</li>';
          mistakePoints += '<li>' + (isCalc
            ? 'हर चरण लिखकर हल करें।'
            : 'सवाल दोबारा पढ़ें।') + '</li>';
        } else if (state === "skip") {
          mistakePoints += '<li>यह सवाल छूट गया — सही उत्तर विकल्प (' + letters[q.a] + ') “' + esc(optTextLabel(q, q.a, "hi")) + '” था।</li>';
          mistakePoints += '<li>' + ((r.mode === "exam" && negTxt !== "0")
            ? 'पक्का न हो तो छोड़ना ठीक है।'
            : 'छोड़ा सवाल हल करके देखें।') + '</li>';
        }
        var qBudget = t.questions.length ? Math.round(t.minutes * 60 / t.questions.length) : 60;
        if (mistakePoints && qTime > qBudget) {
          mistakePoints += lang === "en"
            ? '<li>It took too long: <b class="num">' + fmtTime(qTime) + '</b>.</li>'
            : '<li>समय ज़्यादा लगा: <b class="num">' + fmtTime(qTime) + '</b>।</li>';
        } else if (state === "bad" && qTime > 0 && qTime < qBudget / 4) {
          mistakePoints += lang === "en"
            ? '<li>A hurried mistake — read the question again.</li>'
            : '<li>जल्दी में गलती हुई — सवाल फिर पढ़ें।</li>';
        }

        var helpfulVal = r.helpful[i] || "";
        /* YCT: ek hi verbatim Solution block — numbered steps (sirf
           formatting), koi invented line nahi, koi Mistake Points nahi */
        function yctSolHtml() {
          var yHiSteps = hiSteps;
          var ySteps = (solBoth && enSteps.length)
            ? solPairStepsHtml(yHiSteps, enSteps)
            : yHiSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          if (!ySteps && enSteps.length)
            ySteps = enSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
          /* Solution bhasha: English medium mein English pehle, Hindi
             neeche; Hindi medium mein Hindi pehle, English neeche;
             dono mein Hindi / English slash jodi. */
          var enSolHtml = "";
          var yExtra = solExtraBlock;
          if (lang === "en" && enSteps.length) {
            ySteps = enSteps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join("");
            yExtra = solExtraHtml(enParts.extra, "en");
            if (yHiSteps.length && !sameLangText(q.e, enExp))
              enSolHtml = solBlockHtml("मुख्य बिंदु", yHiSteps,
                solExtraHtml(solParts.extra, "hi"),
                '<span class="en-chip">हिंदी</span>');
          } else if (!solBoth && enSteps.length && lang === "hi" &&
                     !sameLangText(q.e, enExp)) {
            enSolHtml = solBlockHtml("Key Points", enSteps,
              solExtraHtml(enParts.extra, "en"),
              '<span class="en-chip">EN</span>');
          }
          return '<div class="sol-tabs"><span class="sol-tab" aria-current="page">Solution</span></div>' +
            '<div class="sol-body"><p style="margin:0 0 6px"><button class="tool-btn" type="button" data-er-speak-sol aria-label="' + (lang === "en" ? "Listen to the solution" : "हल आवाज़ में सुनें") + '">' + (lang === "en" ? "🔊 Listen" : "🔊 हल सुनो") + '</button></p>' +
            (correctLine ? '<p class="sol-correct-line">' + correctLine + '</p>' : '') +
            solLangNote +
            '<h3 class="sol-subhead">' + TB_ICONS.key + (solBoth ? 'मुख्य बिंदु / Key Points' : 'Key Points') + '</h3>' +
            '<ul class="key-points">' + ySteps + '</ul>' + yExtra + enSolHtml +
            (qTime > 0 ? (lang === "en"
              ? '<p class="yct-note">You spent <span class="num">' + fmtTime(qTime) + '</span> on this question' + ((t.minutes > 0 && t.questions.length && qTime > 2 * (t.minutes * 60 / t.questions.length)) ? ' — more than the average budget' : '') + '.</p>'
              : '<p class="yct-note">इस सवाल पर <span class="num">' + fmtTime(qTime) + '</span> लगे' + ((t.minutes > 0 && t.questions.length && qTime > 2 * (t.minutes * 60 / t.questions.length)) ? ' — औसत बजट से ज़्यादा समय' : '') + '।</p>') : '') +
            '<div class="helpful-row"><span>Was the solution helpful?</span>' +
              '<button class="helpful-btn' + (helpfulVal === "yes" ? ' is-on' : '') + '" id="helpful-yes" type="button" aria-pressed="' + (helpfulVal === "yes") + '">Yes</button>' +
              '<button class="helpful-btn' + (helpfulVal === "no" ? ' is-on' : '') + '" id="helpful-no" type="button" aria-pressed="' + (helpfulVal === "no") + '">No</button>' +
            '</div>' +
            '</div>';
        }

        var solHtml = (t.theme === "yct") ? yctSolHtml() :
          '<div class="sol-tabs"><span class="sol-tab" aria-current="page">Solution</span></div>' +
          '<div class="sol-body"><p style="margin:0 0 6px"><button class="tool-btn" type="button" data-er-speak-sol aria-label="' + (lang === "en" ? "Listen to the solution" : "हल आवाज़ में सुनें") + '">' + (lang === "en" ? "🔊 Listen" : "🔊 हल सुनो") + '</button></p>' +
            (correctLine ? '<p class="sol-correct-line">' + correctLine + '</p>' : '') +
            solLangNote +
            '<h3 class="sol-subhead">' + TB_ICONS.key + (solBoth ? 'मुख्य बिंदु / Key Points' : 'Key Points') + '</h3>' +
            '<ul class="key-points">' + keyPoints + '</ul>' +
            solExtraBlock + (enSolBlock ? '<details class="er-sol-other"><summary>' + (lang === "en" ? "हिंदी में हल देखें" : "English में हल देखें") + '</summary>' + enSolBlock + '</details>' : '') + /* er-m2205 ek samay ek bhasha */
            (mistakePoints
              ? '<h3 class="sol-subhead mistake">' + TB_ICONS.alert + 'Mistake Points</h3>' +
                '<ul class="key-points">' + mistakePoints + '</ul>'
              : '') +
            '<div class="helpful-row"><span>Was the solution helpful?</span>' +
              '<button class="helpful-btn' + (helpfulVal === "yes" ? ' is-on' : '') + '" id="helpful-yes" type="button" aria-pressed="' + (helpfulVal === "yes") + '">Yes</button>' +
              '<button class="helpful-btn' + (helpfulVal === "no" ? ' is-on' : '') + '" id="helpful-no" type="button" aria-pressed="' + (helpfulVal === "no") + '">No</button>' +
            '</div>' +
          '</div>';

        /* right rail counts + palette */
        var m = resultMeta(r, t);
        var budget = t.questions.length ? (t.minutes * 60 / t.questions.length) : 60;
        function qState(pi) {
          var qq = t.questions[pi], a = r.answers[pi];
          if (qq.del) return "deleted";
          return a === -1 ? "skip" : (erQOk(qq, a) ? "ok" : "bad");
        }
        function speedCls(pi) {
          var qt = (r.qTimes && r.qTimes[pi]) || 0, st = qState(pi);
          if (!qt || st === "skip" || st === "deleted") return "";
          if (qt > budget) return "spd-slow";
          if (st === "bad") return "spd-ontime-wrong";
          return qt <= budget / 2 ? "spd-superfast" : "spd-ontime";
        }
        function solFilterMatch(st, pi) {
          if (solState.filter === "all") return true;
          if (solState.filter === "correct") return st === "ok";
          if (solState.filter === "incorrect") return st === "bad";
          if (solState.filter === "unattempted") return st === "skip";
          if (solState.filter === "saved") return !!(r.savedQs && r.savedQs[pi]);
          if (solState.filter === "rough") return !!((r.rough && r.rough[pi]) || (r.roughDraw && r.roughDraw[pi] && r.roughDraw[pi].length));
          return true;
        }
        /* फ़िल्टर-आधारित Solutions नेविगेशन — फ़िल्टर लगने पर Previous/Next
           सिर्फ़ फ़िल्टर से मेल खाने वाले सवालों पर जाते हैं; section पर
           क्लिक करने पर उस section का पहला मेल खाता सवाल खुलता है। */
        function solMatchList() {
          var list = [];
          for (var pi = 0; pi < t.questions.length; pi++) {
            if (solFilterMatch(qState(pi), pi)) list.push(pi);
          }
          return list;
        }
        function solStepFiltered(dir) {
          var list = solMatchList(), prev = null;
          for (var k = 0; k < list.length; k++) {
            if (dir > 0 && list[k] > i) return list[k];
            if (dir < 0 && list[k] < i) prev = list[k];
          }
          return dir < 0 ? prev : null;
        }
        function solFirstMatchInSection(sec) {
          for (var pi = sec.from; pi <= sec.to && pi < t.questions.length; pi++) {
            if (solFilterMatch(qState(pi), pi)) return pi;
          }
          return null;
        }
        var _solSecs = getSections(t);
        var _solCur = sectionIndexOf(t, i);
        var _solRange = _solSecs[_solCur] || { from: 0, to: t.questions.length - 1 };
        function solSecCounts(sec) {
          var c = { total: 0, correct: 0, wrong: 0, skipped: 0 };
          for (var pi = sec.from; pi <= sec.to && pi < t.questions.length; pi++) {
            var st = qState(pi);
            c.total++;
            if (st === "ok") c.correct++;
            else if (st === "bad") c.wrong++;
            else if (st === "skip") c.skipped++;
          }
          return c;
        }
        var solSecProgHtml = "";
        if (_solSecs.length > 1) {
          solSecProgHtml = '<div class="sec-prog-head">SECTIONS — Result</div><div class="sec-prog">' + _solSecs.map(function (sec, k) {
            var c = solSecCounts(sec);
            return '<button class="sec-prog-row' + (k === _solCur ? ' is-current' : '') + '" type="button" data-sol-sec="' + k + '">' +
              '<b>' + esc(erSecDisplayName(sec.name)) + '</b><span>Correct <span class="num">' + c.correct + '/' + c.total + '</span> · Wrong <span class="num">' + c.wrong + '</span> · Skipped <span class="num">' + c.skipped + '</span></span></button>';
          }).join("") + '</div>';
        }
        var palHtml = t.questions.map(function (_, pi) {
          if (pi < _solRange.from || pi > _solRange.to) return "";
          var st = qState(pi);
          var reSt = !solState.reattemptOn ? st
            : (r.reattempt[pi] == null ? "skip"
              : (r.reattempt[pi] === t.questions[pi].a && !t.questions[pi].del ? "ok" : "bad"));
          var cls = "pal-tile " + (reSt === "ok" ? "st-correct" : reSt === "bad" ? "st-incorrect" : "st-unattempted");
          if (pi === i) cls += " is-current";
          if (!solFilterMatch(st, pi)) cls += " dim";
          var spd = solState.reattemptOn ? "" : speedCls(pi);
          return '<button class="' + cls + '" data-pal="' + pi + '" type="button" aria-label="Question ' + (pi + 1) + '">' +
            (spd ? '<span class="spd-dot ' + spd + '" aria-hidden="true"></span>' : '') +
            '<span class="num">' + (pi + 1) + '</span></button>';
        }).join("");

        var solMatch = solMatchList();
        var solMatchPos = solMatch.indexOf(i) + 1;
        var solFilterLabel = { correct: "सही", incorrect: "गलत", unattempted: "छूटे", saved: "Saved", rough: (lang === "en" || window.erUiLangPref === "en") ? "Rough Work" : "Rough Work वाले" }[solState.filter] || "";
        var solFilterPill = "";
        if (solState.filter !== "all" && solFilterLabel) {
          solFilterPill = '<span class="meta-pill">फ़िल्टर: ' + solFilterLabel + ' · <span class="num">' + (solMatchPos > 0 ? solMatchPos + " / " + solMatch.length : solMatch.length + " सवाल") + '</span></span> ';
        }
        var _bk2 = bmKey(t, i), _bk2On = bmHas(_bk2.pid, _bk2.qi);
        var leftHtml;
        if (solState.view === "qpaper") {
          leftHtml = qpaperPlainHtml(t, lang);
        } else {
          leftHtml =
            '<div class="q-head-row">' +
              '<span class="q-no">Question No.<span class="num">' + (i + 1) + '</span> ' + statePill + solFilterPill +
                (reFresh ? '' : '<span class="meta-pill pill-time">' + TB_ICONS.clock + 'You: <span class="num">' + fmtTime(qTime) + '</span></span> ') + marksPill + '</span>' +
              '<span class="q-tools">' +
                '<button class="tool-btn' + (_bk2On ? ' is-on' : '') + '" id="btn-save-q" type="button">' + TB_ICONS.bookmark + (_bk2On ? 'Saved' : 'Save') + '</button>' +
                '<button class="tool-btn" id="btn-report-q" type="button">' + TB_ICONS.flag + (r.reports[i] ? 'Reported' : 'Report') + '</button>' +
              '</span>' +
            '</div>' +

            bodyHtml +
            (reFresh
              ? '<p class="lang-note" style="margin-top:14px;">Practice mode — option चुनो, फिर सही जवाब और Solution दिखेगा।</p>'
              : reDone
                ? '<p class="lang-note" style="margin-top:14px;">Re-attempt: ' + (erQOk(q, reChoice) && !q.del ? 'Correct ✓' : 'Incorrect — सही option green में दिखाया है।') + '</p>'
                : '') +
            (reFresh ? '' : solHtml +
            roughSolHtml(r, i, lang === "en" || window.erUiLangPref === "en"));
        }

        var solFilterOpts = [["all", "All"], ["correct", "Correct"], ["incorrect", "Incorrect"], ["unattempted", "Unattempted"]];
        if (t.theme === "yct") solFilterOpts.push(["saved", "Saved"]);
        if (roughCountOf(r) > 0) solFilterOpts.push(["rough", "Rough Work (" + roughCountOf(r) + ")"]);
        var summaryRowsHtml = getSections(t).map(function (sec, k) {
          var st = sectionStats(t, r, sec);
          return '<tr><td data-label="S. No." class="num">' + (k + 1) + '</td><td data-label="Section">' + esc(sec.name) + '</td>' +
            '<td data-label="Total Questions" class="num">' + st.q + '</td>' +
            '<td data-label="Correct" class="num">' + st.correct + '</td>' +
            '<td data-label="Incorrect" class="num">' + st.wrong + '</td>' +
            '<td data-label="Unattempted" class="num">' + st.skipped + '</td>' +
            '<td data-label="Total Marks" class="num">' + st.score + ' / ' + Math.round(st.q * t.marksEach * 100) / 100 + '</td></tr>';
        }).join("") +
          '<tr class="total-row"><td data-label="S. No."></td><td data-label="Section">Total</td>' +
          '<td data-label="Total Questions" class="num">' + m.effQ + '</td>' +
          '<td data-label="Correct" class="num">' + r.correct + '</td>' +
          '<td data-label="Incorrect" class="num">' + r.wrong + '</td>' +
          '<td data-label="Unattempted" class="num">' + r.skipped + '</td>' +
          '<td data-label="Total Marks" class="num">' + r.score + ' / ' + r.max + '</td></tr>';
        var solPrevIdx = solStepFiltered(-1), solNextIdx = solStepFiltered(1);
        app.innerHTML =
          '<div class="player-page">' +
          playerTopbarHtml(t, r.rating, "Solutions") +
          sectionsStripHtml(lang, t.langLock, solState.filter, solFilterOpts, t, i,false) +
          '<div class="player-main">' +
            '<section class="q-area">' + leftHtml + '</section>' +
            '<aside class="palette-rail" aria-label="Solutions palette">' +
              '<div class="rail-user"><span class="rail-ava" aria-hidden="true">' + TB_ICONS.person + '</span>Student</div>' +
              '<div class="palette-body">' +
                '<div class="count-boxes">' +
                  '<div class="count-box"><b class="num c-green">' + r.correct + '</b><span>Correct</span></div>' +
                  '<div class="count-box"><b class="num c-grey">' + r.skipped + '</b><span>Unattempted</span></div>' +
                  '<div class="count-box"><b class="num c-red">' + r.wrong + '</b><span>Incorrect</span></div>' +
                  '<div class="count-box"><b class="num c-yellow">0</b><span>Partially Correct</span></div>' +
                '</div>' +
                '<p class="speed-head">SPEED INDICATORS</p>' +
                '<div class="speed-legend">' +
                  '<span class="row"><span class="speed-dot-lg spd-superfast"></span>Superfast</span>' +
                  '<span class="row"><span class="speed-dot-lg spd-ontime"></span>On Time</span>' +
                  '<span class="row"><span class="speed-dot-lg spd-slow"></span>Slow</span>' +
                  '<span class="row"><span class="speed-dot-lg spd-ontime-wrong"></span>On Time but not Correct</span>' +
                '</div>' +
              '</div>' +
              '<div class="palette-head"><span>SECTION: ' + esc(erSecDisplayName(getSections(t)[sectionIndexOf(t, i)].name)) + '</span>' +'<button class="pal-close" type="button" data-pal-close aria-label="Question list band karein / Close question list">✕</button></div>' +
              '<div class="palette-body">' + solSecProgHtml + '<div class="pal-grid2">' + palHtml + '</div></div>' +
            '</aside>' +
          '</div>' +
          (solState.reattemptOn ? '<div class="reattempt-strip">Re-attempt mode is ON, Click on question number to re-attempt any question</div>' : '') +
          '<footer class="player-footer">' +
            '<button class="foot-btn foot-prev" id="sol-prev" type="button"' + (solPrevIdx == null ? " disabled" : "") + '>Previous</button>' +
            '<button class="foot-btn foot-next" id="sol-next" type="button"' + (solNextIdx == null ? " disabled" : "") + '>Next</button>' +
            '<span class="footer-time"><span class="toggle-wrap">Re-attempt Questions' +
              '<button class="toggle-btn" id="reattempt-toggle" type="button" role="switch" aria-checked="' + solState.reattemptOn + '" aria-label="Re-attempt Questions"></button></span></span>' +
            '<button class="foot-btn foot-light" id="sol-qpaper" type="button">Question Paper</button>' +
            '<button class="foot-btn foot-light" id="sol-summary" type="button">Summary</button>' +
          '</footer>' +

          '<div class="modal-overlay" id="summary-modal" hidden role="dialog" aria-modal="true" aria-label="Summary">' +
            '<div class="modal-card">' +
              '<div class="modal-head-cyan">Summary</div>' +
              '<div class="modal-body">' +
                '<p style="margin:0 0 4px;font-weight:800;color:#123a6d;">SECTION: ' + esc(erSecDisplayName(getSections(t)[sectionIndexOf(t, i)].name)) + '</p>' +
                '<p style="margin:0 0 14px;color:var(--muted);font-weight:600;">1 Test, <span class="num">' + t.questions.length + '</span> Questions · Time Taken: <b class="num" style="color:#111827;">' + fmtClock(r.timeUsed) + '</b></p>' +
                '<table class="tb-table resp-table"><thead><tr>' +
                  '<th>S. No.</th><th>Section</th><th>Total Questions</th><th>Correct</th><th>Incorrect</th><th>Unattempted</th><th>Total Marks</th>' +
                '</tr></thead><tbody>' +
                  summaryRowsHtml +
                '</tbody></table>' +
                '<div class="answer-key-row"><span>Answer key:</span>' +
                  '<span class="row"><span class="key-cell" style="background:#12a150"></span>Correct</span>' +
                  '<span class="row"><span class="key-cell" style="background:#e23b3b"></span>Incorrect</span>' +
                  '<span class="row"><span class="key-cell" style="background:#cbd5e1"></span>Unattempted</span>' +
                '</div>' +
              '</div>' +
              '<div class="modal-foot">' +
                '<button class="cyan-btn" id="summary-continue" type="button" style="padding-left:38px;padding-right:38px;">Continue to Test Analysis</button>' +
                '<button class="outline-cyan-btn" id="summary-close" type="button">Close</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-overlay" id="report-modal" hidden role="dialog" aria-modal="true" aria-label="Report question">' +
            '<div class="modal-card narrow">' +
              '<h2 class="modal-title">Report Question ' + (i + 1) + '</h2>' +
              '<div class="modal-body">' +
                '<label for="report-reason" style="font-weight:700;color:#334155;display:block;margin-bottom:8px;">कारण चुनें / Reason</label>' +
                '<select class="view-select" id="report-reason" style="width:100%;">' +
                  '<option>सवाल में गलती है</option><option>सही उत्तर गलत लग रहा है</option>' +
                  '<option>हल (Solution) समझ नहीं आया</option><option>आकृति / तालिका नहीं दिख रही</option><option>विकल्प टूटा या दोहरा है</option><option>अन्य</option>' +
                '</select>' +
                '<p style="color:var(--muted);font-weight:600;font-size:14px;">यह नोट आपकी Doubt List में रहेगा (Progress और दोहराव में) — कहीं भेजा नहीं जाएगा, सूची copy करके खुद भेज सकते हो।</p>' +
                '<div class="modal-actions">' +
                  '<button class="outline-cyan-btn" id="report-cancel" type="button">Close</button>' +
                  '<button class="cyan-btn" id="report-save" type="button">नोट करें</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '</div>';

        bindStars(function (v) { r.rating = v; storeAttempts(); });
        roughSolDraw(r, i);
        document.getElementById("player-back").addEventListener("click", function () { renderAnalysis(r, t); });
        document.getElementById("player-analytics").addEventListener("click", function () { renderAnalysis(r, t); });
        var langSel = document.getElementById("player-lang");
        if (langSel) langSel.addEventListener("change", function () { r.lang = langSel.value; storeAttempts(); renderSolutions(r, t, true); });
        var filterSel = document.getElementById("player-filter");
        if (filterSel) filterSel.addEventListener("change", function () {
          solState.filter = filterSel.value;
          var _fl = solMatchList();
          if (_fl.length && _fl.indexOf(solState.idx) < 0) solState.idx = _fl[0];
          solState.view = "q";
          renderSolutions(r, t, true);
        });
        app.querySelectorAll("[data-pal]").forEach(function (b) {
          b.addEventListener("click", function () {
            solState.idx = parseInt(b.getAttribute("data-pal"), 10);
            solState.view = "q";
            renderSolutions(r, t);
          });
        });
        app.querySelectorAll("[data-sol-sec]").forEach(function (b) {
          b.addEventListener("click", function () {
            var secs = getSections(t), k = parseInt(b.getAttribute("data-sol-sec"), 10) || 0;
            if (secs[k]) {
              var _fm = solFirstMatchInSection(secs[k]);
              solState.idx = (_fm != null ? _fm : secs[k].from);
              solState.view = "q"; renderSolutions(r, t);
            }
          });
        });
        app.querySelectorAll("[data-sec]").forEach(function (b) {
          b.addEventListener("click", function () {
            var secs = getSections(t), k = parseInt(b.getAttribute("data-sec"), 10) || 0;
            if (secs[k]) {
              var _fm = solFirstMatchInSection(secs[k]);
              solState.idx = (_fm != null ? _fm : secs[k].from);
              solState.view = "q"; renderSolutions(r, t);
            }
          });
        });
        app.querySelectorAll("[data-reopt]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (!solState.reattemptOn) return;
            r.reattempt[i] = parseInt(b.getAttribute("data-reopt"), 10);
            storeAttempts();
            renderSolutions(r, t, true);
          });
        });
        var saveBtn = document.getElementById("btn-save-q");
        if (saveBtn) saveBtn.addEventListener("click", function () {
          var k = bmKey(t, i);
          var on = bmToggle(k.pid, k.qi);
          r.savedQs[i] = on; storeAttempts(); renderSolutions(r, t, true);
        });
        var reportBtn = document.getElementById("btn-report-q");
        if (reportBtn) reportBtn.addEventListener("click", function () {
          document.getElementById("report-modal").hidden = false;
        });
        document.getElementById("report-cancel").addEventListener("click", function () {
          document.getElementById("report-modal").hidden = true;
        });
        document.getElementById("report-save").addEventListener("click", function () {
          r.reports[i] = document.getElementById("report-reason").value;
          storeAttempts();
          renderSolutions(r, t, true);
        });
        var hy = document.getElementById("helpful-yes"), hn = document.getElementById("helpful-no");
        if (hy) hy.addEventListener("click", function () { r.helpful[i] = "yes"; storeAttempts(); renderSolutions(r, t, true); });
        if (hn) hn.addEventListener("click", function () { r.helpful[i] = "no"; storeAttempts(); renderSolutions(r, t, true); });
        document.getElementById("sol-prev").addEventListener("click", function () {
          var _p = solStepFiltered(-1);
          if (_p != null) { solState.idx = _p; solState.view = "q"; renderSolutions(r, t); }
        });
        document.getElementById("sol-next").addEventListener("click", function () {
          var _n = solStepFiltered(1);
          if (_n != null) { solState.idx = _n; solState.view = "q"; renderSolutions(r, t); }
        });
        document.getElementById("reattempt-toggle").addEventListener("click", function () {
          solState.reattemptOn = !solState.reattemptOn;
          if (solState.reattemptOn) { r.reattempt = {}; storeAttempts(); }
          renderSolutions(r, t, true);
        });
        document.getElementById("sol-qpaper").addEventListener("click", function () {
          solState.view = solState.view === "qpaper" ? "q" : "qpaper";
          renderSolutions(r, t);
        });
        var qpBack = document.getElementById("qpaper-back");
        if (qpBack) qpBack.addEventListener("click", function () { solState.view = "q"; renderSolutions(r, t); });
        document.getElementById("sol-summary").addEventListener("click", function () {
          document.getElementById("summary-modal").hidden = false;
        });
        document.getElementById("summary-close").addEventListener("click", function () {
          document.getElementById("summary-modal").hidden = true;
        });
        document.getElementById("summary-continue").addEventListener("click", function () { renderAnalysis(r, t); });
        if (keepScroll) window.scrollTo(0, scrollY); else window.scrollTo(0, 0);
      }

      /* ===== Speed split 6 (12 Dec 2026): Analysis ke
         39 helper function — app.js se yahan aaye,
         erLoadTools par load hote hain. Naya Analysis
         sudhaar yahin karo, app.js mein nahi. ===== */
      function confHtml(r, t) {
        if (!Array.isArray(r.conf)) return "";
        var stat = { 1: { n: 0, ok: 0 }, 2: { n: 0, ok: 0 }, 3: { n: 0, ok: 0 } };
        var tagged = 0, answered = 0;
        t.questions.forEach(function (q, i) {
          if (q.del) return;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) return;
          answered++;
          var c = r.conf[i];
          if (c !== 1 && c !== 2 && c !== 3) return;
          tagged++; stat[c].n++;
          if (erQOk(q, a)) stat[c].ok++;
        });
        if (!tagged) return "";
        function row(v, note) {
          var st = stat[v];
          if (!st.n) return "";
          var acc = Math.round(st.ok / st.n * 100);
          return '<div class="yct-weak-row"><span>' + CONF_LBL[v] + "</span>" +
            '<span><b class="num">' + st.ok + "/" + st.n + _T("</b> सही · सटीकता <b class=\"num\">", "</b> correct · Accuracy <b class=\"num\">") +
            acc + "%</b>" + (note ? " — " + note : "") + "</span></div>";
        }
        var pakkaGalat = stat[1].n - stat[1].ok;
        var andaazaSahi = stat[3].ok;
        var lines = [];
        if (pakkaGalat > 0) lines.push("⚠️ <b class=\"num\">" + pakkaGalat +
          _T("</b> सवाल पक्के भरोसे से गलत हुए — यही सबसे ख़तरनाक हैं, इनके हल सबसे पहले पढ़ें।", "</b> questions went wrong with full confidence — these are the most dangerous; read their solutions first."));
        if (andaazaSahi > 0) lines.push(_T("🎲 अंदाज़े से <b class=\"num\">", "🎲 <b class=\"num\">") + andaazaSahi +
          _T("</b> सही हुए — ये तुक्के हैं, इन्हें भी पढ़कर पक्का करें।", "</b> came right by guessing — these are flukes; study them and make them certain."));
        if (stat[3].n >= 3) {
          var gAcc = Math.round(stat[3].ok / stat[3].n * 100);
          lines.push(gAcc >= 40
            ? _T("अंदाज़े वाली सटीकता ठीक है — दो विकल्प काट पाएँ तो अंदाज़ा लगाना फ़ायदेमंद रह सकता है।", "Your guessing accuracy is fine — when you can cut two options, guessing can pay off.")
            : _T("अंदाज़े ज़्यादातर गलत हो रहे हैं — नेगेटिव मार्किंग में ऐसे सवाल छोड़ना बेहतर रहेगा।", "Guesses are mostly going wrong — with negative marking, leaving such questions is better."));
        }
        if (!lines.length) lines.push(_T("भरोसा और नतीजा साथ-साथ चल रहे हैं — यही सही पहचान है।", "Confidence and result are moving together — that is the right judgement."));
        return _T("<section class=\"tb-card\"><h2>पक्का या अंदाज़ा — आत्मविश्वास का विश्लेषण</h2>", "<section class=\"tb-card\"><h2>Sure or Guessing — Confidence Analysis</h2>") +
          row(1) + row(2) + row(3) +
          '<p class="yct-note">' + lines.join("<br>") +
          (tagged < answered
            ? _T("<br>आपने <b class=\"num\">", "<br>You marked confidence on <b class=\"num\">") + tagged + "/" + answered +
              _T("</b> जवाबों पर भरोसा बताया — हर सवाल पर बताएँगे तो विश्लेषण और साफ़ होगा।", "</b> answers — marking it on every question will make this analysis clearer.")
            : "") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from this attempt of yours only.</p></section>");
      }
      /* pehla aadha banam dusra aadha (11 Dec 2026): test ke kram me
         sateekta girti hai (thakan) ya sudharti hai (dheemi shuruaat),
         ye apne hi attempt ke aankdon se. Sirf 10+ sawalon par. */
      var ER_HALF = 1;
      function halfHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions)) return "";
        var idx = [];
        t.questions.forEach(function (q, i) { if (!q.del) idx.push(i); });
        if (idx.length < 10) return "";
        function stat(list) {
          var st = { total: list.length, att: 0, ok: 0, time: 0, timed: 0 };
          list.forEach(function (i) {
            var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
            if (a === -1) return;
            st.att++;
            if (a === t.questions[i].a) st.ok++;
            var qt = (Array.isArray(r.qTimes) && typeof r.qTimes[i] === "number") ? r.qTimes[i] : 0;
            if (qt > 0) { st.time += qt; st.timed++; }
          });
          st.acc = st.att ? Math.round(st.ok / st.att * 100) : null;
          st.avg = st.timed ? Math.round(st.time / st.timed) : null;
          return st;
        }
        var mid = Math.ceil(idx.length / 2);
        var first = stat(idx.slice(0, mid));
        var second = stat(idx.slice(mid));
        if (first.att + second.att < 6) return "";
        function row(lbl, st) {
          return '<div class="yct-weak-row"><span>' + lbl + "</span><span>" +
            '<b class="num">' + st.ok + "/" + st.att + _T("</b> सही · सटीकता <b class=\"num\">", "</b> correct · Accuracy <b class=\"num\">") +
            (st.acc === null ? "—" : st.acc + "%") + _T("</b> · छूटे <b class=\"num\">", "</b> · Skipped <b class=\"num\">") +
            (st.total - st.att) + "/" + st.total + "</b>" +
            (st.avg !== null ? _T(" · औसत <b class=\"num\">", " · Average <b class=\"num\">") + st.avg + _T("</b> सेकंड/सवाल", "</b> seconds/question") : "") +
            "</span></div>";
        }
        var quarters = "";
        for (var k = 0; k < 4; k++) {
          var from = Math.floor(idx.length * k / 4);
          var to = Math.floor(idx.length * (k + 1) / 4);
          var qs = stat(idx.slice(from, to));
          var w = qs.acc === null ? 0 : qs.acc;
          quarters += _T("<div class=\"half-q\"><span class=\"half-lbl\">हिस्सा ", "<div class=\"half-q\"><span class=\"half-lbl\">Part ") + (k + 1) +
            '</span><span class="half-track"><span class="half-fill' +
            (qs.acc !== null && qs.acc < 50 ? " low" : "") +
            '" style="display:block;width:' + w + '%"></span></span>' +
            '<span class="half-val num">' +
            (qs.acc === null ? "—" : qs.ok + "/" + qs.att + " · " + qs.acc + "%") +
            "</span></div>";
        }
        var lines = [];
        if (first.acc !== null && second.acc !== null && first.att >= 5 && second.att >= 5) {
          if (first.acc - second.acc >= 15)
            lines.push(_T("⚠️ दूसरे आधे में सटीकता <b class=\"num\">", "⚠️ Accuracy fell by <b class=\"num\">") + (first.acc - second.acc) +
              _T("</b> अंक गिरी — यह थकान या समय की घबराहट का संकेत है। अगले test में बीच में एक छोटा ठहराव लें और आख़िरी हिस्से के लिए समय बचाकर रखें।", "</b> points in the second half — a sign of fatigue or time pressure. In the next test, take a short pause in the middle and keep time aside for the last part."));
          else if (second.acc - first.acc >= 15)
            lines.push(_T("🌅 दूसरा आधा पहले से <b class=\"num\">", "🌅 The second half was <b class=\"num\">") + (second.acc - first.acc) +
              _T("</b> अंक बेहतर रहा — शायद शुरुआत में घबराहट रही। test से पहले 2–3 आसान सवालों से अभ्यास करके बैठें।", "</b> points better than the first — perhaps nerves at the start. Warm up with 2–3 easy questions before the test."));
          else
            lines.push(_T("दोनों आधों की सटीकता लगभग एक-सी रही — लय पूरे test में बनी रही, यही अच्छी बात है।", "Accuracy stayed almost the same in both halves — your rhythm held through the test, which is a good sign."));
        }
        var skip2 = second.total - second.att, skip1 = first.total - first.att;
        if (skip2 >= 3 && skip2 >= skip1 * 2 + 2)
          lines.push(_T("दूसरे आधे में <b class=\"num\">", "<b class=\"num\">") + skip2 +
            _T("</b> सवाल छूटे — समय आख़िर में कम पड़ रहा है; कठिन सवाल पर अटकने के बजाय आगे बढ़कर बाद में लौटें।", "</b> questions were skipped in the second half — time is running short at the end; move past hard questions and return later."));
        if (first.avg !== null && second.avg !== null && first.timed >= 5 && second.timed >= 5 &&
            second.avg >= first.avg * 1.5 && second.avg - first.avg >= 15)
          lines.push(_T("दूसरे आधे में हर सवाल पर समय बहुत बढ़ गया (औसत <b class=\"num\">", "Time per question rose a lot in the second half (average <b class=\"num\">") +
            first.avg + "</b> → <b class=\"num\">" + second.avg +
            _T("</b> सेकंड) — थकान में सवाल धीरे पढ़े जाते हैं, छोटे ठहराव से मदद मिलेगी।", "</b> seconds) — tired eyes read slowly; short pauses will help."));
        return _T("<section class=\"tb-card\"><h2>पहला आधा बनाम दूसरा आधा — थकान का विश्लेषण</h2>", "<section class=\"tb-card\"><h2>First Half vs Second Half — Fatigue Analysis</h2>") +
          row(_T("पहला आधा", "First half"), first) + row(_T("दूसरा आधा", "Second half"), second) + quarters +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* samay kahan gaya (11 Dec 2026): sahi, galat aur chhoote sawalon
         par kul samay, hissa aur ausat — apne hi qTimes se. */
      var ER_TIMESPLIT = 1;
      function timeSplitHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.qTimes)) return "";
        var g = {
          ok: { n: 0, time: 0, lbl: _T("सही सवाल", "Correct Questions"), col: "#12a150" },
          bad: { n: 0, time: 0, lbl: _T("गलत सवाल", "Wrong Questions"), col: "#e23b3b" },
          skip: { n: 0, time: 0, lbl: "छूटे सवाल", col: "#f2b705" }
        };
        var timed = 0;
        t.questions.forEach(function (q, i) {
          if (q.del) return;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          var k = a === -1 ? "skip" : (erQOk(q, a) ? "ok" : "bad");
          var qt = (typeof r.qTimes[i] === "number" && r.qTimes[i] > 0) ? r.qTimes[i] : 0;
          g[k].n++; g[k].time += qt;
          if (qt > 0) timed++;
        });
        var total = g.ok.time + g.bad.time + g.skip.time;
        if (total <= 0 || timed < 5 || g.ok.n + g.bad.n < 5) return "";
        function avg(x) { return x.n ? Math.round(x.time / x.n) : null; }
        function row(x) {
          var pct = Math.round(x.time / total * 100);
          return '<div class="half-q"><span class="half-lbl" style="flex-basis:84px">' + x.lbl +
            '</span><span class="half-track"><span class="half-fill" style="display:block;width:' +
            pct + '%;background:' + x.col + '"></span></span>' +
            '<span class="half-val num">' + x.n + _T(" सवाल · ", " questions · ") + fmtClock(x.time) +
            " · " + pct + "%" + (avg(x) !== null ? _T(" · औसत ", " · average ") + avg(x) + _T(" सेकंड", " seconds") : "") +
            "</span></div>";
        }
        var lines = [];
        var aOk = avg(g.ok), aBad = avg(g.bad), aSkip = avg(g.skip);
        var badPct = Math.round(g.bad.time / total * 100);
        if (g.bad.n >= 3 && badPct >= 40)
          lines.push(_T("⚠️ कुल समय का <b class=\"num\">", "⚠️ <b class=\"num\">") + badPct + _T("%</b> गलत सवालों पर गया — ये सबसे महँगा समय है; कठिन सवाल पर अटकने के बजाय निशान लगाकर आगे बढ़ें और अंत में लौटें।", "%</b> of total time went on wrong questions — this is the costliest time; mark a hard question, move ahead and return at the end."));
        if (aOk !== null && aBad !== null && g.ok.n >= 3 && g.bad.n >= 3 && aBad >= aOk * 1.5 && aBad - aOk >= 20)
          lines.push(_T("गलत सवालों पर औसतन <b class=\"num\">", "Wrong questions took <b class=\"num\">") + aBad + _T("</b> सेकंड लगे, सही पर <b class=\"num\">", "</b> seconds on average, correct ones <b class=\"num\">") + aOk + _T("</b> सेकंड — जहाँ समय खिंच रहा है, वहीं अक्सर जवाब भी बिगड़ रहा है; अपने लिए एक समय-सीमा तय करें।", "</b> seconds — where time stretches, the answer often goes wrong too; set yourself a time limit."));
        if (g.skip.n >= 3 && aSkip !== null && aSkip >= 45)
          lines.push(_T("छूटे सवालों को पढ़ने में ही औसतन <b class=\"num\">", "Just reading skipped questions took <b class=\"num\">") + aSkip + _T("</b> सेकंड गए — सवाल देखते ही तय करें: आता है तो करें, नहीं तो तुरंत आगे बढ़ें।", "</b> seconds on average — decide at first sight: attempt it if you know it, else move on at once."));
        if (!lines.length)
          lines.push(_T("समय का बँटवारा संतुलित रहा — ज़्यादातर समय सही सवालों पर गया, यही अच्छी लय है।", "Time was well balanced — most of it went on correct questions, which is a good rhythm."));
        var per10 = total >= 60 ? Math.round(g.ok.n / (total / 600) * 10) / 10 : null;
        if (per10 !== null)
          lines.push(_T("गति: हर <b class=\"num\">10</b> मिनट में औसतन <b class=\"num\">", "Pace: <b class=\"num\">") + per10 + _T("</b> सही सवाल।", "</b> correct questions every 10 minutes on average."));
        return _T("<section class=\"tb-card\"><h2>समय कहाँ गया — सही, गलत और छूटे सवाल</h2>", "<section class=\"tb-card\"><h2>Where the Time Went — Correct, Wrong and Skipped</h2>") +
          row(g.ok) + row(g.bad) + row(g.skip) +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* ank ki pragati (11 Dec 2026): har block ke baad jama ank aur
         us block ka net fayda/nuksan — apne hi jawabon se. */
      var ER_PROGRESS = 1;
      function progressHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions)) return "";
        var idx = [];
        t.questions.forEach(function (q, i) { if (!q.del) idx.push(i); });
        if (idx.length < 20) return "";
        var marks = (typeof t.marksEach === "number" && t.marksEach > 0) ? t.marksEach : 1;
        var penalise = (r.mode === "exam" || r.mode === "hall");
        var bs = idx.length >= 50 ? 10 : 5;
        var blocks = [], cum = 0, att = 0;
        for (var s = 0; s < idx.length; s += bs) {
          var part = idx.slice(s, s + bs), net = 0, ok = 0, bad = 0;
          part.forEach(function (i) {
            var q = t.questions[i];
            var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
            if (a === -1) return;
            att++;
            if (erQOk(q, a)) { ok++; net += marks; }
            else { bad++; if (penalise) net -= (q.neg != null ? q.neg : (t.negEach || 0)); }
          });
          cum += net;
          blocks.push({ from: s + 1, to: s + part.length, net: net, cum: cum, ok: ok, bad: bad });
        }
        if (att < 10) return "";
        function fm(n) { return String(Math.round(n * 100) / 100); }
        var totalMax = idx.length * marks;
        var best = blocks[0], worst = blocks[0], negBlocks = 0;
        blocks.forEach(function (b) {
          if (b.net > best.net) best = b;
          if (b.net < worst.net) worst = b;
          if (b.net < 0) negBlocks++;
        });
        var rows = blocks.map(function (b) {
          var pct = totalMax > 0 ? Math.max(0, Math.min(100, Math.round(b.cum / totalMax * 100))) : 0;
          var col = b.net < 0 ? "#e23b3b" : (b.net === 0 ? "#f2b705" : "#12a150");
          return _T("<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:84px\">सवाल ", "<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:84px\">Questions ") +
            '<span class="num">' + b.from + "–" + b.to + '</span></span>' +
            '<span class="half-track"><span class="half-fill" style="display:block;width:' +
            pct + '%;background:' + col + '"></span></span>' +
            '<span class="half-val num">' + (b.net > 0 ? "+" : "") + fm(b.net) +
            _T(" अंक · जमा ", " marks · total ") + fm(b.cum) + "</span></div>";
        }).join("");
        var lines = [];
        lines.push(_T("सबसे अच्छा हिस्सा: सवाल <b class=\"num\">", "Best part: Questions <b class=\\\"num\\\">") + best.from + "–" + best.to +
          "</b> (<b class=\"num\">+" + fm(best.net) + _T("</b> अंक)।", "</b> marks)."));
        if (worst.net < 0)
          lines.push(_T("⚠️ सवाल <b class=\"num\">", "⚠️ Questions <b class=\"num\">") + worst.from + "–" + worst.to +
            _T("</b> में अंक घटे (<b class=\"num\">", "</b> marks fell (<b class=\\\"num\\\">") + fm(worst.net) +
            _T("</b>) — इस हिस्से के गलत सवाल सबसे पहले देखें; वहाँ अंदाज़ा लगाने से बचना ही अंक बचाएगा।", "</b>) — look at the wrong questions in this part first; avoiding guesses there will save marks."));
        else if (worst !== best)
          lines.push(_T("सबसे कमज़ोर हिस्सा: सवाल <b class=\"num\">", "Weakest part: Questions <b class=\\\"num\\\">") + worst.from + "–" + worst.to +
            _T("</b> (सिर्फ़ <b class=\"num\">+", "</b> (only <b class=\\\"num\\\">+") + fm(worst.net) + _T("</b> अंक) — सुधार की सबसे बड़ी गुंजाइश यहीं है।", "</b> marks) — the biggest scope for improvement is here."));
        if (negBlocks >= 2)
          lines.push(_T("कुल <b class=\"num\">", "Marks fell in <b class=\"num\">") + negBlocks + _T("</b> हिस्सों में अंक घटे — कठिन सवाल छोड़कर आगे बढ़ने की आदत इन घटतों को रोकेगी।", "</b> parts — the habit of skipping hard questions and moving on will stop these losses."));
        var last = blocks[blocks.length - 1];
        if (last.net >= best.net && last.net > 0 && blocks.length > 2)
          lines.push(_T("अंत सबसे मज़बूत रहा — यही लय पूरे पेपर में रखनी है।", "The end was the strongest — keep this rhythm through the whole paper."));
        return _T("<section class=\"tb-card\"><h2>अंक की Progress — हर ", "<section class=\"tb-card\"><h2>Marks Progress — total marks after every ") +
          '<span class="num">' + bs + _T("</span> सवाल पर जमा अंक</h2>", "</span> questions</h2>") + rows +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* gati banam sateekta (11 Dec 2026): jawab diye sawalon ko samay
         ke beech-wale ank (median) se tez/dheeme me baant kar dono ki
         sateekta — apne hi qTimes se. */
      var ER_SPEED = 1;
      function speedHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.qTimes)) return "";
        var rows = [];
        t.questions.forEach(function (q, i) {
          if (q.del) return;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          var qt = (typeof r.qTimes[i] === "number" && r.qTimes[i] > 0) ? r.qTimes[i] : 0;
          if (a === -1 || qt <= 0) return;
          rows.push({ qt: qt, ok: erQOk(q, a) });
        });
        if (rows.length < 10) return "";
        var times = rows.map(function (x) { return x.qt; }).sort(function (a, b) { return a - b; });
        var med = times[Math.floor(times.length / 2)];
        var fast = rows.filter(function (x) { return x.qt <= med; });
        var slow = rows.filter(function (x) { return x.qt > med; });
        if (fast.length < 3 || slow.length < 3) return "";
        function stat(list) {
          var ok = list.filter(function (x) { return x.ok; }).length;
          var sum = list.reduce(function (s, x) { return s + x.qt; }, 0);
          return { n: list.length, ok: ok, acc: Math.round(ok / list.length * 100),
                   avg: Math.round(sum / list.length) };
        }
        var f = stat(fast), s = stat(slow);
        var veryFastWrong = rows.filter(function (x) { return x.qt <= 10 && !x.ok; }).length;
        var verySlowOk = rows.filter(function (x) { return x.qt >= med * 2 && x.ok; }).length;
        function rowHtml(label, st) {
          var col = st.acc < 50 ? "#e23b3b" : (st.acc < 75 ? "#f2b705" : "#12a150");
          return '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' + label +
            '</span><span class="half-track"><span class="half-fill" style="display:block;width:' +
            st.acc + '%;background:' + col + '"></span></span>' +
            '<span class="half-val num">' + st.ok + "/" + st.n + _T(" सही · ", " correct · ") + st.acc +
            _T("% · औसत ", "% · average ") + st.avg + _T(" सेकंड</span></div>", " seconds</span></div>");
        }
        var lines = [];
        if (f.acc + 15 <= s.acc)
          lines.push(_T("⚠️ तेज़ जवाबों की सटीकता धीमे जवाबों से <b class=\"num\">", "⚠️ Accuracy of fast answers is <b class=\\\"num\\\">") + (s.acc - f.acc) +
            _T("</b> अंक कम है — जल्दी में अंदाज़ा लग रहा है; हर सवाल को थोड़ा और पढ़कर जवाब दें, अंक बढ़ेंगे।", "</b> points lower than slow answers — you are guessing in a hurry; read each question a little more before answering and marks will rise."));
        else if (s.acc + 15 <= f.acc)
          lines.push(_T("⚠️ धीमे जवाबों की सटीकता तेज़ जवाबों से <b class=\"num\">", "⚠️ Accuracy of slow answers is <b class=\\\"num\\\">") + (f.acc - s.acc) +
            _T("</b> अंक कम है — ज़्यादा देर सोचने से फ़ायदा नहीं हो रहा; अटके सवाल को छोड़कर आगे बढ़ें, अंत में लौटें।", "</b> points lower than fast answers — thinking longer is not helping; leave a stuck question, move on, and return at the end."));
        else if (f.acc >= 80 && s.acc >= 80)
          lines.push(_T("गति और सटीकता दोनों मज़बूत हैं — यही संतुलन असली परीक्षा में रखना है।", "Speed and accuracy are both strong — keep this balance in the real exam."));
        else if (f.acc < 50 && s.acc < 50)
          lines.push(_T("दोनों तरफ़ सटीकता कम है — पहले धीरे-धीरे सही करना सीखें, गति अपने आप आएगी।", "Accuracy is low on both sides — first learn to get it right slowly; speed will come on its own."));
        else
          lines.push(_T("गति और सटीकता का संतुलन ठीक है — किसी एक तरफ़ बड़ी कमज़ोरी नहीं दिख रही।", "The balance of speed and accuracy is fine — no big weakness on either side."));
        if (veryFastWrong >= 3)
          lines.push("<b class=\"num\">" + veryFastWrong + _T("</b> सवाल <b class=\"num\">10</b> सेकंड के अंदर गलत हुए — ये पढ़े बिना लगाए अंदाज़े लगते हैं; इतनी जल्दी जवाब देने से बचें।", "</b> questions went wrong within <b class=\\\"num\\\">10</b> seconds — these look like guesses without reading; avoid answering this fast."));
        if (verySlowOk >= 3)
          lines.push("<b class=\"num\">" + verySlowOk + _T("</b> सवाल बहुत देर लगाकर सही हुए — इनके छोटे तरीके (shortcut) सीखने से समय बचेगा।", "</b> questions became correct after a long time — learning shortcuts for these will save time."));
        return _T("<section class=\"tb-card\"><h2>गति बनाम सटीकता — तेज़ जवाब और धीमे जवाब</h2>", "<section class=\"tb-card\"><h2>Speed vs Accuracy — Fast Answers and Slow Answers</h2>") +
          rowHtml(_T("तेज़ जवाब (<span class=\"num\">", "Fast answers (up to <span class=\"num\">") + med + _T("</span> सेकंड तक)", "</span> seconds)"), f) +
          rowHtml(_T("धीमे जवाब (<span class=\"num\">", "Slow answers (over <span class=\"num\">") + med + _T("</span> सेकंड से ज़्यादा)", "</span> seconds)"), s) +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* chhode hue sawalon ka hisab (11 Dec 2026): dekhkar chhode vs
         dekhe hi nahi, un par gaya samay, section-wise chhute sawal —
         apne hi answers/qTimes se. */
      var ER_SKIPPED = 1;
      function skippedHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions)) return "";
        var total = 0, att = 0, seenSkip = 0, unseen = 0, skipTime = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          total++;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a !== -1) { att++; return; }
          var qt = (Array.isArray(r.qTimes) && typeof r.qTimes[i] === "number" && r.qTimes[i] > 0) ? r.qTimes[i] : 0;
          if (qt > 0) { seenSkip++; skipTime += qt; } else unseen++;
        });
        var skipped = seenSkip + unseen;
        if (total < 20 || att < 5 || skipped < 3) return "";
        var marks = (typeof t.marksEach === "number" && t.marksEach > 0) ? t.marksEach : 1;
        function fm(n) { return String(Math.round(n * 100) / 100); }
        var skipPct = Math.round(skipped / total * 100);
        var avgSkip = seenSkip > 0 ? Math.round(skipTime / seenSkip) : 0;
        var rows = "";
        var secs = (typeof getSections === "function") ? getSections(t) : [];
        var worstSec = null;
        if (secs && secs.length >= 2) {
          secs.forEach(function (sec) {
            var st = sectionStats(t, r, sec);
            if (!st || st.q <= 0) return;
            var pct = Math.round(st.skipped / st.q * 100);
            if (!worstSec || st.skipped > worstSec.skipped)
              worstSec = { name: sec.name, skipped: st.skipped, q: st.q, pct: pct };
            var col = pct >= 40 ? "#e23b3b" : (pct >= 20 ? "#f2b705" : "#12a150");
            rows += '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' +
              esc(sec.name) + '</span><span class="half-track"><span class="half-fill" style="display:block;width:' +
              pct + '%;background:' + col + '"></span></span>' +
              '<span class="half-val num">' + st.skipped + "/" + st.q + _T(" छोड़े · ", " skipped · ") + pct + "%</span></div>";
          });
        }
        var lines = [];
        lines.push("कुल <b class=\"num\">" + total + _T("</b> सवालों में से <b class=\"num\">", "</b> questions, <b class=\"num\">") + skipped +
          _T("</b> छोड़े (<b class=\"num\">", "</b> were skipped (<b class=\"num\">") + skipPct + _T("%</b>) — देखकर छोड़े <b class=\"num\">", "%</b>) — seen and skipped <b class=\"num\">") + seenSkip +
          _T("</b>, देखे ही नहीं <b class=\"num\">", "</b>, never seen <b class=\"num\">") + unseen + "</b>।");
        if (seenSkip > 0)
          lines.push(_T("देखकर छोड़े सवालों पर कुल <b class=\"num\">", "Seen-and-skipped questions took <b class=\"num\">") + skipTime +
            _T("</b> सेकंड गए (औसत <b class=\"num\">", "</b> seconds in total (average <b class=\"num\">") + avgSkip + _T("</b> सेकंड प्रति सवाल)।", "</b> seconds per question)."));
        if (unseen >= 3)
          lines.push("⚠️ <b class=\"num\">" + unseen + _T("</b> सवाल देखे ही नहीं गए — समय की योजना ऐसी रखें कि हर सवाल कम से कम एक बार दिखे; आसान सवाल अंत में छूट जाते हैं।", "</b> questions were never seen — plan time so every question is seen at least once; easy questions get left at the end."));
        if (avgSkip >= 60 && seenSkip >= 3)
          lines.push(_T("⚠️ छोड़े सवालों पर औसत <b class=\"num\">", "⚠️ You stayed stuck on skipped questions for <b class=\"num\">") + avgSkip + _T("</b> सेकंड अटके रहे — अटका सवाल जल्दी छोड़कर आगे बढ़ें, समय बचे तो अंत में लौटें।", "</b> seconds on average — leave a stuck question quickly and return at the end if time remains."));
        if (worstSec && worstSec.skipped >= 3 && worstSec.pct >= 30)
          lines.push(_T("सबसे ज़्यादा सवाल <b>", "Most questions were skipped in <b>") + esc(worstSec.name) + _T("</b> में छूटे (<b class=\"num\">", "</b> (<b class=\"num\">") +
            worstSec.skipped + "/" + worstSec.q + _T("</b>) — इस हिस्से की तैयारी और गति दोनों पर ध्यान दें।", "</b>) — work on both preparation and speed for this part."));
        if (skipPct >= 30)
          lines.push(_T("छोड़े सवाल <b class=\"num\">", "Skipped questions are <b class=\"num\">") + skipPct + _T("%</b> हैं — अगर इनमें से आधे भी सही होते तो लगभग <b class=\"num\">+", "%</b> — if even half of these were correct, about <b class=\"num\">+") +
            fm(Math.floor(skipped / 2) * marks) + _T("</b> अंक और मिलते; attempt बढ़ाना सबसे बड़ा फ़ायदा देगा।", "</b> more marks would come; attempting more will help the most."));
        else if (skipPct <= 10)
          lines.push(_T("छोड़े सवाल कम हैं — attempt की आदत अच्छी है, अब सटीकता पर ध्यान दें।", "Few questions were skipped — the attempting habit is good; now focus on accuracy."));
        return _T("<section class=\"tb-card\"><h2>छोड़े हुए सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Account of Skipped Questions</h2>") + rows +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* lagataar sahi-galat ki lay (11 Dec 2026): sawal-kram me sabse
         lambi sahi/galat ladi aur galat ladi ke baad wapsi — apne hi
         answers se. Chhoda sawal ladi tod deta hai. */
      var ER_STREAK = 1;
      function streakHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions)) return "";
        var total = 0, att = 0, correct = 0, wrong = 0;
        var bestC = { len: 0, from: 0, to: 0 }, bestW = { len: 0, from: 0, to: 0 };
        var curKind = 0, curLen = 0, curFrom = 0;
        var wrongRuns2 = 0, recoveries = 0, pendingWrongRun = 0;
        function closeRun(endIdx) {
          if (curKind === 1 && curLen > bestC.len)
            bestC = { len: curLen, from: curFrom, to: endIdx };
          if (curKind === -1) {
            if (curLen > bestW.len)
              bestW = { len: curLen, from: curFrom, to: endIdx };
            if (curLen >= 2) { wrongRuns2++; pendingWrongRun = curLen; }
          }
        }
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          total++;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) { closeRun(i - 1); curKind = 0; curLen = 0; pendingWrongRun = 0; return; }
          att++;
          var kind = (erQOk(q, a)) ? 1 : -1;
          if (kind === 1) correct++; else wrong++;
          if (kind === curKind) { curLen++; }
          else {
            closeRun(i - 1);
            if (kind === 1 && pendingWrongRun >= 2) recoveries++;
            pendingWrongRun = 0;
            curKind = kind; curLen = 1; curFrom = i;
          }
        });
        closeRun(t.questions.length - 1);
        if (total < 20 || att < 10) return "";
        if (bestC.len < 3 && bestW.len < 3) return "";
        function bar(lbl, len, from, to, col) {
          var pct = att > 0 ? Math.round(len / att * 100) : 0;
          return '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' + lbl +
            '</span><span class="half-track"><span class="half-fill" style="display:block;width:' +
            Math.max(pct, 4) + '%;background:' + col + '"></span></span>' +
            '<span class="half-val num">' + len + _T(" सवाल (सवाल ", " questions (Q.") + (from + 1) + "–" + (to + 1) + ")</span></div>";
        }
        var rows = "";
        if (bestC.len > 0) rows += bar(_T("सबसे लंबी सही लड़ी", "Longest correct streak"), bestC.len, bestC.from, bestC.to, "#12a150");
        if (bestW.len > 0) rows += bar(_T("सबसे लंबी गलत लड़ी", "Longest wrong streak"), bestW.len, bestW.from, bestW.to, "#e23b3b");
        var lines = [];
        lines.push(_T("जवाब दिए <b class=\"num\">", "Of <b class=\"num\">") + att + _T("</b> सवालों में सही <b class=\"num\">", "</b> answered questions, <b class=\"num\">") +
          correct + _T("</b>, गलत <b class=\"num\">", "</b> were correct and <b class=\"num\">") + wrong + _T("</b> — सवालों के क्रम में लड़ी गिनी गई है, छोड़ा सवाल लड़ी तोड़ देता है।", "</b> wrong — streaks follow question order; a skipped question breaks a streak."));
        if (bestW.len >= 4)
          lines.push("⚠️ सवाल <b class=\"num\">" + (bestW.from + 1) + "–" + (bestW.to + 1) +
            _T("</b> में लगातार <b class=\"num\">", "</b> had <b class=\"num\">") + bestW.len +
            _T("</b> गलत हुए — यहीं लय टूटी। दो गलत लगातार हों तो अगला आसान सवाल चुनकर लय वापस लाएँ, कठिन सवाल पर अटके न रहें।", "</b> wrong in a row — that is where rhythm broke. After two wrong in a row, pick an easy question to get rhythm back instead of staying stuck."));
        else if (bestW.len <= 2 && bestC.len >= 5)
          lines.push(_T("गलत लड़ी छोटी रही और सही लड़ी लंबी — लय पूरे पेपर में बनी रही, यही आदत बनाए रखें।", "The wrong streak stayed short and the correct streak long — rhythm held through the paper; keep this habit."));
        if (wrongRuns2 >= 1)
          lines.push("<b class=\"num\">" + wrongRuns2 + _T("</b> बार दो या ज़्यादा गलत लगातार हुए, उनमें से <b class=\"num\">", "</b> times two or more went wrong in a row; in <b class=\"num\">") +
            recoveries + _T("</b> बार अगले ही जवाब से सही की वापसी हुई", "</b> of those, the very next answer was correct again") +
            (recoveries >= wrongRuns2 ? _T(" — वापसी की आदत मज़बूत है।", " — your recovery habit is strong.") : _T(" — गलत के बाद तुरंत वापसी का अभ्यास करें।", " — practise recovering right after a mistake.")));
        if (bestC.len < 3 && att >= 15)
          lines.push(_T("सही की लंबी लड़ी बनी ही नहीं — शुरुआत में आसान सवाल पहले चुनें ताकि लय बने, फिर कठिन सवालों पर जाएँ।", "No long correct streak formed — pick easy questions first to build rhythm, then move to hard ones."));
        return _T("<section class=\"tb-card\"><h2>लगातार सही-गलत की लय</h2>", "<section class=\"tb-card\"><h2>Correct and Wrong Streaks</h2>") + rows +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* ank prati minute (11 Dec 2026): kul aur section-wise marks
         per minute, galat sawalon par gaya samay/negative ka asar —
         apne hi answers/qTimes se. */
      var ER_MPM = 1;
      function mpmHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.qTimes)) return "";
        var marks = (typeof t.marksEach === "number" && t.marksEach > 0) ? t.marksEach : 1;
        var penalise = (r.mode === "exam" || r.mode === "hall");
        var total = 0, att = 0, correct = 0, wrong = 0;
        var gross = 0, negLost = 0, timeAll = 0, timeWrong = 0, timedAtt = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          total++;
          var qt = (typeof r.qTimes[i] === "number" && r.qTimes[i] > 0) ? r.qTimes[i] : 0;
          timeAll += qt;
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) return;
          att++;
          if (qt > 0) timedAtt++;
          if (erQOk(q, a)) { correct++; gross += marks; }
          else {
            wrong++; timeWrong += qt;
            if (penalise) negLost += (q.neg != null ? q.neg : (t.negEach || 0));
          }
        });
        if (total < 20 || att < 10 || timedAtt < 10 || timeAll < 300) return "";
        var net = gross - negLost;
        var mins = timeAll / 60;
        var mpm = net / mins;
        function fm(n) { return String(Math.round(n * 100) / 100); }
        var maxMarks = total * marks;
        var fullPace = (typeof t.minutes === "number" && t.minutes > 0)
          ? maxMarks / t.minutes : 0;
        var rows = "";
        function bar(lbl, val, maxVal, col, valTxt) {
          var pct = maxVal > 0 ? Math.max(0, Math.min(100, Math.round(val / maxVal * 100))) : 0;
          return '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' + lbl +
            '</span><span class="half-track"><span class="half-fill" style="display:block;width:' +
            Math.max(pct, 3) + '%;background:' + col + '"></span></span>' +
            '<span class="half-val num">' + valTxt + "</span></div>";
        }
        rows += bar(_T("आपकी गति", "Your pace"), Math.max(mpm, 0), Math.max(fullPace, mpm, 0.01),
          mpm <= 0 ? "#e23b3b" : "#12a150",
          fm(mpm) + _T(" अंक/मिनट", " marks/minute"));
        if (fullPace > 0)
          rows += bar(_T("पूरे अंक की गति", "Full-marks pace"), fullPace, Math.max(fullPace, mpm, 0.01),
            "#94a3b8", fm(fullPace) + _T(" अंक/मिनट", " marks/minute"));
        var secs = (typeof getSections === "function") ? getSections(t) : [];
        var secRows = [], bestSec = null, worstSec = null;
        if (secs && secs.length >= 2) {
          secs.forEach(function (sec) {
            var sNet = 0, sTime = 0, sAtt = 0;
            for (var i = sec.from; i <= sec.to && i < t.questions.length; i++) {
              var q = t.questions[i];
              if (!q || q.del) continue;
              var qt = (typeof r.qTimes[i] === "number" && r.qTimes[i] > 0) ? r.qTimes[i] : 0;
              sTime += qt;
              var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
              if (a === -1) continue;
              sAtt++;
              if (erQOk(q, a)) sNet += marks;
              else if (penalise) sNet -= (q.neg != null ? q.neg : (t.negEach || 0));
            }
            if (sTime < 60 || sAtt < 3) return;
            var sMpm = sNet / (sTime / 60);
            var rec = { name: sec.name, mpm: sMpm, net: sNet, time: sTime };
            secRows.push(rec);
            if (!bestSec || sMpm > bestSec.mpm) bestSec = rec;
            if (!worstSec || sMpm < worstSec.mpm) worstSec = rec;
          });
        }
        if (secRows.length >= 2) {
          var maxSec = Math.max.apply(null, secRows.map(function (x) { return Math.max(x.mpm, 0); }).concat([0.01]));
          secRows.forEach(function (x) {
            rows += bar(esc(x.name), Math.max(x.mpm, 0), maxSec,
              x.mpm <= 0 ? "#e23b3b" : (worstSec && x.name === worstSec.name ? "#f2b705" : "#12a150"),
              fm(x.mpm) + _T(" अंक/मिनट · ", " marks/minute · ") + fm(x.net) + _T(" अंक", " marks"));
          });
        }
        var lines = [];
        lines.push(_T("कुल <b class=\"num\">", "In <b class=\"num\">") + fmtClock(timeAll) + _T("</b> में शुद्ध <b class=\"num\">", "</b> you scored a net <b class=\\\"num\\\">") +
          fm(net) + _T("</b> अंक — यानी हर मिनट <b class=\"num\">", "</b> marks — that is <b class=\\\"num\\\">") + fm(mpm) +
          _T("</b> अंक। असली लक्ष्य ज़्यादा attempt नहीं, हर मिनट ज़्यादा अंक है।", "</b> marks every minute. The real goal is not more attempts, but more marks per minute."));
        if (fullPace > 0 && mpm > 0)
          lines.push(_T("पूरे अंक के लिए <b class=\"num\">", "Full marks need <b class=\\\"num\\\">") + fm(fullPace) +
            _T("</b> अंक/मिनट चाहिए; आप उस गति के <b class=\"num\">", "</b> marks/minute; you are at <b class=\\\"num\\\">") +
            Math.round(mpm / fullPace * 100) + _T("%</b> पर हैं।", "%</b> of that pace."));
        if (wrong >= 3 && timeWrong > 0) {
          var wrongPct = Math.round(timeWrong / timeAll * 100);
          lines.push(_T("गलत सवालों पर <b class=\"num\">", "Wrong questions took <b class=\\\"num\\\">") + fmtClock(timeWrong) +
            "</b> (" + wrongPct + _T("% समय) गया", "% of the time)") +
            (negLost > 0 ? _T(" और नेगेटिव में <b class=\"num\">", " and <b class=\\\"num\\\">") + fm(negLost) + _T("</b> अंक कटे", "</b> marks were cut in negative marking") : "") +
            _T(" — वही सवाल छोड़ देते तो गति <b class=\"num\">", " — had you skipped those questions, the pace would have been <b class=\\\"num\\\">") +
            fm(gross / Math.max((timeAll - timeWrong) / 60, 0.01)) +
            _T("</b> अंक/मिनट होती। अंदाज़ा तभी लगाएँ जब दो विकल्प काट पाएँ।", "</b> marks/minute. Guess only when you can cut two options."));
        }
        if (bestSec && worstSec && bestSec.name !== worstSec.name &&
            bestSec.mpm > 0 && worstSec.mpm < bestSec.mpm * 0.5)
          lines.push("⚠️ <b>" + esc(worstSec.name) + _T("</b> में गति सबसे कम है (<b class=\"num\">", "</b> has the lowest pace (<b class=\\\"num\\\">") +
            fm(worstSec.mpm) + _T("</b> अंक/मिनट), जबकि <b>", "</b> marks/minute), while <b>") + esc(bestSec.name) +
            _T("</b> में <b class=\"num\">", "</b> has <b class=\\\"num\\\">") + fm(bestSec.mpm) +
            _T("</b> है — अगले टेस्ट में कम गति वाले हिस्से को समय कम और तैयारी ज़्यादा दें।", "</b> — in the next test, give the low-pace part less time and more preparation."));
        if (mpm <= 0)
          lines.push(_T("⚠️ शुद्ध अंक शून्य या उससे कम हैं — पहले सटीकता बढ़ाएँ, गति बाद में अपने आप आएगी।", "⚠️ Net marks are zero or less — raise accuracy first; speed will come on its own later."));
        return _T("<section class=\"tb-card\"><h2>अंक प्रति मिनट — समय का असली फ़ायदा</h2>", "<section class=\"tb-card\"><h2>Marks per Minute — The Real Value of Time</h2>") + rows +
          '<p class="yct-note">' + lines.join("<br>") +
          _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* dohraav yojana (11 Dec 2026): galat/chhode sawalon ko
         1-3-7-14-30 din par dohraane ki taareekh-wali yojana —
         apne hi answers/attemptedAt se. */
      var ER_REVISION = 1;
      function revisionHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var total = 0, wrong = 0, skipped = 0, correct = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          total++;
          var a = (typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) skipped++;
          else if (erQOk(q, a)) correct++;
          else wrong++;
        });
        var need = wrong + skipped;
        if (total < 10 || need < 3) return "";
        var base = (typeof r.attemptedAt === "number" && r.attemptedAt > 0)
          ? new Date(r.attemptedAt) : new Date();
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var months = (window.erUiLangPref === "en"
          ? ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"]
          : ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून",
            "जुलाई", "अगस्त", "सितंबर", "अक्तूबर", "नवंबर", "दिसंबर"]);
        function stageDate(days) {
          var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
          return d;
        }
        function fmtDate(d) {
          return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
        }
        var stages = [
          { days: 1, title: _T("पहला दोहराव", "First revision"), mins: Math.max(5, need * 2),
            what: wrong > 0
              ? _T("गलत <b class=\"num\">", "Read the solutions of the <b class=\"num\">") + wrong + _T("</b> सवालों के हल ध्यान से पढ़ें — कहाँ चूक हुई, वही नोट करें।", "</b> wrong questions carefully — note down where you went wrong.")
              : _T("छोड़े <b class=\"num\">", "Read the solutions of the <b class=\"num\">") + skipped + _T("</b> सवालों के हल पढ़ें।", "</b> skipped questions.") },
          { days: 3, title: _T("बिना हल देखे", "Without seeing the solution"), mins: Math.max(5, Math.round(need * 1.5)),
            what: _T("वही <b class=\"num\">", "Solve the same <b class=\"num\">") + need + _T("</b> सवाल बिना हल देखे फिर हल करें। जो फिर गलत हो, उसे अलग चिह्नित करें।", "</b> questions again without looking at the solutions. Mark separately any that you get wrong again.") },
          { days: 7, title: _T("मिला-जुला अभ्यास", "Mixed practice"), mins: Math.max(5, need),
            what: (skipped > 0
              ? _T("छोड़े <b class=\"num\">", "Solve the <b class=\"num\">") + skipped + _T("</b> सवालों को समय लगाकर हल करें, फिर बचे गलत सवाल दोहराएँ।", "</b> skipped questions with time, then revise the remaining wrong questions.")
              : _T("बचे गलत सवाल समय लगाकर हल करें।", "Solve the remaining wrong questions with time.")) },
          { days: 14, title: _T("पूरा टेस्ट फिर से", "Retake the full test"), mins: (typeof t.minutes === "number" && t.minutes > 0) ? t.minutes : Math.max(10, total),
            what: _T("यही पूरा टेस्ट Reattempt से फिर दें और इस बार के अंक से तुलना करें।", "Take this whole test again with Reattempt and compare with this time’s marks.") },
          { days: 30, title: _T("आख़िरी जाँच", "Final check"), mins: Math.max(5, Math.round(need / 2)),
            what: _T("सिर्फ़ वे सवाल देखें जो अब भी गलत होते हैं — बाकी याद पक्की समझें।", "Look only at the questions you still get wrong — consider the rest firmly learnt.") }
        ];
        var rows = "";
        stages.forEach(function (s) {
          var d = stageDate(s.days);
          var due = d.getTime() <= today.getTime();
          rows += '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' +
            s.title + " · " + s.days + _T(" दिन बाद</span>", (s.days === 1 ? " day later</span>" : " days later</span>")) +
            '<span style="flex:1">' + s.what + "</span>" +
            '<span class="half-val num">' + fmtDate(d) +
            (due ? _T(" · आज ही करें", " · do it today") : "") + " · ~" + s.mins + _T(" मिनट</span></div>", " minutes</span></div>");
        });
        return _T("<section class=\"tb-card\"><h2>दोहराव योजना — भूलने से पहले दोहराएँ</h2>", "<section class=\"tb-card\"><h2>Revision Plan — Revise Before You Forget</h2>") +
          _T("<p class=\"yct-note\">इस टेस्ट में <b class=\"num\">", "<p class=\"yct-note\">This test has <b class=\"num\">") + wrong +
          _T("</b> गलत और <b class=\"num\">", "</b> wrong and <b class=\"num\">") + skipped +
          _T("</b> छोड़े सवाल हैं। पढ़ा हुआ पहले दिन तेज़ी से भूलता है, ", "</b> skipped questions. What you study is forgotten fastest on the first day, ") +
          _T("इसलिए इन्हीं <b class=\"num\">", "so revise these <b class=\"num\">") + need +
          _T("</b> सवालों को नीचे की तारीख़ों पर दोहराएँ — हर बार अंतर बढ़ेगा, याद पक्की होगी।</p>", "</b> questions on the dates below — the gap grows each time and memory becomes firm.</p>") +
          rows +
          _T("<p class=\"yct-note\">तारीख़ इस attempt के दिन से गिनी गई है। ", "<p class=\"yct-note\">Dates are counted from the day of this attempt. ") +
          _T("गलत/छोड़े सवाल नीचे के बटन से फिर हल कर सकते हैं।</p></section>", "Wrong and skipped questions can be solved again with the buttons below.</p></section>");
      }
      /* kamzori ki gambhirta (11 Dec 2026): har section ko khoye
         ank aur sateekta se gambhir/madhyam/halki/mazboot me
         baant kar pehle-theek-karne ke kram me — apne hi
         sectionStats se. */
      var ER_WEAKSEV = 1;
      function weakSevHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        if (typeof getSections !== "function" || typeof sectionStats !== "function") return "";
        var secs = getSections(t);
        if (!secs || secs.length < 2) return "";
        var marks = (typeof t.marksEach === "number" && t.marksEach > 0) ? t.marksEach : 1;
        var neg = (typeof t.negEach === "number" && t.negEach > 0) ? t.negEach : 0;
        var penalise = (r.mode === "exam" || r.mode === "hall");
        var rows = [];
        secs.forEach(function (sec) {
          var st = sectionStats(t, r, sec);
          if (!st || st.q < 5 || st.attempted < 3) return;
          var lost = st.wrong * (marks + (penalise ? neg : 0)) + st.skipped * marks;
          var maxLost = st.q * marks;
          var lostPct = maxLost > 0 ? Math.round(lost / maxLost * 100) : 0;
          var grade, col, salah, gradeEn, salahEn;
          if (lost <= 0) { grade = "मज़बूत"; gradeEn = "Strong"; col = "#12a150"; salah = "इसे बनाए रखें — सिर्फ़ हल्का दोहराव काफ़ी है।"; salahEn = "Keep it up — only light revision is enough."; }
          else if (st.acc < 50 || lostPct >= 40) { grade = "गंभीर"; gradeEn = "Serious"; col = "#e23b3b"; salah = "पहले यही ठीक करें — अवधारणा साफ़ करके फिर अभ्यास करें।"; salahEn = "Fix this first — clear the concept, then practise."; }
          else if (st.acc < 75 || lostPct >= 20) { grade = "मध्यम"; gradeEn = "Medium"; col = "#f2b705"; salah = "अभ्यास से सुधरेगा — गलत सवाल दोबारा हल करें।"; salahEn = "Practice will improve it — solve the wrong questions again."; }
          else { grade = "हल्की"; gradeEn = "Light"; col = "#3b82f6"; salah = "करीब है — दोहराव से अंक पक्के होंगे।"; salahEn = "Close — revision will make the marks certain."; }
          rows.push({ name: sec.name, st: st, lost: Math.round(lost * 100) / 100,
            lostPct: lostPct, grade: grade, gradeEn: gradeEn, col: col, salah: salah, salahEn: salahEn });
        });
        if (rows.length < 2) return "";
        var needRows = rows.filter(function (x) { return x.grade === "गंभीर" || x.grade === "मध्यम"; });
        if (!needRows.length) return "";
        rows.sort(function (a, b) { return b.lost - a.lost; });
        var totalLost = rows.reduce(function (s, x) { return s + x.lost; }, 0);
        totalLost = Math.round(totalLost * 100) / 100;
        var body = "";
        rows.forEach(function (x, i) {
          body += '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' +
            (i + 1) + ". " + esc(x.name) + "</span>" +
            '<span style="flex:1"><b style="color:' + x.col + '">' +
            _T(x.grade + " कमज़ोरी", x.gradeEn + " weakness") + "</b> · " +
            _T(x.salah, x.salahEn) + "</span>" +
            _T("<span class=\"half-val num\">सटीकता ", "<span class=\"half-val num\">Accuracy ") + x.st.acc + _T("% · खोए ", "% · lost ") +
            x.lost + _T(" अंक</span></div>", " marks</span></div>");
        });
        return _T("<section class=\"tb-card\"><h2>कमज़ोरी की गंभीरता — पहले क्या ठीक करें</h2>", "<section class=\"tb-card\"><h2>Weakness Severity — What to Fix First</h2>") +
          _T("<p class=\"yct-note\">हर Section को खोए अंकों के क्रम में रखा है — ", "<p class=\"yct-note\">Every section is placed in order of marks lost — ") +
          _T("कुल <b class=\"num\">", "a total of <b class=\"num\">") + totalLost + _T("</b> अंक इन्हीं Section में गए। ", "</b> marks went in these sections. ") +
          _T("ऊपर वाला पहले ठीक करें, नीचे वाले बाद में।</p>", "Fix the top one first, the lower ones later.</p>") + body +
          _T("<p class=\"yct-note\">गंभीर = सटीकता 50% से कम या 40%+ अंक खोए · ", "<p class=\"yct-note\">Serious = accuracy below 50% or 40%+ marks lost · ") +
          _T("मध्यम = सटीकता 75% से कम या 20%+ अंक खोए।</p></section>", "Medium = accuracy below 75% or 20%+ marks lost.</p></section>");
      }
      /* haath ke paas wale ank (11 Dec 2026): jaldbaazi me galat,
         andaaze se galat aur samay dekar chhoote sawalon se kul
         kitne ank wapas mil sakte the — apne hi attempt se. */
      var ER_BOOST = 1;
      function boostHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var idx = [];
        t.questions.forEach(function (q, i) { if (!q.del) idx.push(i); });
        if (idx.length < 10) return "";
        var marks = (typeof t.marksEach === "number" && t.marksEach > 0) ? t.marksEach : 1;
        var neg = (typeof t.negEach === "number" && t.negEach > 0) ? t.negEach : 0;
        var penalise = (r.mode === "exam" || r.mode === "hall");
        var hasty = [], guess = [], longSkip = [], slowRight = [];
        idx.forEach(function (i) {
          var q = t.questions[i];
          var a = (typeof r.answers[i] === "number") ? r.answers[i] : -1;
          var qt = (Array.isArray(r.qTimes) && typeof r.qTimes[i] === "number") ? r.qTimes[i] : 0;
          var conf = (Array.isArray(r.conf) && typeof r.conf[i] === "number") ? r.conf[i] : 0;
          if (a !== -1 && a !== q.a && qt > 0 && qt <= 20) hasty.push(i + 1);
          else if (a !== -1 && a !== q.a && conf === 3 && penalise && neg > 0) guess.push(i + 1);
          else if (a === -1 && qt >= 60) longSkip.push(i + 1);
          else if (erQOk(q, a) && qt >= 180) slowRight.push(i + 1);
        });
        var flagged = hasty.length + guess.length + longSkip.length;
        if (flagged < 2) return "";
        function r2(x) { return Math.round(x * 100) / 100; }
        var hastyGain = r2(hasty.length * (marks + (penalise ? neg : 0)));
        var guessGain = r2(guess.length * neg);
        var skipGain = r2(longSkip.length * marks);
        var totalGain = r2(hastyGain + guessGain + skipGain);
        if (totalGain <= 0) return "";
        function qList(list) {
          var shown = list.slice(0, 12).join(", ");
          return _T("सवाल <span class=\"num\">", "Questions <span class=\"num\">") + shown + "</span>" +
            (list.length > 12 ? " …" : "");
        }
        function row(lbl, list, gain, salah) {
          if (!list.length) return "";
          return '<div class="half-q"><span class="half-lbl" style="flex-basis:150px">' +
            lbl + '</span><span style="flex:1"><b class="num">' + list.length +
            _T("</b> सवाल · ", "</b> questions · ") + qList(list) + " — " + salah + "</span>" +
            '<span class="half-val num">+' + gain + " अंक</span></div>";
        }
        var body =
          row(_T("जल्दबाज़ी में गलत", "Wrong in a hurry"), hasty, hastyGain,
            _T("20 सेकंड से कम में जवाब दिया; सवाल पूरा पढ़कर विकल्प जाँचने की आदत डालें।", "Answered in under 20 seconds; build the habit of reading the full question and checking options.")) +
          row(_T("अंदाज़े से गलत", "Wrong by guessing"), guess, guessGain,
            _T("इन्हें छोड़ देते तो नेगेटिव मार्किंग का इतना नुकसान बचता; दो विकल्प न कटें तो छोड़ना बेहतर है।", "Leaving these would have saved this much negative marking; if two options cannot be cut, leaving is better.")) +
          row(_T("समय देकर छूटे", "Skipped after time"), longSkip, skipGain,
            _T("इन पर 1 मिनट से ज़्यादा समय गया फिर भी जवाब नहीं हुआ; ऐसे सवाल चिह्नित करके आगे बढ़ें, समय बचे तो लौटें।", "Over 1 minute went on these with no answer; mark such questions, move ahead, and return if time remains."));
        var scoreLine = "";
        if (typeof r.score === "number" && typeof r.max === "number" && r.max > 0) {
          var could = Math.min(r.max, r2(r.score + totalGain));
          scoreLine = _T(" आपका स्कोर <b class=\"num\">", " Your score was <b class=\"num\">") + r.score + " / " + r.max +
            _T("</b> था — सिर्फ़ ये आदतें सुधरतीं तो लगभग <b class=\"num\">", "</b> — with just these habits fixed it could have reached about <b class=\"num\">") +
            could + _T("</b> तक जा सकता था।", "</b>.");
        }
        var slowLine = slowRight.length
          ? _T("<br>सही पर बहुत समय लेने वाले <b class=\"num\">", "<br><b class=\"num\">") + slowRight.length +
            _T("</b> सवाल (", "</b> correct questions took very long (") + qList(slowRight) + _T(") — इनका छोटा तरीका सीखने से बाकी सवालों को समय मिलेगा।", ") — learning a shorter method for these will give time to the rest.")
          : "";
        return _T("<section class=\"tb-card\"><h2>हाथ के पास वाले अंक — कहाँ से वापस मिल सकते थे</h2>", "<section class=\"tb-card\"><h2>Marks Within Reach — Where They Could Have Been Won Back</h2>") +
          _T("<p class=\"yct-note\">इस attempt में <b class=\"num\">", "<p class=\"yct-note\">In this attempt, <b class=\"num\">") + flagged +
          _T("</b> सवाल ऐसे थे जिनसे कुल <b class=\"num\">", "</b> questions were such that <b class=\"num\">") + totalGain +
          _T("</b> अंक वापस मिल सकते थे।", "</b> marks in total could have been recovered.") + scoreLine + "</p>" + body +
          _T("<p class=\"yct-note\">गिनती सिर्फ़ आपके समय, भरोसे और जवाबों से है — ", "<p class=\"yct-note\">This count is based only on your time, confidence and answers — ") +
          _T("जल्दबाज़ी = 20 सेकंड से कम में गलत · अंदाज़ा = भरोसा सबसे कम बताया था · ", "hurry = wrong in under 20 seconds · guess = lowest confidence marked · ") +
          _T("समय देकर छूटे = 1 मिनट से ज़्यादा देकर भी जवाब नहीं।", "skipped after time = over 1 minute spent, still no answer.") + slowLine +
          "</p></section>";
      }
      /* agla kadam (11 Dec 2026): analysis ke upar prathmikta wali
         3-kadam soochi — pehle kya sudhaarein, har kadam par button.
         Sirf apne attempt ke jawab/samaya/bookmark se. */
      var ER_NEXTSTEP = 1;
      function nextStepHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var wrong = 0, skipped = 0, hasty = 0, total = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          total++;
          var a = (typeof r.answers[i] === "number") ? r.answers[i] : -1;
          var qt = (Array.isArray(r.qTimes) && typeof r.qTimes[i] === "number") ? r.qTimes[i] : 0;
          if (a === -1) skipped++;
          else if (a !== q.a) { wrong++; if (qt > 0 && qt <= 20) hasty++; }
        });
        if (total < 5) return "";
        var pid = (t.__srcId || t.id) || "";
        var bm = 0;
        try { bm = pid ? ((bmLoad()[pid] || []).length) : 0; } catch (e) { bm = 0; }
        var steps = [];
        if (wrong > 0) steps.push({
          txt: "<b class=\"num\">" + wrong + _T("</b> गलत सवालों के हल पढ़ें, फिर वही सवाल दोबारा करें — गलती दोहराने से ही छूटती है।", "</b> wrong questions: read their solutions, then do the same questions again — that is how a mistake is fixed."),
          btn: "Mistake Practice", act: "wrong" });
        if (skipped > 0) steps.push({
          txt: "<b class=\"num\">" + skipped + _T("</b> छूटे सवाल बिना समय-दबाव के करें — पता चलेगा कि जानकारी नहीं थी या समय कम पड़ा।", "</b> skipped questions without time pressure — you will find out whether you lacked the knowledge or ran short of time."),
          btn: _T("छूटे सवाल फिर से", "Skipped Questions Again"), act: "skipped" });
        if (bm > 0) steps.push({
          txt: _T("बुकमार्क किए <b class=\"num\">", "Revise the <b class=\"num\">") + bm + _T("</b> सवाल दोहराएँ — ये आपने खुद चुने थे, इन्हें पक्का करना सबसे आसान अंक है।", "</b> bookmarked questions — you chose these yourself; making them certain is the easiest marks."),
          btn: _T("बुकमार्क वाले सवाल", "Bookmarked Questions"), act: "bm" });
        if (hasty >= 2) steps.push({
          txt: "<b class=\"num\">" + hasty + _T("</b> सवाल 20 सेकंड से कम में गलत हुए — अगली बार सवाल पूरा पढ़कर ही विकल्प चुनें।", "</b> questions went wrong in under 20 seconds — next time, read the question fully before choosing an option."),
          btn: "", act: "" });
        steps = steps.slice(0, 3);
        if (!steps.length) {
          return _T("<section class=\"tb-card\"><h2>अगला कदम</h2>", "<section class=\"tb-card\"><h2>Next Step</h2>") +
            _T("<p class=\"yct-note\">इस टेस्ट में कोई गलत या छूटा सवाल नहीं — बहुत बढ़िया। ", "<p class=\"yct-note\">No wrong or skipped questions in this test — excellent. ") +
            _T("अब इसी परीक्षा का अगला टेस्ट दें या यही टेस्ट एग्ज़ाम मोड में दोहराकर समय भी जाँचें।</p>", "Now take the next test of this exam, or repeat this one in Exam Mode to check your time too.</p>") +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">' +
            _T("<button class=\"outline-cyan-btn er-next-btn\" data-act=\"home\" type=\"button\">टेस्ट सूची</button>", "<button class=\"outline-cyan-btn er-next-btn\" data-act=\"home\" type=\"button\">Test List</button>") +
            "</div></section>";
        }
        var rows = steps.map(function (s, i) {
          return _T("<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">कदम ", "<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">Step ") +
            '<span class="num">' + (i + 1) + "</span></span>" +
            '<span style="flex:1">' + s.txt + "</span>" +
            (s.btn ? '<button class="outline-cyan-btn er-next-btn" data-act="' + s.act +
              '" type="button">' + s.btn + "</button>" : "") + "</div>";
        }).join("");
        return _T("<section class=\"tb-card\"><h2>अगला कदम — पहले ये करें</h2>", "<section class=\"tb-card\"><h2>Next Step — Do These First</h2>") + rows +
          _T("<p class=\"yct-note\">क्रम आपके ही इस attempt से बना है — सबसे ज़्यादा अंक जहाँ से ", "<p class=\"yct-note\">The order is based on your own attempt — ") +
          _T("वापस मिल सकते हैं, वह कदम पहले है।</p></section>", "the step that can win back the most marks comes first.</p></section>");
      }
      function bindNextStep(r, t) {
        var btns = document.querySelectorAll(".er-next-btn");
        Array.prototype.forEach.call(btns, function (b) {
          b.addEventListener("click", function () {
            var act = b.getAttribute("data-act");
            if (act === "wrong") startWrongRetry(r, t);
            else if (act === "skipped") startSkippedRetry(r, t);
            else if (act === "bm") startBookmarkDrill(t.__srcId || t.id);
            else if (act === "home") renderHome();
          });
        });
      }
      /* section-kram ranneeti (11 Dec 2026): apne hi attempt ke
         section score/samaya se ank-prati-minute; pehle tez-ank
         wala section, aakhir me dheema. Sirf apne aankde. */
      var ER_SECORDER = 1;
      function secOrderHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var secs = getSections(t);
        if (!secs || secs.length < 2) return "";
        var rows = [];
        secs.forEach(function (sec) {
          var st = sectionStats(t, r, sec);
          if (st.attempted < 3) return;
          var mpm = st.time > 0 ? Math.round(st.score / (st.time / 60) * 10) / 10 : null;
          rows.push({ name: sec.name, st: st, mpm: mpm });
        });
        if (rows.length < 2) return "";
        var haveTime = rows.every(function (x) { return x.mpm !== null; });
        rows.sort(function (a, b) {
          if (haveTime && a.mpm !== b.mpm) return b.mpm - a.mpm;
          return b.st.acc - a.st.acc;
        });
        var first = rows[0], last = rows[rows.length - 1];
        if (haveTime && first.mpm === last.mpm && first.st.acc === last.st.acc) return "";
        if (!haveTime && first.st.acc === last.st.acc) return "";
        var list = rows.map(function (x, i) {
          var rate = haveTime ? ('<span class="num">' + x.mpm + _T("</span> अंक/मिनट · ", "</span> marks/minute · ")) : "";
          return _T("<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">क्रम ", "<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">Order ") +
            '<span class="num">' + (i + 1) + "</span></span>" +
            '<span style="flex:1"><b>' + esc(x.name) + "</b> — " + rate +
            _T("सटीकता <span class=\"num\">", "Accuracy <span class=\"num\">") + x.st.acc + _T("%</span> · समय <span class=\"num\">", "%</span> · Time <span class=\"num\">") +
            fmtClock(x.st.time) + "</span></span></div>";
        }).join("");
        return _T("<section class=\"tb-card\"><h2>अगले टेस्ट में सेक्शन का क्रम</h2>", "<section class=\"tb-card\"><h2>Section Order for the Next Test</h2>") + list +
          _T("<p class=\"yct-note\">पहले <b>", "<p class=\"yct-note\">Do <b>") + esc(first.name) + _T("</b> करें — वहाँ कम समय में ", "</b> first — there, more marks came in less time. ") +
          _T("ज़्यादा अंक मिले। <b>", "Keep <b>") + esc(last.name) + _T("</b> आख़िर में रखें और उसमें समय की ", "</b> at the end and fix its time ") +
          _T("सीमा पहले से तय करें। क्रम आपके ही इस attempt से बना है।</p></section>", "limit in advance. This order is made from your own attempt.</p></section>");
      }
      /* vikalp-pattern (11 Dec 2026): apne hi attempt se A/B/C/D
         chunne ki aadat + har vikalp par sateekta. Sirf apne aankde. */
      var ER_OPTPATTERN = 1;
      function optPatternHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var letters = ["A", "B", "C", "D", "E"];
        var picked = [0, 0, 0, 0, 0], right = [0, 0, 0, 0, 0], keyCount = [0, 0, 0, 0, 0];
        var attempted = 0, correct = 0, maxOpt = 0;
        t.questions.forEach(function (q, i) {
          if (!q || !Array.isArray(q.o)) return;
          maxOpt = Math.max(maxOpt, Math.min(q.o.length, 5));
          var a = r.answers[i];
          if (typeof a !== "number" || a < 0 || a >= q.o.length) return;
          attempted++;
          picked[a]++;
          if (typeof q.a === "number" && q.a >= 0 && q.a < 5) keyCount[q.a]++;
          if (erQOk(q, a)) { right[a]++; correct++; }
        });
        if (attempted < 10 || maxOpt < 3) return "";
        var overall = Math.round(correct / attempted * 100);
        var rows = "", most = 0, missed = -1;
        for (var k = 0; k < maxOpt; k++) {
          if (picked[k] > picked[most]) most = k;
          if (keyCount[k] >= 4 && picked[k] * 2 < keyCount[k] &&
              (missed < 0 || keyCount[k] - picked[k] > keyCount[missed] - picked[missed])) missed = k;
          var acc = picked[k] ? Math.round(right[k] / picked[k] * 100) : 0;
          rows += _T("<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">विकल्प ", "<div class=\"half-q\"><span class=\"half-lbl\" style=\"flex-basis:64px\">Option ") +
            '<span class="num">' + letters[k] + "</span></span>" +
            _T("<span style=\"flex:1\">चुना <span class=\"num\">", "<span style=\"flex:1\">Picked <span class=\"num\">") + picked[k] + _T("</span> बार · सही ", "</span> times · Correct ") +
            '<span class="num">' + right[k] + _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + acc +
            _T("%</span> · सही जवाब इसमें <span class=\"num\">", "%</span> · The correct answer was here <span class=\"num\">") + keyCount[k] + _T("</span> बार था</span></div>", "</span> times</span></div>");
        }
        var mostAcc = picked[most] ? Math.round(right[most] / picked[most] * 100) : 0;
        var note;
        if (picked[most] >= 5 && mostAcc <= overall - 15) {
          note = _T("विकल्प <b>", "Option <b>") + letters[most] + _T("</b> सबसे ज़्यादा चुना, पर वहाँ सटीकता सिर्फ़ ", "</b> was picked the most, but accuracy there was only ") +
            '<span class="num">' + mostAcc + '%</span> रही (कुल <span class="num">' + overall +
            _T("%</span>)। अंदाज़ा लगाते समय एक ही विकल्प बार-बार न चुनें — पहले ग़लत विकल्प हटाएँ।", "%</span>). While guessing, do not pick the same option again and again — first remove the wrong options.");
        } else if (missed >= 0) {
          note = _T("सही जवाब विकल्प <b>", "The correct answer was in option <b>") + letters[missed] + _T("</b> में <span class=\"num\">", "</b> <span class=\"num\">") +
            keyCount[missed] + _T("</span> बार था, पर आपने उसे सिर्फ़ <span class=\"num\">", "</span> times, but you picked it only <span class=\"num\">") +
            picked[missed] + _T("</span> बार चुना। उस विकल्प को बिना पढ़े ख़ारिज न करें।", "</span> times. Do not reject that option without reading it.");
        } else {
          note = _T("विकल्प चुनने का ढंग संतुलित है — किसी एक विकल्प की तरफ़ झुकाव नहीं दिखा।", "Your option-picking pattern is balanced — no tilt towards any one option.");
        }
        return _T("<section class=\"tb-card\"><h2>विकल्प चुनने का ढंग — A, B, C, D का हिसाब</h2>", "<section class=\"tb-card\"><h2>Option-Picking Pattern — The A, B, C, D Account</h2>") +
          rows + '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* lambe-vikalp-jhukav (11 Dec 2026): apne hi attempt se
         sabse lamba vikalp chunne ki aadat + wahan sateekta. */
      var ER_LONGOPT = 1;
      function longOptHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function plainLen(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, "").trim().length;
        }
        var elig = 0, picked = 0, pickedRight = 0, keyLong = 0, attempted = 0, correct = 0;
        t.questions.forEach(function (q, i) {
          if (!q || !Array.isArray(q.o) || q.o.length < 3) return;
          var a = r.answers[i];
          if (typeof a !== "number" || a < 0 || a >= q.o.length) return;
          attempted++;
          if (erQOk(q, a)) correct++;
          var lens = q.o.map(plainLen);
          var sorted = lens.slice().sort(function (x, y) { return y - x; });
          if (sorted[0] < 12 || sorted[0] < sorted[1] * 1.3) return;
          var longest = lens.indexOf(sorted[0]);
          elig++;
          if (q.a === longest) keyLong++;
          if (a === longest) { picked++; if (erQOk(q, a)) pickedRight++; }
        });
        if (elig < 8 || attempted < 10) return "";
        var overall = Math.round(correct / attempted * 100);
        var pickPct = Math.round(picked / elig * 100);
        var pickAcc = picked ? Math.round(pickedRight / picked * 100) : 0;
        var keyPct = Math.round(keyLong / elig * 100);
        var note;
        if (picked >= 5 && pickAcc <= overall - 15) {
          note = _T("सबसे लंबा विकल्प चुनने पर सटीकता सिर्फ़ ", "On picking the longest option, accuracy was only ") +
            '<span class="num">' + pickAcc + '%</span> रही (कुल <span class="num">' + overall +
            _T("%</span>)। लंबाई देखकर न चुनें — हर विकल्प का अर्थ पढ़कर तय करें।", "%</span>). Do not pick by length — read the meaning of every option and then decide.");
        } else if (pickPct >= 60 && keyPct <= 40) {
          note = _T("आपने ज़्यादातर सबसे लंबा विकल्प ही चुना, जबकि सही जवाब उतनी बार सबसे लंबा नहीं था। अंदाज़े में लंबाई को संकेत न मानें।", "You mostly picked the longest option, while the correct answer was not the longest that often. Do not treat length as a hint while guessing.");
        } else {
          note = _T("सबसे लंबे विकल्प की तरफ़ कोई साफ़ झुकाव नहीं दिखा — चुनाव संतुलित है।", "No clear tilt towards the longest option — your picking is balanced.");
        }
        return _T("<section class=\"tb-card\"><h2>सबसे लंबे विकल्प का झुकाव</h2>", "<section class=\"tb-card\"><h2>Tilt Towards the Longest Option</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल जिनमें एक विकल्प बाक़ी से साफ़ लंबा था: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions where one option was clearly longer than the rest: <span class=\"num\">") +
          elig + _T("</span> · आपने सबसे लंबा विकल्प चुना <span class=\"num\">", "</span> · You picked the longest option <span class=\"num\">") + picked +
          _T("</span> बार (<span class=\"num\">", "</span> times (<span class=\"num\">") + pickPct + '%</span>)</span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pickedRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pickAcc +
          _T("%</span> · सही जवाब सबसे लंबा था <span class=\"num\">", "%</span> · The correct answer was the longest <span class=\"num\">") + keyLong +
          _T("</span> बार (<span class=\"num\">", "</span> times (<span class=\"num\">") + keyPct + '%</span>)</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* ulte-sawal (11 Dec 2026): "sahi nahi hai / NOT" wale sawalon
         par sateekta banam baaki sawal — apne hi attempt se. */
      var ER_NEGSTEM = 1;
      function negStemHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var NEG = /(सही नहीं|गलत कथन|गलत है|असत्य|नहीं है|नहीं हैं|उचित नहीं|मेल नहीं|संबंधित नहीं|शामिल नहीं|\bNOT\b|\bincorrect\b|\bexcept\b|false statement)/i;
        var negTotal = 0, negAtt = 0, negRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var stem = String(q.q || "") + " " + String(q.qe || q.q_en || "");
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (NEG.test(stem)) {
            negTotal++;
            if (att) { negAtt++; if (erQOk(q, a)) negRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (negTotal < 5 || attempted < 10 || !negAtt) return "";
        var negAcc = Math.round(negRight / negAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var negSkip = negTotal - negAtt;
        var note;
        if (restAtt && negAcc <= restAcc - 15) {
          note = _T("उल्टे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — जवाब चुनने से पहले ‘नहीं’ / NOT वाले शब्द को मन में दोहरा लें, फिर विकल्प पढ़ें।", "Accuracy on reversed ('NOT') questions is clearly lower than on the rest — before choosing an answer, repeat the 'not' / NOT word in your mind, then read the options.");
        } else if (negSkip >= 3 && negSkip * 2 >= negTotal) {
          note = _T("उल्टे सवाल आधे से ज़्यादा छूट गए — ऐसे सवालों में पहले सही लगने वाले विकल्प हटाएँ, बचा हुआ ही अक्सर जवाब होता है।", "More than half the 'NOT' questions were skipped — in such questions, first remove the options that look correct; the one left is often the answer.");
        } else {
          note = _T("उल्टे सवालों पर पकड़ संतुलित है — उल्टा पढ़ने की गलती साफ़ नहीं दिखी।", "Your grip on reversed questions is balanced — no clear mistake of reading them in reverse was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>उल्टे सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Reversed ('NOT') Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">‘सही नहीं है’ / NOT जैसे उल्टे ढंग से पूछे गए सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions asked in reverse, like 'is not correct' / NOT: <span class=\"num\">") +
          negTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + negAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + negSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + negRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + negAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* kathan-sawal (11 Dec 2026): kathan/abhikathan/nishkarsh/
         sumelit wale sawalon par sateekta banam baaki — apne attempt se. */
      var ER_STMT = 1;
      function stmtHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        var STMT = /(कथन|अभिकथन|निष्कर्ष|सुमेलित|मिलान कीजिए|\bstatements?\b|\bassertions?\b|\bconclusions?\b|match the following)/i;
        var sTotal = 0, sAtt = 0, sRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var stem = String(q.q || "") + " " + String(q.qe || q.q_en || "");
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (STMT.test(stem)) {
            sTotal++;
            if (att) { sAtt++; if (erQOk(q, a)) sRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (sTotal < 5 || attempted < 10 || !sAtt) return "";
        var sAcc = Math.round(sRight / sAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var sSkip = sTotal - sAtt;
        var note;
        if (restAtt && sAcc <= restAcc - 15) {
          note = _T("कथन वाले सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — हर कथन को अलग-अलग सही या गलत ठहराकर फिर विकल्प चुनें, एक साथ न पढ़ें।", "Accuracy on statement-based questions is clearly lower than on other questions — judge each statement separately as true or false, then choose the option; don't read them all together.");
        } else if (sSkip >= 3 && sSkip * 2 >= sTotal) {
          note = _T("कथन वाले सवाल आधे से ज़्यादा छूट गए — पहले वह कथन पकड़ें जो पक्का पता हो, उससे आधे विकल्प अपने आप हट जाते हैं।", "More than half the statement-based questions were missed — first identify the statement you are sure about; that alone eliminates half the options.");
        } else {
          note = _T("कथन वाले सवालों पर पकड़ संतुलित है — लंबे सवाल पढ़ने की गलती साफ़ नहीं दिखी।", "Your grip on statement-based questions is balanced — no clear mistake in reading long questions.");
        }
        return _T("<section class=\"tb-card\"><h2>कथन वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Statement Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">कथन / अभिकथन / निष्कर्ष / सुमेलित जैसे कई हिस्सों वाले सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions with several parts, such as Statement / Assertion / Conclusion / Match the following: <span class=\"num\">") +
          sTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + sAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + sSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + sRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + sAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* ganana-sawal (11 Dec 2026): sankhya-vikalp wale sawalon par
         sateekta banam baaki — apne attempt se. */
      var ER_CALCQ = 1;
      function calcQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function numOpt(o) {
          var s = String(o == null ? "" : o).replace(/<[^>]*>/g, " ").trim();
          if (!/[0-9०-९]/.test(s)) return false;
          s = s.replace(/[0-9०-९.,:%₹$\s\/+\-×xX()]/g, "");
          s = s.replace(/(km\/h|km|cm|mm|kg|gm|mg|ml|litres?|metres?|meters?|seconds?|minutes?|hours?|days?|years?|rupees?|rs\.?|किमी|सेमी|मिमी|किग्रा|ग्राम|लीटर|मीटर|सेकंड|मिनट|घंटे|घंटा|दिन|वर्ष|साल|रुपये|रुपया)/gi, "");
          return s.length <= 2;
        }
        var cTotal = 0, cAtt = 0, cRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var opts = Array.isArray(q.o) ? q.o : [];
          var numCount = opts.filter(numOpt).length;
          var isCalc = opts.length >= 3 && numCount >= 3;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isCalc) {
            cTotal++;
            if (att) { cAtt++; if (erQOk(q, a)) cRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (cTotal < 5 || attempted < 10 || !cAtt) return "";
        var cAcc = Math.round(cRight / cAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var cSkip = cTotal - cAtt;
        var note;
        if (restAtt && cAcc <= restAcc - 15) {
          note = _T("गणना वाले सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — जवाब चुनने से पहले इकाई और आख़िरी चरण फिर से जाँचें, मन में हिसाब न करें।", "Accuracy on calculation questions is clearly lower than on the rest — before choosing an answer, recheck the unit and the final step; do not calculate in your head.");
        } else if (cSkip >= 3 && cSkip * 2 >= cTotal) {
          note = _T("गणना वाले सवाल आधे से ज़्यादा छूट गए — पहले छोटे हिसाब वाले सवाल करें, लंबे हिसाब अंत के लिए रखें।", "More than half the calculation questions were skipped — do the short-calculation questions first and leave the long ones for the end.");
        } else {
          note = _T("गणना वाले सवालों पर पकड़ संतुलित है — हिसाब की गलती साफ़ नहीं दिखी।", "Your grip on calculation questions is balanced — no clear calculation errors were seen.");
        }
        return _T("<section class=\"tb-card\"><h2>गणना वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Calculation Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">जिनके विकल्प संख्या हैं ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions whose options are numbers: <span class=\"num\">") +
          cTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + cAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + cSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + cRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + cAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* allnone (11 Dec 2026): 'sabhi / koi nahi' vikalp wale
         sawalon par sateekta banam baaki — apne attempt se. */
      var ER_ALLNONE = 1;
      function allNoneHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function isAN(o) {
          var s = String(o == null ? "" : o).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
          return /(उपरोक्त|उपर्युक्त)\s*(सभी|दोनों)|इनमें से कोई( भी)? नहीं|कोई भी नहीं|all of the above|none of (the above|these|them)/.test(s);
        }
        var aTotal = 0, aAtt = 0, aRight = 0, choseAN = 0, anCorrect = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var opts = Array.isArray(q.o) ? q.o : [];
          var anIdx = -1;
          opts.forEach(function (o, j) { if (anIdx < 0 && isAN(o)) anIdx = j; });
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (anIdx >= 0) {
            aTotal++;
            if (q.a === anIdx) anCorrect++;
            if (att) {
              aAtt++;
              if (a === anIdx) choseAN++;
              if (erQOk(q, a)) aRight++;
            }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (aTotal < 4 || attempted < 10 || !aAtt) return "";
        var aAcc = Math.round(aRight / aAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var aSkip = aTotal - aAtt;
        var note;
        if (restAtt && aAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — ‘सभी’ या ‘कोई नहीं’ चुनने से पहले हर विकल्प को अलग-अलग सही या गलत ठहराएँ, एक भी विकल्प उल्टा निकला तो जवाब पलट जाता है।", "Accuracy on such questions is clearly lower than on the rest — before choosing ‘All’ or ‘None’, judge every option separately as right or wrong; if even one option turns out reversed, the answer flips.");
        } else if (aSkip >= 2 && aSkip * 2 >= aTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — पहले एक पक्का सही और एक पक्का गलत विकल्प खोजें, उसी से ‘सभी / कोई नहीं’ का फ़ैसला आसान हो जाता है।", "Half or more of such questions were skipped — first find one surely correct and one surely wrong option; that makes the ‘all / none’ decision easy.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — ‘सभी / कोई नहीं’ वाले विकल्प में साफ़ झुकाव नहीं दिखा।", "Your grip on such questions is balanced — no clear tilt towards the ‘all / none’ options.");
        }
        return _T("<section class=\"tb-card\"><h2>‘सभी / कोई नहीं’ विकल्प वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>'All / None' Option Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          aTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + aAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + aSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + aRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + aAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">‘सभी / कोई नहीं’ वाला विकल्प आपने चुना <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">You chose the ‘All / None’ option <span class=\"num\">") +
          choseAN + _T("</span> बार · वह सही जवाब था <span class=\"num\">", "</span> times · it was the correct answer <span class=\"num\">") + anCorrect +
          _T("</span> सवालों में</span></div>", "</span> questions</span></div>") +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* dateq (11 Dec 2026): tarikh/saal wale sawalon par sateekta
         banam baaki — apne attempt se. */
      var ER_DATEQ = 1;
      function dateQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/[०-९]/g, function (d) { return "०१२३४५६७८९".indexOf(d); })
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var YEAR = /(^|[^0-9])(1[0-9]{3}|20[0-9]{2})([^0-9]|$)/;
        var MONTH = /(जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|january|february|march|april|may|june|july|august|september|october|november|december)/;
        var ASK = /(किस (वर्ष|साल|तारीख़|तारीख|दिन)|कब (हुआ|हुई|हुए|था|थी|गया|गई)|in which year|which year|when (was|did|were))/;
        function isDate(q) {
          var stem = clean(q.q) + " " + clean(q.qEn || "");
          var yearOpts = 0;
          (Array.isArray(q.o) ? q.o : []).forEach(function (o) {
            var s = clean(o);
            if (YEAR.test(s) || MONTH.test(s)) yearOpts++;
          });
          if (yearOpts >= 2) return true;
          return ASK.test(stem) && (YEAR.test(stem) || MONTH.test(stem) || yearOpts >= 1);
        }
        var dTotal = 0, dAtt = 0, dRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isDate(q)) {
            dTotal++;
            if (att) { dAtt++; if (erQOk(q, a)) dRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (dTotal < 4 || attempted < 10 || !dAtt) return "";
        var dAcc = Math.round(dRight / dAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var dSkip = dTotal - dAtt;
        var note;
        if (restAtt && dAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — साल रटने के बजाय घटनाओं को क्रम में जोड़कर याद करें, पास-पास के साल उलट-पुलट होना ही यहाँ सबसे आम गलती है।", "Accuracy on such questions is clearly lower than on the rest — instead of memorising years, remember events linked in order; mixing up nearby years is the most common mistake here.");
        } else if (dSkip >= 2 && dSkip * 2 >= dTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — पूरा साल याद न हो तो भी दशक या उस समय की दूसरी घटना से विकल्प घटाएँ, अंदाज़ा पूरी तरह छोड़ने से बेहतर रहता है।", "Half or more of such questions were skipped — even if you don't remember the exact year, use the decade or another event of that time to eliminate options; guessing is better than leaving it completely.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — तारीख़ और साल याद रखने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in remembering dates and years was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>तारीख़ / साल वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Date / Year Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          dTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + dAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + dSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + dRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + dAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* placeq (11 Dec 2026): sthan/bhugol wale sawalon par sateekta
         banam baaki — apne attempt se. */
      var ER_PLACEQ = 1;
      function placeQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var PLACE = /(कहाँ|कहां|किस राज्य|किस शहर|किस ज़िले|किस जिले|किस नदी|किस पर्वत|राजधानी|स्थित है|स्थित हैं|अवस्थित|which (state|city|river|district|mountain)|capital of|where is|where are|located|situated)/;
        function isPlace(q) {
          return PLACE.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isPlace(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 4 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — नाम रटने के बजाय हर जगह को मानचित्र पर उसकी स्थिति और पड़ोसी राज्य से जोड़कर याद करें, मिलती-जुलती जगहों का उलट-पुलट होना ही यहाँ सबसे आम गलती है।", "Accuracy on such questions is clearly lower than on the rest — instead of memorising names, remember each place by its position on the map and neighbouring state; mixing up similar places is the most common mistake here.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — ठीक जगह याद न हो तो भी राज्य या क्षेत्र से विकल्प घटाएँ, अंदाज़ा पूरी तरह छोड़ने से बेहतर रहता है।", "Half or more of such questions were skipped — even if you don't remember the exact place, narrow down the options using the state or region; guessing is better than leaving them completely.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — जगह और स्थिति याद रखने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in remembering places and positions was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>स्थान / भूगोल वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Place / Geography Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* abbrq (11 Dec 2026): sankshipt naam / purn roop wale sawalon
         par sateekta banam baaki — apne attempt se. */
      var ER_ABBRQ = 1;
      function abbrQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var ABBR = /(पूर्ण रूप|पूरा नाम|संक्षिप्त रूप|संक्षिप्त नाम|full form|stands for|abbreviation)/;
        function isAbbr(q) {
          return ABBR.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isAbbr(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 4 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — हर अक्षर को उसके शब्द से जोड़कर याद करें और मिलते-जुलते विकल्पों में बदला हुआ एक शब्द पकड़ें, वही यहाँ सबसे आम गलती है।", "Accuracy on such questions is clearly lower than on the rest — remember each letter by linking it to its word, and spot the one changed word among similar options; that is the most common mistake here.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — पूरा रूप याद न हो तो भी हर अक्षर से शुरू होने वाले शब्द से विकल्प घटाएँ, अंदाज़ा पूरी तरह छोड़ने से बेहतर रहता है।", "Half or more of such questions were skipped — even if you do not remember the full form, eliminate options using the word starting with each letter; a guess is better than skipping completely.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — संक्षिप्त नाम याद रखने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in remembering abbreviations.");
        }
        return _T("<section class=\"tb-card\"><h2>संक्षिप्त नाम / पूर्ण रूप वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Abbreviation / Full Form Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* matchq (11 Dec 2026): sumelit / sahi yugm wale sawalon
         par sateekta banam baaki — apne attempt se. */
      var ER_MATCHQ = 1;
      function matchQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var MATCH = /(सुमेलित|सही युग्म|युग्म.{0,12}सही|match the following|correctly matched|correct pair|match list)/;
        function isMatch(q) {
          return MATCH.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isMatch(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 4 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — पूरी सूची एक साथ न मिलाएँ, पहले एक पक्की जोड़ी पकड़कर उससे मेल न खाने वाले विकल्प हटाएँ, फिर बची जोड़ियाँ जाँचें।", "Accuracy on such questions is clearly lower than on the rest — do not match the whole list at once; first fix one certain pair, remove options that do not match it, then check the remaining pairs.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — सारी जोड़ियाँ याद न हों तो भी एक पक्की जोड़ी से विकल्प घटाकर अंदाज़ा लगाया जा सकता है, पूरी तरह छोड़ने से बेहतर रहता है।", "Half or more of such questions were skipped — even if you don't remember all the pairs, one certain pair can help eliminate options and make a guess; better than leaving it completely.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — जोड़ी मिलाने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in matching pairs was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>सुमेलित / सही युग्म वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Matching / Correct Pair Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* orderq (11 Dec 2026): kram me lagane wale sawalon
         par sateekta banam baaki — apne attempt se. */
      var ER_ORDERQ = 1;
      function orderQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var ORDER = /(सही क्रम|क्रम में लग|कालक्रम|क्रमानुसार|arrange.{0,30}(order|sequence)|chronological|correct order|in order of)/;
        function isOrder(q) {
          return ORDER.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isOrder(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 4 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — पूरा क्रम एक साथ न बनाएँ, पहले सबसे पहला या सबसे आख़िरी पक्का करें और उससे मेल न खाने वाले विकल्प हटाएँ, फिर बीच का क्रम जाँचें।", "Accuracy on such questions is clearly lower than on the rest — do not build the whole order at once; first fix the very first or very last, remove options that do not match, then check the middle order.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — पूरा क्रम याद न हो तो भी एक सिरे का पक्का ज्ञान विकल्प घटा देता है, पूरी तरह छोड़ने से बेहतर रहता है।", "Half or more of such questions were skipped — even if you don't remember the full order, firm knowledge of one end narrows down the options; that is better than leaving them completely.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — क्रम लगाने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in sequencing was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>क्रम में लगाने वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Ordering Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* figq (11 Dec 2026): aakriti wale sawalon par
         sateekta banam baaki — apne attempt se. */
      var ER_FIGQ = 1;
      function figQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var FIG = /(आकृति|चित्र में|चित्र को|आरेख|\bfigure\b|\bdiagram\b|in the fig)/;
        function hasImg(v) {
          return Array.isArray(v) ? v.length > 0 : !!v;
        }
        function isFig(q) {
          if (hasImg(q.img) || hasImg(q.imgE) || hasImg(q.oi) || hasImg(q.oiE)) return true;
          return FIG.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isFig(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 4 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — विकल्प देखने से पहले आकृति के चिह्न, माप और दिशा ध्यान से देखें, फिर हर विकल्प को आकृति से मिलाकर हटाएँ।", "Accuracy on such questions is clearly lower than on the rest — before looking at the options, carefully note the figure's marks, measurements and direction, then eliminate each option by matching it with the figure.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — आकृति वाले सवाल अक्सर देखते ही हल होते हैं, पहले आकृति को एक बार ध्यान से देखकर ही छोड़ने का फ़ैसला करें।", "Half or more of such questions were skipped — figure questions often solve at a glance; look at the figure carefully once before deciding to skip.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — आकृति पढ़ने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in reading figures.");
        }
        return _T("<section class=\"tb-card\"><h2>आकृति वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Figure Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* tableq (11 Dec 2026): talika/aalekh wale sawalon par
         sateekta banam baaki — apne attempt se. */
      var ER_TABLEQ = 1;
      function tableQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var TAB = /(तालिका|आलेख|ग्राफ|\btable\b|\bgraph\b|pie chart|bar chart|histogram)/;
        function isTab(q) {
          return TAB.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isTab(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 3 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — पहले सवाल पढ़ें, फिर तालिका या आलेख से सिर्फ़ ज़रूरी अंक निकालें और इकाई व साल मिलाकर ही गणना करें।", "Accuracy on such questions is clearly lower than on the rest — read the question first, then take only the needed numbers from the table or graph, and calculate only after matching the unit and year.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — तालिका या आलेख वाले सवाल अक्सर सीधे अंक पढ़ने से हल होते हैं, पहले ज़रूरी पंक्ति या स्तंभ देखकर ही छोड़ने का फ़ैसला करें।", "Half or more of such questions were skipped — table or graph questions are often solved just by reading the numbers; check the needed row or column before deciding to skip.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — तालिका और आलेख पढ़ने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in reading tables and graphs was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>तालिका और आलेख वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Table and Graph Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* passageq (11 Dec 2026): gadyansh wale sawalon par
         sateekta banam baaki — apne attempt se. */
      var ER_PASSAGEQ = 1;
      function passageQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var PAS = /(गद्यांश|परिच्छेद|अनुच्छेद|अपठित|\bpassage\b|comprehension)/;
        function isPas(q) {
          return PAS.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isPas(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 3 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — पहले सवाल पढ़ें, फिर गद्यांश में वही पंक्ति खोजकर जवाब उसी पंक्ति से मिलाएँ, अंदाज़ से विकल्प न चुनें।", "Accuracy on such questions is clearly lower than on the rest — read the question first, then find the same line in the passage and match the answer to that line; do not choose by guess.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — गद्यांश एक बार पढ़ने से कई सवाल हल होते हैं, पहले सवाल देखकर गद्यांश पढ़कर ही छोड़ने का फ़ैसला करें।", "Half or more of such questions were skipped — reading the passage once solves several questions, so look at the questions first and decide to skip only after reading the passage.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — गद्यांश पढ़कर जवाब निकालने में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in answering from a passage was seen.");
        }
        return _T("<section class=\"tb-card\"><h2>गद्यांश वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Passage Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      /* vocabq (11 Dec 2026): shabd-arth wale sawalon par
         sateekta banam baaki — apne attempt se. */
      var ER_VOCABQ = 1;
      function vocabQHtml(r, t) {
        if (!r || !t || !Array.isArray(t.questions) || !Array.isArray(r.answers)) return "";
        function clean(s) {
          return String(s == null ? "" : s).replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ").trim().toLowerCase();
        }
        var PAS = /(पर्यायवाची|विलोम|मुहावरा|मुहावरे|लोकोक्ति|शब्दार्थ|समानार्थी|\bsynonym\b|\bantonym\b|\bidiom\b|one word)/;
        function isPas(q) {
          return PAS.test(clean(q.q) + " " + clean(q.qEn || ""));
        }
        var pTotal = 0, pAtt = 0, pRight = 0;
        var restAtt = 0, restRight = 0, attempted = 0;
        t.questions.forEach(function (q, i) {
          if (!q || q.del) return;
          var a = r.answers[i];
          var att = typeof a === "number" && a >= 0;
          if (att) attempted++;
          if (isPas(q)) {
            pTotal++;
            if (att) { pAtt++; if (erQOk(q, a)) pRight++; }
          } else if (att) {
            restAtt++; if (erQOk(q, a)) restRight++;
          }
        });
        if (pTotal < 3 || attempted < 10 || !pAtt) return "";
        var pAcc = Math.round(pRight / pAtt * 100);
        var restAcc = restAtt ? Math.round(restRight / restAtt * 100) : 0;
        var pSkip = pTotal - pAtt;
        var note;
        if (restAtt && pAcc <= restAcc - 15) {
          note = _T("ऐसे सवालों पर सटीकता बाक़ी सवालों से साफ़ कम है — ग़लत हुए शब्दों की सूची बनाकर रोज़ दोहराएँ, पर्यायवाची और विलोम साथ-साथ याद करें, अंदाज़ से विकल्प न चुनें।", "Accuracy on such questions is clearly lower than on the rest — make a list of the words you got wrong and revise it daily, learn synonyms and antonyms together, and do not choose options by guessing.");
        } else if (pSkip >= 2 && pSkip * 2 >= pTotal) {
          note = _T("ऐसे सवाल आधे या उससे ज़्यादा छूट गए — शब्द वाले सवाल कम समय में हल होते हैं, जाने-पहचाने शब्द पहले करके ही छोड़ने का फ़ैसला करें।", "Half or more of such questions were skipped — word questions solve in less time; do the familiar words first before deciding to skip.");
        } else {
          note = _T("ऐसे सवालों पर पकड़ संतुलित है — शब्दों के अर्थ में साफ़ कमज़ोरी नहीं दिखी।", "Your grip on such questions is balanced — no clear weakness in word meanings.");
        }
        return _T("<section class=\"tb-card\"><h2>शब्द वाले सवालों का हिसाब</h2>", "<section class=\"tb-card\"><h2>Vocabulary Questions — Breakdown</h2>") +
          _T("<div class=\"half-q\"><span style=\"flex:1\">ऐसे सवाल: <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Questions like these: <span class=\"num\">") +
          pTotal + _T("</span> · किए <span class=\"num\">", "</span> · Attempted <span class=\"num\">") + pAtt +
          _T("</span> · छोड़े <span class=\"num\">", "</span> · Skipped <span class=\"num\">") + pSkip + '</span></span></div>' +
          _T("<div class=\"half-q\"><span style=\"flex:1\">वहाँ सही <span class=\"num\">", "<div class=\"half-q\"><span style=\"flex:1\">Correct there <span class=\"num\">") + pRight +
          _T("</span> · सटीकता <span class=\"num\">", "</span> · Accuracy <span class=\"num\">") + pAcc +
          '%</span>' + (restAtt ? _T(" · बाक़ी सवालों पर सटीकता <span class=\"num\">", " · Accuracy on the remaining questions <span class=\"num\">") + restAcc + '%</span>' : '') +
          '</span></div>' +
          '<p class="yct-note">' + note +
          _T(" ये आंकड़े आपके ही इस attempt से बने हैं।</p></section>", " These figures are from your own attempt.</p></section>");
      }
      function ansChangeHtml(r, t) {
        if (!Array.isArray(r.firstAns) || !Array.isArray(r.changes)) return "";
        var changed = 0, gain = 0, loss = 0, totalChanges = 0;
        t.questions.forEach(function (q, i) {
          if (q.del || !(r.changes[i] > 0)) return;
          changed++; totalChanges += r.changes[i];
          var firstRight = erQOk(q, r.firstAns[i]), finalRight = erQOk(q, r.answers[i]);
          if (!firstRight && finalRight) gain++;
          else if (firstRight && !finalRight) loss++;
        });
        if (!changed) return "";
        var verdict = loss > gain
          ? _T("पहला अंदाज़ा ज़्यादा सही था — बिना पक्की वजह के जवाब बदलने से बचें।", "Your first guess was more often right — avoid changing an answer without a solid reason.")
          : (gain > loss
            ? _T("जवाब बदलना फ़ायदेमंद रहा — दोबारा सोचकर बदलने की आदत काम कर रही है।", "Changing answers paid off — the habit of rethinking and changing is working.")
            : _T("जवाब बदलने का कुल असर बराबर रहा।", "The overall effect of changing answers was neutral."));
        return _T("<section class=\"tb-card\"><h2>जवाब बदलने का असर (Answer Changes)</h2>", "<section class=\"tb-card\"><h2>Effect of Changing Answers (Answer Changes)</h2>") +
          _T("<div class=\"yct-weak-row\"><span>जिन सवालों में जवाब बदला</span><span><b class=\"num\">", "<div class=\"yct-weak-row\"><span>Questions where you changed the answer</span><span><b class=\"num\">") + changed + _T("</b> सवाल · कुल <span class=\"num\">", "</b> questions · total <span class=\"num\">") + totalChanges + _T("</span> बार</span></div>", "</span> times</span></div>") +
          _T("<div class=\"yct-weak-row\"><span>बदलकर सही हुआ</span><b class=\"num c-green\">", "<div class=\"yct-weak-row\"><span>Became correct after changing</span><b class=\"num c-green\">") + gain + '</b></div>' +
          _T("<div class=\"yct-weak-row\"><span>पहला जवाब सही था, बदलकर गलत/छूट गया</span><b class=\"num c-red\">", "<div class=\"yct-weak-row\"><span>The first answer was correct; after changing it, it became wrong/was skipped</span><b class=\"num c-red\">") + loss + '</b></div>' +
          '<p class="yct-note">' + verdict + _T(" सिर्फ़ आपके इस attempt के आँकड़े हैं।</p></section>", " These figures are from your attempt only.</p></section>");
      }
      /* ================= TEST ENGINE ================= */
      function attemptSectionLineHtml(r, t) {
        if (!r || !t || !r.answers || !t.questions || !t.questions[0]) return "";
        var secs = getSections(t);
        if (secs.length <= 1) return "";
        var parts = secs.map(function (sec) {
          var st = sectionStats(t, r, sec);
          return esc(sec.name) + ' <b class="num">' + st.correct + '/' + st.q + '</b> सही · <span class="num">' + st.acc + '%</span>';
        });
        return '<p class="attempt-sec-line">सेक्शन: ' + parts.join(' · ') + '</p>';
      }
      function yctHasAttempts() {
        return attempts.some(function (r) { return r.testId && (r.testId.indexOf("yct-") === 0 || erChapterKindOf(r.testId)); });
      }
      function catIconOf(testId) {
        for (var i = 0; i < CATEGORIES.length; i++) {
          if (CATEGORIES[i].id === testId) return CATEGORIES[i].icon || "";
        }
        return "";
      }
      function roughCountOf(r) {
        var seen = {}, n = 0;
        [r && r.rough, r && r.roughDraw].forEach(function (o) {
          if (o && typeof o === "object") Object.keys(o).forEach(function (k) {
            if (!seen[k] && o[k] && (!Array.isArray(o[k]) || o[k].length)) {
              seen[k] = 1; n++;
            }
          });
        });
        return n;
      }
      function roughSolHtml(r, i, en) {
        var txt = (r.rough && typeof r.rough[i] === "string") ? r.rough[i] : "";
        var strokes = (r.roughDraw && Array.isArray(r.roughDraw[i]))
          ? r.roughDraw[i] : [];
        if (!txt && !strokes.length) return "";
        return '<section class="sol-rough" aria-label="' +
          (en ? "My rough work" : "मेरा Rough Work") + '">' +
          '<h3 class="sol-rough-head">✏️ ' +
          (en ? "My Rough Work" : "मेरा Rough Work") + '</h3>' +
          '<p class="sol-rough-note">' + (en
            ? "Compare it with the solution above — where did your working differ?"
            : "ऊपर के हल से मिलाकर देखें — आपका हिसाब कहाँ अलग हुआ?") + '</p>' +
          (txt ? '<pre class="sol-rough-text">' + esc(txt) + '</pre>' : '') +
          (strokes.length
            ? '<canvas id="sol-rough-canvas" width="1200" height="620" role="img" aria-label="' +
              (en ? "My rough drawing for this question"
                  : "इस सवाल के लिए मेरी रफ आकृति") + '"></canvas>'
            : '') +
          '</section>';
      }
      function roughSolDraw(r, i) {
        var cv = document.getElementById("sol-rough-canvas");
        if (!cv || !cv.getContext) return;
        var ctx = cv.getContext("2d");
        if (!ctx) return;
        var strokes = (r.roughDraw && r.roughDraw[i]) || [];
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        strokes.forEach(function (st) {
          if (!Array.isArray(st) || st.length < 4) return;
          ctx.globalCompositeOperation =
            st[0] === -1 ? "destination-out" : "source-over";
          ctx.strokeStyle = ER_ROUGH_COLORS[st[0]] || ER_ROUGH_COLORS[0];
          ctx.lineWidth = Math.max(1, (st[1] || 6) * cv.width / 1000);
          ctx.beginPath();
          ctx.moveTo(st[2] * cv.width / 1000, st[3] * cv.height / 1000);
          if (st.length === 4) {
            ctx.lineTo(st[2] * cv.width / 1000 + 0.1,
                       st[3] * cv.height / 1000 + 0.1);
          }
          for (var k = 4; k + 1 < st.length; k += 2) {
            ctx.lineTo(st[k] * cv.width / 1000,
                       st[k + 1] * cv.height / 1000);
          }
          ctx.stroke();
        });
        ctx.globalCompositeOperation = "source-over";
      }
      function sylSave(map) {
        try { localStorage.setItem("erSyllabus", JSON.stringify(map)); } catch (e) {}
      }
      function yctChapterCountsHtml(examKey) {
        var rows = yctSubjectChapterCounts(examKey);
        if (!rows.length) return "";
        return '<p class="pyq-rep">अध्याय-वार: ' + rows.map(function (s) {
          return esc(s.subject) + ' ' + s.chapters + ' अध्याय · <span class="num">' + erFmt(s.questions) + '</span> सवाल';
        }).join(' · ') + '</p>';
      }
      /* इस अध्याय के सारे tests (CATEGORIES से) + इस अध्याय में user की
         accuracy — latest attempt per test (yctWeakChapters वाला pattern) */
      function yctChapterStats(chapterKey) {
        var label = "", tests = 0, questions = 0;
        CATEGORIES.forEach(function (c) {
          var ch = yctChapterOfId(c.id);
          if (!ch || ch.chapter !== chapterKey) return;
          tests++;
          questions += c.questions.length;
          if (!label) label = yctChapterLabel({ c: c });
        });
        var attempted = 0, correct = 0, latest = {};
        attempts.forEach(function (r) {
          if (!r.testId) return;
          var ch = yctChapterOfId(r.testId);
          if (!ch || ch.chapter !== chapterKey) return;
          if (!latest[r.testId] || (r.attemptedAt || 0) > (latest[r.testId].attemptedAt || 0)) latest[r.testId] = r;
        });
        Object.keys(latest).forEach(function (tid) {
          attempted += (latest[tid].correct + latest[tid].wrong);
          correct += latest[tid].correct;
        });
        return { label: label, tests: tests, questions: questions, attempted: attempted, correct: correct, acc: attempted ? Math.round(correct / attempted * 100) : null };
      }
      /* Ek YCT subject (phy/che/bio/com/env) ke saare chapters: har
         chapter mein kul sawal (CATEGORIES se — "kis chapter se kitna
         aaya") + user ke latest attempts se attempted/correct/wrong/
         accuracy. Order wahi jo CATEGORIES mein hai. Worst chapter =
         sabse zyada galti (wrong max; barabar ho to accuracy min). */
