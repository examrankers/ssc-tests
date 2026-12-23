/* ExamRankers series page (13 Dec 2026 speed split).
   Ek exam ki series page — test rows, Chapter-wise / Sectional /
   PYQ / Full Test tabs, Sections Info — ka poora code pehle
   renderHome ke andar app.js mein tha aur har page par parse
   hota tha, jabki ye sirf exam khulne par chahiye. Ab ye file
   home render ke baad khaali samay mein preload hoti hai (ya
   exam click par load hokar wahi page dobara render hota hai);
   test page par ye code aata hi nahi.
   renderHome ke andar ke helper ctx se aate hain, baaki sab
   app.js ke global helper hain.
   Naya series-page sudhaar yahin karo, app.js mein nahi. */
window.erSeriesPageHtml = function (def, cat, items, ctx) {
  var savedById = ctx.savedById, icTranslate = ctx.icTranslate,
      icChev = ctx.icChev;
  var testSectionLineHtml = ctx.testSectionLineHtml,
      seriesInfoSectionsHtml = ctx.seriesInfoSectionsHtml,
      seriesLangLabel = ctx.seriesLangLabel;
        /* series page ki ek test row: bold title, meta, bhasha, Start Now.
           Adhura test ho to resume info + Resume/Fresh wahi rehte hain. */
        function testRowHtml(item, def) {
          var c = item.c;
          var prog = savedById[c.id] || null;
          var yct = yctChapterOfId(c.id);
          var yctAttrs = yct ? ' data-yct-subject="' + yct.kind + '" data-yct-chapter="' + yct.chapter + '"' : '';
          yctAttrs += ' data-row-type="' + erTestType(c).key + '" data-row-done="' + (attempts.some(function (r) { return r.testId === c.id; }) ? "1" : "0") + '"';
          var enParts = (c.en || "").split("·");
          var dateLine = enParts.length > 1 ? enParts.slice(1).join("·").trim() : "";
          var marks = Math.round(effQuestions(c) * (c.marksEach || 1) * 100) / 100;
          var meta = '<span><b class="num">' + c.questions.length + '</b> Questions</span><span class="sep" aria-hidden="true">|</span>' +
            '<span><b class="num">' + marks + '</b> Marks</span>' +
            (erMarksNote(c) ? '<span class="marks-note">(' + esc(erMarksNote(c)) + ')</span>' : '') +
            '<span class="sep" aria-hidden="true">|</span>' +
            '<span><b class="num">' + (c.minutes || 10) + '</b> Mins</span>' +
            (dateLine ? '<span class="sep" aria-hidden="true">·</span><span>' + esc(dateLine) + '</span>' : '') +
            '<span class="sep" aria-hidden="true">·</span>' +
            (c.negLabel ? '<span class="neg">−' + esc(c.negLabel) + ' नेगेटिव</span>' : '<span class="neg-none">कोई नेगेटिव नहीं</span>');
          var main = '<div class="test-row-main">' +
            '<h3>' + esc(c.name) + ' <span class="tag-free">FREE</span><span class="tag-type">' + erTestType(c).label + '</span></h3>' +
            '<p class="test-meta">' + meta + '</p>' +
            '<span class="test-lang">' + icTranslate + (c.enOnly ? 'English only' : (c.hiOnly ? 'Hindi only' : 'Hindi + English · Bilingual')) + '</span>' +
            testSectionLineHtml(c) + bmBadgeHtml(c);
          if (prog) {
            var pctDone = prog.total ? Math.round(prog.answered / prog.total * 100) : 0;
            return '<article class="test-row"' + yctAttrs + '>' + main +
              '<p class="resume-info"><span class="num">' + prog.answered + '/' + prog.total + '</span> सवाल, <span class="num">' + fmtTime(prog.timeLeft) + '</span> बचा · ' + (prog.mode === "practice" ? "Practice mode" : "Exam mode") + '</p>' +
              '<span class="resume-track" aria-hidden="true"><span style="width:' + pctDone + '%"></span></span></div>' +
              '<div class="test-row-actions">' +
                '<button class="btn btn-primary btn-sm" type="button" data-resume="' + c.id + '">Resume</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-fresh="' + c.id + '">नए सिरे से शुरू करें</button>' +
                erFavBtnHtml(c.id) +
              '</div></article>';
          }
          return '<article class="test-row"' + yctAttrs + '>' + main + '</div>' +
            '<div class="test-row-actions-main"><button class="start-now" type="button" data-start="' + c.id + '">Start Now</button>' +
            erFavBtnHtml(c.id) + '</div></article>';
        }

        /* series page: breadcrumb, H1, stats row, Sections Info, test list */
        function seriesPageHtml(def, cat, items) {
          var attemptedIds = {};
          attempts.forEach(function (r) { attemptedIds[r.testId] = true; });
          var done = items.filter(function (it) { return attemptedIds[it.c.id]; }).length;
          var pct = items.length ? Math.round(done / items.length * 100) : 0;
          var years = {}, qMin = Infinity, qMax = 0, mMin = Infinity, mMax = 0, negs = {}, totalQ = 0;
          items.forEach(function (it) {
            var c = it.c;
            totalQ += c.questions.length;
            if (it.sk.year) years[it.sk.year] = true;
            qMin = Math.min(qMin, c.questions.length);
            qMax = Math.max(qMax, c.questions.length);
            var mins = c.minutes || 10;
            mMin = Math.min(mMin, mins);
            mMax = Math.max(mMax, mins);
            negs[c.negLabel ? ("−" + c.negLabel) : "कोई नहीं"] = true;
          });
          var yearList = Object.keys(years).sort().reverse().join(", ");
          var isYct = isBookExam(def.key);
          var rows = "", lastYg = null;
          var pyqItems = [], fullItems = [];
          var pyqRows = "", fullRows = "", sectionalHtml = "", chapterHtml = "", nPyq = 0, nFull = 0;
          var yctJumpHtml = "", yctSuggestHtml = "", yctInfoRows = "", avgAccHtml = "";
          if (isYct) {
            var chapters = [];
            var chMap = {};
            items.forEach(function (it) {
              var yc2 = yctChapterOfId(it.c.id);
              if (!chMap[yc2.chapter]) { chMap[yc2.chapter] = { key: yc2.chapter, label: yctChapterLabel(it), count: 0 }; chapters.push(chMap[yc2.chapter]); }
              chMap[yc2.chapter].count++;
            });
            /* YCT series page: hamesha dikhne wale grouped sections —
               Subject → Chapter → Part; tab/chip filter hataya gaya */
            var yctSubDefs = def.key === "bookshin"
              ? [["comp", "कंप्यूटर", "Computer Planner (Hindi + English)", "कंप्यूटर"], ["sscsel", "SSC Selection Post", "Phase-X 2022 (Hindi)", "Selection Post"], ["sscchsl", "SSC CHSL Tier-I", "Solved Papers + Practice (Hindi)", "CHSL"], ["sscmts", "SSC MTS/Havaldar", "Solved Papers + Practice (Hindi + English)", "MTS"], ["upgk", "उत्तर प्रदेश सामान्य ज्ञान", "UP General Knowledge (Hindi)", "UP GK"]]
              : def.key === "ycteng"
              ? [["engphy", "Physics", "General Science (English)", "Physics"], ["engche", "Chemistry", "General Science (English)", "Chemistry"], ["engbio", "Biology", "General Science (English)", "Biology"], ["engcom", "Computer", "General Science (English)", "Computer"], ["engenv", "Environment", "General Science (English)", "Environment"], ["enggk", "General Knowledge", "English", "GK"], ["engmaths", "Mathematics", "English", "Maths"], ["rpf", "RPF Constable Practice", "English", "RPF"]]
              : def.key === "reasoning"
              ? [["reasoning", "सामान्य बुद्धिमत्ता एवं तर्कशक्ति", "General Intelligence and Reasoning", "तर्कशक्ति"]]
              : def.key === "pcsgs"
              ? [["pcs-sci", "सामान्य विज्ञान एवं प्रौद्योगिकी (PCS)", "General Science and Technology", "विज्ञान"], ["pcs-pol", "भारतीय संविधान एवं राजव्यवस्था (PCS)", "Indian Constitution and Polity", "राजव्यवस्था"], ["pcs-eco", "भारतीय अर्थव्यवस्था, कृषि एवं जनसांख्यिकी (PCS)", "Indian Economy, Agriculture and Demographics", "अर्थव्यवस्था"], ["upsc-pol", "भारतीय संविधान एवं राजव्यवस्था (UPSC)", "Indian Constitution and Polity", "राजव्यवस्था UPSC"], ["upsc-geo", "भारत एवं विश्व का भूगोल", "Geography of India and the World", "भूगोल"], ["upsc-anc", "प्राचीन एवं मध्यकालीन भारत का इतिहास", "Ancient and Medieval History of India", "प्राचीन इतिहास"], ["upsc-mod", "आधुनिक भारत एवं राष्ट्रीय आंदोलन", "Modern India and National Movement", "आधुनिक इतिहास"], ["upsc-eco", "भारतीय अर्थव्यवस्था एवं सामाजिक विकास (UPSC)", "Indian Economy and Social Development", "अर्थव्यवस्था UPSC"], ["upsc-sci", "सामान्य विज्ञान एवं प्रौद्योगिकी (UPSC)", "General Science and Technology", "विज्ञान UPSC"], ["upsc-env", "पर्यावरण एवं पारिस्थितिकी", "Environment and Ecology", "पर्यावरण"]]
              : def.key === "secctl"
              ? [["secctl", "Section Controller Practice", "Practice Sets", "Practice"]]
              : def.key === "upsi"
              ? [["upsi-law", "मूल विधि", "Basic Law", "मूल विधि"], ["upsi-gk", "सामान्य ज्ञान एवं संविधान", "General Knowledge and Constitution", "सामान्य ज्ञान"], ["upsi-reasoning", "मानसिक अभिरुचि एवं तर्कशक्ति", "Mental Aptitude and Reasoning", "तर्कशक्ति"], ["upsi-maths", "संख्यात्मक एवं मानसिक योग्यता", "Numerical and Mental Ability", "गणित"]]
              : def.key === "lekhpal"
              ? [["lekhpal", "लेखपाल मुख्य परीक्षा", "Lekhpal Mains Examination", "लेखपाल"]]
              : def.key === "mppsc"
              ? [["mppsc-gs", "मध्य प्रदेश सामान्य अध्ययन", "Madhya Pradesh General Studies", "सामान्य अध्ययन"]]
              : def.key === "cgl26maths"
              ? [["subj-maths", "गणित", "Mathematics", "गणित"]]
              : def.key === "cgl26reasoning"
              ? [["subj-reasoning", "तर्कशक्ति", "Reasoning", "तर्कशक्ति"]]
              : def.key === "cgl26ga"
              ? [["subj-gkgs", "सामान्य ज्ञान एवं सामान्य अध्ययन", "General Knowledge and General Studies", "सामान्य ज्ञान"]]
              : def.key === "bankga"
              ? [["bank-ga", "Banking Awareness", "Banking Awareness", "Banking"]]
              : def.key === "currentaffairs"
              ? [["current-affairs", "Current Affairs", "Current Affairs", "Current Affairs"]]
              : def.key === "railsubj"
              ? [["ntpc-reasoning", "NTPC तर्कशक्ति", "NTPC Reasoning", "तर्कशक्ति"], ["je-mech", "JE Mechanical Stage-II", "JE Mechanical Stage-II", "JE Mechanical"], ["ecg", "ECG Technician", "ECG Technician", "ECG"], ["hmi", "Health & Malaria Inspector", "Health & Malaria Inspector", "Health Inspector"], ["alp-basic", "ALP Basic Science & Engineering", "ALP Basic Science & Engineering", "ALP Science"]]
              : [["phy", "भौतिक विज्ञान", "Physics", "भौतिकी"], ["che", "रसायन विज्ञान", "Chemistry", "रसायन"], ["bio", "जीव विज्ञान", "Biology", "जीव"], ["com", "कंप्यूटर", "Computer", "कंप्यूटर"], ["env", "पर्यावरण", "Environment", "पर्यावरण"], ["gk", "सामान्य ज्ञान", "General Knowledge", "सामान्य ज्ञान"]];
            yctJumpHtml = '<nav class="yct-jump" aria-label="विषय पर जाएँ">' + '<button type="button" data-yct-filter="all" class="active">सभी</button>' + yctSubDefs.map(function (sd) {
              return '<button type="button" data-yct-filter="' + sd[0] + '">' + sd[3] + '</button>';
            }).join("") + '</nav>';
            var next = null, worst = null, worstAcc = 101;
            items.forEach(function (it) { if (!attemptedIds[it.c.id] && !next) next = it; });
            if (!next) {
              attempts.forEach(function (r) {
                if (r.testId && (r.testId.indexOf("yct-") === 0 || erChapterKindOf(r.testId))) {
                  var ac = (typeof r.accuracy === "number") ? r.accuracy : (r.max ? Math.round(r.score / r.max * 100) : 0);
                  if (ac < worstAcc) { worstAcc = ac; worst = r; }
                }
              });
              if (worst) items.forEach(function (it) { if (it.c.id === worst.testId) next = it; });
            }
            if (next) {
              var isRetry = !!attemptedIds[next.c.id];
              yctSuggestHtml = '<div class="yct-suggest"><div><b>' + (isRetry ? 'दोहराएँ — सबसे कम स्कोर' : 'अगला टेस्ट') + '</b><br><span>' + esc(next.c.name) + '</span><br><span class="yct-suggest-meta"><span class="num">' + next.c.questions.length + '</span> सवाल · <span class="num">' + (next.c.minutes || 10) + '</span> मिनट · ' + (isRetry ? 'पिछला स्कोर <span class="num">' + worstAcc + '%</span>' : 'अभी तक नहीं दिया') + ' · ' + (next.c.enOnly ? 'English only' : next.c.hiOnly ? 'हिंदी + English' : 'हिंदी only') + '</span></div>' +
                '<button class="btn btn-primary" type="button" data-start="' + next.c.id + '">Start Now</button>' + '</div>';
            }
            var chQ = {};
            items.forEach(function (it) {
              var k2 = yctChapterOfId(it.c.id).chapter;
              chQ[k2] = (chQ[k2] || 0) + it.c.questions.length;
            });
            yctInfoRows = chapters.map(function (ch) {
              return '<div><dt>' + esc(ch.label) + '</dt><dd class="num">' + ch.count + ' टेस्ट · ' + chQ[ch.key] + ' सवाल</dd></div>';
            }).join("");
            var accSum = 0, accN = 0;
            attempts.forEach(function (r) {
              if (r.testId && (r.testId.indexOf("yct-") === 0 || erChapterKindOf(r.testId))) {
                var a2 = (typeof r.accuracy === "number") ? r.accuracy : (r.max ? Math.round(r.score / r.max * 100) : 0);
                accSum += a2; accN++;
              }
            });
            if (accN) avgAccHtml = '<span>औसत स्कोर: <b class="num">' + Math.round(accSum / accN) + '%</b></span>';
            yctSubDefs.forEach(function (sd) {
              var subItems = items.filter(function (it) { return yctChapterOfId(it.c.id).kind === sd[0]; });
              if (!subItems.length) return;
              var subQ = 0;
              subItems.forEach(function (it) { subQ += it.c.questions.length; });
              var chKeys = [], chSeen = {};
              subItems.forEach(function (it) { var k = yctChapterOfId(it.c.id).chapter; if (!chSeen[k]) { chSeen[k] = true; chKeys.push(k); } });
              rows += '<section class="yct-subject" id="yct-sub-' + sd[0] + '">' +
                '<div class="yct-subject-head"><h2>' + esc(sd[1]) + ' <span class="yct-subject-en">(' + sd[2] + ')</span></h2>' +
                '<span class="yct-subject-count num">' + subItems.length + ' भाग · ' + subQ + ' सवाल · ' + chKeys.length + ' अध्याय</span>' + '</div>';
              chKeys.forEach(function (ck) {
                var chItems = subItems.filter(function (it) { return yctChapterOfId(it.c.id).chapter === ck; });
                var chQ = 0;
                chItems.forEach(function (it) { chQ += it.c.questions.length; });
                rows += '<div class="yct-chapter" data-yct-chapter="' + ck + '">' +
                  '<div class="year-divider yct-chapter-head"><b class="num">' + esc(yctChapterLabel(chItems[0])) + '</b><span>' + chItems.length + ' भाग · ' + chQ + ' सवाल</span>' + '</div>';
                chItems.forEach(function (it) { rows += testRowHtml(it, def); });
                rows += '</div>';
              });
              rows += '</section>';
            });
            sectionalHtml = '<p class="series-tab-note">विषय के हिसाब से Sectional Test — विषय चुनें, उसके Chapter-wise Test खुलेंगे। सभी FREE · Hindi + English।</p><div class="sec-card-grid">' +
              yctSubDefs.map(function (sd) {
                var subItems = items.filter(function (it) { return yctChapterOfId(it.c.id).kind === sd[0]; });
                if (!subItems.length) return "";
                var subQ = 0, chSeen = {}, chN = 0;
                subItems.forEach(function (it) {
                  subQ += it.c.questions.length;
                  var ck = yctChapterOfId(it.c.id).chapter;
                  if (!chSeen[ck]) { chSeen[ck] = true; chN++; }
                });
                return '<div class="sec-card"><h3>' + esc(sd[1]) + '</h3>' +
                  '<p><b class="num">' + subItems.length + '</b> Tests · <b class="num">' + subQ + '</b> Questions · <b class="num">' + chN + '</b> Chapters</p>' +
                  '<p class="sec-card-lang">FREE · Hindi + English</p>' +
                  '<button class="btn btn-primary btn-sm" type="button" data-series-jump="chapter" data-jump-target="yct-sub-' + sd[0] + '">Chapter-wise Test देखें</button></div>';
              }).join("") + '</div>';
          } else {
            pyqItems = items.filter(function (it) { return erIsPyq(it.c); });
            fullItems = items.filter(function (it) { return pyqItems.indexOf(it) === -1; });
            nPyq = pyqItems.length; nFull = fullItems.length;
            function yearRows(list) {
              var out = "", ly = null;
              list.forEach(function (it, ii) {
                var yg = (it.sk.grp || 0) + "-" + it.sk.year;
                if (yg !== ly) {
                  ly = yg;
                  var yc = 0;
                  for (var j = ii; j < list.length && ((list[j].sk.grp || 0) + "-" + list[j].sk.year) === yg; j++) yc++;
                  out += '<div class="year-divider"><b class="num">' + esc(it.sk.label || it.sk.year) + '</b><span>' + yc + ' पेपर</span></div>';
                }
                out += testRowHtml(it, def);
              });
              return out;
            }
            pyqRows = yearRows(pyqItems);
            fullRows = yearRows(fullItems);
            rows = pyqRows + fullRows;
          }
          /* Test Series tabs: Chapter-wise | Sectional | PYQ | Full.
             PYQ sirf PYQ section mein; baaki usse alag. */
          var erTabs = [], erChTotal = 0, erChQ = 0;
          if (isYct) {
            erTabs.push(["chapter", "Chapter-wise Test", items.length,
              yctJumpHtml + '<nav class="yct-jump yct-chapter-jump" id="yct-chapter-jump" aria-label="अध्याय चुनें" hidden></nav>' + rows]);
            if (sectionalHtml) erTabs.push(["sectional", "Sectional Test", null, sectionalHtml]);
            if (nFull) erTabs.push(["full", "Full Test", nFull, fullRows]);
          } else {
            /* Chapter-wise: is pariksha ke vishayon ke chapter tests
               (maujooda subject tests, ginati asal catalog se) */
            var chSrc = {
              cgl: 1, chsl: 1, gd: 1, mts: 1, alp: 2, alpcbt2: 2, ntpc: 2, groupd: 2,
              je: 2, technician: 2, rpfsi: 2, ibps: 3, ibpspo: 3,
              cds: 4, nda: 4, afcat: 4, agniveer: 4, bpsc: 5, rlypractice: 2
            }[def.key] || 1;
            var chDefs = [
              ["Maths", "ycteng", /^yct-eng-rrb-maths-/],
              ["Reasoning", "reasoning", /^ssc-reasoning-/],
              ["General Knowledge", "ycthin", /^yct-hin-gk-/],
              ["General Science", "ycthin", /^yct-hin-(phy|che|bio)-/],
              ["Computer", "bookshin", /^yct-hin-computer-/]
            ];
            if (chSrc === 2) chDefs.push(["Railway Practice", "rlypractice", /^rly-new-/]);
            if (chSrc === 5) chDefs = [["General Studies", "pcsgs", /^(pcs|upsc)-/],
              ["General Knowledge", "ycthin", /^yct-hin-gk-/],
              ["General Science", "ycthin", /^yct-hin-(phy|che|bio)-/]];
            var chCards = "", chTotal = 0;
            chDefs.forEach(function (cd) {
              var n = 0, q = 0, chSeen = {}, chN = 0;
              CATEGORIES.forEach(function (c) {
                if (!cd[2].test(c.id)) return;
                n++; q += c.questions.length;
                var yc = yctChapterOfId(c.id);
                var ck = yc ? yc.chapter : c.id.replace(/-\d+$/, "");
                if (!chSeen[ck]) { chSeen[ck] = true; chN++; }
              });
              if (!n) return;
              chTotal += n; erChQ += q;
              chCards += '<div class="sec-card"><h3>' + cd[0] + '</h3>' +
                '<p><b class="num">' + n + '</b> Tests · <b class="num">' + q + '</b> Questions · <b class="num">' + chN + '</b> Chapters</p>' +
                '<p class="sec-card-lang">FREE · Hindi + English</p>' +
                '<button class="btn btn-primary btn-sm" type="button" data-open-exam="' + cd[1] + '">Chapter-wise Test देखें</button></div>';
            });
            erChTotal = chTotal;
            if (chCards) erTabs.push(["chapter", "Chapter-wise Test", chTotal,
              '<p class="series-tab-note">विषय चुनें — हर विषय के Chapter-wise Test Hindi + English दोनों में हैं। सभी FREE। ये Subject Tests कई परीक्षाओं के लिए साझा हैं, इसलिए ऊपर की Total Tests गिनती में नहीं जुड़ते।</p><div class="sec-card-grid">' + chCards + '</div>']);
            var secList = SECTION_DATA[def.key];
            if (secList && secList.length >= 2) {
              var secHtml = '<p class="series-tab-note">एक Section का अलग अभ्यास — असली पेपर के उसी Section के सवाल, Hindi + English। सभी FREE।</p>';
              secList.forEach(function (s) {
                secHtml += '<div class="sec-card sec-card-wide"><h3>' + esc(s[0]) + '</h3>' +
                  '<p><b class="num">' + s[1] + '</b> Questions · FREE · Hindi + English</p>' +
                  secTestBtnHtml(def.key, s[0], s) + '</div>';
              });
              erTabs.push(["sectional", "Sectional Test", secList.length, secHtml]);
            } else {
              var bl2 = bankSectionsForKey(def.key);
              if (bl2.length >= 2) {
                erTabs.push(["sectional", "Sectional Test", bl2.length,
                  '<p class="series-tab-note">हर विषय का अलग पेपर होता है — विषय के पेपर PYQ section में साल के क्रम में हैं।</p><div class="sec-card-grid">' +
                  bl2.map(function (s) {
                    return '<div class="sec-card"><h3>' + esc(s[0]) + '</h3><p><b class="num">' + s[1] + '</b> Questions · FREE · Hindi + English</p>' +
                      '<button class="btn btn-primary btn-sm" type="button" data-series-jump="pyq">PYQ section देखें</button></div>';
                  }).join("") + '</div>']);
              }
            }
            if (nPyq) erTabs.push(["pyq", "PYQ", nPyq,
              '<p class="series-tab-note">PYQ — पिछले साल के असली पेपर, साल और Shift के क्रम में। Hindi + English दोनों में। सभी FREE।</p>' + pyqRows]);
            if (nFull) erTabs.push(["full", "Full Test", nFull,
              '<p class="series-tab-note">Full Test — पूरे Mock / Practice पेपर। Hindi + English दोनों में। सभी FREE।</p>' + fullRows]);
          }
          var erDefaultTab = isYct ? "chapter" : (nPyq ? "pyq" : (nFull ? "full" : (erTabs.length ? erTabs[0][0] : "")));
          var erTabsHtml = erTabs.length > 1 ?
            '<div class="series-tabs" role="tablist" aria-label="Test Series">' +
            erTabs.map(function (t) {
              return '<button type="button" role="tab" data-series-tab="' + t[0] + '" aria-selected="' +
                (t[0] === erDefaultTab ? "true" : "false") + '">' + t[1] +
                (t[2] != null ? ' <span class="num">(' + t[2] + ')</span>' : "") + '</button>';
            }).join("") + '</div>' : "";
          var erPanelsHtml = erTabs.map(function (t) {
            return '<section class="series-panel" data-series-panel="' + t[0] + '"' +
              (t[0] === erDefaultTab ? "" : " hidden") + '>' + t[3] + '</section>';
          }).join("");
          return '<div id="series-page" class="cat-' + cat.cat + '">' +
            '<nav class="crumb" aria-label="Breadcrumb">' +
              '<button type="button" id="exam-back">Home</button><span class="sep" aria-hidden="true">›</span>' +
              '<span>' + esc(cat.title) + '</span><span class="sep" aria-hidden="true">›</span>' +
              '<span aria-current="page">' + esc(def.title) + ' Test Series</span>' +
            '</nav>' +
            '<section class="series-head"><span class="series-head-ic">' + items[0].c.icon + '</span>' +
            '<div class="series-head-main"><h1>' + esc(def.title) + ' Test Series</h1>' +
            '<div class="series-stats">' +
              '<span>Last updated: <b>12 Dec 2026</b></span>' +
              '<span><b class="num">' + items.length + '</b> Total Tests</span>' +
              (erChTotal ? '<button class="sections-info-btn" type="button" data-series-jump="chapter">+ <span class="num">' + erChTotal + '</span> Chapter-wise Tests</button>' : '') +
              '<span class="free-pill num">' + items.length + ' FREE TESTS</span>' +
              '<span class="series-progress"><span class="num">' + done + '/' + items.length + ' Tests</span>' +
                '<span class="sp-track" aria-hidden="true"><span style="width:' + pct + '%"></span></span></span>' +
              avgAccHtml +
              '<button class="sections-info-btn" type="button" id="sections-info-btn" aria-expanded="false">Sections Info ' + icChev + '</button>' +
              '<span class="series-lang">' + icTranslate + seriesLangLabel(items, def.key) + '</span>' +
              
            '</div>' +
            '<div class="sections-info" id="sections-info" hidden><dl>' +
              '<div><dt>कुल टेस्ट / Total Tests</dt><dd class="num">' + items.length + ' (' + totalQ + ' सवाल)</dd></div>' +
              (!isYct && nPyq ? '<div><dt>PYQ Tests</dt><dd class="num">' + nPyq + ' Tests</dd></div>' : '') +
              (!isYct && nFull ? '<div><dt>Full Tests</dt><dd class="num">' + nFull + ' Tests</dd></div>' : '') +
              (erChTotal ? '<div><dt>Chapter-wise Tests (साझा)</dt><dd class="num">' + erChTotal + ' Tests · ' + erChQ + ' Questions — Total Tests में नहीं जुड़ते</dd></div>' : '') +
              (isYct ? yctInfoRows : (yearList ? '<div><dt>पेपर के साल / Years</dt><dd class="num">' + yearList + '</dd></div>' : '')) +
              '<div><dt>प्रति टेस्ट सवाल</dt><dd class="num">' + (qMin === qMax ? qMin : qMin + '–' + qMax) + ' Questions</dd></div>' +
              seriesInfoSectionsHtml(def.key) +
              '<div><dt>समय / Duration</dt><dd class="num">' + (mMin === mMax ? mMin : mMin + '–' + mMax) + ' Mins</dd></div>' +
              '<div><dt>नेगेटिव मार्किंग (एग्ज़ाम मोड)</dt><dd>' + esc(Object.keys(negs).join(", ")) + '</dd></div>' +
              '<div><dt>भाषा / Language</dt><dd>' + seriesLangLabel(items, def.key) + '</dd></div>' +
            '</dl></div>' +
            '</div></section>' +
            (isYct ? yctSuggestHtml : '') + erTabsHtml +
            (function () {
              /* Filter ginati khule hue tab (default panel) ki hai,
                 poori series ki nahi — tab badalne par
                 erSeriesFilterSync ginati dobara nikalta hai. */
              var scopeItems = isYct ? items : (nPyq ? pyqItems : fullItems);
              var typeCounts = {}, anyType = {}, scopeDone = 0;
              items.forEach(function (it) { anyType[erTestType(it.c).key] = 1; });
              scopeItems.forEach(function (it) {
                var tk = erTestType(it.c).key;
                typeCounts[tk] = (typeCounts[tk] || 0) + 1;
                if (attemptedIds[it.c.id]) scopeDone++;
              });
              function chip(v, label, n) {
                return '<button type="button" data-series-filter="' + v + '" aria-pressed="' + (v === "all" ? "true" : "false") + '"' +
                  (v !== "all" && !n ? " hidden" : "") + '>' + label + ' <span class="num">(' + n + ')</span></button>';
              }
              var typeChips = [["original", "Original Paper"], ["practice", "Practice"],
                ["chapter", "Chapter Test"], ["mock", "Mock Test"],
                ["solved", "Solved Paper"], ["memory", "Memory-Based"]]
                .filter(function (tc) { return anyType[tc[0]]; })
                .map(function (tc) { return chip(tc[0], tc[1], typeCounts[tc[0]] || 0); }).join("");
              return '<div class="series-filter" role="group" aria-label="टेस्ट छाँटें"' +
                (scopeItems.length ? "" : " hidden") + '>' +
                chip("all", "All Tests", scopeItems.length) + typeChips +
                chip("done", "किए हुए", scopeDone) + chip("todo", "बाकी", scopeItems.length - scopeDone) +
                '</div>';
            })() +
            '<div class="test-list">' + erPanelsHtml + '</div>' +
            (function () {
              /* arrange-more-series (18 Dec 2026): arrangement research
                 sifarish 6 ka bacha hissa — series page ke neeche
                 aur series, pattern aur aam sawaal. Ginati asal
                 items se hai, koi nakli ank nahi. */
              try {
                var others = (cat.exams || []).filter(function (e) {
                  return e.key !== def.key;
                }).slice(0, 6);
                var more = others.length ?
                  '<section class="series-more" aria-label="और Test Series">' +
                  '<h2>और Test Series</h2><div class="series-more-grid">' +
                  others.map(function (e) {
                    return '<a class="series-more-card" href="#/exam/' + e.key + '">' +
                      '<b>' + esc(e.title) + '</b>' +
                      '<span>FREE · Hindi + English</span></a>';
                  }).join("") + '</div></section>' : "";
                var qTxt = (qMin === qMax ? qMin : qMin + "–" + qMax);
                var mTxt = (mMin === mMax ? mMin : mMin + "–" + mMax);
                var negTxt = esc(Object.keys(negs).join(", "));
                var pattern =
                  '<section class="series-pattern" aria-label="Test Pattern">' +
                  '<h2>Test Pattern</h2><table class="series-pattern-table">' +
                  '<tr><th>कुल टेस्ट</th><td class="num">' + items.length +
                    ' Tests · ' + totalQ + ' Questions</td></tr>' +
                  '<tr><th>प्रति टेस्ट सवाल</th><td class="num">' + qTxt + ' Questions</td></tr>' +
                  '<tr><th>समय</th><td class="num">' + mTxt + ' Mins</td></tr>' +
                  '<tr><th>नेगेटिव मार्किंग</th><td>' + negTxt + '</td></tr>' +
                  '<tr><th>भाषा</th><td>' + seriesLangLabel(items, def.key) + '</td></tr>' +
                  '</table></section>';
                var faq =
                  '<section class="series-faq" aria-label="आम सवाल">' +
                  '<h2>आम सवाल</h2>' +
                  '<details><summary>क्या ये टेस्ट FREE हैं?</summary>' +
                  '<p>हाँ, इस series के सभी ' + items.length +
                    ' टेस्ट अभी 100% फ्री हैं। लॉगिन के बाद कोई पेमेंट नहीं।</p></details>' +
                  '<details><summary>टेस्ट किस भाषा में है?</summary>' +
                  '<p>हर टेस्ट में Hindi और English दोनों हैं — टेस्ट में एक समय एक ही भाषा दिखेगी, भाषा बदलने का बटन टेस्ट screen पर है।</p></details>' +
                  '<details><summary>हल मिलेगा क्या?</summary>' +
                  '<p>हाँ, टेस्ट जमा करने के बाद हर सवाल का सही जवाब और विस्तृत हल मिलेगा।</p></details>' +
                  '</section>';
                return more + pattern + faq;
              } catch (e) { return ""; }
            })() +
            '</div>';
        }

  return seriesPageHtml(def, cat, items);
};

/* Series tab/jump/filter click (13 Dec 2026 speed split):
   ye handler pehle app.js ke mukhya click handler mein tha;
   series page khule bina in button ka koi kaam nahi, isliye
   ab yahin hai. app.js ka generic guard data-start se pehle
   inhe rok deta hai, kram pehle jaisa rehta hai. */

/* Series filter scope (13 Dec 2026): ginati aur asar sirf khule
   hue tab ke rows par. Chapter-wise/Sectional card panel par
   filter bar chhup jata hai (wahan row hi nahi, purana bar
   poori series ki ginati dikhakar kuch karta bhi nahi tha).
   Tab badalne par ginati dobara, khaali type chip chhupe,
   chuna hua filter naye tab mein na ho to "sabhi" par wapas,
   aur filter se ek bhi test na bache to saaf sandesh. */
function erSeriesFilterSync() {
  var bar = document.querySelector(".series-filter");
  if (!bar) return;

  var erTabsEl = document.querySelector(".series-tabs");
  var erSelTab = erTabsEl && erTabsEl.querySelector('[aria-selected="true"]');
  if (erTabsEl && erSelTab &&
      (erSelTab.offsetLeft - erTabsEl.offsetLeft < erTabsEl.scrollLeft ||
       erSelTab.offsetLeft - erTabsEl.offsetLeft + erSelTab.offsetWidth > erTabsEl.scrollLeft + erTabsEl.clientWidth)) {
    erTabsEl.scrollLeft = Math.max(0, erSelTab.offsetLeft - erTabsEl.offsetLeft - 6);
  }
  var panel = document.querySelector("[data-series-panel]:not([hidden])");
  var rows = panel ? panel.querySelectorAll(".test-row") : [];
  bar.hidden = !rows.length;
  if (!rows.length) return;
  var counts = { all: rows.length, done: 0, todo: 0 };
  rows.forEach(function (row) {
    if (row.getAttribute("data-row-done") === "1") counts.done++;
    else counts.todo++;
    var tk = row.getAttribute("data-row-type");
    if (tk) counts[tk] = (counts[tk] || 0) + 1;
  });
  var pressed = bar.querySelector('[data-series-filter][aria-pressed="true"]');
  var sel = pressed ? pressed.getAttribute("data-series-filter") : "all";
  if (!counts[sel]) sel = "all";
  bar.querySelectorAll("[data-series-filter]").forEach(function (chip) {
    var v = chip.getAttribute("data-series-filter");
    var n = counts[v] || 0;
    var num = chip.querySelector(".num");
    if (num) num.textContent = "(" + n + ")";
    chip.hidden = v !== "all" && !n;
    chip.setAttribute("aria-pressed", v === sel ? "true" : "false");
  });
  document.querySelectorAll(".test-list .test-row").forEach(function (row) {
    var show = sel === "all" ||
      (sel === "done" && row.getAttribute("data-row-done") === "1") ||
      (sel === "todo" && row.getAttribute("data-row-done") !== "1") ||
      row.getAttribute("data-row-type") === sel;
    row.hidden = !show;
  });

  /* er-m2145 + er-m0330 mobile bada 19 Dec 2026: lambi test list
     mein pehle 12 test dikhein, baaki bade button se 12-12 karke
     khulein — 36-40 card ek saath phone par 4,900px lamba page
     bana rahe the. Pehle fold sirf "All Tests" par tha; Original
     Paper / PYQ / Full Test filter dabate hi saare 36 test ek
     saath khul jate the. Ab har filter par pehle 12 milte-julte
     test, button par bachi ginati, har tap par agle 12. */
  document.querySelectorAll("[data-series-panel]").forEach(function (p) {
    var prows = Array.prototype.slice.call(p.querySelectorAll(".test-row"))
      .filter(function (row) { return !row.hidden; });
    var btn = p.querySelector(".er-more-tests");
    var shown = parseInt(p.getAttribute("data-er-shown") || "12", 10);
    if (!(shown >= 12)) shown = 12;
    var fold = prows.length > shown;
    prows.forEach(function (row, i) {
      row.classList.toggle("er-row-fold", i >= shown);
    });
    if (fold) {
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "er-more-tests";
      }
      btn.textContent = (window.erUiLangPref === "en"
        ? "Show more tests \u00b7 " + (prows.length - shown) + " more \u25be"
        : "\u0914\u0930 \u091f\u0947\u0938\u094d\u091f \u0926\u093f\u0916\u093e\u0913 \u00b7 \u092c\u093e\u0915\u0940 " + (prows.length - shown) + " \u091f\u0947\u0938\u094d\u091f \u25be");
      btn.hidden = false;
      if (prows[shown - 1].nextSibling !== btn) p.insertBefore(btn, prows[shown - 1].nextSibling);
    } else if (btn) btn.hidden = true;
  });
  document.querySelectorAll(".test-list .year-divider").forEach(function (div) {
    var any = false, el = div.nextElementSibling;
    while (el && !el.classList.contains("year-divider")) {
      if (el.classList.contains("test-row") && !el.hidden && !el.classList.contains("er-row-fold")) { any = true; break; }
      el = el.nextElementSibling;
    }
    div.hidden = !any;
  });
  var visible = 0;
  rows.forEach(function (row) { if (!row.hidden) visible++; });
  var empty = panel.querySelector(".series-filter-empty");
  if (!visible) {
    if (!empty) {
      empty = document.createElement("p");
      empty.className = "series-filter-empty no-results";
      empty.innerHTML = "<b>कोई टेस्ट नहीं मिला</b>";
      panel.appendChild(empty);
    }
    empty.hidden = false;
  } else if (empty) empty.hidden = true;
}
document.addEventListener("click", function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
        var moreBtn = t.closest(".er-more-tests");
        if (moreBtn) {
          var mp = moreBtn.closest("[data-series-panel]");
          if (mp) {
            var cur = parseInt(mp.getAttribute("data-er-shown") || "12", 10);
            mp.setAttribute("data-er-shown", String((cur >= 12 ? cur : 12) + 12));
            mp.setAttribute("data-er-expanded", "1");
          }
          erSeriesFilterSync();
          return;
        }
        var stBtn = t.closest("[data-series-tab]");
        if (stBtn) {
          var stv = stBtn.getAttribute("data-series-tab");
          document.querySelectorAll("[data-series-tab]").forEach(function (b) {
            b.setAttribute("aria-selected", b === stBtn ? "true" : "false");
          });
          document.querySelectorAll("[data-series-panel]").forEach(function (p) {
            p.hidden = p.getAttribute("data-series-panel") !== stv;
          });
          document.querySelectorAll("[data-series-panel]").forEach(function (p) {
            p.setAttribute("data-er-shown", "12");
            p.removeAttribute("data-er-expanded");
          });
          erSeriesFilterSync();
          return;
        }
        var sjBtn = t.closest("[data-series-jump]");
        if (sjBtn) {
          var sjv = sjBtn.getAttribute("data-series-jump");
          document.querySelectorAll("[data-series-tab]").forEach(function (b) {
            b.setAttribute("aria-selected", b.getAttribute("data-series-tab") === sjv ? "true" : "false");
          });
          document.querySelectorAll("[data-series-panel]").forEach(function (p) {
            p.hidden = p.getAttribute("data-series-panel") !== sjv;
          });
          document.querySelectorAll("[data-series-panel]").forEach(function (p) {
            p.setAttribute("data-er-shown", "12");
            p.removeAttribute("data-er-expanded");
          });
          erSeriesFilterSync();
          var sjTarget = sjBtn.getAttribute("data-jump-target");
          var sjEl = sjTarget && document.getElementById(sjTarget);
          if (sjEl && sjEl.scrollIntoView) sjEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        var sfBtn = t.closest("[data-series-filter]");
        if (sfBtn) {
          document.querySelectorAll("[data-series-filter]").forEach(function (b) {
            b.setAttribute("aria-pressed", b === sfBtn ? "true" : "false");
          });
          document.querySelectorAll("[data-series-panel]").forEach(function (p) {
            p.setAttribute("data-er-shown", "12");
            p.removeAttribute("data-er-expanded");
          });
          erSeriesFilterSync();
          return;
        }
});

/* er-m2145: series page pehli baar khulte hi list fold ho jaye
   (filter sync sirf tab/filter click par chalta tha). */
try {
  var erMoreObs = new MutationObserver(function () {
    if (!document.querySelector(".series-filter")) return;
    var p = document.querySelector("[data-series-panel]:not([hidden])");
    if (p && p.querySelectorAll(".test-row:not([hidden])").length > 12 &&
        !p.querySelector(".er-more-tests")) erSeriesFilterSync();
  });
  erMoreObs.observe(document.body, { childList: true, subtree: true });
} catch (e) {}
