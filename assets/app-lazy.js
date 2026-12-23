/* ExamRankers app-lazy (13 Dec 2026 speed split): bookmark/
   mistake/report/goal/drill helper aur test-start click +
   intent-prefetch handler. app.js se alag hai taaki pehla page
   halka parse ho; idle par pehle se load hota hai, usse pehle
   ka click app.js ka capture stub dobara chalata hai, aur
   progress/click chain se pehle bhi pakki load hota hai.
   Naya bookmark/mistake/goal/drill sudhaar YAHIN karo. */

      function bmKey(t, i) {
        /* asli bmKey progress-tools.js mein hai; test/tools
           page wahan tak load hokar hi aate hain, ye sirf
           load-fail par crash rokne ke liye hai */
        return { pid: (t && t.__srcId) || (t && t.id) || "",
                 qi: (t && t.__origIdx) ? t.__origIdx[i] : i };
      }
      /* series page test card par bookmark badge: is paper ke
         bookmark kiye sawalon ki ginti; dabane par wahi bookmark
         drill khulti hai (data-bm-drill delegation). */

      function bmBadgeHtml(c) { return ""; }
      /* "मेरे बुकमार्क" card mein ek paper ke bookmark section-wise
         ginti — sirf verified multi-section paper mein (index entry ki
         sparse questions array ki length se verify hota hai, paper load
         kiye bina). Mixed/single-section paper mein khaali. */

      /* Galti Notebook (11 Dec 2026): har test ke galat sawal apne-aap
         localStorage "erMistakes" me {paperId:{qIdx:{n,gap,due,last}}}
         sahejte hain — sirf isi browser me, dusre students ka koi data
         nahi. Spaced revision: galat = kal due; sahi karne par gap
         1->2->4->8->16 din, uske baad sawal notebook se hat jata hai
         (seekha hua). Home par card + per-paper / aaj-due drill
         (retryOnly — history me nahi jati). */
      function mistLoad() { return {}; }
      function mistSave(m) {
        erLoadProgressTools(function (ok) {
          if (ok && window.mistSave !== mistSaveStub) window.mistSave(m);
        });
      }
      var mistSaveStub = mistSave;
      function recordMistakes(t, r) {
        erLoadProgressTools(function (ok) {
          if (ok && window.recordMistakes !== recordMistakesStub)
            window.recordMistakes(t, r);
        });
      }
      var recordMistakesStub = recordMistakes;
      function mistCounts() { return { total: 0, due: 0, map: {} }; }
      /* My Doubt List (12 Dec 2026): Report से नोट किए सवाल पहले
         सिर्फ़ attempt/progress के अंदर बंद रहते थे — कहीं दिखते
         नहीं थे, copy भी नहीं होते थे। अब सारी रिपोर्ट एक सूची
         में: टेस्ट, प्रश्न, कारण; सवाल खोलो, सूची copy करो,
         ठीक हो जाए तो हटाओ। सिर्फ़ अपना data, कहीं भेजा नहीं
         जाता — copy करके भेजना छात्र के हाथ में है। */
      var ER_REPORTS = 1;
      function reportsList() { return []; }
      function reportsRemove(testId, qi) {
        erLoadProgressTools(function (ok) {
          if (ok && window.reportsRemove !== reportsRemoveStub) {
            window.reportsRemove(testId, qi); renderHome();
          }
        });
        return false;
      }
      var reportsRemoveStub = reportsRemove;
      function reportsClearAll() {
        erLoadProgressTools(function (ok) {
          if (ok && window.reportsClearAll !== reportsClearAllStub) {
            window.reportsClearAll(); renderHome();
          }
        });
      }
      var reportsClearAllStub = reportsClearAll;
      function reportsCopyText() { return ""; }
      function reportsCopy(btn) {
        erLoadProgressTools(function (ok) {
          if (ok && window.reportsCopy !== reportsCopyStub)
            window.reportsCopy(btn);
        });
      }
      var reportsCopyStub = reportsCopy;
      function reportsOpen(testId, qi) {
        erLoadProgressTools(function (ok) {
          if (ok && window.reportsOpen !== reportsOpenStub)
            window.reportsOpen(testId, qi);
        });
        return true;
      }
      var reportsOpenStub = reportsOpen;
      /* Speed split (13 Dec 2026): galti-notebook (kaaran, drill),
         dhyaan timer, lakshya form, roz-quiz state aur custom/
         syllabus sahayak assets/home-study.js mein hain — bulawa
         sirf 'Meri padhai' card, unke click, tools ya roz-quiz
         finish se aata hai, pehla page halka khulta hai. Neeche
         sirf stub hain; home-study load hote hi asli function
         stub ki jagah le leta hai. erFocusReset stub no-op hai:
         timer home-study load hue bina chal hi nahi sakta. */
      function erStudyCall(name, args, stub) {
        erLoadHomeStudy(function (ok) {
          var fn = window[name];
          if (ok && fn && fn !== stub) fn.apply(null, args);
        });
      }
      function startMistakeDrill() { erStudyCall("startMistakeDrill", arguments, startMistakeDrill); }
      function startMistakeWhyDrill() { erStudyCall("startMistakeWhyDrill", arguments, startMistakeWhyDrill); }
      function mistClearPaper() { erStudyCall("mistClearPaper", arguments, mistClearPaper); }
      function goalSetFromForm() { erStudyCall("goalSetFromForm", arguments, goalSetFromForm); }
      function erFocusStart() { erStudyCall("erFocusStart", arguments, erFocusStart); }
      function erFocusToggle() { erStudyCall("erFocusToggle", arguments, erFocusToggle); }
      function erFocusReset() { /* timer load se pehle chal hi nahi sakta */ }
      function recordDailyDone(t, r) {
        if (!t || !t.dailyKey) return;
        erStudyCall("recordDailyDone", arguments, recordDailyDone);
      }

      /* Mera Lakshya (11 Dec 2026): pariksha countdown + roz ka
         sawal-lakshya. localStorage "erGoal" {name,date,daily} —
         sirf isi browser me, dusre students ka koi data nahi.
         Aaj ki pragati aaj ke attempts ke diye gaye jawabon se. */
      function goalLoad() {
        try { var g = JSON.parse(localStorage.getItem("erGoal") || "null"); return (g && typeof g === "object" && g.date) ? g : null; } catch (e) { return null; }
      }
      function goalSave(g) { try { if (g) localStorage.setItem("erGoal", JSON.stringify(g)); else localStorage.removeItem("erGoal"); } catch (e) {} }
      /* Saptahik Pragati (11 Dec 2026): pichle 7 din ki apni pragati.
         Sirf apne attempts se — dusre students ka koi data nahi.
         Pichle 7 din me koi attempt na ho to card nahi dikhta. */

      /* 28-din heatmap + accuracy trend (11 Dec 2026): sirf apne
         attempts se — dusro ka data nahi. */

      /* Speed split 4 (12 Dec 2026): फ्लैशकार्ड, बुकमार्क
         ड्रिल, सेक्शन टेस्ट aur Daily Quiz ka bhaari code ab
         assets/tools-ui.js mein hai — pehli baar inmein se koi
         shuru hone par hi load hota hai, pehla page halka
         khulta hai. Naya sudhaar usi file mein karo. Neeche
         sirf homepage card, result ke button aur chhote
         sahayak hain; entry stub tools load karke asli
         function bulate hain (load ke baad asli function
         stub ki jagah le leta hai). */
      var erFlash = null;
      function bmClearPaper(pid) {
        erLoadProgressTools(function (ok) {
          if (ok && window.bmClearPaper !== bmClearPaperStub)
            window.bmClearPaper(pid);
        });
      }
      var bmClearPaperStub = bmClearPaper;

      function secTestBtnHtml(examKey, secName, sec) { return ""; }

      function erFlashStart(pid) {
        erLoadTools(function (ok) { if (ok) erFlashStart(pid); });
      }
      function startBookmarkDrill(pid) {
        erLoadTools(function (ok) { if (ok) startBookmarkDrill(pid); });
      }
      function startBookmarkDrillSection(pid, secName) {
        erLoadTools(function (ok) {
          if (ok) startBookmarkDrillSection(pid, secName);
        });
      }
      function startBookmarkDrillChapter(chapterKey) {
        erLoadTools(function (ok) {
          if (ok) startBookmarkDrillChapter(chapterKey);
        });
      }
      function startDailyQuiz() {
        erLoadTools(function (ok) { if (ok) startDailyQuiz(); });
      }
      /* pichhle attempt se tulna — sirf user ke apne attempts se
         (attempts array, localStorage); pichhla attempt na ho to kuch nahi
         dikhta, koi andaza/ausat nahi. */

      /* Speed split 3 (12 Dec 2026): अपना टेस्ट खुद बनाओ,
         स्तर जाँच aur अध्याय-वार पढ़ाई Progress ka poora code ab
         assets/tools-ui.js mein hai — pehli baar inmein se koi
         page khulne par hi load hota hai, pehla page halka
         khulta hai. Naya sudhaar usi file mein karo. Neeche
         sirf homepage card aur unke chhote sahayak hain.
         diagResultHtml stub: asli report tools-ui deta hai. */

      /* Resume/Fresh/Pause ke saare click ek hi jagah se — home ke
         card, series row, Resume Tests aur pause modal, sab par
         hamesha kaam kare, chahe page kitni baar re-render ho.
         Tap par button turant "खुल रहा है…" dikhata hai, phir
         test khulta hai, taaki dheere phone par bhi tap ka asar
         dikhe aur double-tap se test do baar na khule. */
      document.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.id === "pause-modal" || t.id === "pause-confirm-modal") { unpauseTest(); return; }
        if (t.classList && t.classList.contains("modal-overlay")) { t.hidden = true; return; }
        if (t.closest("[data-fullscreen-btn]")) { toggleFullScreen(); return; }
        if (t.closest("#btn-resume")) { unpauseTest(); return; }
        if (t.closest("#btn-pause-confirm")) { confirmPauseTest(); return; }
        if (t.closest("#btn-pause-cancel")) { unpauseTest(); return; }
        if (t.closest("#btn-pause-tests")) { exitPausedToTests(); return; }
        if (t.closest("#btn-pause")) { pauseTest(); return; }
        /* Lazy click khand (tools/abhyaas/study/series/palette)
           data-start se pehle chalein — generic guard (13 Dec
           2026): sabse paas wala button/link agar data-start/
           resume/fresh nahi hai aur uspar koi data-* hai to
           ye click usi ka hai, test shuru nahi hoga. Pehle
           yahan ~150 selector ki soochi thi; naya lazy button
           jodne par soochi badalna bhoolne ka khatra bhi gaya. */
        var actBtn = t.closest("button,a");
        if (actBtn && !actBtn.hasAttribute("data-start") &&
            !actBtn.hasAttribute("data-resume") &&
            !actBtn.hasAttribute("data-fresh")) {
          for (var ai = 0; ai < actBtn.attributes.length; ai++) {
            if (actBtn.attributes[ai].name.indexOf("data-") === 0) return;
          }
        }
        var startAnc = t.closest("[data-start],[data-resume],[data-fresh]");
        if (startAnc) {
          var node = t;
          while (node && node !== startAnc) {
            if (node.attributes) {
              for (var ni = 0; ni < node.attributes.length; ni++) {
                if (node.attributes[ni].name.indexOf("data-") === 0) return;
              }
            }
            node = node.parentElement;
          }
        }
        var sb = t.closest("[data-start]");
        if (sb && !sb.disabled) { renderInstructions(sb.getAttribute("data-start")); return; }
        var rb = t.closest("[data-resume]");
        var fb = rb ? null : t.closest("[data-fresh]");
        var btn = rb || fb;
        if (!btn || btn.disabled) return;
        var testId = btn.getAttribute(rb ? "data-resume" : "data-fresh");
        if (erLoggedIn) enterFullScreenAuto();
        var oldText = btn.textContent;
        btn.disabled = true;
        btn.textContent = "खुल रहा है…";
        setTimeout(function () {
          if (rb) resumeTest(testId); else freshStart(testId);
          if (btn.isConnected) { btn.disabled = false; btn.textContent = oldText; }
        }, 30);
      });
      /* Intent prefetch (13 Dec 2026): card/button par mouse ruke
         ya keyboard focus aaye to click se pehle hi taiyaari —
         test ka data + test-ui chain, tools button par tools
         chain, andar ke page link par prefetch. Click par sab
         taiyaar milta hai, pehla test turant khulta hai.
         Suraksha: ek cheez ek hi baar, Data Saver / 2g par kuch
         nahi, login na ho to test/tools nahi (sirf page link),
         mouse sirf guzar jaye (90ms se kam) to download nahi. */
      var erIntentDone = {};
      function erIntentOk() {
        try {
          var c = navigator.connection;
          if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || "")))
            return false;
        } catch (e) {}
        return true;
      }
      function erIntentWarm(el) {
        if (!el || el.disabled || !erIntentOk()) return;
        var tb = el.closest ? el.closest("[data-start],[data-resume],[data-fresh]") : null;
        if (tb) {
          if (typeof erLoggedIn !== "undefined" && !erLoggedIn) return;
          var id = tb.getAttribute("data-start") ||
                   tb.getAttribute("data-resume") ||
                   tb.getAttribute("data-fresh");
          if (!id || erIntentDone["t:" + id]) return;
          erIntentDone["t:" + id] = 1;
          ensureTestData(id, function () {});
          erLoadTestUi(function () {});
          return;
        }
        var tool = el.closest ? el.closest(
          "[data-plan-open],[data-dash-open],[data-qs-open-page]," +
          "[data-custom-open],[data-diag-open],[data-syllabus-open]," +
          "[data-daily],[data-bm-flash],[data-pyq-analysis]") : null;
        if (tool) {
          if (typeof erLoggedIn !== "undefined" && !erLoggedIn) return;
          if (erIntentDone.tools) return;
          erIntentDone.tools = 1;
          erLoadTools(function () {});
          return;
        }
        var a = el.closest ? el.closest("a[href]") : null;
        if (a) {
          var href = a.getAttribute("href") || "";
          if (!/^[a-z0-9-]+\.html(#.*)?$/i.test(href)) return;
          var page = href.split("#")[0];
          if (page === location.pathname.split("/").pop()) return;
          if (erIntentDone["p:" + page]) return;
          erIntentDone["p:" + page] = 1;
          var l = document.createElement("link");
          l.rel = "prefetch"; l.setAttribute("as", "document"); l.href = page;
          document.head.appendChild(l);
        }
      }
      var erIntentTimer = null, erIntentEl = null;
      document.addEventListener("pointerover", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var el = e.target;
        if (!el || !el.closest) return;
        var hit = el.closest("[data-start],[data-resume],[data-fresh]," +
          "[data-plan-open],[data-dash-open],[data-qs-open-page]," +
          "[data-custom-open],[data-diag-open],[data-syllabus-open]," +
          "[data-daily],[data-bm-flash],[data-pyq-analysis],a[href]");
        if (!hit || hit === erIntentEl) return;
        erIntentEl = hit;
        if (erIntentTimer) clearTimeout(erIntentTimer);
        erIntentTimer = setTimeout(function () {
          erIntentTimer = null; erIntentWarm(hit);
        }, 90);
      }, { passive: true });
      document.addEventListener("pointerout", function (e) {
        if (erIntentEl && e.target === erIntentEl &&
            !(e.relatedTarget && erIntentEl.contains(e.relatedTarget))) {
          erIntentEl = null;
          if (erIntentTimer) { clearTimeout(erIntentTimer); erIntentTimer = null; }
        }
      }, { passive: true });
      document.addEventListener("focusin", function (e) {
        erIntentWarm(e.target);
      });
      /* tap dabte hi taiyaari shuru — click tak file aani shuru */
      document.addEventListener("pointerdown", function (e) {
        erIntentWarm(e.target);
      }, { passive: true });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        var openModal = document.querySelector(".modal-overlay:not([hidden])");
        if (openModal && openModal.id !== "pause-modal" && openModal.id !== "pause-confirm-modal") { openModal.hidden = true; return; }
        if (session && session.paused) unpauseTest();
        else if (fsOn && !fsElement()) toggleFullScreen();
      });
