/* ExamRankers abhyaas code (12 Dec 2026 speed split).
   Pehle ye sab assets/app.js mein tha aur har page par load hota tha.
   Ab pehli baar abhyaas khulne par hi load hota hai (erLoadPractice:
   pehle ye file, phir assets/practice-data.js — kram zaruri hai,
   kyunki yahan data wale var null se shuru hote hain).
   Naya abhyaas/sudhaar yahin karo; home card ke helper app.js mein
   bhi hain, dono jagah ek jaisa rakho. */

      /* सूत्र और शॉर्ट नोट्स (11 Dec 2026): ६ विषय, मूल नोट्स,
         खोज, याद-निशान और Progress — सब इसी browser में। */
      function _T(h, e) { return window.erUiLangPref === "en" ? e : h; }
      var ER_NOTES = 1;
      var ER_NOTE_SUBJECTS = ["गणित", "तर्कशक्ति", "English Grammar",
        "सामान्य विज्ञान", "कंप्यूटर", "संविधान और GK"];
      var ER_NOTE_DATA = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erNoteView = { subject: "all", filter: "all", q: "", only: -1 };
      function erNotesDoneLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erNotesDone") || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return {};
      }
      function erNotesDoneSave(map) {
        try { localStorage.setItem("erNotesDone", JSON.stringify(map)); } catch (e) {}
      }
      function erNotesProgress() {
        var done = erNotesDoneLoad(), n = 0, total;
        if (ER_NOTE_DATA) {
          total = ER_NOTE_DATA.length;
          ER_NOTE_DATA.forEach(function (_d, i) { if (done[i]) n++; });
        } else {
          total = 62;
          try { total = parseInt(localStorage.getItem("erNoteTotal"), 10) || total; } catch (e) {}
          Object.keys(done).forEach(function (k) { if (done[k]) n++; });
        }
        return { done: n, total: total,
          pct: total ? Math.round(n * 100 / total) : 0 };
      }
      function notesCardHtml() {
        var p = erNotesProgress();
        var line = p.done
          ? '<p><b><span class="num">' + p.pct + '%</span> ' + _T("याद हो गया", "learned") + '</b> · ' +
            '<span class="num">' + p.done + ' / ' + p.total + '</span> ' + _T("नोट", "notes") + '</p>'
          : '<p>' + _T("गणित, तर्कशक्ति, English, विज्ञान, कंप्यूटर और संविधान के छोटे नोट — टेस्ट से पहले दोहराओ।",
              "Short notes for Maths, Reasoning, English, Science, Computer and Constitution — revise before the test.") + '</p>';
        return '<section class="tb-card" id="er-notes-card" aria-label="' + _T("सूत्र और शॉर्ट नोट्स", "Formulas and Short Notes") + '">' +
          '<h2>' + _T("सूत्र और शॉर्ट नोट्स", "Formulas and Short Notes") + '</h2>' + line +
          '<p><button class="btn btn-primary" type="button" data-notes-open>' + _T("नोट्स खोलो", "Open Notes") + '</button></p>' +
          '</section>';
      }
      function erNoteChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-note-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function renderNotes(keepScroll) {
        erSaveView({ v: "notes" });
        if (!erRequireLogin(function () { renderNotes(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var done = erNotesDoneLoad();
        var p = erNotesProgress();
        var q = erNoteView.q.trim().toLowerCase();
        var shown = [];
        ER_NOTE_DATA.forEach(function (d, i) {
          if (erNoteView.only >= 0 && i !== erNoteView.only) return;
          if (erNoteView.subject !== "all" && d[0] !== erNoteView.subject) return;
          if (erNoteView.filter === "done" && !done[i]) return;
          if (erNoteView.filter === "left" && done[i]) return;
          if (q && (d[0] + " " + d[1] + " " + d[2]).toLowerCase().indexOf(q) === -1) return;
          shown.push(i);
        });
        var subjChips = erNoteChip("subject", "all", _T("सभी विषय", "All Subjects"), erNoteView.subject === "all") +
          ER_NOTE_SUBJECTS.map(function (s) {
            var c = ER_NOTE_DATA.filter(function (d) { return d[0] === s; }).length;
            return erNoteChip("subject", s, esc(s) + '<small class="num">' + c + "</small>",
              erNoteView.subject === s);
          }).join("");
        var filterChips = erNoteChip("filter", "all", _T("सभी", "All"), erNoteView.filter === "all") +
          erNoteChip("filter", "left", _T("बाकी", "Remaining"), erNoteView.filter === "left") +
          erNoteChip("filter", "done", _T("याद किए", "Learned"), erNoteView.filter === "done");
        var cards = shown.map(function (i) {
          var d = ER_NOTE_DATA[i];
          return '<article class="er-note' + (done[i] ? " done" : "") + '" data-note-card="' + i + '">' +
            '<span class="er-note-tag">' + esc(d[0]) + "</span>" +
            "<h3>" + esc(d[1]) + "</h3><p>" + esc(d[2]) + "</p>" +
            '<div class="er-note-btns">' +
            '<button class="btn ' + (done[i] ? "btn-primary" : "btn-ghost") +
              '" type="button" data-note-done="' + i + '">' +
              (done[i] ? _T("याद हो गया ✓", "Learned ✓") : _T("याद किया", "Mark Learned")) + "</button>" +
            '<button class="btn btn-ghost" type="button" data-note-copy="' + i + '">' + _T("कॉपी करो", "Copy") + '</button>' +
            "</div></article>";
        }).join("");
        app.innerHTML =
          '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-notes-back>← ' + _T("वापस जाएँ", "Go back") + '</button></p>' +
          '<section class="tb-card" aria-label="' + _T("सूत्र और शॉर्ट नोट्स", "Formulas and Short Notes") + '">' +
          "<h2>" + _T("सूत्र और शॉर्ट नोट्स", "Formulas and Short Notes") + "</h2>" +
          '<p><b><span class="num">' + p.pct + '%</span> ' + _T("याद हो गया", "learned") + '</b> · ' +
          '<span class="num">' + p.done + " / " + p.total + "</span> " + _T("नोट", "notes") + "</p>" +
          '<div class="er-note-bar" role="progressbar" aria-valuenow="' + p.pct +
          '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p.pct + '%"></i></div>' +
          '<div class="er-note-tools">' +
          '<div class="er-sf-row">' + subjChips + "</div>" +
          '<div class="er-sf-row">' + filterChips +
          '<button type="button" class="er-sf-chip" data-notes-random>' + _T("एक नोट दोहराओ", "Revise One Note") + '</button>' +
          '<button type="button" class="er-sf-chip" data-notes-print>' + _T("छापो (Print)", "Print") + '</button></div>' +
          '<label style="display:block;margin:12px 0 6px;font-weight:700">' + _T("नोट खोजो", "Search Notes") + '</label>' +
          '<input id="er-notes-search" type="search" value="' +
          esc(erNoteView.q).replace(/"/g, "&quot;") +
          '" placeholder="' + _T("जैसे: प्रतिशत, Tense, अनुच्छेद", "e.g. Percentage, Tense, Article") + '" aria-label="' + _T("नोट खोजो", "Search Notes") + '" ' +
          'style="width:100%;max-width:560px;min-height:48px;padding:10px 12px;' +
          'border:1.5px solid var(--line);border-radius:12px;background:var(--surface);' +
          'color:var(--ink);font:inherit">' +
          "</div>" +
          (erNoteView.only >= 0
            ? '<p style="margin-top:12px"><b>' + _T("दोहराव का नोट", "Revision Note") + '</b> · ' +
              '<button class="btn btn-ghost btn-sm" type="button" data-notes-all>' + _T("सभी नोट दिखाओ", "Show All Notes") + '</button></p>'
            : "") +
          '<p style="margin-top:12px"><span class="num">' + shown.length +
          "</span> " + _T("नोट दिख रहे हैं", "notes shown") + "</p>" +
          (shown.length
            ? '<div class="er-note-grid">' + cards + "</div>"
            : "<p><b>" + _T("कोई नोट नहीं मिला", "No notes found") + "</b> — " +
              _T("खोज या छँटाई बदलकर देखो।", "try changing the search or filter.") + "</p>") +
          "</section></div>";
        window.scrollTo(0, y);
        var inp = document.getElementById("er-notes-search");
        if (inp) inp.addEventListener("input", function () {
          erNoteView.q = inp.value;
          erNoteView.only = -1;
          var pos = inp.selectionStart;
          renderNotes(true);
          var again = document.getElementById("er-notes-search");
          if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
        });
      }
      function erNoteToggle(i) {
        var done = erNotesDoneLoad();
        if (done[i]) delete done[i]; else done[i] = 1;
        erNotesDoneSave(done);
        renderNotes(true);
      }
      function erNoteCopy(i, btn) {
        var d = ER_NOTE_DATA[i];
        var text = d[1] + " — " + d[2];
        function ok() { if (btn) btn.textContent = "कॉपी हो गया ✓"; }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(ok, ok);
            return;
          }
        } catch (e) {}
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        } catch (e) {}
        ok();
      }
      function erNoteRandom() {
        var done = erNotesDoneLoad();
        var pool = [];
        ER_NOTE_DATA.forEach(function (_d, i) { if (!done[i]) pool.push(i); });
        if (!pool.length) pool = ER_NOTE_DATA.map(function (_d, i) { return i; });
        erNoteView.only = pool[Math.floor(Math.random() * pool.length)];
        erNoteView.subject = "all";
        erNoteView.filter = "all";
        erNoteView.q = "";
        renderNotes();
      }
      /* Vocabulary (12 Dec 2026): ६० शब्द, हिंदी अर्थ, पर्यायवाची,
         विलोम, उदाहरण और अर्थ-पहचान अभ्यास — सब इसी browser में। */
      var ER_VOCAB = 1;
      var ER_VOCAB_CATS = ["रोज़ के शब्द", "क्रिया (Verbs)",
        "विशेषण (Adjectives)", "परीक्षा के शब्द"];
      var ER_VOCAB_DATA = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erVocabView = { cat: "all", filter: "all", q: "", quiz: null };
      function erVocabDoneLoad() {
        try {
          var s = JSON.parse(localStorage.getItem("erVocabDone") || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return {};
      }
      function erVocabDoneSave(map) {
        try { localStorage.setItem("erVocabDone", JSON.stringify(map)); } catch (e) {}
      }
      function erVocabProgress() {
        var done = erVocabDoneLoad(), n = 0, total;
        if (ER_VOCAB_DATA) {
          total = ER_VOCAB_DATA.length;
          ER_VOCAB_DATA.forEach(function (_d, i) { if (done[i]) n++; });
        } else {
          total = 60;
          try { total = parseInt(localStorage.getItem("erVocabTotal"), 10) || total; } catch (e) {}
          Object.keys(done).forEach(function (k) { if (done[k]) n++; });
        }
        return { done: n, total: total,
          pct: total ? Math.round(n * 100 / total) : 0 };
      }
      function vocabCardHtml() {
        var p = erVocabProgress();
        var line = p.done
          ? '<p><b><span class="num">' + p.pct + '%</span> ' + _T("याद हो गया", "learned") + '</b> · ' +
            '<span class="num">' + p.done + ' / ' + p.total + '</span> ' + _T("शब्द", "words") + '</p>'
          : '<p>' + _T("English शब्द, हिंदी अर्थ, पर्यायवाची और उदाहरण — अर्थ-पहचान अभ्यास के साथ।",
              "English words with Hindi meanings, synonyms and examples — with a meaning practice quiz.") + '</p>';
        return '<section class="tb-card" id="er-vocab-card" aria-label="Vocabulary">' +
          '<h2>Vocabulary</h2>' + line +
          '<p><button class="btn btn-primary" type="button" data-vocab-open>' + _T("Vocabulary खोलो", "Open Vocabulary") + '</button></p>' +
          '</section>';
      }
      function erVocabChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-vocab-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erVocabQuizNew(keepScore) {
        var done = erVocabDoneLoad();
        var pool = [];
        ER_VOCAB_DATA.forEach(function (_d, i) { if (!done[i]) pool.push(i); });
        if (pool.length < 4) pool = ER_VOCAB_DATA.map(function (_d, i) { return i; });
        var i = pool[Math.floor(Math.random() * pool.length)];
        var opts = [i];
        while (opts.length < 4) {
          var j = Math.floor(Math.random() * ER_VOCAB_DATA.length);
          if (opts.indexOf(j) === -1) opts.push(j);
        }
        opts.sort(function () { return Math.random() - 0.5; });
        var old = keepScore && erVocabView.quiz ? erVocabView.quiz : null;
        erVocabView.quiz = { i: i, opts: opts, picked: -1,
          score: old ? old.score : 0, total: old ? old.total : 0 };
      }
      function erVocabQuizHtml() {
        var z = erVocabView.quiz;
        if (!z) return "";
        var d = ER_VOCAB_DATA[z.i];
        var opts = z.opts.map(function (j) {
          var cls = "btn btn-ghost er-vocab-opt";
          var mark = "";
          if (z.picked >= 0 && j === z.i) { cls += " right"; mark = " ✓"; }
          else if (z.picked === j) { cls += " wrong"; mark = " ✗"; }
          return '<button type="button" class="' + cls + '" data-vocab-opt="' + j + '"' +
            (z.picked >= 0 ? " disabled" : "") + '>' +
            esc(ER_VOCAB_DATA[j][2]) + mark + "</button>";
        }).join("");
        var foot = "";
        if (z.picked >= 0) {
          foot = "<p><b>" + (z.picked === z.i ? _T("सही जवाब ✓", "Correct ✓")
              : _T("गलत — सही अर्थ ऊपर हरे रंग में है", "Wrong — the correct meaning is in green above")) +
            "</b> · " + esc(d[1]) + " = " + esc(d[2]) + "</p>" +
            '<p><button class="btn btn-primary" type="button" data-vocab-next>' + _T("अगला शब्द", "Next Word") + '</button> ' +
            '<button class="btn btn-ghost" type="button" data-vocab-quiz-close>' + _T("अभ्यास बंद करो", "Close Practice") + '</button></p>';
        }
        return '<section class="tb-card" aria-label="' + _T("अर्थ-पहचान अभ्यास", "Meaning Practice") + '">' +
          "<h2>" + _T("अर्थ-पहचान अभ्यास", "Meaning Practice") + "</h2>" +
          '<p>' + _T("स्कोर:", "Score:") + ' <b><span class="num">' + z.score + " / " + z.total + "</span></b></p>" +
          "<p>" + _T("इस शब्द का सही हिंदी अर्थ चुनो:", "Choose the correct Hindi meaning of this word:") + "</p>" +
          '<h3 style="font-size:26px;margin:6px 0">' + esc(d[1]) + "</h3>" +
          opts + foot + "</section>";
      }
      function renderVocab(keepScroll) {
        erSaveView({ v: "vocab" });
        if (!erRequireLogin(function () { renderVocab(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var done = erVocabDoneLoad();
        var p = erVocabProgress();
        var q = erVocabView.q.trim().toLowerCase();
        var shown = [];
        ER_VOCAB_DATA.forEach(function (d, i) {
          if (erVocabView.cat !== "all" && d[0] !== erVocabView.cat) return;
          if (erVocabView.filter === "done" && !done[i]) return;
          if (erVocabView.filter === "left" && done[i]) return;
          if (q && (d[0] + " " + d[1] + " " + d[2] + " " + d[3]).toLowerCase().indexOf(q) === -1) return;
          shown.push(i);
        });
        var catLabel = { "रोज़ के शब्द": "Daily Words", "क्रिया (Verbs)": "Verbs",
          "विशेषण (Adjectives)": "Adjectives", "परीक्षा के शब्द": "Exam Terms" };
        var catChips = erVocabChip("cat", "all", _T("सभी श्रेणी", "All Categories"), erVocabView.cat === "all") +
          ER_VOCAB_CATS.map(function (s) {
            var c = ER_VOCAB_DATA.filter(function (d) { return d[0] === s; }).length;
            return erVocabChip("cat", s,
              esc(_T(s, catLabel[s] || s)) + '<small class="num">' + c + "</small>",
              erVocabView.cat === s);
          }).join("");
        var filterChips = erVocabChip("filter", "all", _T("सभी", "All"), erVocabView.filter === "all") +
          erVocabChip("filter", "left", _T("बाकी", "Remaining"), erVocabView.filter === "left") +
          erVocabChip("filter", "done", _T("याद किए", "Learned"), erVocabView.filter === "done");
        var cards = shown.map(function (i) {
          var d = ER_VOCAB_DATA[i];
          return '<article class="er-vocab' + (done[i] ? " done" : "") + '" data-vocab-card="' + i + '">' +
            '<span class="er-note-tag">' + esc(_T(d[0], catLabel[d[0]] || d[0])) + "</span>" +
            "<h3>" + esc(d[1]) + "</h3>" +
            '<p class="er-vocab-mean">' + esc(d[2]) + "</p>" +
            "<p>" + _T("पर्यायवाची (Synonym):", "Synonym:") + " " + esc(d[3]) +
            "<br>" + _T("विलोम (Antonym):", "Antonym:") + " " + esc(d[4]) + "</p>" +
            "<p><i>" + esc(d[5]) + "</i></p>" +
            '<div class="er-note-btns">' +
            '<button class="btn ' + (done[i] ? "btn-primary" : "btn-ghost") +
              '" type="button" data-vocab-done="' + i + '">' +
              (done[i] ? _T("याद हो गया ✓", "Learned ✓") : _T("याद किया", "Mark Learned")) + "</button>" +
            '<button class="btn btn-ghost" type="button" data-vocab-say="' + i + '">' + _T("सुनो", "Listen") + '</button>' +
            "</div></article>";
        }).join("");
        app.innerHTML =
          '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          '<p><button class="btn btn-ghost" type="button" data-vocab-back>← ' + _T("वापस जाएँ", "Go back") + '</button></p>' +
          erVocabQuizHtml() +
          '<section class="tb-card" aria-label="Vocabulary">' +
          "<h2>Vocabulary</h2>" +
          '<p><b><span class="num">' + p.pct + '%</span> ' + _T("याद हो गया", "learned") + '</b> · ' +
          '<span class="num">' + p.done + " / " + p.total + "</span> " + _T("शब्द", "words") + "</p>" +
          '<div class="er-note-bar" role="progressbar" aria-valuenow="' + p.pct +
          '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p.pct + '%"></i></div>' +
          '<div class="er-sf-row">' + catChips + "</div>" +
          '<div class="er-sf-row">' + filterChips +
          '<button type="button" class="er-sf-chip" data-vocab-quiz>' + _T("अर्थ-पहचान अभ्यास", "Meaning Practice") + '</button></div>' +
          '<label style="display:block;margin:12px 0 6px;font-weight:700">' + _T("शब्द खोजो", "Search Words") + '</label>' +
          '<input id="er-vocab-search" type="search" value="' +
          esc(erVocabView.q).replace(/"/g, "&quot;") +
          '" placeholder="' + _T("जैसे: Courage, साहस, Improve", "e.g. Courage, Improve") + '" aria-label="' + _T("शब्द खोजो", "Search Words") + '" ' +
          'style="width:100%;max-width:560px;min-height:48px;padding:10px 12px;' +
          'border:1.5px solid var(--line);border-radius:12px;background:var(--surface);' +
          'color:var(--ink);font:inherit">' +
          '<p style="margin-top:12px"><span class="num">' + shown.length +
          "</span> " + _T("शब्द दिख रहे हैं", "words shown") + "</p>" +
          (shown.length
            ? '<div class="er-vocab-grid">' + cards + "</div>"
            : "<p><b>" + _T("कोई शब्द नहीं मिला", "No words found") + "</b> — " +
              _T("खोज या छँटाई बदलकर देखो।", "try changing the search or filter.") + "</p>") +
          "</section></div>";
        window.scrollTo(0, y);
        var inp = document.getElementById("er-vocab-search");
        if (inp) inp.addEventListener("input", function () {
          erVocabView.q = inp.value;
          var pos = inp.selectionStart;
          renderVocab(true);
          var again = document.getElementById("er-vocab-search");
          if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
        });
      }
      function erVocabToggle(i) {
        var done = erVocabDoneLoad();
        if (done[i]) delete done[i]; else done[i] = 1;
        erVocabDoneSave(done);
        renderVocab(true);
      }
      function erVocabSay(i, btn) {
        var d = ER_VOCAB_DATA[i];
        try {
          if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
            window.speechSynthesis.cancel();
            var u = new window.SpeechSynthesisUtterance(d[1] + ". " + d[5]);
            u.lang = "en-US";
            window.speechSynthesis.speak(u);
            if (btn) btn.textContent = "बोल रहा है…";
            return;
          }
        } catch (e) {}
        if (btn) btn.textContent = d[1];
      }
      /* गणित गति अभ्यास (12 Dec 2026): सवाल इसी browser में बनते हैं,
         सर्वश्रेष्ठ स्कोर और पिछले प्रयास भी यहीं रहते हैं। */
      var ER_DRILL = 1;
      var ER_DRILL_CATS = ["जोड़-घटाव", "गुणा-भाग", "प्रतिशत",
        "वर्ग-घन", "मिश्रित"];
      var ER_DRILL_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var erDrillView = { cat: "मिश्रित", level: "मध्यम", dur: 60,
        running: false, finished: false, q: "", ans: 0, opts: [],
        score: 0, wrong: 0, skip: 0, feedback: "", endsAt: 0,
        startedAt: 0, timer: null, saved: false };
      function erDrillLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erDrillSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erDrillBestKey() {
        return erDrillView.cat + "|" + erDrillView.level + "|" + erDrillView.dur;
      }
      function erDrillBest() {
        var all = erDrillLoad("erDrillBest", {});
        return all[erDrillBestKey()] || null;
      }
      function drillCardHtml() {
        var hist = erDrillLoad("erDrillHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score + " / " +
            hist[0].total + "</span></p>"
          : "<p>जोड़-घटाव, गुणा-भाग, प्रतिशत और वर्ग-घन — समय के साथ तेज़ गणना का अभ्यास।</p>";
        return '<section class="tb-card" id="er-drill-card" aria-label="गणित गति अभ्यास">' +
          "<h2>गणित गति अभ्यास</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-drill-open>गति अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erDrillChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-drill-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erDrillRnd(lo, hi) {
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }
      function erDrillQuestion() {
        var lv = ER_DRILL_LEVELS.indexOf(erDrillView.level);
        var cat = erDrillView.cat;
        if (cat === "मिश्रित")
          cat = ER_DRILL_CATS[erDrillRnd(0, ER_DRILL_CATS.length - 2)];
        var a, b, q, ans;
        if (cat === "जोड़-घटाव") {
          var hi = [99, 499, 1999][lv];
          a = erDrillRnd(11, hi); b = erDrillRnd(11, hi);
          if (Math.random() < 0.5) { q = a + " + " + b; ans = a + b; }
          else {
            if (b > a) { var t = a; a = b; b = t; }
            q = a + " − " + b; ans = a - b;
          }
        } else if (cat === "गुणा-भाग") {
          if (Math.random() < 0.55) {
            a = erDrillRnd(3, [12, 29, 69][lv]);
            b = erDrillRnd(3, [9, 19, 39][lv]);
            q = a + " × " + b; ans = a * b;
          } else {
            b = erDrillRnd(3, [12, 25, 49][lv]);
            ans = erDrillRnd(3, [15, 40, 90][lv]);
            q = (b * ans) + " ÷ " + b;
          }
        } else if (cat === "प्रतिशत") {
          var pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90];
          var pct = pcts[erDrillRnd(0, pcts.length - 1)];
          var base = erDrillRnd(2, [20, 60, 150][lv]) * 20;
          q = base + " का " + pct + "%";
          ans = base * pct / 100;
        } else {
          var n = erDrillRnd(4, [20, 35, 60][lv]);
          if (lv === 2 && Math.random() < 0.4) {
            var c = erDrillRnd(3, 15);
            q = c + " का घन (Cube)"; ans = c * c * c;
          } else {
            q = n + " का वर्ग (Square)"; ans = n * n;
          }
        }
        var opts = [ans];
        var guard = 0;
        while (opts.length < 4 && guard++ < 80) {
          var spread = Math.max(2, Math.round(Math.abs(ans) * 0.12));
          var cand = ans + erDrillRnd(-spread, spread);
          if (cand >= 0 && opts.indexOf(cand) === -1) opts.push(cand);
        }
        while (opts.length < 4) opts.push(ans + opts.length * 7);
        opts.sort(function () { return Math.random() - 0.5; });
        erDrillView.q = q;
        erDrillView.ans = ans;
        erDrillView.opts = opts;
      }
      function erDrillTimeLeft() {
        if (!erDrillView.dur) return 0;
        return Math.max(0, Math.ceil((erDrillView.endsAt - Date.now()) / 1000));
      }
      function erDrillTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erDrillStopTimer() {
        if (erDrillView.timer) {
          clearInterval(erDrillView.timer);
          erDrillView.timer = null;
        }
      }
      function erDrillStartTimer() {
        erDrillStopTimer();
        if (!erDrillView.running || !erDrillView.dur) return;
        erDrillView.timer = setInterval(function () {
          var left = erDrillTimeLeft();
          var el = document.getElementById("er-drill-time");
          if (el) el.textContent = erDrillTimeText(left);
          if (left <= 0) erDrillFinish();
        }, 250);
      }
      function erDrillFinish() {
        if (!erDrillView.running) return;
        erDrillView.running = false;
        erDrillView.finished = true;
        erDrillStopTimer();
        var total = erDrillView.score + erDrillView.wrong;
        var secs = erDrillView.dur
          ? erDrillView.dur - erDrillTimeLeft()
          : Math.max(1, Math.round((Date.now() - erDrillView.startedAt) / 1000));
        erDrillView.secs = Math.max(1, secs);
        if (!erDrillView.saved && total > 0) {
          erDrillView.saved = true;
          var acc = Math.round(erDrillView.score * 100 / total);
          var all = erDrillLoad("erDrillBest", {});
          var key = erDrillBestKey();
          if (!all[key] || erDrillView.score > all[key].score)
            all[key] = { score: erDrillView.score, total: total, acc: acc };
          erDrillSave("erDrillBest", all);
          var hist = erDrillLoad("erDrillHist", []);
          hist.unshift({ cat: erDrillView.cat, level: erDrillView.level,
            dur: erDrillView.dur, score: erDrillView.score,
            total: total, acc: acc });
          erDrillSave("erDrillHist", hist.slice(0, 20));
        }
        renderDrill(true);
      }
      function renderDrill(keepScroll) {
        erSaveView({ v: "drill" });
        if (!erRequireLogin(function () { renderDrill(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erDrillView;
        var best = erDrillBest();
        var hist = erDrillLoad("erDrillHist", []);
        var total = v.score + v.wrong;
        var acc = total ? Math.round(v.score * 100 / total) : 0;
        var head = '<p><button class="btn btn-ghost" type="button" data-drill-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="गणित गति अभ्यास">' +
          "<h2>गणित गति अभ्यास</h2>";
        var body = "";
        if (v.running) {
          body = '<div class="er-drill-stat">' +
            "<span>" + esc(v.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur
              ? '<span>समय: <b class="num" id="er-drill-time">' +
                erDrillTimeText(erDrillTimeLeft()) + "</b></span>"
              : "<span>बिना समय</span>") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skip + "</b></span></div>" +
            (v.feedback ? '<p class="er-practice-content"><b>' + esc(v.feedback) + "</b></p>" : "") +
            '<p class="er-drill-q num">' + esc(v.q) + " = ?</p>" +
            '<div class="er-drill-opts">' + v.opts.map(function (o) {
              return '<button type="button" class="btn btn-ghost er-drill-opt num" data-drill-opt="' +
                o + '">' + o + "</button>";
            }).join("") + "</div>" +
            '<p><button class="btn btn-ghost" type="button" data-drill-skip>यह सवाल छोड़ो</button> ' +
            '<button class="btn btn-ghost" type="button" data-drill-stop>अभ्यास बंद करो</button></p>';
        } else {
          var catChips = ER_DRILL_CATS.map(function (c) {
            return erDrillChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_DRILL_LEVELS.map(function (c) {
            return erDrillChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"], [0, "बिना समय"]]
            .map(function (d) {
              return erDrillChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-drill-stat">' +
              '<span>सही: <b class="num">' + v.score + " / " + total + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + acc + "%</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skip + "</b></span>" +
              '<span>गति: <b class="num">' +
              (v.secs ? (v.score * 60 / v.secs).toFixed(1) : "0") +
              "</b> सही प्रति मिनट</span></div>"
            : "") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " / " + best.total + "</span></b> · शुद्धता <span class=\"num\">" +
                best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-drill-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-drill-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · <span class="num">' + h.score + " / " + h.total +
                    "</span> · शुद्धता <span class=\"num\">" + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erDrillStartTimer();
      }
      function erDrillStart() {
        var v = erDrillView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skip = 0;
        v.feedback = "";
        v.saved = false;
        v.startedAt = Date.now();
        v.endsAt = v.dur ? Date.now() + v.dur * 1000 : 0;
        erDrillQuestion();
        renderDrill();
      }
      /* टाइपिंग अभ्यास (12 Dec 2026): सारा text यहीं लिखा है,
         सर्वश्रेष्ठ स्कोर और पिछले प्रयास भी यहीं रहते हैं। */
      var ER_TYPE = 1;
      var ER_TYPE_CATS = ["English अनुच्छेद", "English शब्द",
        "Hindi अनुच्छेद", "संख्या और चिन्ह"];
      var ER_TYPE_TEXT = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erTypeView = { cat: "English अनुच्छेद", dur: 60, idx: 0,
        running: false, finished: false, text: "", typed: "",
        startedAt: 0, endsAt: 0, timer: null, saved: false,
        secs: 0, wpm: 0, raw: 0, acc: 0, correct: 0, wrong: 0, kdph: 0 };
      function erTypeLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erTypeSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erTypeTarget() {
        return erTypeView.cat === "Hindi अनुच्छेद" ? 30 : 35;
      }
      function erTypeBuildText() {
        var list = ER_TYPE_TEXT[erTypeView.cat];
        var need = Math.max(320, Math.round(erTypeView.dur / 60 * 240));
        var out = "", i = erTypeView.idx % list.length;
        while (out.length < need) {
          if (out) out += " ";
          out += list[i % list.length];
          i++;
        }
        erTypeView.text = out;
      }
      function typingCardHtml() {
        var hist = erTypeLoad("erTypeHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछली गति <span class="num">' + hist[0].wpm +
            " WPM</span> · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>" + _T("English 35 WPM और Hindi 30 WPM के लक्ष्य के साथ गति और शुद्धता का अभ्यास।", "Practise speed and accuracy with targets of 35 WPM in English and 30 WPM in Hindi.") + "</p>";
        return '<section class="tb-card" id="er-type-card" aria-label="' + _T("टाइपिंग अभ्यास", "Typing Practice") + '">' +
          "<h2>" + _T("टाइपिंग अभ्यास", "Typing Practice") + "</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-type-open>' + _T("टाइपिंग अभ्यास खोलो", "Open Typing Practice") + "</button></p>" +
          "</section>";
      }
      function erTypeChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-type-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erTypeStats() {
        var v = erTypeView;
        var typed = v.typed, correct = 0, i;
        for (i = 0; i < typed.length; i++)
          if (typed[i] === v.text[i]) correct++;
        var mins = Math.max(1, (Date.now() - v.startedAt) / 1000) / 60;
        if (v.finished && v.secs) mins = v.secs / 60;
        v.correct = correct;
        v.wrong = typed.length - correct;
        v.acc = typed.length ? Math.round(correct * 100 / typed.length) : 100;
        v.wpm = Math.round((correct / 5) / mins);
        v.raw = Math.round((typed.length / 5) / mins);
        v.kdph = Math.round(correct / mins * 60);
        return v;
      }
      function erTypePaint() {
        var v = erTypeView;
        var box = document.getElementById("er-type-passage");
        if (box) {
          var html = "";
          for (var i = 0; i < v.text.length; i++) {
            var cls = i < v.typed.length
              ? (v.typed[i] === v.text[i] ? "ok" : "bad")
              : (i === v.typed.length ? "cur" : "");
            html += '<span class="' + cls + '">' + esc(v.text[i]) + "</span>";
          }
          box.innerHTML = html;
        }
        erTypeStats();
        var el = document.getElementById("er-type-live");
        if (el) el.innerHTML =
          '<span>' + _T("गति:", "Speed:") + ' <b class="num">' + v.wpm + " WPM</b></span>" +
          '<span>' + _T("शुद्धता:", "Accuracy:") + ' <b class="num">' + v.acc + "%</b></span>" +
          '<span>' + _T("सही अक्षर:", "Correct characters:") + ' <b class="num">' + v.correct + "</b></span>" +
          '<span>' + _T("गलत अक्षर:", "Wrong characters:") + ' <b class="num">' + v.wrong + "</b></span>";
      }
      function erTypeTimeLeft() {
        return Math.max(0, Math.ceil((erTypeView.endsAt - Date.now()) / 1000));
      }
      function erTypeTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erTypeStopTimer() {
        if (erTypeView.timer) {
          clearInterval(erTypeView.timer);
          erTypeView.timer = null;
        }
      }
      function erTypeFinish() {
        var v = erTypeView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erTypeStopTimer();
        v.secs = Math.max(1, Math.min(v.dur,
          Math.round((Date.now() - v.startedAt) / 1000)));
        erTypeStats();
        if (!v.saved && v.typed.length > 0) {
          v.saved = true;
          var all = erTypeLoad("erTypeBest", {});
          var key = v.cat + "|" + v.dur;
          if (!all[key] || v.wpm > all[key].wpm)
            all[key] = { wpm: v.wpm, acc: v.acc };
          erTypeSave("erTypeBest", all);
          var hist = erTypeLoad("erTypeHist", []);
          hist.unshift({ cat: v.cat, dur: v.dur, wpm: v.wpm,
            raw: v.raw, acc: v.acc, kdph: v.kdph });
          erTypeSave("erTypeHist", hist.slice(0, 20));
        }
        renderTyping(true);
      }
      function renderTyping(keepScroll) {
        erSaveView({ v: "typing" });
        if (!erRequireLogin(function () { renderTyping(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erTypeView;
        if (!v.text) erTypeBuildText();
        var all = erTypeLoad("erTypeBest", {});
        var best = all[v.cat + "|" + v.dur] || null;
        var hist = erTypeLoad("erTypeHist", []);
        var head = '<p><button class="btn btn-ghost" type="button" data-type-back>← ' + _T("वापस जाएँ", "Go back") + "</button></p>" +
          '<section class="tb-card" aria-label="' + _T("टाइपिंग अभ्यास", "Typing Practice") + '">' +
          "<h2>" + _T("टाइपिंग अभ्यास", "Typing Practice") + "</h2>";
        var body = "";
        if (v.running) {
          body = '<div class="er-type-stat">' +
            "<span>" + esc(v.cat) + "</span>" +
            '<span>' + _T("समय:", "Time:") + ' <b class="num" id="er-type-time">' +
            erTypeTimeText(erTypeTimeLeft()) + "</b></span>" +
            '<span>' + _T("लक्ष्य:", "Target:") + ' <b class="num">' + erTypeTarget() + " WPM</b></span></div>" +
            '<div class="er-type-stat" id="er-type-live"></div>' +
            '<p class="er-type-passage" id="er-type-passage"></p>' +
            '<textarea class="er-type-input" id="er-type-input" rows="4" ' +
            'autocomplete="off" autocorrect="off" autocapitalize="off" ' +
            'spellcheck="false" aria-label="' + _T("यहाँ टाइप करो", "Type here") + '" ' +
            'placeholder="' + _T("यहाँ टाइप करो…", "Type here…") + '"></textarea>' +
            '<p><button class="btn btn-ghost" type="button" data-type-stop>' + _T("अभ्यास बंद करो", "Stop Practice") + "</button></p>";
        } else {
          var catChips = ER_TYPE_CATS.map(function (c) {
            return erTypeChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"], [600, "10 मिनट"]]
            .map(function (d) {
              return erTypeChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          body = (v.finished
            ? "<p><b>" + _T("अभ्यास पूरा ✓", "Practice Complete ✓") + "</b> " +
              (v.wpm >= erTypeTarget()
                ? _T("लक्ष्य पूरा हुआ ✓", "Target reached ✓")
                : _T("लक्ष्य से", "") + ' <span class="num">' + (erTypeTarget() - v.wpm) +
                  " WPM</span> " + _T("पीछे", "behind target")) + "</p>" +
              '<div class="er-type-stat">' +
              '<span>' + _T("गति:", "Speed:") + ' <b class="num">' + v.wpm + " WPM</b></span>" +
              '<span>' + _T("कुल गति:", "Raw speed:") + ' <b class="num">' + v.raw + " WPM</b></span>" +
              '<span>' + _T("शुद्धता:", "Accuracy:") + ' <b class="num">' + v.acc + "%</b></span>" +
              '<span>' + _T("सही अक्षर:", "Correct characters:") + ' <b class="num">' + v.correct + "</b></span>" +
              '<span>' + _T("गलत अक्षर:", "Wrong characters:") + ' <b class="num">' + v.wrong + "</b></span>" +
              '<span><b class="num">' + v.kdph + "</b> KDPH</span></div>"
            : "<p>" + _T("लक्ष्य:", "Target:") + ' English <span class="num">35 WPM</span> · Hindi ' +
              '<span class="num">30 WPM</span></p>') +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.wpm +
                " WPM</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p class="er-type-passage">' + esc(v.text.slice(0, 420)) + "…</p>" +
            '<p><button class="btn btn-primary" type="button" data-type-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button> " +
            '<button class="btn btn-ghost" type="button" data-type-new>नया अनुच्छेद</button></p>' +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-type-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) +
                    ' · <span class="num">' + h.wpm + " WPM</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        if (v.running) {
          erTypePaint();
          var input = document.getElementById("er-type-input");
          if (input) {
            input.value = v.typed;
            input.addEventListener("paste", function (e) { e.preventDefault(); });
            input.addEventListener("input", function () {
              v.typed = input.value.slice(0, v.text.length);
              if (input.value !== v.typed) input.value = v.typed;
              erTypePaint();
              if (v.typed.length >= v.text.length) erTypeFinish();
            });
            input.focus();
          }
          erTypeStopTimer();
          v.timer = setInterval(function () {
            var left = erTypeTimeLeft();
            var el = document.getElementById("er-type-time");
            if (el) el.textContent = erTypeTimeText(left);
            erTypePaint();
            if (left <= 0) erTypeFinish();
          }, 500);
        }
      }
      function erTypeStart() {
        var v = erTypeView;
        erTypeBuildText();
        v.running = true;
        v.finished = false;
        v.typed = "";
        v.saved = false;
        v.secs = 0;
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        renderTyping();
      }
      /* तर्कशक्ति अभ्यास (12 Dec 2026): सारे सवाल यहीं बनते हैं,
         हर सवाल के साथ हल की व्याख्या भी यहीं बनती है। */
      var ER_REASON = 1;
      var ER_REASON_CATS = ["संख्या श्रृंखला", "वर्ण श्रृंखला",
        "कोडिंग-डिकोडिंग", "दिशा ज्ञान", "विषम चुनो", "क्रम और स्थान",
        "रक्त संबंध", "बैठक व्यवस्था", "असमानता", "न्याय-निगमन",
        "कैलेंडर और घड़ी", "पासा", "वेन आरेख", "मिश्रित"];
      var ER_REASON_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var erReasonView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1,
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erReasonLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erReasonSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erReasonRnd(lo, hi) {
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }
      function erReasonPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erReasonShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erReasonOpts(correct, wrongs) {
        var seen = {}, out = [String(correct)];
        seen[String(correct)] = 1;
        for (var i = 0; i < wrongs.length && out.length < 4; i++) {
          var w = String(wrongs[i]);
          if (!seen[w]) { seen[w] = 1; out.push(w); }
        }
        var k = 2;
        while (out.length < 4) {
          var extra = String(correct) + " (" + k + ")";
          if (!seen[extra]) { seen[extra] = 1; out.push(extra); }
          k++;
        }
        return erReasonShuffle(out);
      }
      function erReasonNumOpts(ans, spread) {
        var s = spread || Math.max(2, Math.round(Math.abs(ans) * 0.12));
        return erReasonOpts(ans, [ans + s, ans - s, ans + 2 * s,
          ans - 2 * s, ans + 1, ans - 1, ans + 10, ans - 10]
          .filter(function (n) { return n >= 0; }));
      }
      function erReasonMake(cat, q, opts, correct, why) {
        return { cat: cat, q: q, opts: opts,
          ans: opts.indexOf(String(correct)), why: why };
      }
      function erReasonNumSeries(level) {
        var cat = "संख्या श्रृंखला", terms = [], ans, why, i;
        var kind = erReasonRnd(0, level === "आसान" ? 1 : 4);
        if (kind === 0) {
          var a = erReasonRnd(2, level === "कठिन" ? 90 : 40);
          var d = erReasonRnd(2, level === "आसान" ? 9 : 17) *
            (Math.random() < 0.25 && a > 60 ? -1 : 1);
          for (i = 0; i < 5; i++) terms.push(a + i * d);
          ans = a + 5 * d;
          why = "हर पद में " + (d > 0 ? d + " जुड़ता" : (-d) + " घटता") +
            " है: " + terms.join(", ") + ", इसलिए अगला पद " +
            terms[4] + (d > 0 ? " + " + d : " − " + (-d)) + " = " + ans + "।";
        } else if (kind === 1) {
          var a1 = erReasonRnd(2, 9), r = level === "कठिन" ? 3 : 2;
          var v = a1;
          for (i = 0; i < 5; i++) { terms.push(v); v *= r; }
          ans = v;
          why = "हर पद पिछले पद का " + r + " गुना है, इसलिए अगला पद " +
            terms[4] + " × " + r + " = " + ans + "।";
        } else if (kind === 2) {
          var a2 = erReasonRnd(1, 20), d0 = erReasonRnd(2, 8);
          var step = erReasonRnd(1, 4), cur = a2, diff = d0, diffs = [];
          terms.push(cur);
          for (i = 0; i < 4; i++) {
            diffs.push(diff); cur += diff; terms.push(cur); diff += step;
          }
          ans = cur + diff;
          why = "अंतर हर बार " + step + " बढ़ता है: अंतर " +
            diffs.join(", ") + ", फिर " + diff + "। इसलिए अगला पद " +
            cur + " + " + diff + " = " + ans + "।";
        } else if (kind === 3) {
          var n = erReasonRnd(2, level === "कठिन" ? 14 : 9);
          var c = erReasonRnd(0, 3);
          for (i = 0; i < 5; i++) terms.push((n + i) * (n + i) + c);
          ans = (n + 5) * (n + 5) + c;
          why = "पद वर्ग संख्याएँ हैं" + (c ? " (हर में " + c + " जुड़ा है)" : "") +
            ": " + n + "², " + (n + 1) + "², " + (n + 2) + "² … इसलिए अगला पद " +
            (n + 5) + "²" + (c ? " + " + c : "") + " = " + ans + "।";
        } else {
          var a4 = erReasonRnd(1, 8), k = erReasonRnd(2, 3);
          var c4 = erReasonRnd(1, 9), v4 = a4;
          for (i = 0; i < 5; i++) { terms.push(v4); v4 = v4 * k + c4; }
          ans = v4;
          why = "हर पद = पिछला पद × " + k + " + " + c4 +
            ", इसलिए अगला पद " + terms[4] + " × " + k + " + " + c4 +
            " = " + ans + "।";
        }
        return erReasonMake(cat,
          "श्रृंखला का अगला पद क्या है?  " + terms.join(", ") + ", ?",
          erReasonNumOpts(ans), ans, why);
      }
      function erReasonLetterSeries(level) {
        var cat = "वर्ण श्रृंखला", terms = [], i;
        var step = erReasonRnd(2, level === "आसान" ? 3 : 5);
        var grow = level !== "आसान" && Math.random() < 0.5;
        var pos = erReasonRnd(0, 8), diffs = [];
        for (i = 0; i < 5; i++) {
          terms.push(String.fromCharCode(65 + (pos % 26)));
          diffs.push(step + (grow ? i : 0));
          pos += step + (grow ? i : 0);
        }
        var ansPos = pos % 26;
        var ans = String.fromCharCode(65 + ansPos);
        var wrongs = [1, -1, 2, -2, 3].map(function (o) {
          return String.fromCharCode(65 + ((ansPos + o + 26) % 26));
        });
        var why = grow
          ? "वर्णों के बीच का अंतर हर बार 1 बढ़ता है: " +
            diffs.slice(0, 4).join(", ") + ", फिर " + diffs[4] +
            "। इसलिए अगला वर्ण " + ans + " है।"
          : "हर वर्ण पिछले वर्ण से " + step +
            " स्थान आगे है, इसलिए अगला वर्ण " + ans + " है।";
        return erReasonMake(cat,
          "वर्ण श्रृंखला का अगला वर्ण क्या है?  " + terms.join(", ") + ", ?",
          erReasonOpts(ans, wrongs), ans, why);
      }
      function erReasonCoding(level) {
        var cat = "कोडिंग-डिकोडिंग";
        var words = ["TRAIN", "PAPER", "WATER", "LIGHT", "HOUSE", "TABLE",
          "RIVER", "PLANT", "CHAIR", "BOOKS", "INDIA", "DELHI", "MANGO",
          "TIGER", "HORSE", "APPLE", "SCHOOL", "MARKET", "GARDEN", "BRIDGE"];
        var pair = erReasonShuffle(words);
        var w1 = pair[0], w2 = pair[1];
        var kind = erReasonRnd(0, level === "आसान" ? 1 : 3);
        function shift(word, k) {
          return word.split("").map(function (ch) {
            return String.fromCharCode(65 + ((ch.charCodeAt(0) - 65 + k + 26) % 26));
          }).join("");
        }
        function opposite(word) {
          return word.split("").map(function (ch) {
            return String.fromCharCode(65 + (25 - (ch.charCodeAt(0) - 65)));
          }).join("");
        }
        function posSum(word) {
          return word.split("").reduce(function (s, ch) {
            return s + (ch.charCodeAt(0) - 64);
          }, 0);
        }
        if (kind === 3) {
          var s1 = posSum(w1), s2 = posSum(w2);
          return erReasonMake(cat,
            "किसी कूट भाषा में " + w1 + " = " + s1 + " लिखा जाता है। उसी भाषा में " +
            w2 + " = ?",
            erReasonNumOpts(s2, 4), s2,
            "कोड वर्णों के स्थानों का योग है (A = 1, B = 2, …)। " + w2 +
            " के वर्णों के स्थान जोड़ने पर " + s2 + " मिलता है।");
        }
        var code1, code2, why;
        if (kind === 2) {
          code1 = opposite(w1); code2 = opposite(w2);
          why = "हर वर्ण का विपरीत वर्ण लिखा गया है (A ↔ Z, B ↔ Y, …), इसलिए " +
            w2 + " का कोड " + code2 + " है।";
        } else {
          var k = erReasonRnd(1, level === "कठिन" ? 5 : 3) *
            (kind === 1 ? -1 : 1);
          code1 = shift(w1, k); code2 = shift(w2, k);
          why = "हर वर्ण " + Math.abs(k) + " स्थान " +
            (k > 0 ? "आगे" : "पीछे") + " खिसका है, इसलिए " + w2 +
            " का कोड " + code2 + " है।";
        }
        var wrongs = [shift(code2, 1), shift(code2, -1), opposite(w2),
          shift(w2, 2), shift(w2, -2)];
        return erReasonMake(cat,
          "किसी कूट भाषा में " + w1 + " को " + code1 +
          " लिखा जाता है। उसी भाषा में " + w2 + " को क्या लिखा जाएगा?",
          erReasonOpts(code2, wrongs), code2, why);
      }
      function erReasonDirection(level) {
        var cat = "दिशा ज्ञान";
        var dirs = ["उत्तर", "पूर्व", "दक्षिण", "पश्चिम"];
        var kind = erReasonRnd(0, 2);
        if (kind === 0) {
          var start = erReasonRnd(0, 3), face = start, moves = [];
          var turns = erReasonRnd(2, level === "आसान" ? 3 : 4);
          for (var i = 0; i < turns; i++) {
            var right = Math.random() < 0.5;
            moves.push(right ? "दाएँ" : "बाएँ");
            face = (face + (right ? 1 : 3)) % 4;
          }
          return erReasonMake(cat,
            "एक व्यक्ति " + dirs[start] + " की ओर मुख करके खड़ा है। वह क्रम से " +
            moves.join(", फिर ") + " मुड़ता है। अब उसका मुख किस दिशा में है?",
            erReasonOpts(dirs[face], dirs), dirs[face],
            "दाएँ मुड़ने से दिशा घड़ी की सुई की ओर और बाएँ मुड़ने से उलटी ओर बदलती है। क्रम से चलने पर अंत में मुख " +
            dirs[face] + " की ओर रहता है।");
        }
        if (kind === 1) {
          var triple = erReasonPick([[3, 4, 5], [6, 8, 10], [5, 12, 13],
            [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
          var x = triple[0], y = triple[1], dist = triple[2];
          var d1 = erReasonPick([0, 2]), d2 = (d1 + 1) % 4;
          return erReasonMake(cat,
            "एक व्यक्ति प्रारंभिक स्थान से " + x + " मीटर " + dirs[d1] +
            " और फिर " + y + " मीटर " + dirs[d2] +
            " चलता है। प्रारंभिक स्थान से उसकी सीधी दूरी कितने मीटर है?",
            erReasonNumOpts(dist, 2), dist,
            "दोनों चालें समकोण बनाती हैं, इसलिए सीधी दूरी = √(" + x + "² + " +
            y + "²) = √" + (x * x + y * y) + " = " + dist + " मीटर।");
        }
        var vert = erReasonPick([0, 2]), horiz = erReasonPick([1, 3]);
        var first = erReasonRnd(6, 15), side = erReasonRnd(3, 12);
        var back = erReasonRnd(1, first - 1);
        var left = first - back;
        var ansDir = dirs[vert] + "-" + dirs[horiz];
        var diag = ["उत्तर-पूर्व", "दक्षिण-पूर्व", "उत्तर-पश्चिम", "दक्षिण-पश्चिम"];
        return erReasonMake(cat,
          "एक व्यक्ति " + first + " मीटर " + dirs[vert] + ", फिर " + side +
          " मीटर " + dirs[horiz] + " और फिर " + back +
          " मीटर " + dirs[(vert + 2) % 4] +
          " चलता है। प्रारंभिक स्थान से वह किस दिशा में है?",
          erReasonOpts(ansDir, diag),
          ansDir,
          dirs[vert] + " की चाल विपरीत चाल से " + left + " मीटर अधिक है और " +
          dirs[horiz] + " की चाल " + side +
          " मीटर है, इसलिए व्यक्ति प्रारंभिक स्थान से " + ansDir + " में है।");
      }
      function erReasonOdd(level) {
        var cat = "विषम चुनो";
        var kind = erReasonRnd(0, level === "आसान" ? 2 : 4);
        var items, odd, why;
        if (kind === 0) {
          var even = Math.random() < 0.5, base = erReasonRnd(2, 30) * 2;
          items = [base, base + 2, base + 6];
          odd = base + erReasonPick([1, 3, 5, 7]);
          if (!even) { items = items.map(function (n) { return n + 1; }); odd = base; }
          why = even
            ? "तीन संख्याएँ सम हैं, केवल " + odd + " विषम है।"
            : "तीन संख्याएँ विषम हैं, केवल " + odd + " सम है।";
        } else if (kind === 1) {
          var k = erReasonPick([3, 4, 5, 6, 7, 9]);
          var m = erReasonRnd(2, 9);
          items = [k * m, k * (m + 2), k * (m + 5)];
          odd = k * (m + 3) + erReasonPick([1, 2]);
          why = "तीन संख्याएँ " + k + " के गुणज हैं, " + odd + " नहीं है।";
        } else if (kind === 2) {
          var groups = [
            ["आम", "केला", "सेब", "अंगूर", "आलू", "सब्ज़ी"],
            ["गुलाब", "गेंदा", "कमल", "चमेली", "आम", "फल"],
            ["लोहा", "ताँबा", "चाँदी", "सोना", "लकड़ी", "धातु"],
            ["गंगा", "यमुना", "गोदावरी", "नर्मदा", "हिमालय", "नदी"],
            ["बृहस्पति", "मंगल", "शुक्र", "शनि", "सूर्य", "ग्रह"],
            ["दिल्ली", "पटना", "लखनऊ", "जयपुर", "गंगा", "शहर"]];
          var g = erReasonPick(groups);
          items = erReasonShuffle(g.slice(0, 4)).slice(0, 3);
          odd = g[4];
          why = "तीन नाम " + g[5] + " के हैं, " + odd + " उनसे अलग है।";
        } else if (kind === 3) {
          var n = erReasonRnd(3, 12);
          items = [n * n, (n + 2) * (n + 2), (n + 4) * (n + 4)];
          odd = (n + 3) * (n + 3) + erReasonPick([1, 2, 3]);
          why = "तीन संख्याएँ पूर्ण वर्ग हैं, " + odd + " पूर्ण वर्ग नहीं है।";
        } else {
          var primes = erReasonShuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
          items = primes.slice(0, 3);
          odd = erReasonPick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]);
          why = "तीन संख्याएँ अभाज्य हैं, " + odd + " भाज्य संख्या है।";
        }
        var all = erReasonShuffle(items.concat([odd]));
        return erReasonMake(cat,
          "इनमें से विषम (अलग) कौन-सा है?  " + all.join(", "),
          erReasonOpts(odd, items), odd, why);
      }
      function erReasonRanking(level) {
        var cat = "क्रम और स्थान";
        var names = erReasonShuffle(["राम", "श्याम", "मोहन", "सीता", "गीता", "अर्जुन"]);
        var kind = erReasonRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var left = erReasonRnd(3, 25), right = erReasonRnd(3, 25);
          var total = left + right - 1;
          return erReasonMake(cat,
            "किसी पंक्ति में " + names[0] + " बाएँ से " + left +
            "वें और दाएँ से " + right + "वें स्थान पर है। पंक्ति में कुल कितने व्यक्ति हैं?",
            erReasonNumOpts(total, 2), total,
            "कुल व्यक्ति = बाएँ से स्थान + दाएँ से स्थान − 1 = " + left +
            " + " + right + " − 1 = " + total + "।");
        }
        if (kind === 1) {
          var total2 = erReasonRnd(15, 45);
          var left2 = erReasonRnd(2, total2 - 2);
          var right2 = total2 - left2 + 1;
          return erReasonMake(cat,
            total2 + " व्यक्तियों की पंक्ति में " + names[0] + " बाएँ से " +
            left2 + "वें स्थान पर है। दाएँ से उसका स्थान कौन-सा है?",
            erReasonNumOpts(right2, 2), right2,
            "दाएँ से स्थान = कुल − बाएँ से स्थान + 1 = " + total2 + " − " +
            left2 + " + 1 = " + right2 + "।");
        }
        var total3 = erReasonRnd(20, 50);
        var aPos = erReasonRnd(2, 8);
        var bRight = erReasonRnd(2, 8);
        var between = total3 - aPos - bRight;
        return erReasonMake(cat,
          total3 + " व्यक्तियों की पंक्ति में " + names[0] + " बाएँ से " +
          aPos + "वें और " + names[1] + " दाएँ से " + bRight +
          "वें स्थान पर है। दोनों के बीच कितने व्यक्ति हैं?",
          erReasonNumOpts(between, 2), between,
          "बीच के व्यक्ति = कुल − " + aPos + " − " + bRight + " = " +
          total3 + " − " + aPos + " − " + bRight + " = " + between + "।");
      }
      /* तर्कशक्ति विस्तार (12 Dec 2026): रक्त संबंध, बैठक व्यवस्था,
         असमानता, न्याय-निगमन — हर paper के चार बड़े प्रकार।
         सवाल यहीं बनते हैं; बैठक के संकेतों की एकमात्र व्यवस्था
         सारे क्रम जाँचकर तय होती है, असमानता के निष्कर्ष
         चिह्नों के संयोजन से। */
      var ER_REASON_MALE = ["अर्जुन", "रोहित", "विकास", "संजय", "मनोज",
        "राहुल", "अमित", "सुरेश", "दीपक", "नितिन"];
      var ER_REASON_FEMALE = ["प्रिया", "कविता", "स्नेहा", "अंजली",
        "पूजा", "रीना", "मीरा", "किरण", "शालिनी", "नेहा"];
      function erReasonNames(n, femaleAt) {
        var m = erReasonShuffle(ER_REASON_MALE);
        var f = erReasonShuffle(ER_REASON_FEMALE);
        var out = [], mi = 0, fi = 0;
        for (var i = 0; i < n; i++) {
          if (femaleAt && femaleAt.indexOf(i) !== -1) out.push(f[fi++]);
          else out.push(m[mi++]);
        }
        return out;
      }
      function erReasonBlood(level) {
        var cat = "रक्त संबंध";
        var kind = erReasonRnd(0, level === "आसान" ? 5 : 11);
        var n, q, ans, wrongs, why;
        if (kind === 0) {
          n = erReasonNames(2, [0]);
          q = n[1] + " की ओर इशारा करते हुए " + n[0] + " ने कहा — " +
            "“वह मेरे पिता के इकलौते पुत्र की पुत्री है।” " + n[1] +
            " का " + n[0] + " से क्या संबंध है?";
          ans = "भतीजी"; wrongs = ["पुत्री", "बहन", "भांजी"];
          why = n[0] + " के पिता का इकलौता पुत्र " + n[0] +
            " का भाई है, और भाई की पुत्री भतीजी होती है।";
        } else if (kind === 1) {
          n = erReasonNames(2, [1]);
          q = n[1] + " की ओर इशारा करते हुए " + n[0] + " ने कहा — " +
            "“वह मेरे पिता के इकलौते पुत्र की पुत्री है।” " + n[1] +
            " का " + n[0] + " से क्या संबंध है?";
          ans = "पुत्री"; wrongs = ["भतीजी", "बहन", "भांजी"];
          why = n[0] + " के पिता का इकलौता पुत्र स्वयं " + n[0] +
            " है, इसलिए उसकी पुत्री " + n[0] + " की पुत्री हुई।";
        } else if (kind === 2) {
          n = erReasonNames(2, []);
          q = n[1] + " की ओर इशारा करते हुए " + n[0] + " ने कहा — " +
            "“वह मेरी माँ की इकलौती पुत्री का पुत्र है।” " + n[1] +
            " का " + n[0] + " से क्या संबंध है?";
          ans = "भांजा"; wrongs = ["पुत्र", "भतीजा", "भाई"];
          why = n[0] + " की माँ की इकलौती पुत्री " + n[0] +
            " की बहन है, और बहन का पुत्र भांजा होता है।";
        } else if (kind === 3) {
          n = erReasonNames(2, [0]);
          q = n[1] + " की ओर इशारा करते हुए " + n[0] + " ने कहा — " +
            "“वह मेरी माँ की इकलौती पुत्री का पुत्र है।” " + n[1] +
            " का " + n[0] + " से क्या संबंध है?";
          ans = "पुत्र"; wrongs = ["भांजा", "भतीजा", "भाई"];
          why = n[0] + " की माँ की इकलौती पुत्री स्वयं " + n[0] +
            " है, इसलिए उसका पुत्र " + n[0] + " का पुत्र हुआ।";
        } else if (kind === 4) {
          n = erReasonNames(3, [1]);
          q = n[0] + ", " + n[1] + " का भाई है। " + n[1] + ", " + n[2] +
            " की माँ है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "मामा"; wrongs = ["चाचा", "मौसा", "फूफा"];
          why = "माँ के भाई को मामा कहते हैं — " + n[0] + ", " + n[2] +
            " की माँ " + n[1] + " का भाई है।";
        } else if (kind === 5) {
          n = erReasonNames(3, [0]);
          q = n[0] + ", " + n[1] + " की बहन है। " + n[1] + ", " + n[2] +
            " का पिता है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "बुआ"; wrongs = ["मौसी", "चाची", "मामी"];
          why = "पिता की बहन को बुआ कहते हैं — " + n[0] + ", " + n[2] +
            " के पिता " + n[1] + " की बहन है।";
        } else if (kind === 6) {
          n = erReasonNames(3, [0, 1]);
          q = n[0] + ", " + n[1] + " की माँ है। " + n[1] + ", " + n[2] +
            " की माँ है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "नानी"; wrongs = ["दादी", "मौसी", "बुआ"];
          why = "माँ की माँ नानी होती है — " + n[0] + ", " + n[2] +
            " की माँ " + n[1] + " की माँ है।";
        } else if (kind === 7) {
          n = erReasonNames(3, [0]);
          q = n[0] + ", " + n[1] + " की माँ है। " + n[1] + ", " + n[2] +
            " का पिता है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "दादी"; wrongs = ["नानी", "बुआ", "मौसी"];
          why = "पिता की माँ दादी होती है — " + n[0] + ", " + n[2] +
            " के पिता " + n[1] + " की माँ है।";
        } else if (kind === 8) {
          n = erReasonNames(3, [1]);
          q = n[0] + ", " + n[1] + " का पिता है। " + n[1] + ", " + n[2] +
            " की माँ है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "नाना"; wrongs = ["दादा", "मामा", "चाचा"];
          why = "माँ के पिता नाना होते हैं — " + n[0] + ", " + n[2] +
            " की माँ " + n[1] + " के पिता हैं।";
        } else if (kind === 9) {
          n = erReasonNames(3, [1]);
          q = n[0] + ", " + n[1] + " का पति है। " + n[1] + ", " + n[2] +
            " की बहन है। " + n[0] + " का " + n[2] + " से क्या संबंध है?";
          ans = "जीजा"; wrongs = ["साला", "मौसा", "फूफा"];
          why = "बहन के पति को जीजा कहते हैं — " + n[0] + ", " + n[2] +
            " की बहन " + n[1] + " का पति है।";
        } else if (kind === 10) {
          n = erReasonNames(4, [1, 3]);
          q = n[0] + ", " + n[1] + " का भाई है। " + n[1] + ", " + n[2] +
            " की माँ है। " + n[2] + ", " + n[3] + " का भाई है। " + n[0] +
            " का " + n[3] + " से क्या संबंध है?";
          ans = "मामा"; wrongs = ["चाचा", "नाना", "मौसा"];
          why = n[2] + " और " + n[3] + " भाई-बहन हैं, दोनों की माँ " +
            n[1] + " है और माँ का भाई मामा होता है।";
        } else {
          n = erReasonNames(4, [0, 3]);
          q = n[0] + ", " + n[1] + " की बहन है। " + n[1] + ", " + n[2] +
            " का पिता है। " + n[2] + ", " + n[3] + " का भाई है। " + n[0] +
            " का " + n[3] + " से क्या संबंध है?";
          ans = "बुआ"; wrongs = ["मौसी", "दादी", "चाची"];
          why = n[2] + " और " + n[3] + " भाई-बहन हैं, दोनों के पिता " +
            n[1] + " हैं और पिता की बहन बुआ होती है।";
        }
        return erReasonMake(cat, q, erReasonOpts(ans, wrongs), ans, why);
      }
      function erReasonPerms(list) {
        if (list.length <= 1) return [list.slice()];
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var rest = list.slice(0, i).concat(list.slice(i + 1));
          erReasonPerms(rest).forEach(function (p) {
            out.push([list[i]].concat(p));
          });
        }
        return out;
      }
      function erReasonSeating(level) {
        var cat = "बैठक व्यवस्था";
        if (level === "आसान" && Math.random() < 0.4) {
          var cn = erReasonNames(6, [1, 3, 5]);
          var start = erReasonRnd(0, 5);
          var order = [];
          for (var ci = 0; ci < 6; ci++) order.push(cn[(start + ci) % 6]);
          var opp = order[3];
          return erReasonMake(cat,
            "6 व्यक्ति एक वृत्त में केंद्र की ओर मुख करके बैठे हैं। " +
            "घड़ी की दिशा में उनका क्रम है — " + order.join(", ") +
            "। " + order[0] + " के ठीक सामने कौन बैठा है?",
            erReasonOpts(opp, [order[1], order[2], order[4]]), opp,
            "6 व्यक्तियों में सामने वाला तीसरे स्थान पर होता है — " +
            order[0] + " से गिनने पर " + order[1] + ", " + order[2] +
            ", फिर " + opp + "। इसलिए सामने " + opp + " है।");
        }
        var n = level === "आसान" ? 5 : 6;
        var names = erReasonNames(n, [1, 3]);
        var truth = erReasonShuffle(names);
        var pos = {};
        truth.forEach(function (nm, i) { pos[nm] = i; });
        var pool = [];
        for (var i = 0; i < n - 1; i++) {
          pool.push({ kind: "adj", a: truth[i], b: truth[i + 1],
            text: truth[i] + ", " + truth[i + 1] + " के ठीक बाएँ बैठा है।" });
        }
        pool.push({ kind: "pos", a: truth[0], p: 0,
          text: truth[0] + " सबसे बाएँ बैठा है।" });
        pool.push({ kind: "pos", a: truth[n - 1], p: n - 1,
          text: truth[n - 1] + " सबसे दाएँ बैठा है।" });
        var mid = Math.floor(n / 2);
        pool.push({ kind: "pos", a: truth[mid], p: mid,
          text: truth[mid] + " ठीक बीच में बैठा है।" });
        for (var j = 0; j < n; j++) {
          for (var k = j + 2; k < n; k++) {
            pool.push({ kind: "left", a: truth[j], b: truth[k],
              text: truth[j] + ", " + truth[k] + " के बाएँ कहीं बैठा है।" });
          }
        }
        function satisfies(order, clues) {
          var p = {};
          order.forEach(function (nm, i) { p[nm] = i; });
          return clues.every(function (c) {
            if (c.kind === "adj") return p[c.b] === p[c.a] + 1;
            if (c.kind === "pos") return p[c.a] === c.p;
            return p[c.a] < p[c.b];
          });
        }
        var allPerms = erReasonPerms(names);
        var clues = null;
        for (var attempt = 0; attempt < 300 && !clues; attempt++) {
          var shuffled = erReasonShuffle(pool);
          var want = level === "कठिन" ? n - 1 : n;
          var cand = shuffled.slice(0, want);
          var sols = allPerms.filter(function (o) {
            return satisfies(o, cand);
          });
          if (sols.length === 1) clues = cand;
        }
        if (!clues) {
          clues = pool.slice(0, n - 1);
          clues.push(pool[n - 1]);
        }
        var ask = erReasonRnd(0, 3), q, ans, wrongs;
        var others = names.filter(function (nm) { return nm !== truth[mid]; });
        if (ask === 0) {
          ans = truth[mid];
          q = "ठीक बीच में कौन बैठा है?";
          wrongs = others.slice(0, 3);
        } else if (ask === 1) {
          ans = truth[0];
          q = "सबसे बाएँ कौन बैठा है?";
          wrongs = names.filter(function (nm) { return nm !== ans; }).slice(0, 3);
        } else if (ask === 2) {
          var at = erReasonRnd(0, n - 2);
          ans = truth[at + 1];
          q = truth[at] + " के ठीक दाएँ कौन बैठा है?";
          wrongs = names.filter(function (nm) {
            return nm !== ans && nm !== truth[at];
          }).slice(0, 3);
        } else {
          var x = erReasonRnd(0, n - 3);
          var y = erReasonRnd(x + 2, n - 1);
          ans = String(y - x - 1);
          q = truth[x] + " और " + truth[y] + " के बीच कितने व्यक्ति बैठे हैं?";
          wrongs = [String(y - x), String(y - x + 1),
            String(Math.max(0, y - x - 2))];
        }
        var clueText = erReasonShuffle(clues).map(function (c) {
          return c.text;
        }).join(" ");
        return erReasonMake(cat,
          n + " व्यक्ति — " + names.join(", ") +
          " — एक पंक्ति में उत्तर की ओर मुख करके बैठे हैं। " +
          clueText + " " + q,
          erReasonOpts(ans, wrongs), ans,
          "संकेतों से बाएँ से दाएँ क्रम बनता है — " +
          truth.join(", ") + "। इसलिए उत्तर " + ans + " है।");
      }
      function erReasonIneqCompose(a, b) {
        /* संबंध-समुच्चय का संयोजन: a के बाद b */
        var out = {};
        a.split("").forEach(function (x) {
          b.split("").forEach(function (y) {
            if (x === "=") out[y] = 1;
            else if (y === "=") out[x] = 1;
            else if (x === y) out[x] = 1;
            else { out[">"] = 1; out["="] = 1; out["<"] = 1; }
          });
        });
        return Object.keys(out).sort().join("");
      }
      function erReasonInequality(level) {
        var cat = "असमानता";
        var letters = erReasonShuffle(["P", "Q", "R", "S", "T", "U"]);
        var n = level === "आसान" ? 4 : 5;
        var vars = letters.slice(0, n);
        var symSet = { ">": ">", "≥": "=>", "=": "=", "<": "<",
          "≤": "=<" };
        for (var attempt = 0; attempt < 200; attempt++) {
          var vals = [erReasonRnd(20, 30)];
          for (var i = 1; i < n; i++) {
            var step = erReasonPick([0, 0, 1, 2, 3, 5]);
            vals.push(vals[i - 1] - step);
          }
          var syms = [];
          for (var s = 0; s < n - 1; s++) {
            if (vals[s] === vals[s + 1]) syms.push(erReasonPick(["=", "≥", "≤"]));
            else syms.push(erReasonPick([">", "≥"]));
          }
          var stmt = vars[0];
          for (var t = 0; t < n - 1; t++)
            stmt += " " + syms[t] + " " + vars[t + 1];
          function relBetween(a, b) {
            var rel = "=";
            for (var i2 = a; i2 < b; i2++)
              rel = erReasonIneqCompose(rel, symSet[syms[i2]]);
            return rel;
          }
          var trueOnes = [], otherOnes = [];
          for (var a2 = 0; a2 < n; a2++) {
            for (var b2 = a2 + 1; b2 < n; b2++) {
              var rel = relBetween(a2, b2);
              [">", "≥", "=", "<", "≤"].forEach(function (sym) {
                var need = symSet[sym];
                var definite = rel.split("").every(function (c) {
                  return need.indexOf(c) !== -1;
                });
                var entry = { text: vars[a2] + " " + sym + " " + vars[b2],
                  a: a2, b: b2, sym: sym, rel: rel };
                if (definite) trueOnes.push(entry);
                else otherOnes.push(entry);
              });
            }
          }
          var strong = trueOnes.filter(function (e) {
            return e.sym === ">" || e.sym === "=";
          });
          if (!strong.length || otherOnes.length < 3) continue;
          var pick = erReasonPick(strong);
          var wrongs = erReasonShuffle(otherOnes).slice(0, 3)
            .map(function (e) { return e.text; });
          if (new Set(wrongs).size < 3) continue;
          var chain = vars.slice(pick.a, pick.b + 1).map(function (v, i3) {
            return i3 === 0 ? v : syms[pick.a + i3 - 1] + " " + v;
          }).join(" ");
          return erReasonMake(cat,
            "कथन: " + stmt + "। कौन-सा निष्कर्ष निश्चित रूप से सही है?",
            erReasonOpts(pick.text, wrongs), pick.text,
            "शृंखला में " + chain + " है, इसलिए " + pick.text +
            " निश्चित है। बाकी निष्कर्ष इस शृंखला से निश्चित नहीं होते।");
        }
        return erReasonMake(cat,
          "कथन: P > Q ≥ R। कौन-सा निष्कर्ष निश्चित रूप से सही है?",
          erReasonOpts("P > R", ["P = R", "P < R", "Q = R"]), "P > R",
          "P > Q और Q ≥ R है, इसलिए P > R निश्चित है।");
      }
      function erReasonSyllogism(level) {
        var cat = "न्याय-निगमन";
        var groups = erReasonShuffle(["छात्र", "खिलाड़ी", "गायक",
          "नर्तक", "लेखक", "शिक्षक", "किसान", "व्यापारी", "चित्रकार",
          "कवि"]);
        var A = groups[0], B = groups[1], C = groups[2];
        var kind = erReasonRnd(0, level === "आसान" ? 3 : 7);
        var stmts, ans, wrongs, why;
        if (kind === 0) {
          stmts = "सभी " + A + ", " + B + " हैं। सभी " + B + ", " + C + " हैं।";
          ans = "सभी " + A + ", " + C + " हैं";
          wrongs = ["सभी " + C + ", " + A + " हैं",
            "कोई " + A + ", " + C + " नहीं है",
            "कुछ " + A + ", " + C + " नहीं हैं"];
          why = A + " का पूरा समूह " + B + " के अंदर है और " + B +
            " का पूरा समूह " + C + " के अंदर, इसलिए सभी " + A +
            ", " + C + " हैं।";
        } else if (kind === 1) {
          stmts = "सभी " + A + ", " + B + " हैं। कोई " + B + ", " + C + " नहीं है।";
          ans = "कोई " + A + ", " + C + " नहीं है";
          wrongs = ["कुछ " + A + ", " + C + " हैं",
            "सभी " + A + ", " + C + " हैं",
            "कुछ " + C + ", " + B + " हैं"];
          why = "सभी " + A + ", " + B + " हैं और " + B + " का " + C +
            " से कोई मेल नहीं, इसलिए " + A + " का भी " + C +
            " से कोई मेल नहीं।";
        } else if (kind === 2) {
          stmts = "कुछ " + A + ", " + B + " हैं। सभी " + B + ", " + C + " हैं।";
          ans = "कुछ " + A + ", " + C + " हैं";
          wrongs = ["सभी " + A + ", " + C + " हैं",
            "कोई " + A + ", " + C + " नहीं है",
            "सभी " + C + ", " + A + " हैं"];
          why = A + " का जो हिस्सा " + B + " है, वह " + C +
            " के अंदर भी है, इसलिए कुछ " + A + ", " + C + " हैं।";
        } else if (kind === 3) {
          stmts = "कुछ " + A + ", " + B + " हैं। कोई " + B + ", " + C + " नहीं है।";
          ans = "कुछ " + A + ", " + C + " नहीं हैं";
          wrongs = ["सभी " + A + ", " + C + " हैं",
            "कुछ " + A + ", " + C + " हैं — यह निश्चित है",
            "कोई " + A + ", " + C + " नहीं है"];
          why = A + " का जो हिस्सा " + B + " है, वह " + C +
            " में हो ही नहीं सकता, इसलिए कुछ " + A + ", " + C +
            " नहीं हैं।";
        } else if (kind === 4) {
          stmts = "कोई " + A + ", " + B + " नहीं है। सभी " + B + ", " + C + " हैं।";
          ans = "कुछ " + C + ", " + A + " नहीं हैं";
          wrongs = ["कोई " + C + ", " + A + " नहीं है",
            "सभी " + C + ", " + A + " हैं",
            "कुछ " + A + ", " + C + " हैं — यह निश्चित है"];
          why = B + " का पूरा समूह " + C + " के अंदर है और " + B +
            " का " + A + " से कोई मेल नहीं, इसलिए " + C + " का वह " +
            "हिस्सा " + A + " नहीं है।";
        } else if (kind === 5) {
          stmts = "कोई " + A + ", " + B + " नहीं है। सभी " + A + ", " + C + " हैं।";
          ans = "कुछ " + C + ", " + B + " नहीं हैं";
          wrongs = ["कोई " + C + ", " + B + " नहीं है",
            "सभी " + C + ", " + B + " हैं",
            "कुछ " + B + ", " + C + " हैं — यह निश्चित है"];
          why = A + " का पूरा समूह " + C + " के अंदर है और " + A +
            " का " + B + " से कोई मेल नहीं, इसलिए " + C + " का वह " +
            "हिस्सा " + B + " नहीं है।";
        } else if (kind === 6) {
          stmts = "सभी " + A + ", " + B + " हैं। कुछ " + B + ", " + C + " हैं।";
          ans = "कुछ " + B + ", " + A + " हैं";
          wrongs = ["कुछ " + A + ", " + C + " हैं — यह निश्चित है",
            "सभी " + B + ", " + A + " हैं",
            "कोई " + A + ", " + C + " नहीं है"];
          why = "सभी " + A + ", " + B + " हैं, इसलिए " + B +
            " का वह हिस्सा " + A + " है। " + A + " और " + C +
            " का संबंध कथनों से निश्चित नहीं होता।";
        } else {
          stmts = "कुछ " + A + ", " + B + " नहीं हैं। सभी " + A + ", " + C + " हैं।";
          ans = "कुछ " + C + ", " + B + " नहीं हैं";
          wrongs = ["कोई " + C + ", " + B + " नहीं है",
            "सभी " + C + ", " + B + " हैं",
            "कुछ " + B + ", " + C + " हैं — यह निश्चित है"];
          why = A + " का जो हिस्सा " + B + " नहीं है, वह भी " + C +
            " के अंदर है, इसलिए कुछ " + C + ", " + B + " नहीं हैं।";
        }
        return erReasonMake(cat,
          "कथन: " + stmts + " कौन-सा निष्कर्ष निश्चित रूप से सही है?",
          erReasonOpts(ans, wrongs), ans, why);
      }
      /* तर्कशक्ति विस्तार 3 (12 Dec 2026): कैलेंडर और घड़ी, पासा,
         वेन आरेख — हर paper के तीन बड़े प्रकार। सवाल यहीं बनते हैं;
         हर उत्तर उसी गणना से निकलता है जो हल में दिखाई गई है। */
      function erReasonCalendarClock(level) {
        var cat = "कैलेंडर और घड़ी";
        var days = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार",
          "शुक्रवार", "शनिवार"];
        var kinds = level === "आसान" ? [0, 1, 2]
          : level === "मध्यम" ? [0, 1, 2, 3, 4] : [0, 1, 3, 4, 5, 6, 7];
        var kind = erReasonPick(kinds);
        if (kind === 0) {
          var start = erReasonRnd(0, 6);
          var n = level === "आसान" ? erReasonRnd(1, 20)
            : erReasonRnd(30, level === "कठिन" ? 1000 : 400);
          var ansDay = days[(start + n) % 7];
          return erReasonMake(cat,
            "आज " + days[start] + " है। आज से " + n +
            " दिन बाद कौन-सा दिन होगा?",
            erReasonOpts(ansDay, days), ansDay,
            n + " दिन = " + Math.floor(n / 7) + " सप्ताह और " + (n % 7) +
            " दिन। " + days[start] + " से " + (n % 7) +
            " दिन आगे बढ़ने पर " + ansDay + " आता है।");
        }
        if (kind === 1) {
          var h = erReasonRnd(1, 12);
          var m = level === "आसान" ? erReasonPick([0, 30])
            : erReasonRnd(0, 11) * 5;
          var angle = Math.abs(30 * h - 5.5 * m);
          if (angle > 180) angle = 360 - angle;
          var ansA = angle + "°";
          var mm = m < 10 ? "0" + m : "" + m;
          return erReasonMake(cat,
            "घड़ी में " + h + ":" + mm +
            " बजे हैं। दोनों सुइयों के बीच का छोटा कोण कितना है?",
            erReasonOpts(ansA, [(angle + 30) + "°",
              Math.abs(angle - 30) + "°", (180 - angle) + "°",
              (angle + 15) + "°", Math.abs(angle - 15) + "°",
              (angle + 45) + "°"]), ansA,
            "कोण = |30 × " + h + " − 5.5 × " + m + "| = " +
            Math.abs(30 * h - 5.5 * m) + "°, छोटा कोण " + ansA + " है।");
        }
        if (kind === 2) {
          var y = erReasonRnd(1901, 2400);
          var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
          var ansL = y + (leap ? " अधिवर्ष है" : " अधिवर्ष नहीं है");
          var oppL = y + (leap ? " अधिवर्ष नहीं है" : " अधिवर्ष है");
          return erReasonMake(cat, "वर्ष " + y + " के बारे में सही कथन चुनो।",
            erReasonOpts(ansL, [oppL, y + " में 360 दिन होते हैं",
              y + " में 364 दिन होते हैं"]), ansL,
            "अधिवर्ष वह है जो 4 से विभाजित हो, पर शताब्दी वर्ष तभी जब " +
            "400 से भी विभाजित हो। इस नियम से " + ansL + "।");
        }
        if (kind === 3) {
          var h3 = erReasonRnd(1, 11);
          var m3 = erReasonRnd(1, 11) * 5;
          var total = 720 - (h3 * 60 + m3);
          var mh = Math.floor(total / 60); if (mh === 0) mh = 12;
          var mmin = total % 60;
          function fmt(hh, mi) {
            return hh + ":" + (mi < 10 ? "0" + mi : mi);
          }
          var ansM = fmt(mh, mmin);
          return erReasonMake(cat,
            "दर्पण में घड़ी " + fmt(h3, m3) +
            " दिखा रही है। असली समय क्या है?",
            erReasonOpts(ansM, [fmt(mh === 12 ? 1 : mh + 1, mmin),
              fmt(mh === 1 ? 12 : mh - 1, mmin),
              fmt(mh, (mmin + 10) % 60),
              fmt(mh, (mmin + 50) % 60)]), ansM,
            "दर्पण समय = 12:00 − " + fmt(h3, m3) + " = " + ansM + "।");
        }
        if (kind === 4) {
          var jan1 = erReasonRnd(0, 6);
          var monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
          var monthNames = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई",
            "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
          var mo = erReasonRnd(1, 11);
          var d = erReasonRnd(1, monthDays[mo]);
          var offset = d - 1;
          for (var i = 0; i < mo; i++) offset += monthDays[i];
          var ansD = days[(jan1 + offset) % 7];
          return erReasonMake(cat,
            "किसी सामान्य वर्ष (अधिवर्ष नहीं) में 1 जनवरी को " +
            days[jan1] + " है। उसी वर्ष " + d + " " + monthNames[mo] +
            " को कौन-सा दिन होगा?",
            erReasonOpts(ansD, days), ansD,
            "1 जनवरी से " + d + " " + monthNames[mo] + " तक " + offset +
            " दिन बीतते हैं। " + offset + " ÷ 7 का शेष " + (offset % 7) +
            " है, इसलिए " + days[jan1] + " से " + (offset % 7) +
            " दिन आगे " + ansD + " होगा।");
        }
        if (kind === 5) {
          var y5 = erReasonRnd(2001, 2030);
          var mo5 = erReasonRnd(0, 11);
          var d5 = erReasonRnd(1, 28);
          var monthNames5 = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई",
            "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
          var diff = Math.round((Date.UTC(y5, mo5, d5) -
            Date.UTC(2000, 0, 1)) / 86400000);
          var ans5 = days[(6 + diff) % 7];
          return erReasonMake(cat,
            d5 + " " + monthNames5[mo5] + " " + y5 +
            " को सप्ताह का कौन-सा दिन था/होगा?",
            erReasonOpts(ans5, days), ans5,
            "1 जनवरी 2000 को शनिवार था। उस दिन से इस तारीख़ तक " +
            diff + " दिन हैं, शेष " + (diff % 7) +
            "। शनिवार से " + (diff % 7) + " दिन आगे " + ans5 + " है।");
        }
        if (kind === 6) {
          var gain = erReasonRnd(2, 9);
          var hours = erReasonRnd(4, 24);
          var ansG = gain * hours;
          return erReasonMake(cat,
            "एक घड़ी हर घंटे " + gain + " मिनट आगे बढ़ जाती है। " +
            hours + " घंटे में वह कितने मिनट आगे हो जाएगी?",
            erReasonNumOpts(ansG, gain), ansG,
            "आगे होना = " + gain + " × " + hours + " = " + ansG +
            " मिनट।");
        }
        var century = erReasonPick([[100, 5], [200, 3], [300, 1], [400, 0]]);
        return erReasonMake(cat,
          century[0] + " वर्षों में विषम दिनों (odd days) की संख्या कितनी होती है?",
          erReasonNumOpts(century[1], 2), century[1],
          "100 वर्षों में 5, 200 में 3, 300 में 1 और 400 में 0 विषम दिन " +
          "होते हैं। इसलिए " + century[0] + " वर्षों में " + century[1] +
          " विषम दिन हैं।");
      }
      function erReasonDice(level) {
        var cat = "पासा";
        var kinds = level === "आसान" ? [0, 1, 7]
          : level === "मध्यम" ? [0, 1, 2, 3, 5] : [1, 2, 3, 4, 5, 6];
        var kind = erReasonPick(kinds);
        if (kind === 0) {
          var top = erReasonRnd(1, 6);
          var opp = 7 - top;
          return erReasonMake(cat,
            "सामान्य पासे के ऊपर वाले फलक पर " + top +
            " है। नीचे वाले फलक पर कौन-सी संख्या होगी?",
            erReasonNumOpts(opp, 1), opp,
            "सामान्य पासे में आमने-सामने के फलकों का योग 7 होता है, " +
            "इसलिए नीचे " + "7 − " + top + " = " + opp + " होगा।");
        }
        if (kind === 1) {
          var s = erReasonRnd(2, 12);
          var count = 6 - Math.abs(7 - s);
          return erReasonMake(cat,
            "दो पासे एक साथ फेंके जाते हैं। योग " + s +
            " आने के कितने Result संभव हैं?",
            erReasonNumOpts(count, 1), count,
            "योग " + s + " के जोड़ " + count + " प्रकार से बनते हैं, " +
            "इसलिए Resultों की संख्या " + count + " है।");
        }
        if (kind === 2) {
          var n = erReasonRnd(3, 8);
          var faceKind = erReasonRnd(0, 3);
          var ansP = faceKind === 3 ? 8
            : faceKind === 2 ? 12 * (n - 2)
            : faceKind === 1 ? 6 * (n - 2) * (n - 2)
            : (n - 2) * (n - 2) * (n - 2);
          var formula = faceKind === 3 ? "8 (आठों कोने)"
            : faceKind === 2 ? "12 × (" + n + " − 2)"
            : faceKind === 1 ? "6 × (" + n + " − 2)²"
            : "(" + n + " − 2)³";
          return erReasonMake(cat,
            n + " × " + n + " × " + n +
            " के रंगे हुए घन को छोटे घनों में काटा गया। ठीक " +
            faceKind + " फलक रंगे हुए छोटे घन कितने हैं?",
            erReasonNumOpts(ansP, Math.max(2, n)), ansP,
            "ठीक " + faceKind + " फलक रंगे घनों की संख्या = " + formula +
            " = " + ansP + "।");
        }
        if (kind === 3) {
          var x = erReasonRnd(1, 6);
          var oppX = 7 - x;
          var others = erReasonShuffle([1, 2, 3, 4, 5, 6].filter(
            function (v) { return v !== x && v !== oppX; }));
          return erReasonMake(cat,
            "पासे की एक स्थिति में " + x + ", " + others[0] + ", " +
            others[1] + " फलक दिखते हैं। दूसरी स्थिति में " + x + ", " +
            others[2] + ", " + others[3] + " फलक दिखते हैं। " + x +
            " के सामने वाले फलक पर कौन-सी संख्या है?",
            erReasonNumOpts(oppX, 1), oppX,
            "दोनों स्थितियों में " + x + " के साथ " + others.join(", ") +
            " आ चुके हैं। बची हुई संख्या " + oppX + " ही " + x +
            " के सामने होगी।");
        }
        if (kind === 4) {
          var s4 = erReasonRnd(2, 12);
          var c4 = 6 - Math.abs(7 - s4);
          function frac(a, b) {
            var g = a, r = b;
            while (r) { var t = g % r; g = r; r = t; }
            return (a / g) + "/" + (b / g);
          }
          var ansF = frac(c4, 36);
          return erReasonMake(cat,
            "दो पासे एक साथ फेंके जाते हैं। योग " + s4 +
            " आने की प्रायिकता कितनी है?",
            erReasonOpts(ansF, [frac(c4 + 1, 36), frac(Math.max(1, c4 - 1), 36),
              frac(c4, 12), frac(c4 + 2, 36)]), ansF,
            "कुल Result 36 हैं और योग " + s4 + " के " + c4 +
            " Result हैं, इसलिए प्रायिकता " + c4 + "/36 = " + ansF + " है।");
        }
        if (kind === 5) {
          var pool = [
            ["सम संख्या", "1/2", "सम संख्याएँ 2, 4, 6 — तीन, इसलिए 3/6 = 1/2।"],
            ["विषम संख्या", "1/2", "विषम संख्याएँ 1, 3, 5 — तीन, इसलिए 3/6 = 1/2।"],
            ["अभाज्य संख्या", "1/2", "अभाज्य संख्याएँ 2, 3, 5 — तीन, इसलिए 3/6 = 1/2।"],
            ["4 से बड़ी संख्या", "1/3", "4 से बड़ी संख्याएँ 5, 6 — दो, इसलिए 2/6 = 1/3।"],
            ["3 से छोटी संख्या", "1/3", "3 से छोटी संख्याएँ 1, 2 — दो, इसलिए 2/6 = 1/3।"],
            ["3 की गुणज संख्या", "1/3", "3 के गुणज 3, 6 — दो, इसलिए 2/6 = 1/3।"]];
          var item = erReasonPick(pool);
          return erReasonMake(cat,
            "एक पासा फेंका जाता है। " + item[0] +
            " आने की प्रायिकता कितनी है?",
            erReasonOpts(item[1], ["1/6", "1/3", "1/2", "2/3", "5/6"]),
            item[1], item[2]);
        }
        if (kind === 6) {
          var pool6 = [
            ["दोनों पर सम संख्या", 9, "पहले पासे पर 3 और दूसरे पर 3 विकल्प, 3 × 3 = 9।"],
            ["दोनों पर विषम संख्या", 9, "पहले पासे पर 3 और दूसरे पर 3 विकल्प, 3 × 3 = 9।"],
            ["एक पर सम और दूसरे पर विषम संख्या", 18,
              "सम-विषम 3 × 3 = 9 और विषम-सम 3 × 3 = 9, कुल 18।"],
            ["दोनों पर एक ही संख्या", 6,
              "जोड़े (1,1) से (6,6) तक कुल 6 हैं।"],
            ["योग सम संख्या", 18,
              "सम-सम 9 और विषम-विषम 9, कुल 18 Resultों में योग सम आता है।"]];
          var item6 = erReasonPick(pool6);
          return erReasonMake(cat,
            "दो पासे एक साथ फेंके जाते हैं। " + item6[0] +
            " आने के कितने Result संभव हैं?",
            erReasonNumOpts(item6[1], 3), item6[1],
            item6[2] + " इसलिए उत्तर " + item6[1] + " है।");
        }
        var top7 = erReasonRnd(1, 6);
        var visible = 14 + top7;
        return erReasonMake(cat,
          "सामान्य पासा मेज़ पर रखा है और ऊपर " + top7 +
          " है। दिखने वाले पाँचों फलकों की संख्याओं का योग कितना है?",
          erReasonNumOpts(visible, 2), visible,
          "सभी फलकों का योग 21 है। नीचे छिपा फलक " + (7 - top7) +
          " है, इसलिए दिखने वालों का योग 21 − " + (7 - top7) +
          " = " + visible + " है।");
      }
      function erReasonVenn(level) {
        var cat = "वेन आरेख";
        var pairs = [["क्रिकेट", "फुटबॉल"], ["हिंदी", "अंग्रेज़ी"],
          ["गणित", "विज्ञान"], ["चाय", "कॉफ़ी"], ["गाना", "नृत्य"]];
        var pair = erReasonPick(pairs);
        var kinds = level === "आसान" ? [0, 1, 7]
          : level === "मध्यम" ? [0, 1, 2, 3, 4] : [2, 3, 4, 5, 6, 7];
        var kind = erReasonPick(kinds);
        if (kind <= 3) {
          var onlyA = erReasonRnd(5, 40);
          var onlyB = erReasonRnd(5, 40);
          var both = erReasonRnd(2, 20);
          var a = onlyA + both, b = onlyB + both;
          var base = "किसी समूह में " + a + " व्यक्ति " + pair[0] +
            " पसंद करते हैं, " + b + " व्यक्ति " + pair[1] +
            " पसंद करते हैं और " + both + " व्यक्ति दोनों पसंद करते हैं। ";
          if (kind === 0) {
            return erReasonMake(cat, base + "केवल " + pair[0] +
              " पसंद करने वाले कितने हैं?",
              erReasonNumOpts(onlyA, 4), onlyA,
              "केवल " + pair[0] + " = " + a + " − " + both + " = " +
              onlyA + "।");
          }
          if (kind === 1) {
            var union = onlyA + onlyB + both;
            return erReasonMake(cat, base +
              "कम से कम एक पसंद करने वाले कितने हैं?",
              erReasonNumOpts(union, 5), union,
              "कम से कम एक = " + a + " + " + b + " − " + both +
              " = " + union + "।");
          }
          if (kind === 3) {
            var one = onlyA + onlyB;
            return erReasonMake(cat, base +
              "ठीक एक पसंद करने वाले कितने हैं?",
              erReasonNumOpts(one, 5), one,
              "ठीक एक = (" + a + " − " + both + ") + (" + b + " − " +
              both + ") = " + one + "।");
          }
          var neither = erReasonRnd(3, 25);
          var totalV = onlyA + onlyB + both + neither;
          return erReasonMake(cat,
            "किसी समूह में कुल " + totalV + " व्यक्ति हैं। " + a +
            " व्यक्ति " + pair[0] + " पसंद करते हैं, " + b + " व्यक्ति " +
            pair[1] + " पसंद करते हैं और " + both +
            " व्यक्ति दोनों पसंद करते हैं। कोई भी पसंद न करने वाले कितने हैं?",
            erReasonNumOpts(neither, 4), neither,
            "कम से कम एक = " + a + " + " + b + " − " + both + " = " +
            (onlyA + onlyB + both) + "। कोई भी नहीं = " + totalV +
            " − " + (onlyA + onlyB + both) + " = " + neither + "।");
        }
        if (kind === 4) {
          var oA = erReasonRnd(10, 35), oB = erReasonRnd(10, 35);
          var bo = erReasonRnd(5, 20);
          var nei = 100 - oA - oB - bo;
          if (nei < 0) { oA = 25; oB = 20; bo = 15; nei = 40; }
          return erReasonMake(cat,
            "किसी कक्षा के " + (oA + bo) + "% विद्यार्थी " + pair[0] +
            " और " + (oB + bo) + "% विद्यार्थी " + pair[1] +
            " पसंद करते हैं। " + bo +
            "% विद्यार्थी दोनों पसंद करते हैं। कोई भी पसंद न करने वाले कितने प्रतिशत हैं?",
            erReasonNumOpts(nei, 5), nei,
            "कम से कम एक = " + (oA + bo) + " + " + (oB + bo) + " − " +
            bo + " = " + (100 - nei) + "%। कोई भी नहीं = 100 − " +
            (100 - nei) + " = " + nei + "%।");
        }
        if (kind === 5 || kind === 6) {
          var names = erReasonShuffle(["क्रिकेट", "फुटबॉल", "हॉकी",
            "बैडमिंटन", "कबड्डी"]).slice(0, 3);
          var rA = erReasonRnd(4, 25), rB = erReasonRnd(4, 25);
          var rC = erReasonRnd(4, 25), rAB = erReasonRnd(2, 12);
          var rAC = erReasonRnd(2, 12), rBC = erReasonRnd(2, 12);
          var rABC = erReasonRnd(1, 8);
          var totA = rA + rAB + rAC + rABC;
          var totB = rB + rAB + rBC + rABC;
          var totC = rC + rAC + rBC + rABC;
          var pairAB = rAB + rABC, pairAC = rAC + rABC;
          var pairBC = rBC + rABC;
          var given = "किसी समूह में " + totA + " व्यक्ति " + names[0] +
            ", " + totB + " व्यक्ति " + names[1] + " और " + totC +
            " व्यक्ति " + names[2] + " खेलते हैं। " + names[0] + " और " +
            names[1] + " दोनों खेलने वाले " + pairAB + ", " + names[0] +
            " और " + names[2] + " दोनों खेलने वाले " + pairAC + ", " +
            names[1] + " और " + names[2] + " दोनों खेलने वाले " + pairBC +
            " हैं (इनमें तीनों खेलने वाले भी शामिल हैं)। तीनों खेलने वाले " +
            rABC + " हैं। ";
          if (kind === 5) {
            var union3 = rA + rB + rC + rAB + rAC + rBC + rABC;
            return erReasonMake(cat, given +
              "कम से कम एक खेल खेलने वाले कितने हैं?",
              erReasonNumOpts(union3, 6), union3,
              "कम से कम एक = " + totA + " + " + totB + " + " + totC +
              " − " + pairAB + " − " + pairAC + " − " + pairBC + " + " +
              rABC + " = " + union3 + "।");
          }
          return erReasonMake(cat, given + "केवल " + names[0] +
            " खेलने वाले कितने हैं?",
            erReasonNumOpts(rA, 4), rA,
            "केवल " + names[0] + " = " + totA + " − " + pairAB + " − " +
            pairAC + " + " + rABC + " = " + rA + "।");
        }
        var relPool = [
          ["आम", "फल", "सब्ज़ी",
            "आम का वृत्त फल के अंदर, सब्ज़ी का वृत्त अलग",
            "आम फल है, सब्ज़ी नहीं, इसलिए आम का वृत्त फल के अंदर और " +
            "सब्ज़ी का वृत्त अलग रहेगा: आम का वृत्त फल के अंदर, सब्ज़ी का वृत्त अलग।"],
          ["दिल्ली", "भारत", "एशिया",
            "दिल्ली का वृत्त भारत के अंदर, भारत का वृत्त एशिया के अंदर",
            "दिल्ली भारत में है और भारत एशिया में, इसलिए तीनों वृत्त एक " +
            "के अंदर एक रहेंगे: दिल्ली का वृत्त भारत के अंदर, भारत का वृत्त एशिया के अंदर।"],
          ["कुत्ते", "बिल्लियाँ", "जानवर",
            "कुत्ते और बिल्लियाँ के अलग-अलग वृत्त, दोनों जानवर के अंदर",
            "कुत्ते और बिल्लियाँ दोनों जानवर हैं, पर कोई कुत्ता बिल्ली " +
            "नहीं है: कुत्ते और बिल्लियाँ के अलग-अलग वृत्त, दोनों जानवर के अंदर।"],
          ["वर्ग", "आयत", "त्रिभुज",
            "वर्ग का वृत्त आयत के अंदर, त्रिभुज का वृत्त अलग",
            "हर वर्ग आयत होता है, त्रिभुज अलग है: वर्ग का वृत्त आयत के " +
            "अंदर, त्रिभुज का वृत्त अलग।"],
          ["शिक्षक", "लेखक", "किसान",
            "तीनों वृत्त एक-दूसरे को काट सकते हैं",
            "एक व्यक्ति शिक्षक, लेखक और किसान — तीनों हो सकता है, " +
            "इसलिए तीनों वृत्त एक-दूसरे को काट सकते हैं।"]];
        var rel = erReasonPick(relPool);
        return erReasonMake(cat,
          rel[0] + ", " + rel[1] + " और " + rel[2] +
          " के लिए सही वेन आरेख कौन-सा है?",
          erReasonOpts(rel[3], [
            "तीनों वृत्त बिल्कुल अलग-अलग",
            "तीनों वृत्त एक के अंदर एक",
            "तीनों वृत्त एक-दूसरे को काट सकते हैं",
            rel[0] + " का वृत्त " + rel[2] + " के अंदर, " + rel[1] +
              " का वृत्त अलग"]), rel[3], rel[4]);
      }
      function erReasonNewQuestion() {
        var v = erReasonView;
        var cat = v.cat === "मिश्रित"
          ? erReasonPick(ER_REASON_CATS.slice(0, 13)) : v.cat;
        if (cat === "संख्या श्रृंखला") v.q = erReasonNumSeries(v.level);
        else if (cat === "वर्ण श्रृंखला") v.q = erReasonLetterSeries(v.level);
        else if (cat === "कोडिंग-डिकोडिंग") v.q = erReasonCoding(v.level);
        else if (cat === "दिशा ज्ञान") v.q = erReasonDirection(v.level);
        else if (cat === "विषम चुनो") v.q = erReasonOdd(v.level);
        else if (cat === "रक्त संबंध") v.q = erReasonBlood(v.level);
        else if (cat === "बैठक व्यवस्था") v.q = erReasonSeating(v.level);
        else if (cat === "असमानता") v.q = erReasonInequality(v.level);
        else if (cat === "न्याय-निगमन") v.q = erReasonSyllogism(v.level);
        else if (cat === "कैलेंडर और घड़ी") v.q = erReasonCalendarClock(v.level);
        else if (cat === "पासा") v.q = erReasonDice(v.level);
        else if (cat === "वेन आरेख") v.q = erReasonVenn(v.level);
        else v.q = erReasonRanking(v.level);
        v.picked = -1;
      }
      function reasoningCardHtml() {
        var hist = erReasonLoad("erReasonHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>श्रृंखला, कोडिंग, रक्त संबंध, बैठक, कैलेंडर-घड़ी, पासा और वेन आरेख — हर सवाल के साथ हल की व्याख्या।</p>";
        return '<section class="tb-card" id="er-reason-card" aria-label="तर्कशक्ति अभ्यास">' +
          "<h2>तर्कशक्ति अभ्यास (Reasoning)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-reason-open>तर्कशक्ति अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erReasonChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-reason-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erReasonTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erReasonStopTimer() {
        if (erReasonView.timer) {
          clearInterval(erReasonView.timer);
          erReasonView.timer = null;
        }
      }
      function erReasonAnswered() {
        var v = erReasonView;
        return v.score + v.wrong + v.skipped;
      }
      function erReasonAcc() {
        var v = erReasonView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erReasonFinish() {
        var v = erReasonView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erReasonStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erReasonAnswered() > 0) {
          v.saved = true;
          var all = erReasonLoad("erReasonBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erReasonAcc() };
          erReasonSave("erReasonBest", all);
          var hist = erReasonLoad("erReasonHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erReasonAcc() });
          erReasonSave("erReasonHist", hist.slice(0, 20));
        }
        renderReasoning(true);
      }
      function renderReasoning(keepScroll) {
        erSaveView({ v: "reasoning" });
        if (!erRequireLogin(function () { renderReasoning(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erReasonView;
        var head = '<p><button class="btn btn-ghost" type="button" data-reason-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="तर्कशक्ति अभ्यास">' +
          "<h2>तर्कशक्ति अभ्यास (Reasoning)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-reason-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-reason-time">' +
              erReasonTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-reason-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-reason-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("हल:", "Solution:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-reason-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-reason-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erReasonLoad("erReasonBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erReasonLoad("erReasonHist", []);
          var catChips = ER_REASON_CATS.map(function (c) {
            return erReasonChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_REASON_LEVELS.map(function (c) {
            return erReasonChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erReasonChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erReasonAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हल की व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. A worked solution follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-reason-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erReasonStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-reason-time");
            if (el) el.textContent = erReasonTimeText(left);
            if (left <= 0) erReasonFinish();
          }, 500);
        }
      }
      function erReasonStart() {
        var v = erReasonView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0;
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erReasonNewQuestion();
        renderReasoning();
      }
      function erReasonRecord(ok) {
        var v = erReasonView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* गणित प्रश्न अभ्यास (12 Dec 2026): सारे सवाल यहीं बनते हैं,
         हर सवाल के साथ चरण-दर-चरण हल भी यहीं बनता है। */
      var ER_MATH = 1;
      var ER_MATH_CATS = ["प्रतिशत", "लाभ-हानि", "ब्याज",
        "समय और कार्य", "चाल, दूरी और समय", "अनुपात और औसत",
        "सरलीकरण", "संख्या पद्धति", "क्षेत्रमिति", "बीजगणित",
        "ज्यामिति", "त्रिकोणमिति", "सांख्यिकी", "निर्देशांक ज्यामिति",
        "प्रायिकता", "घातांक और करणी", "मिश्रित"];
      var ER_MATH_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var erMathView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1,
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erMathLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erMathSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erMathRnd(lo, hi) {
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }
      function erMathPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erMathShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erMathFmt(n) {
        var r = Math.round(n * 100) / 100;
        return String(r);
      }
      function erMathOpts(ans, unit) {
        var s = Math.max(1, Math.round(Math.abs(ans) * 0.1));
        var cands = [ans + s, ans - s, ans + 2 * s, ans - 2 * s,
          ans + 1, ans - 1, ans + 5, ans - 5, ans * 1.25, ans * 0.8];
        var seen = {}, out = [erMathFmt(ans) + unit];
        seen[out[0]] = 1;
        for (var i = 0; i < cands.length && out.length < 4; i++) {
          if (cands[i] <= 0) continue;
          var w = erMathFmt(cands[i]) + unit;
          if (!seen[w]) { seen[w] = 1; out.push(w); }
        }
        var k = 3;
        while (out.length < 4) {
          var extra = erMathFmt(ans + k) + unit;
          if (!seen[extra]) { seen[extra] = 1; out.push(extra); }
          k++;
        }
        return erMathShuffle(out);
      }
      function erMathMake(cat, q, ans, unit, why) {
        var opts = erMathOpts(ans, unit);
        return { cat: cat, q: q, opts: opts,
          ans: opts.indexOf(erMathFmt(ans) + unit), why: why };
      }
      function erMathPercent(level) {
        var cat = "प्रतिशत";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var p = erMathPick([5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75]);
          var n = erMathPick([80, 120, 160, 200, 240, 320, 400, 480, 600, 800,
            1000, 1200, 1500, 2000, 2400]);
          var ans = p * n / 100;
          return erMathMake(cat, n + " का " + p + "% कितना होगा?", ans, "",
            "चरण 1: " + p + "% = " + p + "/100। चरण 2: " + n + " × " + p +
            "/100 = " + erMathFmt(ans) + "।");
        }
        if (kind === 1) {
          var price = erMathPick([200, 250, 400, 500, 800, 1000, 1250, 1600,
            2000, 2500, 4000]);
          var up = erMathPick([10, 15, 20, 25, 30, 40]);
          var ans2 = price * (100 + up) / 100;
          return erMathMake(cat,
            "एक वस्तु का मूल्य ₹" + price + " था। मूल्य में " + up +
            "% की वृद्धि हुई। नया मूल्य कितना होगा?", ans2, " रुपये",
            "चरण 1: वृद्धि = " + price + " × " + up + "/100 = ₹" +
            erMathFmt(price * up / 100) + "। चरण 2: नया मूल्य = " + price +
            " + " + erMathFmt(price * up / 100) + " = ₹" + erMathFmt(ans2) + "।");
        }
        var total = erMathPick([400, 500, 600, 800, 1000]);
        var got = total * erMathPick([35, 40, 45, 55, 60, 65, 70, 75, 80, 85]) / 100;
        var ans3 = got * 100 / total;
        return erMathMake(cat,
          "एक विद्यार्थी ने " + total + " अंकों में से " + got +
          " अंक प्राप्त किए। उसके अंक प्रतिशत कितने हैं?", ans3, "%",
          "प्रतिशत = प्राप्त अंक / कुल अंक × 100 = " + got + "/" + total +
          " × 100 = " + erMathFmt(ans3) + "%।");
      }
      function erMathProfit(level) {
        var cat = "लाभ-हानि";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var cp = erMathPick([200, 250, 400, 500, 800, 1000, 1200, 1500,
            2000, 2500, 4000, 5000]);
          var pp = erMathPick([5, 10, 12, 15, 20, 25, 30, 40]);
          var sp = cp * (100 + pp) / 100;
          return erMathMake(cat,
            "एक वस्तु ₹" + cp + " में खरीदकर " + pp +
            "% लाभ पर बेची गई। विक्रय मूल्य कितना होगा?", sp, " रुपये",
            "चरण 1: लाभ = " + cp + " × " + pp + "/100 = ₹" +
            erMathFmt(cp * pp / 100) + "। चरण 2: विक्रय मूल्य = " + cp +
            " + " + erMathFmt(cp * pp / 100) + " = ₹" + erMathFmt(sp) + "।");
        }
        if (kind === 1) {
          var cp2 = erMathPick([300, 400, 500, 600, 800, 1000, 1200, 1600,
            2000, 3000]);
          var lp = erMathPick([5, 10, 15, 20, 25, 30]);
          var sp2 = cp2 * (100 - lp) / 100;
          return erMathMake(cat,
            "एक वस्तु ₹" + cp2 + " में खरीदकर ₹" + erMathFmt(sp2) +
            " में बेची गई। हानि प्रतिशत कितना है?", lp, "%",
            "चरण 1: हानि = " + cp2 + " − " + erMathFmt(sp2) + " = ₹" +
            erMathFmt(cp2 - sp2) + "। चरण 2: हानि % = हानि / क्रय मूल्य × 100 = " +
            erMathFmt(cp2 - sp2) + "/" + cp2 + " × 100 = " + lp + "%।");
        }
        var cp3 = erMathPick([400, 500, 800, 1000, 1250, 1600, 2000, 2500]);
        var d = erMathPick([10, 20, 25, 30, 40]);
        var marked = cp3 * 100 / (100 - d) * 1.0;
        marked = Math.round(marked);
        var sp3 = Math.round(marked * (100 - d) / 100);
        return erMathMake(cat,
          "एक वस्तु का अंकित मूल्य ₹" + marked + " है। उस पर " + d +
          "% छूट दी गई। ग्राहक को कितने रुपये देने होंगे?", sp3, " रुपये",
          "चरण 1: छूट = " + marked + " × " + d + "/100 = ₹" +
          erMathFmt(marked * d / 100) + "। चरण 2: देय मूल्य = " + marked +
          " − " + erMathFmt(marked * d / 100) + " = ₹" + erMathFmt(sp3) + "।");
      }
      function erMathInterest(level) {
        var cat = "ब्याज";
        var kind = erMathRnd(0, level === "कठिन" ? 2 : 1);
        if (kind === 0) {
          var p = erMathPick([1000, 2000, 2500, 4000, 5000, 8000, 10000,
            12000, 15000, 20000]);
          var r = erMathPick([4, 5, 6, 8, 10, 12, 15]);
          var t = erMathPick([1, 2, 3, 4, 5]);
          var si = p * r * t / 100;
          return erMathMake(cat,
            "₹" + p + " पर " + r + "% वार्षिक दर से " + t +
            " वर्ष का साधारण ब्याज कितना होगा?", si, " रुपये",
            "साधारण ब्याज = मूलधन × दर × समय / 100 = " + p + " × " + r +
            " × " + t + " / 100 = ₹" + erMathFmt(si) + "।");
        }
        if (kind === 1) {
          var p2 = erMathPick([2000, 4000, 5000, 8000, 10000, 15000, 20000,
            25000]);
          var r2 = erMathPick([5, 8, 10, 12]);
          var t2 = erMathPick([2, 3, 4, 5]);
          var amt = p2 + p2 * r2 * t2 / 100;
          return erMathMake(cat,
            "₹" + p2 + " पर " + r2 + "% वार्षिक साधारण ब्याज की दर से " +
            t2 + " वर्ष बाद कुल राशि कितनी होगी?", amt, " रुपये",
            "चरण 1: ब्याज = " + p2 + " × " + r2 + " × " + t2 + " / 100 = ₹" +
            erMathFmt(p2 * r2 * t2 / 100) + "। चरण 2: कुल राशि = " + p2 +
            " + " + erMathFmt(p2 * r2 * t2 / 100) + " = ₹" + erMathFmt(amt) + "।");
        }
        var p3 = erMathPick([1000, 2000, 4000, 5000, 8000, 10000, 20000]);
        var r3 = erMathPick([5, 10, 20]);
        var amt3 = p3 * Math.pow(1 + r3 / 100, 2);
        return erMathMake(cat,
          "₹" + p3 + " पर " + r3 +
          "% वार्षिक चक्रवृद्धि ब्याज की दर से 2 वर्ष बाद कुल राशि कितनी होगी?",
          amt3, " रुपये",
          "चरण 1: पहले वर्ष बाद = " + p3 + " × " + (100 + r3) + "/100 = ₹" +
          erMathFmt(p3 * (100 + r3) / 100) + "। चरण 2: दूसरे वर्ष बाद = " +
          erMathFmt(p3 * (100 + r3) / 100) + " × " + (100 + r3) + "/100 = ₹" +
          erMathFmt(amt3) + "।");
      }
      function erMathWork(level) {
        var cat = "समय और कार्य";
        var kind = erMathRnd(0, level === "आसान" ? 0 : 1);
        var pairs = [[6, 12], [10, 15], [12, 12], [8, 24], [9, 18],
          [15, 30], [20, 30], [12, 24], [10, 10], [18, 36], [15, 10],
          [24, 12], [30, 20], [36, 18], [40, 24], [20, 20]];
        var pr = erMathPick(pairs);
        var together = pr[0] * pr[1] / (pr[0] + pr[1]);
        if (kind === 0) {
          return erMathMake(cat,
            "राम एक कार्य " + pr[0] + " दिन में और श्याम वही कार्य " + pr[1] +
            " दिन में पूरा करता है। दोनों मिलकर कार्य कितने दिन में पूरा करेंगे?",
            together, " दिन",
            "चरण 1: एक दिन का कार्य = 1/" + pr[0] + " + 1/" + pr[1] +
            "। चरण 2: मिलकर समय = (" + pr[0] + " × " + pr[1] + ") / (" +
            pr[0] + " + " + pr[1] + ") = " + erMathFmt(together) + " दिन।");
        }
        var eff = erMathPick([2, 3, 4]);
        var slow = erMathPick([12, 15, 18, 20, 24, 30, 36, 40]);
        var fast = slow / eff;
        return erMathMake(cat,
            "मोहन एक कार्य " + slow + " दिन में पूरा करता है। अर्जुन उससे " +
            eff + " गुना तेज़ कार्य करता है। अर्जुन वही कार्य कितने दिन में पूरा करेगा?",
            fast, " दिन",
            "तेज़ कार्य करने पर समय उतने ही गुना कम होगा: " + slow + " / " +
            eff + " = " + erMathFmt(fast) + " दिन।");
      }
      function erMathSpeed(level) {
        var cat = "चाल, दूरी और समय";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var kmh = erMathPick([18, 27, 36, 45, 54, 63, 72, 81, 90, 108]);
          var ms = kmh * 5 / 18;
          return erMathMake(cat,
            kmh + " km/h की चाल m/s में कितनी होगी?", ms, " m/s",
            "km/h को m/s में बदलने के लिए 5/18 से गुणा करते हैं: " + kmh +
            " × 5/18 = " + erMathFmt(ms) + " m/s।");
        }
        if (kind === 1) {
          var sp = erMathPick([30, 40, 45, 50, 60, 72, 80, 90]);
          var hr = erMathPick([2, 2.5, 3, 4, 5, 6]);
          var dist = sp * hr;
          return erMathMake(cat,
            "एक रेलगाड़ी " + sp + " km/h की चाल से " + hr +
            " घंटे चलती है। वह कुल कितनी दूरी तय करेगी?", dist, " km",
            "दूरी = चाल × समय = " + sp + " × " + hr + " = " +
            erMathFmt(dist) + " km।");
        }
        var dist2 = erMathPick([120, 150, 180, 240, 300, 360, 400, 450]);
        var hr2 = erMathPick([2, 2.5, 3, 4, 5, 6]);
        var sp2 = dist2 / hr2;
        return erMathMake(cat,
          "एक बस " + dist2 + " km की दूरी " + hr2 +
          " घंटे में तय करती है। बस की चाल कितनी है?", sp2, " km/h",
          "चाल = दूरी / समय = " + dist2 + " / " + hr2 + " = " +
          erMathFmt(sp2) + " km/h।");
      }
      function erMathRatio(level) {
        var cat = "अनुपात और औसत";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var a = erMathRnd(2, 9), b = erMathRnd(2, 9);
          while (b === a) b = erMathRnd(2, 9);
          var unit = erMathPick([50, 100, 150, 200, 250, 500]);
          var sum = (a + b) * unit;
          return erMathMake(cat,
            "₹" + sum + " को राम और श्याम में " + a + " : " + b +
            " के अनुपात में बाँटा गया। राम को कितने रुपये मिले?",
            a * unit, " रुपये",
            "चरण 1: कुल भाग = " + a + " + " + b + " = " + (a + b) +
            "। चरण 2: एक भाग = " + sum + " / " + (a + b) + " = ₹" + unit +
            "। चरण 3: राम का हिस्सा = " + a + " × " + unit + " = ₹" +
            (a * unit) + "।");
        }
        if (kind === 1) {
          var base = erMathRnd(10, 60);
          var nums = [base, base + 5, base + 10, base + 15, base + 20];
          var avg = base + 10;
          return erMathMake(cat,
            nums.join(", ") + " का औसत कितना है?", avg, "",
            "चरण 1: योग = " + nums.join(" + ") + " = " +
            (base * 5 + 50) + "। चरण 2: औसत = योग / 5 = " +
            (base * 5 + 50) + " / 5 = " + avg + "।");
        }
        var n = erMathPick([4, 5, 6, 8, 10]);
        var avg2 = erMathPick([20, 25, 30, 35, 40, 45, 50]);
        var sum2 = n * avg2;
        return erMathMake(cat,
          n + " संख्याओं का औसत " + avg2 + " है। उन संख्याओं का योग कितना है?",
          sum2, "",
          "योग = औसत × संख्याओं की संख्या = " + avg2 + " × " + n + " = " +
          sum2 + "।");
      }
      function erMathSimplify(level) {
        var cat = "सरलीकरण";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var a = erMathRnd(12, 90), b = erMathRnd(3, 15), c = erMathRnd(3, 12);
          var d = erMathRnd(2, Math.min(40, a + b * c - 2));
          var ans = a + b * c - d;
          return erMathMake(cat,
            a + " + " + b + " × " + c + " − " + d + " का मान कितना है?",
            ans, "",
            "चरण 1: पहले गुणा — " + b + " × " + c + " = " + (b * c) +
            "। चरण 2: फिर जोड़-घटाव बाएँ से दाएँ — " + a + " + " + (b * c) +
            " − " + d + " = " + ans + "।");
        }
        if (kind === 1) {
          var c2 = erMathPick([4, 5, 6, 8, 10, 12]);
          var q2 = erMathRnd(3, 15), d2 = erMathRnd(2, 12);
          var sum = c2 * q2;
          var a2 = erMathRnd(1, sum - 1), b2 = sum - a2;
          return erMathMake(cat,
            "(" + a2 + " + " + b2 + ") ÷ " + c2 + " × " + d2 +
            " का मान कितना है?", q2 * d2, "",
            "चरण 1: कोष्ठक पहले — " + a2 + " + " + b2 + " = " + sum +
            "। चरण 2: " + sum + " ÷ " + c2 + " = " + q2 +
            "। चरण 3: " + q2 + " × " + d2 + " = " + (q2 * d2) + "।");
        }
        var x = erMathPick([11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24, 25]);
        var y = erMathPick([6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
        if (y >= x) y = x - erMathRnd(2, 6);
        var e = erMathRnd(3, 30);
        return erMathMake(cat,
          x + "² − " + y + "² + " + e + " का मान कितना है?",
          x * x - y * y + e, "",
          "चरण 1: " + x + "² = " + (x * x) + " और " + y + "² = " + (y * y) +
          "। चरण 2: " + (x * x) + " − " + (y * y) + " + " + e + " = " +
          (x * x - y * y + e) + "।");
      }
      function erMathNumber(level) {
        var cat = "संख्या पद्धति";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var d = erMathPick([7, 9, 11, 13, 15, 17, 19, 23, 25]);
          var q = erMathRnd(12, 90), r = erMathRnd(1, d - 1);
          var n = d * q + r;
          return erMathMake(cat,
            n + " को " + d + " से भाग देने पर शेषफल कितना बचेगा?",
            r, "",
            n + " = " + d + " × " + q + " + " + r + ", इसलिए शेषफल " +
            r + " है।");
        }
        if (kind === 1) {
          var pairs = [[12, 18], [16, 24], [20, 30], [24, 36], [18, 27],
            [28, 42], [36, 48], [40, 60], [45, 75], [56, 84]];
          var p = erMathPick(pairs);
          var g = 1;
          for (var i = 1; i <= p[0]; i++)
            if (p[0] % i === 0 && p[1] % i === 0) g = i;
          var lcm = p[0] * p[1] / g;
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              p[0] + " और " + p[1] + " का महत्तम समापवर्तक (HCF) कितना है?",
              g, "",
              "दोनों संख्याओं को पूरा-पूरा बाँटने वाली सबसे बड़ी संख्या " +
              g + " है, क्योंकि " + p[0] + " = " + g + " × " + (p[0] / g) +
              " और " + p[1] + " = " + g + " × " + (p[1] / g) + "।");
          return erMathMake(cat,
            p[0] + " और " + p[1] + " का लघुत्तम समापवर्त्य (LCM) कितना है?",
            lcm, "",
            "चरण 1: HCF = " + g + "। चरण 2: LCM = " + p[0] + " × " + p[1] +
            " / " + g + " = " + lcm + "।");
        }
        var base = erMathPick([2, 3, 4, 7, 8, 9, 12, 13, 17, 18, 22, 23, 27, 28]);
        var pow = erMathPick([25, 36, 47, 58, 63, 74, 85, 96, 107, 123]);
        var unit = 1;
        for (var k = 0; k < pow; k++) unit = (unit * base) % 10;
        return erMathMake(cat,
          base + "^" + pow + " का इकाई अंक कितना है?", unit, "",
          "इकाई अंक सिर्फ़ आधार के इकाई अंक " + (base % 10) +
          " पर निर्भर करता है और हर 4 घात पर दोहराता है। " + pow +
          " घात पर इकाई अंक " + unit + " आता है।");
      }
      function erMathMensuration(level) {
        var cat = "क्षेत्रमिति";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          if (erMathRnd(0, 1) === 0) {
            var l = erMathRnd(6, 40), w = erMathRnd(4, 30);
            return erMathMake(cat,
              "एक आयत की लंबाई " + l + " cm और चौड़ाई " + w +
              " cm है। उसका क्षेत्रफल कितना है?", l * w, " cm²",
              "आयत का क्षेत्रफल = लंबाई × चौड़ाई = " + l + " × " + w +
              " = " + (l * w) + " cm²।");
          }
          var bs = erMathPick([10, 12, 14, 16, 18, 20, 24, 26, 30]);
          var h = erMathRnd(5, 28);
          return erMathMake(cat,
            "एक त्रिभुज का आधार " + bs + " cm और ऊँचाई " + h +
            " cm है। उसका क्षेत्रफल कितना है?", bs * h / 2, " cm²",
            "त्रिभुज का क्षेत्रफल = (1/2) × आधार × ऊँचाई = (1/2) × " + bs +
            " × " + h + " = " + (bs * h / 2) + " cm²।");
        }
        if (kind === 1) {
          var r = erMathPick([7, 14, 21, 28, 35, 42]);
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              "त्रिज्या " + r + " cm वाले वृत्त की परिधि कितनी है? (π = 22/7)",
              2 * 22 * r / 7, " cm",
              "परिधि = 2πr = 2 × 22/7 × " + r + " = " +
              (2 * 22 * r / 7) + " cm।");
          return erMathMake(cat,
            "त्रिज्या " + r + " cm वाले वृत्त का क्षेत्रफल कितना है? (π = 22/7)",
            22 * r * r / 7, " cm²",
            "क्षेत्रफल = πr² = 22/7 × " + r + " × " + r + " = " +
            (22 * r * r / 7) + " cm²।");
        }
        if (erMathRnd(0, 1) === 0) {
          var l2 = erMathRnd(5, 25), w2 = erMathRnd(4, 20), h2 = erMathRnd(3, 15);
          return erMathMake(cat,
            l2 + " cm × " + w2 + " cm × " + h2 +
            " cm वाले घनाभ का आयतन कितना है?", l2 * w2 * h2, " cm³",
            "घनाभ का आयतन = लंबाई × चौड़ाई × ऊँचाई = " + l2 + " × " + w2 +
            " × " + h2 + " = " + (l2 * w2 * h2) + " cm³।");
        }
        var r2 = erMathPick([7, 14, 21]);
        var h3 = erMathPick([5, 10, 15, 20, 25]);
        return erMathMake(cat,
          "त्रिज्या " + r2 + " cm और ऊँचाई " + h3 +
          " cm वाले बेलन का आयतन कितना है? (π = 22/7)",
          22 * r2 * r2 * h3 / 7, " cm³",
          "बेलन का आयतन = πr²h = 22/7 × " + r2 + " × " + r2 + " × " + h3 +
          " = " + (22 * r2 * r2 * h3 / 7) + " cm³।");
      }
      function erMathAlgebra(level) {
        var cat = "बीजगणित";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var a = erMathRnd(2, 15), x = erMathRnd(3, 40), b = erMathRnd(2, 60);
          return erMathMake(cat,
            "यदि " + a + "x + " + b + " = " + (a * x + b) +
            " हो, तो x का मान कितना है?", x, "",
            "चरण 1: " + a + "x = " + (a * x + b) + " − " + b + " = " +
            (a * x) + "। चरण 2: x = " + (a * x) + " / " + a + " = " + x + "।");
        }
        if (kind === 1) {
          var p = erMathRnd(6, 40), q2 = erMathRnd(2, p - 2);
          return erMathMake(cat,
            p + "² − " + q2 + "² का मान सर्वसमिका से कितना होगा?",
            p * p - q2 * q2, "",
            "a² − b² = (a − b)(a + b), इसलिए " + p + "² − " + q2 + "² = (" +
            p + " − " + q2 + ")(" + p + " + " + q2 + ") = " + (p - q2) +
            " × " + (p + q2) + " = " + (p * p - q2 * q2) + "।");
        }
        var k = erMathRnd(3, 15);
        return erMathMake(cat,
          "यदि x + 1/x = " + k + " हो, तो x² + 1/x² का मान कितना है?",
          k * k - 2, "",
          "चरण 1: (x + 1/x)² = x² + 1/x² + 2। चरण 2: इसलिए x² + 1/x² = " +
          k + "² − 2 = " + (k * k) + " − 2 = " + (k * k - 2) + "।");
      }
      function erMathGeometry(level) {
        var cat = "ज्यामिति";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var a = erMathRnd(25, 80), b = erMathRnd(25, 70);
          if (a + b >= 165) b = 160 - a;
          return erMathMake(cat,
            "एक त्रिभुज के दो कोण " + a + "° और " + b +
            "° हैं। तीसरा कोण कितना होगा?", 180 - a - b, "°",
            "चरण 1: त्रिभुज के तीनों कोणों का योग 180° होता है। चरण 2: तीसरा कोण = 180° − " +
            a + "° − " + b + "° = " + (180 - a - b) + "°।");
        }
        if (kind === 1) {
          var n = erMathPick([5, 6, 7, 8, 9, 10, 12]);
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              n + " भुजाओं वाले बहुभुज के अंतःकोणों का योग कितना होगा?",
              (n - 2) * 180, "°",
              "अंतःकोणों का योग = (भुजाएँ − 2) × 180° = (" + n +
              " − 2) × 180° = " + ((n - 2) * 180) + "°।");
          var m = erMathPick([5, 6, 8, 9, 10, 12]);
          return erMathMake(cat,
            "एक सम " + m + "-भुज के प्रत्येक बाह्य कोण का मान कितना होगा?",
            360 / m, "°",
            "सभी बाह्य कोणों का योग 360° होता है, इसलिए प्रत्येक बाह्य कोण = 360° / " +
            m + " = " + (360 / m) + "°।");
        }
        var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
          [6, 8, 10], [9, 12, 15], [12, 16, 20], [20, 21, 29]];
        var t = erMathPick(triples), k = erMathRnd(1, 4);
        return erMathMake(cat,
          "एक समकोण त्रिभुज की दो भुजाएँ " + (t[0] * k) + " cm और " +
          (t[1] * k) + " cm हैं। कर्ण कितना लंबा होगा?", t[2] * k, " cm",
          "चरण 1: पाइथागोरस प्रमेय से कर्ण² = " + (t[0] * k) + "² + " +
          (t[1] * k) + "² = " + ((t[0] * k) * (t[0] * k) + (t[1] * k) * (t[1] * k)) +
          "। चरण 2: कर्ण = √" + (t[2] * k * t[2] * k) + " = " + (t[2] * k) + " cm।");
      }
      function erMathTrig(level) {
        var cat = "त्रिकोणमिति";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var a = erMathRnd(2, 9), b = erMathRnd(2, 9), c = erMathRnd(2, 9);
          return erMathMake(cat,
            a + " sin 90° + " + b + " cos 0° + " + c +
            " tan 45° का मान कितना है?", a + b + c, "",
            "चरण 1: sin 90° = 1, cos 0° = 1 और tan 45° = 1। चरण 2: मान = " +
            a + " + " + b + " + " + c + " = " + (a + b + c) + "।");
        }
        if (kind === 1) {
          var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17],
            [7, 24, 25], [20, 21, 29]];
          var t = erMathPick(triples);
          return erMathMake(cat,
            "यदि sinθ = " + t[0] + "/" + t[2] + " हो, तो " + t[2] +
            " cosθ का मान कितना होगा?", t[1], "",
            "चरण 1: sinθ = लंब/कर्ण = " + t[0] + "/" + t[2] +
            ", इसलिए आधार = √(" + t[2] + "² − " + t[0] + "²) = " + t[1] +
            "। चरण 2: cosθ = आधार/कर्ण = " + t[1] + "/" + t[2] +
            ", इसलिए " + t[2] + " cosθ = " + t[1] + "।");
        }
        if (erMathRnd(0, 1) === 0) {
          var h = erMathPick([10, 12, 15, 18, 20, 24, 25, 30, 36, 40]);
          return erMathMake(cat,
            "एक मीनार की ऊँचाई " + h +
            " m है और सूर्य का उन्नयन कोण 45° है। मीनार की छाया कितनी लंबी होगी?",
            h, " m",
            "चरण 1: tan 45° = ऊँचाई / छाया = 1। चरण 2: इसलिए छाया = ऊँचाई = " +
            h + " m।");
        }
        var k = erMathRnd(2, 12);
        return erMathMake(cat,
          k + "(sin²θ + cos²θ) + tan 45° का मान कितना है?", k + 1, "",
          "चरण 1: sin²θ + cos²θ = 1 और tan 45° = 1। चरण 2: मान = " +
          k + " × 1 + 1 = " + (k + 1) + "।");
      }
      function erMathStats(level) {
        var cat = "सांख्यिकी";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var mean = erMathPick([20, 25, 30, 35, 40, 45, 50, 60]);
          var d1 = erMathRnd(-8, 8), d2 = erMathRnd(-8, 8);
          var d3 = erMathRnd(-8, 8), d4 = erMathRnd(-8, 8);
          var nums = [mean + d1, mean + d2, mean + d3, mean + d4,
            mean - d1 - d2 - d3 - d4];
          return erMathMake(cat,
            "संख्याओं " + nums.join(", ") + " का माध्य कितना है?",
            mean, "",
            "चरण 1: योग = " + nums.join(" + ") + " = " + (mean * 5) +
            "। चरण 2: माध्य = योग / 5 = " + (mean * 5) + " / 5 = " + mean + "।");
        }
        if (kind === 1) {
          var start = erMathRnd(4, 30), sorted = [], cur = start;
          for (var i = 0; i < 7; i++) {
            sorted.push(cur);
            cur += erMathRnd(2, 9);
          }
          var shown = erMathShuffle(sorted);
          return erMathMake(cat,
            "संख्याओं " + shown.join(", ") + " की माध्यिका कितनी है?",
            sorted[3], "",
            "चरण 1: बढ़ते क्रम में — " + sorted.join(", ") +
            "। चरण 2: 7 संख्याओं में बीच वाली (चौथी) संख्या " +
            sorted[3] + " है, यही माध्यिका है।");
        }
        if (erMathRnd(0, 1) === 0) {
          var mode = erMathRnd(5, 40), others = [];
          while (others.length < 4) {
            var x = erMathRnd(3, 50);
            if (x !== mode && others.indexOf(x) < 0) others.push(x);
          }
          var list = erMathShuffle([mode, mode, mode].concat(others));
          return erMathMake(cat,
            "संख्याओं " + list.join(", ") + " का बहुलक कितना है?",
            mode, "",
            mode + " सबसे अधिक (3 बार) आया है, इसलिए बहुलक " + mode + " है।");
        }
        var lo = erMathRnd(3, 25), hi = lo + erMathPick([18, 24, 30, 36, 42, 48]);
        var mid = [];
        for (var j = 0; j < 4; j++) mid.push(erMathRnd(lo + 1, hi - 1));
        var list2 = erMathShuffle([lo, hi].concat(mid));
        return erMathMake(cat,
          "संख्याओं " + list2.join(", ") + " का परास कितना है?",
          hi - lo, "",
          "चरण 1: सबसे बड़ी संख्या " + hi + " और सबसे छोटी " + lo +
          " है। चरण 2: परास = " + hi + " − " + lo + " = " + (hi - lo) + "।");
      }
      function erMathCoord(level) {
        var cat = "निर्देशांक ज्यामिति";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10],
            [8, 15, 17], [9, 12, 15], [7, 24, 25]];
          var t = erMathPick(triples);
          var x1 = erMathRnd(1, 9), y1 = erMathRnd(1, 9);
          var x2 = x1 + t[0], y2 = y1 + t[1];
          return erMathMake(cat,
            "बिंदुओं (" + x1 + ", " + y1 + ") और (" + x2 + ", " + y2 +
            ") के बीच की दूरी कितनी है?", t[2], " इकाई",
            "चरण 1: x का अंतर = " + x2 + " − " + x1 + " = " + t[0] +
            " और y का अंतर = " + y2 + " − " + y1 + " = " + t[1] +
            "। चरण 2: दूरी = √(" + t[0] + "² + " + t[1] + "²) = √" +
            (t[2] * t[2]) + " = " + t[2] + " इकाई।");
        }
        if (kind === 1) {
          var mx = erMathRnd(6, 18), my = erMathRnd(6, 18);
          var dx = erMathRnd(1, 5), dy = erMathRnd(1, 5);
          var ax = mx - dx, ay = my - dy, bx = mx + dx, by = my + dy;
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              "बिंदुओं (" + ax + ", " + ay + ") और (" + bx + ", " + by +
              ") के मध्य-बिंदु का x-निर्देशांक कितना है?", mx, "",
              "मध्य-बिंदु का x-निर्देशांक = (" + ax + " + " + bx +
              ") / 2 = " + (ax + bx) + " / 2 = " + mx + "।");
          return erMathMake(cat,
            "बिंदुओं (" + ax + ", " + ay + ") और (" + bx + ", " + by +
            ") के मध्य-बिंदु का y-निर्देशांक कितना है?", my, "",
            "मध्य-बिंदु का y-निर्देशांक = (" + ay + " + " + by +
            ") / 2 = " + (ay + by) + " / 2 = " + my + "।");
        }
        if (erMathRnd(0, 1) === 0) {
          var px = erMathRnd(1, 8), py = erMathRnd(1, 9);
          var run = erMathPick([2, 3, 4, 5]), slope = erMathRnd(1, 4);
          var qx = px + run, qy = py + slope * run;
          return erMathMake(cat,
            "बिंदुओं (" + px + ", " + py + ") और (" + qx + ", " + qy +
            ") से जाने वाली रेखा की ढाल कितनी है?", slope, "",
            "चरण 1: ढाल = y का अंतर / x का अंतर। चरण 2: ढाल = (" +
            qy + " − " + py + ") / (" + qx + " − " + px + ") = " +
            (slope * run) + " / " + run + " = " + slope + "।");
        }
        var m2 = erMathRnd(2, 9), c2 = erMathRnd(2, 15);
        return erMathMake(cat,
          "रेखा y = " + m2 + "x + " + c2 +
          " का y-अंतःखंड कितना है?", c2, "",
          "y = mx + c में c ही y-अंतःखंड होता है, इसलिए y-अंतःखंड = " +
          c2 + "।");
      }
      function erMathProb(level) {
        var cat = "प्रायिकता";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var total = erMathPick([10, 20, 25, 50]);
          var red = erMathPick([2, 4, 5, 8, 10, 15, 20, 25, 30, 40]
            .filter(function (r) { return r < total; }));
          var blue = total - red;
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              "एक थैले में " + red + " लाल और " + blue +
              " नीली गेंदें हैं। एक गेंद निकालने पर लाल गेंद मिलने की प्रायिकता प्रतिशत में कितनी है?",
              red * 100 / total, "%",
              "चरण 1: कुल गेंदें = " + red + " + " + blue + " = " + total +
              "। चरण 2: प्रायिकता = " + red + "/" + total + " × 100 = " +
              (red * 100 / total) + "%।");
          return erMathMake(cat,
            "एक थैले में " + red + " लाल और " + blue +
            " नीली गेंदें हैं। एक गेंद निकालने पर नीली गेंद मिलने की प्रायिकता प्रतिशत में कितनी है?",
            blue * 100 / total, "%",
            "चरण 1: कुल गेंदें = " + red + " + " + blue + " = " + total +
            "। चरण 2: प्रायिकता = " + blue + "/" + total + " × 100 = " +
            (blue * 100 / total) + "%।");
        }
        if (kind === 1) {
          var ev = erMathPick([
            ["दोनों सिक्कों पर चित", 1, "केवल चित-चित एक ही Result अनुकूल है"],
            ["दोनों सिक्कों पर पट", 1, "केवल पट-पट एक ही Result अनुकूल है"],
            ["कम से कम एक सिक्के पर चित", 3,
              "चित-चित, चित-पट और पट-चित — तीन Result अनुकूल हैं"]]);
          return erMathMake(cat,
            "दो सिक्के एक साथ उछालने पर " + ev[0] +
            " आने की प्रायिकता प्रतिशत में कितनी है?",
            ev[1] * 25, "%",
            "चरण 1: कुल Result 4 हैं और " + ev[2] +
            "। चरण 2: प्रायिकता = " + ev[1] + "/4 × 100 = " +
            (ev[1] * 25) + "%।");
        }
        var combos = [[20, 4], [20, 5], [25, 5], [30, 5], [30, 6],
          [40, 5], [40, 8], [50, 5], [50, 10]];
        var cb = erMathPick(combos);
        var fav = cb[0] / cb[1];
        return erMathMake(cat,
          "1 से " + cb[0] + " तक की संख्याओं में से एक संख्या चुनने पर उसके " +
          cb[1] + " का गुणज होने की प्रायिकता प्रतिशत में कितनी है?",
          fav * 100 / cb[0], "%",
          "चरण 1: " + cb[1] + " के गुणज कुल " + fav +
          " हैं। चरण 2: प्रायिकता = " + fav + "/" + cb[0] +
          " × 100 = " + (fav * 100 / cb[0]) + "%।");
      }
      function erMathPower(level) {
        var cat = "घातांक और करणी";
        var kind = erMathRnd(0, level === "आसान" ? 1 : 2);
        if (kind === 0) {
          var base = erMathPick([2, 3, 5, 7, 10]);
          var e1 = erMathRnd(3, 9), e2 = erMathRnd(2, 8);
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              base + "^" + e1 + " × " + base + "^" + e2 + " = " + base +
              "^? में ? का मान कितना है?", e1 + e2, "",
              "एक ही आधार की घातों के गुणा में घातांक जुड़ जाते हैं: " +
              e1 + " + " + e2 + " = " + (e1 + e2) + "।");
          var big = Math.max(e1, e2) + erMathRnd(1, 4);
          var small = Math.min(e1, e2);
          return erMathMake(cat,
            base + "^" + big + " ÷ " + base + "^" + small + " = " + base +
            "^? में ? का मान कितना है?", big - small, "",
            "एक ही आधार की घातों के भाग में घातांक घट जाते हैं: " +
            big + " − " + small + " = " + (big - small) + "।");
        }
        if (kind === 1) {
          var n = erMathRnd(6, 40);
          if (erMathRnd(0, 1) === 0)
            return erMathMake(cat,
              "√" + (n * n) + " का मान कितना है?", n, "",
              n + " × " + n + " = " + (n * n) + ", इसलिए √" + (n * n) +
              " = " + n + "।");
          var a = erMathRnd(3, 15), b = erMathRnd(3, 15);
          return erMathMake(cat,
            "√(" + (a * a) + " × " + (b * b) + ") का मान कितना है?",
            a * b, "",
            "चरण 1: √" + (a * a) + " = " + a + " और √" + (b * b) +
            " = " + b + "। चरण 2: मान = " + a + " × " + b + " = " +
            (a * b) + "।");
        }
        if (erMathRnd(0, 1) === 0) {
          var b2 = erMathPick([2, 3, 5]), m3 = erMathRnd(2, 6);
          var n3 = erMathRnd(2, 5);
          return erMathMake(cat,
            "(" + b2 + "^" + m3 + ")^" + n3 + " = " + b2 +
            "^? में ? का मान कितना है?", m3 * n3, "",
            "घात की घात में घातांक गुणा हो जाते हैं: " + m3 + " × " +
            n3 + " = " + (m3 * n3) + "।");
        }
        var c = erMathRnd(3, 15);
        return erMathMake(cat,
          "∛" + (c * c * c) + " का मान कितना है?", c, "",
          c + " × " + c + " × " + c + " = " + (c * c * c) +
          ", इसलिए ∛" + (c * c * c) + " = " + c + "।");
      }
      function erMathNewQuestion() {
        var v = erMathView;
        var cat = v.cat === "मिश्रित"
          ? erMathPick(ER_MATH_CATS.slice(0, 16)) : v.cat;
        if (cat === "प्रतिशत") v.q = erMathPercent(v.level);
        else if (cat === "लाभ-हानि") v.q = erMathProfit(v.level);
        else if (cat === "ब्याज") v.q = erMathInterest(v.level);
        else if (cat === "समय और कार्य") v.q = erMathWork(v.level);
        else if (cat === "चाल, दूरी और समय") v.q = erMathSpeed(v.level);
        else if (cat === "सरलीकरण") v.q = erMathSimplify(v.level);
        else if (cat === "संख्या पद्धति") v.q = erMathNumber(v.level);
        else if (cat === "क्षेत्रमिति") v.q = erMathMensuration(v.level);
        else if (cat === "बीजगणित") v.q = erMathAlgebra(v.level);
        else if (cat === "ज्यामिति") v.q = erMathGeometry(v.level);
        else if (cat === "त्रिकोणमिति") v.q = erMathTrig(v.level);
        else if (cat === "सांख्यिकी") v.q = erMathStats(v.level);
        else if (cat === "निर्देशांक ज्यामिति") v.q = erMathCoord(v.level);
        else if (cat === "प्रायिकता") v.q = erMathProb(v.level);
        else if (cat === "घातांक और करणी") v.q = erMathPower(v.level);
        else v.q = erMathRatio(v.level);
        v.picked = -1;
      }
      function mathCardHtml() {
        var hist = erMathLoad("erMathHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>प्रतिशत, सरलीकरण, क्षेत्रमिति, बीजगणित, ज्यामिति, निर्देशांक ज्यामिति, प्रायिकता और घातांक-करणी — हर सवाल के साथ चरण-दर-चरण हल।</p>";
        return '<section class="tb-card" id="er-math-card" aria-label="गणित प्रश्न अभ्यास">' +
          "<h2>गणित प्रश्न अभ्यास (Maths)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-math-open>गणित प्रश्न अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erMathChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-math-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erMathTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erMathStopTimer() {
        if (erMathView.timer) {
          clearInterval(erMathView.timer);
          erMathView.timer = null;
        }
      }
      function erMathAnswered() {
        var v = erMathView;
        return v.score + v.wrong + v.skipped;
      }
      function erMathAcc() {
        var v = erMathView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erMathFinish() {
        var v = erMathView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erMathStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erMathAnswered() > 0) {
          v.saved = true;
          var all = erMathLoad("erMathBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erMathAcc() };
          erMathSave("erMathBest", all);
          var hist = erMathLoad("erMathHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erMathAcc() });
          erMathSave("erMathHist", hist.slice(0, 20));
        }
        renderMaths(true);
      }
      function renderMaths(keepScroll) {
        erSaveView({ v: "maths" });
        if (!erRequireLogin(function () { renderMaths(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erMathView;
        var head = '<p><button class="btn btn-ghost" type="button" data-math-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="गणित प्रश्न अभ्यास">' +
          "<h2>गणित प्रश्न अभ्यास (Maths)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-math-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-math-time">' +
              erMathTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-math-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-math-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("हल:", "Solution:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-math-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-math-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erMathLoad("erMathBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erMathLoad("erMathHist", []);
          var catChips = ER_MATH_CATS.map(function (c) {
            return erMathChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_MATH_LEVELS.map(function (c) {
            return erMathChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erMathChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erMathAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद चरण-दर-चरण हल मिलेगा।", "Choose a subject, level and time, then start practice. A step-by-step solution follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-math-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erMathStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-math-time");
            if (el) el.textContent = erMathTimeText(left);
            if (left <= 0) erMathFinish();
          }, 500);
        }
      }
      function erMathStart() {
        var v = erMathView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0;
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erMathNewQuestion();
        renderMaths();
      }
      function erMathRecord(ok) {
        var v = erMathView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* English व्याकरण अभ्यास (12 Dec 2026): सारे सवाल यहीं लिखे हैं,
         हर सवाल के साथ हिंदी में व्याख्या भी यहीं है।
         हर सवाल: [star, sawaal, sahi, galat1, galat2, galat3, vyakhya]
         star: 0 aasan, 1 madhyam, 2 kathin */
      var ER_GRAM = 1;
      var ER_GRAM_CATS = ["रिक्त स्थान", "त्रुटि पहचान", "सही वाक्य",
        "एक शब्द", "मुहावरे", "वाक्य सुधार", "अनुच्छेद रिक्त स्थान",
        "वाक्य क्रम", "सक्रिय-निष्क्रिय", "प्रत्यक्ष-अप्रत्यक्ष",
        "पर्यायवाची", "विलोम", "वर्तनी", "मिश्रित"];
      var ER_GRAM_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_GRAM_BANK = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var ER_CLOZE = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      function erGramClozeQuestion(v) {
        var lvl = ER_GRAM_LEVELS.indexOf(v.level);
        var pool = ER_CLOZE.filter(function (p) { return p[0] === lvl; });
        var passage, blank, num;
        if (v.cat === "मिश्रित") {
          passage = erGramPick(pool);
          num = Math.floor(Math.random() * 5);
          blank = passage[2][num];
        } else {
          if (!v.cloze || v.cloze.idx >= 5 || v.cloze.level !== lvl) {
            passage = erGramPick(pool);
            var guard = 0;
            while (pool.length > 1 && passage[1] === v.lastCloze &&
                   guard++ < 10) passage = erGramPick(pool);
            v.cloze = { passage: passage, idx: 0, level: lvl };
            v.lastCloze = passage[1];
          }
          passage = v.cloze.passage;
          num = v.cloze.idx;
          blank = passage[2][num];
          v.cloze.idx++;
        }
        var opts = erGramShuffle([blank[0], blank[1], blank[2], blank[3]]);
        v.q = { cat: "अनुच्छेद रिक्त स्थान",
          q: "अनुच्छेद पढ़ो और रिक्त स्थान (" + (num + 1) +
             "/5) के लिए सही शब्द चुनो: " + passage[1],
          opts: opts, ans: opts.indexOf(blank[0]), why: blank[4] };
        v.picked = -1;
      }
      var erGramView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1, lastKey: "",
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erGramLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erGramSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erGramPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erGramShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erGramNewQuestion() {
        var v = erGramView;
        var cat = v.cat === "मिश्रित"
          ? erGramPick(ER_GRAM_CATS.slice(0, 13)) : v.cat;
        if (cat === "अनुच्छेद रिक्त स्थान") {
          erGramClozeQuestion(v);
          return;
        }
        v.cloze = null;
        var lvl = ER_GRAM_LEVELS.indexOf(v.level);
        var pool = ER_GRAM_BANK[cat].filter(function (it) {
          return it[0] === lvl;
        });
        var item = erGramPick(pool);
        var guard = 0;
        while (pool.length > 1 && cat + "|" + item[1] === v.lastKey &&
               guard++ < 10) item = erGramPick(pool);
        v.lastKey = cat + "|" + item[1];
        var opts = erGramShuffle([item[2], item[3], item[4], item[5]]);
        v.q = { cat: cat, q: item[1], opts: opts,
          ans: opts.indexOf(item[2]), why: item[6] };
        v.picked = -1;
      }
      function grammarCardHtml() {
        var hist = erGramLoad("erGramHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>रिक्त स्थान, अनुच्छेद, वाक्य क्रम, पर्यायवाची, विलोम और वर्तनी — हर सवाल के साथ हिंदी में व्याख्या।</p>";
        return '<section class="tb-card" id="er-gram-card" aria-label="English व्याकरण अभ्यास">' +
          "<h2>English व्याकरण अभ्यास (Grammar)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-gram-open>English व्याकरण अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erGramChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-gram-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erGramTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erGramStopTimer() {
        if (erGramView.timer) {
          clearInterval(erGramView.timer);
          erGramView.timer = null;
        }
      }
      function erGramAnswered() {
        var v = erGramView;
        return v.score + v.wrong + v.skipped;
      }
      function erGramAcc() {
        var v = erGramView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erGramFinish() {
        var v = erGramView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erGramStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erGramAnswered() > 0) {
          v.saved = true;
          var all = erGramLoad("erGramBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erGramAcc() };
          erGramSave("erGramBest", all);
          var hist = erGramLoad("erGramHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erGramAcc() });
          erGramSave("erGramHist", hist.slice(0, 20));
        }
        renderGrammar(true);
      }
      function renderGrammar(keepScroll) {
        erSaveView({ v: "grammar" });
        if (!erRequireLogin(function () { renderGrammar(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erGramView;
        var head = '<p><button class="btn btn-ghost" type="button" data-gram-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="English व्याकरण अभ्यास">' +
          "<h2>English व्याकरण अभ्यास (Grammar)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-gram-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-gram-time">' +
              erGramTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-gram-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-gram-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-gram-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-gram-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erGramLoad("erGramBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erGramLoad("erGramHist", []);
          var catChips = ER_GRAM_CATS.map(function (c) {
            return erGramChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_GRAM_LEVELS.map(function (c) {
            return erGramChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erGramChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erGramAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हिंदी में व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. An explanation in Hindi follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-gram-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erGramStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-gram-time");
            if (el) el.textContent = erGramTimeText(left);
            if (left <= 0) erGramFinish();
          }, 500);
        }
      }
      function erGramStart() {
        var v = erGramView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0; v.lastKey = "";
        v.cloze = null; v.lastCloze = "";
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erGramNewQuestion();
        renderGrammar();
      }
      function erGramRecord(ok) {
        var v = erGramView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* कंप्यूटर अभ्यास (12 Dec 2026): सारे सवाल यहीं लिखे हैं,
         हर सवाल के साथ हिंदी में व्याख्या भी यहीं है।
         हर सवाल: [star, sawaal, sahi, galat1, galat2, galat3, vyakhya]
         star: 0 aasan, 1 madhyam, 2 kathin */
      var ER_COMP = 1;
      var ER_COMP_CATS = ["हार्डवेयर", "सॉफ़्टवेयर और सिस्टम", "इंटरनेट और नेटवर्क",
        "MS Office और शॉर्टकट", "संख्या पद्धति", "सुरक्षा और फ़ाइल",
        "प्रोग्रामिंग और भाषाएँ", "डेटाबेस", "कंप्यूटर की पीढ़ियाँ",
        "मेमोरी और स्टोरेज", "Windows और ऑपरेटिंग सिस्टम",
        "क्लाउड, AI और नई तकनीक", "मिश्रित"];
      var ER_COMP_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_COMP_BANK = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erCompView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1, lastKey: "",
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erCompLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erCompSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erCompPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erCompShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erCompNewQuestion() {
        var v = erCompView;
        var cat = v.cat === "मिश्रित"
          ? erCompPick(ER_COMP_CATS.slice(0, 12)) : v.cat;
        var lvl = ER_COMP_LEVELS.indexOf(v.level);
        var pool = ER_COMP_BANK[cat].filter(function (it) {
          return it[0] === lvl;
        });
        var item = erCompPick(pool);
        var guard = 0;
        while (pool.length > 1 && cat + "|" + item[1] === v.lastKey &&
               guard++ < 10) item = erCompPick(pool);
        v.lastKey = cat + "|" + item[1];
        var opts = erCompShuffle([item[2], item[3], item[4], item[5]]);
        v.q = { cat: cat, q: item[1], opts: opts,
          ans: opts.indexOf(item[2]), why: item[6] };
        v.picked = -1;
      }
      function compCardHtml() {
        var hist = erCompLoad("erCompHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>हार्डवेयर, MS Office, प्रोग्रामिंग, मेमोरी, Windows और क्लाउड-AI — हर सवाल के साथ हिंदी में व्याख्या।</p>";
        return '<section class="tb-card" id="er-comp-card" aria-label="English व्याकरण अभ्यास">' +
          "<h2>कंप्यूटर अभ्यास (Computer)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-comp-open>कंप्यूटर अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erCompChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-comp-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erCompTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erCompStopTimer() {
        if (erCompView.timer) {
          clearInterval(erCompView.timer);
          erCompView.timer = null;
        }
      }
      function erCompAnswered() {
        var v = erCompView;
        return v.score + v.wrong + v.skipped;
      }
      function erCompAcc() {
        var v = erCompView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erCompFinish() {
        var v = erCompView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erCompStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erCompAnswered() > 0) {
          v.saved = true;
          var all = erCompLoad("erCompBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erCompAcc() };
          erCompSave("erCompBest", all);
          var hist = erCompLoad("erCompHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erCompAcc() });
          erCompSave("erCompHist", hist.slice(0, 20));
        }
        renderComp(true);
      }
      function renderComp(keepScroll) {
        erSaveView({ v: "comp" });
        if (!erRequireLogin(function () { renderComp(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erCompView;
        var head = '<p><button class="btn btn-ghost" type="button" data-comp-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="English व्याकरण अभ्यास">' +
          "<h2>कंप्यूटर अभ्यास (Computer)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-comp-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-comp-time">' +
              erCompTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-comp-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-comp-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-comp-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-comp-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erCompLoad("erCompBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erCompLoad("erCompHist", []);
          var catChips = ER_COMP_CATS.map(function (c) {
            return erCompChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_COMP_LEVELS.map(function (c) {
            return erCompChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erCompChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erCompAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हिंदी में व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. An explanation in Hindi follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-comp-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erCompStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-comp-time");
            if (el) el.textContent = erCompTimeText(left);
            if (left <= 0) erCompFinish();
          }, 500);
        }
      }
      function erCompStart() {
        var v = erCompView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0; v.lastKey = "";
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erCompNewQuestion();
        renderComp();
      }
      function erCompRecord(ok) {
        var v = erCompView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* सामान्य ज्ञान अभ्यास (12 Dec 2026): सारे सवाल यहीं लिखे हैं,
         हर सवाल के साथ हिंदी में व्याख्या भी यहीं है।
         हर सवाल: [star, sawaal, sahi, galat1, galat2, galat3, vyakhya]
         star: 0 aasan, 1 madhyam, 2 kathin */
      var ER_GK = 1;
      var ER_GK_CATS = ["इतिहास", "राजव्यवस्था", "भूगोल", "अर्थव्यवस्था", "सामान्य विज्ञान", "संस्कृति और खेल", "रेलवे सामान्य ज्ञान", "पुरस्कार, दिवस और संगठन", "लेखक और रचनाएँ", "राज्य, राजधानी और प्रतीक", "योजनाएँ और सरकारी कार्यक्रम", "विश्व सामान्य ज्ञान", "मिश्रित"];
      var ER_GK_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_GK_BANK = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erGkView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1, lastKey: "",
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erGkLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erGkSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erGkPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erGkShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erGkNewQuestion() {
        var v = erGkView;
        var cat = v.cat === "मिश्रित"
          ? erGkPick(ER_GK_CATS.slice(0, 12)) : v.cat;
        var lvl = ER_GK_LEVELS.indexOf(v.level);
        var pool = ER_GK_BANK[cat].filter(function (it) {
          return it[0] === lvl;
        });
        var item = erGkPick(pool);
        var guard = 0;
        while (pool.length > 1 && cat + "|" + item[1] === v.lastKey &&
               guard++ < 10) item = erGkPick(pool);
        v.lastKey = cat + "|" + item[1];
        var opts = erGkShuffle([item[2], item[3], item[4], item[5]]);
        v.q = { cat: cat, q: item[1], opts: opts,
          ans: opts.indexOf(item[2]), why: item[6] };
        v.picked = -1;
      }
      function gkCardHtml() {
        var hist = erGkLoad("erGkHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>इतिहास, राजव्यवस्था, रेलवे, राज्य-राजधानी, योजनाएँ और विश्व सामान्य ज्ञान — हर सवाल के साथ हिंदी में व्याख्या।</p>";
        return '<section class="tb-card" id="er-gk-card" aria-label="सामान्य ज्ञान अभ्यास">' +
          "<h2>सामान्य ज्ञान अभ्यास (GK)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-gk-open>सामान्य ज्ञान अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erGkChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-gk-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erGkTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erGkStopTimer() {
        if (erGkView.timer) {
          clearInterval(erGkView.timer);
          erGkView.timer = null;
        }
      }
      function erGkAnswered() {
        var v = erGkView;
        return v.score + v.wrong + v.skipped;
      }
      function erGkAcc() {
        var v = erGkView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erGkFinish() {
        var v = erGkView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erGkStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erGkAnswered() > 0) {
          v.saved = true;
          var all = erGkLoad("erGkBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erGkAcc() };
          erGkSave("erGkBest", all);
          var hist = erGkLoad("erGkHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erGkAcc() });
          erGkSave("erGkHist", hist.slice(0, 20));
        }
        renderGk(true);
      }
      function renderGk(keepScroll) {
        erSaveView({ v: "gk" });
        if (!erRequireLogin(function () { renderGk(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erGkView;
        var head = '<p><button class="btn btn-ghost" type="button" data-gk-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="सामान्य ज्ञान अभ्यास">' +
          "<h2>सामान्य ज्ञान अभ्यास (GK)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-gk-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-gk-time">' +
              erGkTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-gk-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-gk-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-gk-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-gk-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erGkLoad("erGkBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erGkLoad("erGkHist", []);
          var catChips = ER_GK_CATS.map(function (c) {
            return erGkChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_GK_LEVELS.map(function (c) {
            return erGkChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erGkChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erGkAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हिंदी में व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. An explanation in Hindi follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-gk-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erGkStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-gk-time");
            if (el) el.textContent = erGkTimeText(left);
            if (left <= 0) erGkFinish();
          }, 500);
        }
      }
      function erGkStart() {
        var v = erGkView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0; v.lastKey = "";
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erGkNewQuestion();
        renderGk();
      }
      function erGkRecord(ok) {
        var v = erGkView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* विज्ञान अभ्यास (12 Dec 2026): सारे सवाल यहीं लिखे हैं,
         हर सवाल के साथ हिंदी में व्याख्या भी यहीं है।
         हर सवाल: [star, sawaal, sahi, galat1, galat2, galat3, vyakhya]
         star: 0 aasan, 1 madhyam, 2 kathin */
      var ER_SCI = 1;
      var ER_SCI_CATS = ["भौतिकी", "रसायन विज्ञान", "जीव विज्ञान", "मानव शरीर", "पर्यावरण", "अंतरिक्ष और तकनीक", "आविष्कार और वैज्ञानिक", "रोग और स्वास्थ्य", "पौधे और कृषि", "मापन और मात्रक", "धातु और अधातु", "ऊर्जा और ऊर्जा के स्रोत", "मिश्रित"];
      var ER_SCI_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_SCI_BANK = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erSciView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1, lastKey: "",
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erSciLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erSciSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erSciPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erSciShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erSciNewQuestion() {
        var v = erSciView;
        var cat = v.cat === "मिश्रित"
          ? erSciPick(ER_SCI_CATS.slice(0, 12)) : v.cat;
        var lvl = ER_SCI_LEVELS.indexOf(v.level);
        var pool = ER_SCI_BANK[cat].filter(function (it) {
          return it[0] === lvl;
        });
        var item = erSciPick(pool);
        var guard = 0;
        while (pool.length > 1 && cat + "|" + item[1] === v.lastKey &&
               guard++ < 10) item = erSciPick(pool);
        v.lastKey = cat + "|" + item[1];
        var opts = erSciShuffle([item[2], item[3], item[4], item[5]]);
        v.q = { cat: cat, q: item[1], opts: opts,
          ans: opts.indexOf(item[2]), why: item[6] };
        v.picked = -1;
      }
      function sciCardHtml() {
        var hist = erSciLoad("erSciHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>भौतिकी, रसायन, जीव विज्ञान, मात्रक, धातु-अधातु और ऊर्जा — हर सवाल के साथ हिंदी में व्याख्या।</p>";
        return '<section class="tb-card" id="er-sci-card" aria-label="विज्ञान अभ्यास">' +
          "<h2>विज्ञान अभ्यास (Science)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-sci-open>विज्ञान अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erSciChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-sci-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erSciTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erSciStopTimer() {
        if (erSciView.timer) {
          clearInterval(erSciView.timer);
          erSciView.timer = null;
        }
      }
      function erSciAnswered() {
        var v = erSciView;
        return v.score + v.wrong + v.skipped;
      }
      function erSciAcc() {
        var v = erSciView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erSciFinish() {
        var v = erSciView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erSciStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erSciAnswered() > 0) {
          v.saved = true;
          var all = erSciLoad("erSciBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erSciAcc() };
          erSciSave("erSciBest", all);
          var hist = erSciLoad("erSciHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erSciAcc() });
          erSciSave("erSciHist", hist.slice(0, 20));
        }
        renderSci(true);
      }
      function renderSci(keepScroll) {
        erSaveView({ v: "sci" });
        if (!erRequireLogin(function () { renderSci(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erSciView;
        var head = '<p><button class="btn btn-ghost" type="button" data-sci-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="विज्ञान अभ्यास">' +
          "<h2>विज्ञान अभ्यास (Science)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-sci-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-sci-time">' +
              erSciTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-sci-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-sci-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-sci-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-sci-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erSciLoad("erSciBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erSciLoad("erSciHist", []);
          var catChips = ER_SCI_CATS.map(function (c) {
            return erSciChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_SCI_LEVELS.map(function (c) {
            return erSciChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erSciChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erSciAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हिंदी में व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. An explanation in Hindi follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-sci-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erSciStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-sci-time");
            if (el) el.textContent = erSciTimeText(left);
            if (left <= 0) erSciFinish();
          }, 500);
        }
      }
      function erSciStart() {
        var v = erSciView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0; v.lastKey = "";
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erSciNewQuestion();
        renderSci();
      }
      function erSciRecord(ok) {
        var v = erSciView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* हिंदी व्याकरण अभ्यास (12 Dec 2026): सारे सवाल यहीं लिखे हैं,
         हर सवाल के साथ हिंदी में व्याख्या भी यहीं है।
         हर सवाल: [star, sawaal, sahi, galat1, galat2, galat3, vyakhya]
         star: 0 aasan, 1 madhyam, 2 kathin */
      var ER_HIN = 1;
      var ER_HIN_CATS = ["संधि और समास", "पर्यायवाची और विलोम", "मुहावरे और लोकोक्तियाँ", "वाक्य शुद्धि और वर्तनी", "शब्द रचना", "रस, अलंकार और छंद", "कारक और विभक्ति", "लिंग और वचन", "सर्वनाम और विशेषण", "क्रिया और काल", "वाक्य भेद और वाच्य", "अव्यय और विराम चिह्न", "मिश्रित"];
      var ER_HIN_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_HIN_BANK = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erHinView = { cat: "मिश्रित", level: "आसान", dur: 120,
        running: false, finished: false, q: null, picked: -1, lastKey: "",
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0 };
      function erHinLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erHinSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erHinPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erHinShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erHinNewQuestion() {
        var v = erHinView;
        var cat = v.cat === "मिश्रित"
          ? erHinPick(ER_HIN_CATS.slice(0, 12)) : v.cat;
        var lvl = ER_HIN_LEVELS.indexOf(v.level);
        var pool = ER_HIN_BANK[cat].filter(function (it) {
          return it[0] === lvl;
        });
        var item = erHinPick(pool);
        var guard = 0;
        while (pool.length > 1 && cat + "|" + item[1] === v.lastKey &&
               guard++ < 10) item = erHinPick(pool);
        v.lastKey = cat + "|" + item[1];
        var opts = erHinShuffle([item[2], item[3], item[4], item[5]]);
        v.q = { cat: cat, q: item[1], opts: opts,
          ans: opts.indexOf(item[2]), why: item[6] };
        v.picked = -1;
      }
      function hinCardHtml() {
        var hist = erHinLoad("erHinHist", []);
        var line = hist.length
          ? '<p><b><span class="num">' + hist.length + '</span> अभ्यास पूरे</b>' +
            ' · पिछला स्कोर <span class="num">' + hist[0].score +
            "</span> सही · शुद्धता <span class=\"num\">" + hist[0].acc + "%</span></p>"
          : "<p>संधि-समास, मुहावरे, कारक, क्रिया-काल, वाक्य भेद और विराम चिह्न — हर सवाल के साथ हिंदी में व्याख्या।</p>";
        return '<section class="tb-card" id="er-hin-card" aria-label="हिंदी व्याकरण अभ्यास">' +
          "<h2>हिंदी व्याकरण अभ्यास (Hindi)</h2>" + line +
          '<p><button class="btn btn-primary" type="button" data-hin-open>हिंदी व्याकरण अभ्यास खोलो</button></p>' +
          "</section>";
      }
      function erHinChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-hin-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erHinTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erHinStopTimer() {
        if (erHinView.timer) {
          clearInterval(erHinView.timer);
          erHinView.timer = null;
        }
      }
      function erHinAnswered() {
        var v = erHinView;
        return v.score + v.wrong + v.skipped;
      }
      function erHinAcc() {
        var v = erHinView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erHinFinish() {
        var v = erHinView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erHinStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erHinAnswered() > 0) {
          v.saved = true;
          var all = erHinLoad("erHinBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erHinAcc() };
          erHinSave("erHinBest", all);
          var hist = erHinLoad("erHinHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erHinAcc() });
          erHinSave("erHinHist", hist.slice(0, 20));
        }
        renderHin(true);
      }
      function renderHin(keepScroll) {
        erSaveView({ v: "hin" });
        if (!erRequireLogin(function () { renderHin(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erHinView;
        var head = '<p><button class="btn btn-ghost" type="button" data-hin-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="हिंदी व्याकरण अभ्यास">' +
          "<h2>हिंदी व्याकरण अभ्यास (Hindi)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-hin-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) + "</span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-hin-time">' +
              erHinTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-hin-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-hin-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-hin-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-hin-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erHinLoad("erHinBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erHinLoad("erHinHist", []);
          var catChips = ER_HIN_CATS.map(function (c) {
            return erHinChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_HIN_LEVELS.map(function (c) {
            return erHinChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[60, "1 मिनट"], [120, "2 मिनट"], [300, "5 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erHinChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>विषय के अनुसार</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erHinAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("विषय, स्तर और समय चुनकर अभ्यास शुरू करो। हर सवाल के बाद हिंदी में व्याख्या मिलेगी।", "Choose a subject, level and time, then start practice. An explanation in Hindi follows every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-hin-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erHinStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-hin-time");
            if (el) el.textContent = erHinTimeText(left);
            if (left <= 0) erHinFinish();
          }, 500);
        }
      }
      function erHinStart() {
        var v = erHinView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0; v.lastKey = "";
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erHinNewQuestion();
        renderHin();
      }
      function erHinRecord(ok) {
        var v = erHinView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
      /* आँकड़ा-विश्लेषण अभ्यास (12 Dec 2026): तालिका, स्तंभ आलेख,
         वृत्त आलेख और रेखा आलेख पढ़कर गणना करना — SSC, Banking
         और Railway के हर paper का हिस्सा। आँकड़े यहीं बनते हैं,
         जवाब गणना से निकलता है, व्याख्या में पूरी गणना है।
         एक ही आँकड़े पर 5 सवालों का समूह, जैसे असली paper में। */
      var ER_DI = 1;
      var ER_DI_CATS = ["तालिका", "स्तंभ आलेख", "वृत्त आलेख", "रेखा आलेख", "मिश्रित"];
      var ER_DI_LEVELS = ["आसान", "मध्यम", "कठिन"];
      var ER_DI_SCENES = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var ER_DI_PIE_SCENES = null; /* data assets/practice-data.js mein hai, pehle abhyaas khulne par load hota hai */
      var erDiView = { cat: "मिश्रित", level: "आसान", dur: 300,
        running: false, finished: false, q: null, picked: -1,
        score: 0, wrong: 0, skipped: 0, byCat: {}, startedAt: 0,
        endsAt: 0, timer: null, saved: false, secs: 0,
        data: null, setDone: 0, usedTypes: [] };
      function erDiLoad(key, fallback) {
        try {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          if (s && typeof s === "object") return s;
        } catch (e) {}
        return fallback;
      }
      function erDiSave(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
      }
      function erDiPick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }
      function erDiShuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function erDiFmt(n) {
        var r = Math.round(n * 10) / 10;
        return (r % 1 === 0 ? String(Math.round(r)) : String(r));
      }
      function erDiMakeData(cat, lvl) {
        var n = lvl === 0 ? 4 : (lvl === 1 ? 5 : 6);
        if (cat === "वृत्त आलेख") {
          var ps = erDiPick(ER_DI_PIE_SCENES);
          /* पाँच अलग-अलग हिस्से, योग ठीक 100 */
          var parts = null, tries = 0;
          while (!parts && tries++ < 200) {
            var cand = erDiShuffle([5, 10, 15, 20, 25, 30, 35, 40])
              .slice(0, 5);
            if (cand.reduce(function (a, b) { return a + b; }, 0) === 100)
              parts = cand;
          }
          if (!parts) parts = [10, 15, 20, 25, 30];
          return { cat: cat, title: ps.title, unit: "%",
            labels: ps.labels.slice(), values: erDiShuffle(parts) };
        }
        var sc = erDiPick(ER_DI_SCENES);
        var step = lvl === 0 ? 10 : 5;
        var base = lvl === 0 ? 20 : (lvl === 1 ? 30 : 45);
        var vals = [], guard = 0;
        while (vals.length < n && guard++ < 500) {
          var val = base + step * Math.floor(Math.random() * 13);
          if (vals.indexOf(val) === -1) vals.push(val);
        }
        /* औसत साफ़ आए, इसलिए योग n से विभाज्य रखो */
        var sum = vals.reduce(function (a, b) { return a + b; }, 0);
        var rem = sum % n;
        if (rem) {
          vals[n - 1] += (n - rem);
          if (vals.indexOf(vals[n - 1]) !== n - 1) vals[n - 1] += n;
        }
        return { cat: cat, title: sc.title, unit: sc.unit,
          labels: sc.labels.slice(0, n), values: vals };
      }
      function erDiNumOpts(ans, unit, stepHint) {
        var step = stepHint || Math.max(5, Math.round(Math.abs(ans) / 10 / 5) * 5);
        var cands = [ans, ans + step, ans - step, ans + 2 * step,
          ans - 2 * step, ans + Math.max(1, Math.round(step / 2))];
        var out = [];
        cands.forEach(function (c) {
          c = Math.round(c * 10) / 10;
          if (c > 0 && out.indexOf(c) === -1 && out.length < 4) out.push(c);
        });
        var extra = ans + 3 * step;
        while (out.length < 4) { out.push(extra); extra += step; }
        var strs = out.map(function (c) {
          return erDiFmt(c) + (unit ? " " + unit : "");
        });
        var shuffled = erDiShuffle(strs);
        return { opts: shuffled,
          ans: shuffled.indexOf(erDiFmt(ans) + (unit ? " " + unit : "")) };
      }
      function erDiQuestion(d, lvl) {
        var labels = d.labels, vals = d.values, n = vals.length;
        var sum = vals.reduce(function (a, b) { return a + b; }, 0);
        var maxI = vals.indexOf(Math.max.apply(null, vals));
        var minI = vals.indexOf(Math.min.apply(null, vals));
        var i1 = Math.floor(Math.random() * n);
        var i2 = (i1 + 1 + Math.floor(Math.random() * (n - 1))) % n;
        var types = lvl === 0
          ? ["max", "min", "total", "read", "diffMaxMin"]
          : (lvl === 1
            ? ["avg", "pairSum", "pairDiff", "share", "max", "total"]
            : ["growth", "aboveAvg", "shareDiff", "avg", "pairDiff", "share"]);
        var fresh = types.filter(function (t) {
          return erDiView.usedTypes.indexOf(t) === -1;
        });
        var type = erDiPick(fresh.length ? fresh : types);
        erDiView.usedTypes.push(type);
        var q = "", ans = 0, why = "", unit = d.unit, stepHint = 0;
        if (type === "max" || type === "min") {
          var idx = type === "max" ? maxI : minI;
          q = "सबसे " + (type === "max" ? "अधिक" : "कम") + " मान किसका है?";
          var others = erDiShuffle(labels.filter(function (l, li) {
            return li !== idx;
          })).slice(0, 3);
          var optsL = erDiShuffle([labels[idx]].concat(others));
          return { cat: d.cat, q: q, opts: optsL,
            ans: optsL.indexOf(labels[idx]),
            why: labels[idx] + " का मान " + erDiFmt(vals[idx]) + " " +
              unit + " है, जो सबसे " + (type === "max" ? "अधिक" : "कम") + " है।" };
        } else if (type === "total") {
          q = "सभी का कुल योग कितना है?";
          ans = sum;
          why = vals.join(" + ") + " = " + erDiFmt(sum) + " " + unit + "।";
        } else if (type === "read") {
          q = labels[i1] + " का मान कितना है?";
          ans = vals[i1]; stepHint = 10;
          why = "आँकड़े में " + labels[i1] + " का मान " +
            erDiFmt(vals[i1]) + " " + unit + " दिया है।";
        } else if (type === "diffMaxMin") {
          q = "सबसे अधिक और सबसे कम मान का अंतर कितना है?";
          ans = vals[maxI] - vals[minI];
          why = "सबसे अधिक " + labels[maxI] + " = " + erDiFmt(vals[maxI]) +
            ", सबसे कम " + labels[minI] + " = " + erDiFmt(vals[minI]) +
            "। अंतर = " + erDiFmt(vals[maxI]) + " − " + erDiFmt(vals[minI]) +
            " = " + erDiFmt(ans) + " " + unit + "।";
        } else if (type === "avg") {
          q = "सभी का औसत कितना है?";
          ans = sum / n;
          why = "कुल योग = " + erDiFmt(sum) + " " + unit + "। औसत = " +
            erDiFmt(sum) + " ÷ " + n + " = " + erDiFmt(ans) + " " + unit + "।";
        } else if (type === "pairSum") {
          q = labels[i1] + " और " + labels[i2] + " का कुल योग कितना है?";
          ans = vals[i1] + vals[i2];
          why = labels[i1] + " = " + erDiFmt(vals[i1]) + ", " + labels[i2] +
            " = " + erDiFmt(vals[i2]) + "। योग = " + erDiFmt(vals[i1]) +
            " + " + erDiFmt(vals[i2]) + " = " + erDiFmt(ans) + " " + unit + "।";
        } else if (type === "pairDiff") {
          var big = vals[i1] > vals[i2] ? i1 : i2;
          var small = big === i1 ? i2 : i1;
          q = labels[big] + " का मान " + labels[small] +
            " से कितना अधिक है?";
          ans = vals[big] - vals[small];
          why = labels[big] + " = " + erDiFmt(vals[big]) + ", " +
            labels[small] + " = " + erDiFmt(vals[small]) + "। अंतर = " +
            erDiFmt(vals[big]) + " − " + erDiFmt(vals[small]) + " = " +
            erDiFmt(ans) + " " + unit + "।";
        } else if (type === "share") {
          q = labels[i1] + " का हिस्सा कुल का कितना प्रतिशत है?";
          ans = Math.round(vals[i1] * 1000 / sum) / 10;
          unit = "%"; stepHint = 5;
          why = labels[i1] + " = " + erDiFmt(vals[i1]) + ", कुल = " +
            erDiFmt(sum) + "। हिस्सा = " + erDiFmt(vals[i1]) + " ÷ " +
            erDiFmt(sum) + " × 100 = " + erDiFmt(ans) + "%।";
        } else if (type === "growth") {
          var first = vals[0], last = vals[n - 1];
          q = labels[0] + " से " + labels[n - 1] +
            " तक मान में कितने प्रतिशत का परिवर्तन हुआ?";
          ans = Math.round(Math.abs(last - first) * 1000 / first) / 10;
          unit = "%"; stepHint = 5;
          why = labels[0] + " = " + erDiFmt(first) + ", " + labels[n - 1] +
            " = " + erDiFmt(last) + "। परिवर्तन = " +
            erDiFmt(Math.abs(last - first)) + " ÷ " + erDiFmt(first) +
            " × 100 = " + erDiFmt(ans) + "% (" +
            (last >= first ? "वृद्धि" : "कमी") + ")।";
        } else if (type === "aboveAvg") {
          var avg = sum / n;
          ans = vals.filter(function (x) { return x > avg; }).length;
          q = "कितने मान औसत से अधिक हैं?";
          unit = ""; stepHint = 1;
          why = "औसत = " + erDiFmt(sum) + " ÷ " + n + " = " +
            erDiFmt(avg) + " " + d.unit + "। इससे अधिक मान " +
            erDiFmt(ans) + " हैं।";
        } else { /* shareDiff */
          var dShare = Math.abs(vals[maxI] - vals[minI]) * 100 / sum;
          q = "सबसे अधिक और सबसे कम हिस्से का अंतर कुल का कितना प्रतिशत है?";
          ans = Math.round(dShare * 10) / 10;
          unit = "%"; stepHint = 5;
          why = "सबसे अधिक " + labels[maxI] + " = " + erDiFmt(vals[maxI]) +
            ", सबसे कम " + labels[minI] + " = " + erDiFmt(vals[minI]) +
            ", कुल = " + erDiFmt(sum) + "। अंतर का प्रतिशत = (" +
            erDiFmt(vals[maxI]) + " − " + erDiFmt(vals[minI]) + ") ÷ " +
            erDiFmt(sum) + " × 100 = " + erDiFmt(ans) + "%।";
        }
        var made = erDiNumOpts(ans, unit, stepHint);
        return { cat: d.cat, q: q, opts: made.opts, ans: made.ans, why: why };
      }
      function erDiNewQuestion() {
        var v = erDiView;
        var lvl = ER_DI_LEVELS.indexOf(v.level);
        if (!v.data || v.setDone >= 5) {
          var cat = v.cat === "मिश्रित"
            ? erDiPick(ER_DI_CATS.slice(0, 4)) : v.cat;
          v.data = erDiMakeData(cat, lvl);
          v.setDone = 0;
          v.usedTypes = [];
        }
        v.setDone++;
        v.q = erDiQuestion(v.data, lvl);
        v.q.setNo = v.setDone;
        v.picked = -1;
      }
      function erDiVisualHtml(d) {
        var head = '<p style="margin:0 0 8px"><b>' + esc(d.title) +
          "</b> (" + esc(d.unit) + ")</p>";
        if (d.cat === "तालिका") {
          var rows = d.labels.map(function (l, i) {
            return "<tr><td style=\"padding:6px 12px;border:1px solid var(--line)\">" +
              esc(l) + "</td><td class=\"num\" style=\"padding:6px 12px;border:1px solid var(--line);text-align:right\"><b>" +
              erDiFmt(d.values[i]) + "</b></td></tr>";
          }).join("");
          return head + '<table style="border-collapse:collapse;min-width:min(340px,100%)">' +
            rows + "</table>";
        }
        if (d.cat === "स्तंभ आलेख") {
          var max = Math.max.apply(null, d.values);
          var bars = d.labels.map(function (l, i) {
            var h = Math.max(8, Math.round(d.values[i] * 100 / max));
            return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-width:0">' +
              '<b class="num" style="font-size:13px">' + erDiFmt(d.values[i]) + "</b>" +
              '<div style="width:70%;height:' + h + '%;min-height:10px;background:var(--primary,#2563eb);border-radius:6px 6px 0 0"></div>' +
              '<span style="font-size:12.5px;text-align:center;word-break:break-word">' +
              esc(l) + "</span></div>";
          }).join("");
          return head + '<div style="display:flex;gap:8px;height:190px;align-items:stretch">' +
            bars + "</div>";
        }
        if (d.cat === "वृत्त आलेख") {
          var colors = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];
          var acc = 0, stops = [];
          d.values.forEach(function (val, i) {
            stops.push(colors[i % colors.length] + " " + acc + "% " +
              (acc + val) + "%");
            acc += val;
          });
          var legend = d.labels.map(function (l, i) {
            return '<div style="display:flex;gap:8px;align-items:center">' +
              '<span style="width:14px;height:14px;border-radius:4px;background:' +
              colors[i % colors.length] + '"></span>' + esc(l) +
              ' — <b class="num">' + erDiFmt(d.values[i]) + "%</b></div>";
          }).join("");
          return head + '<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">' +
            '<div role="img" aria-label="वृत्त आलेख" style="width:170px;height:170px;border-radius:50%;background:conic-gradient(' +
            stops.join(", ") + ')"></div><div style="display:flex;flex-direction:column;gap:6px">' +
            legend + "</div></div>";
        }
        /* रेखा आलेख */
        var w = 560, hgt = 200, pad = 34;
        var mx = Math.max.apply(null, d.values);
        var mn = Math.min.apply(null, d.values);
        var span = Math.max(10, mx - mn);
        var pts = d.values.map(function (val, i) {
          var x = pad + i * (w - 2 * pad) / Math.max(1, d.values.length - 1);
          var y = 24 + (mx - val) * (hgt - 70) / span;
          return { x: Math.round(x), y: Math.round(y), val: val, l: d.labels[i] };
        });
        var line = pts.map(function (p) { return p.x + "," + p.y; }).join(" ");
        var dots = pts.map(function (p) {
          return '<circle cx="' + p.x + '" cy="' + p.y + '" r="5" fill="#2563eb"></circle>' +
            '<text x="' + p.x + '" y="' + (p.y - 10) +
            '" text-anchor="middle" font-size="13" font-weight="700">' +
            erDiFmt(p.val) + "</text>" +
            '<text x="' + p.x + '" y="' + (hgt - 8) +
            '" text-anchor="middle" font-size="12.5">' + esc(p.l) + "</text>";
        }).join("");
        return head + '<svg viewBox="0 0 ' + w + " " + hgt +
          '" role="img" aria-label="रेखा आलेख" style="width:100%;max-width:560px;height:auto">' +
          '<polyline points="' + line +
          '" fill="none" stroke="#2563eb" stroke-width="3"></polyline>' +
          dots + "</svg>";
      }
      function erDiChip(group, value, label, active) {
        return '<button type="button" class="er-sf-chip' + (active ? " active" : "") +
          '" data-di-chip="' + group + ":" + value + '" aria-pressed="' +
          (active ? "true" : "false") + '">' + label + "</button>";
      }
      function erDiTimeText(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ":" + (s < 10 ? "0" : "") + s;
      }
      function erDiStopTimer() {
        if (erDiView.timer) {
          clearInterval(erDiView.timer);
          erDiView.timer = null;
        }
      }
      function erDiAnswered() {
        var v = erDiView;
        return v.score + v.wrong + v.skipped;
      }
      function erDiAcc() {
        var v = erDiView, done = v.score + v.wrong;
        return done ? Math.round(v.score * 100 / done) : 0;
      }
      function erDiFinish() {
        var v = erDiView;
        if (!v.running) return;
        v.running = false;
        v.finished = true;
        erDiStopTimer();
        v.secs = Math.max(1, Math.round((Date.now() - v.startedAt) / 1000));
        if (v.dur) v.secs = Math.min(v.dur, v.secs);
        if (!v.saved && erDiAnswered() > 0) {
          v.saved = true;
          var all = erDiLoad("erDiBest", {});
          var key = v.cat + "|" + v.level + "|" + v.dur;
          if (!all[key] || v.score > all[key].score)
            all[key] = { score: v.score, acc: erDiAcc() };
          erDiSave("erDiBest", all);
          var hist = erDiLoad("erDiHist", []);
          hist.unshift({ cat: v.cat, level: v.level, dur: v.dur,
            score: v.score, wrong: v.wrong, skipped: v.skipped,
            acc: erDiAcc() });
          erDiSave("erDiHist", hist.slice(0, 20));
        }
        renderDi(true);
      }
      function renderDi(keepScroll) {
        erSaveView({ v: "di" });
        if (!erRequireLogin(function () { renderDi(); })) return;
        clearLastResult();
        setPlayerMode(false);
        setInstrMode(false);
        var y = keepScroll ? window.scrollY : 0;
        var v = erDiView;
        var head = '<p><button class="btn btn-ghost" type="button" data-di-back>← वापस जाएँ</button></p>' +
          '<section class="tb-card" aria-label="आँकड़ा-विश्लेषण अभ्यास">' +
          "<h2>आँकड़ा-विश्लेषण अभ्यास (Data Interpretation)</h2>";
        var body = "";
        if (v.running && v.q) {
          var left = v.dur
            ? Math.max(0, Math.ceil((v.endsAt - Date.now()) / 1000)) : 0;
          var opts = v.q.opts.map(function (o, i) {
            var cls = "btn btn-ghost er-reason-opt";
            var mark = "";
            if (v.picked !== -1 && i === v.q.ans) { cls += " right"; mark = " ✓"; }
            else if (v.picked === i) { cls += " wrong"; mark = " ✗"; }
            return '<button type="button" class="' + cls +
              '" data-di-opt="' + i + '"' +
              (v.picked !== -1 ? " disabled" : "") + ">" +
              esc(o) + mark + "</button>";
          }).join("");
          body = '<div class="er-reason-stat">' +
            "<span>" + esc(v.q.cat) + " · " + esc(v.level) +
            ' · ' + _T("समूह सवाल", "Set question") + ' <b class="num">' + v.q.setNo + "/5</b></span>" +
            (v.dur ? '<span>समय: <b class="num" id="er-di-time">' +
              erDiTimeText(left) + "</b></span>" : "") +
            '<span>सही: <b class="num">' + v.score + "</b></span>" +
            '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
            '<span>छोड़े: <b class="num">' + v.skipped + "</b></span></div>" +
            '<div class="er-practice-content" style="margin:14px 0">' + erDiVisualHtml(v.data) + "</div>" +
            '<p class="er-reason-q er-practice-content">' + esc(v.q.q) + "</p>" +
            '<div class="er-reason-opts er-practice-content">' + opts + "</div>" +
            (v.picked === -1
              ? '<p><button class="btn btn-ghost" type="button" data-di-skip>सवाल छोड़ो</button> ' +
                '<button class="btn btn-ghost" type="button" data-di-stop>अभ्यास बंद करो</button></p>'
              : "<p><b>" + (v.picked === v.q.ans
                  ? "सही जवाब ✓"
                  : (v.picked === -2 ? "सवाल छोड़ा — सही जवाब ऊपर हरे रंग में है"
                                     : "गलत — सही जवाब ऊपर हरे रंग में है")) +
                "</b></p>" +
                '<div class="er-reason-why"><b>' + _T("व्याख्या:", "Explanation:") + '</b> <span class="er-practice-content">' + esc(v.q.why) + "</span></div>" +
                '<p><button class="btn btn-primary" type="button" data-di-next>अगला सवाल</button> ' +
                '<button class="btn btn-ghost" type="button" data-di-stop>अभ्यास बंद करो</button></p>');
        } else {
          var all = erDiLoad("erDiBest", {});
          var best = all[v.cat + "|" + v.level + "|" + v.dur] || null;
          var hist = erDiLoad("erDiHist", []);
          var catChips = ER_DI_CATS.map(function (c) {
            return erDiChip("cat", c, esc(c), v.cat === c);
          }).join("");
          var levelChips = ER_DI_LEVELS.map(function (c) {
            return erDiChip("level", c, esc(c), v.level === c);
          }).join("");
          var durChips = [[120, "2 मिनट"], [300, "5 मिनट"], [600, "10 मिनट"],
            [0, "बिना समय"]].map(function (d) {
              return erDiChip("dur", d[0], d[1], v.dur === d[0]);
            }).join("");
          var perMin = v.secs
            ? Math.round(v.score * 600 / v.secs) / 10 : 0;
          var breakdown = "";
          if (v.finished) {
            var rows = Object.keys(v.byCat).map(function (c) {
              var b = v.byCat[c];
              return "<li>" + esc(c) + ' — सही <span class="num">' + b.ok +
                '</span> / कुल <span class="num">' + b.total + "</span></li>";
            }).join("");
            if (rows) breakdown = "<h3>" + _T("आलेख के अनुसार", "By chart type") + "</h3>" +
              '<ul class="er-reason-hist">' + rows + "</ul>";
          }
          body = (v.finished
            ? "<p><b>अभ्यास पूरा ✓</b></p>" +
              '<div class="er-reason-stat">' +
              '<span>सही: <b class="num">' + v.score + "</b></span>" +
              '<span>गलत: <b class="num">' + v.wrong + "</b></span>" +
              '<span>छोड़े: <b class="num">' + v.skipped + "</b></span>" +
              '<span>शुद्धता: <b class="num">' + erDiAcc() + "%</b></span>" +
              '<span>सही प्रति मिनट: <b class="num">' + perMin + "</b></span></div>" +
              breakdown
            : "<p>" + _T("तालिका, स्तंभ, वृत्त और रेखा आलेख पढ़कर गणना करो। एक ही आँकड़े पर 5 सवालों का समूह आएगा, हर सवाल के बाद पूरी गणना दिखेगी।", "Read tables, bar, pie and line charts and calculate. Each set has 5 questions on the same data, with the full working after every question.") + "</p>") +
            (best
              ? '<p>इस चुनाव में सर्वश्रेष्ठ: <b><span class="num">' + best.score +
                " सही</span></b> · शुद्धता <span class=\"num\">" + best.acc + "%</span></p>"
              : "") +
            '<div class="er-sf-row">' + catChips + "</div>" +
            '<div class="er-sf-row">' + levelChips + "</div>" +
            '<div class="er-sf-row">' + durChips + "</div>" +
            '<p><button class="btn btn-primary" type="button" data-di-start>' +
            (v.finished ? "फिर से शुरू करो" : "अभ्यास शुरू करो") + "</button></p>" +
            (hist.length
              ? "<h3>पिछले अभ्यास</h3><ul class=\"er-reason-hist\">" +
                hist.slice(0, 5).map(function (h) {
                  return "<li>" + esc(h.cat) + " · " + esc(h.level) +
                    ' · सही <span class="num">' + h.score + "</span>" +
                    ' · शुद्धता <span class="num">' + h.acc + "%</span></li>";
                }).join("") + "</ul>"
              : "");
        }
        app.innerHTML = '<div class="wrap" style="max-width:980px;margin:0 auto;padding:16px">' +
          head + body + "</section></div>";
        window.scrollTo(0, y);
        erDiStopTimer();
        if (v.running && v.dur) {
          v.timer = setInterval(function () {
            var left = Math.max(0,
              Math.ceil((v.endsAt - Date.now()) / 1000));
            var el = document.getElementById("er-di-time");
            if (el) el.textContent = erDiTimeText(left);
            if (left <= 0) erDiFinish();
          }, 500);
        }
      }
      function erDiStart() {
        var v = erDiView;
        v.running = true;
        v.finished = false;
        v.score = 0; v.wrong = 0; v.skipped = 0; v.byCat = {};
        v.saved = false; v.secs = 0;
        v.data = null; v.setDone = 0; v.usedTypes = [];
        v.startedAt = Date.now();
        v.endsAt = Date.now() + v.dur * 1000;
        erDiNewQuestion();
        renderDi();
      }
      function erDiRecord(ok) {
        var v = erDiView;
        if (!v.byCat[v.q.cat]) v.byCat[v.q.cat] = { ok: 0, total: 0 };
        v.byCat[v.q.cat].total++;
        if (ok) v.byCat[v.q.cat].ok++;
      }
