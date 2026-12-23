/* ExamRankers section tools (13 Dec 2026 speed split):
   section hisaab (verified/derived/drill/stats), test breakup,
   YCT chapter, PYQ bank paper suchi, TB_ICONS aur fmtHMS/fmtClock
   — ye sab sirf lazy page (khoj/series/study/test/result/tools)
   par chahiye, isliye pehle page par parse nahi hote.
   File do chain se pakki load hoti hai: erLoadProgressTools
   (series/study/player/test-ui/tools sab iske peeche hain) aur
   erLoadHomeSearch (khoj par paper card bante hain).
   Home card ke liye chahiye SECTION_DATA, PYQ_SECTIONS,
   bankSectionsForKey, sectionBreakupText, pyqBankExam
   assets/app.js mein hi hain. Naya section sudhaar YAHIN karo. */
      /* ================= PLAYER SHARED (test + solutions) ================= */
      function fmtHMS(sec) {
        sec = Math.max(0, Math.floor(sec));
        var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
        return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      }
      function fmtClock(sec) {
        sec = Math.max(0, Math.floor(sec));
        return sec >= 3600 ? fmtHMS(sec) : fmtTime(sec);
      }
      var TB_ICONS = {
        back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
        pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
        flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2.5 3.5L17 11H5"/></svg>',
        cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
        star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
        key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16.5 6.5l3 3M13.5 9.5l2.5 2.5"/></svg>',
        bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4.2L6 21z"/></svg>',
        person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/></svg>',
        target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
        list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
        expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
        alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L22 20H2z"/><path d="M12 10v4.5M12 17.2h.01"/></svg>'
      };
      /* sections[] (YCT) — section helpers; jin tests mein sections nahi,
         wahi ek "Test" section hoti hai */
      var YCT_SUBJECTS = { phy: "भौतिकी", che: "रसायन विज्ञान", bio: "जीव विज्ञान", com: "कंप्यूटर", env: "पर्यावरण और पारिस्थितिकी", gk: "General Knowledge (Hindi)", comp: "कंप्यूटर", sscsel: "SSC Selection Post", sscchsl: "SSC CHSL Tier-I", sscmts: "SSC MTS/Havaldar", upgk: "उत्तर प्रदेश सामान्य ज्ञान", enggk: "General Knowledge (English)", engmaths: "Mathematics (English)", rpf: "RPF Constable Practice (English)", engphy: "Physics (English)", engche: "Chemistry (English)", engbio: "Biology (English)", engcom: "Computer (English)", engenv: "Environment (English)", "reasoning": "सामान्य बुद्धिमत्ता एवं तर्कशक्ति", "pcs-sci": "सामान्य विज्ञान एवं प्रौद्योगिकी (PCS)", "pcs-pol": "भारतीय संविधान एवं राजव्यवस्था (PCS)", "pcs-eco": "भारतीय अर्थव्यवस्था, कृषि एवं जनसांख्यिकी (PCS)", "upsc-pol": "भारतीय संविधान एवं राजव्यवस्था (UPSC)", "upsc-geo": "भारत एवं विश्व का भूगोल", "upsc-anc": "प्राचीन एवं मध्यकालीन भारत का इतिहास", "upsc-mod": "आधुनिक भारत एवं राष्ट्रीय आंदोलन", "upsc-eco": "भारतीय अर्थव्यवस्था एवं सामाजिक विकास (UPSC)", "upsc-sci": "सामान्य विज्ञान एवं प्रौद्योगिकी (UPSC)", "upsc-env": "पर्यावरण एवं पारिस्थितिकी", "secctl": "Section Controller Practice", "upsi-law": "मूल विधि", "upsi-gk": "सामान्य ज्ञान एवं संविधान", "upsi-reasoning": "मानसिक अभिरुचि एवं तर्कशक्ति", "upsi-maths": "संख्यात्मक एवं मानसिक योग्यता", "lekhpal": "लेखपाल मुख्य परीक्षा", "mppsc-gs": "मध्य प्रदेश सामान्य अध्ययन", "ntpc-reasoning": "NTPC तर्कशक्ति", "je-mech": "JE Mechanical Stage-II", "ecg": "ECG Technician", "hmi": "Health & Malaria Inspector", "alp-basic": "ALP Basic Science & Engineering" };
      var BOOK_SUBJECT_KINDS = { ycthin: ["phy", "che", "bio", "com", "env", "gk"], bookshin: ["comp", "sscsel", "sscchsl", "sscmts", "upgk"], ycteng: ["engphy", "engche", "engbio", "engcom", "engenv", "enggk", "engmaths", "rpf"], reasoning: ["reasoning"], pcsgs: ["pcs-sci", "pcs-pol", "pcs-eco", "upsc-pol", "upsc-geo", "upsc-anc", "upsc-mod", "upsc-eco", "upsc-sci", "upsc-env"], secctl: ["secctl"], upsi: ["upsi-law", "upsi-gk", "upsi-reasoning", "upsi-maths"], lekhpal: ["lekhpal"], mppsc: ["mppsc-gs"], railsubj: ["ntpc-reasoning", "je-mech", "ecg", "hmi", "alp-basic"] };
      /* ek test ke liye verified sections (data order) — sirf tab jab
         counts ka yog test ke sawalon se EXACTLY mile; nahi to null. */
      function verifiedSectionsFor(t) {
        if (!t || !t.questions || !t.id) return null;
        var list = SECTION_DATA[examKeyOf(t.id)];
        if (!list) return null;
        var total = 0;
        list.forEach(function (s) { total += s[1]; });
        if (total !== t.questions.length) return null;
        var from = 0;
        return list.map(function (s) {
          var sec = { name: s[0], from: from, to: from + s[1] - 1 };
          from += s[1];
          return sec;
        });
      }
      /* CDS/NDA: har paper ek hi subject ka hota hai — id ke suffix se. */
      var BANK_SUBJECT_SUFFIX = {
        cds: { "अंग्रेज़ी": "eng", "सामान्य ज्ञान": "gk", "गणित": "maths" },
        nda: { "गणित": "maths", "GAT": "gat" }
      };
      function paperSubjectName(id) {
        var m = /-((?:eng|gk|maths|gat))$/.exec(id || "");
        if (!m) return null;
        var key = examKeyOf(id);
        if (key !== "cds" && key !== "nda") return null;
        var names = { eng: "अंग्रेज़ी", gk: "सामान्य ज्ञान", maths: "गणित", gat: "GAT" };
        return names[m[1]] || null;
      }
      /* ek test ke liye section breakup (har view mein ek jaisa):
         verified -> verified counts; mixed -> pattern counts; CDS/NDA ->
         paper ka subject; YCT / mocks / AFCAT / galat size -> "" . */
      function testBreakupFor(t) {
        if (!t || !t.id) return "";
        var subj = paperSubjectName(t.id);
        if (subj) return esc(subj);
        var key = examKeyOf(t.id);
        if (isBookExam(key) || key === "afcat") return "";
        if (t.id.indexOf("-an-") !== -1) return "";
        var bl = bankSectionsForKey(key);
        if (!bl.length) return "";
        var tot = 0;
        bl.forEach(function (s) { tot += s[1]; });
        if (tot !== t.questions.length) return "";
        return sectionBreakupText(bl);
      }
      /* Attempted Tests ki ek row mein us attempt ka section-wise score
         (asli answers se) — sirf jab test load ho aur sections hon
         (verified / t.sections); nahi to khaali. */
      function getSections(t) { if (t && Array.isArray(t.sections) && t.sections.length) return t.sections; var d = derivedSectionsFor(t); if (d) return d; return [{ name: "Test", from: 0, to: (t ? t.questions.length - 1 : 0) }]; }
      /* Section ka dikhane wala naam (13 Dec 2026): aam Hindi section
         naam English mein dikhte hain (user: itni shuddh Hindi nahi).
         Sirf display mapping hai — asal data/ID nahi badalta, aur jo
         naam pehchan mein na aaye woh asal naam hi dikhta hai. */
      var ER_SEC_DISPLAY = {
        "अंग्रेज़ी": "English", "रीज़निंग": "Reasoning",
        "मात्रात्मक योग्यता": "Quantitative Aptitude",
        "संख्यात्मक योग्यता": "Numerical Aptitude",
        "सामान्य जागरूकता": "General Awareness",
        "सामान्य ज्ञान": "General Knowledge",
        "सामान्य अध्ययन": "General Studies",
        "गणित": "Maths", "अंकगणित": "Arithmetic",
        "विज्ञान": "Science", "अंग्रेज़ी/हिंदी": "English/Hindi",
        "हिंदी": "Hindi", "मिश्रित": "Mixed"
      };
      function erSecDisplayName(name) {
        return ER_SEC_DISPLAY[name] || name;
      }
      /* single-section paper ka label: mixed exams (NTPC/ALP/Technician/
         JE/Group D) mein "मिश्रित" — sawal mile-jule hain; baaki mein
         purana "Test". getSections fallback nahi badla. */
      var MIXED_EXAM_KEYS = ["ntpc", "alp", "technician", "je", "groupd"];
      /* Drill ke sawalon ke asal section (source paper ke verified
         sections + __origIdx): drill ke andar section pills/palette/
         progress aur result/analysis ki section table ke liye. Sirf
         tab jab source paper verified multi-section ho aur drill ke
         sawal asal kram mein hon (wrong-retry / bookmark — sorted);
         range contiguous honi chahiye, nahi to single section fallback.
         Shuffled drill (daily quiz) mein range nahi ban sakta — wahan
         single section hi rehta hai, result table ke liye neeche wala
         origIdx mapping hai. srcFrom/srcTo: bookmark button ke liye
         source-paper wali range (drill coordinates se gin-ti galat
         hoti). */
      function drillSectionsFor(src, origIdx, singleName) {
        var single = [{ name: singleName, from: 0, to: origIdx.length - 1 }];
        if (!src || !origIdx || !origIdx.length) return single;
        var secs = getSections(src);
        if (!secs || secs.length < 2) return single;
        var out = [];
        secs.forEach(function (sec) {
          var from = -1, to = -1, n = 0;
          origIdx.forEach(function (orig, i) {
            if (orig >= sec.from && orig <= sec.to) { if (from < 0) from = i; to = i; n++; }
          });
          if (from >= 0 && n === (to - from + 1)) out.push({ name: sec.name, from: from, to: to, srcFrom: sec.from, srcTo: sec.to });
        });
        if (out.length < 2) return single;
        return out;
      }
      /* Shuffled drill (daily quiz) ke sawalon ka asal section: drill
         position -> __origIdx -> source paper ke verified sections.
         Sirf tab jab source paper verified multi-section ho aur drill
         ki apni sections single hon (main table pehle se ho to null —
         duplicate table nahi). */

      /* ek section ke andar ke attempt ke aankde (finishTest jaisi scoring) */
      function sectionStats(t, r, sec) {
        var attempted = 0, correct = 0, wrong = 0, skipped = 0, score = 0, time = 0, effQ = 0;
        for (var i = sec.from; i <= sec.to && i < t.questions.length; i++) {
          var q = t.questions[i];
          if (!q) continue; /* unloaded paper: questions sparse array hai */
          if (q.del) continue;
          effQ++;
          if (r.qTimes && r.qTimes[i]) time += r.qTimes[i];
          var a = (r.answers && typeof r.answers[i] === "number") ? r.answers[i] : -1;
          if (a === -1) { skipped++; continue; }
          attempted++;
          if (a === q.a) { correct++; score += t.marksEach; }
          else { wrong++; if (r.mode === "exam") score -= (q.neg != null ? q.neg : t.negEach); }
        }
        score = Math.round(score * 100) / 100;
        return { q: effQ, attempted: attempted, correct: correct, wrong: wrong, skipped: skipped, score: score, acc: attempted ? Math.round(correct / attempted * 100) : 0, time: time };
      }
      /* sections mein sabse zyada galti wala section (wrong max;
         barabar ho to accuracy min). Sirf attempted sections mein se;
         koi galti nahi to null. getSections verified sections deta hai. */
      /* सेक्शन-वार समय: हर सवाल पर बिताए सेकंड (qTimes, हर result में
         पहले से save है — पुराने attempts पर भी दिखता है) को section
         boundaries से जोड़कर. Question Paper view और pause का समय इसमें
         नहीं गिना जाता. */

      function yctChapterOfId(id) {
        var _nk2 = erChapterKindOf(id); if (_nk2) return _nk2;
        var m = /^yct-hin-(phy|che|bio)-(\d+)-/.exec(id);
        if (m) return { kind: m[1], chapter: m[1] + "-" + m[2], subject: YCT_SUBJECTS[m[1]] };
        m = /^yct-hin-(com|env)-/.exec(id);
        if (m) return { kind: m[1], chapter: m[1], subject: YCT_SUBJECTS[m[1]] };
        m = /^yct-hin-gk-(his-\d+|pol|geo-\d+|eco|tgk)-/.exec(id);
        if (m) return { kind: "gk", chapter: "gk-" + m[1], subject: YCT_SUBJECTS["gk"] };
        m = /^yct-eng-gk-(his-\d|pol|geo-\d|eco|tgk)-/.exec(id);
        if (m) return { kind: "enggk", chapter: "enggk-" + m[1], subject: YCT_SUBJECTS["enggk"] };
        m = /^yct-eng-rrb-maths-(\d+)-/.exec(id);
        if (m) return { kind: "engmaths", chapter: "engmaths-" + m[1], subject: YCT_SUBJECTS["engmaths"] };
        m = /^yct-eng-rpf-constable-(\d+)-/.exec(id);
        if (m) return { kind: "rpf", chapter: "rpf-" + m[1], subject: YCT_SUBJECTS["rpf"] };
        m = /^yct-eng-sci-(phy|che|bio|com|env)-(\d+)-/.exec(id);
        if (m) { var _sk = "eng" + m[1]; return { kind: _sk, chapter: _sk + "-" + m[2], subject: YCT_SUBJECTS[_sk] }; }
        m = /^yct-hin-computer-(.+?)(?:-\d+)?$/.exec(id);
        if (m) return { kind: "comp", chapter: "comp-" + m[1], subject: YCT_SUBJECTS["comp"] };
        m = /^yct-hin-ssc-selection-(grad|hs|mat)-/.exec(id);
        if (m) return { kind: "sscsel", chapter: "sscsel-" + m[1], subject: YCT_SUBJECTS["sscsel"] };
        m = /^yct-hin-ssc-chsl-(paper|set)-/.exec(id);
        if (m) return { kind: "sscchsl", chapter: "sscchsl-" + m[1], subject: YCT_SUBJECTS["sscchsl"] };
        m = /^yct-hin-ssc-mts-(paper|set)-/.exec(id);
        if (m) return { kind: "sscmts", chapter: "sscmts-" + m[1], subject: YCT_SUBJECTS["sscmts"] };
        m = /^yct-hin-up-gk-(\d+)-/.exec(id);
        if (m) return { kind: "upgk", chapter: "upgk-" + m[1], subject: YCT_SUBJECTS["upgk"] };
        return null;
      }
      function yctChapterLabel(it) {
        var ch = yctChapterOfId(it.c.id || "");
        var fixed = { "sscsel-grad": "स्नातक स्तर (Graduate)", "sscsel-hs": "10+2 स्तर", "sscsel-mat": "मैट्रिक स्तर (Matriculation)",
          "sscchsl-paper": "हल प्रश्नपत्र (Solved Papers)", "sscchsl-set": "प्रैक्टिस सेट (Practice Sets)",
          "sscmts-paper": "हल प्रश्नपत्र (Solved Papers)", "sscmts-set": "प्रैक्टिस सेट (Practice Sets)" };
        if (ch && fixed[ch.chapter]) return fixed[ch.chapter];
        var name = it.c.name || "";
        var after = name.split("— ")[1] || name;
        return after.split(" · भाग")[0].split(" · Part")[0];
      }
      /* YCT: apne attempts se sabse kam accuracy wale 3 chapter groups
         (min 10 attempted questions, latest attempt per test); koi data
         nahi ho to khaali list — cohort data kabhi invent nahi karna */
      /* derived sections = SECTION_DATA (paper-verified data order).
         PYQ_ANALYSIS.sections ka official order yahan use NAHI hota —
         woh data order se alag hai (CGL/CHSL/Clerk/PO). Sum check +
         -an- exclusion barkarar: galat size wale paper (ALP 69Q,
         IBPS PO Mains 110/155Q) aur mocks ko sections nahi milte. */
      function derivedSectionsFor(t) {
        if (!t || !t.questions) return null;
        if (Array.isArray(t.sections) && t.sections.length) return null;
        if (t.id && t.id.indexOf("-an-") !== -1) return null; // Mixed Mock / Most Repeated: सवाल मिले-जुले होते हैं, section range असली नहीं होगा
        return verifiedSectionsFor(t);
      }
      function pyqBankPapers(key) {
        var items = [];
        CATEGORIES.forEach(function (c, i) {
          if (c.id.indexOf("-an-") !== -1) return; // 21 analysis tests (Mixed Mock / Most Repeated) बैंक में नहीं — बैंक सिर्फ 549 असली पेपरों का है
          if (examKeyOf(c.id) === key) items.push({ c: c, idx: i, sk: paperSortKey(c) });
        });
        items.sort(function (a, b) {
          return ((a.sk.grp || 0) - (b.sk.grp || 0)) || (b.sk.year - a.sk.year) || (a.sk.date - b.sk.date) || (a.sk.shift - b.sk.shift) || (a.idx - b.idx);
        });
        return items;
      }
