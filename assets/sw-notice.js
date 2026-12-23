/* ExamRankers naya-version suchna (13 Dec 2026): extras.js se
   alag — sirf naya service worker sambhalne (controllerchange)
   ya __erSwUpdate.show() par lazy-load hota hai. Test/
   instructions chalte ya type karte samay suchna nahi aati,
   surakshit samay par aati hai; band karne par is session mein
   dobara nahi. Refresh student ke haath mein hai, apne aap
   nahi. Naya suchna sudhaar yahin karo, extras.js mein nahi. */
(function () {
  if (window.__erSwNotice) return;
  window.__erSwNotice = 1;
  var erSwNoticeTimer = null;
        function erSwSafeToShow() {
          if (!document.body) return false;
          if (document.body.classList.contains("player") ||
              document.body.classList.contains("instr")) return false;
          var a = document.activeElement;
          if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" ||
              a.tagName === "SELECT" || a.isContentEditable)) return false;
          return true;
        }
        function erSwShowNotice() {
          erSwNoticeTimer = null;
          try {
            if (sessionStorage.getItem("er-sw-notice-dismissed")) return;
          } catch (e) {}
          if (document.getElementById("er-sw-update")) return;
          if (!erSwSafeToShow()) {
            erSwNoticeTimer = setTimeout(erSwShowNotice, 15000);
            return;
          }
          var en = window.erUiLangPref === "en";
          var bar = document.createElement("div");
          bar.id = "er-sw-update";
          bar.setAttribute("role", "status");
          bar.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);" +
            "bottom:16px;z-index:9999;display:flex;gap:10px;align-items:center;" +
            "max-width:min(94vw,560px);padding:10px 14px;border-radius:14px;" +
            "background:#0c1a36;color:#fff;border:1px solid rgba(255,255,255,.25);" +
            "box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px;line-height:1.4";
          var msg = document.createElement("span");
          msg.textContent = en
            ? "A new version is ready — refresh to get the latest site."
            : "\u0928\u092f\u093e version \u0924\u0948\u092f\u093e\u0930 \u0939\u0948 \u2014 Refresh \u0915\u0930\u0928\u0947 \u0938\u0947 \u0924\u093e\u091c\u093c\u093e site \u092e\u093f\u0932\u0947\u0917\u0940\u0964";
          var go = document.createElement("button");
          go.type = "button";
          go.textContent = en ? "Refresh" : "Refresh \u0915\u0930\u094b";
          go.style.cssText = "flex:0 0 auto;border:0;border-radius:10px;" +
            "padding:8px 14px;background:#f97316;color:#fff;font-weight:700;cursor:pointer";
          go.addEventListener("click", function () { location.reload(); });
          var close = document.createElement("button");
          close.type = "button";
          close.textContent = "\u2715";
          close.setAttribute("aria-label", en ? "Dismiss" : "\u092c\u0902\u0926 \u0915\u0930\u0947\u0902");
          close.style.cssText = "flex:0 0 auto;border:0;background:transparent;" +
            "color:#fff;font-size:16px;cursor:pointer;padding:4px 6px";
          close.addEventListener("click", function () {
            try { sessionStorage.setItem("er-sw-notice-dismissed", "1"); } catch (e) {}
            bar.remove();
          });
          bar.appendChild(msg); bar.appendChild(go); bar.appendChild(close);
          document.body.appendChild(bar);
        }
  window.__erSwNoticeShow = erSwShowNotice;
})();
