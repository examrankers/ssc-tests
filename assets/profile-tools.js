/* ExamRankers profile tools (13 Dec 2026 speed split).
   PWA Install card (homepage banner + sidebar entry, asli
   Install prompt ya sahi steps) aur pragati-prati (progress
   backup save/restore) ka poora code pehle app.js mein tha aur
   har page par parse hota tha, jabki ye sirf homepage card
   bharne ya profile/sidebar se maangne par chahiye. Ab ye file
   tabhi lazy load hoti hai; test page par ye code aata hi nahi.
   State (erDeferredInstall, erInstallForce, ER_PERSONAL_KEYS)
   aur beforeinstallprompt listener app.js mein rehte hain.
   Naya install/backup sudhaar yahin karo, app.js mein nahi. */
      function erIsStandalone() {
        try {
          return (window.matchMedia &&
            window.matchMedia("(display-mode: standalone)").matches) ||
            window.navigator.standalone === true;
        } catch (e) { return false; }
      }
      function erInstallDismissed() {
        try { return localStorage.getItem("erInstallDismissed") === "1"; }
        catch (e) { return false; }
      }
      function erInstallStepsText() {
        var ua = navigator.userAgent || "";
        if (/iphone|ipad|ipod/i.test(ua))
          return "iPhone / iPad: नीचे Share बटन दबाओ \u2192 Add to Home Screen चुनो \u2192 Add दबाओ।";
        if (/android/i.test(ua))
          return "Android Chrome: ऊपर \u22ee मेनू दबाओ \u2192 Install app या Add to Home screen चुनो।";
        return "Chrome: ऊपर \u22ee मेनू \u2192 Install app चुनो। iPhone: Share \u2192 Add to Home Screen।";
      }
      function erInstallHtml() {
        if (erInstallThanks || erInstallAlready) {
          return '<section class="er-install-card" id="er-install-card" data-home-extra aria-label="App Install">' +
            '<span class="er-install-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17"/></svg></span>' +
            '<div class="er-install-main"><h2>' +
            (erInstallThanks ? "धन्यवाद! App installed \u2713" : "App पहले से Install है \u2713") +
            '</h2><p>अब Home Screen से ExamRankers खोलो।</p>' +
            (erSwActive ? '<p class="er-install-offline">\u2713 Offline-ready — बिना इंटरनेट खुले पेज चलेंगे</p>' : '') +
            '</div><div class="er-install-actions">' +
            '<button class="er-install-later" type="button" data-er-install-later>ठीक है</button>' +
            '</div></section>';
        }
        if (erIsStandalone() || erAppInstalled) return "";
        if (erInstallDismissed() && !erInstallForce) return "";
        return '<section class="er-install-card" id="er-install-card" data-home-extra aria-label="App Install">' +
          '<span class="er-install-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 7v7m0 0 3-3m-3 3-3-3"/><path d="M10.5 18.5h3"/></svg></span>' +
          '<div class="er-install-main"><h2>Install ExamRankers App</h2>' +
          '<p>Home Screen से एक tap में टेस्ट खोलो। अभी 100% फ्री।</p>' +
          (erSwActive ? '<p class="er-install-offline">\u2713 Offline-ready — बिना इंटरनेट खुले पेज चलेंगे</p>' : '') +
          '<div class="er-install-steps" id="er-install-steps"' +
          (erInstallStepsOpen ? '' : ' hidden') + '><p>' + erInstallStepsText() + '</p></div>' +
          '</div><div class="er-install-actions">' +
          '<button class="er-install-btn" type="button" data-er-install>Install App</button>' +
          '<button class="er-install-ghost" type="button" data-er-install-steps aria-expanded="' +
          (erInstallStepsOpen ? "true" : "false") + '">' +
          (erInstallStepsOpen ? "तरीका छिपाओ" : "तरीका देखें") + '</button>' +
          '<button class="er-install-later" type="button" data-er-install-later>बाद में</button>' +
          '</div></section>';
      }
      function erInstallRefresh() {
        var card = document.getElementById("er-install-card");
        if (!card) card = document.getElementById("er-install-slot");
        if (card) {
          var html = erInstallHtml();
          if (html) card.outerHTML = html; else card.remove();
        }
        var side = document.getElementById("side-install");
        if (side) {
          var lbl = side.querySelector(".er-install-side-label");
          if (lbl) lbl.textContent = (erAppInstalled || erIsStandalone())
            ? "App installed \u2713" : "Install App";
          var dot = side.querySelector(".er-install-dot");
          if (dot) dot.hidden = !erSwActive;
        }
        if (window.erUiLangPref === "en" && window.erI18nApply) {
          try { window.erI18nApply(); } catch (e) {}
        }
      }
      function erInstallShowCard() {
        erInstallForce = true;
        var card = document.getElementById("er-install-card");
        if (!card) {
          /* homepage par nahi hain — pehle home, phir card */
          try { renderHome(); } catch (e) {}
          card = document.getElementById("er-install-card");
          if (!card) {
            var hero = document.querySelector(".er-hero");
            if (hero) {
              hero.insertAdjacentHTML("afterend", erInstallHtml());
              card = document.getElementById("er-install-card");
            }
          }
        } else {
          erInstallRefresh();
          card = document.getElementById("er-install-card");
        }
        if (card && card.scrollIntoView)
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        return card;
      }
      function erInstallAction(fromSidebar) {
        if (erAppInstalled || erIsStandalone()) {
          erInstallAlready = true; erInstallThanks = false;
          erInstallShowCard();
          return;
        }
        if (erDeferredInstall) {
          var promptEvent = erDeferredInstall;
          erDeferredInstall = null;
          try {
            var pr = promptEvent.prompt();
            if (pr && pr.catch) pr.catch(function () {
              erInstallStepsOpen = true; erInstallShowCard();
            });
            if (promptEvent.userChoice) {
              promptEvent.userChoice.then(function (choice) {
                if (!choice || choice.outcome !== "accepted") {
                  erInstallStepsOpen = true;
                  erInstallShowCard();
                }
              }).catch(function () {});
            }
          } catch (e) {
            erInstallStepsOpen = true; erInstallShowCard();
          }
          return;
        }
        /* prompt nahi mila — sahi steps dikhao */
        erInstallStepsOpen = true;
        erInstallShowCard();
      }
      document.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-er-install-side]")) {
          closeSidebar();
          erInstallAction(true);
          return;
        }
        if (t.closest("[data-er-install]")) { erInstallAction(false); return; }
        if (t.closest("[data-er-install-steps]")) {
          erInstallStepsOpen = !erInstallStepsOpen;
          erInstallRefresh();
          return;
        }
        if (t.closest("[data-er-install-later]")) {
          erInstallForce = false; erInstallThanks = false;
          erInstallAlready = false; erInstallStepsOpen = false;
          try { localStorage.setItem("erInstallDismissed", "1"); } catch (err) {}
          erInstallRefresh();
        }
      });
      function erBackupCollect() {
        var data = {}, n = 0;
        ER_PERSONAL_KEYS.forEach(function (k) {
          try {
            var v = localStorage.getItem(k);
            if (v != null) { data[k] = v; n++; }
          } catch (e) {}
        });
        return { app: "ExamRank", kind: "progress-backup", version: ER_BACKUP,
          savedAt: new Date().toISOString(), count: n, data: data };
      }
      function erBackupSave() {
        var pack = erBackupCollect();
        if (!pack.count) {
          erBackupStatus("अभी सहेजने के लिए कोई Progress नहीं है — पहले एक टेस्ट दें, फिर प्रति सहेजें।");
          return false;
        }
        try {
          var blob = new Blob([JSON.stringify(pack, null, 2)],
            { type: "application/json" });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "examrankers-pragati-" +
            new Date().toISOString().slice(0, 10) + ".json";
          document.body.appendChild(a);
          a.click();
          setTimeout(function () {
            try { URL.revokeObjectURL(a.href); } catch (e) {}
            a.remove();
          }, 500);
        } catch (e) {
          erBackupStatus("प्रति सहेजी नहीं जा सकी — फिर से कोशिश करें।");
          return false;
        }
        erBackupStatus("प्रति सहेजी गई ✓ फ़ाइल को सुरक्षित जगह रखें — दूसरे फ़ोन/लैपटॉप पर यही फ़ाइल चुनकर Progress वापस मिल जाएगी।");
        return true;
      }
      function erBackupApply(text) {
        var pack;
        try { pack = JSON.parse(text); } catch (e) { pack = null; }
        if (!pack || pack.app !== "ExamRank" ||
            pack.kind !== "progress-backup" ||
            !pack.data || typeof pack.data !== "object" ||
            Array.isArray(pack.data)) {
          erBackupStatus("यह ExamRankers की Progress-प्रति वाली फ़ाइल नहीं लगी — कुछ नहीं बदला। सही फ़ाइल चुनकर फिर कोशिश करें।");
          return false;
        }
        var clean = {}, n = 0;
        for (var i = 0; i < ER_PERSONAL_KEYS.length; i++) {
          var k = ER_PERSONAL_KEYS[i], v = pack.data[k];
          if (v == null) continue;
          if (typeof v !== "string" || v.length > 2000000) {
            erBackupStatus("प्रति की फ़ाइल खराब लगी — कुछ नहीं बदला।");
            return false;
          }
          clean[k] = v; n++;
        }
        if (!n) {
          erBackupStatus("इस प्रति में कोई Progress नहीं मिली — कुछ नहीं बदला।");
          return false;
        }
        var when = pack.savedAt ? String(pack.savedAt).slice(0, 10) : "";
        var ok = true;
        try {
          ok = window.confirm("सहेजी प्रति" + (when ? " (" + when + ")" : "") +
            " से Progress वापस लाएँ?\n\nइस ब्राउज़र की मौजूदा Progress उस प्रति से बदल जाएगी।");
        } catch (e) { ok = true; }
        if (!ok) {
          erBackupStatus("वापस लाना रद्द किया — मौजूदा Progress वैसी की वैसी है।");
          return false;
        }
        ER_PERSONAL_KEYS.forEach(function (key) {
          try {
            if (clean[key] != null) localStorage.setItem(key, clean[key]);
            else localStorage.removeItem(key);
          } catch (e) {}
        });
        try {
          var owner = localStorage.getItem("erAcctOwner") || "";
          if (owner) erAcctStashActive(owner);
        } catch (e) {}
        try { erAcctRefreshMemory(); } catch (e) {}
        try { window.dispatchEvent(new Event("er-lang-pref-check")); } catch (e) {}
        try { closeDropdowns(); } catch (e) {}
        try { renderHome(); } catch (e) {}
        erBackupStatus("Progress वापस आ गई ✓");
        return true;
      }
      function erBackupLoadFile(file) {
        if (!file) return;
        if (file.size > 5000000) {
          erBackupStatus("फ़ाइल बहुत बड़ी है — यह Progress-प्रति नहीं लगी, कुछ नहीं बदला।");
          return;
        }
        var reader = new FileReader();
        reader.onload = function () { erBackupApply(String(reader.result || "")); };
        reader.onerror = function () {
          erBackupStatus("फ़ाइल पढ़ी नहीं जा सकी — कुछ नहीं बदला। फिर कोशिश करें।");
        };
        reader.readAsText(file);
      }

      /* homepage par khaali jagah bani ho to card turant bhar do */
      if (document.getElementById("er-install-slot")) erInstallRefresh();
