/* ExamRankers click-tools code (13 Dec 2026 speed split).
   Vaishvik click handler ke tools/abhyaas/study khand — pehle
   ye sab assets/app.js ke mukhya handler mein tha aur har page
   par parse hota tha. Ab file sirf tab load hoti hai jab study
   card, tools page ya abhyaas page khulta hai
   (erLoadHomeStudy / erLoadPractice chain, app.js dekho).
   Kram: app.js ka mukhya handler pehle chalta hai (fullscreen,
   series, palette), phir ye listener; data-start/resume/fresh
   se pehle app.js mein guard hai taaki purana kram na badle.
   Naya click-khand yahin jodo; uska selector app.js ke guard
   mein bhi jodna hoga. */

      document.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var co = t.closest("[data-custom-open]");
        if (co && !co.disabled) { renderCustomBuilder(); return; }
        var dgo = t.closest("[data-diag-open]");
        if (dgo && !dgo.disabled) { renderDiag(); return; }
        if (t.closest("[data-diag-back]")) { renderHome(); return; }
        var dgp = t.closest("[data-diag-practice]");
        if (dgp && !dgp.disabled) {
          if (erLoggedIn) enterFullScreenAuto();
          startDiag(dgp.getAttribute("data-diag-exam"), 15,
            diagCfgLoad().lang,
            dgp.getAttribute("data-diag-practice"));
          return;
        }
        if (t.closest("[data-diag-clear]")) {
          if (window.confirm("स्तर जाँच का इतिहास मिटा दें?")) {
            diagHistSave([]); renderDiag();
          }
          return;
        }
        var dpl = t.closest("[data-diag-plan]");
        if (dpl && !dpl.disabled) {
          var dplExam = dpl.getAttribute("data-diag-plan");
          erPlanDraft.exam = dplExam;
          erPlanDraft.focus = "weak";
          var curPlan = planLoad();
          if (curPlan && curPlan.exam === dplExam) {
            curPlan.diag = diagPlanData(dplExam);
            planSave(curPlan);
          }
          renderPlan(); return;
        }
        if (t.closest("[data-custom-back]")) { renderHome(); return; }
        var plf = t.closest("[data-plan-focus]");
        if (plf) { erPlanDraft.focus = plf.getAttribute("data-plan-focus"); renderPlan(); return; }
        if (t.closest("[data-plan-shift]")) {
          var curP = planLoad();
          if (curP) { curP.start = planDateStr(new Date()); planSave(curP); renderPlan(); }
          return;
        }
        var erp = t.closest("[data-er-print]");
        if (erp && !erp.disabled) {
          var erpTest = erp.getAttribute("data-er-print-test");
          var erpKind = erp.getAttribute("data-er-print");
          var erpLangEl = document.getElementById("instr-lang-top");
          var erpLang = erpLangEl ? erpLangEl.value : "both";
          if (!erRequireLogin(function () {
            erPrintPaper(erpTest, erpLang, erpKind);
          })) return;
          erPrintPaper(erpTest, erpLang, erpKind);
          return;
        }
        var qso = t.closest("[data-qs-open-page]");
        if (qso && !qso.disabled) { renderQSearch(); return; }
        if (t.closest("[data-qs-back]")) { renderHome(); return; }
        var qsforce = t.closest("[data-qs-force]");
        if (qsforce && !qsforce.disabled) {
          qsForceLoad(qsforce.getAttribute("data-qs-force")); return;
        }
        var qscancel = t.closest("[data-qs-cancel]");
        if (qscancel && !qscancel.disabled) {
          qsCancelLoad(qscancel.getAttribute("data-qs-cancel"));
          return;
        }
        var qsdel = t.closest("[data-qs-saved-del]");
        if (qsdel && !qsdel.disabled) {
          var savedList = qsListLoad("erQsSaved");
          savedList.splice(+qsdel.getAttribute("data-qs-saved-del"), 1);
          qsListSave("erQsSaved", savedList);
          qsPaintSaved(); qsPaintResults(); return;
        }
        if (t.closest("[data-qs-recent-clear]")) {
          qsListSave("erQsRecent", []);
          qsPaintSaved(); return;
        }
        var qsv = t.closest("[data-qs-saved]");
        if (qsv && !qsv.disabled) {
          qsApplyItem(qsListLoad("erQsSaved")[
            +qsv.getAttribute("data-qs-saved")]);
          return;
        }
        var qrc = t.closest("[data-qs-recent]");
        if (qrc && !qrc.disabled) {
          qsApplyItem(qsListLoad("erQsRecent")[
            +qrc.getAttribute("data-qs-recent")]);
          return;
        }
        if (t.closest("[data-qs-save]")) {
          qsSaveCurrent(); qsRecordRecent();
          qsPaintSaved(); qsPaintResults(); return;
        }
        var qsort = t.closest("[data-qs-sort]");
        if (qsort && !qsort.disabled) {
          erQsState.sort = qsort.getAttribute("data-qs-sort") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qspeak = t.closest("[data-er-speak-sol]");
        if (qspeak && !qspeak.disabled) { if (typeof erSpeakSol === "function") erSpeakSol(qspeak); return; }
        var qwhere = t.closest("[data-qs-where]");
        if (qwhere && !qwhere.disabled) {
          erQsState.where = qwhere.getAttribute("data-qs-where") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qmine = t.closest("[data-qs-mine]");
        if (qmine && !qmine.disabled) {
          erQsState.mine = qmine.getAttribute("data-qs-mine") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qtyp = t.closest("[data-qs-typ]");
        if (qtyp && !qtyp.disabled) {
          erQsState.typ = qtyp.getAttribute("data-qs-typ") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qyr = t.closest("[data-qs-yr]");
        if (qyr && !qyr.disabled) {
          erQsState.yr = qyr.getAttribute("data-qs-yr") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qsec = t.closest("[data-qs-sec]");
        if (qsec && !qsec.disabled) {
          erQsState.sec = qsec.getAttribute("data-qs-sec") || "";
          erQsState.shown = 50;
          qsPaintResults(); return;
        }
        var qsp = t.closest("[data-qs-practice]");
        if (qsp && !qsp.disabled) {
          if (erLoggedIn) enterFullScreenAuto();
          qsStartPractice(+qsp.getAttribute("data-qs-practice") || 10);
          return;
        }
        if (t.closest("[data-qs-more]")) {
          erQsState.shown = (erQsState.shown || 50) + 50;
          qsPaintResults(); return;
        }
        var qst = t.closest("[data-qs-open]");
        if (qst && !qst.disabled) {
          renderInstructions(qst.getAttribute("data-qs-open")); return;
        }
        var qsa = t.closest("[data-qs-ans]");
        if (qsa && !qsa.disabled) {
          var qp = String(qsa.getAttribute("data-qs-ans")).split(":");
          var qRow = qsa.closest(".er-qs-row");
          var qBox = qRow ? qRow.querySelector(".er-qs-sol") : null;
          if (qBox && !qBox.hidden) {
            qBox.hidden = true; qsa.textContent = "जवाब देखो"; return;
          }
          qsa.disabled = true; qsa.textContent = "खुल रहा है…";
          ensureTestData(qp[0], function (ok) {
            qsa.disabled = false;
            var cat = ok ? findCat(qp[0]) : null;
            var qq = cat && cat.questions ? cat.questions[+qp[1]] : null;
            if (!qq || !qBox) { qsa.textContent = "जवाब देखो"; return; }
            qBox.innerHTML = detailedSolHtml(qq, false, (typeof qEnExp === "function" ? qEnExp(qq) : qq.ee), window.erUiLangPref === "en" ? "en" : "both");
            qBox.hidden = false;
            qsa.textContent = "जवाब छिपाओ";
          });
          return;
        }
        var plo = t.closest("[data-plan-open]");
        if (plo && !plo.disabled) { renderPlan(); return; }
        if (t.closest("[data-plan-back]")) { renderHome(); return; }
        if (t.closest("[data-plan-ics]")) { erPlanDownloadIcs(); return; }
        if (t.closest("[data-plan-print]")) { erPlanPrint(); return; }
        var plc = t.closest("[data-plan-chip]");
        if (plc) {
          var pp = String(plc.getAttribute("data-plan-chip")).split(":");
          if (pp[0] === "days") erPlanDraft.days = +pp[1];
          if (pp[0] === "per") erPlanDraft.per = +pp[1];
          renderPlan(); return;
        }
        if (t.closest("[data-plan-create]")) {
          var sel = document.getElementById("er-plan-exam");
          if (sel && sel.value) erPlanDraft.exam = sel.value;
          planSave(planBuild(erPlanDraft.exam, erPlanDraft.days,
            erPlanDraft.per));
          renderPlan(); return;
        }
        if (t.closest("[data-plan-clear]")) {
          if (window.confirm("पुरानी योजना हटाकर नई बनाओगे?")) {
            planSave(null); renderPlan();
          }
          return;
        }
        var pls = t.closest("[data-plan-start]");
        if (pls && !pls.disabled) {
          renderInstructions(pls.getAttribute("data-plan-start")); return;
        }
        var pld = t.closest("[data-plan-done]");
        if (pld && !pld.disabled) {
          var cur = planLoad();
          if (cur) {
            var pid = pld.getAttribute("data-plan-done");
            cur.done = cur.done || {};
            if (cur.done[pid]) delete cur.done[pid];
            else cur.done[pid] = 1;
            planSave(cur); renderPlan();
          }
          return;
        }
        var dso = t.closest("[data-dash-open]");
        if (dso && !dso.disabled) { renderDashboard(); return; }
        if (t.closest("[data-dash-back]")) { renderAttempts(); return; }
        if (t.closest("[data-dash-home]")) { renderHome(); return; }
        var dsr = t.closest("[data-dash-range]");
        if (dsr) { erDashRange = +dsr.getAttribute("data-dash-range"); renderDashboard(); return; }
        var dsd = t.closest("[data-dash-drill]");
        if (dsd && !dsd.disabled) { dashDrill(dsd.getAttribute("data-dash-drill")); return; }
        var vbo = t.closest("[data-vocab-open]");
        if (vbo && !vbo.disabled) { renderVocab(); return; }
        if (t.closest("[data-vocab-back]")) { erVocabView.quiz = null; renderHome(); return; }
        if (t.closest("[data-vocab-quiz]")) { erVocabQuizNew(false); renderVocab(); return; }
        if (t.closest("[data-vocab-next]")) { erVocabQuizNew(true); renderVocab(); return; }
        if (t.closest("[data-vocab-quiz-close]")) { erVocabView.quiz = null; renderVocab(true); return; }
        var vop = t.closest("[data-vocab-opt]");
        if (vop && !vop.disabled && erVocabView.quiz && erVocabView.quiz.picked < 0) {
          var vz = erVocabView.quiz;
          vz.picked = +vop.getAttribute("data-vocab-opt");
          vz.total++;
          if (vz.picked === vz.i) {
            vz.score++;
            var vd = erVocabDoneLoad();
            vd[vz.i] = 1;
            erVocabDoneSave(vd);
          }
          renderVocab(true);
          return;
        }
        var vch = t.closest("[data-vocab-chip]");
        if (vch) {
          var vp = (vch.getAttribute("data-vocab-chip") || "").split(":");
          if (vp.length >= 2) {
            erVocabView[vp[0]] = vp.slice(1).join(":");
            renderVocab(true);
          }
          return;
        }
        var vdn = t.closest("[data-vocab-done]");
        if (vdn && !vdn.disabled) { erVocabToggle(+vdn.getAttribute("data-vocab-done")); return; }
        var vsy = t.closest("[data-vocab-say]");
        if (vsy && !vsy.disabled) { erVocabSay(+vsy.getAttribute("data-vocab-say"), vsy); return; }
        var dro = t.closest("[data-drill-open]");
        if (dro && !dro.disabled) { renderDrill(); return; }
        if (t.closest("[data-drill-back]")) {
          erDrillStopTimer();
          erDrillView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-drill-start]")) { erDrillStart(); return; }
        if (t.closest("[data-drill-stop]")) { erDrillFinish(); return; }
        if (t.closest("[data-drill-skip]") && erDrillView.running) {
          erDrillView.skip++;
          erDrillView.feedback = "छोड़ा — " + erDrillView.q + " = " + erDrillView.ans;
          erDrillQuestion();
          renderDrill(true);
          return;
        }
        var dop = t.closest("[data-drill-opt]");
        if (dop && !dop.disabled && erDrillView.running) {
          var picked = +dop.getAttribute("data-drill-opt");
          if (picked === erDrillView.ans) {
            erDrillView.score++;
            erDrillView.feedback = "सही ✓ " + erDrillView.q + " = " + erDrillView.ans;
          } else {
            erDrillView.wrong++;
            erDrillView.feedback = "गलत ✗ " + erDrillView.q + " = " + erDrillView.ans;
          }
          erDrillQuestion();
          renderDrill(true);
          return;
        }
        var dch = t.closest("[data-drill-chip]");
        if (dch && !erDrillView.running) {
          var dp = (dch.getAttribute("data-drill-chip") || "").split(":");
          if (dp.length >= 2) {
            var dv = dp.slice(1).join(":");
            erDrillView[dp[0]] = dp[0] === "dur" ? +dv : dv;
            erDrillView.finished = false;
            renderDrill(true);
          }
          return;
        }
        var tyo = t.closest("[data-type-open]");
        if (tyo && !tyo.disabled) { renderTyping(); return; }
        if (t.closest("[data-type-back]")) {
          erTypeStopTimer();
          erTypeView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-type-start]")) { erTypeStart(); return; }
        if (t.closest("[data-type-stop]")) { erTypeFinish(); return; }
        if (t.closest("[data-type-new]") && !erTypeView.running) {
          erTypeView.idx++;
          erTypeView.finished = false;
          erTypeView.typed = "";
          erTypeBuildText();
          renderTyping(true);
          return;
        }
        var tch = t.closest("[data-type-chip]");
        if (tch && !erTypeView.running) {
          var tp = (tch.getAttribute("data-type-chip") || "").split(":");
          if (tp.length >= 2) {
            var tv = tp.slice(1).join(":");
            erTypeView[tp[0]] = tp[0] === "dur" ? +tv : tv;
            erTypeView.finished = false;
            erTypeView.typed = "";
            erTypeBuildText();
            renderTyping(true);
          }
          return;
        }
        var dio = t.closest("[data-di-open]");
        if (dio && !dio.disabled) { renderDi(); return; }
        if (t.closest("[data-di-back]")) {
          erDiStopTimer();
          erDiView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-di-start]")) { erDiStart(); return; }
        if (t.closest("[data-di-stop]")) { erDiFinish(); return; }
        if (t.closest("[data-di-next]") && erDiView.running) {
          erDiNewQuestion();
          renderDi(true);
          return;
        }
        if (t.closest("[data-di-skip]") && erDiView.running &&
            erDiView.picked === -1) {
          erDiView.picked = -2;
          erDiView.skipped++;
          erDiRecord(false);
          renderDi(true);
          return;
        }
        var dop = t.closest("[data-di-opt]");
        if (dop && erDiView.running && erDiView.picked === -1) {
          var di = +dop.getAttribute("data-di-opt");
          erDiView.picked = di;
          if (di === erDiView.q.ans) erDiView.score++;
          else erDiView.wrong++;
          erDiRecord(di === erDiView.q.ans);
          renderDi(true);
          return;
        }
        var dch = t.closest("[data-di-chip]");
        if (dch && !erDiView.running) {
          var dp = (dch.getAttribute("data-di-chip") || "").split(":");
          if (dp.length >= 2) {
            var dv = dp.slice(1).join(":");
            erDiView[dp[0]] = dp[0] === "dur" ? +dv : dv;
            erDiView.finished = false;
            renderDi(true);
          }
          return;
        }
        var hro = t.closest("[data-hin-open]");
        if (hro && !hro.disabled) { renderHin(); return; }
        if (t.closest("[data-hin-back]")) {
          erHinStopTimer();
          erHinView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-hin-start]")) { erHinStart(); return; }
        if (t.closest("[data-hin-stop]")) { erHinFinish(); return; }
        if (t.closest("[data-hin-next]") && erHinView.running) {
          erHinNewQuestion();
          renderHin(true);
          return;
        }
        if (t.closest("[data-hin-skip]") && erHinView.running &&
            erHinView.picked === -1) {
          erHinView.picked = -2;
          erHinView.skipped++;
          erHinRecord(false);
          renderHin(true);
          return;
        }
        var hop = t.closest("[data-hin-opt]");
        if (hop && erHinView.running && erHinView.picked === -1) {
          var hi = +hop.getAttribute("data-hin-opt");
          erHinView.picked = hi;
          if (hi === erHinView.q.ans) erHinView.score++;
          else erHinView.wrong++;
          erHinRecord(hi === erHinView.q.ans);
          renderHin(true);
          return;
        }
        var hch = t.closest("[data-hin-chip]");
        if (hch && !erHinView.running) {
          var hp = (hch.getAttribute("data-hin-chip") || "").split(":");
          if (hp.length >= 2) {
            var hv = hp.slice(1).join(":");
            erHinView[hp[0]] = hp[0] === "dur" ? +hv : hv;
            erHinView.finished = false;
            renderHin(true);
          }
          return;
        }
        var sro = t.closest("[data-sci-open]");
        if (sro && !sro.disabled) { renderSci(); return; }
        if (t.closest("[data-sci-back]")) {
          erSciStopTimer();
          erSciView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-sci-start]")) { erSciStart(); return; }
        if (t.closest("[data-sci-stop]")) { erSciFinish(); return; }
        if (t.closest("[data-sci-next]") && erSciView.running) {
          erSciNewQuestion();
          renderSci(true);
          return;
        }
        if (t.closest("[data-sci-skip]") && erSciView.running &&
            erSciView.picked === -1) {
          erSciView.picked = -2;
          erSciView.skipped++;
          erSciRecord(false);
          renderSci(true);
          return;
        }
        var sop = t.closest("[data-sci-opt]");
        if (sop && erSciView.running && erSciView.picked === -1) {
          var si = +sop.getAttribute("data-sci-opt");
          erSciView.picked = si;
          if (si === erSciView.q.ans) erSciView.score++;
          else erSciView.wrong++;
          erSciRecord(si === erSciView.q.ans);
          renderSci(true);
          return;
        }
        var sch = t.closest("[data-sci-chip]");
        if (sch && !erSciView.running) {
          var sp = (sch.getAttribute("data-sci-chip") || "").split(":");
          if (sp.length >= 2) {
            var sv = sp.slice(1).join(":");
            erSciView[sp[0]] = sp[0] === "dur" ? +sv : sv;
            erSciView.finished = false;
            renderSci(true);
          }
          return;
        }
        var kro = t.closest("[data-gk-open]");
        if (kro && !kro.disabled) { renderGk(); return; }
        if (t.closest("[data-gk-back]")) {
          erGkStopTimer();
          erGkView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-gk-start]")) { erGkStart(); return; }
        if (t.closest("[data-gk-stop]")) { erGkFinish(); return; }
        if (t.closest("[data-gk-next]") && erGkView.running) {
          erGkNewQuestion();
          renderGk(true);
          return;
        }
        if (t.closest("[data-gk-skip]") && erGkView.running &&
            erGkView.picked === -1) {
          erGkView.picked = -2;
          erGkView.skipped++;
          erGkRecord(false);
          renderGk(true);
          return;
        }
        var kop = t.closest("[data-gk-opt]");
        if (kop && erGkView.running && erGkView.picked === -1) {
          var ki = +kop.getAttribute("data-gk-opt");
          erGkView.picked = ki;
          if (ki === erGkView.q.ans) erGkView.score++;
          else erGkView.wrong++;
          erGkRecord(ki === erGkView.q.ans);
          renderGk(true);
          return;
        }
        var kch = t.closest("[data-gk-chip]");
        if (kch && !erGkView.running) {
          var kp = (kch.getAttribute("data-gk-chip") || "").split(":");
          if (kp.length >= 2) {
            var kv = kp.slice(1).join(":");
            erGkView[kp[0]] = kp[0] === "dur" ? +kv : kv;
            erGkView.finished = false;
            renderGk(true);
          }
          return;
        }
        var gro = t.closest("[data-comp-open]");
        if (gro && !gro.disabled) { renderComp(); return; }
        if (t.closest("[data-comp-back]")) {
          erCompStopTimer();
          erCompView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-comp-start]")) { erCompStart(); return; }
        if (t.closest("[data-comp-stop]")) { erCompFinish(); return; }
        if (t.closest("[data-comp-next]") && erCompView.running) {
          erCompNewQuestion();
          renderComp(true);
          return;
        }
        if (t.closest("[data-comp-skip]") && erCompView.running &&
            erCompView.picked === -1) {
          erCompView.picked = -2;
          erCompView.skipped++;
          erCompRecord(false);
          renderComp(true);
          return;
        }
        var gop = t.closest("[data-comp-opt]");
        if (gop && erCompView.running && erCompView.picked === -1) {
          var gi = +gop.getAttribute("data-comp-opt");
          erCompView.picked = gi;
          if (gi === erCompView.q.ans) erCompView.score++;
          else erCompView.wrong++;
          erCompRecord(gi === erCompView.q.ans);
          renderComp(true);
          return;
        }
        var gch = t.closest("[data-comp-chip]");
        if (gch && !erCompView.running) {
          var gp = (gch.getAttribute("data-comp-chip") || "").split(":");
          if (gp.length >= 2) {
            var gv = gp.slice(1).join(":");
            erCompView[gp[0]] = gp[0] === "dur" ? +gv : gv;
            erCompView.finished = false;
            renderComp(true);
          }
          return;
        }
        var gro = t.closest("[data-gram-open]");
        if (gro && !gro.disabled) { renderGrammar(); return; }
        if (t.closest("[data-gram-back]")) {
          erGramStopTimer();
          erGramView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-gram-start]")) { erGramStart(); return; }
        if (t.closest("[data-gram-stop]")) { erGramFinish(); return; }
        if (t.closest("[data-gram-next]") && erGramView.running) {
          erGramNewQuestion();
          renderGrammar(true);
          return;
        }
        if (t.closest("[data-gram-skip]") && erGramView.running &&
            erGramView.picked === -1) {
          erGramView.picked = -2;
          erGramView.skipped++;
          erGramRecord(false);
          renderGrammar(true);
          return;
        }
        var gop = t.closest("[data-gram-opt]");
        if (gop && erGramView.running && erGramView.picked === -1) {
          var gi = +gop.getAttribute("data-gram-opt");
          erGramView.picked = gi;
          if (gi === erGramView.q.ans) erGramView.score++;
          else erGramView.wrong++;
          erGramRecord(gi === erGramView.q.ans);
          renderGrammar(true);
          return;
        }
        var gch = t.closest("[data-gram-chip]");
        if (gch && !erGramView.running) {
          var gp = (gch.getAttribute("data-gram-chip") || "").split(":");
          if (gp.length >= 2) {
            var gv = gp.slice(1).join(":");
            erGramView[gp[0]] = gp[0] === "dur" ? +gv : gv;
            erGramView.finished = false;
            renderGrammar(true);
          }
          return;
        }
        var mao = t.closest("[data-math-open]");
        if (mao && !mao.disabled) { renderMaths(); return; }
        if (t.closest("[data-math-back]")) {
          erMathStopTimer();
          erMathView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-math-start]")) { erMathStart(); return; }
        if (t.closest("[data-math-stop]")) { erMathFinish(); return; }
        if (t.closest("[data-math-next]") && erMathView.running) {
          erMathNewQuestion();
          renderMaths(true);
          return;
        }
        if (t.closest("[data-math-skip]") && erMathView.running &&
            erMathView.picked === -1) {
          erMathView.picked = -2;
          erMathView.skipped++;
          erMathRecord(false);
          renderMaths(true);
          return;
        }
        var mop = t.closest("[data-math-opt]");
        if (mop && erMathView.running && erMathView.picked === -1) {
          var mi = +mop.getAttribute("data-math-opt");
          erMathView.picked = mi;
          if (mi === erMathView.q.ans) erMathView.score++;
          else erMathView.wrong++;
          erMathRecord(mi === erMathView.q.ans);
          renderMaths(true);
          return;
        }
        var mch = t.closest("[data-math-chip]");
        if (mch && !erMathView.running) {
          var mp = (mch.getAttribute("data-math-chip") || "").split(":");
          if (mp.length >= 2) {
            var mv = mp.slice(1).join(":");
            erMathView[mp[0]] = mp[0] === "dur" ? +mv : mv;
            erMathView.finished = false;
            renderMaths(true);
          }
          return;
        }
        var reo = t.closest("[data-reason-open]");
        if (reo && !reo.disabled) { renderReasoning(); return; }
        if (t.closest("[data-reason-back]")) {
          erReasonStopTimer();
          erReasonView.running = false;
          renderHome();
          return;
        }
        if (t.closest("[data-reason-start]")) { erReasonStart(); return; }
        if (t.closest("[data-reason-stop]")) { erReasonFinish(); return; }
        if (t.closest("[data-reason-next]") && erReasonView.running) {
          erReasonNewQuestion();
          renderReasoning(true);
          return;
        }
        if (t.closest("[data-reason-skip]") && erReasonView.running &&
            erReasonView.picked === -1) {
          erReasonView.picked = -2;
          erReasonView.skipped++;
          erReasonRecord(false);
          renderReasoning(true);
          return;
        }
        var rop = t.closest("[data-reason-opt]");
        if (rop && erReasonView.running && erReasonView.picked === -1) {
          var ri = +rop.getAttribute("data-reason-opt");
          erReasonView.picked = ri;
          if (ri === erReasonView.q.ans) erReasonView.score++;
          else erReasonView.wrong++;
          erReasonRecord(ri === erReasonView.q.ans);
          renderReasoning(true);
          return;
        }
        var rch = t.closest("[data-reason-chip]");
        if (rch && !erReasonView.running) {
          var rp = (rch.getAttribute("data-reason-chip") || "").split(":");
          if (rp.length >= 2) {
            var rv = rp.slice(1).join(":");
            erReasonView[rp[0]] = rp[0] === "dur" ? +rv : rv;
            erReasonView.finished = false;
            renderReasoning(true);
          }
          return;
        }
        var nto = t.closest("[data-notes-open]");
        if (nto && !nto.disabled) { renderNotes(); return; }
        if (t.closest("[data-notes-back]")) { renderHome(); return; }
        if (t.closest("[data-notes-all]")) { erNoteView.only = -1; renderNotes(); return; }
        if (t.closest("[data-notes-random]")) { erNoteRandom(); return; }
        if (t.closest("[data-notes-print]")) { try { window.print(); } catch (e) {} return; }
        var nch = t.closest("[data-note-chip]");
        if (nch) {
          var np = (nch.getAttribute("data-note-chip") || "").split(":");
          if (np.length >= 2) {
            erNoteView[np[0]] = np.slice(1).join(":");
            erNoteView.only = -1;
            renderNotes(true);
          }
          return;
        }
        var ndn = t.closest("[data-note-done]");
        if (ndn && !ndn.disabled) { erNoteToggle(+ndn.getAttribute("data-note-done")); return; }
        var ncp = t.closest("[data-note-copy]");
        if (ncp && !ncp.disabled) { erNoteCopy(+ncp.getAttribute("data-note-copy"), ncp); return; }
        var syo = t.closest("[data-syllabus-open]");
        if (syo && !syo.disabled) { renderSyllabus(); return; }
        if (t.closest("[data-syl-back]")) { renderHome(); return; }
        var syf = t.closest("[data-syl-filter]");
        if (syf) { erSylView.filter = +syf.getAttribute("data-syl-filter"); renderSyllabus(true); return; }
        var syc = t.closest("[data-syl-cycle]");
        if (syc && !syc.disabled) { sylCycle(syc.getAttribute("data-syl-cycle"), syc.getAttribute("data-syl-ch")); return; }
        var syt = t.closest("[data-syl-test]");
        if (syt && !syt.disabled) { sylStartTest(syt.getAttribute("data-syl-test"), syt.getAttribute("data-syl-ch")); return; }
        var dq = t.closest("[data-daily]");
        if (dq && !dq.disabled) { if (erLoggedIn) enterFullScreenAuto(); startDailyQuiz(); return; }
        var bf = t.closest("[data-bm-flash]");
        if (bf && !bf.disabled) { erFlashStart(bf.getAttribute("data-bm-flash") || null); return; }
        if (t.closest("[data-flash-show]")) { if (erFlash) { erFlash.shown = true; erFlashRender(); } return; }
        var fr = t.closest("[data-flash-rate]");
        if (fr) { erFlashRate(fr.getAttribute("data-flash-rate") === "1"); return; }
        if (t.closest("[data-flash-again]")) { if (erFlash && erFlash.again.length) { erFlash = { cards: erFlashShuffle(erFlash.again.slice()), i: 0, shown: false, known: 0, again: [] }; erFlashRender(); } return; }
        if (t.closest("[data-flash-close]")) { erFlashClose(); return; }
        var bd = t.closest("[data-bm-drill]");
        if (bd && !bd.disabled) { if (erLoggedIn) enterFullScreenAuto(); startBookmarkDrill(bd.getAttribute("data-bm-drill")); return; }
        var bds = t.closest("[data-bm-sec-drill]");
        if (bds && !bds.disabled) { if (erLoggedIn) enterFullScreenAuto(); startBookmarkDrillSection(bds.getAttribute("data-bm-sec-drill"), decodeURIComponent(bds.getAttribute("data-bm-sec") || "")); return; }
        var bch = t.closest("[data-bm-ch-drill]");
        if (bch && !bch.disabled) { if (erLoggedIn) enterFullScreenAuto(); startBookmarkDrillChapter(bch.getAttribute("data-bm-ch-drill")); return; }
        var rpo = t.closest("[data-report-open]");
        if (rpo && !rpo.disabled) { var rp = rpo.getAttribute("data-report-open").split("|"); reportsOpen(rp[0], parseInt(rp[1], 10)); return; }
        var rpr = t.closest("[data-report-remove]");
        if (rpr && !rpr.disabled) { var rr = rpr.getAttribute("data-report-remove").split("|"); reportsRemove(rr[0], parseInt(rr[1], 10)); renderHome(); return; }
        var rpc = t.closest("[data-report-copy]");
        if (rpc && !rpc.disabled) { reportsCopy(rpc); return; }
        var rpcl = t.closest("[data-report-clear]");
        if (rpcl && !rpcl.disabled) { reportsClearAll(); renderHome(); return; }
        var md = t.closest("[data-mist-drill]");
        if (md && !md.disabled) { if (erLoggedIn) enterFullScreenAuto(); startMistakeDrill(md.getAttribute("data-mist-drill"), false); return; }
        var mdu = t.closest("[data-mist-due]");
        if (mdu && !mdu.disabled) { if (erLoggedIn) enterFullScreenAuto(); startMistakeDrill(null, true); return; }
        var mc = t.closest("[data-mist-clear]");
        if (mc && !mc.disabled) { mistClearPaper(mc.getAttribute("data-mist-clear")); return; }
        var mwd = t.closest("[data-mist-why-drill]");
        if (mwd && !mwd.disabled) { if (erLoggedIn) enterFullScreenAuto(); startMistakeWhyDrill(mwd.getAttribute("data-mist-why-drill")); return; }
        var bsh = t.closest("[data-badge-share]");
        if (bsh && !bsh.disabled && typeof erBadgeShareText === "function") {
          var txt = erBadgeShareText();
          var doneShare = function () {
            var oldTxt = bsh.textContent;
            bsh.textContent = "✓ Copy हो गया";
            setTimeout(function () { bsh.textContent = oldTxt; }, 2000);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(doneShare, function () {});
          } else {
            var ta = document.createElement("textarea");
            ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); doneShare(); } catch (e) {}
            ta.remove();
          }
          return;
        }
        var rmt = t.closest("[data-reminder-toggle]");
        if (rmt && !rmt.disabled && typeof erReminderToggle === "function") {
          erReminderToggle(); return;
        }
        var rmtest = t.closest("[data-reminder-test]");
        if (rmtest && !rmtest.disabled && typeof erReminderFire === "function") {
          erReminderFire(true); return;
        }
        var ekItem = t.closest("[data-examkit-item]");
        if (ekItem && typeof erExamKitToggle === "function") {
          erExamKitToggle(ekItem.getAttribute("data-examkit-item"), ekItem.checked); return;
        }
        var ekCalc = t.closest("[data-examkit-calc]");
        if (ekCalc && !ekCalc.disabled && typeof erExamKitCalc === "function") {
          erExamKitCalc(); return;
        }
        var ekReset = t.closest("[data-examkit-reset]");
        if (ekReset && !ekReset.disabled && typeof erExamKitReset === "function") {
          erExamKitReset(); return;
        }
        var ttSave = t.closest("[data-tt-save]");
        if (ttSave && !ttSave.disabled &&
            typeof erTimetableSaveFromForm === "function") {
          erTimetableSaveFromForm(); return;
        }
        var ttPreset = t.closest("[data-tt-preset]");
        if (ttPreset && !ttPreset.disabled &&
            typeof erTimetablePreset === "function") {
          erTimetablePreset(); return;
        }
        var ttClear = t.closest("[data-tt-clear]");
        if (ttClear && !ttClear.disabled &&
            typeof erTimetableClear === "function") {
          erTimetableClear(); return;
        }

        var tblTab = t.closest("[data-tbl-tab]");
        if (tblTab && !tblTab.disabled &&
            typeof erTblState === "function") {
          erTblState().tab = tblTab.getAttribute("data-tbl-tab");
          erTblState().quiz = null;
          erTablesRefresh(); return;
        }
        var tblStart = t.closest("[data-tbl-quiz-start]");
        if (tblStart && !tblStart.disabled &&
            typeof erTablesQuizStart === "function") {
          erTablesQuizStart(); return;
        }
        var tblOpt = t.closest("[data-tbl-opt]");
        if (tblOpt && !tblOpt.disabled &&
            typeof erTablesQuizAnswer === "function") {
          erTablesQuizAnswer(tblOpt.getAttribute("data-tbl-opt")); return;
        }
        var tblStop = t.closest("[data-tbl-quiz-stop]");
        if (tblStop && !tblStop.disabled &&
            typeof erTablesQuizStop === "function") {
          erTablesQuizStop(); return;
        }
        var fmlTab = t.closest("[data-fml-tab]");
        if (fmlTab && !fmlTab.disabled &&
            typeof erFmlState === "function") {
          erFmlState().tab = fmlTab.getAttribute("data-fml-tab");
          erFmlState().quiz = null;
          erFormulaRefresh(); return;
        }
        var fmlStart = t.closest("[data-fml-quiz-start]");
        if (fmlStart && !fmlStart.disabled &&
            typeof erFormulaQuizStart === "function") {
          erFormulaQuizStart(); return;
        }
        var fmlOpt = t.closest("[data-fml-opt]");
        if (fmlOpt && !fmlOpt.disabled &&
            typeof erFormulaQuizAnswer === "function") {
          erFormulaQuizAnswer(fmlOpt.getAttribute("data-fml-opt")); return;
        }
        var fmlStop = t.closest("[data-fml-quiz-stop]");
        if (fmlStop && !fmlStop.disabled &&
            typeof erFormulaQuizStop === "function") {
          erFormulaQuizStop(); return;
        }

        var idmTab = t.closest("[data-idm-tab]");
        if (idmTab && !idmTab.disabled &&
            typeof erIdmState === "function") {
          erIdmState().tab = idmTab.getAttribute("data-idm-tab");
          erIdmState().quiz = null;
          erIdiomRefresh(); return;
        }
        var idmStart = t.closest("[data-idm-quiz-start]");
        if (idmStart && !idmStart.disabled &&
            typeof erIdiomQuizStart === "function") {
          erIdiomQuizStart(); return;
        }
        var idmOpt = t.closest("[data-idm-opt]");
        if (idmOpt && !idmOpt.disabled &&
            typeof erIdiomQuizAnswer === "function") {
          erIdiomQuizAnswer(idmOpt.getAttribute("data-idm-opt")); return;
        }
        var idmStop = t.closest("[data-idm-quiz-stop]");
        if (idmStop && !idmStop.disabled &&
            typeof erIdiomQuizStop === "function") {
          erIdiomQuizStop(); return;
        }

        var wdTab = t.closest("[data-wd-tab]");
        if (wdTab && !wdTab.disabled &&
            typeof erSynState === "function") {
          erSynState().tab = wdTab.getAttribute("data-wd-tab");
          erSynState().quiz = null;
          erSynRefresh(); return;
        }
        var wdStart = t.closest("[data-wd-quiz-start]");
        if (wdStart && !wdStart.disabled &&
            typeof erSynQuizStart === "function") {
          erSynQuizStart(); return;
        }
        var wdOpt = t.closest("[data-wd-opt]");
        if (wdOpt && !wdOpt.disabled &&
            typeof erSynQuizAnswer === "function") {
          erSynQuizAnswer(wdOpt.getAttribute("data-wd-opt")); return;
        }
        var wdStop = t.closest("[data-wd-quiz-stop]");
        if (wdStop && !wdStop.disabled &&
            typeof erSynQuizStop === "function") {
          erSynQuizStop(); return;
        }

        var ssTab = t.closest("[data-ss-tab]");
        if (ssTab && !ssTab.disabled &&
            typeof erSsState === "function") {
          erSsState().tab = ssTab.getAttribute("data-ss-tab");
          erSsState().quiz = null;
          erSsRefresh(); return;
        }
        var ssStart = t.closest("[data-ss-quiz-start]");
        if (ssStart && !ssStart.disabled &&
            typeof erSsQuizStart === "function") {
          erSsQuizStart(); return;
        }
        var ssOpt = t.closest("[data-ss-opt]");
        if (ssOpt && !ssOpt.disabled &&
            typeof erSsQuizAnswer === "function") {
          erSsQuizAnswer(ssOpt.getAttribute("data-ss-opt")); return;
        }
        var ssStop = t.closest("[data-ss-quiz-stop]");
        if (ssStop && !ssStop.disabled &&
            typeof erSsQuizStop === "function") {
          erSsQuizStop(); return;
        }
        var upTab = t.closest("[data-up-tab]");
        if (upTab && !upTab.disabled &&
            typeof erUpState === "function") {
          erUpState().tab = upTab.getAttribute("data-up-tab");
          erUpState().quiz = null;
          erUpRefresh(); return;
        }
        var upStart = t.closest("[data-up-quiz-start]");
        if (upStart && !upStart.disabled &&
            typeof erUpQuizStart === "function") {
          erUpQuizStart(); return;
        }
        var upOpt = t.closest("[data-up-opt]");
        if (upOpt && !upOpt.disabled &&
            typeof erUpQuizAnswer === "function") {
          erUpQuizAnswer(upOpt.getAttribute("data-up-opt")); return;
        }
        var upStop = t.closest("[data-up-quiz-stop]");
        if (upStop && !upStop.disabled &&
            typeof erUpQuizStop === "function") {
          erUpQuizStop(); return;
        }
        var chemTab = t.closest("[data-chem-tab]");
        if (chemTab && !chemTab.disabled &&
            typeof erChemState === "function") {
          erChemState().tab = chemTab.getAttribute("data-chem-tab");
          erChemState().quiz = null;
          erChemRefresh(); return;
        }
        var chemStart = t.closest("[data-chem-quiz-start]");
        if (chemStart && !chemStart.disabled &&
            typeof erChemQuizStart === "function") {
          erChemQuizStart(); return;
        }
        var chemOpt = t.closest("[data-chem-opt]");
        if (chemOpt && !chemOpt.disabled &&
            typeof erChemQuizAnswer === "function") {
          erChemQuizAnswer(chemOpt.getAttribute("data-chem-opt")); return;
        }
        var chemStop = t.closest("[data-chem-quiz-stop]");
        if (chemStop && !chemStop.disabled &&
            typeof erChemQuizStop === "function") {
          erChemQuizStop(); return;
        }
        var physTab = t.closest("[data-phys-tab]");
        if (physTab && !physTab.disabled &&
            typeof erPhysState === "function") {
          erPhysState().tab = physTab.getAttribute("data-phys-tab");
          erPhysState().quiz = null;
          erPhysRefresh(); return;
        }
        var physStart = t.closest("[data-phys-quiz-start]");
        if (physStart && !physStart.disabled &&
            typeof erPhysQuizStart === "function") {
          erPhysQuizStart(); return;
        }
        var physOpt = t.closest("[data-phys-opt]");
        if (physOpt && !physOpt.disabled &&
            typeof erPhysQuizAnswer === "function") {
          erPhysQuizAnswer(physOpt.getAttribute("data-phys-opt")); return;
        }
        var physStop = t.closest("[data-phys-quiz-stop]");
        if (physStop && !physStop.disabled &&
            typeof erPhysQuizStop === "function") {
          erPhysQuizStop(); return;
        }
        var bioTab = t.closest("[data-bio-tab]");
        if (bioTab && !bioTab.disabled &&
            typeof erBioState === "function") {
          erBioState().tab = bioTab.getAttribute("data-bio-tab");
          erBioState().quiz = null;
          erBioRefresh(); return;
        }
        var bioStart = t.closest("[data-bio-quiz-start]");
        if (bioStart && !bioStart.disabled &&
            typeof erBioQuizStart === "function") {
          erBioQuizStart(); return;
        }
        var bioOpt = t.closest("[data-bio-opt]");
        if (bioOpt && !bioOpt.disabled &&
            typeof erBioQuizAnswer === "function") {
          erBioQuizAnswer(bioOpt.getAttribute("data-bio-opt")); return;
        }
        var bioStop = t.closest("[data-bio-quiz-stop]");
        if (bioStop && !bioStop.disabled &&
            typeof erBioQuizStop === "function") {
          erBioQuizStop(); return;
        }
        var geoTab = t.closest("[data-geo-tab]");
        if (geoTab && !geoTab.disabled &&
            typeof erGeoState === "function") {
          erGeoState().tab = geoTab.getAttribute("data-geo-tab");
          erGeoState().quiz = null;
          erGeoRefresh(); return;
        }
        var geoStart = t.closest("[data-geo-quiz-start]");
        if (geoStart && !geoStart.disabled &&
            typeof erGeoQuizStart === "function") {
          erGeoQuizStart(); return;
        }
        var geoOpt = t.closest("[data-geo-opt]");
        if (geoOpt && !geoOpt.disabled &&
            typeof erGeoQuizAnswer === "function") {
          erGeoQuizAnswer(geoOpt.getAttribute("data-geo-opt")); return;
        }
        var geoStop = t.closest("[data-geo-quiz-stop]");
        if (geoStop && !geoStop.disabled &&
            typeof erGeoQuizStop === "function") {
          erGeoQuizStop(); return;
        }
        var histTab = t.closest("[data-hist-tab]");
        if (histTab && !histTab.disabled &&
            typeof erHistState === "function") {
          erHistState().tab = histTab.getAttribute("data-hist-tab");
          erHistState().quiz = null;
          erHistRefresh(); return;
        }
        var histStart = t.closest("[data-hist-quiz-start]");
        if (histStart && !histStart.disabled &&
            typeof erHistQuizStart === "function") {
          erHistQuizStart(); return;
        }
        var histOpt = t.closest("[data-hist-opt]");
        if (histOpt && !histOpt.disabled &&
            typeof erHistQuizAnswer === "function") {
          erHistQuizAnswer(histOpt.getAttribute("data-hist-opt")); return;
        }
        var histStop = t.closest("[data-hist-quiz-stop]");
        if (histStop && !histStop.disabled &&
            typeof erHistQuizStop === "function") {
          erHistQuizStop(); return;
        }
        var polTab = t.closest("[data-pol-tab]");
        if (polTab && !polTab.disabled &&
            typeof erPolState === "function") {
          erPolState().tab = polTab.getAttribute("data-pol-tab");
          erPolState().quiz = null;
          erPolRefresh(); return;
        }
        var polStart = t.closest("[data-pol-quiz-start]");
        if (polStart && !polStart.disabled &&
            typeof erPolQuizStart === "function") {
          erPolQuizStart(); return;
        }
        var polOpt = t.closest("[data-pol-opt]");
        if (polOpt && !polOpt.disabled &&
            typeof erPolQuizAnswer === "function") {
          erPolQuizAnswer(polOpt.getAttribute("data-pol-opt")); return;
        }
        var polStop = t.closest("[data-pol-quiz-stop]");
        if (polStop && !polStop.disabled &&
            typeof erPolQuizStop === "function") {
          erPolQuizStop(); return;
        }
        var ecoTab = t.closest("[data-eco-tab]");
        if (ecoTab && !ecoTab.disabled &&
            typeof erEcoState === "function") {
          erEcoState().tab = ecoTab.getAttribute("data-eco-tab");
          erEcoState().quiz = null;
          erEcoRefresh(); return;
        }
        var ecoStart = t.closest("[data-eco-quiz-start]");
        if (ecoStart && !ecoStart.disabled &&
            typeof erEcoQuizStart === "function") {
          erEcoQuizStart(); return;
        }
        var ecoOpt = t.closest("[data-eco-opt]");
        if (ecoOpt && !ecoOpt.disabled &&
            typeof erEcoQuizAnswer === "function") {
          erEcoQuizAnswer(ecoOpt.getAttribute("data-eco-opt")); return;
        }
        var ecoStop = t.closest("[data-eco-quiz-stop]");
        if (ecoStop && !ecoStop.disabled &&
            typeof erEcoQuizStop === "function") {
          erEcoQuizStop(); return;
        }
        var sportTab = t.closest("[data-sport-tab]");
        if (sportTab && !sportTab.disabled &&
            typeof erSportState === "function") {
          erSportState().tab = sportTab.getAttribute("data-sport-tab");
          erSportState().quiz = null;
          erSportRefresh(); return;
        }
        var sportStart = t.closest("[data-sport-quiz-start]");
        if (sportStart && !sportStart.disabled &&
            typeof erSportQuizStart === "function") {
          erSportQuizStart(); return;
        }
        var sportOpt = t.closest("[data-sport-opt]");
        if (sportOpt && !sportOpt.disabled &&
            typeof erSportQuizAnswer === "function") {
          erSportQuizAnswer(sportOpt.getAttribute("data-sport-opt")); return;
        }
        var sportStop = t.closest("[data-sport-quiz-stop]");
        if (sportStop && !sportStop.disabled &&
            typeof erSportQuizStop === "function") {
          erSportQuizStop(); return;
        }
        var metalTab = t.closest("[data-metal-tab]");
        if (metalTab && !metalTab.disabled &&
            typeof erMetalState === "function") {
          erMetalState().tab = metalTab.getAttribute("data-metal-tab");
          erMetalState().quiz = null;
          erMetalRefresh(); return;
        }
        var metalStart = t.closest("[data-metal-quiz-start]");
        if (metalStart && !metalStart.disabled &&
            typeof erMetalQuizStart === "function") {
          erMetalQuizStart(); return;
        }
        var metalOpt = t.closest("[data-metal-opt]");
        if (metalOpt && !metalOpt.disabled &&
            typeof erMetalQuizAnswer === "function") {
          erMetalQuizAnswer(metalOpt.getAttribute("data-metal-opt")); return;
        }
        var metalStop = t.closest("[data-metal-quiz-stop]");
        if (metalStop && !metalStop.disabled &&
            typeof erMetalQuizStop === "function") {
          erMetalQuizStop(); return;
        }
        var riverTab = t.closest("[data-river-tab]");
        if (riverTab && !riverTab.disabled &&
            typeof erRiverState === "function") {
          erRiverState().tab = riverTab.getAttribute("data-river-tab");
          erRiverState().quiz = null;
          erRiverRefresh(); return;
        }
        var riverStart = t.closest("[data-river-quiz-start]");
        if (riverStart && !riverStart.disabled &&
            typeof erRiverQuizStart === "function") {
          erRiverQuizStart(); return;
        }
        var riverOpt = t.closest("[data-river-opt]");
        if (riverOpt && !riverOpt.disabled &&
            typeof erRiverQuizAnswer === "function") {
          erRiverQuizAnswer(riverOpt.getAttribute("data-river-opt")); return;
        }
        var riverStop = t.closest("[data-river-quiz-stop]");
        if (riverStop && !riverStop.disabled &&
            typeof erRiverQuizStop === "function") {
          erRiverQuizStop(); return;
        }
        var awardTab = t.closest("[data-award-tab]");
        if (awardTab && !awardTab.disabled &&
            typeof erAwardState === "function") {
          erAwardState().tab = awardTab.getAttribute("data-award-tab");
          erAwardState().quiz = null;
          erAwardRefresh(); return;
        }
        var awardStart = t.closest("[data-award-quiz-start]");
        if (awardStart && !awardStart.disabled &&
            typeof erAwardQuizStart === "function") {
          erAwardQuizStart(); return;
        }
        var awardOpt = t.closest("[data-award-opt]");
        if (awardOpt && !awardOpt.disabled &&
            typeof erAwardQuizAnswer === "function") {
          erAwardQuizAnswer(awardOpt.getAttribute("data-award-opt")); return;
        }
        var awardStop = t.closest("[data-award-quiz-stop]");
        if (awardStop && !awardStop.disabled &&
            typeof erAwardQuizStop === "function") {
          erAwardQuizStop(); return;
        }
        var authorTab = t.closest("[data-author-tab]");
        if (authorTab && !authorTab.disabled &&
            typeof erAuthorState === "function") {
          erAuthorState().tab = authorTab.getAttribute("data-author-tab");
          erAuthorState().quiz = null;
          erAuthorRefresh(); return;
        }
        var authorStart = t.closest("[data-author-quiz-start]");
        if (authorStart && !authorStart.disabled &&
            typeof erAuthorQuizStart === "function") {
          erAuthorQuizStart(); return;
        }
        var authorOpt = t.closest("[data-author-opt]");
        if (authorOpt && !authorOpt.disabled &&
            typeof erAuthorQuizAnswer === "function") {
          erAuthorQuizAnswer(authorOpt.getAttribute("data-author-opt")); return;
        }
        var authorStop = t.closest("[data-author-quiz-stop]");
        if (authorStop && !authorStop.disabled &&
            typeof erAuthorQuizStop === "function") {
          erAuthorQuizStop(); return;
        }
        var transportTab = t.closest("[data-transport-tab]");
        if (transportTab && !transportTab.disabled &&
            typeof erTransportState === "function") {
          erTransportState().tab = transportTab.getAttribute("data-transport-tab");
          erTransportState().quiz = null;
          erTransportRefresh(); return;
        }
        var transportStart = t.closest("[data-transport-quiz-start]");
        if (transportStart && !transportStart.disabled &&
            typeof erTransportQuizStart === "function") {
          erTransportQuizStart(); return;
        }
        var transportOpt = t.closest("[data-transport-opt]");
        if (transportOpt && !transportOpt.disabled &&
            typeof erTransportQuizAnswer === "function") {
          erTransportQuizAnswer(transportOpt.getAttribute("data-transport-opt")); return;
        }
        var transportStop = t.closest("[data-transport-quiz-stop]");
        if (transportStop && !transportStop.disabled &&
            typeof erTransportQuizStop === "function") {
          erTransportQuizStop(); return;
        }
        var energyTab = t.closest("[data-energy-tab]");
        if (energyTab && !energyTab.disabled &&
            typeof erEnergyState === "function") {
          erEnergyState().tab = energyTab.getAttribute("data-energy-tab");
          erEnergyState().quiz = null;
          erEnergyRefresh(); return;
        }
        var energyStart = t.closest("[data-energy-quiz-start]");
        if (energyStart && !energyStart.disabled &&
            typeof erEnergyQuizStart === "function") {
          erEnergyQuizStart(); return;
        }
        var energyOpt = t.closest("[data-energy-opt]");
        if (energyOpt && !energyOpt.disabled &&
            typeof erEnergyQuizAnswer === "function") {
          erEnergyQuizAnswer(energyOpt.getAttribute("data-energy-opt")); return;
        }
        var energyStop = t.closest("[data-energy-quiz-stop]");
        if (energyStop && !energyStop.disabled &&
            typeof erEnergyQuizStop === "function") {
          erEnergyQuizStop(); return;
        }
        var agriTab = t.closest("[data-agri-tab]");
        if (agriTab && !agriTab.disabled &&
            typeof erAgriState === "function") {
          erAgriState().tab = agriTab.getAttribute("data-agri-tab");
          erAgriState().quiz = null;
          erAgriRefresh(); return;
        }
        var agriStart = t.closest("[data-agri-quiz-start]");
        if (agriStart && !agriStart.disabled &&
            typeof erAgriQuizStart === "function") {
          erAgriQuizStart(); return;
        }
        var agriOpt = t.closest("[data-agri-opt]");
        if (agriOpt && !agriOpt.disabled &&
            typeof erAgriQuizAnswer === "function") {
          erAgriQuizAnswer(agriOpt.getAttribute("data-agri-opt")); return;
        }
        var agriStop = t.closest("[data-agri-quiz-stop]");
        if (agriStop && !agriStop.disabled &&
            typeof erAgriQuizStop === "function") {
          erAgriQuizStop(); return;
        }
        var commTab = t.closest("[data-comm-tab]");
        if (commTab && !commTab.disabled &&
            typeof erCommState === "function") {
          erCommState().tab = commTab.getAttribute("data-comm-tab");
          erCommState().quiz = null;
          erCommRefresh(); return;
        }
        var commStart = t.closest("[data-comm-quiz-start]");
        if (commStart && !commStart.disabled &&
            typeof erCommQuizStart === "function") {
          erCommQuizStart(); return;
        }
        var commOpt = t.closest("[data-comm-opt]");
        if (commOpt && !commOpt.disabled &&
            typeof erCommQuizAnswer === "function") {
          erCommQuizAnswer(commOpt.getAttribute("data-comm-opt")); return;
        }
        var commStop = t.closest("[data-comm-quiz-stop]");
        if (commStop && !commStop.disabled &&
            typeof erCommQuizStop === "function") {
          erCommQuizStop(); return;
        }
        var spaceTab = t.closest("[data-space-tab]");
        if (spaceTab && !spaceTab.disabled &&
            typeof erSpaceState === "function") {
          erSpaceState().tab = spaceTab.getAttribute("data-space-tab");
          erSpaceState().quiz = null;
          erSpaceRefresh(); return;
        }
        var spaceStart = t.closest("[data-space-quiz-start]");
        if (spaceStart && !spaceStart.disabled &&
            typeof erSpaceQuizStart === "function") {
          erSpaceQuizStart(); return;
        }
        var spaceOpt = t.closest("[data-space-opt]");
        if (spaceOpt && !spaceOpt.disabled &&
            typeof erSpaceQuizAnswer === "function") {
          erSpaceQuizAnswer(spaceOpt.getAttribute("data-space-opt")); return;
        }
        var spaceStop = t.closest("[data-space-quiz-stop]");
        if (spaceStop && !spaceStop.disabled &&
            typeof erSpaceQuizStop === "function") {
          erSpaceQuizStop(); return;
        }
        var defTab = t.closest("[data-def-tab]");
        if (defTab && !defTab.disabled &&
            typeof erDefState === "function") {
          erDefState().tab = defTab.getAttribute("data-def-tab");
          erDefState().quiz = null;
          erDefRefresh(); return;
        }
        var defStart = t.closest("[data-def-quiz-start]");
        if (defStart && !defStart.disabled &&
            typeof erDefQuizStart === "function") {
          erDefQuizStart(); return;
        }
        var defOpt = t.closest("[data-def-opt]");
        if (defOpt && !defOpt.disabled &&
            typeof erDefQuizAnswer === "function") {
          erDefQuizAnswer(defOpt.getAttribute("data-def-opt")); return;
        }
        var defStop = t.closest("[data-def-quiz-stop]");
        if (defStop && !defStop.disabled &&
            typeof erDefQuizStop === "function") {
          erDefQuizStop(); return;
        }
        var cenTab = t.closest("[data-cen-tab]");
        if (cenTab && !cenTab.disabled &&
            typeof erCenState === "function") {
          erCenState().tab = cenTab.getAttribute("data-cen-tab");
          erCenState().quiz = null;
          erCenRefresh(); return;
        }
        var cenStart = t.closest("[data-cen-quiz-start]");
        if (cenStart && !cenStart.disabled &&
            typeof erCenQuizStart === "function") {
          erCenQuizStart(); return;
        }
        var cenOpt = t.closest("[data-cen-opt]");
        if (cenOpt && !cenOpt.disabled &&
            typeof erCenQuizAnswer === "function") {
          erCenQuizAnswer(cenOpt.getAttribute("data-cen-opt")); return;
        }
        var cenStop = t.closest("[data-cen-quiz-stop]");
        if (cenStop && !cenStop.disabled &&
            typeof erCenQuizStop === "function") {
          erCenQuizStop(); return;
        }
        var envTab = t.closest("[data-env-tab]");
        if (envTab && !envTab.disabled &&
            typeof erEnvState === "function") {
          erEnvState().tab = envTab.getAttribute("data-env-tab");
          erEnvState().quiz = null;
          erEnvRefresh(); return;
        }
        var envStart = t.closest("[data-env-quiz-start]");
        if (envStart && !envStart.disabled &&
            typeof erEnvQuizStart === "function") {
          erEnvQuizStart(); return;
        }
        var envOpt = t.closest("[data-env-opt]");
        if (envOpt && !envOpt.disabled &&
            typeof erEnvQuizAnswer === "function") {
          erEnvQuizAnswer(envOpt.getAttribute("data-env-opt")); return;
        }
        var envStop = t.closest("[data-env-quiz-stop]");
        if (envStop && !envStop.disabled &&
            typeof erEnvQuizStop === "function") {
          erEnvQuizStop(); return;
        }
        var agrTab = t.closest("[data-agr-tab]");
        if (agrTab && !agrTab.disabled &&
            typeof erAgrState === "function") {
          erAgrState().tab = agrTab.getAttribute("data-agr-tab");
          erAgrState().quiz = null;
          erAgrRefresh(); return;
        }
        var agrStart = t.closest("[data-agr-quiz-start]");
        if (agrStart && !agrStart.disabled &&
            typeof erAgrQuizStart === "function") {
          erAgrQuizStart(); return;
        }
        var agrOpt = t.closest("[data-agr-opt]");
        if (agrOpt && !agrOpt.disabled &&
            typeof erAgrQuizAnswer === "function") {
          erAgrQuizAnswer(agrOpt.getAttribute("data-agr-opt")); return;
        }
        var agrStop = t.closest("[data-agr-quiz-stop]");
        if (agrStop && !agrStop.disabled &&
            typeof erAgrQuizStop === "function") {
          erAgrQuizStop(); return;
        }
        var artTab = t.closest("[data-art-tab]");
        if (artTab && !artTab.disabled &&
            typeof erArtState === "function") {
          erArtState().tab = artTab.getAttribute("data-art-tab");
          erArtState().quiz = null;
          erArtRefresh(); return;
        }
        var artStart = t.closest("[data-art-quiz-start]");
        if (artStart && !artStart.disabled &&
            typeof erArtQuizStart === "function") {
          erArtQuizStart(); return;
        }
        var artOpt = t.closest("[data-art-opt]");
        if (artOpt && !artOpt.disabled &&
            typeof erArtQuizAnswer === "function") {
          erArtQuizAnswer(artOpt.getAttribute("data-art-opt")); return;
        }
        var artStop = t.closest("[data-art-quiz-stop]");
        if (artStop && !artStop.disabled &&
            typeof erArtQuizStop === "function") {
          erArtQuizStop(); return;
        }
        var wldTab = t.closest("[data-wld-tab]");
        if (wldTab && !wldTab.disabled &&
            typeof erWldState === "function") {
          erWldState().tab = wldTab.getAttribute("data-wld-tab");
          erWldState().quiz = null;
          erWldRefresh(); return;
        }
        var wldStart = t.closest("[data-wld-quiz-start]");
        if (wldStart && !wldStart.disabled &&
            typeof erWldQuizStart === "function") {
          erWldQuizStart(); return;
        }
        var wldOpt = t.closest("[data-wld-opt]");
        if (wldOpt && !wldOpt.disabled &&
            typeof erWldQuizAnswer === "function") {
          erWldQuizAnswer(wldOpt.getAttribute("data-wld-opt")); return;
        }
        var wldStop = t.closest("[data-wld-quiz-stop]");
        if (wldStop && !wldStop.disabled &&
            typeof erWldQuizStop === "function") {
          erWldQuizStop(); return;
        }
        var orgTab = t.closest("[data-org-tab]");
        if (orgTab && !orgTab.disabled &&
            typeof erOrgState === "function") {
          erOrgState().tab = orgTab.getAttribute("data-org-tab");
          erOrgState().quiz = null;
          erOrgRefresh(); return;
        }
        var orgStart = t.closest("[data-org-quiz-start]");
        if (orgStart && !orgStart.disabled &&
            typeof erOrgQuizStart === "function") {
          erOrgQuizStart(); return;
        }
        var orgOpt = t.closest("[data-org-opt]");
        if (orgOpt && !orgOpt.disabled &&
            typeof erOrgQuizAnswer === "function") {
          erOrgQuizAnswer(orgOpt.getAttribute("data-org-opt")); return;
        }
        var orgStop = t.closest("[data-org-quiz-stop]");
        if (orgStop && !orgStop.disabled &&
            typeof erOrgQuizStop === "function") {
          erOrgQuizStop(); return;
        }
        var mahaTab = t.closest("[data-maha-tab]");
        if (mahaTab && !mahaTab.disabled &&
            typeof erMahaState === "function") {
          erMahaState().tab = mahaTab.getAttribute("data-maha-tab");
          erMahaState().quiz = null;
          erMahaRefresh(); return;
        }
        var mahaStart = t.closest("[data-maha-quiz-start]");
        if (mahaStart && !mahaStart.disabled &&
            typeof erMahaQuizStart === "function") {
          erMahaQuizStart(); return;
        }
        var mahaOpt = t.closest("[data-maha-opt]");
        if (mahaOpt && !mahaOpt.disabled &&
            typeof erMahaQuizAnswer === "function") {
          erMahaQuizAnswer(mahaOpt.getAttribute("data-maha-opt")); return;
        }
        var mahaStop = t.closest("[data-maha-quiz-stop]");
        if (mahaStop && !mahaStop.disabled &&
            typeof erMahaQuizStop === "function") {
          erMahaQuizStop(); return;
        }
        var yojTab = t.closest("[data-yoj-tab]");
        if (yojTab && !yojTab.disabled &&
            typeof erYojState === "function") {
          erYojState().tab = yojTab.getAttribute("data-yoj-tab");
          erYojState().quiz = null;
          erYojRefresh(); return;
        }
        var yojStart = t.closest("[data-yoj-quiz-start]");
        if (yojStart && !yojStart.disabled &&
            typeof erYojQuizStart === "function") {
          erYojQuizStart(); return;
        }
        var yojOpt = t.closest("[data-yoj-opt]");
        if (yojOpt && !yojOpt.disabled &&
            typeof erYojQuizAnswer === "function") {
          erYojQuizAnswer(yojOpt.getAttribute("data-yoj-opt")); return;
        }
        var yojStop = t.closest("[data-yoj-quiz-stop]");
        if (yojStop && !yojStop.disabled &&
            typeof erYojQuizStop === "function") {
          erYojQuizStop(); return;
        }
        var dinTab = t.closest("[data-din-tab]");
        if (dinTab && !dinTab.disabled &&
            typeof erDinState === "function") {
          erDinState().tab = dinTab.getAttribute("data-din-tab");
          erDinState().quiz = null;
          erDinRefresh(); return;
        }
        var dinStart = t.closest("[data-din-quiz-start]");
        if (dinStart && !dinStart.disabled &&
            typeof erDinQuizStart === "function") {
          erDinQuizStart(); return;
        }
        var dinOpt = t.closest("[data-din-opt]");
        if (dinOpt && !dinOpt.disabled &&
            typeof erDinQuizAnswer === "function") {
          erDinQuizAnswer(dinOpt.getAttribute("data-din-opt")); return;
        }
        var dinStop = t.closest("[data-din-quiz-stop]");
        if (dinStop && !dinStop.disabled &&
            typeof erDinQuizStop === "function") {
          erDinQuizStop(); return;
        }
        var cmpTab = t.closest("[data-cmp-tab]");
        if (cmpTab && !cmpTab.disabled &&
            typeof erCmpState === "function") {
          erCmpState().tab = cmpTab.getAttribute("data-cmp-tab");
          erCmpState().quiz = null;
          erCmpRefresh(); return;
        }
        var cmpStart = t.closest("[data-cmp-quiz-start]");
        if (cmpStart && !cmpStart.disabled &&
            typeof erCmpQuizStart === "function") {
          erCmpQuizStart(); return;
        }
        var cmpOpt = t.closest("[data-cmp-opt]");
        if (cmpOpt && !cmpOpt.disabled &&
            typeof erCmpQuizAnswer === "function") {
          erCmpQuizAnswer(cmpOpt.getAttribute("data-cmp-opt")); return;
        }
        var cmpStop = t.closest("[data-cmp-quiz-stop]");
        if (cmpStop && !cmpStop.disabled &&
            typeof erCmpQuizStop === "function") {
          erCmpQuizStop(); return;
        }
        var railTab = t.closest("[data-rail-tab]");
        if (railTab && !railTab.disabled &&
            typeof erRailState === "function") {
          erRailState().tab = railTab.getAttribute("data-rail-tab");
          erRailState().quiz = null;
          erRailRefresh(); return;
        }
        var railStart = t.closest("[data-rail-quiz-start]");
        if (railStart && !railStart.disabled &&
            typeof erRailQuizStart === "function") {
          erRailQuizStart(); return;
        }
        var railOpt = t.closest("[data-rail-opt]");
        if (railOpt && !railOpt.disabled &&
            typeof erRailQuizAnswer === "function") {
          erRailQuizAnswer(railOpt.getAttribute("data-rail-opt")); return;
        }
        var railStop = t.closest("[data-rail-quiz-stop]");
        if (railStop && !railStop.disabled &&
            typeof erRailQuizStop === "function") {
          erRailQuizStop(); return;
        }
        var bankTab = t.closest("[data-bank-tab]");
        if (bankTab && !bankTab.disabled &&
            typeof erBankState === "function") {
          erBankState().tab = bankTab.getAttribute("data-bank-tab");
          erBankState().quiz = null;
          erBankRefresh(); return;
        }
        var bankStart = t.closest("[data-bank-quiz-start]");
        if (bankStart && !bankStart.disabled &&
            typeof erBankQuizStart === "function") {
          erBankQuizStart(); return;
        }
        var bankOpt = t.closest("[data-bank-opt]");
        if (bankOpt && !bankOpt.disabled &&
            typeof erBankQuizAnswer === "function") {
          erBankQuizAnswer(bankOpt.getAttribute("data-bank-opt")); return;
        }
        var bankStop = t.closest("[data-bank-quiz-stop]");
        if (bankStop && !bankStop.disabled &&
            typeof erBankQuizStop === "function") {
          erBankQuizStop(); return;
        }
        var invTab = t.closest("[data-inv-tab]");
        if (invTab && !invTab.disabled &&
            typeof erInvState === "function") {
          erInvState().tab = invTab.getAttribute("data-inv-tab");
          erInvState().quiz = null;
          erInvRefresh(); return;
        }
        var invStart = t.closest("[data-inv-quiz-start]");
        if (invStart && !invStart.disabled &&
            typeof erInvQuizStart === "function") {
          erInvQuizStart(); return;
        }
        var invOpt = t.closest("[data-inv-opt]");
        if (invOpt && !invOpt.disabled &&
            typeof erInvQuizAnswer === "function") {
          erInvQuizAnswer(invOpt.getAttribute("data-inv-opt")); return;
        }
        var invStop = t.closest("[data-inv-quiz-stop]");
        if (invStop && !invStop.disabled &&
            typeof erInvQuizStop === "function") {
          erInvQuizStop(); return;
        }
        var rasTab = t.closest("[data-ras-tab]");
        if (rasTab && !rasTab.disabled &&
            typeof erRasState === "function") {
          erRasState().tab = rasTab.getAttribute("data-ras-tab");
          erRasState().quiz = null;
          erRasRefresh(); return;
        }
        var rasStart = t.closest("[data-ras-quiz-start]");
        if (rasStart && !rasStart.disabled &&
            typeof erRasQuizStart === "function") {
          erRasQuizStart(); return;
        }
        var rasOpt = t.closest("[data-ras-opt]");
        if (rasOpt && !rasOpt.disabled &&
            typeof erRasQuizAnswer === "function") {
          erRasQuizAnswer(rasOpt.getAttribute("data-ras-opt")); return;
        }
        var rasStop = t.closest("[data-ras-quiz-stop]");
        if (rasStop && !rasStop.disabled &&
            typeof erRasQuizStop === "function") {
          erRasQuizStop(); return;
        }
        var parTab = t.closest("[data-par-tab]");
        if (parTab && !parTab.disabled &&
            typeof erParState === "function") {
          erParState().tab = parTab.getAttribute("data-par-tab");
          erParState().quiz = null;
          erParRefresh(); return;
        }
        var parStart = t.closest("[data-par-quiz-start]");
        if (parStart && !parStart.disabled &&
            typeof erParQuizStart === "function") {
          erParQuizStart(); return;
        }
        var parOpt = t.closest("[data-par-opt]");
        if (parOpt && !parOpt.disabled &&
            typeof erParQuizAnswer === "function") {
          erParQuizAnswer(parOpt.getAttribute("data-par-opt")); return;
        }
        var parStop = t.closest("[data-par-quiz-stop]");
        if (parStop && !parStop.disabled &&
            typeof erParQuizStop === "function") {
          erParQuizStop(); return;
        }
        var jheelTab = t.closest("[data-jheel-tab]");
        if (jheelTab && !jheelTab.disabled &&
            typeof erJheelState === "function") {
          erJheelState().tab = jheelTab.getAttribute("data-jheel-tab");
          erJheelState().quiz = null;
          erJheelRefresh(); return;
        }
        var jheelStart = t.closest("[data-jheel-quiz-start]");
        if (jheelStart && !jheelStart.disabled &&
            typeof erJheelQuizStart === "function") {
          erJheelQuizStart(); return;
        }
        var jheelOpt = t.closest("[data-jheel-opt]");
        if (jheelOpt && !jheelOpt.disabled &&
            typeof erJheelQuizAnswer === "function") {
          erJheelQuizAnswer(jheelOpt.getAttribute("data-jheel-opt")); return;
        }
        var jheelStop = t.closest("[data-jheel-quiz-stop]");
        if (jheelStop && !jheelStop.disabled &&
            typeof erJheelQuizStop === "function") {
          erJheelQuizStop(); return;
        }
        var vanTab = t.closest("[data-van-tab]");
        if (vanTab && !vanTab.disabled &&
            typeof erVanState === "function") {
          erVanState().tab = vanTab.getAttribute("data-van-tab");
          erVanState().quiz = null;
          erVanRefresh(); return;
        }
        var vanStart = t.closest("[data-van-quiz-start]");
        if (vanStart && !vanStart.disabled &&
            typeof erVanQuizStart === "function") {
          erVanQuizStart(); return;
        }
        var vanOpt = t.closest("[data-van-opt]");
        if (vanOpt && !vanOpt.disabled &&
            typeof erVanQuizAnswer === "function") {
          erVanQuizAnswer(vanOpt.getAttribute("data-van-opt")); return;
        }
        var vanStop = t.closest("[data-van-quiz-stop]");
        if (vanStop && !vanStop.disabled &&
            typeof erVanQuizStop === "function") {
          erVanQuizStop(); return;
        }
        var tyoharTab = t.closest("[data-tyohar-tab]");
        if (tyoharTab && !tyoharTab.disabled &&
            typeof erTyoharState === "function") {
          erTyoharState().tab = tyoharTab.getAttribute("data-tyohar-tab");
          erTyoharState().quiz = null;
          erTyoharRefresh(); return;
        }
        var tyoharStart = t.closest("[data-tyohar-quiz-start]");
        if (tyoharStart && !tyoharStart.disabled &&
            typeof erTyoharQuizStart === "function") {
          erTyoharQuizStart(); return;
        }
        var tyoharOpt = t.closest("[data-tyohar-opt]");
        if (tyoharOpt && !tyoharOpt.disabled &&
            typeof erTyoharQuizAnswer === "function") {
          erTyoharQuizAnswer(tyoharOpt.getAttribute("data-tyohar-opt")); return;
        }
        var tyoharStop = t.closest("[data-tyohar-quiz-stop]");
        if (tyoharStop && !tyoharStop.disabled &&
            typeof erTyoharQuizStop === "function") {
          erTyoharQuizStop(); return;
        }
        var bandhTab = t.closest("[data-bandh-tab]");
        if (bandhTab && !bandhTab.disabled &&
            typeof erBandhState === "function") {
          erBandhState().tab = bandhTab.getAttribute("data-bandh-tab");
          erBandhState().quiz = null;
          erBandhRefresh(); return;
        }
        var bandhStart = t.closest("[data-bandh-quiz-start]");
        if (bandhStart && !bandhStart.disabled &&
            typeof erBandhQuizStart === "function") {
          erBandhQuizStart(); return;
        }
        var bandhOpt = t.closest("[data-bandh-opt]");
        if (bandhOpt && !bandhOpt.disabled &&
            typeof erBandhQuizAnswer === "function") {
          erBandhQuizAnswer(bandhOpt.getAttribute("data-bandh-opt")); return;
        }
        var bandhStop = t.closest("[data-bandh-quiz-stop]");
        if (bandhStop && !bandhStop.disabled &&
            typeof erBandhQuizStop === "function") {
          erBandhQuizStop(); return;
        }
        var udyogTab = t.closest("[data-udyog-tab]");
        if (udyogTab && !udyogTab.disabled &&
            typeof erUdyogState === "function") {
          erUdyogState().tab = udyogTab.getAttribute("data-udyog-tab");
          erUdyogState().quiz = null;
          erUdyogRefresh(); return;
        }
        var udyogStart = t.closest("[data-udyog-quiz-start]");
        if (udyogStart && !udyogStart.disabled &&
            typeof erUdyogQuizStart === "function") {
          erUdyogQuizStart(); return;
        }
        var udyogOpt = t.closest("[data-udyog-opt]");
        if (udyogOpt && !udyogOpt.disabled &&
            typeof erUdyogQuizAnswer === "function") {
          erUdyogQuizAnswer(udyogOpt.getAttribute("data-udyog-opt")); return;
        }
        var udyogStop = t.closest("[data-udyog-quiz-stop]");
        if (udyogStop && !udyogStop.disabled &&
            typeof erUdyogQuizStop === "function") {
          erUdyogQuizStop(); return;
        }
        var mittiTab = t.closest("[data-mitti-tab]");
        if (mittiTab && !mittiTab.disabled &&
            typeof erMittiState === "function") {
          erMittiState().tab = mittiTab.getAttribute("data-mitti-tab");
          erMittiState().quiz = null;
          erMittiRefresh(); return;
        }
        var mittiStart = t.closest("[data-mitti-quiz-start]");
        if (mittiStart && !mittiStart.disabled &&
            typeof erMittiQuizStart === "function") {
          erMittiQuizStart(); return;
        }
        var mittiOpt = t.closest("[data-mitti-opt]");
        if (mittiOpt && !mittiOpt.disabled &&
            typeof erMittiQuizAnswer === "function") {
          erMittiQuizAnswer(mittiOpt.getAttribute("data-mitti-opt")); return;
        }
        var mittiStop = t.closest("[data-mitti-quiz-stop]");
        if (mittiStop && !mittiStop.disabled &&
            typeof erMittiQuizStop === "function") {
          erMittiQuizStop(); return;
        }
        var parvatTab = t.closest("[data-parvat-tab]");
        if (parvatTab && !parvatTab.disabled &&
            typeof erParvatState === "function") {
          erParvatState().tab = parvatTab.getAttribute("data-parvat-tab");
          erParvatState().quiz = null;
          erParvatRefresh(); return;
        }
        var parvatStart = t.closest("[data-parvat-quiz-start]");
        if (parvatStart && !parvatStart.disabled &&
            typeof erParvatQuizStart === "function") {
          erParvatQuizStart(); return;
        }
        var parvatOpt = t.closest("[data-parvat-opt]");
        if (parvatOpt && !parvatOpt.disabled &&
            typeof erParvatQuizAnswer === "function") {
          erParvatQuizAnswer(parvatOpt.getAttribute("data-parvat-opt")); return;
        }
        var parvatStop = t.closest("[data-parvat-quiz-stop]");
        if (parvatStop && !parvatStop.disabled &&
            typeof erParvatQuizStop === "function") {
          erParvatQuizStop(); return;
        }
        var dweepTab = t.closest("[data-dweep-tab]");
        if (dweepTab && !dweepTab.disabled &&
            typeof erDweepState === "function") {
          erDweepState().tab = dweepTab.getAttribute("data-dweep-tab");
          erDweepState().quiz = null;
          erDweepRefresh(); return;
        }
        var dweepStart = t.closest("[data-dweep-quiz-start]");
        if (dweepStart && !dweepStart.disabled &&
            typeof erDweepQuizStart === "function") {
          erDweepQuizStart(); return;
        }
        var dweepOpt = t.closest("[data-dweep-opt]");
        if (dweepOpt && !dweepOpt.disabled &&
            typeof erDweepQuizAnswer === "function") {
          erDweepQuizAnswer(dweepOpt.getAttribute("data-dweep-opt")); return;
        }
        var dweepStop = t.closest("[data-dweep-quiz-stop]");
        if (dweepStop && !dweepStop.disabled &&
            typeof erDweepQuizStop === "function") {
          erDweepQuizStop(); return;
        }
        var mausamTab = t.closest("[data-mausam-tab]");
        if (mausamTab && !mausamTab.disabled &&
            typeof erMausamState === "function") {
          erMausamState().tab = mausamTab.getAttribute("data-mausam-tab");
          erMausamState().quiz = null;
          erMausamRefresh(); return;
        }
        var mausamStart = t.closest("[data-mausam-quiz-start]");
        if (mausamStart && !mausamStart.disabled &&
            typeof erMausamQuizStart === "function") {
          erMausamQuizStart(); return;
        }
        var mausamOpt = t.closest("[data-mausam-opt]");
        if (mausamOpt && !mausamOpt.disabled &&
            typeof erMausamQuizAnswer === "function") {
          erMausamQuizAnswer(mausamOpt.getAttribute("data-mausam-opt")); return;
        }
        var mausamStop = t.closest("[data-mausam-quiz-stop]");
        if (mausamStop && !mausamStop.disabled &&
            typeof erMausamQuizStop === "function") {
          erMausamQuizStop(); return;
        }
        var maapanTab = t.closest("[data-maapan-tab]");
        if (maapanTab && !maapanTab.disabled &&
            typeof erMaapanState === "function") {
          erMaapanState().tab = maapanTab.getAttribute("data-maapan-tab");
          erMaapanState().quiz = null;
          erMaapanRefresh(); return;
        }
        var maapanStart = t.closest("[data-maapan-quiz-start]");
        if (maapanStart && !maapanStart.disabled &&
            typeof erMaapanQuizStart === "function") {
          erMaapanQuizStart(); return;
        }
        var maapanOpt = t.closest("[data-maapan-opt]");
        if (maapanOpt && !maapanOpt.disabled &&
            typeof erMaapanQuizAnswer === "function") {
          erMaapanQuizAnswer(maapanOpt.getAttribute("data-maapan-opt")); return;
        }
        var maapanStop = t.closest("[data-maapan-quiz-stop]");
        if (maapanStop && !maapanStop.disabled &&
            typeof erMaapanQuizStop === "function") {
          erMaapanQuizStop(); return;
        }
        var sharirTab = t.closest("[data-sharir-tab]");
        if (sharirTab && !sharirTab.disabled &&
            typeof erSharirState === "function") {
          erSharirState().tab = sharirTab.getAttribute("data-sharir-tab");
          erSharirState().quiz = null;
          erSharirRefresh(); return;
        }
        var sharirStart = t.closest("[data-sharir-quiz-start]");
        if (sharirStart && !sharirStart.disabled &&
            typeof erSharirQuizStart === "function") {
          erSharirQuizStart(); return;
        }
        var sharirOpt = t.closest("[data-sharir-opt]");
        if (sharirOpt && !sharirOpt.disabled &&
            typeof erSharirQuizAnswer === "function") {
          erSharirQuizAnswer(sharirOpt.getAttribute("data-sharir-opt")); return;
        }
        var sharirStop = t.closest("[data-sharir-quiz-stop]");
        if (sharirStop && !sharirStop.disabled &&
            typeof erSharirQuizStop === "function") {
          erSharirQuizStop(); return;
        }
        var vitTab = t.closest("[data-vit-tab]");
        if (vitTab && !vitTab.disabled &&
            typeof erVitState === "function") {
          erVitState().tab = vitTab.getAttribute("data-vit-tab");
          erVitState().quiz = null;
          erVitRefresh(); return;
        }
        var vitStart = t.closest("[data-vit-quiz-start]");
        if (vitStart && !vitStart.disabled &&
            typeof erVitQuizStart === "function") {
          erVitQuizStart(); return;
        }
        var vitOpt = t.closest("[data-vit-opt]");
        if (vitOpt && !vitOpt.disabled &&
            typeof erVitQuizAnswer === "function") {
          erVitQuizAnswer(vitOpt.getAttribute("data-vit-opt")); return;
        }
        var vitStop = t.closest("[data-vit-quiz-stop]");
        if (vitStop && !vitStop.disabled &&
            typeof erVitQuizStop === "function") {
          erVitQuizStop(); return;
        }
        var padapTab = t.closest("[data-padap-tab]");
        if (padapTab && !padapTab.disabled &&
            typeof erPadapState === "function") {
          erPadapState().tab = padapTab.getAttribute("data-padap-tab");
          erPadapState().quiz = null;
          erPadapRefresh(); return;
        }
        var padapStart = t.closest("[data-padap-quiz-start]");
        if (padapStart && !padapStart.disabled &&
            typeof erPadapQuizStart === "function") {
          erPadapQuizStart(); return;
        }
        var padapOpt = t.closest("[data-padap-opt]");
        if (padapOpt && !padapOpt.disabled &&
            typeof erPadapQuizAnswer === "function") {
          erPadapQuizAnswer(padapOpt.getAttribute("data-padap-opt")); return;
        }
        var padapStop = t.closest("[data-padap-quiz-stop]");
        if (padapStop && !padapStop.disabled &&
            typeof erPadapQuizStop === "function") {
          erPadapQuizStop(); return;
        }
        var jantuTab = t.closest("[data-jantu-tab]");
        if (jantuTab && !jantuTab.disabled &&
            typeof erJantuState === "function") {
          erJantuState().tab = jantuTab.getAttribute("data-jantu-tab");
          erJantuState().quiz = null;
          erJantuRefresh(); return;
        }
        var jantuStart = t.closest("[data-jantu-quiz-start]");
        if (jantuStart && !jantuStart.disabled &&
            typeof erJantuQuizStart === "function") {
          erJantuQuizStart(); return;
        }
        var jantuOpt = t.closest("[data-jantu-opt]");
        if (jantuOpt && !jantuOpt.disabled &&
            typeof erJantuQuizAnswer === "function") {
          erJantuQuizAnswer(jantuOpt.getAttribute("data-jantu-opt")); return;
        }
        var jantuStop = t.closest("[data-jantu-quiz-stop]");
        if (jantuStop && !jantuStop.disabled &&
            typeof erJantuQuizStop === "function") {
          erJantuQuizStop(); return;
        }
        var prakashTab = t.closest("[data-prakash-tab]");
        if (prakashTab && !prakashTab.disabled &&
            typeof erPrakashState === "function") {
          erPrakashState().tab = prakashTab.getAttribute("data-prakash-tab");
          erPrakashState().quiz = null;
          erPrakashRefresh(); return;
        }
        var prakashStart = t.closest("[data-prakash-quiz-start]");
        if (prakashStart && !prakashStart.disabled &&
            typeof erPrakashQuizStart === "function") {
          erPrakashQuizStart(); return;
        }
        var prakashOpt = t.closest("[data-prakash-opt]");
        if (prakashOpt && !prakashOpt.disabled &&
            typeof erPrakashQuizAnswer === "function") {
          erPrakashQuizAnswer(prakashOpt.getAttribute("data-prakash-opt")); return;
        }
        var prakashStop = t.closest("[data-prakash-quiz-stop]");
        if (prakashStop && !prakashStop.disabled &&
            typeof erPrakashQuizStop === "function") {
          erPrakashQuizStop(); return;
        }
        var ushmaTab = t.closest("[data-ushma-tab]");
        if (ushmaTab && !ushmaTab.disabled &&
            typeof erUshmaState === "function") {
          erUshmaState().tab = ushmaTab.getAttribute("data-ushma-tab");
          erUshmaState().quiz = null;
          erUshmaRefresh(); return;
        }
        var ushmaStart = t.closest("[data-ushma-quiz-start]");
        if (ushmaStart && !ushmaStart.disabled &&
            typeof erUshmaQuizStart === "function") {
          erUshmaQuizStart(); return;
        }
        var ushmaOpt = t.closest("[data-ushma-opt]");
        if (ushmaOpt && !ushmaOpt.disabled &&
            typeof erUshmaQuizAnswer === "function") {
          erUshmaQuizAnswer(ushmaOpt.getAttribute("data-ushma-opt")); return;
        }
        var ushmaStop = t.closest("[data-ushma-quiz-stop]");
        if (ushmaStop && !ushmaStop.disabled &&
            typeof erUshmaQuizStop === "function") {
          erUshmaQuizStop(); return;
        }
        var gatiTab = t.closest("[data-gati-tab]");
        if (gatiTab && !gatiTab.disabled &&
            typeof erGatiState === "function") {
          erGatiState().tab = gatiTab.getAttribute("data-gati-tab");
          erGatiState().quiz = null;
          erGatiRefresh(); return;
        }
        var gatiStart = t.closest("[data-gati-quiz-start]");
        if (gatiStart && !gatiStart.disabled &&
            typeof erGatiQuizStart === "function") {
          erGatiQuizStart(); return;
        }
        var gatiOpt = t.closest("[data-gati-opt]");
        if (gatiOpt && !gatiOpt.disabled &&
            typeof erGatiQuizAnswer === "function") {
          erGatiQuizAnswer(gatiOpt.getAttribute("data-gati-opt")); return;
        }
        var gatiStop = t.closest("[data-gati-quiz-stop]");
        if (gatiStop && !gatiStop.disabled &&
            typeof erGatiQuizStop === "function") {
          erGatiQuizStop(); return;
        }
        var daabTab = t.closest("[data-daab-tab]");
        if (daabTab && !daabTab.disabled &&
            typeof erDaabState === "function") {
          erDaabState().tab = daabTab.getAttribute("data-daab-tab");
          erDaabState().quiz = null;
          erDaabRefresh(); return;
        }
        var daabStart = t.closest("[data-daab-quiz-start]");
        if (daabStart && !daabStart.disabled &&
            typeof erDaabQuizStart === "function") {
          erDaabQuizStart(); return;
        }
        var daabOpt = t.closest("[data-daab-opt]");
        if (daabOpt && !daabOpt.disabled &&
            typeof erDaabQuizAnswer === "function") {
          erDaabQuizAnswer(daabOpt.getAttribute("data-daab-opt")); return;
        }
        var daabStop = t.closest("[data-daab-quiz-stop]");
        if (daabStop && !daabStop.disabled &&
            typeof erDaabQuizStop === "function") {
          erDaabQuizStop(); return;
        }
        var yantraTab = t.closest("[data-yantra-tab]");
        if (yantraTab && !yantraTab.disabled &&
            typeof erYantraState === "function") {
          erYantraState().tab = yantraTab.getAttribute("data-yantra-tab");
          erYantraState().quiz = null;
          erYantraRefresh(); return;
        }
        var yantraStart = t.closest("[data-yantra-quiz-start]");
        if (yantraStart && !yantraStart.disabled &&
            typeof erYantraQuizStart === "function") {
          erYantraQuizStart(); return;
        }
        var yantraOpt = t.closest("[data-yantra-opt]");
        if (yantraOpt && !yantraOpt.disabled &&
            typeof erYantraQuizAnswer === "function") {
          erYantraQuizAnswer(yantraOpt.getAttribute("data-yantra-opt")); return;
        }
        var yantraStop = t.closest("[data-yantra-quiz-stop]");
        if (yantraStop && !yantraStop.disabled &&
            typeof erYantraQuizStop === "function") {
          erYantraQuizStop(); return;
        }
        var bijliTab = t.closest("[data-bijli-tab]");
        if (bijliTab && !bijliTab.disabled &&
            typeof erBijliState === "function") {
          erBijliState().tab = bijliTab.getAttribute("data-bijli-tab");
          erBijliState().quiz = null;
          erBijliRefresh(); return;
        }
        var bijliStart = t.closest("[data-bijli-quiz-start]");
        if (bijliStart && !bijliStart.disabled &&
            typeof erBijliQuizStart === "function") {
          erBijliQuizStart(); return;
        }
        var bijliOpt = t.closest("[data-bijli-opt]");
        if (bijliOpt && !bijliOpt.disabled &&
            typeof erBijliQuizAnswer === "function") {
          erBijliQuizAnswer(bijliOpt.getAttribute("data-bijli-opt")); return;
        }
        var bijliStop = t.closest("[data-bijli-quiz-stop]");
        if (bijliStop && !bijliStop.disabled &&
            typeof erBijliQuizStop === "function") {
          erBijliQuizStop(); return;
        }
        var parmanuTab = t.closest("[data-parmanu-tab]");
        if (parmanuTab && !parmanuTab.disabled &&
            typeof erParmanuState === "function") {
          erParmanuState().tab = parmanuTab.getAttribute("data-parmanu-tab");
          erParmanuState().quiz = null;
          erParmanuRefresh(); return;
        }
        var parmanuStart = t.closest("[data-parmanu-quiz-start]");
        if (parmanuStart && !parmanuStart.disabled &&
            typeof erParmanuQuizStart === "function") {
          erParmanuQuizStart(); return;
        }
        var parmanuOpt = t.closest("[data-parmanu-opt]");
        if (parmanuOpt && !parmanuOpt.disabled &&
            typeof erParmanuQuizAnswer === "function") {
          erParmanuQuizAnswer(parmanuOpt.getAttribute("data-parmanu-opt")); return;
        }
        var parmanuStop = t.closest("[data-parmanu-quiz-stop]");
        if (parmanuStop && !parmanuStop.disabled &&
            typeof erParmanuQuizStop === "function") {
          erParmanuQuizStop(); return;
        }
        var aavartTab = t.closest("[data-aavart-tab]");
        if (aavartTab && !aavartTab.disabled &&
            typeof erAavartState === "function") {
          erAavartState().tab = aavartTab.getAttribute("data-aavart-tab");
          erAavartState().quiz = null;
          erAavartRefresh(); return;
        }
        var aavartStart = t.closest("[data-aavart-quiz-start]");
        if (aavartStart && !aavartStart.disabled &&
            typeof erAavartQuizStart === "function") {
          erAavartQuizStart(); return;
        }
        var aavartOpt = t.closest("[data-aavart-opt]");
        if (aavartOpt && !aavartOpt.disabled &&
            typeof erAavartQuizAnswer === "function") {
          erAavartQuizAnswer(aavartOpt.getAttribute("data-aavart-opt")); return;
        }
        var aavartStop = t.closest("[data-aavart-quiz-stop]");
        if (aavartStop && !aavartStop.disabled &&
            typeof erAavartQuizStop === "function") {
          erAavartQuizStop(); return;
        }
        var sansadTab = t.closest("[data-sansad-tab]");
        if (sansadTab && !sansadTab.disabled &&
            typeof erSansadState === "function") {
          erSansadState().tab = sansadTab.getAttribute("data-sansad-tab");
          erSansadState().quiz = null;
          erSansadRefresh(); return;
        }
        var sansadStart = t.closest("[data-sansad-quiz-start]");
        if (sansadStart && !sansadStart.disabled &&
            typeof erSansadQuizStart === "function") {
          erSansadQuizStart(); return;
        }
        var sansadOpt = t.closest("[data-sansad-opt]");
        if (sansadOpt && !sansadOpt.disabled &&
            typeof erSansadQuizAnswer === "function") {
          erSansadQuizAnswer(sansadOpt.getAttribute("data-sansad-opt")); return;
        }
        var sansadStop = t.closest("[data-sansad-quiz-stop]");
        if (sansadStop && !sansadStop.disabled &&
            typeof erSansadQuizStop === "function") {
          erSansadQuizStop(); return;
        }
        var nyayTab = t.closest("[data-nyay-tab]");
        if (nyayTab && !nyayTab.disabled &&
            typeof erNyayState === "function") {
          erNyayState().tab = nyayTab.getAttribute("data-nyay-tab");
          erNyayState().quiz = null;
          erNyayRefresh(); return;
        }
        var nyayStart = t.closest("[data-nyay-quiz-start]");
        if (nyayStart && !nyayStart.disabled &&
            typeof erNyayQuizStart === "function") {
          erNyayQuizStart(); return;
        }
        var nyayOpt = t.closest("[data-nyay-opt]");
        if (nyayOpt && !nyayOpt.disabled &&
            typeof erNyayQuizAnswer === "function") {
          erNyayQuizAnswer(nyayOpt.getAttribute("data-nyay-opt")); return;
        }
        var nyayStop = t.closest("[data-nyay-quiz-stop]");
        if (nyayStop && !nyayStop.disabled &&
            typeof erNyayQuizStop === "function") {
          erNyayQuizStop(); return;
        }
        var chunavTab = t.closest("[data-chunav-tab]");
        if (chunavTab && !chunavTab.disabled &&
            typeof erChunavState === "function") {
          erChunavState().tab = chunavTab.getAttribute("data-chunav-tab");
          erChunavState().quiz = null;
          erChunavRefresh(); return;
        }
        var chunavStart = t.closest("[data-chunav-quiz-start]");
        if (chunavStart && !chunavStart.disabled &&
            typeof erChunavQuizStart === "function") {
          erChunavQuizStart(); return;
        }
        var chunavOpt = t.closest("[data-chunav-opt]");
        if (chunavOpt && !chunavOpt.disabled &&
            typeof erChunavQuizAnswer === "function") {
          erChunavQuizAnswer(chunavOpt.getAttribute("data-chunav-opt")); return;
        }
        var chunavStop = t.closest("[data-chunav-quiz-stop]");
        if (chunavStop && !chunavStop.disabled &&
            typeof erChunavQuizStop === "function") {
          erChunavQuizStop(); return;
        }
        var panchayatTab = t.closest("[data-panchayat-tab]");
        if (panchayatTab && !panchayatTab.disabled &&
            typeof erPanchayatState === "function") {
          erPanchayatState().tab = panchayatTab.getAttribute("data-panchayat-tab");
          erPanchayatState().quiz = null;
          erPanchayatRefresh(); return;
        }
        var panchayatStart = t.closest("[data-panchayat-quiz-start]");
        if (panchayatStart && !panchayatStart.disabled &&
            typeof erPanchayatQuizStart === "function") {
          erPanchayatQuizStart(); return;
        }
        var panchayatOpt = t.closest("[data-panchayat-opt]");
        if (panchayatOpt && !panchayatOpt.disabled &&
            typeof erPanchayatQuizAnswer === "function") {
          erPanchayatQuizAnswer(panchayatOpt.getAttribute("data-panchayat-opt")); return;
        }
        var panchayatStop = t.closest("[data-panchayat-quiz-stop]");
        if (panchayatStop && !panchayatStop.disabled &&
            typeof erPanchayatQuizStop === "function") {
          erPanchayatQuizStop(); return;
        }
        var rajyaTab = t.closest("[data-rajya-tab]");
        if (rajyaTab && !rajyaTab.disabled &&
            typeof erRajyaState === "function") {
          erRajyaState().tab = rajyaTab.getAttribute("data-rajya-tab");
          erRajyaState().quiz = null;
          erRajyaRefresh(); return;
        }
        var rajyaStart = t.closest("[data-rajya-quiz-start]");
        if (rajyaStart && !rajyaStart.disabled &&
            typeof erRajyaQuizStart === "function") {
          erRajyaQuizStart(); return;
        }
        var rajyaOpt = t.closest("[data-rajya-opt]");
        if (rajyaOpt && !rajyaOpt.disabled &&
            typeof erRajyaQuizAnswer === "function") {
          erRajyaQuizAnswer(rajyaOpt.getAttribute("data-rajya-opt")); return;
        }
        var rajyaStop = t.closest("[data-rajya-quiz-stop]");
        if (rajyaStop && !rajyaStop.disabled &&
            typeof erRajyaQuizStop === "function") {
          erRajyaQuizStop(); return;
        }
        var nikayTab = t.closest("[data-nikay-tab]");
        if (nikayTab && !nikayTab.disabled &&
            typeof erNikayState === "function") {
          erNikayState().tab = nikayTab.getAttribute("data-nikay-tab");
          erNikayState().quiz = null;
          erNikayRefresh(); return;
        }
        var nikayStart = t.closest("[data-nikay-quiz-start]");
        if (nikayStart && !nikayStart.disabled &&
            typeof erNikayQuizStart === "function") {
          erNikayQuizStart(); return;
        }
        var nikayOpt = t.closest("[data-nikay-opt]");
        if (nikayOpt && !nikayOpt.disabled &&
            typeof erNikayQuizAnswer === "function") {
          erNikayQuizAnswer(nikayOpt.getAttribute("data-nikay-opt")); return;
        }
        var nikayStop = t.closest("[data-nikay-quiz-stop]");
        if (nikayStop && !nikayStop.disabled &&
            typeof erNikayQuizStop === "function") {
          erNikayQuizStop(); return;
        }
        var sanshTab = t.closest("[data-sansh-tab]");
        if (sanshTab && !sanshTab.disabled &&
            typeof erSanshState === "function") {
          erSanshState().tab = sanshTab.getAttribute("data-sansh-tab");
          erSanshState().quiz = null;
          erSanshRefresh(); return;
        }
        var sanshStart = t.closest("[data-sansh-quiz-start]");
        if (sanshStart && !sanshStart.disabled &&
            typeof erSanshQuizStart === "function") {
          erSanshQuizStart(); return;
        }
        var sanshOpt = t.closest("[data-sansh-opt]");
        if (sanshOpt && !sanshOpt.disabled &&
            typeof erSanshQuizAnswer === "function") {
          erSanshQuizAnswer(sanshOpt.getAttribute("data-sansh-opt")); return;
        }
        var sanshStop = t.closest("[data-sansh-quiz-stop]");
        if (sanshStop && !sanshStop.disabled &&
            typeof erSanshQuizStop === "function") {
          erSanshQuizStop(); return;
        }
        var adhiTab = t.closest("[data-adhi-tab]");
        if (adhiTab && !adhiTab.disabled &&
            typeof erAdhiState === "function") {
          erAdhiState().tab = adhiTab.getAttribute("data-adhi-tab");
          erAdhiState().quiz = null;
          erAdhiRefresh(); return;
        }
        var adhiStart = t.closest("[data-adhi-quiz-start]");
        if (adhiStart && !adhiStart.disabled &&
            typeof erAdhiQuizStart === "function") {
          erAdhiQuizStart(); return;
        }
        var adhiOpt = t.closest("[data-adhi-opt]");
        if (adhiOpt && !adhiOpt.disabled &&
            typeof erAdhiQuizAnswer === "function") {
          erAdhiQuizAnswer(adhiOpt.getAttribute("data-adhi-opt")); return;
        }
        var adhiStop = t.closest("[data-adhi-quiz-stop]");
        if (adhiStop && !adhiStop.disabled &&
            typeof erAdhiQuizStop === "function") {
          erAdhiQuizStop(); return;
        }
        var aapatTab = t.closest("[data-aapat-tab]");
        if (aapatTab && !aapatTab.disabled &&
            typeof erAapatState === "function") {
          erAapatState().tab = aapatTab.getAttribute("data-aapat-tab");
          erAapatState().quiz = null;
          erAapatRefresh(); return;
        }
        var aapatStart = t.closest("[data-aapat-quiz-start]");
        if (aapatStart && !aapatStart.disabled &&
            typeof erAapatQuizStart === "function") {
          erAapatQuizStart(); return;
        }
        var aapatOpt = t.closest("[data-aapat-opt]");
        if (aapatOpt && !aapatOpt.disabled &&
            typeof erAapatQuizAnswer === "function") {
          erAapatQuizAnswer(aapatOpt.getAttribute("data-aapat-opt")); return;
        }
        var aapatStop = t.closest("[data-aapat-quiz-stop]");
        if (aapatStop && !aapatStop.disabled &&
            typeof erAapatQuizStop === "function") {
          erAapatQuizStop(); return;
        }
        var sanghTab = t.closest("[data-sangh-tab]");
        if (sanghTab && !sanghTab.disabled &&
            typeof erSanghState === "function") {
          erSanghState().tab = sanghTab.getAttribute("data-sangh-tab");
          erSanghState().quiz = null;
          erSanghRefresh(); return;
        }
        var sanghStart = t.closest("[data-sangh-quiz-start]");
        if (sanghStart && !sanghStart.disabled &&
            typeof erSanghQuizStart === "function") {
          erSanghQuizStart(); return;
        }
        var sanghOpt = t.closest("[data-sangh-opt]");
        if (sanghOpt && !sanghOpt.disabled &&
            typeof erSanghQuizAnswer === "function") {
          erSanghQuizAnswer(sanghOpt.getAttribute("data-sangh-opt")); return;
        }
        var sanghStop = t.closest("[data-sangh-quiz-stop]");
        if (sanghStop && !sanghStop.disabled &&
            typeof erSanghQuizStop === "function") {
          erSanghQuizStop(); return;
        }
        var kartavyaTab = t.closest("[data-kartavya-tab]");
        if (kartavyaTab && !kartavyaTab.disabled &&
            typeof erKartavyaState === "function") {
          erKartavyaState().tab = kartavyaTab.getAttribute("data-kartavya-tab");
          erKartavyaState().quiz = null;
          erKartavyaRefresh(); return;
        }
        var kartavyaStart = t.closest("[data-kartavya-quiz-start]");
        if (kartavyaStart && !kartavyaStart.disabled &&
            typeof erKartavyaQuizStart === "function") {
          erKartavyaQuizStart(); return;
        }
        var kartavyaOpt = t.closest("[data-kartavya-opt]");
        if (kartavyaOpt && !kartavyaOpt.disabled &&
            typeof erKartavyaQuizAnswer === "function") {
          erKartavyaQuizAnswer(kartavyaOpt.getAttribute("data-kartavya-opt")); return;
        }
        var kartavyaStop = t.closest("[data-kartavya-quiz-stop]");
        if (kartavyaStop && !kartavyaStop.disabled &&
            typeof erKartavyaQuizStop === "function") {
          erKartavyaQuizStop(); return;
        }
        var prastavnaTab = t.closest("[data-prastavna-tab]");
        if (prastavnaTab && !prastavnaTab.disabled &&
            typeof erPrastavnaState === "function") {
          erPrastavnaState().tab = prastavnaTab.getAttribute("data-prastavna-tab");
          erPrastavnaState().quiz = null;
          erPrastavnaRefresh(); return;
        }
        var prastavnaStart = t.closest("[data-prastavna-quiz-start]");
        if (prastavnaStart && !prastavnaStart.disabled &&
            typeof erPrastavnaQuizStart === "function") {
          erPrastavnaQuizStart(); return;
        }
        var prastavnaOpt = t.closest("[data-prastavna-opt]");
        if (prastavnaOpt && !prastavnaOpt.disabled &&
            typeof erPrastavnaQuizAnswer === "function") {
          erPrastavnaQuizAnswer(prastavnaOpt.getAttribute("data-prastavna-opt")); return;
        }
        var prastavnaStop = t.closest("[data-prastavna-quiz-stop]");
        if (prastavnaStop && !prastavnaStop.disabled &&
            typeof erPrastavnaQuizStop === "function") {
          erPrastavnaQuizStop(); return;
        }
        var lokpalTab = t.closest("[data-lokpal-tab]");
        if (lokpalTab && !lokpalTab.disabled &&
            typeof erLokpalState === "function") {
          erLokpalState().tab = lokpalTab.getAttribute("data-lokpal-tab");
          erLokpalState().quiz = null;
          erLokpalRefresh(); return;
        }
        var lokpalStart = t.closest("[data-lokpal-quiz-start]");
        if (lokpalStart && !lokpalStart.disabled &&
            typeof erLokpalQuizStart === "function") {
          erLokpalQuizStart(); return;
        }
        var lokpalOpt = t.closest("[data-lokpal-opt]");
        if (lokpalOpt && !lokpalOpt.disabled &&
            typeof erLokpalQuizAnswer === "function") {
          erLokpalQuizAnswer(lokpalOpt.getAttribute("data-lokpal-opt")); return;
        }
        var lokpalStop = t.closest("[data-lokpal-quiz-stop]");
        if (lokpalStop && !lokpalStop.disabled &&
            typeof erLokpalQuizStop === "function") {
          erLokpalQuizStop(); return;
        }
        var manavTab = t.closest("[data-manav-tab]");
        if (manavTab && !manavTab.disabled &&
            typeof erManavState === "function") {
          erManavState().tab = manavTab.getAttribute("data-manav-tab");
          erManavState().quiz = null;
          erManavRefresh(); return;
        }
        var manavStart = t.closest("[data-manav-quiz-start]");
        if (manavStart && !manavStart.disabled &&
            typeof erManavQuizStart === "function") {
          erManavQuizStart(); return;
        }
        var manavOpt = t.closest("[data-manav-opt]");
        if (manavOpt && !manavOpt.disabled &&
            typeof erManavQuizAnswer === "function") {
          erManavQuizAnswer(manavOpt.getAttribute("data-manav-opt")); return;
        }
        var manavStop = t.closest("[data-manav-quiz-stop]");
        if (manavStop && !manavStop.disabled &&
            typeof erManavQuizStop === "function") {
          erManavQuizStop(); return;
        }
        var upbhoktaTab = t.closest("[data-upbhokta-tab]");
        if (upbhoktaTab && !upbhoktaTab.disabled &&
            typeof erUpbhoktaState === "function") {
          erUpbhoktaState().tab = upbhoktaTab.getAttribute("data-upbhokta-tab");
          erUpbhoktaState().quiz = null;
          erUpbhoktaRefresh(); return;
        }
        var upbhoktaStart = t.closest("[data-upbhokta-quiz-start]");
        if (upbhoktaStart && !upbhoktaStart.disabled &&
            typeof erUpbhoktaQuizStart === "function") {
          erUpbhoktaQuizStart(); return;
        }
        var upbhoktaOpt = t.closest("[data-upbhokta-opt]");
        if (upbhoktaOpt && !upbhoktaOpt.disabled &&
            typeof erUpbhoktaQuizAnswer === "function") {
          erUpbhoktaQuizAnswer(upbhoktaOpt.getAttribute("data-upbhokta-opt")); return;
        }
        var upbhoktaStop = t.closest("[data-upbhokta-quiz-stop]");
        if (upbhoktaStop && !upbhoktaStop.disabled &&
            typeof erUpbhoktaQuizStop === "function") {
          erUpbhoktaQuizStop(); return;
        }
        var aapdaTab = t.closest("[data-aapda-tab]");
        if (aapdaTab && !aapdaTab.disabled &&
            typeof erAapdaState === "function") {
          erAapdaState().tab = aapdaTab.getAttribute("data-aapda-tab");
          erAapdaState().quiz = null;
          erAapdaRefresh(); return;
        }
        var aapdaStart = t.closest("[data-aapda-quiz-start]");
        if (aapdaStart && !aapdaStart.disabled &&
            typeof erAapdaQuizStart === "function") {
          erAapdaQuizStart(); return;
        }
        var aapdaOpt = t.closest("[data-aapda-opt]");
        if (aapdaOpt && !aapdaOpt.disabled &&
            typeof erAapdaQuizAnswer === "function") {
          erAapdaQuizAnswer(aapdaOpt.getAttribute("data-aapda-opt")); return;
        }
        var aapdaStop = t.closest("[data-aapda-quiz-stop]");
        if (aapdaStop && !aapdaStop.disabled &&
            typeof erAapdaQuizStop === "function") {
          erAapdaQuizStop(); return;
        }
        var soochnaTab = t.closest("[data-soochna-tab]");
        if (soochnaTab && !soochnaTab.disabled &&
            typeof erSoochnaState === "function") {
          erSoochnaState().tab = soochnaTab.getAttribute("data-soochna-tab");
          erSoochnaState().quiz = null;
          erSoochnaRefresh(); return;
        }
        var soochnaStart = t.closest("[data-soochna-quiz-start]");
        if (soochnaStart && !soochnaStart.disabled &&
            typeof erSoochnaQuizStart === "function") {
          erSoochnaQuizStart(); return;
        }
        var soochnaOpt = t.closest("[data-soochna-opt]");
        if (soochnaOpt && !soochnaOpt.disabled &&
            typeof erSoochnaQuizAnswer === "function") {
          erSoochnaQuizAnswer(soochnaOpt.getAttribute("data-soochna-opt")); return;
        }
        var soochnaStop = t.closest("[data-soochna-quiz-stop]");
        if (soochnaStop && !soochnaStop.disabled &&
            typeof erSoochnaQuizStop === "function") {
          erSoochnaQuizStop(); return;
        }
        var mahilaTab = t.closest("[data-mahila-tab]");
        if (mahilaTab && !mahilaTab.disabled &&
            typeof erMahilaState === "function") {
          erMahilaState().tab = mahilaTab.getAttribute("data-mahila-tab");
          erMahilaState().quiz = null;
          erMahilaRefresh(); return;
        }
        var mahilaStart = t.closest("[data-mahila-quiz-start]");
        if (mahilaStart && !mahilaStart.disabled &&
            typeof erMahilaQuizStart === "function") {
          erMahilaQuizStart(); return;
        }
        var mahilaOpt = t.closest("[data-mahila-opt]");
        if (mahilaOpt && !mahilaOpt.disabled &&
            typeof erMahilaQuizAnswer === "function") {
          erMahilaQuizAnswer(mahilaOpt.getAttribute("data-mahila-opt")); return;
        }
        var mahilaStop = t.closest("[data-mahila-quiz-stop]");
        if (mahilaStop && !mahilaStop.disabled &&
            typeof erMahilaQuizStop === "function") {
          erMahilaQuizStop(); return;
        }
        var alpaTab = t.closest("[data-alpa-tab]");
        if (alpaTab && !alpaTab.disabled &&
            typeof erAlpaState === "function") {
          erAlpaState().tab = alpaTab.getAttribute("data-alpa-tab");
          erAlpaState().quiz = null;
          erAlpaRefresh(); return;
        }
        var alpaStart = t.closest("[data-alpa-quiz-start]");
        if (alpaStart && !alpaStart.disabled &&
            typeof erAlpaQuizStart === "function") {
          erAlpaQuizStart(); return;
        }
        var alpaOpt = t.closest("[data-alpa-opt]");
        if (alpaOpt && !alpaOpt.disabled &&
            typeof erAlpaQuizAnswer === "function") {
          erAlpaQuizAnswer(alpaOpt.getAttribute("data-alpa-opt")); return;
        }
        var alpaStop = t.closest("[data-alpa-quiz-stop]");
        if (alpaStop && !alpaStop.disabled &&
            typeof erAlpaQuizStop === "function") {
          erAlpaQuizStop(); return;
        }
        var jatiTab = t.closest("[data-jati-tab]");
        if (jatiTab && !jatiTab.disabled &&
            typeof erJatiState === "function") {
          erJatiState().tab = jatiTab.getAttribute("data-jati-tab");
          erJatiState().quiz = null;
          erJatiRefresh(); return;
        }
        var jatiStart = t.closest("[data-jati-quiz-start]");
        if (jatiStart && !jatiStart.disabled &&
            typeof erJatiQuizStart === "function") {
          erJatiQuizStart(); return;
        }
        var jatiOpt = t.closest("[data-jati-opt]");
        if (jatiOpt && !jatiOpt.disabled &&
            typeof erJatiQuizAnswer === "function") {
          erJatiQuizAnswer(jatiOpt.getAttribute("data-jati-opt")); return;
        }
        var jatiStop = t.closest("[data-jati-quiz-stop]");
        if (jatiStop && !jatiStop.disabled &&
            typeof erJatiQuizStop === "function") {
          erJatiQuizStop(); return;
        }
        var janjatiTab = t.closest("[data-janjati-tab]");
        if (janjatiTab && !janjatiTab.disabled &&
            typeof erJanjatiState === "function") {
          erJanjatiState().tab = janjatiTab.getAttribute("data-janjati-tab");
          erJanjatiState().quiz = null;
          erJanjatiRefresh(); return;
        }
        var janjatiStart = t.closest("[data-janjati-quiz-start]");
        if (janjatiStart && !janjatiStart.disabled &&
            typeof erJanjatiQuizStart === "function") {
          erJanjatiQuizStart(); return;
        }
        var janjatiOpt = t.closest("[data-janjati-opt]");
        if (janjatiOpt && !janjatiOpt.disabled &&
            typeof erJanjatiQuizAnswer === "function") {
          erJanjatiQuizAnswer(janjatiOpt.getAttribute("data-janjati-opt")); return;
        }
        var janjatiStop = t.closest("[data-janjati-quiz-stop]");
        if (janjatiStop && !janjatiStop.disabled &&
            typeof erJanjatiQuizStop === "function") {
          erJanjatiQuizStop(); return;
        }
        var pichhdaTab = t.closest("[data-pichhda-tab]");
        if (pichhdaTab && !pichhdaTab.disabled &&
            typeof erPichhdaState === "function") {
          erPichhdaState().tab = pichhdaTab.getAttribute("data-pichhda-tab");
          erPichhdaState().quiz = null;
          erPichhdaRefresh(); return;
        }
        var pichhdaStart = t.closest("[data-pichhda-quiz-start]");
        if (pichhdaStart && !pichhdaStart.disabled &&
            typeof erPichhdaQuizStart === "function") {
          erPichhdaQuizStart(); return;
        }
        var pichhdaOpt = t.closest("[data-pichhda-opt]");
        if (pichhdaOpt && !pichhdaOpt.disabled &&
            typeof erPichhdaQuizAnswer === "function") {
          erPichhdaQuizAnswer(pichhdaOpt.getAttribute("data-pichhda-opt")); return;
        }
        var pichhdaStop = t.closest("[data-pichhda-quiz-stop]");
        if (pichhdaStop && !pichhdaStop.disabled &&
            typeof erPichhdaQuizStop === "function") {
          erPichhdaQuizStop(); return;
        }
        var vittTab = t.closest("[data-vitt-tab]");
        if (vittTab && !vittTab.disabled &&
            typeof erVittState === "function") {
          erVittState().tab = vittTab.getAttribute("data-vitt-tab");
          erVittState().quiz = null;
          erVittRefresh(); return;
        }
        var vittStart = t.closest("[data-vitt-quiz-start]");
        if (vittStart && !vittStart.disabled &&
            typeof erVittQuizStart === "function") {
          erVittQuizStart(); return;
        }
        var vittOpt = t.closest("[data-vitt-opt]");
        if (vittOpt && !vittOpt.disabled &&
            typeof erVittQuizAnswer === "function") {
          erVittQuizAnswer(vittOpt.getAttribute("data-vitt-opt")); return;
        }
        var vittStop = t.closest("[data-vitt-quiz-stop]");
        if (vittStop && !vittStop.disabled &&
            typeof erVittQuizStop === "function") {
          erVittQuizStop(); return;
        }
        var upscTab = t.closest("[data-upsc-tab]");
        if (upscTab && !upscTab.disabled &&
            typeof erUpscState === "function") {
          erUpscState().tab = upscTab.getAttribute("data-upsc-tab");
          erUpscState().quiz = null;
          erUpscRefresh(); return;
        }
        var upscStart = t.closest("[data-upsc-quiz-start]");
        if (upscStart && !upscStart.disabled &&
            typeof erUpscQuizStart === "function") {
          erUpscQuizStart(); return;
        }
        var upscOpt = t.closest("[data-upsc-opt]");
        if (upscOpt && !upscOpt.disabled &&
            typeof erUpscQuizAnswer === "function") {
          erUpscQuizAnswer(upscOpt.getAttribute("data-upsc-opt")); return;
        }
        var upscStop = t.closest("[data-upsc-quiz-stop]");
        if (upscStop && !upscStop.disabled &&
            typeof erUpscQuizStop === "function") {
          erUpscQuizStop(); return;
        }
        var spscTab = t.closest("[data-spsc-tab]");
        if (spscTab && !spscTab.disabled &&
            typeof erSpscState === "function") {
          erSpscState().tab = spscTab.getAttribute("data-spsc-tab");
          erSpscState().quiz = null;
          erSpscRefresh(); return;
        }
        var spscStart = t.closest("[data-spsc-quiz-start]");
        if (spscStart && !spscStart.disabled &&
            typeof erSpscQuizStart === "function") {
          erSpscQuizStart(); return;
        }
        var spscOpt = t.closest("[data-spsc-opt]");
        if (spscOpt && !spscOpt.disabled &&
            typeof erSpscQuizAnswer === "function") {
          erSpscQuizAnswer(spscOpt.getAttribute("data-spsc-opt")); return;
        }
        var spscStop = t.closest("[data-spsc-quiz-stop]");
        if (spscStop && !spscStop.disabled &&
            typeof erSpscQuizStop === "function") {
          erSpscQuizStop(); return;
        }
        var agindiaTab = t.closest("[data-agindia-tab]");
        if (agindiaTab && !agindiaTab.disabled &&
            typeof erAgindiaState === "function") {
          erAgindiaState().tab = agindiaTab.getAttribute("data-agindia-tab");
          erAgindiaState().quiz = null;
          erAgindiaRefresh(); return;
        }
        var agindiaStart = t.closest("[data-agindia-quiz-start]");
        if (agindiaStart && !agindiaStart.disabled &&
            typeof erAgindiaQuizStart === "function") {
          erAgindiaQuizStart(); return;
        }
        var agindiaOpt = t.closest("[data-agindia-opt]");
        if (agindiaOpt && !agindiaOpt.disabled &&
            typeof erAgindiaQuizAnswer === "function") {
          erAgindiaQuizAnswer(agindiaOpt.getAttribute("data-agindia-opt")); return;
        }
        var agindiaStop = t.closest("[data-agindia-quiz-stop]");
        if (agindiaStop && !agindiaStop.disabled &&
            typeof erAgindiaQuizStop === "function") {
          erAgindiaQuizStop(); return;
        }
        var cagTab = t.closest("[data-cag-tab]");
        if (cagTab && !cagTab.disabled &&
            typeof erCagState === "function") {
          erCagState().tab = cagTab.getAttribute("data-cag-tab");
          erCagState().quiz = null;
          erCagRefresh(); return;
        }
        var cagStart = t.closest("[data-cag-quiz-start]");
        if (cagStart && !cagStart.disabled &&
            typeof erCagQuizStart === "function") {
          erCagQuizStart(); return;
        }
        var cagOpt = t.closest("[data-cag-opt]");
        if (cagOpt && !cagOpt.disabled &&
            typeof erCagQuizAnswer === "function") {
          erCagQuizAnswer(cagOpt.getAttribute("data-cag-opt")); return;
        }
        var cagStop = t.closest("[data-cag-quiz-stop]");
        if (cagStop && !cagStop.disabled &&
            typeof erCagQuizStop === "function") {
          erCagQuizStop(); return;
        }
        var gstpTab = t.closest("[data-gstp-tab]");
        if (gstpTab && !gstpTab.disabled &&
            typeof erGstpState === "function") {
          erGstpState().tab = gstpTab.getAttribute("data-gstp-tab");
          erGstpState().quiz = null;
          erGstpRefresh(); return;
        }
        var gstpStart = t.closest("[data-gstp-quiz-start]");
        if (gstpStart && !gstpStart.disabled &&
            typeof erGstpQuizStart === "function") {
          erGstpQuizStart(); return;
        }
        var gstpOpt = t.closest("[data-gstp-opt]");
        if (gstpOpt && !gstpOpt.disabled &&
            typeof erGstpQuizAnswer === "function") {
          erGstpQuizAnswer(gstpOpt.getAttribute("data-gstp-opt")); return;
        }
        var gstpStop = t.closest("[data-gstp-quiz-stop]");
        if (gstpStop && !gstpStop.disabled &&
            typeof erGstpQuizStop === "function") {
          erGstpQuizStop(); return;
        }
        var cvcTab = t.closest("[data-cvc-tab]");
        if (cvcTab && !cvcTab.disabled &&
            typeof erCvcState === "function") {
          erCvcState().tab = cvcTab.getAttribute("data-cvc-tab");
          erCvcState().quiz = null;
          erCvcRefresh(); return;
        }
        var cvcStart = t.closest("[data-cvc-quiz-start]");
        if (cvcStart && !cvcStart.disabled &&
            typeof erCvcQuizStart === "function") {
          erCvcQuizStart(); return;
        }
        var cvcOpt = t.closest("[data-cvc-opt]");
        if (cvcOpt && !cvcOpt.disabled &&
            typeof erCvcQuizAnswer === "function") {
          erCvcQuizAnswer(cvcOpt.getAttribute("data-cvc-opt")); return;
        }
        var cvcStop = t.closest("[data-cvc-quiz-stop]");
        if (cvcStop && !cvcStop.disabled &&
            typeof erCvcQuizStop === "function") {
          erCvcQuizStop(); return;
        }
        var nitiTab = t.closest("[data-niti-tab]");
        if (nitiTab && !nitiTab.disabled &&
            typeof erNitiState === "function") {
          erNitiState().tab = nitiTab.getAttribute("data-niti-tab");
          erNitiState().quiz = null;
          erNitiRefresh(); return;
        }
        var nitiStart = t.closest("[data-niti-quiz-start]");
        if (nitiStart && !nitiStart.disabled &&
            typeof erNitiQuizStart === "function") {
          erNitiQuizStart(); return;
        }
        var nitiOpt = t.closest("[data-niti-opt]");
        if (nitiOpt && !nitiOpt.disabled &&
            typeof erNitiQuizAnswer === "function") {
          erNitiQuizAnswer(nitiOpt.getAttribute("data-niti-opt")); return;
        }
        var nitiStop = t.closest("[data-niti-quiz-stop]");
        if (nitiStop && !nitiStop.disabled &&
            typeof erNitiQuizStop === "function") {
          erNitiQuizStop(); return;
        }
        var nhrcTab = t.closest("[data-nhrc-tab]");
        if (nhrcTab && !nhrcTab.disabled &&
            typeof erNhrcState === "function") {
          erNhrcState().tab = nhrcTab.getAttribute("data-nhrc-tab");
          erNhrcState().quiz = null;
          erNhrcRefresh(); return;
        }
        var nhrcStart = t.closest("[data-nhrc-quiz-start]");
        if (nhrcStart && !nhrcStart.disabled &&
            typeof erNhrcQuizStart === "function") {
          erNhrcQuizStart(); return;
        }
        var nhrcOpt = t.closest("[data-nhrc-opt]");
        if (nhrcOpt && !nhrcOpt.disabled &&
            typeof erNhrcQuizAnswer === "function") {
          erNhrcQuizAnswer(nhrcOpt.getAttribute("data-nhrc-opt")); return;
        }
        var nhrcStop = t.closest("[data-nhrc-quiz-stop]");
        if (nhrcStop && !nhrcStop.disabled &&
            typeof erNhrcQuizStop === "function") {
          erNhrcQuizStop(); return;
        }
        var rbiTab = t.closest("[data-rbi-tab]");
        if (rbiTab && !rbiTab.disabled &&
            typeof erRbiState === "function") {
          erRbiState().tab = rbiTab.getAttribute("data-rbi-tab");
          erRbiState().quiz = null;
          erRbiRefresh(); return;
        }
        var rbiStart = t.closest("[data-rbi-quiz-start]");
        if (rbiStart && !rbiStart.disabled &&
            typeof erRbiQuizStart === "function") {
          erRbiQuizStart(); return;
        }
        var rbiOpt = t.closest("[data-rbi-opt]");
        if (rbiOpt && !rbiOpt.disabled &&
            typeof erRbiQuizAnswer === "function") {
          erRbiQuizAnswer(rbiOpt.getAttribute("data-rbi-opt")); return;
        }
        var rbiStop = t.closest("[data-rbi-quiz-stop]");
        if (rbiStop && !rbiStop.disabled &&
            typeof erRbiQuizStop === "function") {
          erRbiQuizStop(); return;
        }
        var sebiTab = t.closest("[data-sebi-tab]");
        if (sebiTab && !sebiTab.disabled &&
            typeof erSebiState === "function") {
          erSebiState().tab = sebiTab.getAttribute("data-sebi-tab");
          erSebiState().quiz = null;
          erSebiRefresh(); return;
        }
        var sebiStart = t.closest("[data-sebi-quiz-start]");
        if (sebiStart && !sebiStart.disabled &&
            typeof erSebiQuizStart === "function") {
          erSebiQuizStart(); return;
        }
        var sebiOpt = t.closest("[data-sebi-opt]");
        if (sebiOpt && !sebiOpt.disabled &&
            typeof erSebiQuizAnswer === "function") {
          erSebiQuizAnswer(sebiOpt.getAttribute("data-sebi-opt")); return;
        }
        var sebiStop = t.closest("[data-sebi-quiz-stop]");
        if (sebiStop && !sebiStop.disabled &&
            typeof erSebiQuizStop === "function") {
          erSebiQuizStop(); return;
        }
        var nabardTab = t.closest("[data-nabard-tab]");
        if (nabardTab && !nabardTab.disabled &&
            typeof erNabardState === "function") {
          erNabardState().tab = nabardTab.getAttribute("data-nabard-tab");
          erNabardState().quiz = null;
          erNabardRefresh(); return;
        }
        var nabardStart = t.closest("[data-nabard-quiz-start]");
        if (nabardStart && !nabardStart.disabled &&
            typeof erNabardQuizStart === "function") {
          erNabardQuizStart(); return;
        }
        var nabardOpt = t.closest("[data-nabard-opt]");
        if (nabardOpt && !nabardOpt.disabled &&
            typeof erNabardQuizAnswer === "function") {
          erNabardQuizAnswer(nabardOpt.getAttribute("data-nabard-opt")); return;
        }
        var nabardStop = t.closest("[data-nabard-quiz-stop]");
        if (nabardStop && !nabardStop.disabled &&
            typeof erNabardQuizStop === "function") {
          erNabardQuizStop(); return;
        }
        var irdaiTab = t.closest("[data-irdai-tab]");
        if (irdaiTab && !irdaiTab.disabled &&
            typeof erIrdaiState === "function") {
          erIrdaiState().tab = irdaiTab.getAttribute("data-irdai-tab");
          erIrdaiState().quiz = null;
          erIrdaiRefresh(); return;
        }
        var irdaiStart = t.closest("[data-irdai-quiz-start]");
        if (irdaiStart && !irdaiStart.disabled &&
            typeof erIrdaiQuizStart === "function") {
          erIrdaiQuizStart(); return;
        }
        var irdaiOpt = t.closest("[data-irdai-opt]");
        if (irdaiOpt && !irdaiOpt.disabled &&
            typeof erIrdaiQuizAnswer === "function") {
          erIrdaiQuizAnswer(irdaiOpt.getAttribute("data-irdai-opt")); return;
        }
        var irdaiStop = t.closest("[data-irdai-quiz-stop]");
        if (irdaiStop && !irdaiStop.disabled &&
            typeof erIrdaiQuizStop === "function") {
          erIrdaiQuizStop(); return;
        }
        var cert = t.closest("[data-cert-open]");
        if (cert && !cert.disabled && typeof erCertOpen === "function") {
          erCertOpen(); return;
        }
        var gs = t.closest("[data-goal-save]");
        if (gs && !gs.disabled) { goalSetFromForm(); return; }
        var ge = t.closest("[data-goal-edit]");
        if (ge && !ge.disabled) { window.__erGoalEdit = goalLoad(); goalSave(null); renderHome(); return; }
        var gc = t.closest("[data-goal-clear]");
        if (gc && !gc.disabled) { goalSave(null); renderHome(); return; }
        var fmin = t.closest("[data-focus-min]");
        if (fmin && !fmin.disabled) { erFocusStart(parseInt(fmin.getAttribute("data-focus-min"), 10) * 60); return; }
        var ftog = t.closest("[data-focus-toggle]");
        if (ftog && !ftog.disabled) { erFocusToggle(); return; }
        var fres = t.closest("[data-focus-reset]");
        if (fres && !fres.disabled) { erFocusReset(); return; }
        var bc = t.closest("[data-bm-clear]");
        if (bc && !bc.disabled) { bmClearPaper(bc.getAttribute("data-bm-clear")); return; }
      });
