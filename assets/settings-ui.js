/* ExamRankers settings code (13 Dec 2026 speed split).
   Kam-data mode aur padhne ki suvidha ka poora code extras.js
   se yahan aaya hai — page khulne ke baad idle samay mein
   erLoadSettings se load hota hai (kam-data chaalu ho ya
   profile menu khule to turant), pehla page halka rehta hai.
   Naya settings sudhaar YAHIN karo. __erExtrasStyle extras.js
   se aata hai, isliye ye file uske baad hi load hoti hai. */
window.__erSettingsUi = 1;
/* er-lowdata: कम डेटा मोड (12 Dec 2026) */
__erExtrasStyle("er-lowdata-style", "\n      .er-ld-imgbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:420px;min-height:72px;margin:8px 0;padding:14px;border:1.5px dashed #0c7a43;border-radius:12px;background:transparent;color:#0c7a43;font:700 15px/1.3 system-ui,sans-serif;cursor:pointer}\n      .er-ld-net{color:#b3261e;font-weight:700;margin:4px 0 8px}\n    ");
    (function () {
      var ER_LOWDATA = 1;
      window.ER_LOWDATA = ER_LOWDATA;
      var KEY = "erLowData";

      function conn() {
        try { return navigator.connection || null; } catch (e) { return null; }
      }
      function isSlow() {
        var c = conn();
        if (!c) return false;
        if (c.saveData) return true;
        if (c.effectiveType === "slow-2g" || c.effectiveType === "2g")
          return true;
        if (c.downlink && c.downlink < 0.5) return true;
        return false;
      }
      function stored() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
      }
      function isOn() {
        var s = stored();
        if (s === "on") return true;
        if (s === "off") return false;
        return isSlow();
      }
      window.erLowDataOn = isOn;
      function netText() {
        var c = conn();
        if (!c || !c.effectiveType)
          return "इंटरनेट की गति इस ब्राउज़र में पता नहीं चलती।";
        var t = "इंटरनेट: " + c.effectiveType.toUpperCase();
        if (c.downlink) t += " · लगभग " + c.downlink + " Mbps";
        if (c.saveData) t += " · Data Saver चालू";
        t += isSlow() ? " · धीमा लग रहा है।" : " · ठीक लग रहा है।";
        return t;
      }

      /* profile menu mein toggle + gati */
      function paintMenu() {
        var menu = document.getElementById("profile-menu");
        if (!menu) return;
        var btn = document.getElementById("er-ld-toggle");
        if (!btn) {
          btn = document.createElement("button");
          btn.className = "menu-item";
          btn.id = "er-ld-toggle";
          btn.type = "button";
          var note = document.createElement("p");
          note.className = "menu-note";
          note.id = "er-ld-note";
          note.setAttribute("aria-live", "polite");
          var anchor = document.getElementById("profile-backup-load");
          if (anchor && anchor.parentNode === menu) {
            menu.insertBefore(btn, anchor.nextSibling);
            menu.insertBefore(note, btn.nextSibling);
          } else {
            menu.appendChild(btn);
            menu.appendChild(note);
          }
        }
        var on = isOn();
        var bt = "🐢 कम डेटा मोड: " + (on ? "चालू ✓" : "बंद");
        if (btn.textContent !== bt) btn.textContent = bt;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        var n = document.getElementById("er-ld-note");
        if (n) {
          var nt = netText() + (on
            ? " तस्वीरें दबाने पर ही खुलेंगी, डेटा बचेगा।"
            : " चालू करने पर तस्वीरें दबाने पर ही खुलेंगी, डेटा बचेगा।");
          if (n.textContent !== nt) n.textContent = nt;
        }
      }

      /* tasveerein dabane par hi load hon */
      function deferImg(img) {
        if (!img || img.__erLdDone) return;
        var src = img.getAttribute("src");
        if (!src || src.indexOf("data:") === 0) return;
        img.__erLdDone = 1;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "er-ld-imgbtn";
        b.setAttribute("data-er-ld-src", src);
        b.setAttribute("data-er-ld-cls", img.className || "q-fig");
        b.setAttribute("data-er-ld-alt", img.getAttribute("alt") || "आकृति");
        b.textContent = "🖼 तस्वीर देखें (दबाने पर खुलेगी)";
        img.parentNode.replaceChild(b, img);
      }
      function restoreBtn(b, keep) {
        var img = document.createElement("img");
        img.className = b.getAttribute("data-er-ld-cls") || "q-fig";
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
        img.setAttribute("alt", b.getAttribute("data-er-ld-alt") || "आकृति");
        img.setAttribute("src", b.getAttribute("data-er-ld-src") || "");
        if (keep) img.__erLdDone = 1;
        b.parentNode.replaceChild(img, b);
      }
      function paintImages() {
        if (isOn()) {
          document.querySelectorAll("img.q-fig, img.opt-img")
            .forEach(deferImg);
        } else {
          document.querySelectorAll("[data-er-ld-src]")
            .forEach(restoreBtn);
        }
      }

      /* offline panel par dheeme internet ki jaankari */
      function paintPanels() {
        document.querySelectorAll(".er-off-panel, .er-offs-panel")
          .forEach(function (panel) {
            var old = panel.querySelector("[data-er-ld-net]");
            if (!isSlow()) { if (old) old.remove(); return; }
            if (old) {
              var ot = "⚠ " + netText() + " सहेजने में समय लग सकता है।";
              if (old.textContent !== ot) old.textContent = ot;
              return;
            }
            var d = document.createElement("div");
            d.className = "er-ld-net";
            d.setAttribute("data-er-ld-net", "");
            d.textContent = "⚠ " + netText() +
              " सहेजने में समय लग सकता है।";
            panel.appendChild(d);
          });
      }

      function paintAll() {
        try { paintMenu(); } catch (e) {}
        try { paintImages(); } catch (e) {}
        try { paintPanels(); } catch (e) {}
      }

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest("#er-ld-toggle")) {
          try {
            localStorage.setItem(KEY, isOn() ? "off" : "on");
          } catch (e) {}
          document.querySelectorAll("img.q-fig, img.opt-img")
            .forEach(function (im) { im.__erLdDone = 0; });
          paintAll();
          return;
        }
        var ph = t.closest("[data-er-ld-src]");
        if (ph) { restoreBtn(ph, true); return; }
      });

      /* dheeme internet par offline sahjne se pehle pushti (capture) */
      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var save = t.closest(
          "[data-er-off-save],[data-er-offs-save],[data-er-off-dl]");
        if (!save || !isSlow()) return;
        var now = Date.now();
        if (save.__erLdOk && now - save.__erLdOk < 120000) return;
        var ok = window.confirm(netText() +
          "\nऑफ़लाइन सहेजने में काफ़ी समय और डेटा लग सकता है।" +
          "\nफिर भी सहेजें?");
        if (!ok) {
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
        save.__erLdOk = now;
      }, true);

      var c = conn();
      if (c && c.addEventListener)
        c.addEventListener("change", paintAll);

      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        new MutationObserver(function () { paintAll(); })
          .observe(app, { childList: true, subtree: true });
      }
      paintAll();
    })();
    
/* er-a11y: पढ़ने की सुविधा (12 Dec 2026) */
__erExtrasStyle("er-a11y-style", "\n      html.er-a11y-big body{zoom:1.12}\n      html.er-a11y-huge body{zoom:1.25}\n      html.er-a11y-spacing body p,html.er-a11y-spacing .q-text,html.er-a11y-spacing .opt-row,html.er-a11y-spacing li,html.er-a11y-spacing .menu-item{line-height:1.75!important;letter-spacing:.02em;word-spacing:.08em}\n      html.er-a11y-contrast body{background:#fff!important;color:#000!important}\n      html.er-a11y-contrast a{color:#0033cc!important;text-decoration:underline!important}\n      html.er-a11y-contrast button,html.er-a11y-contrast input,html.er-a11y-contrast select,html.er-a11y-contrast textarea{border-color:#000!important}\n      html.er-a11y-contrast .q-text,html.er-a11y-contrast .opt-row,html.er-a11y-contrast p,html.er-a11y-contrast li{color:#000!important}\n      html.er-a11y-motion *,html.er-a11y-motion *::before,html.er-a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\n      html.er-a11y-focus :focus-visible{outline:3px solid #b45309!important;outline-offset:2px!important}\n      html.er-a11y-narrow .q-text,html.er-a11y-narrow .sol-body,html.er-a11y-narrow .sol-text,html.er-a11y-narrow .solution-text,html.er-a11y-narrow .q-passage-en{max-width:68ch;margin-left:auto;margin-right:auto}\n      html.er-a11y-target button,html.er-a11y-target [role=button],html.er-a11y-target .opt-row,html.er-a11y-target .menu-item,html.er-a11y-target select,html.er-a11y-target input:not([type=checkbox]):not([type=radio]){min-height:48px!important}html.er-a11y-target button,html.er-a11y-target [role=button]{min-width:44px}html.er-a11y-target input[type=checkbox],html.er-a11y-target input[type=radio]{width:24px;height:24px}\n      html.er-a11y-calm .sidebar,html.er-a11y-calm .topbar,html.er-a11y-calm .er-mnav{opacity:.32;filter:saturate(.55);transition:opacity .25s}html.er-a11y-calm .sidebar:hover,html.er-a11y-calm .sidebar:focus-within,html.er-a11y-calm .topbar:hover,html.er-a11y-calm .topbar:focus-within,html.er-a11y-calm .er-mnav:hover,html.er-a11y-calm .er-mnav:focus-within{opacity:1;filter:none}\n      .er-a11y-back{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px}\n      .er-a11y-panel{background:#fff;color:#111;max-width:460px;width:100%;max-height:90vh;overflow:auto;border-radius:16px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:system-ui,sans-serif}\n      .er-a11y-panel h2{margin:0 0 6px;font-size:22px}\n      .er-a11y-panel p{margin:0 0 14px;color:#444}\n      .er-a11y-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:13px 14px;margin:8px 0;border:1.5px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#111;font:700 16px/1.35 system-ui,sans-serif;cursor:pointer}\n      .er-a11y-row[aria-pressed=\"true\"]{border-color:#0c7a43;background:#e8f7ee}\n      .er-a11y-state{font-weight:800;color:#0c7a43;white-space:nowrap}\n      .er-a11y-preview{border:1.5px dashed #94a3b8;border-radius:12px;padding:12px;margin:14px 0;font-size:17px}\n      .er-a11y-actions{display:flex;gap:10px;margin-top:14px}\n      .er-a11y-actions button{flex:1;padding:12px;border-radius:12px;border:1.5px solid #0c7a43;font:800 16px system-ui,sans-serif;cursor:pointer}\n      .er-a11y-close{background:#0c7a43;color:#fff}\n      .er-a11y-reset{background:#fff;color:#0c7a43}\n    ");
    (function () {
      var KEY = "erA11y";
      var DEF = { size: 0, spacing: false, contrast: false, motion: false, focus: true, lineFocus: false, tint: 0, narrow: false, target: false, calm: false };
      function load() {
        try {
          var v = JSON.parse(localStorage.getItem(KEY) || "{}");
          return { size: (v.size === 1 || v.size === 2) ? v.size : 0,
            spacing: !!v.spacing, contrast: !!v.contrast,
            motion: !!v.motion, focus: v.focus !== false,
            lineFocus: !!v.lineFocus,
            tint: (v.tint >= 1 && v.tint <= 4) ? v.tint : 0, narrow: !!v.narrow, target: !!v.target, calm: !!v.calm };
        } catch (e) { return { size:0, spacing:false, contrast:false, motion:false, focus:true, lineFocus:false, tint:0, narrow:false, target:false, calm:false }; }
      }
      var st = load();
      var lineLoading = false;
      function loadLineFocus() {
        if (window.__erLineFocus) {
          if (window.erLineFocusApply) window.erLineFocusApply(true);
          return;
        }
        if (lineLoading) return;
        lineLoading = true;
        var s = document.createElement("script");
        s.src = "assets/line-focus.js"; s.async = true;
        s.onload = function () {
          lineLoading = false;
          if (window.erLineFocusApply) window.erLineFocusApply();
        };
        s.onerror = function () { lineLoading = false; };
        document.head.appendChild(s);
      }
      var tintLoading = false;
      function loadTint() {
        if (window.__erColorTint) {
          if (window.erColorTintApply) window.erColorTintApply(st.tint);
          return;
        }
        if (tintLoading) return;
        tintLoading = true;
        var s = document.createElement("script");
        s.src = "assets/color-tint.js"; s.async = true;
        s.onload = function () {
          tintLoading = false;
          if (window.erColorTintApply) window.erColorTintApply();
        };
        s.onerror = function () { tintLoading = false; };
        document.head.appendChild(s);
      }
      function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      function apply() {
        var h = document.documentElement;
        h.classList.toggle("er-a11y-big", st.size === 1);
        h.classList.toggle("er-a11y-huge", st.size === 2);
        h.classList.toggle("er-a11y-spacing", st.spacing);
        h.classList.toggle("er-a11y-contrast", st.contrast);
        h.classList.toggle("er-a11y-motion", st.motion);
        h.classList.toggle("er-a11y-focus", st.focus);
        h.classList.toggle("er-a11y-linefocus", st.lineFocus);
        if (st.lineFocus) loadLineFocus();
        else if (window.erLineFocusApply)
          window.erLineFocusApply(false);
        h.classList.toggle("er-a11y-tint", st.tint > 0);
        h.classList.toggle("er-a11y-narrow", st.narrow);
        h.classList.toggle("er-a11y-target", st.target);
        h.classList.toggle("er-a11y-calm", st.calm);
        if (st.tint > 0) loadTint();
        else if (window.erColorTintApply)
          window.erColorTintApply(0);
        paintMenu(); paintPanel();
      }
      window.erA11yState = function () { return JSON.parse(JSON.stringify(st)); };
      function sizeText() { return st.size === 2 ? "बहुत बड़ा" : st.size === 1 ? "बड़ा" : "सामान्य"; }
      function tintText() { return ["बंद", "क्रीम", "गुलाबी", "हरा", "नीला"][st.tint] || "बंद"; }
      function summary() {
        var on = [];
        if (st.size) on.push("अक्षर " + sizeText());
        if (st.spacing) on.push("अधिक अंतर");
        if (st.lineFocus) on.push("पंक्ति फ़ोकस");
        if (st.tint) on.push("रंग-पट्टी " + tintText());
        if (st.narrow) on.push("संकरी पंक्ति");
        if (st.target) on.push("बड़े बटन");
        if (st.calm) on.push("एकाग्रता मोड");
        if (st.contrast) on.push("तेज़ रंग अंतर");
        if (st.motion) on.push("गति कम");
        return on.length ? on.join(" · ") : "सामान्य रूप";
      }
      function paintMenu() {
        var menu = document.getElementById("profile-menu");
        if (!menu) return;
        var btn = document.getElementById("er-a11y-open");
        if (!btn) {
          btn = document.createElement("button");
          btn.className = "menu-item"; btn.id = "er-a11y-open"; btn.type = "button";
          var note = document.createElement("p");
          note.className = "menu-note"; note.id = "er-a11y-note";
          note.setAttribute("aria-live", "polite");
          var anchor = document.getElementById("er-ld-note") || document.getElementById("profile-backup-load");
          if (anchor && anchor.parentNode === menu) {
            menu.insertBefore(btn, anchor.nextSibling);
            menu.insertBefore(note, btn.nextSibling);
          } else { menu.appendChild(btn); menu.appendChild(note); }
        }
        btn.textContent = "👁 पढ़ने की सुविधा";
        var n = document.getElementById("er-a11y-note");
        if (n) n.textContent = "अभी: " + summary() + "। पूरे पृष्ठ पर लागू होता है।";
      }
      function row(id, label, state) {
        return '<button type="button" class="er-a11y-row" id="' + id + '" aria-pressed="' + state + '"><span>' + label + '</span><span class="er-a11y-state">' + (state === "size" ? sizeText() : state === "tint" ? tintText() : state ? "चालू ✓" : "बंद") + '</span></button>';
      }
      function paintPanel() {
        var p = document.getElementById("er-a11y-panel");
        if (!p) return;
        p.querySelector("#er-a11y-size").setAttribute("aria-pressed", st.size ? "true" : "false");
        p.querySelector("#er-a11y-size .er-a11y-state").textContent = sizeText();
        [["spacing","अधिक अंतर — पंक्तियों में जगह"],["narrow","संकरी पंक्ति — लंबी पंक्ति छोटी"],["lineFocus","पंक्ति फ़ोकस — पढ़ी जा रही पंक्ति साफ़"],["contrast","तेज़ रंग अंतर — काला-सफ़ेद स्पष्ट"],["motion","गति कम — हिलना-डुलना बंद"],["focus","चुना हुआ बटन साफ़ दिखे"],["target","बड़े बटन — दबाना आसान"],["calm","एकाग्रता मोड — आस-पास की चीज़ें धुंधली"]].forEach(function (x) {
          var b = p.querySelector("#er-a11y-" + x[0]);
          b.setAttribute("aria-pressed", st[x[0]] ? "true" : "false");
          b.querySelector(".er-a11y-state").textContent = st[x[0]] ? "चालू ✓" : "बंद";
        });
        var tb = p.querySelector("#er-a11y-tint");
        if (tb) {
          tb.setAttribute("aria-pressed", st.tint ? "true" : "false");
          tb.querySelector(".er-a11y-state").textContent = tintText();
        }
        p.querySelector(".er-a11y-preview").textContent = "नमूना: " + summary() + " — सवाल ऐसे दिखेगा।";
      }
      function openPanel() {
        if (document.getElementById("er-a11y-back")) return;
        var back = document.createElement("div");
        back.className = "er-a11y-back"; back.id = "er-a11y-back";
        back.innerHTML = '<div class="er-a11y-panel" id="er-a11y-panel" role="dialog" aria-modal="true" aria-labelledby="er-a11y-title">' +
          '<h2 id="er-a11y-title">👁 पढ़ने की सुविधा</h2><p>जो सुविधा चाहिए, उसे दबाकर चालू करें। पसंद याद रहेगी और हर पृष्ठ पर लागू होगी।</p>' +
          row("er-a11y-size", "अक्षर का आकार", "size") +
          row("er-a11y-spacing", "अधिक अंतर — पंक्तियों में जगह", st.spacing) +
          row("er-a11y-narrow", "संकरी पंक्ति — लंबी पंक्ति छोटी", st.narrow) +
          row("er-a11y-lineFocus", "पंक्ति फ़ोकस — पढ़ी जा रही पंक्ति साफ़", st.lineFocus) +
          row("er-a11y-tint", "रंग-पट्टी — आँखों पर ज़ोर कम", "tint") +
          row("er-a11y-contrast", "तेज़ रंग अंतर — काला-सफ़ेद स्पष्ट", st.contrast) +
          row("er-a11y-motion", "गति कम — हिलना-डुलना बंद", st.motion) +
          row("er-a11y-focus", "चुना हुआ बटन साफ़ दिखे", st.focus) +
          row("er-a11y-target", "बड़े बटन — दबाना आसान", st.target) +
          row("er-a11y-calm", "एकाग्रता मोड — आस-पास की चीज़ें धुंधली", st.calm) +
          '<div class="er-a11y-preview" aria-live="polite"></div>' +
          '<div class="er-a11y-actions"><button type="button" class="er-a11y-reset" id="er-a11y-reset">सामान्य करें</button>' +
          '<button type="button" class="er-a11y-close" id="er-a11y-close">हो गया</button></div></div>';
        document.body.appendChild(back);
        paintPanel();
        var c = document.getElementById("er-a11y-close");
        if (c && c.focus) c.focus();
      }
      function closePanel() {
        var b = document.getElementById("er-a11y-back");
        if (b) b.remove();
      }
      document.addEventListener("click", function (ev) {
        var t = ev.target; if (!t || !t.closest) return;
        if (t.closest("#er-a11y-open")) { openPanel(); return; }
        if (t.closest("#er-a11y-close")) { closePanel(); return; }
        if (t.id === "er-a11y-back") { closePanel(); return; }
        if (t.closest("#er-a11y-size")) { st.size = (st.size + 1) % 3; save(); apply(); return; }
        if (t.closest("#er-a11y-tint")) { st.tint = (st.tint + 1) % 5; save(); apply(); return; }
        var keys = ["spacing", "narrow", "lineFocus", "contrast", "motion", "focus", "target", "calm"];
        for (var i = 0; i < keys.length; i++) {
          if (t.closest("#er-a11y-" + keys[i])) { st[keys[i]] = !st[keys[i]]; save(); apply(); return; }
        }
        if (t.closest("#er-a11y-reset")) {
          st = { size:0, spacing:false, contrast:false, motion:false, focus:true, lineFocus:false, tint:0, narrow:false, target:false, calm:false };
          save(); apply(); return;
        }
      });
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") closePanel();
      });
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        new MutationObserver(function () { paintMenu(); })
          .observe(app, { childList: true, subtree: false });
      }
      apply();
    })();
    
