/* ExamRankers home render (13 Dec 2026 speed split).
   renderHome ka asli code yahan hai; app.js ka stub pehli baar
   home view chahiye hone par ise load karta hai (index.html par
   preload). Category page par ye file tab tak nahi aati jab tak
   home view na khule. Badlaav yahin karo, app.js mein nahi. */
window.erRenderHomeReal = function renderHome(examKey, allPapers, sideOnly) {try{window.exitFullScreenAuto&&window.exitFullScreenAuto()}catch(e){}
        /* Speed split (13 Dec 2026): series page ka code lazy hai —
           pehli baar exam khulne par home-series.js load hota hai,
           phir wahi page dobara render ho jata hai (saari binding
           dusre render mein hoti hai). Load fail par home khul
           jata hai, agla click phir koshish karta hai. */
        if (examKey && typeof window.erSeriesPageHtml !== "function" &&
            !ER_SERIES_LOADED) {
          erSideOnly = openExamKeySide(examKey, sideOnly);
          erSaveView({ v: "home", exam: examKey || "", all: !!allPapers,
                       side: erSideOnly || "" });
          clearLastResult();
          openExamKey = examKey;
          showAllPapers = false;
          setInstrMode(false);
          setPlayerMode(false);
          applyYctTheme(isBookExam(openExamKey) || isYctPage());
          setTabs("series");
          app.innerHTML =
            '<div class="tb-loading" id="tb-loading" role="status">' +
            '<span class="tb-spinner" aria-hidden="true"></span>' +
            '<p class="tb-loading-title">Test Series</p>' +
            '<p>टेस्ट खुल रहा है, थोड़ा इंतज़ार करें…</p>' +
            '<button class="btn btn-ghost" type="button" id="tb-load-back">वापस जाएँ</button>' +
            '</div>';
          document.getElementById("tb-load-back").addEventListener("click", function () { renderHome(); });
          window.scrollTo(0, 0);
          var wantExamKey = examKey;
          erLoadHomeSeries(function (ok) {
            if (openExamKey !== wantExamKey) return;
            if (ok && typeof window.erSeriesPageHtml === "function")
              renderHome(wantExamKey, allPapers, sideOnly);
            else renderHome();
          });
          return;
        }
        erSideOnly = openExamKeySide(examKey, sideOnly);
        erSaveView({ v: "home", exam: examKey || "", all: !!allPapers,
                     side: erSideOnly || "" });
        clearLastResult();
        openExamKey = examKey || null;
        showAllPapers = !!allPapers && !openExamKey;
        setInstrMode(false);
        setPlayerMode(false);
        applyYctTheme(isBookExam(openExamKey) || isYctPage());
        setTabs(openExamKey ? "series" : (showAllPapers || erSideOnly === "papers" ? "papers"
          : (["resume", "practice", "study", "doubt"].indexOf(erSideOnly) !== -1 ? erSideOnly
          : (erSideOnly ? "series" : "home"))));
        var savedList = allProgress();
        var bellDot = document.getElementById("bell-dot");
        if (bellDot) bellDot.hidden = !savedList.length;
        var savedById = {};
        savedList.forEach(function (p) { savedById[p.testId] = p; });

        /* papers ko exam ke hisaab se baanto; har exam ke andar naya saal
           pehle, phir taarikh aur Shift 1, 2, 3 ke kram mein */
        var byExam = {};
        CATEGORIES.forEach(function (c, i) {
          var k = examKeyOf(c.id);
          if (!byExam[k]) byExam[k] = [];
          byExam[k].push({ c: c, idx: i, sk: paperSortKey(c) });
        });
        Object.keys(byExam).forEach(function (k) {
          byExam[k].sort(function (a, b) {
            return ((a.sk.grp || 0) - (b.sk.grp || 0)) || (b.sk.year - a.sk.year) || (a.sk.date - b.sk.date) || (a.sk.shift - b.sk.shift) || (a.idx - b.idx);
          });
        });
        if (openExamKey && !(byExam[openExamKey] && byExam[openExamKey].length)) openExamKey = null;
        if (!openExamKey && !showAllPapers && !erSideOnly) setTabs("home");

        function escAttr(s) { return esc(s).replace(/"/g, "&quot;"); }
        var bookIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>';
        var searchIc = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
        var catIcons = {
          yct: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v5.2L4.9 18a2 2 0 0 0 1.8 3h10.6a2 2 0 0 0 1.8-3L14 8.2V3"/><path d="M8.5 3h7"/><path d="M7.4 14.5h9.2"/><circle cx="12" cy="17.2" r="1.1"/><circle cx="14.6" cy="16.4" r="0.7"/></svg>',
          railway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14"/><path d="M9.5 20L11 16M14.5 20L13 16"/><path d="M9 13h.01M15 13h.01"/></svg>',
          ssc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9"/><path d="M3 12l9-7 9 7z"/></svg>',
          banking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/></svg>',
          state: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2.5 3.5L17 11H5"/></svg>',
        defence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V6z"/><path d="M9 11.5l2.2 2.2L15.5 9.5"/></svg>',
          other: bookIc
        };

        var icFile = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5h9L19 6.5v15H6z"/><path d="M14.5 2.5v4.5H19M9 11h6M9 14.5h6M9 18h4"/></svg>';
        var icClock = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
        var icAward = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.8 13.5L7 21l5-2.6L17 21l-1.8-7.5"/></svg>';
        var icCal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
        var icGlobe = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg>';

        var icTranslate = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';
        var icBolt = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z"/></svg>';
        var icArrowR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
        var icChev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9.5 6 6 6-6"/></svg>';

        /* home/series rows aur cards ke neeche section breakup — har jagah
           ek hi order/count (testBreakupFor). */
        function testSectionLineHtml(c) {
          var b = testBreakupFor(c);
          if (!b) return "";
          /* mixed paper (NTPC/ALP/Technician/JE/Group D): pattern counts
             hain, section-order nahi — note ke saath dikhao, taaki user
             section-wise kram ki ummeed na kare. Verified exams aur
             CDS/NDA (alag paper) mein note nahi. */
          var _k = examKeyOf(c.id);
          var _note = (_k && !SECTION_DATA[_k] && _k !== "cds" && _k !== "nda") ? " · सवाल मिले-जुले क्रम में" : "";
          return '<span class="test-sections">सेक्शन: ' + b + _note + '</span>';
        }
        function seriesBreakupLineHtml(key) {
          if (isBookExam(key)) return "";
          var bl = bankSectionsForKey(key);
          if (!bl.length) return "";
          if (key === "cds" || key === "nda") return '<span class="test-sections">अलग-अलग पेपर — हर विषय का अपना पेपर</span>';
          if (key === "afcat") return '<span class="test-sections">सेक्शन: ' + sectionBreakupText(bl) + ' · क्रम पेपर के अनुसार बदलता है</span>';
          var note = SECTION_DATA[key] ? "" : " · सवाल मिले-जुले क्रम में";
          return '<span class="test-sections">सेक्शन: ' + sectionBreakupText(bl) + note + '</span>';
        }
        function seriesInfoSectionsHtml(key) {
          if (isBookExam(key)) return "";
          var bl = bankSectionsForKey(key);
          if (!bl.length) return "";
          if (key === "cds" || key === "nda") return '<div><dt>सेक्शन</dt><dd>अलग-अलग पेपर — हर विषय का अपना पेपर (' + sectionBreakupText(bl) + ')</dd></div>';
          if (key === "afcat") return '<div><dt>सेक्शन (प्रति पेपर)</dt><dd>' + sectionBreakupText(bl) + ' — क्रम पेपर के अनुसार बदलता है</dd></div>';
          var note = SECTION_DATA[key] ? "" : " — सवाल मिले-जुले क्रम में हैं";
          return '<div><dt>सेक्शन (प्रति पेपर)</dt><dd>' + sectionBreakupText(bl) + note + '</dd></div>';
        }
        /* Card defer (13 Dec 2026): pehli khoj/PYQ par saare 1,812
           card ka poora HTML (5.7 MB) banta+parse hota tha, jabki
           cap ke kaaran sirf 60 dikhte hain — kamzor phone par
           ~1.4 second atak. Ab card sirf khaali khol (khoj/filter
           ke attribute ke saath) banta hai; andar ka bhaari hissa
           tabhi banta hai jab card asal mein dikhne lage
           (home-search applyHomeSearch window.erFillCard bulata
           hai). Ginati/khoj/filter/sort bilkul waise hi — koi
           test chhupta nahi, sirf na-dikhne wale card ka HTML
           nahi banta. English translator MutationObserver se
           baad mein bane card bhi translate kar deta hai. */
        var erPendingCards = {};
        /* fav/done ek baar padho — pehle har card par localStorage
           parse + attempts khoj hoti thi (1,812 baar) */
        var erFavSet = {}, erDoneSet = {};
        try { erFavLoad().forEach(function (id) { erFavSet[id] = 1; }); } catch (e) {}
        try { (attempts || []).forEach(function (r) { erDoneSet[r.testId] = 1; }); } catch (e) {}
        /* Card ki sthir khoj-jaankari (hay/year/type/cat) page
           khule rehne tak yaad rakho — home dobara render ho to
           pehli khoj phir bhaari nahi padti. fav/done/resume
           har baar taaza padhte hain. */
        var erCardStatic = window.__erCardStatic ||
          (window.__erCardStatic = {});
        window.erFillCard = function (card) {
          if (!card || !card.hasAttribute("data-er-pending")) return;
          var fn = erPendingCards[card.getAttribute("data-er-card")];
          if (!fn) return;
          delete erPendingCards[card.getAttribute("data-er-card")];
          card.removeAttribute("data-er-pending");
          card.innerHTML = fn();
        };
        function cardHtml(item, def, catTitle) {
          var c = item.c;
          var prog = savedById[c.id] || null;
          var st = erCardStatic[c.id];
          if (!st) {
            var secText = testBreakupFor(c).replace(/<[^>]+>/g, " ");
            st = erCardStatic[c.id] = {
              hay: (c.name + " " + (c.en || "") + " " + def.title + " " + (def.alias || "") + " " + catTitle + " " + secText).toLowerCase(),
              year: paperYear(c),
              lang: c.enOnly ? "en" : (c.hiOnly ? "hi" : "both"),
              type: erTestType(c).key,
              q: c.questions.length, min: c.minutes || 10,
              cat: erCatOfExam(def.key),
              pyq: erIsPyq(c) ? "1" : "0"
            };
          }
          var hay = st.hay;
          var yg = def.key + "-" + (item.sk.grp || 0) + "-" + item.sk.year;
          var sfAttrs = ' data-sf-year="' + st.year + '" data-sf-lang="' +
            st.lang + '" data-sf-type="' + st.type + '" data-sf-done="' +
            (erDoneSet[c.id] ? "1" : "0") +
            '" data-sf-resume="' + (prog ? "1" : "0") + '" data-sf-q="' + st.q +
            '" data-sf-min="' + st.min + '" data-sf-idx="' + item.idx + '" data-sf-cat="' + st.cat + '" data-sf-fav="' + (erFavSet[c.id] ? "1" : "0") +
            '" data-pyq="' + st.pyq + '" data-sf-exam="' + def.key + '"';
          erPendingCards[item.idx] = function () {
            var enParts = (c.en || "").split("\u00b7");
            var dateLine = enParts.length > 1 ? enParts.slice(1).join("\u00b7").trim() : "";
            var cardBody =
              '<span class="card-top"><span class="card-ic">' + c.icon + '</span><span class="card-tags"><span class="tag-type">' + erTestType(c).label + '</span><span class="tag-free">FREE</span></span></span>' +
              '<h3>' + esc(c.name) + '</h3>' +
              (dateLine ? '<p class="card-date">' + icCal + esc(dateLine) + '</p>' : '') +
              '<span class="card-meta2"><span>' + icFile + '<span class="num">' + c.questions.length + '</span> \u0938\u0935\u093e\u0932</span><span>' + icClock + '<span class="num">' + (c.minutes || 10) + '</span> \u092e\u093f\u0928\u091f</span><span class="card-pace"><span class="num">' + Math.round((c.minutes || 10) * 60 / Math.max(1, c.questions.length)) + '</span> \u0938\u0947\u0915\u0902\u0921/\u0938\u0935\u093e\u0932</span><span>' + icAward + '<span class="num">' + (Math.round(effQuestions(c) * (c.marksEach || 1) * 100) / 100) + '</span> \u0905\u0902\u0915</span>' + (erMarksNote(c) ? '<span class="marks-note">(' + esc(erMarksNote(c)) + ')</span>' : '') + (c.negLabel ? '<span class="neg">\u2212' + esc(c.negLabel) + ' \u0928\u0947\u0917\u0947\u091f\u093f\u0935</span>' : '<span class="neg-none">\u0915\u094b\u0908 \u0928\u0947\u0917\u0947\u091f\u093f\u0935 \u0928\u0939\u0940\u0902</span>') + '</span>' + testSectionLineHtml(c);
            if (prog) {
              var pctDone = prog.total ? Math.round(prog.answered / prog.total * 100) : 0;
              return erFavBtnHtml(c.id) + cardBody +
                '<p class="resume-info"><span class="num">' + prog.answered + '/' + prog.total + '</span> \u0938\u0935\u093e\u0932, <span class="num">' + fmtTime(prog.timeLeft) + '</span> \u092c\u091a\u093e \u00b7 ' + (prog.mode === "practice" ? "Practice mode" : "Exam mode") + '</p>' +
                '<span class="resume-track" aria-hidden="true"><span style="width:' + pctDone + '%"></span></span>' +
                '<span class="card-foot card-foot-resume">' +
                  '<button class="btn btn-primary btn-sm" type="button" data-resume="' + c.id + '">Resume</button>' +
                  '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + c.id + '">\u0928\u090f \u0938\u093f\u0930\u0947 \u0938\u0947 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902</button>' +
                '</span>';
            }
            return erFavBtnHtml(c.id) +
              '<button class="cat-card-main" type="button" data-start="' + c.id + '">' + cardBody +
              '<span class="card-foot"><span class="card-lang">' + icGlobe + (c.enOnly ? 'English only' : (c.hiOnly ? '\u0915\u0947\u0935\u0932 \u0939\u093f\u0902\u0926\u0940' : '\u0939\u093f\u0902\u0926\u0940 + English \u00b7 Bilingual')) + '</span><span class="cat-go"><span>Start Test</span><span aria-hidden="true">\u2192</span></span></span></button>';
          };
          return '<article class="cat-card' + (prog ? " has-resume" : "") +
            '" data-yg="' + yg + '" data-search="' + escAttr(hay) + '"' + sfAttrs +
            ' data-er-card="' + item.idx + '" data-er-pending="1"></article>';
        }

        function examHtml(def, catTitle) {
          var items = byExam[def.key];
          if (!items || !items.length) return "";
          var qn = 0, pn = 0, pqn = 0;
          items.forEach(function (it) { qn += it.c.questions.length;
            if (erIsPyq(it.c)) { pn++; pqn += it.c.questions.length; } });
          var cards = "", lastYg = null;
          var isYctExam = def.key === "ycthin" || def.key === "reasoning" || def.key === "pcsgs" || def.key === "secctl" || def.key === "upsi" || def.key === "lekhpal" || def.key === "mppsc" || def.key === "railsubj";
          items.forEach(function (it, ii) {
            var yg = isYctExam ? yctChapterOfId(it.c.id).chapter : (it.sk.grp || 0) + "-" + it.sk.year;
            if (yg !== lastYg) {
              lastYg = yg;
              var yc = 0, ypc = 0;
              for (var j = ii; j < items.length && (isYctExam ? yctChapterOfId(items[j].c.id).chapter : (items[j].sk.grp || 0) + "-" + items[j].sk.year) === yg; j++) { yc++; if (erIsPyq(items[j].c)) ypc++; }
              cards += '<div class="year-divider" data-yg="' + def.key + "-" + yg + '"><b class="num">' + esc(isYctExam ? yctChapterLabel(it) : (it.sk.label || it.sk.year)) + '</b><span data-yc-all="' + yc + '" data-yc-pyq="' + ypc + '">' + yc + ' पेपर</span></div>';
            }
            cards += cardHtml(it, def, catTitle);
          });
          return '<div class="exam-block" id="exam-' + def.key + '">' +
            '<div class="exam-head"><h3>' + esc(def.title) + '</h3><span class="exam-line"></span><span class="exam-count num" data-ec-all="' + items.length + ' पेपर · ' + qn + ' सवाल" data-ec-pyq="' + pn + ' PYQ पेपर · ' + pqn + ' सवाल">' + items.length + ' पेपर · ' + qn + ' सवाल</span></div>' +
            '<div class="cat-grid">' + cards + '</div></div>';
        }

        /* ek exam = ek series card: icon, title, Total/Free Tests, bhasha,
           andar ke pehle 3 paper + "+N more tests" — counts hamare apne */
        /* series ki bhasha — papers ke asal text se (Hindi/English dono,
           sirf Hindi, ya sirf English) */
        function seriesLangLabel(items, defKey) {
          if (defKey && seriesLangCache[defKey]) return seriesLangCache[defKey];
          var hasHi = false, hasEn = false;
          items.forEach(function (it) {
            if (it.c.__lang != null) {
              if (it.c.__lang & 1) hasHi = true;
              if (it.c.__lang & 2) hasEn = true;
              return;
            }
            if (it.c.enOnly) hasEn = true;
            it.c.questions.forEach(function (qq) {
              if (qq.qe || qq.hiMissing) hasEn = true;
              if (!it.c.enOnly && !qq.hiMissing) hasHi = true;
            });
          });
          var label = hasHi && hasEn ? "Hindi, English" : (hasHi ? "Hindi only" : "English only");
          if (defKey) seriesLangCache[defKey] = label;
          return label;
        }

        /* ek exam = ek series card: lilac band, badge, bolt pill, title,
           Total/Free Tests, bhasha, pehle 3 paper + "+N more tests",
           neeche chauda cyan "View Test Series" — counts hamare apne */
        function seriesCardHtml(def) {
          var items = byExam[def.key];
          if (!items || !items.length) return "";
          var bullets = items.slice(0, 3).map(function (it) {
            return '<span>' + esc(it.c.name) + '</span>';
          }).join("");
          if (items.length > 3) bullets += '<span class="series-more">+' + (items.length - 3) + ' more tests</span>';
          return '<button class="series-card" type="button" data-open-exam="' + def.key + '" aria-label="' + escAttr(def.title) + ' — ' + items.length + ' टेस्ट देखें">' +
            '<span class="series-band"><span class="series-badge">' + items[0].c.icon + '</span>' +
            '<span class="series-bolt" aria-hidden="true">' + icBolt + '</span></span>' +
            '<span class="series-body">' +
              '<h3>' + esc(def.title) + '</h3>' +
              '<span class="series-counts"><span><b class="num">' + items.length + '</b>Total Tests</span><span class="sep" aria-hidden="true">|</span><span class="free-part"><b class="num">' + items.length + '</b>Free Tests</span></span>' +
              '<span class="series-lang">' + icTranslate + seriesLangLabel(items, def.key) + '</span>' +
              seriesBreakupLineHtml(def.key) +
              (function () {
                var nP = 0, nF = 0;
                items.forEach(function (it) {
                  if (erIsPyq(it.c)) nP++; else nF++;
                });
                var parts = [];
                if (isBookExam(def.key)) parts.push("Chapter-wise " + items.length);
                else parts.push("Chapter-wise · Sectional");
                if (nP) parts.push("PYQ " + nP);
                if (nF && !isBookExam(def.key)) parts.push("Full Test " + nF);
                return '<span class="series-tabs-line">' + parts.join(" · ") + '</span>';
              })() +
              '<span class="series-divider" aria-hidden="true"></span>' +
              '<span class="series-bullets">' + bullets + '</span>' +
            '</span>' +
            '<span class="series-cta">View Test Series</span>' +
            '</button>';
        }

        /* series page ka code assets/home-series.js mein hai (upar loader dekho) */
        var seriesHtml = "", examCount = 0, openCat = null, openDef = null, openItems = null;
        var catInfos = [];
        EXAM_CATALOG.forEach(function (cat) {
          var cards = "", tn = 0, qn = 0, ptn = 0, pqn2 = 0, defs = [];
          cat.exams.forEach(function (def) {
            if (byExam[def.key] && byExam[def.key].length) {
              cards += seriesCardHtml(def); examCount++;
              defs.push(def);
              tn += byExam[def.key].length;
              byExam[def.key].forEach(function (it) { qn += it.c.questions.length;
                if (erIsPyq(it.c)) { ptn++; pqn2 += it.c.questions.length; } });
              if (def.key === openExamKey) { openCat = cat; openDef = def; openItems = byExam[def.key]; }
            }
          });
          if (!defs.length) return;
          var band = '<div class="cat-band"><span class="cat-band-ic">' + (catIcons[cat.cat] || bookIc) + '</span>' +
            '<div class="cat-band-text"><h2>' + esc(cat.title) + '</h2><p>' + esc(cat.sub) + '</p></div>' +
            '<span class="cat-band-count num" data-bc-all="' + tn + ' टेस्ट<br>' + qn + ' सवाल" data-bc-pyq="' + ptn + ' PYQ पेपर<br>' + pqn2 + ' सवाल">' + tn + ' टेस्ट<br>' + qn + ' सवाल</span></div>';
          catInfos.push({ cat: cat, band: band, defs: defs, cards: cards });
        });
        /* homepage arrangement (arrangement research): bade exam
           pehle, vishayvaar teesra; catalogue ke upar category-pill
           filter — pill dabane par wahi shreni dikhti hai. */
        var catPriority = { ssc: 0, railway: 1, yct: 2, defence: 3, banking: 4, state: 5, other: 6 };
        catInfos.sort(function (a, b) {
          var pa = catPriority[a.cat.cat] != null ? catPriority[a.cat.cat] : 9;
          var pb = catPriority[b.cat.cat] != null ? catPriority[b.cat.cat] : 9;
          return pa - pb;
        });
        seriesHtml = catInfos.map(function (info) {
          return '<section class="cat-block cat-' + info.cat.cat + '" id="cat-' + info.cat.cat + '">' + info.band +
            '<div class="series-grid">' + info.cards + '</div></section>';
        }).join("");
        var catPillLabels = { ssc: "SSC", railway: "Railway", yct: "Subject-wise", defence: "Defence", banking: "Banking", state: "BPSC", other: "अन्य" };
        var erPillHtml = '<nav class="er-cat-pills" data-home-extra aria-label="श्रेणी चुनो">' +
          '<button type="button" class="er-cat-pill active" data-cat-filter="all" aria-pressed="true">सभी</button>' +
          catInfos.map(function (info) {
            return '<button type="button" class="er-cat-pill" data-cat-filter="' + info.cat.cat + '" aria-pressed="false">' + esc(catPillLabels[info.cat.cat] || info.cat.title) + '</button>';
          }).join("") + '</nav>';
        /* saare 428 paper cards (search / Previous Year Papers) tabhi
           banao jab dikhane hon — home khulte hi banane se phone atak
           jata tha, jabki default view mein woh chhupe rehte hain */
        ensureTestSections = function () {
          var el = document.getElementById("test-sections");
          if (!el || el.getAttribute("data-built")) return;
          var sectionsHtml = "";
          catInfos.forEach(function (info) {
            var blocks = "";
            info.defs.forEach(function (def) { blocks += examHtml(def, info.cat.title); });
            sectionsHtml += '<section class="cat-block cat-' + info.cat.cat + '">' + info.band + blocks + '</section>';
          });
          el.innerHTML = sectionsHtml;
          el.setAttribute("data-built", "1");
        };

        var checkIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
        /* Resume khaali haalat (13 Dec 2026): koi adhura test na
           ho to bhi Resume view mein saaf empty card dikhe —
           homepage par ye chhupa rehta hai (data-empty), sirf
           sidebar Resume click par applyHomeSearch dikhata hai */
        var adhureHtml = "";
        if (!savedList.length) {
          adhureHtml =
            '<section class="resume-section" id="adhure-tests" data-empty="1" style="display:none" aria-label="Resume Tests">' +
              '<div class="resume-head"><h2>Resume Tests</h2></div>' +
              '<p class="card-sub">' +
              (window.erUiLangPref === "en"
                ? "No test is in progress. Start a test and leave it midway — it will appear here to resume."
                : "अभी कोई अधूरा टेस्ट नहीं है। कोई टेस्ट शुरू करके बीच में छोड़ोगे तो वह यहाँ जारी करने के लिए आएगा।") +
              '</p>' +
              '<button class="btn btn-primary" type="button" data-er-scroll="series-sections">' +
              (window.erUiLangPref === "en" ? "View Test Series" : "टेस्ट सूची देखें") +
              '</button></section>';
        }
        if (savedList.length) {
          adhureHtml =
            '<section class="resume-section" id="adhure-tests" aria-label="Resume Tests">' +
              '<div class="resume-head"><h2>Resume Tests</h2><span class="resume-count num">' + savedList.length + '</span>' +
              '<p>अधूरे टेस्ट जहाँ छोड़े थे, वहीं से जारी करो।</p></div>' +
              '<div class="resume-list">' +
              savedList.map(function (p) {
                return '<div class="resume-row"><div class="resume-main"><b>' + esc(p.name) + '</b>' +
                  '<span><span class="num">' + p.answered + '/' + p.total + '</span> सवाल, <span class="num">' + fmtTime(p.timeLeft) + '</span> बचा · ' + (p.mode === "practice" ? "Practice mode" : "Exam mode") + '</span></div>' +
                  '<div class="resume-actions">' +
                    '<button class="btn btn-primary btn-sm" type="button" data-resume="' + p.testId + '">Resume</button>' +
                    '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + p.testId + '">नए सिरे से शुरू करें</button>' +
                  '</div></div>';
              }).join("") +
              '</div></section>';
        }
        /* Your Exams row hataya (homepage clean, 11 Dec 2026) — wahi 18
           exams "अपनी परीक्षा चुनो" grid mein pehle se hain; duplicate row
           sirf jagah khati thi. Koi exam/test delete nahi hua. */

        /* ===== ExamRank brief homepage: hero -> trust -> categories ->
           section/year -> how -> PYQ strips -> series catalogue ->
           why free -> FAQ -> footer CTA. Counts site se gin kar
           (CATEGORIES / totalQuestions) — invent nahi. (11 Dec 2026:
           Your Exams row, Popular rows aur Sample-Result section hataye
           — wahi cheez dobara dikhate the.) ===== */
        var erTotalTests = CATEGORIES.length;
        var erTotalQ = totalQuestions();
        function erCountCat(catKey) {
          var tn = 0, qn = 0;
          EXAM_CATALOG.forEach(function (cat) {
            if (cat.cat !== catKey) return;
            cat.exams.forEach(function (def) {
              (byExam[def.key] || []).forEach(function (it) { tn++; qn += it.c.questions.length; });
            });
          });
          return { t: tn, q: qn };
        }
        function erCountExam(key) {
          var tn = 0, qn = 0;
          (byExam[key] || []).forEach(function (it) { tn++; qn += it.c.questions.length; });
          return { t: tn, q: qn };
        }
        /* home category card par bookmark pill: is category/exam ke
           papers mein bookmark kiye gaye sawalon ki ginti — sirf user
           ke apne browser ka data (bmLoad), koi dusre student ka data
           nahi. 0 ho to pill dikhta hi nahi. */
        function bmCountKeys(keys) {
          var m = bmLoad(), n = 0;
          keys.forEach(function (k) {
            (byExam[k] || []).forEach(function (it) { var a = m[it.c.id]; if (a) n += a.length; });
          });
          return n;
        }
        function bmCountCat(catKey) {
          var keys = [];
          EXAM_CATALOG.forEach(function (cat) {
            if (cat.cat !== catKey) return;
            cat.exams.forEach(function (def) { keys.push(def.key); });
          });
          return bmCountKeys(keys);
        }
        function bmTotal() {
          var m = bmLoad(), n = 0;
          Object.keys(m).forEach(function (k) { n += (m[k] || []).length; });
          return n;
        }
        function erFmt(n) { return n.toLocaleString("en-IN"); }
        var erHeroEn = window.erUiLangPref === "en"; /* er-m1655 */
        var erHeroHtml =
          '<section class="er-hero" data-home-extra aria-label="ExamRankers">' +
            '<div class="er-hero-main">' +
            '<span class="er-free-pill">' + (erHeroEn ? "SSC · Railway · Defence — All Tests Completely Free" : "SSC · रेलवे · डिफेंस — सभी टेस्ट बिल्कुल फ्री") + '</span>' +
            '<h1>' + (erHeroEn ? 'Exam preparation,<br><span class="er-hero-hl">start with a test.</span>' : 'परीक्षा की तैयारी,<br><span class="er-hero-hl">टेस्ट से शुरू करो।</span>') + '</h1>' +
            '<p><b class="num">' + erFmt(erTotalTests) + (erHeroEn ? ' Tests</b> · <b class="num">' : ' टेस्ट</b> · <b class="num">') + erFmt(erTotalQ) + (erHeroEn ? ' Questions</b> · Real PYQ papers · Detailed solution for every question. No payment after login.</p>' : ' सवाल</b> · असली PYQ पेपर · हर सवाल का विस्तृत हल। लॉगिन के बाद कोई पेमेंट नहीं।</p>') +
            '<div class="er-hero-ctas">' +
              '<button class="er-cta-primary" type="button" data-er-start>Start Free Test</button>' +
              '<button class="er-cta-secondary" type="button" data-er-allpapers>' + (erHeroEn ? "View PYQ Papers" : "PYQ Papers देखें") + '</button>' +
            '</div>' +
            '<div class="er-hero-search">' + searchIc +
              '<input id="er-hero-search" type="search" autocomplete="off" placeholder="' + (erHeroEn ? "Search SSC CGL, RRB NTPC, ALP…" : "SSC CGL, RRB NTPC, ALP खोजें…") + '" aria-label="' + (erHeroEn ? "Search tests" : "टेस्ट खोजें") + '">' +
            '</div>' +
            '<div class="er-hero-pop"><span>' + (erHeroEn ? "Popular:" : "लोकप्रिय:") + '</span>' +
              '<button type="button" data-er-pop="SSC CGL">SSC CGL</button>' +
              '<button type="button" data-er-pop="RRB NTPC">RRB NTPC</button>' +
              '<button type="button" data-er-pop="AFCAT">AFCAT</button>' +
              '<button type="button" data-er-pop="सामान्य विज्ञान">' + (erHeroEn ? "General Science" : "सामान्य विज्ञान") + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="er-hero-art" aria-hidden="true"><div class="er-rank-card">' +
            '<h3>टेस्ट के बाद ऐसा रिज़ल्ट</h3>' +
            '<div class="er-rank-big">132.5/200 <small>नमूना</small></div>' +
            '<div class="er-rank-bars"><i style="height:68%"></i><i style="height:79%"></i><i style="height:71%"></i><i style="height:86%"></i></div>' +
            '<div class="er-rank-labels"><span>Quant</span><span>Reasoning</span><span>एक्यूरेसी</span><span>हल किए</span></div>' +
            '<div class="er-rank-foot"><span>स्कोर पहले</span><span>सेक्शन-वार एनालिसिस</span></div>' +
          '</div></div>' +
          '</section>'; /* trust strip hatayi (11 Dec): wahi counts/free/login hero mein pehle se hain */
        var erCatDefs = [
          { title: "SSC", exams: "CGL · CHSL · GD Constable · MTS", icon: catIcons.ssc, counts: erCountCat("ssc"), bm: bmCountCat("ssc"), attr: 'data-er-scroll="cat-ssc"' },
          { title: "Railway", exams: "RRB ALP · NTPC · Group D · JE · RPF SI · Technician", icon: catIcons.railway, counts: erCountCat("railway"), bm: bmCountCat("railway"), attr: 'data-er-scroll="cat-railway"' },
          { title: "Subject-wise Test", exams: "सामान्य विज्ञान · GK · कंप्यूटर · English Tests", icon: catIcons.yct, counts: erCountCat("yct"), bm: bmCountCat("yct"), attr: 'data-er-scroll="cat-yct"' },
          { title: "Defence", exams: "CDS · NDA · AFCAT · Agniveer", icon: catIcons.defence, counts: erCountCat("defence"), bm: bmCountCat("defence"), attr: 'data-er-scroll="cat-defence"' },
          { title: "Banking", exams: "IBPS Clerk · IBPS PO", icon: catIcons.banking, counts: erCountCat("banking"), bm: bmCountCat("banking"), attr: 'data-er-scroll="cat-banking"' },
          { title: "BPSC", exams: "BPSC CCE Prelims", icon: catIcons.state, counts: erCountCat("state"), bm: bmCountCat("state"), attr: 'data-er-scroll="cat-state"' }
        ];
        var erCatHtml =
          '<section data-home-extra aria-label="परीक्षा श्रेणियाँ">' +
            '<div class="er-sec-head"><h2>अपनी परीक्षा चुनो</h2></div>' +
            '<div class="er-cat-grid">' +
            erCatDefs.filter(function (d) { return d.counts.t > 0; }).map(function (d) {
              return '<button class="er-cat-card" type="button" ' + d.attr + '>' +
                '<span class="er-cat-top"><span class="er-cat-ic">' + d.icon + '</span><span class="tag-free">FREE</span></span>' +
                '<h3>' + esc(d.title) + '</h3><span class="er-cat-exams">' + esc(d.exams) + '</span>' +
                '<span class="er-cat-counts"><b class="num">' + erFmt(d.counts.t) + '</b> Tests · <b class="num">' + erFmt(d.counts.q) + '</b> Questions' + (d.bm ? '<span class="er-bm-pill">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4.2L6 21z"/></svg>' + '<span class="num">' + d.bm + '</span> बुकमार्क</span>' : '') + '</span>' +
              '</button>';
            }).join("") +
            '</div></section>';

        /* ===== PYQ section (15 Dec 2026, Amarjeet: "PYQ section
           bana do"): homepage par bada PYQ hissa aur Previous
           Year Papers page ke upar wahi exam/year chunav.
           Ginati asal data se — sirf original paper (erIsPyq),
           mock/practice PYQ mein nahi milte. Card dabane par
           wahi exam/saal filter lag kar PYQ page khulta hai
           (home-search erPyqOpen). */
        var erPyqEn = window.erUiLangPref === "en";
        var erPyqExams = [], erPyqYears = {}, erPyqTotal = 0, erPyqQ = 0;
        EXAM_CATALOG.forEach(function (cat) {
          cat.exams.forEach(function (def) {
            var items = (byExam[def.key] || []).filter(function (it) { return erIsPyq(it.c); });
            if (!items.length) return;
            var q = 0, yrs = {};
            items.forEach(function (it) {
              q += it.c.questions.length;
              var y = paperYear(it.c);
              if (y) { yrs[y] = 1; erPyqYears[y] = (erPyqYears[y] || 0) + 1; }
            });
            erPyqTotal += items.length; erPyqQ += q;
            erPyqExams.push({ key: def.key, title: def.title, cat: cat.cat,
              n: items.length, q: q, icon: items[0].c.icon,
              years: Object.keys(yrs).sort(function (a, b) { return b - a; }) });
          });
        });
        erPyqExams.sort(function (a, b) { return b.n - a.n; });
        var erPyqYearList = Object.keys(erPyqYears).sort(function (a, b) { return b - a; });
        function erPyqExamCards() {
          return erPyqExams.map(function (e) {
            return '<button class="er-pyq-exam" type="button" data-pyq-exam="' + e.key + '">' +
              '<span class="er-pyq-exam-top"><span class="er-pyq-exam-ic">' + e.icon + '</span>' +
              '<span class="tag-free">FREE</span></span>' +
              '<b>' + esc(e.title) + '</b>' +
              '<span class="er-pyq-exam-meta"><span class="num">' + e.n + '</span> PYQ ' +
              (erPyqEn ? "papers" : "पेपर") + ' · <span class="num">' + erFmt(e.q) + '</span> ' +
              (erPyqEn ? "questions" : "सवाल") + '</span>' +
              '<span class="er-pyq-exam-years num">' + e.years.slice(0, 4).join(" · ") +
              (e.years.length > 4 ? " …" : "") + '</span>' +
              '<span class="er-pyq-exam-lang">' + icGlobe + 'हिंदी + English</span>' +
              '</button>';
          }).join("");
        }
        function erPyqYearChips() {
          return erPyqYearList.map(function (y) {
            return '<button class="er-pyq-year" type="button" data-pyq-year="' + y + '">' +
              '<span class="num">' + y + '</span><small class="num">' + erPyqYears[y] + '</small></button>';
          }).join("");
        }
        var erPyqHeadInner =
          '<div class="er-pyq-band">' +
            '<div class="er-pyq-band-text">' +
              '<span class="er-pyq-kicker">PYQ · Previous Year Papers</span>' +
              '<h2>' + (erPyqEn ? "Real papers from past years" : "पिछले सालों के असली पेपर") + '</h2>' +
              '<p><b class="num">' + erPyqTotal + '</b> ' + (erPyqEn ? "original papers" : "असली पेपर") +
              ' · <b class="num">' + erFmt(erPyqQ) + '</b> ' + (erPyqEn ? "questions" : "सवाल") +
              ' · ' + (erPyqEn ? "detailed solution with every question" : "हर सवाल का विस्तृत हल") + '</p>' +
              '<span class="er-pyq-badges"><span class="tag-free">FREE</span>' +
              '<span class="er-pyq-lang">' + icGlobe + 'हिंदी + English</span></span>' +
            '</div>' +
            '<button class="er-pyq-all" type="button" data-pyq-all>' +
              (erPyqEn ? "View all PYQ papers" : "सभी PYQ पेपर देखें") + ' →</button>' +
          '</div>' +
          '<p class="er-pyq-subj-note">' + (erPyqEn ? "Subject-wise PYQ — choose a subject, then a chapter, then Part 1, Part 2…" : "Subject-wise PYQ — पहले Subject चुनो, फिर Chapter, फिर Part 1, Part 2…") + '</p>' +
          '<div class="er-pyq-subj-grid">' + '<button class="er-pyq-subj" type="button" data-pyq-subject="Maths"><b>' + (erPyqEn ? "Maths" : "गणित") + '</b><span class="num">11,010</span> ' + (erPyqEn ? "PYQ questions" : "PYQ सवाल") + ' · <span class="num">19</span> ' + (erPyqEn ? "chapters" : "Chapter") + '<span class="tag-free">FREE</span></button>' +'<button class="er-pyq-subj" type="button" data-pyq-subject="Reasoning"><b>' + (erPyqEn ? "Reasoning" : "रीज़निंग") + '</b><span class="num">9,109</span> ' + (erPyqEn ? "PYQ questions" : "PYQ सवाल") + ' · <span class="num">16</span> ' + (erPyqEn ? "chapters" : "Chapter") + '<span class="tag-free">FREE</span></button>' +'<button class="er-pyq-subj" type="button" data-pyq-subject="GK"><b>' + (erPyqEn ? "General Awareness" : "सामान्य जागरूकता") + '</b><span class="num">9,593</span> ' + (erPyqEn ? "PYQ questions" : "PYQ सवाल") + ' · <span class="num">11</span> ' + (erPyqEn ? "chapters" : "Chapter") + '<span class="tag-free">FREE</span></button>' +'<button class="er-pyq-subj" type="button" data-pyq-subject="English"><b>' + (erPyqEn ? "English" : "English") + '</b><span class="num">3,918</span> ' + (erPyqEn ? "PYQ questions" : "PYQ सवाल") + ' · <span class="num">12</span> ' + (erPyqEn ? "chapters" : "Chapter") + '<span class="tag-free">FREE</span></button>' + '<button class="er-pyq-subj" type="button" data-pyq-subject="Science"><b>' + (erPyqEn ? "Science" : "विज्ञान") + '</b><span class="num">4,159</span> ' + (erPyqEn ? "PYQ questions" : "PYQ सवाल") + ' · <span class="num">5</span> ' + (erPyqEn ? "chapters" : "Chapter") + '<span class="tag-free">FREE</span></button>' + '</div>';
        var erPyqSectionHtml =
          '<section class="er-pyq-section" data-home-extra aria-label="PYQ Previous Year Papers">' +
          erPyqHeadInner + '</section>';
        var erPyqPageHeadHtml =
          '<section class="er-pyq-section er-pyq-pagehead" id="er-pyq-head" hidden aria-label="PYQ Previous Year Papers">' +
          erPyqHeadInner + '</section>';
        var erHowHtml = '';
        /* "लोकप्रिय टेस्ट" ki 6 rows hatayi (homepage clean, 11 Dec 2026) —
           wahi 6 pehle paper series catalogue mein neeche pehle se hain.
           Sirf PYQ wali do strips rakhi hain — id="popular-tests" wahi hai,
           kyunki "Start Free Test" button yahin scroll karta hai. */
        /* Homepage duplicate/galti wale hisse hataye
           (13 Dec 2026): PYQ strip (galat 1,812 paper
           ginati), why-free, FAQ, final CTA — wahi baat
           hero/sidebar/topnav par pehle se hai. */

        app.innerHTML =
          '<div class="view-in tb-home">' +
          erHeroHtml +
          (openExamKey ? '' : adhureHtml) +
          '<p class="search-count num" id="search-count" aria-live="polite"></p>' +
          erPyqPageHeadHtml +
          erSfBarHtml() +
          erCatHtml +
          /* er-m1535: home par ek chhota kendra-khojo box; lambi
             kendra pankti home par nahi, section-wise kendra
             My Study ke andar hi khulte hain. */
          (openExamKey ? '' :
            '<section data-home-extra aria-label="' +
            (erHeroEn ? 'Find a study centre' : 'केंद्र खोजो') +
            '" style="margin:14px 0 4px">' +
            '<button type="button" onclick="window.__erGoKendra&&window.__erGoKendra()" ' +
            'style="width:100%;min-height:60px;display:flex;align-items:center;gap:12px;' +
            'text-align:left;padding:12px 16px;border:1.5px solid var(--line,#d7dee8);' +
            'border-radius:16px;background:var(--surface,#fff);color:inherit;' +
            'font:inherit;cursor:pointer">' +
            '<span aria-hidden="true" style="font-size:22px;line-height:1">🔎</span>' +
            '<span style="flex:1;min-width:0"><b style="display:block;font-size:16.5px">' +
            (erHeroEn ? 'Find a Study Centre' : 'केंद्र खोजो') + '</b>' +
            '<span style="display:block;font-size:13px;opacity:.75">' +
            (erHeroEn ? '97 centres, subject-wise — tap to search'
                      : '97 केंद्र, विषय के अनुसार — खोजने के लिए दबाओ') +
            '</span></span>' +
            '<span aria-hidden="true" style="font-size:20px;opacity:.6">›</span>' +
            '</button></section>') +
          erPyqSectionHtml +
          (openExamKey && openDef && typeof window.erSeriesPageHtml === "function" ?
            window.erSeriesPageHtml(openDef, openCat, openItems, {
              savedById: savedById, icTranslate: icTranslate,
              icChev: icChev, testSectionLineHtml: testSectionLineHtml,
              seriesInfoSectionsHtml: seriesInfoSectionsHtml,
              seriesLangLabel: seriesLangLabel }) :
            '<div id="series-page" style="display:none"></div>') +
          erPillHtml +
          '<div id="series-sections">' + seriesHtml + '</div>' +
          '<div id="test-sections"></div>' +
          '<div class="no-results" id="no-results" hidden><b>कोई टेस्ट नहीं मिला</b><p>कोई बात नहीं, दूसरा नाम लिखकर खोजिए।</p><button class="btn btn-ghost btn-sm" id="no-results-clear" type="button">खोज साफ़ करें</button></div>' +
          (openExamKey ? "" : '<div id="er-study-slot" data-home-extra aria-hidden="true" style="min-height:700px"></div>') +
          erHowHtml +
          '<footer class="site-foot" data-home-extra><div class="foot-line"><span class="foot-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-1.8-1.5-4-2-7.5-2v14c3.5 0 5.7.5 7.5 2 1.8-1.5 4-2 7.5-2V4c-3.5 0-5.7.5-7.5 2z"/><path d="M12 6v14"/></svg></span></div>' +
          '<b>ExamRankers</b> · अभी 100% फ्री।<br>' +
          'छात्रों के लिए मेहनत से बनाई गई है — हर छात्र बिना पैसे अभ्यास कर सके, यही कोशिश है।<br>' +
          'किसी सरकारी संस्था से जुड़ा नहीं है।</footer>' +
          '</div>';

        app.querySelectorAll("[data-open-exam]").forEach(function (b) {
          b.addEventListener("click", function () { var _h=document.getElementById("header-search"),_r=document.getElementById("er-hero-search"); if(_h)_h.value=""; if(_r)_r.value=""; renderHome(b.getAttribute("data-open-exam")); });
        });
        app.querySelectorAll("[data-pyq-subject]").forEach(function (b) {
          b.addEventListener("click", function () {
            var subj = b.getAttribute("data-pyq-subject");
            if (window.erLoadHomeSearch) window.erLoadHomeSearch(function () {
              if (window.erPyqSubject) window.erPyqSubject(subj);
            });
          });
        });
        app.querySelectorAll("[data-pyq-exam],[data-pyq-year],[data-pyq-all]").forEach(function (b) {
          b.addEventListener("click", function () {
            var ex = b.getAttribute("data-pyq-exam");
            var yr = b.getAttribute("data-pyq-year");
            if (typeof window.erPyqOpen === "function") window.erPyqOpen(ex, yr);
            else if (typeof erLoadHomeSearch === "function")
              erLoadHomeSearch(function (ok) {
                if (ok && typeof window.erPyqOpen === "function") window.erPyqOpen(ex, yr);
                else if (typeof erSideAction === "function") erSideAction("papers");
              });
            else if (typeof erSideAction === "function") erSideAction("papers");
          });
        });
        app.querySelectorAll("[data-cat-filter]").forEach(function (b) {
          b.addEventListener("click", function () {
            var f = b.getAttribute("data-cat-filter");
            if (erSideOnly && ["resume", "practice", "study", "doubt"]
                .indexOf(erSideOnly) === -1) {
              /* side-only mein pill = sirf wahi category khule,
                 link bhi usi ka ho jaye */
              erSideOnly = f === "all" ? "series" : "cat:" + f;
              erSaveView({ v: "home", exam: "", all: false,
                           side: erSideOnly });
              try {
                var wantHash = f === "all" ? "#test-series" : "#exams-" + f;
                if (window.location.hash !== wantHash)
                  history.pushState(null, "", wantHash);
              } catch (e) {}
              applyHomeSearch();
              return;
            }
            app.querySelectorAll("[data-cat-filter]").forEach(function (x) {
              var on = x === b;
              x.classList.toggle("active", on);
              x.setAttribute("aria-pressed", on ? "true" : "false");
            });
            app.querySelectorAll("#series-sections .cat-block").forEach(function (blk) {
              blk.style.display = (f === "all" || blk.id === "cat-" + f) ? "" : "none";
            });
          });
        });
        var backBtn = document.getElementById("exam-back");
        if (backBtn) backBtn.addEventListener("click", function () {
          var catId = openCat ? "cat-" + openCat.cat : null;
          renderHome();
          if (catId) {
            var el = document.getElementById(catId);
            if (el) el.scrollIntoView({ block: "start" });
          }
        });
        var siBtn = document.getElementById("sections-info-btn");
        if (siBtn) siBtn.addEventListener("click", function () {
          var panel = document.getElementById("sections-info");
          var open = panel.hidden;
          panel.hidden = !open;
          siBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        /* data-start ke click delegated handler sambhalta hai (neeche) —
           search wale cards baad mein bante hain, unpar bhi chalega */
        /* Resume/Fresh ke click ek hi delegated handler sambhalta hai
           (TEST ENGINE ke paas) — re-render par binding chhutne ka
           khatra nahi, aur tap par turant feedback milta hai */

        /* header search ka filter (applyHomeSearch shell code mein hai) */
        document.getElementById("no-results-clear").addEventListener("click", function () { clearHomeSearch(true); });
        erSfBind();
        if (typeof erHomeSearchNeeded !== "function" || erHomeSearchNeeded())
          applyHomeSearch();
        erFillHomeStudy();
        erFillInstall();
        /* series page ka code (home-series.js,
           ~8.3 KB gzip) ab khaali samay mein pehle se NAHI aata —
           sirf exam/series ki taraf sanket (hover/focus/tap)
           milne par load hota hai, taaki homepage par rehne
           wale aam session use download/parse na karein. Sanket
           click se pehle milta hai, isliye exam page pehle
           jaisa hi turant khulta hai; bina sanket seedha click
           ho to wahi load hokar page render ho jata hai. */
        if (!openExamKey && typeof window.erSeriesPageHtml !== "function" &&
            !window.__erSeriesIntent) {
          window.__erSeriesIntent = 1;
          var erSeriesSel = "[data-open-exam],[data-examlink]," +
            "[data-nav-cat],[data-side='series']," +
            "[data-side='papers'],[data-side^='cat:']," +
            "[data-er-allpapers],[data-series-jump]";
          var erSeriesIntent = function (ev) {
            var t = ev.target;
            if (!t || !t.closest || !t.closest(erSeriesSel)) return;
            ["pointerover", "focusin", "touchstart"].forEach(
              function (type) {
                document.removeEventListener(type, erSeriesIntent, true);
              });
            erLoadHomeSeries(function () {});
          };
          ["pointerover", "focusin", "touchstart"].forEach(
            function (type) {
              document.addEventListener(type, erSeriesIntent,
                { capture: true, passive: true });
            });
        }

        window.scrollTo(0, 0);
      };
/* Homepage half expander (13 Dec 2026 ko home-cards.js se
   yahan aaya): lambe homepage list ko "sabhi dekho / kam
   dekho" button ke peeche rakho. home-render pehle paint ke
   saath load hota hai, isliye button turant lagte hain —
   pehle ye 77 KB home-cards.js ke idle load ke baad aate
   the, tab tak poori lambi list khuli dikhti thi aur phir
   sikud jaati thi. MutationObserver se dobara render par
   bhi lag jata hai; hh-cap/data-hh-done dohre button rokte
   hain. Naya grid cap karna ho to enhance() mein jodo. */
/* homepage half expander (11 Dec 2026): lambe homepage list ko
   "sabhi dekho / kam dekho" button ke peeche rakho. Render ke baad
   chalta hai; home dobara render ho to phir lag jata hai. */
(function () {
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  function addMore(grid, total, mobileOnly) {
    if (!grid || grid.classList.contains("hh-cap")) return;
    grid.classList.add("hh-cap");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hh-more" + (mobileOnly ? " hh-more-monly" : "");
    btn.setAttribute("aria-expanded", "false");
    function label() {
      var open = grid.classList.contains("hh-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.innerHTML = (open ? "कम देखो" : "सभी देखो (" + total + ")") +
        ' <span class="hh-chev" aria-hidden="true">▾</span>';
    }
    btn.addEventListener("click", function () {
      grid.classList.toggle("hh-open");
      label();
    });
    label();
    grid.parentNode.insertBefore(btn, grid.nextSibling);
  }
  function enhance() {
    var home = document.querySelector(".tb-home");
    if (!home || home.getAttribute("data-hh-done")) return;
    home.setAttribute("data-hh-done", "1");
    var cat = home.querySelector(".er-cat-grid");
    if (cat && cat.children.length > 4) addMore(cat, cat.children.length, false);
    var sec = home.querySelector(".er-sec-grid");
    if (sec && sec.children.length > 3) addMore(sec, sec.children.length, false);
    home.querySelectorAll(".er-year-chip").forEach(function (chip) {
      var wrap = chip.parentNode;
      if (wrap && !wrap.classList.contains("hh-year-chips")) {
        wrap.classList.add("hh-year-chips");
        if (wrap.children.length > 8) addMore(wrap, wrap.children.length, false);
      }
    });
    home.querySelectorAll(".cat-block .series-grid").forEach(function (grid) {
      var n = grid.children.length;
      if (n > 4) addMore(grid, n, false);
      else if (n > 1) addMore(grid, n, true);
    });
    var why = home.querySelector(".er-why-grid");
    if (why && why.children.length > 3) addMore(why, why.children.length, false);
    var faq = home.querySelector(".er-faq");
    if (faq && faq.children.length > 2) addMore(faq, faq.children.length, false);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { enhance(); })
      .observe(app, { childList: true });
  }
  enhance();
})();

/* er-m0400 My Study mobile fold + bottom-nav top se khule */
(function(){
  function en(){return window.erUiLangPref==="en"}
  function foldExamKit(){
    var card=document.getElementById("er-examkit-card");
    if(!card)return;
    if(card.dataset.erM0400){
      var pr=document.getElementById("er-examkit-progress");
      var bar=pr?pr.nextElementSibling:null;
      [].slice.call(card.children).forEach(function(el){
        if(el.tagName!=="H2"&&el!==pr&&el!==bar&&!el.classList.contains("er-m0400-toggle"))el.classList.add("er-m0400-body");
      });
      return;
    }
    card.dataset.erM0400="1";
    var kids=[].slice.call(card.children);
    var prog=document.getElementById("er-examkit-progress");
    var anchor=prog?prog.nextElementSibling:null;
    var btn=document.createElement("button");
    btn.type="button";btn.className="er-m0400-toggle";
    btn.setAttribute("aria-expanded","false");
    function label(open){btn.textContent=open?(en()?"Hide checklist and calculator ▴":"Checklist और calculator छिपाओ ▴"):(en()?"Open checklist and calculator ▾":"Checklist और calculator खोलो ▾")}
    label(false);
    kids.forEach(function(el){
      if(el.tagName==="H2"||el===prog||el===anchor)return;
      el.classList.add("er-m0400-body");
    });
    card.classList.add("er-m0400-folded");
    if(anchor&&anchor.nextSibling)card.insertBefore(btn,anchor.nextSibling);
    else card.appendChild(btn);
    btn.addEventListener("click",function(){
      var open=card.classList.toggle("er-m0400-folded")===false;
      btn.setAttribute("aria-expanded",open?"true":"false");label(open);
    });
  }
  function foldHub(){
    var card=document.getElementById("er-hub-card");
    if(!card||card.dataset.erM0400)return;
    var tiles=card.querySelectorAll(".er-hub-tile");
    if(tiles.length<=4)return;
    card.dataset.erM0400="1";
    var extra=0;
    tiles.forEach(function(t,i){if(i>=4){t.classList.add("er-m0400-extra");extra++}});
    var btn=document.createElement("button");
    btn.type="button";btn.className="er-m0400-toggle";
    btn.setAttribute("aria-expanded","false");
    function label(open){btn.textContent=open?(en()?"Show fewer practice options ▴":"कम अभ्यास दिखाओ ▴"):(en()?"Show more practice · "+extra+" more ▾":"और अभ्यास दिखाओ · बाकी "+extra+" ▾")}
    label(false);
    card.appendChild(btn);
    btn.addEventListener("click",function(){
      var open=card.classList.toggle("er-m0400-open");
      btn.setAttribute("aria-expanded",open?"true":"false");label(open);
    });
  }
  function enhance(){try{foldExamKit();foldHub()}catch(e){}}
  var app=document.getElementById("app");
  if(app&&window.MutationObserver){
    new MutationObserver(function(){enhance()}).observe(app,{childList:true,subtree:true});
  }
  enhance();
  /* Bottom nav se naya page hamesha upar se khule, beech se nahi */
  document.addEventListener("click",function(e){
    var nav=e.target&&e.target.closest?e.target.closest("[data-er-mnav]"):null;
    if(!nav)return;
    var tries=0,stopped=false;
    function stop(){stopped=true}
    window.addEventListener("touchstart",stop,{once:true,passive:true});
    window.addEventListener("wheel",stop,{once:true,passive:true});
    var iv=setInterval(function(){
      if(stopped||++tries>8){clearInterval(iv);return}
      if(window.scrollY>0)window.scrollTo(0,0);
    },180);
  },true);
})();

/* er-m0415 mobile: Test Pattern + FAQ fold (test list chhoti) */
(function(){
  function en(){return window.erUiLangPref==="en"}
  function fold(sec,bodySel,hi,eng){
    if(!sec||sec.dataset.erM0415)return;
    var body=sec.querySelector(bodySel); if(!body)return;
    sec.dataset.erM0415="1";
    body.classList.add("er-m0415-body");
    if(bodySel==="details"){sec.querySelectorAll("details").forEach(function(d){d.classList.add("er-m0415-body")})}
    sec.classList.add("er-m0415-folded");
    var btn=document.createElement("button");
    btn.type="button";btn.className="er-m0415-toggle";
    btn.setAttribute("aria-expanded","false");
    function label(open){btn.textContent=open?(en()?"Hide "+eng+" ▴":hi+" छिपाओ ▴"):(en()?"Open "+eng+" ▾":hi+" खोलो ▾")}
    label(false); sec.appendChild(btn);
    btn.addEventListener("click",function(){
      var open=sec.classList.toggle("er-m0415-folded")===false;
      btn.setAttribute("aria-expanded",open?"true":"false");label(open);
    });
  }
  function enhance(){try{
    fold(document.querySelector(".series-pattern"),".series-pattern-table","Test Pattern","Test Pattern");
    fold(document.querySelector(".series-faq"),"details","आम सवाल","FAQ");
  }catch(e){}}
  var app=document.getElementById("app");
  if(app&&window.MutationObserver){new MutationObserver(function(){enhance()}).observe(app,{childList:true,subtree:true})}
  enhance();
})();

/* er-m0430 mobile fold: test list pattern/FAQ, result guess, home countdown (<=640px CSS) */
(function(){
  function en(){return window.erUiLangPref==="en"}
  function fold(sec,bodies,hi,eng){
    if(!sec||sec.dataset.erM0430)return;
    var list=(typeof bodies==="string"?[...sec.querySelectorAll(bodies)]:bodies).filter(Boolean);
    if(!list.length)return;
    sec.dataset.erM0430="1";
    list.forEach(function(x){x.classList.add("er-m0430-body")});
    sec.classList.add("er-m0430-folded");
    var btn=document.createElement("button");
    btn.type="button";btn.className="er-m0430-toggle";
    btn.setAttribute("aria-expanded","false");
    function label(open){btn.textContent=open?(en()?"Hide "+eng+" ▴":hi+" छिपाओ ▴"):(en()?"Open "+eng+" ▾":hi+" खोलो ▾")}
    label(false); sec.appendChild(btn);
    btn.addEventListener("click",function(){
      var open=sec.classList.toggle("er-m0430-folded")===false;
      btn.setAttribute("aria-expanded",open?"true":"false");label(open);
    });
  }
  function enhance(){try{
    var g=document.querySelector(".guess-line");
    if(g&&g.parentElement)fold(g.parentElement,[g],"अनुमान रणनीति","Guess Strategy");
    var cd=document.querySelector(".er-cd");
    if(cd)fold(cd,[...cd.children].filter(function(c){return !c.classList.contains("er-cd-title")}),"उलटी गिनती","Countdown");
  }catch(e){}}
  var app=document.getElementById("app");
  if(app&&window.MutationObserver){new MutationObserver(function(){enhance()}).observe(app,{childList:true,subtree:true})}
  enhance();
})();

/* er-m0455 mobile fold: My Study bade card + Solutions extra/mistake (<=640px CSS) */
(function(){
  function en(){return window.erUiLangPref==="en"}
  function fold(sec,bodies,hi,eng){
    if(!sec||sec.dataset.erM0455)return;
    var list=(typeof bodies==="string"?[...sec.querySelectorAll(bodies)]:bodies).filter(Boolean);
    if(!list.length)return;
    sec.dataset.erM0455="1";
    list.forEach(function(x){x.classList.add("er-m0455-body")});
    sec.classList.add("er-m0455-folded");
    var btn=document.createElement("button");
    btn.type="button";btn.className="er-m0455-toggle";
    btn.setAttribute("aria-expanded","false");
    function label(open){btn.textContent=open?(en()?"Hide "+eng+" ▴":hi+" छिपाओ ▴"):(en()?"Open "+eng+" ▾":hi+" खोलो ▾")}
    label(false); sec.appendChild(btn);
    btn.addEventListener("click",function(){
      var open=sec.classList.toggle("er-m0455-folded")===false;
      btn.setAttribute("aria-expanded",open?"true":"false");label(open);
    });
  }
  function cardByHead(txt){
    return [...document.querySelectorAll(".tb-card")].find(function(c){
      var h=c.querySelector("h2,h3"); return h&&h.textContent.indexOf(txt)>-1;
    });
  }
  function foldCard(txt,hi,eng){
    var card=cardByHead(txt); if(!card||card.dataset.erM0455)return;
    var head=card.querySelector("h2,h3");
    var bodies=[...card.children].filter(function(c){return c!==head&&!c.contains(head)});
    if(bodies.length)fold(card,bodies,hi,eng);
  }
  function enhance(){try{
    foldCard("Practice Centre","Practice Centre","Practice Centre");
    var sol=document.querySelector(".sol-body");
    if(sol){
      var extra=sol.querySelector(":scope > .sol-extra");
      if(extra&&!extra.dataset.erM0455){
        var kids=[...extra.children];
        if(kids.length)fold(extra,kids,"अतिरिक्त जानकारी","Additional Information");
      }
      var mh=sol.querySelector(":scope > h3.mistake");
      if(mh&&mh.nextElementSibling&&!mh.dataset.erM0455){
        mh.dataset.erM0455="1";
        var ul=mh.nextElementSibling;
        var wrap=document.createElement("div"); wrap.className="er-m0455-wrap";
        sol.insertBefore(wrap,mh); wrap.appendChild(mh); wrap.appendChild(ul);
        fold(wrap,[mh,ul],"Mistake Points","Mistake Points");
      }
    }
  }catch(e){}}
  var app=document.getElementById("app");
  if(app&&window.MutationObserver){new MutationObserver(function(){enhance()}).observe(app,{childList:true,subtree:true})}
  enhance();
})();
