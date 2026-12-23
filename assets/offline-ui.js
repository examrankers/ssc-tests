/* ExamRankers offline UI (13 Dec 2026): offline pack, poori
   series offline, aakaar-anumaan/bhandaran prabandhak.
   Pehle ye code assets/extras.js mein tha aur har page ke saath
   load hota tha. Ab extras.js ka erLoadOffline ise page khulne
   ke baad idle samay mein load karta hai (offline page refresh
   par turant). Naya offline sudhaar YAHIN karo. */

/* er-offline-pack: ऑफ़लाइन के लिए टेस्ट सहेजें (12 Dec 2026) */
__erExtrasStyle("er-offline-style", "\n      .er-off-panel{border:2px dashed #0c7a43;border-radius:14px;padding:14px 16px;margin:14px 0;background:rgba(12,122,67,.06)}\n      .er-off-panel h2{margin:0 0 6px;font-size:18px}\n      .er-off-panel p{margin:0 0 10px}\n      .er-off-btn{background:#0c7a43;color:#fff;border:0;border-radius:999px;padding:11px 20px;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer}\n      .er-off-btn[disabled]{opacity:.55;cursor:wait}\n      .er-off-btn-ghost{background:transparent;color:#b3261e;border:1.5px solid #b3261e;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin-left:8px}\n      .er-off-status{font-weight:700;margin-top:8px}\n      .er-off-dl{margin-left:6px;border:1.5px solid #0c7a43;color:#0c7a43;background:transparent;border-radius:999px;padding:8px 11px;font:700 14px/1 system-ui,sans-serif;cursor:pointer;vertical-align:middle}\n      .er-off-dl.is-saved{background:#0c7a43;color:#fff}\n      .er-off-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:12px 14px;margin:10px 0}\n      .er-off-row-meta{opacity:.85;font-size:14px}\n    ");
    (function () {
      var ER_OFFLINE = 1;
      window.ER_OFFLINE = ER_OFFLINE;
      var CACHE_NAME = "examrankers-v1";
      var META_KEY = "erOfflinePacks";
      var curTestId = null;
      function en() { return window.erUiLangPref === "en"; }
      function T(h, e) { return en() ? e : h; }

      function metaGet() {
        try { return JSON.parse(localStorage.getItem(META_KEY) || "{}") || {}; }
        catch (e) { return {}; }
      }
      function metaSet(m) {
        try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) {}
      }
      function fmtSize(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
      }
      function fmtDate(ts) {
        try {
          return new Date(ts).toLocaleDateString(en() ? "en-IN" : "hi-IN",
            { day: "numeric", month: "short", year: "numeric" });
        } catch (e) { return ""; }
      }
      function escOff(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;",
                   '"': "&quot;", "'": "&#39;" }[c];
        });
      }
      function catOf(id) {
        try {
          for (var i = 0; i < CATEGORIES.length; i++)
            if (CATEGORIES[i].id === id) return CATEGORIES[i];
        } catch (e) {}
        return null;
      }
      function imgPaths(cat) {
        var out = {}, list = [];
        function add(v) {
          if (!v) return;
          if (Array.isArray(v)) { v.forEach(add); return; }
          if (typeof v === "string" && v && v.indexOf("data:") !== 0 &&
              !out[v]) { out[v] = 1; list.push(v); }
        }
        (cat && cat.questions || []).forEach(function (q) {
          if (!q) return;
          add(q.img); add(q.imgE); add(q.oi); add(q.oiE);
        });
        return list;
      }
      function cacheOne(cache, url) {
        return fetch(url).then(function (res) {
          if (!res || !res.ok) throw new Error("bad " + url);
          var forSize = res.clone ? res.clone() : res;
          var put = cache ? cache.put(url, res) : Promise.resolve();
          return Promise.resolve(put).then(function () {
            return forSize.blob ? forSize.blob() : null;
          }).then(function (b) { return b ? b.size : 0; });
        });
      }
      function savePack(testId, onProgress) {
        var cat = catOf(testId);
        if (!cat) return Promise.reject(new Error("test nahi mila"));
        var src = null;
        try { src = TB_SOURCES[cat.__src]; } catch (e) {}
        var page = location.pathname.split("/").pop() || "index.html";
        var urls = [page, "index.html", "manifest.webmanifest",
                    "assets/icon-192.png", "assets/icon-512.png"];
        if (src && src.file) urls.push(src.file);
        var seen = {};
        urls = urls.filter(function (u) {
          if (seen[u]) return false; seen[u] = 1; return true;
        });
        var cacheP = (window.caches && caches.open)
          ? caches.open(CACHE_NAME) : Promise.resolve(null);
        return cacheP.then(function (cache) {
          var bytes = 0, done = 0, imgs = [], imgOk = 0, imgFail = 0;
          function step(url) {
            return cacheOne(cache, url).then(function (n) {
              bytes += n; done++;
              if (onProgress) onProgress(done, urls.length + imgs.length);
            }).catch(function () {
              done++;
              if (onProgress) onProgress(done, urls.length + imgs.length);
            });
          }
          var chain = Promise.resolve();
          urls.forEach(function (u) {
            chain = chain.then(function () { return step(u); });
          });
          return chain.then(function () {
            return new Promise(function (resolve) {
              var doneFlag = false;
              function fin() {
                if (!doneFlag) { doneFlag = true; resolve(); }
              }
              /* dheema network: 12 sec baad tasveeron ke bina aage badho,
                 sahjna atke nahi */
              setTimeout(fin, 12000);
              try {
                if (typeof ensureTestData === "function")
                  ensureTestData(testId, fin);
                else fin();
              } catch (e) { fin(); }
            });
          }).then(function () {
            imgs = imgPaths(catOf(testId));
            var c2 = Promise.resolve();
            imgs.forEach(function (u) {
              c2 = c2.then(function () {
                return cacheOne(cache, u).then(function (n) {
                  bytes += n; imgOk++; done++;
                  if (onProgress) onProgress(done, urls.length + imgs.length);
                }).catch(function () {
                  imgFail++; done++;
                  if (onProgress) onProgress(done, urls.length + imgs.length);
                });
              });
            });
            return c2;
          }).then(function () {
            var m = metaGet();
            m[testId] = { name: cat.name || testId,
              src: cat.__src || "", file: src ? src.file : "",
              page: page, bytes: bytes, imgs: imgOk, imgFail: imgFail,
              at: Date.now() };
            metaSet(m);
            return m[testId];
          });
        });
      }
      function removePack(testId) {
        var m = metaGet(), pack = m[testId];
        delete m[testId]; metaSet(m);
        if (!pack || !pack.file || !window.caches || !caches.open)
          return Promise.resolve();
        var shared = Object.keys(m).some(function (k) {
          return m[k] && m[k].file === pack.file;
        });
        if (shared) return Promise.resolve();
        return caches.open(CACHE_NAME).then(function (cache) {
          return cache.delete(pack.file);
        }).catch(function () {});
      }
      window.erOfflineSave = savePack;
      window.erOfflineRemove = removePack;
      window.erOfflineMeta = metaGet;

      /* Instructions page par panel */
      function panelHtml(testId) {
        var pack = metaGet()[testId];
        if (pack) {
          return T('<h2>📥 ऑफ़लाइन सहेजा है ✓</h2>',
                   '<h2>📥 Saved offline ✓</h2>') +
            T('<p>यह टेस्ट बिना इंटरनेट भी खुलेगा। आकार: <b>',
              '<p>This test will open even without internet. Size: <b>') +
            fmtSize(pack.bytes) + '</b>' +
            (pack.imgs ? T(' · तस्वीरें: <b>', ' · Images: <b>') +
              pack.imgs + '</b>' : '') +
            T(' · सहेजा: ', ' · Saved: ') + escOff(fmtDate(pack.at)) + '</p>' +
            T('<button class="er-off-btn" type="button" data-er-off-open>मेरे ऑफ़लाइन टेस्ट</button>',
              '<button class="er-off-btn" type="button" data-er-off-open>My Offline Tests</button>') +
            '<button class="er-off-btn-ghost" type="button" data-er-off-remove="' +
            escOff(testId) + '">' + T('हटाएँ', 'Remove') + '</button>' +
            '<div class="er-off-status" data-er-off-status></div>';
        }
        return T('<h2>📥 ऑफ़लाइन के लिए सहेजें</h2>',
                 '<h2>📥 Save for offline</h2>') +
          T('<p>इंटरनेट बंद होने पर भी यह टेस्ट देने के लिए अभी सहेज लें।</p>',
            '<p>Save this test now so you can take it even when the internet is off.</p>') +
          '<button class="er-off-btn" type="button" data-er-off-save="' +
          escOff(testId) + '">' + T('ऑफ़लाइन सहेजें', 'Save offline') +
          '</button>' +
          '<div class="er-off-status" data-er-off-status></div>';
      }
      function paintPanel() {
        var main = document.getElementById("instr-main");
        if (!main || !curTestId) return;
        var panel = main.querySelector(".er-off-panel");
        if (!panel) {
          panel = document.createElement("section");
          panel.className = "er-off-panel";
          panel.setAttribute("aria-label",
            T("ऑफ़लाइन के लिए सहेजें", "Save for offline"));
          main.insertBefore(panel, main.firstChild);
        }
        var html = panelHtml(curTestId);
        if (panel.__erOffHtml !== html) {
          panel.__erOffHtml = html; panel.innerHTML = html;
        }
      }
      /* Test cards ke paas chhota button */
      function paintCardButtons() {
        var m = metaGet();
        document.querySelectorAll("[data-start],[data-resume]").forEach(function (btn) {
          var id = btn.getAttribute("data-start");
          if (!id || btn.id === "begin-test" ||
              btn.classList.contains("cat-card-main")) return;
          var next = btn.nextElementSibling;
          var dl = (next && next.hasAttribute &&
                    next.hasAttribute("data-er-off-dl")) ? next : null;
          if (!dl) {
            dl = document.createElement("button");
            dl.type = "button";
            dl.className = "er-off-dl";
            dl.setAttribute("data-er-off-dl", id);
            btn.parentNode.insertBefore(dl, btn.nextSibling);
          }
          var saved = !!m[id];
          dl.classList.toggle("is-saved", saved);
          var label = saved ? T("✓ ऑफ़लाइन", "✓ Offline")
                            : T("📥 ऑफ़लाइन", "📥 Offline");
          if (dl.textContent !== label) dl.textContent = label;
          dl.title = saved
            ? T("ऑफ़लाइन सहेजा है — हटाने के लिए दबाएँ",
                "Saved offline — tap to remove")
            : T("ऑफ़लाइन के लिए सहेजें", "Save for offline");
          dl.setAttribute("aria-label", dl.title);
        });
      }
      /* Home par compact card */
      function paintHomeCard() {
        var home = document.querySelector(".tb-home");
        if (!home) return;
        var m = metaGet(), n = Object.keys(m).length;
        var card = document.getElementById("er-offline-card");
        if (!card) {
          card = document.createElement("section");
          card.className = "tb-card";
          card.id = "er-offline-card";
          card.setAttribute("data-home-extra", "");
          var hub = document.getElementById("er-hub-card");
          if (hub && hub.parentNode)
            hub.parentNode.insertBefore(card, hub.nextSibling);
          else home.appendChild(card);
        }
        var total = Object.keys(m).reduce(function (s, k) {
          return s + (m[k].bytes || 0);
        }, 0);
        var cardHtml = T('<h2>📥 मेरे ऑफ़लाइन टेस्ट',
          '<h2>📥 My Offline Tests') +
          (n ? ' — <span class="num">' + n + '</span>' : '') + '</h2>' +
          '<p>' + (n
            ? T('बिना इंटरनेट देने के लिए <b>',
                'Saved for use without internet: <b>') + n +
              T('</b> टेस्ट सहेजे हैं (',
                '</b> test' + (n === 1 ? '' : 's') + ' saved (') +
              fmtSize(total) + (en() ? ').' : ')।')
            : T('किसी टेस्ट के पास 📥 दबाकर उसे बिना इंटरनेट के लिए सहेज लें।',
                'Tap 📥 next to a test to save it for use without the internet.')) +
          '</p><button class="er-off-btn" type="button" data-er-off-open>' +
          T('ऑफ़लाइन टेस्ट खोलें', 'Open Offline Tests') + '</button>';
        if (card.__erOffHtml !== cardHtml) {
          card.__erOffHtml = cardHtml; card.innerHTML = cardHtml;
        }
      }
      function paintAll() {
        try {
          var oc = document.getElementById("side-offline-count");
          if (oc) oc.textContent = Object.keys(metaGet()).length;
        } catch (e) {}
        try { paintPanel(); } catch (e) {}
        try { paintCardButtons(); } catch (e) {}
        try { paintHomeCard(); } catch (e) {}
      }
      /* "मेरे ऑफ़लाइन टेस्ट" page */
      function renderOfflinePage() {
        erSaveView({ v: "offline" });
        var app = document.getElementById("app");
        if (!app) return;
        var m = metaGet(), ids = Object.keys(m);
        ids.sort(function (a, b) { return (m[b].at || 0) - (m[a].at || 0); });
        var total = ids.reduce(function (s, k) {
          return s + (m[k].bytes || 0);
        }, 0);
        var rows = ids.map(function (id) {
          var p = m[id];
          return '<div class="er-off-row"><div><b>' + escOff(p.name) +
            '</b><br><span class="er-off-row-meta">' +
            T('आकार ', 'Size ') +
            fmtSize(p.bytes) +
            (p.imgs ? T(' · तस्वीरें ', ' · Images ') + p.imgs : '') +
            T(' · सहेजा ', ' · Saved ') + escOff(fmtDate(p.at)) +
            '</span></div>' +
            '<div><button class="er-off-btn" type="button" data-start="' +
            escOff(id) + '">' + T('शुरू करें', 'Start') + '</button>' +
            '<button class="er-off-btn-ghost" type="button" data-er-off-remove="' +
            escOff(id) + '">' + T('हटाएँ', 'Remove') +
            '</button></div></div>';
        }).join("");
        app.innerHTML = '<section class="tb-card" id="er-offline-page">' +
          T('<h2>📥 मेरे ऑफ़लाइन टेस्ट</h2>',
            '<h2>📥 My Offline Tests</h2>') +
          '<p>' + (ids.length
            ? T('कुल <b>', 'Total <b>') + ids.length +
              T('</b> टेस्ट · कुल आकार <b>',
                '</b> test' + (ids.length === 1 ? '' : 's') +
                ' · Total size <b>') + fmtSize(total) +
              T('</b>। इंटरनेट बंद हो तो भी ये टेस्ट खुलेंगे।',
                '</b>. These tests will open even when the internet is off.')
            : T('अभी कोई टेस्ट ऑफ़लाइन सहेजा नहीं है। किसी टेस्ट के पास 📥 दबाकर सहेज लें।',
                'No test is saved offline yet. Press 📥 next to a test to save it.')) +
          '</p><p class="er-off-row-meta" id="er-off-storage"></p>' +
          rows +
          '<p><button class="er-off-btn" type="button" data-er-off-back>← ' +
          T('वापस', 'Back') + '</button>' +
          (ids.length
            ? '<button class="er-off-btn-ghost" type="button" data-er-off-clear>' +
              T('सब हटाएँ', 'Remove all') + '</button>'
            : '') + '</p></section>';
        window.scrollTo(0, 0);
        if (navigator.storage && navigator.storage.estimate) {
          navigator.storage.estimate().then(function (est) {
            var el = document.getElementById("er-off-storage");
            if (el && est && est.usage != null)
              el.textContent = T("इस browser में साइट का कुल उपयोग: ",
                "Total site usage in this browser: ") +
                fmtSize(est.usage) +
                (est.quota ? " / " + fmtSize(est.quota) : "");
          }).catch(function () {});
        }
      }
      window.erOfflinePage = renderOfflinePage;

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var save = t.closest("[data-er-off-save]");
        var dl = t.closest("[data-er-off-dl]");
        var rem = t.closest("[data-er-off-remove]");
        if (t.closest("[data-er-off-open]")) { renderOfflinePage(); return; }
        if (t.closest("[data-er-off-back]")) {
          if (typeof renderHome === "function") renderHome();
          return;
        }
        if (t.closest("[data-er-off-clear]")) {
          var ids = Object.keys(metaGet());
          var chain = Promise.resolve();
          ids.forEach(function (id) {
            chain = chain.then(function () { return removePack(id); });
          });
          chain.then(function () { renderOfflinePage(); paintAll(); });
          return;
        }
        if (rem) {
          removePack(rem.getAttribute("data-er-off-remove")).then(function () {
            if (document.getElementById("er-offline-page"))
              renderOfflinePage();
            paintAll();
          });
          return;
        }
        var btn = save || dl;
        if (!btn || btn.disabled) return;
        var testId = btn.getAttribute("data-er-off-save") ||
                     btn.getAttribute("data-er-off-dl");
        if (dl && metaGet()[testId]) {
          removePack(testId).then(paintAll);
          return;
        }
        btn.disabled = true;
        var status = document.querySelector("[data-er-off-status]");
        if (status) status.textContent =
            T("सहेजा जा रहा है…", "Saving…");
        if (dl) btn.textContent = T("सहेजा जा रहा है…", "Saving…");
        savePack(testId, function (done, total) {
          if (status)
            status.textContent = T("सहेजा जा रहा है… ", "Saving… ") +
              done + "/" + total;
        }).then(function (pack) {
          paintAll();
          var st = document.querySelector("[data-er-off-status]");
          if (st) st.textContent = T("✓ सहेज लिया — ", "✓ Saved — ") +
            fmtSize(pack.bytes) +
            (pack.imgFail ? " · " + pack.imgFail +
              T(" तस्वीरें नहीं आईं", " images did not load") : "");
        }).catch(function () {
          btn.disabled = false;
          paintAll();
          var st = document.querySelector("[data-er-off-status]");
          if (st) st.textContent =
            T("सहेजा नहीं गया — इंटरनेट जाँचकर फिर दबाएँ।",
              "Could not save — check the internet and press again.");
        });
      });

      /* current test yaad rakho (login flow nahi chheda) */
      try {
        if (typeof renderInstructions === "function" &&
            !renderInstructions.__erOffWrapped) {
          var orig = renderInstructions;
          var wrapped = function (testId) {
            curTestId = testId;
            var r = orig(testId);
            setTimeout(paintAll, 60);
            return r;
          };
          wrapped.__erOffWrapped = 1;
          renderInstructions = wrapped;
        }
      } catch (e) {}

      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () { queued = false; paintAll(); }, 80);
        }).observe(app, { childList: true, subtree: true,
                       characterData: true });
      }
      /* lazy load: instructions pehle khul chuke hon to current
         test saved view se le lo, panel turant dikhe */
      if (!curTestId) {
        try {
          var sv = JSON.parse(sessionStorage.getItem("tb-view") || "null");
          if (sv && sv.v === "instr" && sv.id) curTestId = sv.id;
        } catch (e) {}
      }
      paintAll();
    })();
    
/* er-offline-series: पूरी सूची ऑफ़लाइन सहेजें (12 Dec 2026) */
__erExtrasStyle("er-offseries-style", "\n      .er-offs-panel{border:2px dashed #0c7a43;border-radius:14px;padding:14px 16px;margin:14px 0;background:rgba(12,122,67,.06)}\n      .er-offs-panel h2{margin:0 0 6px;font-size:18px}\n      .er-offs-panel p{margin:0 0 10px}\n      .er-offs-btn{background:#0c7a43;color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-offs-btn[disabled]{opacity:.55;cursor:wait}\n      .er-offs-ghost{background:transparent;color:#b3261e;border:1.5px solid #b3261e;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-offs-bar{height:12px;border-radius:999px;background:rgba(128,128,128,.25);overflow:hidden;margin:8px 0}\n      .er-offs-bar i{display:block;height:100%;width:0;background:#0c7a43;transition:width .3s}\n      .er-offs-status{font-weight:700;margin-top:6px}\n    ");
    (function () {
      var ER_OFFSERIES = 1;
      window.ER_OFFSERIES = ER_OFFSERIES;
      var running = null; /* {panel, stop} */
      function en() { return window.erUiLangPref === "en"; }
      function T(h, e) { return en() ? e : h; }

      function meta() {
        try {
          return (typeof erOfflineMeta === "function")
            ? erOfflineMeta() : {};
        } catch (e) { return {}; }
      }
      function listIds(list) {
        var seen = {}, ids = [];
        list.querySelectorAll("[data-er-off-dl]").forEach(function (b) {
          var id = b.getAttribute("data-er-off-dl");
          if (id && !seen[id]) { seen[id] = 1; ids.push(id); }
        });
        return ids;
      }
      function panelHtml(ids) {
        var m = meta();
        var saved = ids.filter(function (id) { return !!m[id]; }).length;
        var left = ids.length - saved;
        var h = en()
          ? "<h2>📥 Save the full list offline</h2><p><b>" +
            ids.length + "</b> test" +
            (ids.length === 1 ? "" : "s") + " in this list, <b>" +
            saved +
            "</b> saved" +
            (left ? " — <b>" + left + "</b> remaining. Save them " +
                    "together, then these tests will open even " +
                    "without internet."
                  : " — all saved ✓") + "</p>"
          : "<h2>📥 पूरी सूची ऑफ़लाइन सहेजें</h2><p>इस सूची के <b>" +
            ids.length + "</b> टेस्ट में से <b>" + saved +
            "</b> सहेजे हैं" +
            (left ? " — <b>" + left + "</b> बचे हैं। एक साथ सहेज लें, " +
                    "फिर बिना इंटरनेट भी ये टेस्ट खुलेंगे।"
                  : " — सभी सहेजे हैं ✓") + "</p>";
        if (left) {
          if (left > 5)
            h += '<button class="er-offs-btn" type="button" ' +
              'data-er-offs-save="5">' +
              T('पहले 5 सहेजें', 'Save first 5') + '</button>';
          if (left > 10)
            h += '<button class="er-offs-btn" type="button" ' +
              'data-er-offs-save="10">' +
              T('पहले 10 सहेजें', 'Save first 10') + '</button>';
          h += '<button class="er-offs-btn" type="button" ' +
            'data-er-offs-save="0">' +
            T('सभी बचे हुए (', 'Save all remaining (') + left +
            T(') सहेजें', ')') + '</button>';
        }
        if (saved)
          h += '<button class="er-offs-ghost" type="button" ' +
            'data-er-offs-remove>' +
            T('इस सूची के सहेजे हटाएँ (',
              'Remove saved from this list (') + saved +
            ")</button>" +
            '<button class="er-offs-btn" type="button" ' +
            'data-er-off-open>' +
            T('मेरे ऑफ़लाइन टेस्ट', 'My Offline Tests') + '</button>';
        h += '<div class="er-offs-bar" hidden><i></i></div>' +
          '<div class="er-offs-status" data-er-offs-status></div>';
        return h;
      }
      function paintPanels() {
        if (typeof erOfflineSave !== "function") return;
        document.querySelectorAll(".test-list").forEach(function (list) {
          var ids = listIds(list);
          var prev = list.previousElementSibling;
          var panel = (prev && prev.classList &&
                       prev.classList.contains("er-offs-panel"))
            ? prev : null;
          if (ids.length < 2) {
            if (panel && (!running || running.panel !== panel))
              panel.remove();
            return;
          }
          if (!panel) {
            panel = document.createElement("section");
            panel.className = "er-offs-panel";
            panel.setAttribute("aria-label",
            T("पूरी सूची ऑफ़लाइन सहेजें",
              "Save the full list offline"));
            list.parentNode.insertBefore(panel, list);
          }
          if (running && running.panel === panel) return;
          var html = panelHtml(ids);
          if (panel.__erOffsHtml !== html) {
            panel.__erOffsHtml = html;
            panel.innerHTML = html;
          }
          panel.__erOffsIds = ids;
        });
      }
      function setStatus(panel, text, done, total) {
        var st = panel.querySelector("[data-er-offs-status]");
        if (st) st.textContent = text;
        var bar = panel.querySelector(".er-offs-bar");
        if (bar) {
          bar.hidden = !(total > 0);
          var fill = bar.querySelector("i");
          if (fill && total > 0)
            fill.style.width = Math.round(done * 100 / total) + "%";
        }
      }
      function saveMany(panel, limit) {
        var ids = panel.__erOffsIds || [];
        var m = meta();
        var todo = ids.filter(function (id) { return !m[id]; });
        if (limit > 0) todo = todo.slice(0, limit);
        if (!todo.length) { paintPanels(); return; }
        var state = { panel: panel, stop: false };
        running = state;
        panel.querySelectorAll("button").forEach(function (b) {
          b.disabled = true;
        });
        var stopBtn = document.createElement("button");
        stopBtn.type = "button";
        stopBtn.className = "er-offs-ghost";
        stopBtn.textContent = T("रोकें", "Stop");
        stopBtn.setAttribute("data-er-offs-stop", "");
        panel.appendChild(stopBtn);
        var done = 0, ok = 0, fail = 0;
        setStatus(panel, T("सहेजा जा रहा है… 0/", "Saving… 0/") +
                  todo.length, 0,
                  todo.length);
        var chain = Promise.resolve();
        todo.forEach(function (id) {
          chain = chain.then(function () {
            if (state.stop) return null;
            return erOfflineSave(id).then(function () { ok++; })
              .catch(function () { fail++; })
              .then(function () {
                done++;
                setStatus(panel,
                  (state.stop ? T("रोका गया — ", "Stopped — ")
                              : T("सहेजा जा रहा है… ", "Saving… ")) +
                  done + "/" + todo.length +
                  (fail ? " · " + fail +
                          T(" नहीं सहजे", " not saved") : ""),
                  done, todo.length);
              });
          });
        });
        chain.then(function () {
          running = null;
          panel.__erOffsHtml = null;
          paintPanels();
          var left = (panel.__erOffsIds || []).filter(function (id) {
            return !meta()[id];
          }).length;
          setStatus(panel,
            (state.stop ? T("रोका गया। ", "Stopped. ")
                        : T("हो गया। ", "Done. ")) +
            ok + T(" टेस्ट सहेजे",
                   " test" + (ok === 1 ? "" : "s") + " saved") +
            (fail ? " · " + fail +
                    T(" नहीं सहजे — इंटरनेट जाँचकर फिर दबाएँ",
                      " not saved — check the internet and press again")
                  : "") +
            (left ? " · " + left + T(" बचे हैं", " remaining")
                  : T(" · सभी सहेजे हैं ✓", " · all saved ✓")),
            todo.length, todo.length);
        });
      }
      function removeMany(panel) {
        var ids = (panel.__erOffsIds || []).filter(function (id) {
          return !!meta()[id];
        });
        if (!ids.length) { paintPanels(); return; }
        panel.querySelectorAll("button").forEach(function (b) {
          b.disabled = true;
        });
        setStatus(panel, T("हटाया जा रहा है… 0/", "Removing… 0/") +
                  ids.length, 0,
                  ids.length);
        var done = 0, chain = Promise.resolve();
        ids.forEach(function (id) {
          chain = chain.then(function () {
            return erOfflineRemove(id).catch(function () {})
              .then(function () {
                done++;
                setStatus(panel,
                  T("हटाया जा रहा है… ", "Removing… ") + done + "/" +
                  ids.length,
                  done, ids.length);
              });
          });
        });
        chain.then(function () {
          panel.__erOffsHtml = null;
          paintPanels();
          setStatus(panel, ids.length +
                    T(" टेस्ट हटाए गए।",
                      " test" + (ids.length === 1 ? "" : "s") +
                      " removed."),
                    ids.length, ids.length);
        });
      }
      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-er-offs-stop]")) {
          if (running) running.stop = true;
          return;
        }
        var save = t.closest("[data-er-offs-save]");
        if (save && !save.disabled && !running) {
          var panel = save.closest(".er-offs-panel");
          if (panel)
            saveMany(panel,
                     parseInt(save.getAttribute("data-er-offs-save"),
                              10) || 0);
          return;
        }
        var rem = t.closest("[data-er-offs-remove]");
        if (rem && !rem.disabled && !running) {
          var p2 = rem.closest(".er-offs-panel");
          if (p2) removeMany(p2);
        }
      });
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () {
            queued = false;
            try { paintPanels(); } catch (e) {}
          }, 120);
        }).observe(app, { childList: true, subtree: true,
                       characterData: true });
      }
      try { paintPanels(); } catch (e) {}
    })();
    
/* er-offline-size: ऑफ़लाइन आकार-अनुमान और भंडारण प्रबंधक (12 Dec 2026) */
__erExtrasStyle("er-offsize-style", "\n      .er-os-btn{background:transparent;color:#0c7a43;border:1.5px solid #0c7a43;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-os-btn[disabled]{opacity:.55;cursor:wait}\n      .er-os-btn.is-on{background:#0c7a43;color:#fff}\n      .er-os-info{font-weight:700;margin:4px 0 8px}\n      .er-os-warn{color:#b3261e;font-weight:700;margin:4px 0 8px}\n      .er-os-bar{height:12px;border-radius:999px;background:rgba(128,128,128,.25);overflow:hidden;margin:8px 0}\n      .er-os-bar i{display:block;height:100%;width:0;background:#0c7a43;transition:width .3s}\n      .er-os-bar i.is-full{background:#b3261e}\n      .er-os-tools{margin:10px 0}\n    ");
    (function () {
      var ER_OFFSIZE = 1;
      window.ER_OFFSIZE = ER_OFFSIZE;
      var SIZE_KEY = "erOffSizeCache";
      function en() { return window.erUiLangPref === "en"; }
      function T(h, e) { return en() ? e : h; }

      function meta() {
        try {
          return (typeof erOfflineMeta === "function")
            ? erOfflineMeta() : {};
        } catch (e) { return {}; }
      }
      function fmt(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024 * 1024)
          return Math.max(1, Math.round(bytes / 1024)) + " KB";
        if (bytes < 1024 * 1024 * 1024)
          return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
      }
      function sizeCache() {
        try {
          return JSON.parse(localStorage.getItem(SIZE_KEY) || "{}") || {};
        } catch (e) { return {}; }
      }
      function fileOf(id) {
        try {
          for (var i = 0; i < CATEGORIES.length; i++) {
            if (CATEGORIES[i].id === id) {
              var src = TB_SOURCES[CATEGORIES[i].__src];
              return src && src.file ? src.file : null;
            }
          }
        } catch (e) {}
        return null;
      }
      function headSize(file, cache) {
        if (cache[file]) return Promise.resolve(cache[file]);
        return fetch(file, { method: "HEAD" }).then(function (res) {
          var n = 0;
          try {
            n = parseInt(res.headers.get("content-length"), 10) || 0;
          } catch (e) {}
          if (n > 0) cache[file] = n;
          return n;
        }).catch(function () { return 0; });
      }
      function freeSpace() {
        if (navigator.storage && navigator.storage.estimate)
          return navigator.storage.estimate().then(function (est) {
            if (!est || !est.quota) return null;
            return { usage: est.usage || 0, quota: est.quota,
                     free: Math.max(0, est.quota - (est.usage || 0)) };
          }).catch(function () { return null; });
        return Promise.resolve(null);
      }
      /* ids ke bache hue teston ka anumaan: shared data-file ek baar */
      function estimate(ids) {
        var m = meta();
        var left = ids.filter(function (id) { return !m[id]; });
        var files = {}, list = [];
        left.forEach(function (id) {
          var f = fileOf(id);
          if (f && !files[f]) { files[f] = 1; list.push(f); }
        });
        var cache = sizeCache(), total = 0, known = 0;
        var chain = Promise.resolve();
        list.forEach(function (f) {
          chain = chain.then(function () {
            return headSize(f, cache).then(function (n) {
              if (n > 0) { total += n; known++; }
            });
          });
        });
        return chain.then(function () {
          try {
            localStorage.setItem(SIZE_KEY, JSON.stringify(cache));
          } catch (e) {}
          return freeSpace().then(function (sp) {
            return { left: left.length, files: list.length,
                     known: known, bytes: total, space: sp };
          });
        });
      }
      function estimateText(r) {
        if (!r.left)
          return T("All Tests सहेजे हैं ✓", "All tests are saved ✓");
        var t = T("अनुमानित आकार: लगभग ", "Estimated size: about ") +
          fmt(r.bytes) + " (" + r.left +
          T(" टेस्ट", " test" + (r.left === 1 ? "" : "s")) +
          (r.files && r.files !== r.left
            ? ", " + r.files + T(" डेटा फ़ाइल", " data files") : "") +
          T(")। तस्वीरों से थोड़ा और बढ़ सकता है।",
            "). Images may add a little more.");
        if (r.known < r.files)
          t += T(" कुछ फ़ाइलों का आकार नहीं मिल पाया, असली आकार इससे ज़्यादा हो सकता है।",
                 " Some file sizes could not be read, so the real size may be larger.");
        if (r.space)
          t += T(" इस ब्राउज़र में खाली जगह: लगभग ",
                 " Free space in this browser: about ") +
               fmt(r.space.free) + (en() ? "." : "।");
        return t;
      }
      function isTight(r) {
        return !!(r.space && r.bytes > 0 && r.bytes > r.space.free * 0.9);
      }

      /* suchi panel aur ek-test panel par aakaar button */
      function paintSizeButtons() {
        document.querySelectorAll("[data-er-os-check]")
          .forEach(function (b) {
            var t = T("📏 आकार जाँचें", "📏 Check size");
            if (b.textContent !== t) b.textContent = t;
          });
        document.querySelectorAll(".er-offs-panel").forEach(function (panel) {
          if (panel.querySelector("[data-er-os-check]")) return;
          if (!panel.querySelector("[data-er-offs-save]")) return;
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-os-btn";
          b.setAttribute("data-er-os-check", "series");
          b.textContent = T("📏 आकार जाँचें", "📏 Check size");
          var info = document.createElement("div");
          info.setAttribute("data-er-os-info", "");
          panel.appendChild(b); panel.appendChild(info);
        });
        document.querySelectorAll(".er-off-panel").forEach(function (panel) {
          var save = panel.querySelector("[data-er-off-save]");
          if (!save || panel.querySelector("[data-er-os-check]")) return;
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-os-btn";
          b.setAttribute("data-er-os-check",
                         save.getAttribute("data-er-off-save"));
          b.textContent = T("📏 आकार जाँचें", "📏 Check size");
          var info = document.createElement("div");
          info.setAttribute("data-er-os-info", "");
          panel.appendChild(b); panel.appendChild(info);
        });
      }
      function runCheck(btn) {
        var panel = btn.closest(".er-offs-panel, .er-off-panel");
        if (!panel) return;
        var info = panel.querySelector("[data-er-os-info]");
        var ids;
        if (btn.getAttribute("data-er-os-check") === "series") {
          ids = panel.__erOffsIds || [];
          if (!ids.length) {
            var list = panel.nextElementSibling, seen = {};
            ids = [];
            if (list) list.querySelectorAll("[data-er-off-dl]")
              .forEach(function (x) {
                var id = x.getAttribute("data-er-off-dl");
                if (id && !seen[id]) { seen[id] = 1; ids.push(id); }
              });
          }
        } else {
          ids = [btn.getAttribute("data-er-os-check")];
        }
        btn.disabled = true;
        if (info) { info.className = "er-os-info";
                    info.textContent =
                      T("आकार नापा जा रहा है…", "Measuring size…"); }
        estimate(ids).then(function (r) {
          btn.disabled = false;
          if (!info) return;
          info.className = isTight(r) ? "er-os-warn" : "er-os-info";
          info.textContent = estimateText(r) + (isTight(r)
            ? T(" ⚠ जगह कम है — पहले कुछ पुराने ऑफ़लाइन टेस्ट हटा लें, या पहले 5 ही सहेजें।",
                " ⚠ Low space — first remove some old offline tests, or save only the first 5.")
            : "");
        }).catch(function () {
          btn.disabled = false;
          if (info) { info.className = "er-os-warn";
            info.textContent = T(
              "आकार नहीं नापा जा सका — इंटरनेट जाँचकर फिर दबाएँ।",
              "Could not measure the size — check the internet and press again."); }
        });
      }

      /* "मेरे ऑफ़लाइन टेस्ट" page: bhandaaran-patti + kram + samooh hatana */
      function rowId(row) {
        var b = row.querySelector("[data-start]");
        return b ? b.getAttribute("data-start") : null;
      }
      function paintManager() {
        var page = document.getElementById("er-offline-page");
        if (!page || page.querySelector("[data-er-os-tools]")) return;
        var rows = page.querySelectorAll(".er-off-row");
        if (!rows.length) return;
        var tools = document.createElement("div");
        tools.className = "er-os-tools";
        tools.setAttribute("data-er-os-tools", "");
        var h = '<div class="er-os-bar" data-er-os-bar hidden><i></i></div>' +
          '<div class="er-os-info" data-er-os-space></div>' +
          '<div><b>' + T('क्रम:', 'Order:') + '</b> ' +
          '<button class="er-os-btn is-on" type="button" data-er-os-sort="new">' +
          T('नए पहले', 'Newest first') + '</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="old">' +
          T('पुराने पहले', 'Oldest first') + '</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="big">' +
          T('बड़े पहले', 'Largest first') + '</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="small">' +
          T('छोटे पहले', 'Smallest first') + '</button></div>';
        if (rows.length > 5)
          h += '<div><button class="er-os-btn" type="button" ' +
            'data-er-os-bulk="old">' +
            T('सबसे पुराने 5 हटाएँ', 'Remove 5 oldest') +
            '</button>' +
            '<button class="er-os-btn" type="button" ' +
            'data-er-os-bulk="big">' +
            T('सबसे बड़े 5 हटाएँ', 'Remove 5 largest') +
            '</button></div>';
        h += '<div class="er-os-info" data-er-os-status></div>';
        tools.innerHTML = h;
        var first = rows[0];
        first.parentNode.insertBefore(tools, first);
        freeSpace().then(function (sp) {
          var bar = tools.querySelector("[data-er-os-bar]");
          var txt = tools.querySelector("[data-er-os-space]");
          if (!sp || !bar || !txt) return;
          var pct = Math.min(100, Math.round(sp.usage * 100 / sp.quota));
          bar.hidden = false;
          var fill = bar.querySelector("i");
          fill.style.width = pct + "%";
          if (pct >= 90) fill.className = "is-full";
          txt.textContent = T("इस ब्राउज़र की जगह: ",
              "Space in this browser: ") + fmt(sp.usage) +
            T(" भरी / ", " used / ") + fmt(sp.quota) +
            T(" कुल (", " total (") + pct +
            T("%) · खाली लगभग ", "%) · about ") + fmt(sp.free) +
            T("।", " free.");
          if (pct >= 90) txt.className = "er-os-warn";
        });
      }
      function sortRows(mode, btn) {
        var page = document.getElementById("er-offline-page");
        if (!page) return;
        var m = meta();
        var rows = Array.prototype.slice.call(
          page.querySelectorAll(".er-off-row"));
        rows.sort(function (a, b) {
          var pa = m[rowId(a)] || {}, pb = m[rowId(b)] || {};
          if (mode === "old") return (pa.at || 0) - (pb.at || 0);
          if (mode === "big") return (pb.bytes || 0) - (pa.bytes || 0);
          if (mode === "small") return (pa.bytes || 0) - (pb.bytes || 0);
          return (pb.at || 0) - (pa.at || 0);
        });
        rows.forEach(function (r) { r.parentNode.appendChild(r); });
        page.querySelectorAll("[data-er-os-sort]").forEach(function (x) {
          x.classList.toggle("is-on", x === btn);
        });
      }
      function bulkRemove(mode, btn) {
        var page = document.getElementById("er-offline-page");
        if (!page || typeof erOfflineRemove !== "function") return;
        var m = meta();
        var ids = Object.keys(m);
        ids.sort(function (a, b) {
          return mode === "big"
            ? (m[b].bytes || 0) - (m[a].bytes || 0)
            : (m[a].at || 0) - (m[b].at || 0);
        });
        var todo = ids.slice(0, 5);
        if (!todo.length) return;
        var freed = todo.reduce(function (s, id) {
          return s + (m[id].bytes || 0);
        }, 0);
        if (!window.confirm(todo.length +
            T(" टेस्ट हटाएँ? लगभग ", " tests will be removed. About ") +
            fmt(freed) +
            T(" जगह खाली होगी।", " of space will be freed."))) return;
        btn.disabled = true;
        var chain = Promise.resolve();
        todo.forEach(function (id) {
          chain = chain.then(function () {
            return erOfflineRemove(id).catch(function () {});
          });
        });
        chain.then(function () {
          todo.forEach(function (id) {
            page.querySelectorAll(".er-off-row").forEach(function (r) {
              if (rowId(r) === id) r.remove();
            });
          });
          var left = meta(), n = Object.keys(left).length;
          var total = Object.keys(left).reduce(function (s, k) {
            return s + (left[k].bytes || 0);
          }, 0);
          var head = page.querySelector("p");
          if (head) head.innerHTML = n
            ? T("कुल <b>", "Total <b>") + n +
              T("</b> टेस्ट · कुल आकार <b>",
                "</b> test" + (n === 1 ? "" : "s") +
                " · Total size <b>") + fmt(total) +
              T("</b>। इंटरनेट बंद हो तो भी ये टेस्ट खुलेंगे।",
                "</b>. These tests will open even when the internet is off.")
            : T("अभी कोई टेस्ट ऑफ़लाइन सहेजा नहीं है।",
                "No test is saved offline yet.");
          var st = page.querySelector("[data-er-os-status]");
          if (st) st.textContent = todo.length +
            T(" टेस्ट हटाए गए · लगभग ",
              " tests removed · about ") + fmt(freed) +
            T(" जगह खाली हुई।", " of space freed.");
          btn.disabled = false;
        });
      }

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var chk = t.closest("[data-er-os-check]");
        if (chk && !chk.disabled) { runCheck(chk); return; }
        var srt = t.closest("[data-er-os-sort]");
        if (srt) { sortRows(srt.getAttribute("data-er-os-sort"), srt); return; }
        var blk = t.closest("[data-er-os-bulk]");
        if (blk && !blk.disabled)
          bulkRemove(blk.getAttribute("data-er-os-bulk"), blk);
      });
      function paintAll() {
        try { paintSizeButtons(); } catch (e) {}
        try { paintManager(); } catch (e) {}
      }
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () { queued = false; paintAll(); }, 150);
        }).observe(app, { childList: true, subtree: true,
                       characterData: true });
      }
      paintAll();
    })();
    
