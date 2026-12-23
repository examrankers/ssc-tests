/* ExamRankers khoj + chhantai (13 Dec 2026 speed split).
   Homepage ki khoj (search) aur filter ka poora code pehle
   app.js mein tha aur har page par parse hota tha, jabki ye
   sirf homepage render ke baad chahiye. Ab ye file homepage
   render ke baad lazy load hoti hai (erLoadHomeSearch) aur
   asli function app.js ke stub ki jagah le lete hain; test
   page par ye code aata hi nahi.
   Naya khoj/filter sudhaar yahin karo, app.js mein nahi. */
      /* खोज छँटाई (11 Dec 2026): साल, स्थिति, भाषा, प्रकार और क्रम —
         सब असली डेटा से; स्थिति अपने attempts/progress से। */
      var ER_SF = 1;
      var ER_SF2 = 1;
      var erSf = { year: "all", cat: "all", exam: "all", dur: "all", qty: "all", status: "all", lang: "all", type: "all", pace: "all", sort: "default" };
      function erSfActive() {
        return erSf.year !== "all" || erSf.cat !== "all" || erSf.exam !== "all" || erSf.dur !== "all" || erSf.qty !== "all" || erSf.status !== "all" ||
          erSf.lang !== "all" || erSf.type !== "all" || erSf.pace !== "all" || erSf.sort !== "default";
      }
      function erSfReset() {
        erSf = { year: "all", cat: "all", exam: "all", dur: "all", qty: "all", status: "all", lang: "all", type: "all", pace: "all", sort: "default" };
        erSfSync();
      }
      function erSfSync() {
        document.querySelectorAll("[data-sf]").forEach(function (b) {
          var p = (b.getAttribute("data-sf") || "").split(":");
          var on = erSf[p[0]] === p[1];
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        var clr = document.querySelector("[data-sf-clear]");
        if (clr) clr.hidden = !erSfActive();
        /* Chuna hua naam ke paas saaf dikhe */
        document.querySelectorAll("[data-sf-sel]").forEach(
          function (selEl) {
            var g = selEl.getAttribute("data-sf-sel");
            var chip = document.querySelector(
              '[data-sf="' + g + ":" + erSf[g] + '"]');
            if (!chip) return;
            var clone = chip.cloneNode(true);
            clone.querySelectorAll("small").forEach(
              function (sm) { sm.remove(); });
            selEl.textContent = clone.textContent.trim();
            var accEl = selEl.closest("[data-sf-acc]");
            if (accEl) accEl.classList.toggle("has-sel",
              g === "sort" ? erSf.sort !== "default"
                           : erSf[g] !== "all");
          });
      }
      function erSfChip(group, value, label) {
        return '<button type="button" class="er-sf-chip" data-sf="' + group + ":" + value +
          '" aria-pressed="false">' + label + "</button>";
      }
      function erCatOfExam(key) {
        for (var i = 0; i < EXAM_CATALOG.length; i++)
          for (var j = 0; j < EXAM_CATALOG[i].exams.length; j++)
            if (EXAM_CATALOG[i].exams[j].key === key) return EXAM_CATALOG[i].cat;
        return "other";
      }
      function erSfDurBucket(m) { return m <= 30 ? "d30" : m <= 60 ? "d60" : m <= 120 ? "d120" : "d121"; }
      function erSfQtyBucket(q) { return q <= 25 ? "q25" : q <= 50 ? "q50" : q <= 100 ? "q100" : "q101"; }
      /* गति: asal second/sawaal (12 Dec 2026) */
      function erSfPaceSec(min, q) { return q > 0 ? (min || 10) * 60 / q : 999; }
      function erSfPaceBucket(min, q) { var s = erSfPaceSec(min, q); return s < 40 ? "p40" : s < 60 ? "p60" : "p61"; }
      var erSfMoreOpen = false;
      function erSfIsPyq(c) { return erIsPyq(c); }
      function erSfExtraActive() {
        return erSf.dur !== "all" || erSf.qty !== "all" ||
          erSf.pace !== "all" || erSf.status !== "all" ||
          erSf.lang !== "all" || erSf.type !== "all";
      }
      var erSfOpenGroup = null;
      /* Filter labels seedha chuni bhasha mein (13 Dec 2026):
         English mode mein Hindi label banta hi nahi, isliye
         translator se ladai aur bacha-Hindi chip dono khatm.
         Hindi mode ke shabd bilkul waise hi. */
      function erSfEn() {
        return window.erUiLangPref === "en";
      }
      function erSfL(hi, en) { return erSfEn() ? en : hi; }
      var erSfRowsCache = {};
      function erSfRowsHtml(scope) {
        var _ck = scope + "|" + (erSfEn() ? "en" : "hi") + "|" +
          erFavLoad().length + "|" + (erSfOpenGroup || "");
        if (erSfRowsCache[_ck]) return erSfRowsCache[_ck];
        var _html = erSfRowsHtmlBuild(scope);
        erSfRowsCache[_ck] = _html;
        return _html;
      }
      function erSfRowsHtmlBuild(scope) {
        /* Ginati keval isi page ke tests ki (12 Dec 2026): PYQ
           page par 384 asal paper, search par kul tests.
           Keval naam dikhte hain; click par andar ke options
           khulte hain, baaki band (accordion). */
        var list = scope === "papers"
          ? CATEGORIES.filter(erSfIsPyq) : CATEGORIES;
        var counts = {}, catCounts = {}, durCounts = {},
            qtyCounts = {}, paceCounts = {};
        list.forEach(function (c) {
          var y = paperYear(c);
          if (y) counts[y] = (counts[y] || 0) + 1;
          var ck = erCatOfExam(examKeyOf(c.id));
          catCounts[ck] = (catCounts[ck] || 0) + 1;
          var dk = erSfDurBucket(c.minutes || 10);
          durCounts[dk] = (durCounts[dk] || 0) + 1;
          var qk = erSfQtyBucket((c.questions || []).length);
          qtyCounts[qk] = (qtyCounts[qk] || 0) + 1;
          var pk = erSfPaceBucket(c.minutes || 10,
            (c.questions || []).length);
          paceCounts[pk] = (paceCounts[pk] || 0) + 1;
        });
        var years = Object.keys(counts).sort(function (a, b) {
          return b - a;
        });
        function cnt(map, k) {
          return '<small class="num">' + (map[k] || 0) + "</small>";
        }
        function acc(group, label, sel, chips) {
          var open = erSfOpenGroup === group;
          var active = group === "sort"
            ? erSf.sort !== "default" : erSf[group] !== "all";
          return '<div class="er-sf-acc' + (open ? " open" : "") +
            (active ? " has-sel" : "") + '" data-sf-acc="' + group +
            '"><button type="button" class="er-sf-head" ' +
            'data-sf-head="' + group + '" aria-expanded="' +
            (open ? "true" : "false") + '">' +
            '<span class="er-sf-label">' + label + "</span>" +
            '<span class="er-sf-sel" data-sf-sel="' + group + '">' +
            sel + "</span>" +
            '<span class="er-sf-chev" aria-hidden="true">' +
            "\u25be</span></button>" +
            '<div class="er-sf-panel" data-sf-panel="' + group +
            '"' + (open ? "" : " hidden") + ">" + chips +
            "</div></div>";
        }
        var catLabels = [["ssc", "SSC"], ["railway", "Railway"],
          ["yct", erSfL("\u0935\u093f\u0937\u092f\u0935\u093e\u0930", "Subject-wise")],
          ["defence", "Defence"], ["banking", "Banking"],
          ["state", "BPSC"],
          ["other", erSfL("\u0905\u0928\u094d\u092f", "Other")]];
        var favIds = {};
        erFavLoad().forEach(function (id) { favIds[id] = 1; });
        var favN = list.filter(function (c) {
          return favIds[c.id];
        }).length;
        var durChips = [["d30", erSfL("30 \u092e\u093f\u0928\u091f \u0924\u0915", "Up to 30 mins")],
            ["d60", erSfL("31\u201360 \u092e\u093f\u0928\u091f", "31\u201360 mins")],
            ["d120", erSfL("61\u2013120 \u092e\u093f\u0928\u091f", "61\u2013120 mins")],
            ["d121", erSfL("120 \u092e\u093f\u0928\u091f \u0938\u0947 \u091c\u093c\u094d\u092f\u093e\u0926\u093e", "Over 120 mins")]]
          .filter(function (x) { return durCounts[x[0]]; })
          .map(function (x) {
            return erSfChip("dur", x[0], x[1] + cnt(durCounts, x[0]));
          }).join("");
        var qtyChips = [["q25", erSfL("25 \u0924\u0915", "Up to 25")],
            ["q50", "26\u201350"], ["q100", "51\u2013100"],
            ["q101", erSfL("100 \u0938\u0947 \u091c\u093c\u094d\u092f\u093e\u0926\u093e", "Over 100")]]
          .filter(function (x) { return qtyCounts[x[0]]; })
          .map(function (x) {
            return erSfChip("qty", x[0], x[1] + cnt(qtyCounts, x[0]));
          }).join("");
        var paceChips = [
            ["p61", erSfL("\u0906\u0930\u093e\u092e\u0926\u093e\u092f\u0915 \u00b7 60 \u0938\u0947\u0915\u0902\u0921/\u0938\u0935\u093e\u0932 \u0938\u0947 \u091c\u093c\u094d\u092f\u093e\u0926\u093e", "Relaxed \u00b7 over 60 sec/question")],
            ["p60", erSfL("\u0924\u0947\u091c\u093c \u00b7 40\u201359 \u0938\u0947\u0915\u0902\u0921/\u0938\u0935\u093e\u0932", "Fast \u00b7 40\u201359 sec/question")],
            ["p40", erSfL("\u092c\u0939\u0941\u0924 \u0924\u0947\u091c\u093c \u00b7 40 \u0938\u0947\u0915\u0902\u0921/\u0938\u0935\u093e\u0932 \u0938\u0947 \u0915\u092e", "Very fast \u00b7 under 40 sec/question")]]
          .filter(function (x) { return paceCounts[x[0]]; })
          .map(function (x) {
            return erSfChip("pace", x[0],
              x[1] + cnt(paceCounts, x[0]));
          }).join("");
        var S = erSfEn() ? {
          all: "All",
          allYear: "All years",
          allPace: "All paces",
          defSort: "Default order"
        } : {
          all: "\u0938\u092d\u0940",
          allYear: "\u0938\u092d\u0940 \u0938\u093e\u0932",
          allPace: "\u0938\u092d\u0940 \u0917\u0924\u093f",
          defSort: "\u0938\u093e\u092e\u093e\u0928\u094d\u092f \u0915\u094d\u0930\u092e"
        };
        return acc("year", erSfL("\u0938\u093e\u0932", "Year"), S.allYear,
            erSfChip("year", "all", S.allYear) +
            years.map(function (y) {
              return erSfChip("year", y,
                '<span class="num">' + y + '</span>' +
                '<small class="num">' + counts[y] + "</small>");
            }).join("")) +
          (scope === "papers"
            ? acc("exam", erSfL("\u092a\u0930\u0940\u0915\u094d\u0937\u093e", "Exam"), S.all,
                erSfChip("exam", "all", S.all) +
                (function () {
                  var ec = {};
                  list.forEach(function (c) {
                    var k = examKeyOf(c.id); ec[k] = (ec[k] || 0) + 1;
                  });
                  var out = [];
                  EXAM_CATALOG.forEach(function (cat) {
                    cat.exams.forEach(function (def) {
                      if (ec[def.key]) out.push([def.key, def.title, ec[def.key]]);
                    });
                  });
                  out.sort(function (a, b) { return b[2] - a[2]; });
                  return out.map(function (x) {
                    return erSfChip("exam", x[0],
                      x[1] + '<small class="num">' + x[2] + "</small>");
                  }).join("");
                })())
            : acc("cat", erSfL("\u092a\u0930\u0940\u0915\u094d\u0937\u093e", "Exam"), S.all,
                erSfChip("cat", "all", S.all) +
                catLabels.filter(function (x) {
                  return catCounts[x[0]];
                }).map(function (x) {
                  return erSfChip("cat", x[0],
                    x[1] + cnt(catCounts, x[0]));
                }).join(""))) +
          (durChips ? acc("dur", erSfL("\u0938\u092e\u092f", "Time"), S.all,
            erSfChip("dur", "all", S.all) + durChips) : "") +
          (qtyChips ? acc("qty", erSfL("\u0938\u0935\u093e\u0932", "Questions"), S.all,
            erSfChip("qty", "all", S.all) + qtyChips) : "") +
          (scope !== "papers" && paceChips ? acc("pace", erSfL("\u0917\u0924\u093f", "Pace"), S.allPace,
            erSfChip("pace", "all", S.allPace) + paceChips) : "") +
          acc("status", erSfL("\u0938\u094d\u0925\u093f\u0924\u093f", "Status"), S.all,
            erSfChip("status", "all", S.all) +
            erSfChip("status", "todo",
              erSfL("\u092c\u093e\u0915\u0940", "To do")) +
            erSfChip("status", "done",
              erSfL("\u0915\u093f\u090f \u0939\u0941\u090f", "Done")) +
            erSfChip("status", "resume",
              erSfL("\u0905\u0927\u0942\u0930\u0947", "In progress")) +
            erSfChip("status", "fav",
              erSfL("\u2605 \u092a\u0938\u0902\u0926\u0940\u0926\u093e", "\u2605 Favourites") +
              '<small class="num">' + favN + "</small>")) +
          acc("lang", erSfL("\u092d\u093e\u0937\u093e", "Language"), S.all,
            erSfChip("lang", "all", S.all) +
            erSfChip("lang", "both",
              "\u0939\u093f\u0902\u0926\u0940 + English") +
            erSfChip("lang", "hi",
              erSfL("\u0915\u0947\u0935\u0932 \u0939\u093f\u0902\u0926\u0940", "Hindi only")) +
            erSfChip("lang", "en", "English only")) +
          (scope === "papers" ? "" :
            acc("type", erSfL("\u092a\u094d\u0930\u0915\u093e\u0930", "Type"), S.all,
            erSfChip("type", "all", S.all) +
            erSfChip("type", "original", "ORIGINAL PAPER") +
            erSfChip("type", "practice", "PRACTICE") +
            erSfChip("type", "chapter", "CHAPTER TEST") +
            erSfChip("type", "mock", "MOCK TEST") +
            erSfChip("type", "memory", "MEMORY-BASED"))) +
          acc("sort", erSfL("\u0915\u094d\u0930\u092e", "Order"), S.defSort,
            erSfChip("sort", "default", S.defSort) +
            erSfChip("sort", "year-desc",
              erSfL("\u0928\u092f\u093e \u0938\u093e\u0932 \u092a\u0939\u0932\u0947", "Newest year first")) +
            erSfChip("sort", "year-asc",
              erSfL("\u092a\u0941\u0930\u093e\u0928\u093e \u0938\u093e\u0932 \u092a\u0939\u0932\u0947", "Oldest year first")) +
            erSfChip("sort", "q-asc",
              erSfL("\u0915\u092e \u0938\u0935\u093e\u0932", "Fewest questions")) +
            erSfChip("sort", "q-desc",
              erSfL("\u091c\u093c\u094d\u092f\u093e\u0926\u093e \u0938\u0935\u093e\u0932", "Most questions")) +
            erSfChip("sort", "min-asc",
              erSfL("\u0915\u092e \u0938\u092e\u092f", "Shortest time")) +
            erSfChip("sort", "pace-asc",
              erSfL("\u0924\u0947\u091c\u093c \u0917\u0924\u093f \u092a\u0939\u0932\u0947", "Fastest pace first")) +
            erSfChip("sort", "pace-desc",
              erSfL("\u0906\u0930\u093e\u092e\u0926\u093e\u092f\u0915 \u0917\u0924\u093f \u092a\u0939\u0932\u0947", "Relaxed pace first"))) +
          '<div class="er-sf-foot">' +
          '<button type="button" class="er-sf-chip er-sf-clear" ' +
          'data-sf-clear hidden>' +
          erSfL("\u091b\u0901\u091f\u093e\u0908 \u0938\u093e\u092b\u093c \u0915\u0930\u0947\u0902", "Clear filters") +
          "</button></div>";
      }
      function erSfBarHtml() {
        var scope = (showAllPapers || erSideOnly === "papers")
          ? "papers" : "all";
        return '<section class="er-sf" id="er-sf" ' +
          'aria-label="Filter tests" data-sf-scope="' + scope +
          '" hidden>' + erSfRowsHtml(scope) + "</section>";
      }
      function erSfBind() {
        app.querySelectorAll("[data-sf-head]").forEach(function (h) {
          h.addEventListener("click", function () {
            var g = h.getAttribute("data-sf-head");
            erSfOpenGroup = erSfOpenGroup === g ? null : g;
            app.querySelectorAll("[data-sf-acc]").forEach(
              function (accEl) {
                var on = accEl.getAttribute("data-sf-acc") ===
                  erSfOpenGroup;
                accEl.classList.toggle("open", on);
                var panel = accEl.querySelector("[data-sf-panel]");
                if (panel) panel.hidden = !on;
                var head = accEl.querySelector("[data-sf-head]");
                if (head) head.setAttribute("aria-expanded",
                  on ? "true" : "false");
              });
          });
        });
        app.querySelectorAll("[data-sf]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = (b.getAttribute("data-sf") || "").split(":");
            if (p.length === 2) {
              erSf[p[0]] = p[1];
              applyHomeSearch();
            }
          });
        });
        var sfClearBtn = app.querySelector("[data-sf-clear]");
        if (sfClearBtn) sfClearBtn.addEventListener("click",
          function () { erSfReset(); applyHomeSearch(); });
      }
      /* Card cap (13 Dec 2026): PYQ/search mein saare 1,812 card
         ek saath DOM mein dikhane se kamzor phone par khoj ka har
         akshar 0.5-1.9 second atak raha tha (87 hazaar DOM node).
         Ab ek baar mein 60 card dikhte hain; neeche pahunchne par
         aur 120 apne aap jud jaate hain ("aur dikhao" button bhi
         hai). Ginati (search-count) kul mile test ki hi rehti hai,
         koi test chhupta nahi — sirf dikhna tukdon mein hota hai. */
      var erCardCap = 60, erCapSig = "", erLastSort = null,
          erMoreIO = null, erMoreBusy = false;
      function erMoreWrap() {
        var testSec = document.getElementById("test-sections");
        if (!testSec) return null;
        var wrap = document.getElementById("er-more-wrap");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "er-more-wrap";
          wrap.style.cssText = "text-align:center;padding:18px 12px 26px";
          wrap.innerHTML = '<button type="button" class="btn btn-primary" id="er-more-btn"></button>';
          testSec.appendChild(wrap);
          wrap.querySelector("#er-more-btn").addEventListener("click", function () {
            erCardCap += 120;
            applyHomeSearch();
          });
          /* page baad mein lamba ho jaye (neeche ke card judne se)
             to scroll par bhi jaanch — button paas aate hi aur card */
          window.addEventListener("scroll", function () {
            if (wrap.hidden || erMoreBusy) return;
            if (wrap.getBoundingClientRect().top <
                window.innerHeight + 900) {
              erMoreBusy = true;
              erCardCap += 120;
              applyHomeSearch();
              setTimeout(function () { erMoreBusy = false; }, 350);
            }
          }, { passive: true });
          if ("IntersectionObserver" in window) {
            erMoreIO = new IntersectionObserver(function (entries) {
              if (entries.some(function (e) {
                    return e.isIntersecting ||
                      e.boundingClientRect.top < window.innerHeight + 900;
                  }) &&
                  !erMoreBusy && !wrap.hidden) {
                erMoreBusy = true;
                erCardCap += 120;
                applyHomeSearch();
                setTimeout(function () { erMoreBusy = false; }, 350);
              }
            }, { rootMargin: "900px" });
          }
        } else if (wrap.parentNode !== testSec) {
          testSec.appendChild(wrap);
        }
        return wrap;
      }
      /* Card cache (13 Dec 2026): har akshar par 1,812 card ke
         10-10 attribute padhne se khoj atakti thi. Pehli baar
         soochi + attribute yaad kar lo; fav/done/resume taaza
         attribute se hi padhte hain (woh badal sakte hain).
         Card dobara banein (renderHome) to cache apne aap naya. */
      var erCardCache = null;
      function erCards() {
        if (erCardCache && erCardCache.length &&
            erCardCache[0].el.isConnected) return erCardCache;
        erCardCache = [];
        app.querySelectorAll(".cat-card[data-search]").forEach(function (card) {
          erCardCache.push({
            el: card,
            hay: card.getAttribute("data-search") || "",
            pyq: card.getAttribute("data-pyq"),
            year: card.getAttribute("data-sf-year"),
            cat: card.getAttribute("data-sf-cat"),
            exam: card.getAttribute("data-sf-exam"),
            min: +card.getAttribute("data-sf-min") || 10,
            q: +card.getAttribute("data-sf-q") || 0,
            lang: card.getAttribute("data-sf-lang"),
            type: card.getAttribute("data-sf-type"),
            yg: card.getAttribute("data-yg"),
            blk: card.closest(".exam-block"),
            sec: card.closest(".cat-block")
          });
        });
        return erCardCache;
      }

      /* Khoj sudhaar (18 Dec 2026, Amarjeet: "Search mein result
         achhe nahi aa raha"): pehle sirf seedha akshar-milan tha —
         "ganit", "railway", "banking" ya galat spelling par result
         khaali aa jata tha, aur cap ke kaaran pehle 60 card hi
         dikhte the chahe behtar result neeche ho. Ab: Hindi+English
         paryay shabd, nukta/chandrabindu saaf karke milan, galat
         spelling par kareebi shabd (fuzzy), aur behtar result pehle. */
      function erNorm(x) {
        return String(x || "").toLowerCase()
          .replace(/[\u0966-\u096f]/g, function (d) {
            return String(d.charCodeAt(0) - 0x966); })
          .replace(/\u093c/g, "").replace(/[\u200c\u200d]/g, "")
          .replace(/\u0901/g, "\u0902")
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
      }
      var ER_SYN = {};
      [["maths","math","ganit","गणित","quant","quantitative","ankganit","अंकगणित"],
       ["reasoning","रीजनिंग","तर्क","tark","mental"],
       ["gk","gs","ga","सामान्य","जागरूकता","ज्ञान","general","awareness"],
       ["science","विज्ञान","vigyan","वैज्ञानिक"],
       ["railway","rrb","रेलवे","rail","रेल"],
       ["ssc","एसएससी"],
       ["banking","bank","बैंक","बैंकिंग","ibps"],
       ["english","अंग्रेजी","angrezi"],
       ["hindi","हिंदी","हिन्दी"],
       ["history","इतिहास","itihas"],
       ["geography","भूगोल","bhugol"],
       ["polity","राजव्यवस्था","संविधान","constitution","rajvyavastha"],
       ["economy","अर्थव्यवस्था","arthvyavastha","economics","अर्थशास्त्र"],
       ["physics","भौतिकी","bhautiki"],
       ["chemistry","रसायन","rasayan"],
       ["biology","जीव","jaiv"],
       ["computer","कंप्यूटर","कम्प्यूटर"],
       ["current","करंट","समसामयिकी","samasmayiki","currant","curent"],
       ["affairs","अफेयर्स","अफेयर"],
       ["police","पुलिस","constable","कांस्टेबल"],
       ["army","सेना","agniveer","अग्निवीर"],
       ["teacher","शिक्षक","teaching","tet"],
       ["upsc","civil","सिविल"],
       ["bpsc","बिहार","bihar"],
       ["upsssc","उत्तर","प्रदेश"],
       ["mock","मॉक"],
       ["previous","pyq","पुराने","previus","privious","previos"],
       ["puzzle","puzzles","पहेली","paheli"],
       ["awareness","awarness","gk","gs","ga","सामान्य","जागरूकता","ज्ञान","general"],
       ["chapter","अध्याय","adhyay"],
       ["percentage","प्रतिशत","pratishat"],
       ["algebra","बीजगणित"],
       ["geometry","ज्यामिति"],
       ["trigonometry","त्रिकोणमिति"],
       ["vocabulary","शब्दावली","shabdawali"],
       ["grammar","व्याकरण","vyakaran"],
       ["environment","पर्यावरण","paryavaran"],
       ["defence","defense","रक्षा"],
       ["health","स्वास्थ्य","swasthya"],
       ["agriculture","कृषि","krishi"],
       ["commerce","वाणिज्य","vanijya"],
       ["accountancy","लेखाशास्त्र"],
       ["static","स्थैतिक"]]
      .forEach(function (g) {
        var n = g.map(erNorm);
        n.forEach(function (w) { ER_SYN[w] = n; });
      });
      function erEdit(a, b, max) {
        /* paas ke do akshar ulte (tset=test, mokc=mock) ek hi
           galti maani jayegi — mobile par ye sabse aam typing
           galti hai (19 Dec 2026). */
        if (a.length === b.length) {
          var diff = [];
          for (var k = 0; k < a.length; k++)
            if (a[k] !== b[k]) diff.push(k);
          if (diff.length === 2 && diff[1] === diff[0] + 1 &&
              a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]])
            return 1;
        }
        if (Math.abs(a.length - b.length) > max) return max + 1;
        var prev = [], i, j;
        for (j = 0; j <= b.length; j++) prev[j] = j;
        for (i = 1; i <= a.length; i++) {
          var cur = [i], best = i;
          for (j = 1; j <= b.length; j++) {
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
              prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            if (cur[j] < best) best = cur[j];
          }
          if (best > max) return max + 1;
          prev = cur;
        }
        return prev[b.length];
      }
      var erWordIdx = null, erWordIdxFor = null;
      function erSearchIndex(cards) {
        if (erWordIdx && erWordIdxFor === cards) return erWordIdx;
        var idx = {};
        cards.forEach(function (cd, i) {
          cd.nhay = erNorm(cd.hay);
          var seen = {};
          cd.nhay.split(" ").forEach(function (w) {
            if (!w || seen[w]) return; seen[w] = 1;
            (idx[w] = idx[w] || []).push(i);
          });
        });
        erWordIdx = idx; erWordIdxFor = cards;
        return idx;
      }
      /* q ke har shabd ke liye milne wale card + score.
         Score: poora vaakyaansh > shabd-shuruaat > beech-milan >
         paryay > galat-spelling kareebi. */
      var erMatchCache = {};
      /* Aam shabd jo har test ke liye sach hain — "ssc cgl test",
         "railway alp mock", "ntpc previous paper" likhne par ye
         shabd card ke naam mein na hone se poora result 0 ho jata
         tha (19 Dec 2026 jaanch: teeno par 0). Doosre shabd hon to
         ye khoj ko rokte nahi, sirf score badhate hain. */
      var ER_STOP = {};
      ["test","tests","tset","mock","mok","paper","papers","papar",
       "series","exam","exams","question","questions","sawal",
       "online","free","practice","टेस्ट","मॉक","पेपर","परीक्षा",
       "सवाल","प्रश्न","अभ्यास"].forEach(function (w) {
        ER_STOP[erNorm(w)] = 1; });
      function erMatchCards(q) {
        var cards = erCards(), idx = erSearchIndex(cards);
        var nq = erNorm(q), allToks = nq ? nq.split(" ") : [];
        var toks = allToks.filter(function (t) { return !ER_STOP[t]; });
        if (!toks.length) toks = allToks;
        if (erMatchCache.forCards !== cards) erMatchCache = { forCards: cards };
        if (erMatchCache[nq]) return erMatchCache[nq];
        var score = {}, okCount = {};
        toks.forEach(function (tok) {
          var alts = ER_SYN[tok];
          if (!alts && tok.length >= 4) {
            /* galat spelling wala shabd paryay se jodein:
               puzle -> puzzle/पहेली, ganitt -> गणित */
            var keys = Object.keys(ER_SYN);
            for (var ki = 0; ki < keys.length; ki++) {
              if (keys[ki].length >= 4 &&
                  erEdit(tok, keys[ki], 1) <= 1) {
                alts = ER_SYN[keys[ki]]; break;
              }
            }
          }
          if (!alts) alts = [tok];
          var hit = {};
          Object.keys(idx).forEach(function (w) {
            var sc = 0;
            for (var a = 0; a < alts.length; a++) {
              var alt = alts[a];
              if (w === alt) sc = Math.max(sc, alt === tok ? 10 : 7);
              else if (alt.length >= 2 && w.indexOf(alt) === 0)
                sc = Math.max(sc, alt === tok ? 8 : 6);
              else if (alt.length >= 3 && w.indexOf(alt) > 0)
                sc = Math.max(sc, alt === tok ? 5 : 4);
            }
            if (!sc && tok.length >= 4 && w.length >= 4) {
              var max = tok.length >= 7 ? 2 : 1;
              if (erEdit(tok, w, max) <= max) sc = 3;
              /* lambe shabd ki shuruaat mein galti (puzle=puzzles,
                 awarness=awareness) bhi pakdi jaye */
              else if (w.length > tok.length &&
                  w.slice(0, 2) === tok.slice(0, 2) &&
                  erEdit(tok, w.slice(0, tok.length), 1) <= 1) sc = 3;
              else if (w.length > tok.length + 1 &&
                  w.slice(0, 2) === tok.slice(0, 2) &&
                  erEdit(tok, w.slice(0, tok.length + 1), 1) <= 1) sc = 3;
            }
            if (sc) idx[w].forEach(function (i) {
              if (!hit[i] || hit[i] < sc) hit[i] = sc;
            });
          });
          Object.keys(hit).forEach(function (i) {
            okCount[i] = (okCount[i] || 0) + 1;
            score[i] = (score[i] || 0) + hit[i];
          });
        });
        var out = {};
        Object.keys(okCount).forEach(function (i) {
          if (okCount[i] === toks.length) {
            var at = nq ? cards[i].nhay.indexOf(nq) : -1;
            var bonus = at === 0 ? 25 : (at > 0 && at < 60 ? 15
              : (at >= 0 ? 6 : 0));
            out[i] = score[i] + bonus;
          }
        });
        /* Ek shabd bilkul na mile to bhi khaali haath nahi: baaki
           sab shabd milne wale test dikhao (score kam rakha, taaki
           poora milan hamesha upar rahe). Pehle ek galat shabd par
           0 result aata tha. */
        if (!Object.keys(out).length && toks.length >= 2) {
          Object.keys(okCount).forEach(function (i) {
            if (okCount[i] === toks.length - 1)
              out[i] = Math.max(1, score[i] - 30);
          });
        }
        erMatchCache[nq] = out;
        return out;
      }
      window.__erNorm = erNorm;
      window.__erStop = ER_STOP;
      window.__erMatchCards = erMatchCards;
      window.__erCardsForSearch = erCards;

      function applyHomeSearch() {
        var input = document.getElementById("header-search");
        var clearBtn = document.getElementById("header-search-clear");
        if (!input) return;
        var q = input.value.trim().toLowerCase();
        if (clearBtn) clearBtn.hidden = !q;
        if (!document.getElementById("test-sections")) return;
        /* PYQ page par filter/search lagne se mode papers hi rahe
           (12 Dec 2026): pehle koi bhi filter lagte hi mode
           "search" ho jata tha aur practice/chapter test PYQ
           page mein ghus aate the. */
        /* Sidebar ka chuna hissa hi khule (13 Dec 2026): Resume/
           Practice/My Study/Doubt apna section dikhayein — pehle ye
           chaaron "seriesonly" mein gir kar Test Series dikha dete
           the aur asli section chhup jata tha. Khoj/chhantai lage to
           search mode pehle jaisa hi aage rahega. */
        var sideCard = ["resume", "practice", "study", "doubt"]
          .indexOf(erSideOnly) !== -1;
        var mode = (showAllPapers || erSideOnly === "papers") ? "papers"
          : ((q || erSfActive()) ? "search"
            : (sideCard ? "sidecard"
              : (openExamKey ? "exam" : (erSideOnly ? "seriesonly" : "series"))));
        if ((mode === "search" || mode === "papers") && ensureTestSections) ensureTestSections();
        var seriesSec = document.getElementById("series-sections");
        var testSec = document.getElementById("test-sections");
        var seriesPage = document.getElementById("series-page");
        var howWrap = document.getElementById("how-wrap");
        var adhureSec = document.getElementById("adhure-tests");
        if (seriesSec) seriesSec.style.display = (mode === "series" || mode === "seriesonly") ? "" : "none";
        if (testSec) testSec.style.display = (mode === "search" || mode === "papers") ? "" : "none";
        if (seriesPage) seriesPage.style.display = mode === "exam" ? "" : "none";
        if (howWrap) howWrap.style.display = mode === "series" ? "" : "none";
        /* keval wahi khule: side-only mode mein home ke baaki hisse
           (hero, category grid, study, why, FAQ, footer) band;
           seriesonly mein sirf category pills + series hissa;
           sidecard mein sirf chuna section (Resume/Practice/
           My Study/Doubt), baaki sab band */
        var sideTargetId = { resume: "adhure-tests",
          practice: "er-hub-card", study: "er-my-study",
          doubt: "er-reports-card" }[erSideOnly] || null;
        var sideTarget = sideTargetId
          ? document.getElementById(sideTargetId) : null;
        /* khaali haalat: doubt/practice/study ka card hi na bane
           (koi report nahi) to saaf empty card — study chain load
           hote samay slot placeholder dikhega, empty card nahi */
        var sideEmpty = document.querySelector("[data-side-empty]");
        if (mode === "sidecard" && erSideOnly !== "resume" &&
            !sideTarget && !document.getElementById("er-study-slot")) {
          var emptyInfo = {
            practice: ["Practice Centre",
              erSfL("अभ्यास अभी खुल नहीं पाया। फिर कोशिश करो।",
                    "Practice could not open. Please try again.")],
            study: ["My Study",
              erSfL("अभी यहाँ कुछ नहीं है। एक टेस्ट शुरू करो, प्रगति यहाँ दिखेगी।",
                    "Nothing here yet. Start a test and your progress will show here.")],
            doubt: ["Doubt List",
              erSfL("अभी कोई doubt नहीं है। टेस्ट में किसी सवाल पर Report करोगे तो वह यहाँ आएगा।",
                    "No doubts yet. Report a question in a test and it will appear here.")]
          }[erSideOnly];
          if (emptyInfo && !sideEmpty) {
            sideEmpty = document.createElement("section");
            sideEmpty.className = "tb-card";
            sideEmpty.id = sideTargetId;
            sideEmpty.setAttribute("data-side-empty", "1");
            sideEmpty.innerHTML = "<h2>" + emptyInfo[0] + "</h2>" +
              '<p class="card-sub">' + emptyInfo[1] + "</p>" +
              '<button class="btn btn-primary" type="button" data-er-scroll="series-sections">' +
              erSfL("टेस्ट सूची देखें", "View Test Series") + "</button>";
            var homeWrap = app.querySelector(".tb-home") || app;
            homeWrap.appendChild(sideEmpty);
          }
          sideTarget = sideEmpty;
        } else if (sideEmpty && (mode !== "sidecard" ||
                   (sideTarget && sideTarget !== sideEmpty))) {
          sideEmpty.remove();
          sideEmpty = null;
        }
        app.querySelectorAll("[data-home-extra]").forEach(function (el) {
          var pills = el.classList && el.classList.contains("er-cat-pills");
          if (mode === "sidecard") {
            var show = (sideTarget &&
                        (el === sideTarget || el.contains(sideTarget))) ||
              (el.id === "er-study-slot" && erSideOnly !== "resume");
            el.style.display = show ? "" : "none";
          } else {
            var heroIn = el.querySelector && el.querySelector("#er-hero-search");
            if (heroIn && (document.activeElement === heroIn || heroIn.value)) {
              el.style.display = "";
            } else {
              el.style.display = (mode === "series" || (mode === "seriesonly" && pills)) ? "" : "none";
            }
          }
        });
        /* My Study ke andar Practice/Doubt par sirf wahi card —
           baaki samooh, heading aur jump chip band; My Study/home
           par sab wapas */
        var studySec = document.getElementById("er-my-study");
        if (studySec) {
          var narrow = mode === "sidecard" && sideTarget &&
            studySec.contains(sideTarget) && erSideOnly !== "study";
          studySec.querySelectorAll(
            ".er-sec-head,.er-study-jumps,.er-study-group,.er-study-group > *"
          ).forEach(function (el) {
            if (!narrow) { el.style.display = ""; return; }
            var keep = el === sideTarget || el.contains(sideTarget);
            el.style.display = keep ? "" : "none";
          });
        }
        /* Mistake Notebook keval My Study ke andar (13 Dec 2026,
           user): homepage/search par card band; samooh mein aur
           kuch na bache to samooh aur uska jump chip bhi band. */
        var mistCard = document.getElementById("er-mistakes-card");
        if (mistCard) {
          var showMist = mode === "sidecard" && erSideOnly === "study";
          mistCard.style.display = showMist ? "" : "none";
          var mistGrp = mistCard.closest(".er-study-group");
          if (mistGrp) {
            var mistChip = document.querySelector(
              '[data-er-study-jump="' + mistGrp.id + '"]');
            if (showMist) {
              mistGrp.style.display = "";
              if (mistChip) mistChip.style.display = "";
            } else {
              var mistAny = Array.prototype.some.call(mistGrp.children,
                function (el) {
                  return el.tagName !== "H3" && el.style.display !== "none";
                });
              if (!mistAny) {
                mistGrp.style.display = "none";
                if (mistChip) mistChip.style.display = "none";
              }
            }
          }
        }
        /* adhure tests (Resume) home/search/exam par dikhen jab
           asal adhura test ho; Resume view mein khaali card bhi
           dikhe; baaki side-only hisse mein band rahen */
        if (adhureSec) adhureSec.style.display =
          mode === "sidecard"
            ? (erSideOnly === "resume" ? "" : "none")
            : (mode === "seriesonly" || mode === "papers" ||
               adhureSec.getAttribute("data-empty") ? "none" : "");
        if (mode === "seriesonly" && seriesSec) {
          var wantCat = erSideOnly && erSideOnly.indexOf("cat:") === 0
            ? erSideOnly.slice(4) : null;
          seriesSec.querySelectorAll(".cat-block").forEach(function (blk) {
            blk.style.display = (!wantCat || blk.id === "cat-" + wantCat) ? "" : "none";
          });
          app.querySelectorAll("[data-cat-filter]").forEach(function (x) {
            var on = x.getAttribute("data-cat-filter") === (wantCat || "all");
            x.classList.toggle("active", on);
            x.setAttribute("aria-pressed", on ? "true" : "false");
          });
        }
        var pyqHead = document.getElementById("er-pyq-head");
        if (pyqHead) pyqHead.hidden = mode !== "papers";
        /* PYQ page par ginati sirf asal paper ki (15 Dec 2026):
           exam head / saal divider / category band ke count
           mode ke hisaab se badalte hain — mock/practice
           PYQ ginati mein nahi ghuste. */
        if (mode === "papers" || mode === "search") {
          var pyqMode = mode === "papers";
          app.querySelectorAll("[data-ec-all]").forEach(function (el) {
            el.innerHTML = pyqMode ? el.getAttribute("data-ec-pyq")
                                   : el.getAttribute("data-ec-all");
          });
          app.querySelectorAll("[data-yc-all]").forEach(function (el) {
            el.textContent = (pyqMode ? el.getAttribute("data-yc-pyq")
                                      : el.getAttribute("data-yc-all")) +
              (erSfEn() ? " papers" : " \u092a\u0947\u092a\u0930");
          });
          app.querySelectorAll("#test-sections [data-bc-all]").forEach(function (el) {
            el.innerHTML = pyqMode ? el.getAttribute("data-bc-pyq")
                                   : el.getAttribute("data-bc-all");
          });
        }
        var sfBar = document.getElementById("er-sf");
        if (sfBar) {
          var sfScope = mode === "papers" ? "papers" : "all";
          if (sfBar.getAttribute("data-sf-scope") !== sfScope) {
            if (sfScope === "papers" && erSf.type !== "all")
              erSf.type = "all";
            sfBar.setAttribute("data-sf-scope", sfScope);
            sfBar.innerHTML = erSfRowsHtml(sfScope);
            erSfBind();
          }
          sfBar.hidden = !(mode === "search" || mode === "papers");
        }
        erSfSync();
        var tokens = q ? q.split(/\s+/) : [];
        var visible = 0;
        var capSig = mode + "|" + q + "|" + JSON.stringify(erSf);
        if (capSig !== erCapSig) { erCapSig = capSig; erCardCap = 60; }
        if (mode === "search" || mode === "papers") {
          /* ek hi pass: pehle har divider/block ke liye saare card
             dobara khoje jaate the, phone par home atak jata tha */
          var ygSeen = {}, blkSeen = [], secSeen = [];
          var erMatch = q ? erMatchCards(q) : null;
          var erDecide = [];
          erCards().forEach(function (cd, cdi) {
            var show = true;
            if (mode === "papers" && cd.pyq !== "1") show = false;
            if (show && q && !(cdi in erMatch)) show = false;
            if (show && erSf.year !== "all" && cd.year !== erSf.year) show = false;
            if (show && erSf.cat !== "all" && cd.cat !== erSf.cat) show = false;
            if (show && erSf.exam !== "all" && cd.exam !== erSf.exam) show = false;
            if (show && erSf.dur !== "all" && erSfDurBucket(cd.min) !== erSf.dur) show = false;
            if (show && erSf.qty !== "all" && erSfQtyBucket(cd.q) !== erSf.qty) show = false;
            if (show && erSf.lang !== "all" && cd.lang !== erSf.lang) show = false;
            if (show && erSf.type !== "all" && cd.type !== erSf.type) show = false;
            if (show && erSf.pace !== "all" && erSfPaceBucket(cd.min, cd.q) !== erSf.pace) show = false;
            if (show && erSf.status === "done" && cd.el.getAttribute("data-sf-done") !== "1") show = false;
            if (show && erSf.status === "todo" && cd.el.getAttribute("data-sf-done") === "1") show = false;
            if (show && erSf.status === "resume" && cd.el.getAttribute("data-sf-resume") !== "1") show = false;
            if (show && erSf.status === "fav" && cd.el.getAttribute("data-sf-fav") !== "1") show = false;
            if (show) { visible++; erDecide.push(cdi); }
          });
          /* behtar result pehle: cap bhi rank se, DOM kram se nahi */
          if (q) erDecide.sort(function (a, b) {
            return (erMatch[b] - erMatch[a]) || (a - b); });
          var erShowSet = {};
          erDecide.slice(0, erCardCap).forEach(function (cdi, r) {
            erShowSet[cdi] = r + 1; });
          erCards().forEach(function (cd, cdi) {
            var card = cd.el;
            var disp = erShowSet[cdi] ? "" : "none";
            if (card._erDisp !== disp) {
              card.style.display = disp;
              card._erDisp = disp;
            }
            if (q && erShowSet[cdi]) card.style.order = erShowSet[cdi];
            else if (card.style.order) card.style.order = "";
            if (disp === "") {
              if (window.erFillCard) window.erFillCard(card);
              ygSeen[cd.yg] = true;
              if (cd.blk && blkSeen.indexOf(cd.blk) === -1) blkSeen.push(cd.blk);
              if (cd.sec && secSeen.indexOf(cd.sec) === -1) secSeen.push(cd.sec);
            }
          });
          if (erSf.sort !== erLastSort) {
          erLastSort = erSf.sort;
          app.querySelectorAll("#test-sections .cat-grid").forEach(function (grid) {
            var cards = Array.prototype.slice.call(grid.querySelectorAll(".cat-card[data-search]"));
            cards.sort(function (a, b) {
              var ya = +a.getAttribute("data-sf-year") || 0, yb = +b.getAttribute("data-sf-year") || 0;
              var qa = +a.getAttribute("data-sf-q") || 0, qb = +b.getAttribute("data-sf-q") || 0;
              var ma = +a.getAttribute("data-sf-min") || 0, mb = +b.getAttribute("data-sf-min") || 0;
              if (erSf.sort === "year-desc" && ya !== yb) return yb - ya;
              if (erSf.sort === "year-asc" && ya !== yb) return (ya || 9999) - (yb || 9999);
              if (erSf.sort === "q-asc" && qa !== qb) return qa - qb;
              if (erSf.sort === "q-desc" && qa !== qb) return qb - qa;
              if (erSf.sort === "min-asc" && ma !== mb) return ma - mb;
              var pa = erSfPaceSec(ma, qa), pb = erSfPaceSec(mb, qb);
              if (erSf.sort === "pace-asc" && pa !== pb) return pa - pb;
              if (erSf.sort === "pace-desc" && pa !== pb) return pb - pa;
              return (+a.getAttribute("data-sf-idx") || 0) - (+b.getAttribute("data-sf-idx") || 0);
            });
            cards.forEach(function (c) { grid.appendChild(c); });
          });
          }
          app.querySelectorAll("#test-sections .year-divider").forEach(function (d) {
            d.style.display = (erSf.sort === "default" && ygSeen[d.getAttribute("data-yg")]) ? "" : "none";
          });
          app.querySelectorAll("#test-sections .exam-block").forEach(function (blk) {
            blk.style.display = blkSeen.indexOf(blk) >= 0 ? "" : "none";
          });
          app.querySelectorAll("#test-sections .cat-block").forEach(function (sec) {
            sec.style.display = secSeen.indexOf(sec) >= 0 ? "" : "none";
          });
          /* khoj mein sabse achha block upar (banking par Banking
             Awareness pehle, SSC block ke neeche nahi) */
          var erBlkRank = new Map(), erSecRank = new Map();
          Object.keys(erShowSet).forEach(function (cdi) {
            var cd = erCards()[cdi], r = erShowSet[cdi];
            if (cd.blk && (!erBlkRank.has(cd.blk) || erBlkRank.get(cd.blk) > r))
              erBlkRank.set(cd.blk, r);
            if (cd.sec && (!erSecRank.has(cd.sec) || erSecRank.get(cd.sec) > r))
              erSecRank.set(cd.sec, r);
          });
          app.querySelectorAll("#test-sections .exam-block").forEach(function (blk) {
            blk.style.order = q && erBlkRank.has(blk) ? erBlkRank.get(blk) : "";
          });
          app.querySelectorAll("#test-sections .cat-block").forEach(function (sec) {
            sec.style.order = q && erSecRank.has(sec) ? erSecRank.get(sec) : "";
            sec.style.display = sec.style.display === "none" ? "none"
              : (q ? "flex" : "");
            if (q) sec.style.flexDirection = "column";
          });
          if (testSec) {
            testSec.style.display = testSec.style.display === "none" ? "none"
              : (q ? "flex" : "");
            if (q) testSec.style.flexDirection = "column";
          }
        }
        var moreWrap = (mode === "search" || mode === "papers")
          ? erMoreWrap() : document.getElementById("er-more-wrap");
        if (moreWrap) {
          var bache = visible - erCardCap;
          moreWrap.hidden = !(bache > 0);
          if (bache > 0) {
            var moreBtn = moreWrap.querySelector("#er-more-btn");
            moreBtn.textContent = erSfL(
              "और टेस्ट दिखाओ · बचे हुए " + bache,
              "Show more tests · " + bache + " remaining");
            if (erMoreIO) { erMoreIO.disconnect(); erMoreIO.observe(moreWrap); }
          } else if (erMoreIO) erMoreIO.disconnect();
        }
        var noResults = document.getElementById("no-results");
        if (noResults) noResults.hidden = !((q || erSfActive()) && visible === 0);
        if (window.__erSearchSuggestSync)
          window.__erSearchSuggestSync(q, visible);
        var searchCount = document.getElementById("search-count");
        if (searchCount) {
          searchCount.textContent = q
            ? (erSfL("\u201c" + input.value.trim() + "\u201d के लिए " + visible + " टेस्ट मिले",
                     visible + " tests found for \u201c" + input.value.trim() + "\u201d"))
            : (erSfActive() ? erSfL("छँटाई के बाद " + visible + " टेस्ट मिले",
                                    visible + " tests after filtering")
              : (mode === "papers" ? erSfL("PYQ — Previous Year Papers · " + visible + " पेपर",
                                           "PYQ — Previous Year Papers · " + visible + " papers") : ""));
        }
      }
      function clearHomeSearch(focusIt) {
        var input = document.getElementById("header-search");
        if (!input) return;
        input.value = "";
        /* hero search box bhi saaf karo — warna "साफ़ करें" ke baad bhi
           hero mein purana text dikhta rehta hai (header alag input hai). */
        var _hs = document.getElementById("er-hero-search");
        if (_hs) _hs.value = "";
        erSfReset();
        applyHomeSearch();
        if (focusIt) input.focus();
      }

      /* PYQ section se seedha wahi exam/saal filter laga kar
         PYQ page kholo (15 Dec 2026). */
      window.erPyqOpen = function (examKey, year) {
        erSfReset();
        if (examKey) erSf.exam = examKey;
        if (year) erSf.year = String(year);
        showAllPapers = true;
        erSideOnly = "papers";
        openExamKey = null;
        if (typeof setTabs === "function") setTabs("papers");
        if (typeof erSaveView === "function")
          erSaveView({ v: "home", exam: "", all: true, side: "papers" });
        try {
          if (window.location.hash !== "#previous-year-papers")
            history.pushState(null, "", "#previous-year-papers");
        } catch (e) {}
        applyHomeSearch();
        window.scrollTo(0, 0);
      };

/* PYQ Subject-wise (15 Dec 2026): Subject -> Chapter -> Part 1/2...
   Chapter index assets/pyq-chapters.js (lazy) — asal original
   papers ke sawal, chapter shabd-milan se bandhe hue; jinka
   chapter pakka nahi woh "Mixed Questions" mein hain.
   17 Dec 2026 bada sudhaar: Chapter khoj, Part khoj, Chapter
   Random 25, aur har Part par Mode (Exam/Practice/Exam Hall) +
   bhasha (Hindi/English/Both) chunav — pehle har Part seedha
   Practice + Both mein khulta tha. */
(function () {
  var NAMES = { Maths: ["गणित", "Maths"], Reasoning: ["रीज़निंग", "Reasoning"],
    GK: ["सामान्य जागरूकता", "General Awareness"], English: ["English", "English"], Science: ["विज्ञान", "Science"] };
  function en() { return window.erUiLangPref === "en"; }
  function esc(x) { return String(x).replace(/[&<>\"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function loadIdx(cb) {
    if (window.__ER_PYQ_CH) return cb();
    var s = document.createElement("script");
    s.src = "assets/pyq-chapters.js"; s.onload = cb;
    s.onerror = function () { cb(); };
    document.head.appendChild(s);
  }
  function appEl() { return document.getElementById("app"); }
  function searchBox(id, ph) {
    return '<p><input class="instr-lang-select" id="' + id + '" type="search" autocomplete="off" ' +
      'style="width:100%;max-width:420px" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '"></p>';
  }
  window.erPyqSubject = function (subj) {
    loadIdx(function () {
      var data = window.__ER_PYQ_CH; if (!data) return;
      var chs = data.subjects[subj] || {};
      /* er-m1655: 0 sawal wala chapter (khaali Mixed) card nahi dikhega */
      var names = Object.keys(chs).filter(function (c) { return chs[c].length > 0; })
        .sort(function (a, b) { return chs[b].length - chs[a].length; });
      var total = names.reduce(function (n, c) { return n + chs[c].length; }, 0);
      var h = '<div class="view-in er-pyq-page"><p><button class="btn btn-ghost" type="button" data-pyq-back>← ' +
        (en() ? "Back" : "वापस") + '</button></p>' +
        '<h2>PYQ · ' + esc(en() ? NAMES[subj][1] : NAMES[subj][0]) + '</h2>' +
        '<p><b class="num">' + total.toLocaleString("en-IN") + '</b> ' +
        (en() ? "PYQ questions · choose a chapter" : "PYQ सवाल · Chapter चुनो") +
        ' <span class="tag-free">FREE</span> हिंदी + English</p>' +
        searchBox("er-pyq-ch-search", en() ? "Search chapter…" : "Chapter खोजें…") +
        '<div class="er-pyq-ch-grid">';
      names.forEach(function (c) {
        var parts = Math.ceil(chs[c].length / 25);
        h += '<button class="er-pyq-ch" type="button" data-pyq-ch="' + esc(c) + '"><b>' + esc(c) +
          '</b><span><span class="num">' + chs[c].length.toLocaleString("en-IN") + '</span> ' +
          (en() ? "questions" : "सवाल") + ' · Part 1–' + parts + '</span></button>';
      });
      h += '</div><p data-pyq-noresult hidden>' +
        (en() ? "No chapter found." : "कोई Chapter नहीं मिला।") + '</p></div>';
      appEl().innerHTML = h; window.scrollTo(0, 0);
      appEl().querySelector("[data-pyq-back]").addEventListener("click", function () { renderHome(); });
      appEl().querySelectorAll("[data-pyq-ch]").forEach(function (b) {
        b.addEventListener("click", function () { erPyqChapter(subj, b.getAttribute("data-pyq-ch")); });
      });
      var inp = document.getElementById("er-pyq-ch-search");
      inp.addEventListener("input", function () {
        var q = inp.value.trim().toLowerCase(), shown = 0;
        appEl().querySelectorAll("[data-pyq-ch]").forEach(function (b) {
          var ok = !q || b.getAttribute("data-pyq-ch").toLowerCase().indexOf(q) !== -1;
          b.style.display = ok ? "" : "none"; if (ok) shown++;
        });
        appEl().querySelector("[data-pyq-noresult]").hidden = shown !== 0;
      });
    });
  };
  function erPyqChapter(subj, ch) {
    var data = window.__ER_PYQ_CH, refs = data.subjects[subj][ch] || [];
    var parts = Math.ceil(refs.length / 25);
    var h = '<div class="view-in er-pyq-page"><p><button class="btn btn-ghost" type="button" data-pyq-back>← ' +
      (en() ? "Back" : "वापस") + '</button></p>' +
      '<h2>' + esc(ch) + '</h2><p><b class="num">' + refs.length.toLocaleString("en-IN") + '</b> ' +
      (en() ? "PYQ questions" : "PYQ सवाल") + ' <span class="tag-free">FREE</span> हिंदी + English</p>' +
      '<p><button class="btn btn-primary" type="button" data-pyq-random>' +
      (en() ? "Random 25 questions" : "Random 25 सवाल") + '</button> ' +
      '<span>' + (en() ? "25 questions shuffled from this chapter"
                        : "इस Chapter के 25 सवाल उलट-पुलट करके") + '</span></p>' +
      (parts > 8 ? searchBox("er-pyq-part-search",
        en() ? "Search Part number…" : "Part नंबर खोजें…") : "") +
      '<div class="er-pyq-ch-grid">';
    for (var i = 0; i < parts; i++) {
      var n = Math.min(25, refs.length - i * 25);
      h += '<button class="er-pyq-ch" type="button" data-pyq-part="' + i + '"><b>Part ' + (i + 1) +
        '</b><span><span class="num">' + n + '</span> ' + (en() ? "questions" : "सवाल") +
        ' · <span class="num">' + n + '</span> ' + (en() ? "minutes" : "मिनट") + '</span></button>';
    }
    h += '</div><p data-pyq-noresult hidden>' +
      (en() ? "No Part found." : "कोई Part नहीं मिला।") + '</p></div>';
    appEl().innerHTML = h; window.scrollTo(0, 0);
    appEl().querySelector("[data-pyq-back]").addEventListener("click", function () { window.erPyqSubject(subj); });
    appEl().querySelectorAll("[data-pyq-part]").forEach(function (b) {
      b.addEventListener("click", function () {
        erPyqPartInstructions(subj, ch, parseInt(b.getAttribute("data-pyq-part"), 10));
      });
    });
    appEl().querySelector("[data-pyq-random]").addEventListener("click", function () {
      var pool = refs.slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = pool[i];
        pool[i] = pool[j]; pool[j] = t;
      }
      erPyqInstructions(subj, ch, pool.slice(0, 25),
        ch + " · Random 25", "random");
    });
    var inp = document.getElementById("er-pyq-part-search");
    if (inp) inp.addEventListener("input", function () {
      var q = inp.value.trim(), shown = 0;
      appEl().querySelectorAll("[data-pyq-part]").forEach(function (b) {
        var num = String(parseInt(b.getAttribute("data-pyq-part"), 10) + 1);
        var ok = !q || num.indexOf(q) === 0;
        b.style.display = ok ? "" : "none"; if (ok) shown++;
      });
      appEl().querySelector("[data-pyq-noresult]").hidden = shown !== 0;
    });
  }
  function erPyqPartInstructions(subj, ch, part) {
    var data = window.__ER_PYQ_CH;
    var refs = (data.subjects[subj][ch] || []).slice(part * 25, part * 25 + 25);
    erPyqInstructions(subj, ch, refs, ch + " · Part " + (part + 1), "p" + (part + 1));
  }
  function erPyqInstructions(subj, ch, refs, label, idSuffix) {
    var mode = "practice", lang = en() ? "en" : "both";
    function modeCard(m, title, sub) {
      return '<button class="mode-card" type="button" data-pyq-mode="' + m +
        '" aria-pressed="' + (mode === m) + '"><b>' + title + '</b><span>' + sub + '</span></button>';
    }
    var h = '<div class="view-in er-pyq-page"><p><button class="btn btn-ghost" type="button" data-pyq-back>← ' +
      (en() ? "Back" : "वापस") + '</button></p>' +
      '<h2>Instructions</h2><p><b>' + esc(label) + '</b></p>' +
      '<p><span class="num">' + refs.length + '</span> ' + (en() ? "questions" : "सवाल") +
      ' · <span class="num">' + refs.length + '</span> ' + (en() ? "minutes" : "मिनट") +
      ' · हिंदी + English · <span class="tag-free">FREE</span></p>' +
      '<p>' + (en() ? "These are real previous-year questions. Solution comes with every question."
                     : "ये पिछले सालों के असली सवाल हैं। हर सवाल के साथ हल मिलेगा।") + '</p>' +
      '<h3>' + (en() ? "Choose Mode" : "Mode चुनें") + '</h3>' +
      '<div class="mode-row">' +
      modeCard("exam", "Exam Mode", en() ? "Timer + Negative marking" : "Timer + Negative marking") +
      modeCard("practice", "Practice Mode",
        en() ? "Instant solutions · No negative marking" : "Solution तुरंत · Negative marking नहीं") +
      modeCard("hall", "Exam Hall Mode",
        en() ? "Timer + Negative marking · No pause" : "Timer + Negative marking · Pause नहीं") +
      '</div>' +
      '<p><label for="er-pyq-lang">' + (en() ? "Language" : "भाषा / Language") + '</label> ' +
      '<select class="instr-lang-select" id="er-pyq-lang">' +
      '<option value="both"' + (lang === "both" ? " selected" : "") + '>Bilingual — दोनों (हिंदी + English)</option>' +
      '<option value="hi">' + (en() ? "Hindi only" : "केवल हिंदी") + '</option>' +
      '<option value="en"' + (lang === "en" ? " selected" : "") + '>' +
      (en() ? "English only" : "केवल English") + '</option></select></p>' +
      '<p><button class="btn btn-primary" type="button" data-pyq-start>' +
      (en() ? "Start Test" : "Test शुरू करो") + '</button></p></div>';
    appEl().innerHTML = h; window.scrollTo(0, 0);
    appEl().querySelector("[data-pyq-back]").addEventListener("click", function () { erPyqChapter(subj, ch); });
    appEl().querySelectorAll("[data-pyq-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-pyq-mode");
        appEl().querySelectorAll("[data-pyq-mode]").forEach(function (x) {
          x.setAttribute("aria-pressed", String(x === b));
          x.classList.toggle("active", x === b);
        });
      });
      if (b.getAttribute("data-pyq-mode") === mode) b.classList.add("active");
    });
    appEl().querySelector("[data-pyq-start]").addEventListener("click", function () {
      lang = document.getElementById("er-pyq-lang").value;
      erPyqStart(subj, ch, refs, label, idSuffix, mode, lang);
    });
  }
  function erPyqStart(subj, ch, refs, label, idSuffix, mode, lang) {
    var data = window.__ER_PYQ_CH;
    var need = {};
    refs.forEach(function (r) { need[data.papers[r[0]]] = 1; });
    var ids = Object.keys(need), done = 0;
    function go() {
      var qs = [], srcIds = [], origIdx = [];
      refs.forEach(function (r) {
        var t = typeof getTest === "function" ? getTest(data.papers[r[0]]) : null;
        if (t && t.questions && t.questions[r[1]] && !t.questions[r[1]].del) {
          qs.push(t.questions[r[1]]); srcIds.push(data.papers[r[0]]); origIdx.push(r[1]);
        }
      });
      if (!qs.length) { window.erPyqSubject(subj); return; }
      var base = typeof getTest === "function" ? (getTest(srcIds[0]) || {}) : {};
      var st = Object.assign({}, base, { id: "pyq-" + subj + "-" + ch.replace(/\W+/g, "-") + "-" + idSuffix,
        name: label + " PYQ", questions: qs,
        minutes: Math.max(5, qs.length),
        sections: [{ name: en() ? NAMES[subj][1] : NAMES[subj][0], from: 0, to: qs.length - 1 }],
        retryOnly: true, __srcIds: srcIds, __origIdx: origIdx });
      if (window.erLoadTestUi) window.erLoadTestUi(function () { startTest(st, mode, null, lang); });
      else startTest(st, mode, null, lang);
    }
    if (!ids.length) return go();
    ids.forEach(function (id) {
      withTestData(id, function () { if (++done >= ids.length) go(); });
    });
  }
})();

/* Khoj sujhav (18 Dec 2026): 1-2 akshar likhte hi exam / vishay /
   test / kendra ke sujhav; click par sahi jagah. Khaali result par
   lokpriya khoj ke chip — rasta band nahi hota. */
(function () {
  if (window.__erSearchSuggest) return;
  window.__erSearchSuggest = 1;
  var SUBJECTS = [
    ["Maths", "गणित"], ["Reasoning", "रीज़निंग"],
    ["General Awareness", "सामान्य जागरूकता"], ["Science", "विज्ञान"],
    ["English", "English"], ["Hindi", "हिंदी"],
    ["History", "इतिहास"], ["Geography", "भूगोल"],
    ["Polity", "राजव्यवस्था"], ["Economy", "अर्थव्यवस्था"],
    ["Banking Awareness", "Banking Awareness"],
    ["Current Affairs", "Current Affairs"],
    ["Computer", "कंप्यूटर"], ["Physics", "भौतिकी"],
    ["Chemistry", "रसायन"], ["Biology", "जीव विज्ञान"]];
  var POPULAR = ["SSC CGL", "RRB NTPC", "Railway ALP", "Maths",
    "Reasoning", "Banking Awareness", "Current Affairs", "SSC GD"];
  function en() { return window.erUiLangPref === "en"; }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function style() {
    if (document.getElementById("er-suggest-style")) return;
    var st = document.createElement("style");
    st.id = "er-suggest-style";
    st.textContent =
      ".er-suggest{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:1200;background:var(--card,#fff);color:var(--text,#111);border:1.5px solid var(--line,#ddd);border-radius:14px;box-shadow:0 14px 34px rgba(0,0,0,.28);overflow:hidden;max-height:62vh;overflow-y:auto}" +
      ".er-suggest button{display:flex;width:100%;align-items:center;gap:10px;min-height:48px;padding:10px 14px;background:transparent;border:0;border-bottom:1px solid var(--line,#eee);color:inherit;font:inherit;text-align:left;cursor:pointer}" +
      ".er-suggest button:last-child{border-bottom:0}" +
      ".er-suggest .er-sg-kind{flex:0 0 auto;font-size:.72rem;font-weight:800;letter-spacing:.02em;padding:3px 8px;border-radius:999px;background:rgba(249,115,22,.16);color:#ea580c}" +
      ".er-suggest .er-sg-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}" +
      ".er-suggest .er-sg-count{flex:0 0 auto;color:var(--muted,#666);font-size:.85rem}" +
      ".er-suggest-wrap{position:relative}" +
      "#no-results .er-nr-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}" +
      "#no-results .er-nr-chips button{min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--line,#ccc);background:transparent;color:inherit;font-weight:700;cursor:pointer}";
    document.head.appendChild(st);
  }
  function setSearch(v) {
    var head = document.getElementById("header-search");
    var hero = document.getElementById("er-hero-search");
    if (hero) hero.value = v;
    if (head) {
      head.value = v;
      head.dispatchEvent(new Event("input", { bubbles: true }));
    }
    hideAll();
    var sec = document.getElementById("test-sections");
    if (sec) sec.scrollIntoView({ block: "start" });
  }
  function examCounts() {
    var counts = {};
    try {
      window.__erCardsForSearch().forEach(function (cd) {
        counts[cd.exam] = (counts[cd.exam] || 0) + 1; });
    } catch (e) {}
    return counts;
  }
  function suggestions(q) {
    var norm = window.__erNorm, nq = norm(q), out = [];
    if (!nq) return out;
    var match = {};
    try { match = window.__erMatchCards(q); } catch (e) {}
    var total = Object.keys(match).length;
    /* exam */
    try {
      var counts = examCounts();
      (window.EXAM_CATALOG || EXAM_CATALOG || []).forEach(function (cat) {
        (cat.exams || []).forEach(function (ex) {
          if (!counts[ex.key]) return;
          var hay = norm(ex.title + " " + ex.key + " " + (ex.alias || ""));
          if (hay.indexOf(nq) >= 0 || nq.split(" ").filter(function (t) {
                return !(window.__erStop || {})[t]; }).every(function (t) {
                return hay.indexOf(t) >= 0; }))
            out.push({ kind: en() ? "Exam" : "परीक्षा", name: ex.title,
              count: counts[ex.key], act: "exam", key: ex.key, score: 50 });
        });
      });
    } catch (e) {}
    /* vishay */
    SUBJECTS.forEach(function (sj) {
      var hay = norm(sj[0] + " " + sj[1]);
      var toks = nq.split(" ");
      var synHit = false;
      try {
        synHit = Object.keys(window.__erMatchCards(sj[0])).length > 0 &&
          toks.some(function (t) {
            return hay.indexOf(t) >= 0 ||
              norm(sj[0]).indexOf(t) === 0; });
      } catch (e) {}
      if (hay.indexOf(nq) >= 0 || synHit) {
        var c = 0;
        try { c = Object.keys(window.__erMatchCards(sj[0])).length; }
        catch (e) {}
        if (c) out.push({ kind: en() ? "Subject" : "विषय",
          name: en() ? sj[0] : sj[1], count: c, act: "search",
          value: sj[0], score: 45 });
      }
    });
    /* kendra (DOM mein ho to) */
    document.querySelectorAll("#er-study-practice > section[id], #er-study-practice .tb-card[id]")
      .forEach(function (card) {
        var h = card.querySelector("h2");
        if (!h) return;
        var name = h.textContent.replace(/[▴▾★☆]/g, "")
          .replace(/खोलो|बंद करो|Open|Close/g, "").trim();
        if (name && norm(name).indexOf(nq) >= 0)
          out.push({ kind: en() ? "Centre" : "केंद्र", name: name,
            count: 0, act: "kendra", id: card.id, score: 40 });
      });
    /* behtar test */
    try {
      var cards = window.__erCardsForSearch();
      var byId = {};
      (window.CATEGORIES || CATEGORIES || []).forEach(function (c) {
        byId[c.id] = c; });
      Object.keys(match).sort(function (a, b) {
        return match[b] - match[a]; }).slice(0, 4).forEach(function (i) {
        var cd = cards[i];
        var startBtn = cd.el.querySelector("[data-start],[data-resume]");
        var id = startBtn ? (startBtn.getAttribute("data-start") ||
          startBtn.getAttribute("data-resume")) : null;
        var c = id && byId[id];
        var name = c ? (en() && c.en ? c.en : c.name) : null;
        if (name) out.push({ kind: "Test", name: name,
          count: cd.q, act: "test", value: name, score: match[i] });
      });
    } catch (e) {}
    var seen = {};
    out = out.filter(function (o) {
      var k = o.kind + "|" + o.name;
      if (seen[k]) return false; seen[k] = 1; return true;
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return { list: out.slice(0, 8), total: total };
  }
  var boxes = {};
  function hideAll() {
    Object.keys(boxes).forEach(function (id) {
      if (boxes[id]) boxes[id].hidden = true; });
  }
  function show(input) {
    style();
    var q = input.value.trim();
    var wrap = input.parentElement;
    if (!wrap) return;
    wrap.classList.add("er-suggest-wrap");
    var box = boxes[input.id];
    if (!box || !box.isConnected) {
      box = document.createElement("div");
      box.className = "er-suggest";
      box.setAttribute("role", "listbox");
      wrap.appendChild(box);
      boxes[input.id] = box;
      box.addEventListener("mousedown", function (e) {
        e.preventDefault(); });
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-sg-act]");
        if (!b) return;
        var act = b.getAttribute("data-sg-act");
        if (act === "exam") {
          var btn = document.querySelector(
            '[data-open-exam="' + b.getAttribute("data-sg-key") + '"]');
          hideAll();
          if (btn) { btn.click(); return; }
          setSearch(b.getAttribute("data-sg-value"));
        } else if (act === "kendra") {
          hideAll();
          var card = document.getElementById(b.getAttribute("data-sg-id"));
          var ks = document.querySelector("[data-er-kendra-search]");
          if (ks) {
            ks.value = b.getAttribute("data-sg-value");
            ks.dispatchEvent(new Event("input", { bubbles: true }));
          }
          if (card) card.scrollIntoView({ block: "start" });
        } else {
          setSearch(b.getAttribute("data-sg-value"));
        }
      });
    }
    if (!q) { box.hidden = true; return; }
    var res = suggestions(q);
    if (!res.list.length) { box.hidden = true; return; }
    box.innerHTML = res.list.map(function (o) {
      return '<button type="button" role="option" data-sg-act="' + o.act +
        '" data-sg-key="' + esc(o.key || "") + '" data-sg-id="' +
        esc(o.id || "") + '" data-sg-value="' +
        esc(o.value || o.name) + '"><span class="er-sg-kind">' +
        esc(o.kind) + '</span><span class="er-sg-name">' + esc(o.name) +
        '</span>' + (o.count ? '<span class="er-sg-count num">' +
          o.count.toLocaleString("en-IN") + " " +
          (o.kind === "Test" ? (en() ? "questions" : "सवाल")
                             : (en() ? "tests" : "टेस्ट")) +
          "</span>" : "") + "</button>";
    }).join("");
    box.hidden = false;
  }
  document.addEventListener("input", function (e) {
    if (e.target && (e.target.id === "header-search" ||
        e.target.id === "er-hero-search")) show(e.target);
  });
  document.addEventListener("focusin", function (e) {
    if (e.target && (e.target.id === "header-search" ||
        e.target.id === "er-hero-search") && e.target.value.trim())
      show(e.target);
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".er-suggest") &&
        !(e.target.id === "header-search" ||
          e.target.id === "er-hero-search")) hideAll();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hideAll();
  });
  /* khaali result par lokpriya khoj chip */
  window.__erSearchSuggestSync = function (q, visible) {
    var nr = document.getElementById("no-results");
    if (!nr || nr.hidden || !q) return;
    style();
    var chips = nr.querySelector(".er-nr-chips");
    if (!chips) {
      chips = document.createElement("div");
      chips.className = "er-nr-chips";
      nr.appendChild(chips);
      chips.addEventListener("click", function (e) {
        var b = e.target.closest("[data-nr-q]");
        if (b) setSearch(b.getAttribute("data-nr-q"));
      });
    }
    chips.innerHTML = '<span style="width:100%">' +
      (en() ? "Try these:" : "ये खोजकर देखो:") + "</span>" +
      POPULAR.map(function (p) {
        return '<button type="button" data-nr-q="' + esc(p) + '">' +
          esc(p) + "</button>"; }).join("");
  };
})();

