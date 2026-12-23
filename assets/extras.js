/* Speed (20 Dec 2026): fixer loop roko. Purane mobile fixer
   har 60-250ms mein poora page naap kar wahi inline style
   dobara lagate the; style badalne se MutationObserver phir
   chal padta tha aur phone ka main thread atak jata tha
   (home 40 second tak nahi bharta tha). Ab: wahi style dobara
   nahi lagta, tez interval 1000ms se pehle nahi, aur observer
   jawab 300ms mein ek baar. Design bilkul waisa hi. */
(function(){if(window.__erSpeedGuard)return;window.__erSpeedGuard=1;
 try{var sp=CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty=function(k,v,p){
   try{if(this.getPropertyValue(k)===String(v)&&this.getPropertyPriority(k)===(p||""))return;}catch(e){}
   return sp.call(this,k,v,p);};}catch(e){}
 try{var si=window.setInterval;
  window.setInterval=function(fn,d){
   if(typeof d==="number"&&d>0&&d<1000)d=1000;
   return si.apply(window,[fn,d].concat([].slice.call(arguments,2)));};}catch(e){}
 try{var MO=window.MutationObserver;
  window.MutationObserver=function(cb){
   var last=0,timer=null,pending=null;
   var wrapped=function(records,obs){
    var now=Date.now();pending=[records,obs];
    if(now-last>=300){last=now;var p=pending;pending=null;cb(p[0],p[1]);}
    else if(!timer){timer=setTimeout(function(){timer=null;last=Date.now();
     if(pending){var p=pending;pending=null;cb(p[0],p[1]);}},300-(now-last));}};
   return new MO(wrapped);};
  window.MutationObserver.prototype=MO.prototype;}catch(e){}
})();
/* er-m1410: fixer scheduler — saare 700-1700ms wale fixer interval ek
   kendriya batch mein: page badle/tap/naya hissa aaye to turant, khaali
   baithe phone par keval har ~6s mein ek suraksha batch, woh bhi chhote
   tukdon mein taaki tap na ruke. Dikhawat wahi, phone ka bojh kam. */
(function(){try{
if(window.__erFixSched)return;window.__erFixSched=1;
var realSI=window.setInterval,realCI=window.clearInterval;
var jobs=new Map(),nextId=900000,tick=0,dirty=true,lastHash=location.hash,lastAct=Date.now(),mo=null,running=false,lastBatch=0,pendingForce=false;
function watch(){if(mo||!document.body||!window.MutationObserver)return;
 mo=new (window.__erRealMO||MutationObserver)(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type!=="childList")continue;
  for(var j=0;j<m.addedNodes.length;j++)if(m.addedNodes[j].nodeType===1){dirty=true;return;}
  for(var j=0;j<m.removedNodes.length;j++)if(m.removedNodes[j].nodeType===1){dirty=true;return;}}});
 mo.observe(document.body,{childList:true,subtree:true});}
function runBatch(force){if(document.querySelector('.player-page'))return;/*er-old18 test screen sthir*/tick++;var h=location.hash;if(h!==lastHash){lastHash=h;dirty=true;}
 if(document.hidden)return;if(running){if(force)pendingForce=true;return;}
 var now=Date.now(),recent=now-lastAct<4000;
 if(!force&&now-lastBatch<(recent?1200:3000))return;
 if(!force&&!dirty&&!recent&&now-lastBatch<12000)return;
 lastBatch=now;dirty=false;watch();running=true;window.__erFixStats=(window.__erFixStats||0)+1;
 var list=Array.from(jobs.values()),i=0,chunk=(force||recent)?10:2;window.__erFixJobs=list.length;
 if(mo)mo.disconnect();
 (function step(){var end=Math.min(i+chunk,list.length);
   for(;i<end;i++){try{list[i]();}catch(e){}}
   if(i<list.length){setTimeout(step,0);return;}
   running=false;
   if(mo&&document.body)mo.observe(document.body,{childList:true,subtree:true});
   if(pendingForce){pendingForce=false;setTimeout(function(){runBatch(true);},120);}
   else if(dirty)setTimeout(runBatch,120);
  })();}
realSI(runBatch,1500);
function poke(){lastAct=Date.now();dirty=true;setTimeout(function(){runBatch(true);},60);setTimeout(function(){runBatch(true);},450);setTimeout(function(){runBatch(true);},1300);}
document.addEventListener("pointerdown",poke,true);
document.addEventListener("click",poke,true);
window.addEventListener("hashchange",poke);
window.setInterval=function(fn,d){var args=[].slice.call(arguments,2);
 if(typeof fn==="function"&&d>=700&&d<=1700){var id=++nextId;
  jobs.set(id,function(){fn.apply(null,args);});dirty=true;watch();return id;}
 return realSI.apply(window,arguments);};
window.clearInterval=function(id){if(jobs.has(id)){jobs.delete(id);return;}return realCI(id);};
var RealMO=window.MutationObserver;window.__erRealMO=RealMO;
window.MutationObserver=function(cb){var src="";try{src=String(cb);}catch(e){}
 var fixer=(cb&&(cb.name==="queue"||cb.name==="fit"||cb.name==="check"))||src.indexOf("pend=true")>-1||/^function\s*\(\)\s*\{\s*fit\(\)\s*\}$/.test(src.trim());
 if(!fixer)return new RealMO(cb);
 var id=++nextId;
 this.observe=function(){jobs.set(id,function(){try{cb([],null);}catch(e){}});dirty=true;};
 this.disconnect=function(){jobs.delete(id);};
 this.takeRecords=function(){return[];};};
}catch(e){}})();
/* ExamRankers extras: homepage aur saare category page ka
   saajha code — offline banner, PWA/SW suchna, offline/settings/
   bhasha ke chhote lazy loader (zoom/keyboard/modal/status/
   result/home-card trigger extras-lazy.js mein, idle load). Bhaari code alag fileon mein hai aur zaroorat
   par hi load hota hai, isliye ye file halki rakho. */
function __erExtrasStyle(id, css) {
  var s = document.createElement("style");
  if (id) s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}
    (function () {
      function el(tag, id, css, text) {
        var n = document.createElement(tag);
        n.id = id; n.style.cssText = css; if (text) n.textContent = text;
        document.body.appendChild(n); return n;
      }
      var banner = el("div", "er-offline-banner",
        "display:none;position:fixed;top:0;left:0;right:0;z-index:99999;" +
        "background:#b45309;color:#fff;text-align:center;padding:8px 12px;" +
        "font:600 14px/1.4 system-ui,sans-serif",
        "इंटरनेट बंद है — खुले हुए पेज और टेस्ट ऑफ़लाइन चलेंगे");
      function netState() {
        banner.style.display = navigator.onLine ? "none" : "block";
      }
      window.addEventListener("offline", netState);
      window.addEventListener("online", netState);
      netState();
      /* Install button lazy (13 Dec 2026): button ka poora UI
         assets/pwa-install.js mein hai, sirf beforeinstallprompt
         aane par load hota hai. Stub event yaad rakh leta hai,
         isliye pehli baar bhi button dikhta hai. */
      window.addEventListener("beforeinstallprompt", function (e) {
        if (window.__erPwaInstall) return;
        e.preventDefault();
        window.__erInstallSeed = e;
        if (window.__erPwaInstallLoading) return;
        window.__erPwaInstallLoading = 1;
        var s = document.createElement("script");
        return; /* Install sirf sidebar */ s.src = "assets/pwa-install.js"; s.async = true;
        s.onerror = function () { window.__erPwaInstallLoading = 0; };
        document.head.appendChild(s);
      });
      window.addEventListener("appinstalled", function () {
        window.__erInstallSeed = null;
      });
      /* Naya version suchna (13 Dec 2026): khula tab har 30 minute,
         tab wapas dikhne aur online aane par naya version jaanchta
         hai. Suchna ka poora UI assets/sw-notice.js mein hai aur
         sirf naya worker sambhalne par lazy-load hota hai — aam
         session use download/parse nahi karta. Test/instructions
         chalte ya type karte samay suchna nahi aati, surakshit
         samay par aati hai. Refresh student ke haath mein hai. */
      if ("serviceWorker" in navigator &&
          (location.protocol === "https:" ||
           location.hostname === "localhost")) {
        var erSwReg = null, erSwLastCheck = 0;
        var erSwHadController = !!navigator.serviceWorker.controller;
        var erSwNoticeTimer = null;
        var erSwLoading = null;
        function erSwLoadNotice(cb) {
          if (window.__erSwNoticeShow) { if (cb) cb(); return; }
          if (erSwLoading) { if (cb) erSwLoading.push(cb); return; }
          erSwLoading = cb ? [cb] : [];
          var s = document.createElement("script");
          s.src = "assets/sw-notice.js"; s.async = true;
          s.onload = function () {
            var q = erSwLoading; erSwLoading = null;
            q.forEach(function (f) { f(); });
          };
          s.onerror = function () { erSwLoading = null; };
          document.head.appendChild(s);
        }
        function erSwShowNotice() {
          erSwLoadNotice(function () {
            if (window.__erSwNoticeShow) window.__erSwNoticeShow();
          });
        }
        function erSwCheckUpdate() {
          var now = Date.now();
          if (!erSwReg || now - erSwLastCheck < 300000) return;
          erSwLastCheck = now;
          try {
            var p = erSwReg.update();
            if (p && p.catch) p.catch(function () {});
          } catch (e) {}
        }
        navigator.serviceWorker.addEventListener("controllerchange", function () {
          /* 20 Dec 2026: page apne aap refresh KABHI nahi hoga.
             Pehle naya version aate hi location.reload() ho jata
             tha — har kuchh minute mein update aane se khula page
             baar-baar refresh lagta tha, kaam ke beech mein bhi.
             Ab naya version peeche taiyaar rehta hai, sirf suchna
             aati hai (surakshit samay par); refresh student khud
             kare ya agali baar site khole tab milega. Test ke
             beech mein to bilkul nahi. */
          if (erSwHadController && !erSwNoticeTimer)
            erSwNoticeTimer = setTimeout(erSwShowNotice, 800);
          erSwHadController = true;
        });
        window.addEventListener("load", function () {
          navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
            erSwReg = reg || null;
            erSwLastCheck = Date.now();
            if (reg) reg.update();
          }).catch(function () {});
        });
        setInterval(erSwCheckUpdate, 1800000);
        document.addEventListener("visibilitychange", function () {
          if (!document.hidden) erSwCheckUpdate();
        });
        window.addEventListener("online", erSwCheckUpdate);
        window.__erSwUpdate = { check: erSwCheckUpdate, show: erSwShowNotice };
      }
      window.__erPwa = { version: 1 };
    })();
    
/* er-offline lazy (13 Dec 2026): offline pack/series/size ka
   poora code assets/offline-ui.js mein hai aur ab sirf saved
   pack / series-exams-instructions page / us taraf ke sanket
   (hover/focus/click) / homepage scroll / profile sanket par
   load hota hai — aam homepage session use download/parse
   nahi karta. Offline page refresh par app.js erLoadOffline
   se turant mangta hai. Sudhaar offline-ui.js mein karo. */
(function () {
  var loading = null;
  window.erLoadOffline = function (cb) {
    if (window.erOfflinePage) { if (cb) cb(true); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    if (window.erLoadHomeCss) window.erLoadHomeCss(function () {});
    var s = document.createElement("script");
    s.src = "assets/offline-ui.js"; s.async = true;
    s.onload = function () {
      var done = function () {
        var q = loading; loading = null;
        q.forEach(function (f) { f(true); });
      };
      if (window.erLoadHomeCss) window.erLoadHomeCss(done); else done();
    };
    s.onerror = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(false); });
    };
    document.head.appendChild(s);
  };
  /* idle load band: sirf zaroorat par load (neeche ke sanket) */
  var wanted = false;
  function load() {
    if (wanted) return;
    wanted = true;
    window.erLoadOffline();
  }
  function savedPacks() {
    try {
      var m = JSON.parse(localStorage.getItem("erOfflinePacks") || "{}");
      return !!(m && Object.keys(m).length);
    } catch (e) { return false; }
  }
  function hashWanted() {
    var h = location.hash || "";
    return h === "#test-series" || h === "#exams" ||
      h.indexOf("#exams-") === 0 ||
      h === "#previous-year-papers" ||
      h.indexOf("#/exam/") === 0 ||
      h.indexOf("#/pyq-bank") === 0 ||
      h === "#/offline" ||
      /^#\/test\/[^/]+$/.test(h);
  }
  function check() { if (savedPacks() || hashWanted()) load(); }
  /* category page seedha series dikhata hai — wahan turant */
  var page = (location.pathname.split("/").pop() || "");
  if (page && page !== "index.html" && /\.html$/.test(page)) load();
  else check();
  window.addEventListener("hashchange", check);
  /* series/exam/test/profile ki taraf sanket milte hi load,
     taaki panel/button page khulne tak taiyaar rahein */
  var SEL = "#profile-btn,[data-side='series']," +
    "[data-side='papers'],[data-side^='cat:'],[data-examlink]," +
    "[data-open-exam],[data-nav-cat],[data-start],[data-resume]," +
    "[data-fresh],[data-series-tab],[data-series-jump]," +
    "[data-pyq-bank],[data-er-allpapers]";
  ["pointerover", "focusin", "click"].forEach(function (type) {
    document.addEventListener(type, function (ev) {
      var t = ev.target;
      if (!wanted && t && t.closest && t.closest(SEL)) load();
    }, true);
  });
  /* homepage par neeche scroll: home card discoverability
     bani rahe — hub card viewport ke paas aate hi load */
  function onScroll() {
    if (!wanted && (window.scrollY || 0) > 700) load();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        load();
      }
    }, { rootMargin: "600px" });
    var tries = 0;
    (function findHub() {
      if (wanted) return;
      var hub = document.getElementById("er-hub-card");
      if (hub) { io.observe(hub); return; }
      if (++tries < 24) setTimeout(findHub, 500);
    })();
  }
})();

/* er-settings lazy (13 Dec 2026): kam-data + padhne-suvidha ka
   poora code assets/settings-ui.js mein hai aur ab sirf saved
   pasand / dheema internet / profile button (hover/focus/click)
   par load hota hai — bina pasand wale aam session use
   download/parse nahi karte. Stub turant erLowDataOn, chuni
   suvidha ki class aur early style lagata hai, pehli paint
   pehle jaisi (koi FOUC nahi). Sudhaar settings-ui.js mein karo. */
(function () {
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
  function lowOn() {
    var s = null;
    try { s = localStorage.getItem("erLowData"); } catch (e) {}
    if (s === "on") return true;
    if (s === "off") return false;
    return isSlow();
  }
  window.ER_LOWDATA = 1;
  window.erLowDataOn = lowOn;
  /* chuni suvidha turant lagu; early style ke niyam
     settings-ui.js ke er-a11y-style jaise hi hain */
  var a11yOn = false, focusOn = true, lineFocusOn = false, tintOn = false, narrowOn = false, targetOn = false, calmOn = false;
  try {
    var v = JSON.parse(localStorage.getItem("erA11y") || "{}");
    var h = document.documentElement;
    h.classList.toggle("er-a11y-big", v.size === 1);
    h.classList.toggle("er-a11y-huge", v.size === 2);
    h.classList.toggle("er-a11y-spacing", !!v.spacing);
    h.classList.toggle("er-a11y-contrast", !!v.contrast);
    h.classList.toggle("er-a11y-motion", !!v.motion);
    h.classList.toggle("er-a11y-focus", v.focus !== false);
    focusOn = v.focus !== false;
    lineFocusOn = !!v.lineFocus;
    h.classList.toggle("er-a11y-linefocus", lineFocusOn);
    tintOn = v.tint >= 1 && v.tint <= 4;
    h.classList.toggle("er-a11y-tint", tintOn);
    narrowOn = !!v.narrow;
    h.classList.toggle("er-a11y-narrow", narrowOn);
    targetOn = !!v.target;
    h.classList.toggle("er-a11y-target", targetOn);
    calmOn = !!v.calm;
    h.classList.toggle("er-a11y-calm", calmOn);
    a11yOn = v.size === 1 || v.size === 2 || !!v.spacing ||
      !!v.contrast || !!v.motion || v.focus === false || lineFocusOn ||
      tintOn || narrowOn || targetOn || calmOn;
  } catch (e) {}
  if (a11yOn || focusOn)
    __erExtrasStyle("er-a11y-early-style", "html.er-a11y-big body{zoom:1.12}html.er-a11y-huge body{zoom:1.25}html.er-a11y-spacing body p,html.er-a11y-spacing .q-text,html.er-a11y-spacing .opt-row,html.er-a11y-spacing li,html.er-a11y-spacing .menu-item{line-height:1.75!important;letter-spacing:.02em;word-spacing:.08em}html.er-a11y-contrast body{background:#fff!important;color:#000!important}html.er-a11y-contrast a{color:#0033cc!important;text-decoration:underline!important}html.er-a11y-contrast button,html.er-a11y-contrast input,html.er-a11y-contrast select,html.er-a11y-contrast textarea{border-color:#000!important}html.er-a11y-contrast .q-text,html.er-a11y-contrast .opt-row,html.er-a11y-contrast p,html.er-a11y-contrast li{color:#000!important}html.er-a11y-motion *,html.er-a11y-motion *::before,html.er-a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}html.er-a11y-focus :focus-visible{outline:3px solid #b45309!important;outline-offset:2px!important}html.er-a11y-narrow .q-text,html.er-a11y-narrow .sol-body,html.er-a11y-narrow .sol-text,html.er-a11y-narrow .solution-text,html.er-a11y-narrow .q-passage-en{max-width:68ch;margin-left:auto;margin-right:auto}html.er-a11y-target button,html.er-a11y-target [role=button],html.er-a11y-target .opt-row,html.er-a11y-target .menu-item,html.er-a11y-target select,html.er-a11y-target input:not([type=checkbox]):not([type=radio]){min-height:48px!important}html.er-a11y-target button,html.er-a11y-target [role=button]{min-width:44px}html.er-a11y-target input[type=checkbox],html.er-a11y-target input[type=radio]{width:24px;height:24px}html.er-a11y-calm .sidebar,html.er-a11y-calm .topbar,html.er-a11y-calm .er-mnav{opacity:.32;filter:saturate(.55);transition:opacity .25s}html.er-a11y-calm .sidebar:hover,html.er-a11y-calm .sidebar:focus-within,html.er-a11y-calm .topbar:hover,html.er-a11y-calm .topbar:focus-within,html.er-a11y-calm .er-mnav:hover,html.er-a11y-calm .er-mnav:focus-within{opacity:1;filter:none}");
  var loading = null;
  window.erLoadSettings = function (cb) {
    if (window.__erSettingsUi) { if (cb) cb(true); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    if (window.erLoadHomeCss) window.erLoadHomeCss(function () {});
    var s = document.createElement("script");
    s.src = "assets/settings-ui.js"; s.async = true;
    s.onload = function () {
      var done = function () {
        var q = loading; loading = null;
        q.forEach(function (f) { f(true); });
      };
      if (window.erLoadHomeCss) window.erLoadHomeCss(done); else done();
    };
    s.onerror = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(false); });
    };
    document.head.appendChild(s);
  };
  /* profile menu ka sanket (hover/focus/click) milte hi load */
  ["pointerover", "focusin", "click"].forEach(function (type) {
    document.addEventListener(type, function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest("#profile-btn"))
        window.erLoadSettings();
    }, true);
  });
  /* saved pasand / dheema internet: turant load */
  if (lowOn() || isSlow() || a11yOn) window.erLoadSettings();
  /* internet baad mein dheema ho to bhi load */
  var c = conn();
  if (c && c.addEventListener)
    c.addEventListener("change", function () {
      if (lowOn() || isSlow()) window.erLoadSettings();
    });
})();

__erExtrasStyle("er-i18n-css", "\n.er-ui-lang{display:inline-flex;align-items:center;border:1.5px solid var(--line,#d7dee8);border-radius:999px;overflow:hidden;background:var(--surface,#fff);flex:none}\n.er-ui-lang button{border:0;background:transparent;color:var(--muted,#5b6b7f);font:inherit;font-size:12.5px;font-weight:700;padding:5px 9px;cursor:pointer;line-height:1.2}\n.er-ui-lang button.on{background:var(--tb-cyan,#0891b2);color:#fff}\n@media(max-width:640px){.er-ui-lang button{font-size:11px;padding:4px 6px}}\n.series-lang,.test-lang,.card-lang{background:rgba(8,145,178,.10);border:1px solid rgba(8,145,178,.35);border-radius:999px;padding:2px 10px}\n.test-lang,.card-lang{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#0090c1}\n.er-lang-ask{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:1200;background:var(--surface,#fff);color:var(--ink,#141a24);border:1.5px solid var(--line,#d7dee8);border-radius:16px;box-shadow:0 12px 40px rgba(10,25,47,.25);padding:14px 16px;text-align:center;max-width:min(92vw,420px)}\n.er-lang-ask p{margin:0 0 10px;font-weight:700;font-size:15px}\n.er-lang-ask .row{display:flex;gap:10px;justify-content:center}\n.er-lang-ask .row button{font:inherit;font-weight:800;font-size:15px;padding:10px 22px;border-radius:999px;border:1.5px solid var(--tb-cyan,#0891b2);background:transparent;color:var(--tb-cyan,#0891b2);cursor:pointer}\n.er-lang-ask .row button:hover{background:var(--tb-cyan,#0891b2);color:#fff}\n.er-lang-ask .x{position:absolute;top:4px;right:8px;border:0;background:transparent;font-size:16px;cursor:pointer;color:var(--muted,#5b6b7f);padding:6px}\n");
/* Interface bhasha: header mein हिंदी | English switch, default
   Hindi, chunav erUiLang mein (logout par stash, wahi account
   par wapas). Bhaari hissa assets/lang-ui.js mein hai — English
   pref par turant, pehli baar 700ms par load; returning
   Hindi user par load NAHI hota — pref watcher (login/
   logout/dusra tab) isi stub mein hai. Dictionary sirf
   English par. Switch stub yahin rehta hai. */
(function () {
  var KEY = "erUiLang";
  function pref() {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  window.erUiLangPref = pref();
  var loading = null;
  function loadLang(cb) {
    if (window.__erLangUi) { if (cb) cb(); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    var s = document.createElement("script");
    s.src = "assets/lang-ui.js"; s.async = true;
    s.onload = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(); });
    };
    s.onerror = function () { loading = null; };
    document.head.appendChild(s);
  }
  window.__erLoadLangUi = loadLang;
  function paint() {
    var p = pref();
    document.querySelectorAll("#er-ui-lang button").forEach(function (b) {
      var on = b.getAttribute("data-ui-lang") === p;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  window.__erLangPaint = paint;
  /* pref bahar se badle (login/logout par stash wapas, ya
     dusra tab) to interface bhi badle — ye halka watcher
     stub mein hai, isliye returning Hindi user ko sirf iske
     liye lang-ui.js idle mein load nahi karna padta */
  var last = pref();
  function watch() {
    var p = pref();
    if (p === last) return;
    last = p;
    window.erUiLangPref = p;
    paint();
    if (p === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
    });
    else location.reload();
  }
  /* event-only watcher: dusra tab = storage event;
     isi tab mein login/logout/backup se pref badle
     to woh code "er-lang-pref-check" bhejta hai;
     tab par wapas aane par ek jaanch aur. Koi
     permanent interval nahi chalta. */
  window.addEventListener("storage", watch);
  window.addEventListener("er-lang-pref-check", watch);
  window.addEventListener("focus", watch);
  document.addEventListener("visibilitychange",
    function () { if (!document.hidden) watch(); });
  function setLang(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    last = v;
    window.erUiLangPref = v;
    paint();
    if (v === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
      /* er-m1655: home par bhasha badalte hi home sahi bhasha mein
         dobara banao — shabd-dar-shabd anuvaad se mile-jule vaakya
         ("Last ... Actual Paper") bante the. Baaki screen par
         dictionary hi chalega, test beech mein reload nahi. */
      try {
        if (document.querySelector(".er-cat-card") &&
            typeof window.renderHome === "function") {
          var y = window.scrollY || 0;
          window.renderHome();
          setTimeout(function () {
            if (window.erI18nApply) window.erI18nApply();
            window.scrollTo(0, y);
          }, 350);
        }
      } catch (e) {}
    });
    else location.reload();
  }
  window.__erSetUiLang = setLang;
  function build() {
    if (document.getElementById("er-ui-lang")) { paint(); return; }
    var host = document.querySelector(".top-icons");
    if (!host) return;
    var wrap = document.createElement("div");
    wrap.className = "er-ui-lang";
    wrap.id = "er-ui-lang";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "भाषा / Language");
    wrap.innerHTML = '<button type="button" data-ui-lang="hi">हिंदी</button>' +
      '<button type="button" data-ui-lang="en">English</button>';
    var langWrap = host.querySelector(".lang-wrap");
    host.insertBefore(wrap, langWrap || host.firstChild);
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-ui-lang]") : null;
      if (b) setLang(b.getAttribute("data-ui-lang"));
    });
    paint();
  }
  function firstVisit() {
    try {
      return !localStorage.getItem(KEY) &&
        !localStorage.getItem("erUiLangAsked");
    } catch (e) { return false; }
  }
  function start() {
    build();
    if (pref() === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
    });
    else if (firstVisit()) setTimeout(function () { loadLang(); }, 700);
    /* returning Hindi user: lang-ui load nahi — watcher upar hai */
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
/* Speed split (13 Dec 2026): zoom/keyboard/modal/status/
   result/home-card ke trigger assets/extras-lazy.js mein hain —
   pehle paint ke liye zaroori nahi. Halka stub: khaali samay
   (idle) ya pehle sparsh/kunji/scroll par load; Data Saver/2g
   par idle load nahi, sirf asal istemaal par. Pehla figure
   click / shortcut / sandesh yaad rakha jata hai aur lazy file
   aate hi wahi kaam ho jata hai. */
(function () {
  if (window.__erExtrasLazy) return;
  var loading = false;
  function load() {
    if (loading || window.__erExtrasLazy) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/extras-lazy.js";
    s.async = true;
    try { s.fetchPriority = "low"; } catch (e) {} /* er-m1817 */
    s.onload = function () { window.__erExtrasLazy = 1; };
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }
  window.__erLoadExtrasLazy = load;
  if (!window.erAnnounce) {
    window.__erStatusEarlyQueue = [];
    window.erAnnounce = function (hi, enText, urgent) {
      if (window.__erStatusLoader) return;
      window.__erStatusEarlyQueue.push(
        ["announce", hi, enText, urgent]);
      load();
    };
  }
  document.addEventListener("click", function (e) {
    if (window.__erExtrasLazy || window.__erImgZoom) return;
    var t = e.target;
    if (t && t.classList &&
        (t.classList.contains("q-fig") ||
         t.classList.contains("opt-img"))) {
      e.preventDefault(); e.stopPropagation();
      window.__erZoomSeed = t;
      load();
    }
  }, true);
  document.addEventListener("keydown", function (e) {
    if (window.__erExtrasLazy) return;
    var t = e.target;
    var typing = t && (t.tagName === "INPUT" ||
      t.tagName === "TEXTAREA" || t.tagName === "SELECT" ||
      t.isContentEditable);
    var busy = document.querySelector(
      ".player-page,.instr-page,.modal-overlay:not([hidden])");
    if (!busy && (e.ctrlKey || e.metaKey) && !e.altKey &&
        (e.key === "k" || e.key === "K") && !typing) {
      e.preventDefault();
      window.__erKeysEarly = "search"; load();
    } else if (!busy && !e.ctrlKey && !e.metaKey && !e.altKey &&
               !typing && (e.key === "/" || e.key === "?")) {
      e.preventDefault();
      window.__erKeysEarly = e.key === "/" ? "search" : "help";
      load();
    } else load();
  }, true);
  /* er-m1817: har pehle sparsh/scroll par extras-lazy nahi -
     wohi sparsh exam/test khol raha hota hai, use pehle raasta.
     Figure/kunji/suchna/focus par upar ke sanket load karte hain,
     baaki idle mein aa jaati hai. Aakhri sparsh yaad rakho taaki
     idle load tap ke turant baad na ghuse. */
  window.__erLastTap = 0;
  document.addEventListener("pointerdown", function () {
    window.__erLastTap = Date.now();
  }, true);
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && t.closest &&
        !t.closest(".modal-overlay,.er-img-zoom")) {
      var el = t.closest(
        "button,a[href],input,select,textarea,[tabindex]");
      if (el) window.__erModalEarlyOut = el;
    }
    load();
  }, true);
  try {
    var conn = navigator.connection || {};
    var slow = conn.saveData ||
      /^(slow-)?2g$/.test(conn.effectiveType || "");
    if (!slow) {
      /* er-m1330: idle load tabhi jab home taiyaar ho */
      var idleTries = 0;
      var idleLoad = function () {
        idleTries++;
        var busyPage = document.querySelector(
          ".player-page,.instr-page");
        var recentTap = Date.now() -
          (window.__erLastTap || 0) < 3000;
        var ready = (document.querySelector(".er-cat-card") &&
            !busyPage && !recentTap) || idleTries > 60;
        if (!ready) { setTimeout(idleLoad, 500); return; }
        if (window.requestIdleCallback)
          requestIdleCallback(load, { timeout: 9000 });
        else load();
      };
      setTimeout(idleLoad, 1200);
    }
  } catch (e) { setTimeout(load, 1800); }
})();

/* Wake Lock (13 Dec 2026): test player khula ho to phone ki
   screen band na ho — lambe test mein baar-baar unlock nahi.
   Player band hote hi lock chhoot jata hai; tab wapas dikhne
   par dobara lag jata hai. Browser support na ho to chup. */
(function () {
  if (!("wakeLock" in navigator)) return;
  var lock = null, want = false;
  window.__erWakeLock = "off";
  function acquire() {
    if (lock || !want || document.visibilityState !== "visible") return;
    navigator.wakeLock.request("screen").then(function (l) {
      lock = l; window.__erWakeLock = "on";
      l.addEventListener("release", function () {
        if (lock === l) { lock = null; window.__erWakeLock = "off"; }
      });
      if (!want) release();
    }).catch(function () { window.__erWakeLock = "denied"; });
  }
  function release() {
    if (lock) { var l = lock; lock = null; l.release().catch(function () {}); }
    window.__erWakeLock = "off";
  }
  function check() {
    var inTest = !!document.querySelector(".player-page");
    if (inTest === want) { if (inTest) acquire(); return; }
    want = inTest;
    if (want) acquire(); else release();
  }
  new MutationObserver(check).observe(document.documentElement,
    { childList: true, subtree: true });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") check();
  });
  check();
})();

/* Test-start prefetch (13 Dec 2026): Start/Resume card par
   hover (120ms dwell), keyboard focus ya touch ka sanket
   milte hi us test ki file (assets/t/<id>.js) aur player code
   (test-ui.js, player-shared.js) low-priority prefetch ho
   jaata hai — click tak cache garam, test turant khulta hai.
   Sirf login wale ke liye; Low Data / Data Saver / 2G par
   bilkul nahi. Ek page par zyada se zyada 6 test, har file
   ek hi baar. Card ke upar se guzarne par kuch nahi hota. */
(function () {
  var done = {}, count = 0, timer = null, pending = null;
  window.__erPrefetched = [];
  function allowed() {
    try {
      if (!localStorage.getItem("erProfile")) return false;
      if (window.erLowDataOn && window.erLowDataOn()) return false;
      var c = navigator.connection || {};
      if (c.saveData || /^(slow-)?2g$/.test(c.effectiveType || ""))
        return false;
    } catch (e) { return false; }
    return !document.hidden;
  }
  function warm(url) {
    if (done[url]) return;
    done[url] = 1;
    var l = document.createElement("link");
    l.rel = "prefetch"; l.as = "script"; l.href = url;
    document.head.appendChild(l);
    window.__erPrefetched.push(url);
  }
  function warmTest(id) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(id || "")) return;
    if (done["assets/t/" + id + ".js"] || count >= 6) return;
    if (!allowed()) return;
    count++;
    warm("assets/test-ui.js");
    warm("assets/player-shared.js");
    warm("assets/t/" + id + ".js");
    if (!done["assets/test.css"]) {
      done["assets/test.css"] = 1;
      var lc = document.createElement("link");
      lc.rel = "prefetch"; lc.as = "style";
      lc.href = "assets/test.css";
      document.head.appendChild(lc);
    }
  }
  function targetOf(e) {
    var t = e.target;
    if (!t || !t.closest) return null;
    var el = t.closest("[data-start],[data-resume],[data-fresh]");
    if (!el) return null;
    return el.getAttribute("data-start") ||
           el.getAttribute("data-resume") ||
           el.getAttribute("data-fresh");
  }
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType && e.pointerType !== "mouse" &&
        e.pointerType !== "pen") return;
    var id = targetOf(e);
    if (!id || id === pending) return;
    pending = id;
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (pending === id) warmTest(id);
    }, 120);
  }, { passive: true });
  document.addEventListener("pointerout", function (e) {
    var id = targetOf(e);
    if (id && id === pending &&
        !(e.relatedTarget && e.relatedTarget.closest &&
          e.relatedTarget.closest(
            "[data-start],[data-resume],[data-fresh]"))) {
      pending = null;
      clearTimeout(timer);
    }
  }, { passive: true });
  document.addEventListener("focusin", function (e) {
    var id = targetOf(e);
    if (id) warmTest(id);
  });
  document.addEventListener("touchstart", function (e) {
    var id = targetOf(e);
    if (id) warmTest(id);
  }, { passive: true });
})();

/* er-m1730: My Study/Practice page par class, taaki mobile CSS heading/jump chips dikha sake */
(function(){function f(){try{document.documentElement.classList.toggle('er-m1730-study',/^#(my-study|practice-centre)$/.test(location.hash||''))}catch(e){}}window.addEventListener('hashchange',f);f();0/*er-old18 interval band*/;})();

/* er-m1745: mobile test screen par timer upar wali line mein, bhasha/filter Q wali line mein (section poori chaudaai lein), sawal card ke andar scroll aur chaaron option ek screen par; desktop par wapas asal jagah. Kendra button ka Hinglish aur hero ka kata vaakya bhi theek. */
(function(){var textDone=false,styled=[];
function fixText(){if(textDone)return;var found=0;try{
 var btns=document.querySelectorAll('button');for(var i=0;i<btns.length;i++){if(btns[i].textContent.indexOf('विषय-wise केंद्र देखो')>-1){btns[i].textContent=btns[i].textContent.replace('विषय-wise केंद्र देखो','विषय के अनुसार केंद्र देखो');found++}}
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){if(n.nodeValue&&n.nodeValue.indexOf('तैयारी,टेस्ट')>-1){n.nodeValue=n.nodeValue.replace('तैयारी,टेस्ट','तैयारी, टेस्ट');found++}else if(n.nodeValue&&/तैयारी,$/.test(n.nodeValue.trim())){n.nodeValue=n.nodeValue.replace(/तैयारी,(\s*)$/,'तैयारी, ');found++}}
 if(found>=2)textDone=true;}catch(e){}}
function set(el,props){if(!el)return;for(var k in props)el.style.setProperty(k,props[k],'important');if(styled.indexOf(el)<0)styled.push(el)}
function clearAll(){styled.forEach(function(el){try{el.removeAttribute('style')}catch(e){}});styled=[]}
function f(){try{fixText();
 var pp=document.querySelector('.player-page');
 var on=!!(pp&&pp.querySelector('.tb-sections'));
 document.documentElement.classList.toggle('er-m1745-test',on);
 if(!on)return;
 var head=pp.querySelector('.q-head-row'),tools=head?head.querySelector('.q-tools'):null;
 if(window.innerWidth<=640){
  var timer=head?head.querySelector('.q-timer'):null,right=pp.querySelector('.tb-top-right');
  if(timer&&right)right.insertBefore(timer,right.firstChild);
  var sel=pp.querySelector('.tb-sections .tb-sections-right');
  if(sel&&head&&!pp.querySelector('.sol-body'))head.insertBefore(sel,tools||null);
  set(pp,{'display':'flex','flex-direction':'column','height':'100dvh','max-height':'100dvh','overflow':'hidden','box-sizing':'border-box'});
  set(pp.querySelector('.tb-topbar'),{'flex':'0 0 auto','display':'flex','align-items':'center','gap':'6px'});
  set(pp.querySelector('.tb-title-wrap'),{'flex':'1 1 auto','min-width':'0'});
  set(right,{'flex':'0 0 auto','display':'flex','align-items':'center','gap':'6px','width':'auto','height':'auto'});
  set(pp.querySelector('.tb-top-right .q-timer'),{'font-size':'14px','font-weight':'800','padding':'7px 10px','border-radius':'999px','background':'#f97316','color':'#fff','white-space':'nowrap','line-height':'1'});
  set(pp.querySelector('.q-prog'),{'flex':'0 0 auto'});
  var sec=pp.querySelector('.tb-sections');
  var shortH=window.innerHeight<=760;
  set(sec,{'flex':'0 0 auto','height':shortH?'42px':'48px','display':'flex','align-items':'center'});
  if(sec)set(sec.firstElementChild,{'flex':'1 1 auto','width':'100%','display':'flex','gap':'5px','min-width':'0'});
  pp.querySelectorAll('.tb-sections .section-pill').forEach(function(p){set(p,{'flex':'1 1 0','min-width':'0','height':'42px' /* er-ac1740 */,'min-height':'42px' /* er-ac1740 */,'display':'flex','align-items':'center','justify-content':'center','font-size':'13.5px','padding':'0 3px','white-space':'nowrap','overflow':'hidden'})});
  set(pp.querySelector('.player-main'),{'flex':'1 1 auto','min-height':'0','display':'flex','position':'relative'});
  set(pp.querySelector('.q-area'),{'flex':'1 1 auto','min-width':'0','min-height':'0','display':'flex','flex-direction':'column','overflow':'hidden','height':'100%','max-height':'100%','align-self':'stretch','justify-content':'flex-start'});
  set(head,{'flex':'0 0 auto','display':'flex','flex-wrap':'wrap','align-items':'center','gap':'4px','height':'auto'});
  var meta=head?head.querySelector('.q-head-meta'):null;
  if(meta){set(meta,{'flex':'0 0 auto' /*er-c0300*/,'gap':'4px'});meta.querySelectorAll('*').forEach(function(c){set(c,{'font-size':'10.5px','padding':'2px 6px','white-space':'nowrap'})})}
  var sels=head?head.querySelector('.tb-sections-right'):null;
  set(sels,{'margin-left':'auto','display':'flex','gap':'5px','flex':'0 0 auto'});
  if(sels&&sels.children.length>=2){
    set(sels.children[0],{'width':'84px','min-width':'84px','flex':'0 0 84px','height':'44px','min-height':'44px','font-size':'13px','padding':'0 4px'});
    set(sels.children[1],{'width':'52px','min-width':'52px','flex':'0 0 52px','height':'44px','min-height':'44px','font-size':'13px','padding':'0 4px','display':window.innerWidth<390?'none':'block'});
  }
  if(tools&&!tools.classList.contains('tools-open')){set(tools,{'flex':'1 1 100%','display':'flex','gap':'6px','width':'100%','position':'static'});
   tools.querySelectorAll('.tool-btn').forEach(function(b){var bt=b.textContent.trim();set(b,{'flex':bt==='Bookmark'?'1.42 1 0':bt==='Mark'?'.78 1 0':'.92 1 0','font-size':bt==='Bookmark'?'13px':'13.5px','min-width':'0','height':shortH?'44px':'48px','min-height':shortH?'44px':'48px','white-space':'nowrap','grid-column':'auto'})});}
  set(pp.querySelector('.er-stem'),{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto' /*er-ac1900*/,'-webkit-overflow-scrolling':'touch'});
  set(pp.querySelector('.q-text'),{'font-size':shortH?'16px':'17px','line-height':'1.45'});
  set(pp.querySelector('.opt-rows'),{'flex':'0 0 auto','min-height':'0','overflow-y':'visible','display':'flex','flex-direction':'column','gap':shortH?'6px':'8px','height':'auto'});
  pp.querySelectorAll('.opt-wrap').forEach(function(w2){set(w2,{'margin':'0','flex':'1 1 0','min-height':'60px','display':'flex','height':'auto'})});
  pp.querySelectorAll('.opt-row').forEach(function(o){set(o,{'min-height':'58px','padding':'10px 38px 10px 10px','font-size':'16px','line-height':'1.3' /*er-ac1900*/,'flex':'0 0 auto'})});
  pp.querySelectorAll('.opt-text').forEach(function(t){set(t,{'font-size':shortH?'14.5px':'16.5px','line-height':'1.3'})});
  if(shortH)pp.querySelectorAll('.player-footer .foot-btn').forEach(function(b){set(b,{'height':'48px','min-height':'48px'})});
  set(pp.querySelector('.player-footer'),{'flex':'0 0 auto'});
  if(head&&/Question No\./.test(head.textContent)){set(pp.querySelector('.q-area'),{'overflow-y':'auto'});set(pp.querySelector('.er-stem'),{'flex':'0 0 auto','height':'auto','overflow-y':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)'} /*er-ac1900*/)}
 }else{
  clearAll();
  var t2=pp.querySelector('.tb-top-right .q-timer');
  if(t2&&head)head.insertBefore(t2,tools||null);
  var s2=head?head.querySelector('.tb-sections-right'):null,sec2=pp.querySelector('.tb-sections');
  if(s2&&sec2)sec2.appendChild(s2);
 }}catch(e){}}
f();0/*er-old18 interval band*/;})();

/* er-m1810: figure/table note ek tap par poora khule, dobara tap par chhota */
(function(){if(window.__erM1810)return;window.__erM1810=1;
 document.addEventListener('click',function(e){var n=e.target.closest&&e.target.closest('.lang-note');if(n)n.classList.toggle('er-note-open');},true);
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{
  if(window.innerWidth>640)return;
  set(document.querySelector('.topbar-in'),{'gap':'2px','padding-left':'4px','padding-right':'4px'});
  set(document.querySelector('.topbar-brand'),{'gap':'4px','min-width':'0','padding':'0 2px'});
  set(document.querySelector('.brand-mark'),{'width':'22px','height':'22px','flex':'0 0 22px'});
  set(document.querySelector('.brand-text'),{'font-size':'13px','letter-spacing':'-.03em','white-space':'nowrap'});
  all('.er-ui-lang button',{'padding':'0 7px','font-size':'13px','min-width':'0'});
  all('.er-cat-card',{'overflow':'hidden','min-width':'0'});
  all('.er-cat-card h3',{'font-size':'14.5px','line-height':'1.2','overflow-wrap':'break-word','min-width':'0','white-space':'normal','word-break':'break-word'});
  all('.er-cat-counts',{'font-size':'12px','line-height':'1.35'});
  var page=document.querySelector('.instr-page');if(!page)return;
  set(page,{'padding-bottom':'104px'});
  set(page.querySelector('.instr-col'),{'padding':'8px 12px 12px'});
  set(page.querySelector('.instr-title'),{'font-size':'19px','line-height':'1.25','margin':'2px 0 4px'});
  set(page.querySelector('.instr-sub'),{'font-size':'12.5px','line-height':'1.4','margin':'0 0 4px'});
  set(page.querySelector('.instr-sec-line'),{'font-size':'12.5px','line-height':'1.45','margin':'0 0 8px'});
  set(page.querySelector('.instr-lang-row'),{'min-height':'44px','margin':'0 0 8px','gap':'10px'});
  set(page.querySelector('.instr-lang-select'),{'height':'44px','min-height':'44px','font-size':'15px'});
  set(page.querySelector('.instr-notes'),{'margin':'0 0 8px'});
  all('.instr-panel',{'padding':'10px 38px 10px 10px' /*er-ac1900*/,'margin':'0 0 8px','border-radius':'14px'},page);
  all('.instr-panel h2',{'font-size':'16px','margin':'0 0 6px','line-height':'1.3'},page);
  set(page.querySelector('.instr-list'),{'font-size':'13.5px','line-height':'1.4','margin':'0','padding-left':'20px'});
  all('.instr-list li',{'margin':'0 0 3px'},page);
  set(page.querySelector('.mode-row'),{'gap':'8px'});
  all('.mode-card',{'min-height':'0','height':'auto','padding':'10px 11px','border-radius':'13px'},page);
  all('.mode-card b,.mode-card strong',{'font-size':'15px','line-height':'1.25'},page);
  all('.mode-card span,.mode-card p,.mode-card small',{'font-size':'12px','line-height':'1.35'},page);
  set(page.querySelector('.marking-grid'),{'gap':'8px','font-size':'12.5px','line-height':'1.35'});
  all('.er-instr-fold',{'padding':'0 12px'},page);
  all('.er-instr-fold-head',{'min-height':'44px','display':'flex','align-items':'center','font-size':'14.5px','margin':'0'},page);
  set(page.querySelector('.er-instr-declare'),{'left':'8px','right':'8px','padding':'8px','border-radius':'16px','gap':'8px'});
  set(page.querySelector('.declare-box'),{'min-height':'52px','font-size':'14px','line-height':'1.3','gap':'8px','padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/});
  set(page.querySelector('.declare-box input[type=checkbox]'),{'width':'36px','height':'36px','flex':'0 0 36px','accent-color':'#4f46e5'});
  all('.brand-mark img',{'width':'22px','height':'22px'});
  all('.brand-text b,.brand-text em',{'font-size':'13px'});
  all('.ready-row button,.ready-row .btn',{'min-height':'52px','font-size':'15px','padding':'8px 10px'},page);
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m1830: Tools sheet + drawer band + kendra leak band + Vocabulary batch + search placeholder chhota */
(function(){if(window.__erM1830)return;window.__erM1830=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 document.addEventListener('click',function(e){
  try{
   var item=e.target.closest&&e.target.closest('#sidebar .side-item');
   if(item&&window.innerWidth<=640){setTimeout(function(){var s=document.querySelector('.sidebar-scrim');var sb=document.querySelector('#sidebar');if(sb&&sb.classList.contains('open')){if(s&&getComputedStyle(s).display!=='none')s.click();else{sb.classList.remove('open');sb.hidden=true;}}},90);}
   var more=e.target.closest&&e.target.closest('.er-vocab-more');
   if(more){var g=document.querySelector('.er-vocab-grid');if(g)g.dataset.erLimit=String((+g.dataset.erLimit||12)+12);}
  }catch(err){}
 },false);
 function f(){try{
  if(window.innerWidth>640)return;
  /* search placeholder kata nahi */
  var si=document.querySelector('.header-search input');
  if(si&&/खोजें/.test(si.placeholder||'')&&si.placeholder.length>26)si.placeholder='टेस्ट खोजें — ALP, CGL, NTPC…';
  /* kendra box sirf home / practice / my-study par */
  var h=(location.hash||'').replace(/^#/,'');
  var kendraOk=(h===''||h==='home'||h==='practice-centre'||h==='my-study');
  var kc=document.querySelector('#er-kendra-search-card');
  if(kc){if(kendraOk){kc.style.removeProperty('display');}else set(kc,{'display':'none'});}
  /* Tools sheet */
  var tools=document.querySelector('.q-tools');
  if(tools){
   var qa=tools.closest('.q-area')||tools.parentElement;
   if(tools.classList.contains('tools-open')){
    set(qa,{'position':'relative'});
    var row=tools.closest('.q-head-row');
    var top=row?row.offsetTop:120;
    var bg='#101c4d';try{var c=getComputedStyle(qa).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')bg=c;}catch(e2){}
    set(tools,{'display':'grid','grid-template-columns':'repeat(4,1fr)','gap':'8px','position':'absolute','left':'8px','right':'8px','top':top+'px','z-index':'70','background':bg,'border':'1.5px solid rgba(255,255,255,.28)','border-radius':'16px','padding':'10px','box-shadow':'0 18px 44px rgba(0,0,0,.5)','max-height':'62dvh','overflow-y':'auto','width':'auto','flex':'none'});
    tools.querySelectorAll('.tool-btn,.tool-text-btn').forEach(function(b,i){
     set(b,{'min-width':'0','width':'auto','justify-self':'stretch','flex':'none','white-space':'normal','min-height':'48px','height':'auto','font-size':i<4?'12.5px':'13.5px','line-height':'1.25','padding':i<4?'6px 2px':'6px 8px','text-align':'center','justify-content':'center','grid-column':i<4?'span 1':(b===tools.lastElementChild?'span 4':'span 2')});
    });
   }else if(tools.style.position==='absolute'){
    ['display','grid-template-columns','gap','position','left','right','top','z-index','background','border','border-radius','padding','box-shadow','max-height','overflow-y','width'].forEach(function(p){tools.style.removeProperty(p);});
   }
  }
  /* Vocabulary: pehle 12 shabd, baaki button se */
  var g=document.querySelector('.er-vocab-grid');
  if(g){
   var limit=+g.dataset.erLimit||12;var cards=[].slice.call(g.children);
   cards.forEach(function(c,i){if(i<limit)c.style.removeProperty('display');else set(c,{'display':'none'});});
   var btn=g.parentElement.querySelector('.er-vocab-more');
   if(cards.length>limit){
    if(!btn){btn=document.createElement('button');btn.type='button';btn.className='er-vocab-more btn';g.parentElement.insertBefore(btn,g.nextSibling);}
    btn.textContent='और '+(cards.length-limit)+' शब्द देखो ▾';
    set(btn,{'display':'block','width':'100%','min-height':'52px','margin':'12px 0 4px','border-radius':'14px','font-size':'15px','font-weight':'800'});
   }else if(btn){set(btn,{'display':'none'});}
  }
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m1855: chhote phone (640 unchai) par pehli screen fit — Instructions mein Mode chunna upar, test list mein pehla test pehli screen par, Result action patti ek panktI scroll */
(function(){if(window.__erM1855)return;window.__erM1855=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{
  if(window.innerWidth>640)return;
  /* Instructions: Mode panel Instructions panel se pehle */
  var page=document.querySelector('.instr-page');
  if(page){
   var panels=page.querySelectorAll('.instr-panel'),modeP=null,instrP=null;
   panels.forEach(function(p){var h=p.querySelector('h2');if(!h)return;if(/Mode/.test(h.textContent))modeP=p;if(/^Instructions/.test(h.textContent.trim()))instrP=p;});
   if(modeP&&instrP&&modeP.parentElement===instrP.parentElement&&(instrP.compareDocumentPosition(modeP)&Node.DOCUMENT_POSITION_FOLLOWING)){
    instrP.parentElement.insertBefore(modeP,instrP);
   }
   set(page.querySelector('.instr-title'),{'font-size':'17px','line-height':'1.25','margin':'0 0 2px'});
   set(page.querySelector('.instr-sub'),{'font-size':'11.5px','line-height':'1.35','margin':'0 0 2px','white-space':'nowrap','overflow':'hidden','text-overflow':'ellipsis'});
   set(page.querySelector('.instr-sec-line'),{'font-size':'11.5px','line-height':'1.4','margin':'0 0 6px'});
   set(page.querySelector('.instr-lang-row'),{'min-height':'40px','margin':'0 0 6px'});
   set(page.querySelector('.instr-lang-select'),{'height':'40px','min-height':'40px','font-size':'14.5px'});
   all('.mode-card',{'padding':'8px 10px','min-height':'0'},page);
   all('.mode-card b,.mode-card strong',{'font-size':'14px','line-height':'1.25'},page);
   all('.mode-card span,.mode-card p,.mode-card small',{'font-size':'11px','line-height':'1.3','white-space':'normal','overflow':'visible','text-overflow':'clip','display':'block'},page);
   set(page.querySelector('.mode-row'),{'gap':'6px'});
  }
  /* Test list: pehla test pehli screen par */
  var head=document.querySelector('.series-head');
  if(head){
   set(head,{'padding':'10px 14px','margin':'0 0 8px'});
   set(head.querySelector('h1'),{'font-size':'17px','line-height':'1.25','margin':'0 0 4px'});
   set(head.querySelector('.series-stats'),{'font-size':'12px','line-height':'1.4','gap':'4px','display':'flex','flex-wrap':'wrap','align-items':'center'});
   all('.series-stats>*',{'padding':'2px 6px','font-size':'11.5px','min-height':'0','line-height':'1.3'},head);
   all('.series-stats *',{'font-size':'11.5px'},head);
   all('.series-tabs',{'display':'flex','flex-wrap':'nowrap','overflow-x':'auto','gap':'6px','padding':'2px 2px 6px','scrollbar-width':'none'});
   all('.series-tabs button',{'flex':'0 0 auto','height':'40px','min-height':'40px','font-size':'13px','padding':'0 14px','white-space':'nowrap'});
   all('.series-filter',{'display':'flex','flex-wrap':'nowrap','overflow-x':'auto','gap':'6px','padding':'2px 2px 6px','scrollbar-width':'none'});
   all('.series-filter button',{'flex':'0 0 auto','height':'40px','min-height':'40px','font-size':'13px','padding':'0 14px','white-space':'nowrap'});
   all('.er-offs-panel .er-series-fold-head',{'min-height':'40px','font-size':'14px'});
   all('.series-tab-note',{'font-size':'11.5px','line-height':'1.35','margin':'2px 0','white-space':'nowrap','overflow':'hidden','text-overflow':'ellipsis'});
   all('.test-row',{'padding':'8px 12px','margin':'0 0 8px'});
   all('.crumb',{'margin':'2px 0 4px','min-height':'0'});
   all('.er-offs-panel',{'margin':'2px 0 4px'});
   all('.test-row .start-now,.test-row button',{'min-height':'44px'});
  }
  /* Result: action patti ek panktI, content ko zyada jagah */
  var thanks=document.querySelector('.thanks-card');
  if(thanks){
   var bar=thanks.querySelector('div');
   if(bar){set(bar,{'display':'flex','flex-wrap':'nowrap','overflow-x':'auto','gap':'6px','padding':'4px 2px','scrollbar-width':'none','-webkit-overflow-scrolling':'touch'});
    bar.querySelectorAll('button').forEach(function(b){set(b,{'flex':'0 0 auto','width':'auto','max-width':'170px','min-width':'104px','height':'48px','min-height':'48px','font-size':'13.5px','padding':'4px 10px','white-space':'nowrap'});});
   }
   set(thanks,{'padding':'6px 10px'});
   all('.report-tile',{'padding':'8px 4px','min-height':'0'});
   all('.report-tiles',{'gap':'6px'});
  }
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m1920: Practice Mode mein jawab ke baad hal vikalpon ke upar nahi chadhega — sawal, chaaron vikalp (sahi/galat rang ke saath) aur hal ek hi screen par, hal apne hisse mein scroll; hal ek hi bhasha mein (Hindi chuna to sirf Hindi, English chuna to sirf English); Pause/Submit sheet ke button chhote phone par kate nahi, table ke shabd kate nahi; Doubt jaise page par khaali baingani patti nahi; kendra button Hinglish nahi; chhote tap button bade */
(function(){if(window.__erM1920)return;window.__erM1920=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{
  if(window.innerWidth>640)return;
  var shortH=window.innerHeight<=760;
  /* --- Practice feedback: vikalp poore dikhen, hal neeche apne scroll hisse mein --- */
  document.querySelectorAll('.player-page .q-area').forEach(function(qa){
   var fb=qa.querySelector('.feedback.show');
   if(!fb)return;
   set(qa,{'display':'flex','flex-direction':'column','min-height':'0','overflow':'hidden'});
   set(qa.querySelector('.q-head-row'),{'flex':'0 0 auto'});
   set(qa.querySelector('.er-stem'),{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto' /*er-ac1900*/,'-webkit-overflow-scrolling':'touch'});
   set(qa.querySelector('.opt-rows'),{'flex':'0 0 auto','height':'auto','min-height':'0','overflow':'visible','display':'flex','flex-direction':'column','gap':'6px','margin':'6px 0' /*er-ac1900*/});
   qa.querySelectorAll('.opt-row').forEach(function(o){set(o,{'flex':'0 0 auto','min-height':shortH?'40px':'46px','padding':'5px 10px'});});
   qa.querySelectorAll('.opt-text').forEach(function(t){set(t,{'font-size':shortH?'13.5px':'15px','line-height':'1.3'});});
   set(fb,{'position':'static','flex':'1 1 auto','min-height':'90px','height':'auto','max-height':'none','overflow-y':'auto','-webkit-overflow-scrolling':'touch','margin':'2px 0 0','padding':'10px 38px 10px 10px' /*er-ac1900*/,'box-sizing':'border-box','width':'auto'});
   var head=fb.querySelector('b');
   if(head)set(head,{'color':fb.classList.contains('bad')?'#b91c1c':'#15803d','font-size':'16px','line-height':'1.3','display':'block','margin':'0 0 6px'});
   fb.querySelectorAll('button').forEach(function(b){set(b,{'min-height':'44px','height':'auto','width':'auto','min-width':'96px','padding':'6px 14px','white-space':'nowrap'});});
  });
  /* --- Hal ek hi bhasha mein: chuni bhasha ke hisaab se dusra hissa chhupao --- */
  var sel=document.querySelector('.player-page .view-select, .er-sol-page .view-select');
  var lang=sel?(sel.value||sel.options[sel.selectedIndex].textContent||''):'';
  var wantEn=/^en|English/i.test(lang), wantHi=/^hi|हिंदी/i.test(lang);
  if(wantEn||wantHi){
   document.querySelectorAll('.sol').forEach(function(sol){
    var kids=[].slice.call(sol.children), enStart=-1;
    kids.forEach(function(k,i){if(enStart<0&&k.querySelector&&k.querySelector('.en-chip'))enStart=i;});
    if(enStart<0)return;
    kids.forEach(function(k,i){
     var isEn=i>=enStart;
     if((wantHi&&isEn)||(wantEn&&!isEn&&i>0))set(k,{'display':'none'});
     else if(k.style.getPropertyValue('display')==='none')k.style.removeProperty('display');
    });
   });
  }
  /* --- Pause / Submit / saari modal sheet: button kate nahi, table saaf --- */
  document.querySelectorAll('.modal-overlay').forEach(function(ov){
   set(ov,{'padding':'10px 8px calc(10px + env(safe-area-inset-bottom))','box-sizing':'border-box'});
  });
  document.querySelectorAll('.modal-card').forEach(function(card){
   set(card,{'max-height':'calc(100dvh - 20px)','overflow-y':'auto','-webkit-overflow-scrolling':'touch','padding':'14px 12px 12px','box-sizing':'border-box','margin':'auto'});
   set(card.querySelector('.modal-title'),{'font-size':'19px','line-height':'1.25','margin':'0 0 6px'});
   all('.modal-actions',{'display':'flex','gap':'8px','margin':'10px 0 0','padding':'6px 0 2px','position':'sticky','bottom':'0','background':'inherit'},card);
   all('.modal-actions button',{'flex':'1 1 0','min-height':'48px','height':'auto','font-size':'15.5px','padding':'8px 6px','white-space':'normal','line-height':'1.25'},card);
   all('.tb-table th,.tb-table td',{'padding':'6px 4px','font-size':'12.5px','line-height':'1.3','word-break':'normal','overflow-wrap':'normal'},card);
   all('.tb-table',{'width':'100%','table-layout':'fixed'},card);
   all('.tb-table th',{'font-size':'11px','line-height':'1.25'},card);
   all('.tb-table th:first-child,.tb-table td:first-child',{'width':'30%'},card);
  });
  /* --- Khaali band section ki baingani patti (Doubt/Resume jaise page) --- */
  document.querySelectorAll('.er-study').forEach(function(s){
   if(s.offsetHeight>0&&s.offsetHeight<=14)set(s,{'border':'none','padding':'0','margin':'0','min-height':'0','box-shadow':'none','background':'transparent'});
  });
  /* --- Kendra button Hinglish nahi, har jagah --- */
  document.querySelectorAll('button').forEach(function(b){
   if(b.textContent.indexOf('विषय-wise केंद्र देखो')>-1)b.textContent=b.textContent.replace('विषय-wise केंद्र देखो','विषय के अनुसार केंद्र देखो');
  });
  /* --- Chhote tap button bade: list ke Sections Info, wapas jaayein, chip --- */
  all('.sections-info-btn',{'min-height':'44px','height':'auto','padding':'8px 12px','font-size':'13px'});
  document.querySelectorAll('button').forEach(function(b){
   var t=b.textContent.trim();
   if(t==='← वापस जाएँ'||t==='← वापस')set(b,{'min-height':'44px','height':'auto','padding':'8px 14px'});
  });
  all('input[type=checkbox]',{'width':'32px','height':'32px','min-width':'32px','flex':'0 0 auto'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m1945: Result/Analysis ki section-wise table mobile par tooti thi (11 column ek saath, header ek dusre par, taareekh khadi) — ab har section ek saaf card, naam upar, aankde label ke saath; Section Timer mein chaaron vikalp ek screen par (banner patla, sawal hissa sikuda); Exam Hall mein khaali tools patti ki jagah band, sawal upar se shuru; kendra button ka bacha Hinglish (band karo) theek; Instructions declare checkbox bada tap; Solutions neeche ke button label kate nahi */
(function(){if(window.__erM1945)return;window.__erM1945=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{
  if(window.innerWidth>640)return;
  var shortH=window.innerHeight<=760;
  /* --- Result/Analysis badi table: har section card (inline important, purani specificity se upar) --- */
  document.querySelectorAll('table.tb-table').forEach(function(t){
   if(t.closest('.modal-card'))return;
   var ths=[].slice.call(t.querySelectorAll('thead th, tr:first-child th'));
   if(ths.length<6)return;
   var allLabels=ths.map(function(th){return th.textContent.trim();});
   var visLabels=ths.filter(function(th){return th.offsetWidth>0;}).map(function(th){return th.textContent.trim();});
   set(t,{'display':'block','width':'100%','border':'none','background':'transparent'});
   all('thead',{'display':'none'},t);
   all('tbody',{'display':'block'},t);
   t.querySelectorAll('tbody tr, tr').forEach(function(tr){
    var tds=[].slice.call(tr.children).filter(function(c){return c.tagName==='TD';});
    if(!tds.length)return;
    var labels=(tds.length===allLabels.length)?allLabels:visLabels;
    set(tr,{'display':'grid','grid-template-columns':'repeat(3,minmax(0,1fr))','gap':'8px 10px','border':'1px solid #dbe2f0','border-radius':'14px','padding':'10px 38px 10px 10px' /*er-ac1900*/,'margin':'0 0 10px','background':'#f8faff','box-sizing':'border-box','width':'100%'});
    tds.forEach(function(td,i){
     set(td,{'order':String(i),'display':'block','width':'auto','border':'none','padding':'0','font-size':'15px','font-weight':'700','line-height':'1.3','text-align':'left','white-space':'normal','overflow-wrap':'normal','background':'transparent'});
     if(i===0){set(td,{'grid-column':'1 / -1','font-size':'17px','border-bottom':'1px solid #e2e8f0','padding-bottom':'6px'});return;}
     if(labels[i]&&!td.querySelector('.er-m1945-lab')){
      var lab=document.createElement('span');lab.className='er-m1945-lab';lab.textContent=labels[i];
      td.insertBefore(lab,td.firstChild);
     }
     var l=td.querySelector('.er-m1945-lab');
     if(l)set(l,{'display':'block','font-size':'11px','font-weight':'600','color':'#64748b','margin':'0 0 2px','letter-spacing':'.02em','text-transform':'none'});
    });
   });
   t.classList.add('er-m1945-cards');
  });
  /* --- Analysis upar ke aankde chip: kata nahi --- */
  all('.stat-rows',{'display':'grid','grid-template-columns':'minmax(0,1fr) minmax(0,1fr)','gap':'8px','width':'100%','box-sizing':'border-box'});
  all('.stat-row2',{'min-width':'0','width':'auto','box-sizing':'border-box','font-size':'12.5px','padding':'8px 8px','gap':'4px','overflow':'hidden','white-space':'nowrap'});
  all('.stat-row2 *',{'font-size':'12.5px','min-width':'0','white-space':'nowrap'});
  /* --- Section Timer: banner patla, chaaron vikalp ek screen --- */
  document.querySelectorAll('.player-page .q-area').forEach(function(qa){
   var banner=qa.querySelector('.er-sec-banner');
   if(banner&&banner.offsetHeight>0){
    set(banner,{'min-height':'0','height':'auto','padding':'3px 10px','margin':'4px 0 2px','font-size':'12.5px','line-height':'1.3','white-space':'nowrap','overflow':'hidden','text-overflow':'ellipsis'});
    set(qa.querySelector('.er-stem'),{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','overflow-y':'auto','-webkit-overflow-scrolling':'touch','margin-top':'4px'});
    set(qa.querySelector('.opt-rows'),{'flex':'0 0 auto','gap':'10px','margin':'12px 0 0'});
    qa.querySelectorAll('.opt-row').forEach(function(o){set(o,{'min-height':'58px','padding':'10px 38px 10px 10px'} /*er-ac1900*/);});
    qa.querySelectorAll('.opt-text').forEach(function(t){set(t,{'font-size':'15px','line-height':'1.3'});});
   }
   /* --- Exam Hall: khaali tools patti ki jagah band --- */
   var tools=qa.querySelector('.q-tools');
   if(tools){
    var anyVisible=[].slice.call(tools.querySelectorAll('button,a')).some(function(b){return b.offsetParent!==null&&b.offsetHeight>0;});
    if(!anyVisible)set(tools,{'display':'none','height':'0','margin':'0','padding':'0'});
   }
  });
  /* --- Kendra button: bacha hua Hinglish bhi theek --- */
  document.querySelectorAll('button').forEach(function(b){
   if(b.textContent.indexOf('विषय-wise')>-1)b.textContent=b.textContent.replace(/विषय-wise/g,'विषय के अनुसार');
  });
  /* --- Instructions declare: bada tap --- */
  all('.declare-box',{'min-height':'52px','display':'flex','align-items':'center','gap':'10px','padding':'8px 12px','box-sizing':'border-box'});
  all('.declare-box input[type=checkbox]',{'width':'36px','height':'36px','min-width':'36px','flex':'0 0 auto','accent-color':'#4f46e5'});
  /* --- Solutions/Test neeche ke button: label kata nahi --- */
  document.querySelectorAll('.player-footer button').forEach(function(b){
   var t=b.textContent.trim();
   if(/Questions|Paper|Summary/.test(t)&&!b.closest('.er-m2000-solfoot'))set(b,{'font-size':'13.5px','padding':'8px 2px','white-space':'nowrap','min-width':'0'});
   if(t==='☰')set(b,{'flex':'0 0 54px','width':'54px','min-width':'54px'});
  });
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m2000: Tools sheet ki ladai band (do interval ek dusre ka style kuchal rahe the, sheet har aadhe second tootti-banti thi) + Instructions declare patti saaf (label khada kata tha, button kinare se bahar) + Result ke saare 6 action button ek saath dikhen (3 screen ke bahar chhupe the) + Solutions footer icon overlap band + PYQ Part card par poora "25 sawal - 25 minute" + palette section naam kata nahi + search mein dohra saaf-karo band */
(function(){if(window.__erM2000)return;window.__erM2000=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{
  if(window.innerWidth>640)return;
  /* --- Tools sheet: khuli ho to hamesha saaf grid, koi kuchalna nahi --- */
  var tools=document.querySelector('.q-tools.tools-open');
  if(tools){
   var qa=tools.closest('.q-area')||tools.parentElement;
   set(qa,{'position':'relative'});
   var row=tools.closest('.q-head-row');
   var top=row?row.offsetTop:120;
   var bg='#101c4d';try{var c=getComputedStyle(qa).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')bg=c;}catch(e2){}
   set(tools,{'display':'grid','grid-template-columns':'repeat(4,minmax(0,1fr))','gap':'8px','position':'absolute','left':'8px','right':'8px','top':top+'px','z-index':'70','background':bg,'border':'1.5px solid rgba(255,255,255,.28)','border-radius':'16px','padding':'10px','box-shadow':'0 18px 44px rgba(0,0,0,.5)','max-height':'62dvh','overflow-y':'auto','width':'auto','flex':'none','box-sizing':'border-box'});
   tools.querySelectorAll('.tool-btn,.tool-text-btn').forEach(function(b,i){
    set(b,{'min-width':'0','width':'auto','justify-self':'stretch','flex':'none','white-space':'normal','min-height':'48px','height':'auto','font-size':i<4?'12.5px':'13.5px','line-height':'1.25','padding':i<4?'6px 2px':'6px 8px','text-align':'center','justify-content':'center','overflow':'hidden','grid-column':i<4?'span 1':(b===tools.lastElementChild?'span 4':'span 2')});
   });
  }
  /* --- Instructions declare patti: checkbox+label baayein, Begin button daayein, kuch kata nahi --- */
  document.querySelectorAll('.er-instr-declare').forEach(function(p){
   set(p,{'display':'grid','grid-template-columns':'minmax(0,1fr) minmax(0,1.15fr)','align-items':'stretch','gap':'8px','box-sizing':'border-box','width':'auto','height':'auto','min-height':'0','align-content':'center','grid-template-rows':'1fr'});
   var lab=p.querySelector('.declare-box');
   var btn0=p.querySelector('button');
   if(lab&&lab.parentElement&&lab.parentElement!==p)set(lab.parentElement,{'order':'1','min-width':'0','display':'flex'});
   if(btn0&&btn0.parentElement&&btn0.parentElement!==p)set(btn0.parentElement,{'order':'2','min-width':'0','display':'flex'});
   set(lab,{'order':'1','grid-column':'1','grid-row':'1','display':'flex','align-items':'center','gap':'8px','width':'auto','min-width':'0','height':'auto','box-sizing':'border-box'});
   if(lab)all('*',{'min-width':'0'},lab);
   var lr=p.querySelector('.declare-lang-row');if(lr&&!lr.textContent.trim())set(lr,{'display':'none'});
   var rr=p.querySelector('.ready-row');set(rr,{'grid-column':'2','grid-row':'1','min-width':'0','display':'flex','align-items':'stretch'});
   var btn=p.querySelector('button');
   set(btn,{'order':'2','grid-column':'2','grid-row':'1','width':'100%','min-width':'0','height':'auto','min-height':'56px','white-space':'normal','line-height':'1.25','font-size':'15px','padding':'8px 6px','box-sizing':'border-box'});
  });
  /* --- Result action patti: saare button 3+3 grid mein, screen ke bahar koi nahi --- */
  document.querySelectorAll('button').forEach(function(b){
   if(b.textContent.trim()==='Analysis'&&b.parentElement){
    var bar=b.parentElement;
    var btns=[].slice.call(bar.querySelectorAll(':scope > button'));
    if(btns.length>=4){
     if(bar.classList.contains('er-actions-open'))set(bar,{'display':'flex','flex-wrap':'wrap','gap':'6px','overflow':'visible','width':'auto','box-sizing':'border-box','padding':'6px'});else set(bar,{'display':'flex','flex-wrap':'nowrap','gap':'6px','overflow':'visible','width':'auto','box-sizing':'border-box','padding':'8px'});
     if(bar.classList.contains('er-actions-open'))btns.forEach(function(x){set(x,{'min-width':'0','width':'auto','min-height':'48px','height':'auto','font-size':'12.5px','line-height':'1.25','padding':'6px 4px','white-space':'normal','box-sizing':'border-box'});});
    }
   }
  });
  /* --- Solutions footer: chaaron button barabar, icon label par nahi chadhe --- */
  document.querySelectorAll('.player-footer').forEach(function(ft){
   var btns=[].slice.call(ft.querySelectorAll('button'));
   var isSol=btns.some(function(b){return /Summary/.test(b.textContent);});
   btns=btns.filter(function(b){return b.offsetWidth>0;});
   if(isSol&&btns.length>=4){
    ft.classList.add('er-m2000-solfoot');
    set(ft,{'width':'100%','flex':'0 0 auto','align-self':'stretch','display':'grid','grid-template-columns':(btns.length===5?'1.08fr .78fr 1.2fr .84fr 1.08fr':'repeat('+btns.length+',minmax(0,1fr))'),'gap':'5px','padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/,'box-sizing':'border-box'});
    btns.forEach(function(b){set(b,{'min-width':'0','width':'auto','flex':'none','display':'flex','align-items':'center','justify-content':'center','gap':'4px','font-size':btns.length>4?'11.5px':'13px','letter-spacing':'-.02em','padding':'8px 1px','white-space':'nowrap','overflow':'hidden','box-sizing':'border-box'});});
    all('.er-sol-pal-btn *',{'position':'static','margin':'0','flex':'0 0 auto'},ft);
    btns.forEach(function(b){all('*',{'font-size':'inherit','letter-spacing':'-.02em'},b);});
    ft.querySelectorAll('.er-sol-pal-btn span').forEach(function(sp){if(sp.textContent.trim()==='☰')set(sp,{'display':'none'});});
   }
  });
  /* --- PYQ Part card: poora meta dikhe, kata "..." nahi; aur-Part button bada --- */
  document.querySelectorAll('button,a,div').forEach(function(e){
   var t=(e.textContent||'').trim();
   if(/^Part \d+\s/.test(t)&&t.length<60&&e.children.length<=3){
    set(e,{'height':'auto','min-height':'64px','white-space':'normal','overflow':'visible','box-sizing':'border-box'});
    all('*',{'white-space':'normal','overflow':'visible','text-overflow':'clip','min-width':'0','line-height':'1.35'},e);
   }
  });
  all('.er-parts-more',{'min-height':'52px','height':'auto','font-size':'15px'});
  /* --- Palette section card: lamba naam (Quantitative Aptitude) kata nahi --- */
  document.querySelectorAll('.sec-prog-row').forEach(function(c){
   set(c,{'min-width':'0','overflow':'hidden','box-sizing':'border-box','padding':'6px 5px'});
   all('*',{'overflow-wrap':'break-word','word-break':'break-word','white-space':'normal','min-width':'0','line-height':'1.3'},c);
  });
  all('.pal-close',{'min-height':'44px','height':'44px'});
  /* --- Search: dohra saaf-karo (akela x + saaf karo x) ek hi rakho --- */
  var hs=document.querySelector('.header-search');
  if(hs){
   var clearBtns=[].slice.call(hs.querySelectorAll('button'));
   var hasLabel=clearBtns.some(function(b){return /साफ़ करें|Clear/.test(b.textContent);});
   if(hasLabel)clearBtns.forEach(function(b){if(b.textContent.trim()==='✕'||b.textContent.trim()==='×')set(b,{'display':'none'});});
  }
  all('.brand-text',{'font-size':'13px','letter-spacing':'-.3px' /* er-ac1740 */});
  /* --- Header bhasha button: Hindi wala 34px bahut chhota tha --- */
  all('.er-ui-lang button',{'min-width':'40px','min-height':'44px','padding':'0 7px','box-sizing':'border-box'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m2020: Test button -> Test Series page (PYQ nahi), pariksha page par saari series khuli, tab poori chaudaai, filter chip chuna hua dikhe */
(function(){
 if(window.__erM2020)return;window.__erM2020=1;
 document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-er-mnav="tests"]');
  if(!b)return;
  ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();
  if(location.hash!=='#test-series')location.hash='#test-series';
  setTimeout(function(){window.scrollTo(0,0);},60);
 },true);
 var lastHash='';
 function f(){try{
  if(innerWidth>760)return;
  var h=location.hash||'#home';
  /* neeche ki patti: chuna hua button sahi page par dikhe */
  var want=/^#(test-series|exams-)/.test(h)?'tests':h==='#home'||h===''?'home':/practice/.test(h)?'practice':/my-study/.test(h)?'study':'';
  document.querySelectorAll('.er-mnav-btn').forEach(function(b){
   var on=b.getAttribute('data-er-mnav')===want;
   if(on){b.setAttribute('aria-current','page');b.classList.add('active');}
   else{b.removeAttribute('aria-current');b.classList.remove('active');}
  });
  /* ek pariksha ka page: saari series ek saath, aadhi screen khaali nahi, ek tap bacha */
  var single=/^#exams-/.test(h);
  document.querySelectorAll('.series-grid.hh-cap').forEach(function(g){
   var vis=g.offsetParent!==null;
   if(single&&vis){g.classList.add('hh-open');g.setAttribute('data-er2020','1');}
   else if(!single&&g.getAttribute('data-er2020')){g.classList.remove('hh-open');g.removeAttribute('data-er2020');}
  });
  document.querySelectorAll('.hh-more').forEach(function(b){
   if(single&&b.offsetParent){b.style.setProperty('display','none','important');b.setAttribute('data-er2020hide','1');}
   else if(!single&&b.getAttribute('data-er2020hide')){b.style.removeProperty('display');b.removeAttribute('data-er2020hide');}
  });
  /* pariksha chip: chuna hua chip patti mein dikhe */
  if(h!==lastHash){
   lastHash=h;
   var pill=document.querySelector('.er-cat-pill.active');
   if(pill&&pill.offsetParent)setTimeout(function(){try{pill.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}},80);
   /* test list: chuna filter chip dikhe */
   document.querySelectorAll('button').forEach(function(b){
    if(b.offsetParent&&/^(All Tests|Original Paper|बाकी)/.test(b.textContent.trim())&&/active|on|sel/.test(b.className)){
     setTimeout(function(){try{b.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}},80);
    }
   });
  }
  /* My Study / Practice tab: poori chaudaai, daayein khaali jagah nahi */
  document.querySelectorAll('button').forEach(function(b){
   var t=b.textContent.trim();
   if((t==='आज और लक्ष्य'||t==='अपना अभ्यास बनाओ')&&b.offsetParent&&b.parentElement){
    var p=b.parentElement;
    p.style.display='flex';p.style.gap='8px';p.style.width='100%';p.style.boxSizing='border-box';
    [].slice.call(p.children).forEach(function(c){c.style.flex='1 1 0';c.style.minWidth='0';c.style.textAlign='center';c.style.whiteSpace='normal';});
   }
  });
  /* test list ke upar wali jaankari line kati nahi, poori dikhe */
  document.querySelectorAll('p,div').forEach(function(e){
   if(e.children.length===0&&/^PYQ —/.test(e.textContent.trim())&&e.offsetParent){
    e.style.whiteSpace='normal';e.style.overflow='visible';e.style.textOverflow='clip';e.style.lineHeight='1.45';
   }
  });
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m2130 */(function(){try{document.documentElement.classList.add('er-m2130')}catch(e){}})();

/* er-m2140: hal mein vikalp dikhen + vikalp akshar x ke neeche nahi + neeche patti label kate nahi + result/instructions ki chipki patti ke neeche content na chhupe */
(function(){if(window.__erM2140)return;window.__erM2140=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function f(){try{
  if(window.innerWidth>640)return;
  /* Solutions: vikalp wala hissa poora khula, hal uske baad */
  document.querySelectorAll('.er-sol-page .opt-rows').forEach(function(r){
   set(r,{'height':'auto','max-height':'none','overflow':'visible','display':'flex','flex-direction':'column','gap':'8px','margin':'10px 0 4px','flex':'0 0 auto'});
  });
  /* Har vikalp: daayein x/tick ke liye jagah, akshar uske neeche nahi */
  document.querySelectorAll('.opt-row').forEach(function(o){
   set(o,{'padding-right':'54px','box-sizing':'border-box'});
  });
  document.querySelectorAll('.er-sol-page .opt-row').forEach(function(o){set(o,{'padding-right':'14px'});});
  /* Test/hal ke neeche ki patti: chaaron button barabar, label poora */
  document.querySelectorAll('.player-page button').forEach(function(b){
   var t=(b.textContent||'').trim();
   if(/^(Next|☰ Questions|Paper|Summary|Previous|Mark & Next|Clear|Save & Next)$/.test(t)){
    set(b,{'font-size':(t.indexOf('Questions')>=0?'11.5px':'12.5px'),'letter-spacing':'0','padding-left':'4px','padding-right':'4px','white-space':'nowrap','overflow':'visible','text-overflow':'clip','min-width':'0'});
   }
  });
  /* Bhasha switch: ungli ke liye poori unchaai */
  document.querySelectorAll('.player-page select').forEach(function(s){
   set(s,{'min-height':'44px','height':'44px'});
  });
  /* Result / Instructions: chipki neeche patti ke peeche aakhri content na chhupe */
  var thanks=document.querySelector('.thanks-card');
  if(thanks&&thanks.parentElement)set(thanks.parentElement,{'padding-bottom':'210px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m2200: Question Paper tab -> paper tak scroll (pehle screen upar hi rehti thi); Instructions tab -> upar wapas */
(function(){if(window.__erM2200)return;window.__erM2200=1;
 document.addEventListener('click',function(ev){
  try{
   if(window.innerWidth>640)return;
   var t=ev.target&&ev.target.closest?ev.target.closest('.instr-tab,#btn-qpaper'):null;
   if(!t)return;
   var txt=(t.textContent||'').trim();
   if(/Question Paper|^Paper$/.test(txt)){
    var tries=0;
    var iv=setInterval(function(){
     tries++;
     var head=null;
     document.querySelectorAll('h2').forEach(function(h){if(h.textContent.trim()==='Question Paper')head=h;});
     var item=document.querySelector('.qpaper-item');
     var el=head||item;
     if(el&&el.getBoundingClientRect().height>0){
      clearInterval(iv);
      var y=el.getBoundingClientRect().top+window.scrollY-64;
      window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
     }else if(tries>25){clearInterval(iv);}
    },120);
   }else if(txt==='Instructions'){
    setTimeout(function(){window.scrollTo({top:0,behavior:'smooth'});},150);
   }
  }catch(e){}
 },true);
 /* Practice: jawab ke baad hal poora khula, q-area scroll ho (chhota kata box nahi) */
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var fb=document.querySelector('.player-page .q-area .feedback.show');
   if(fb){
    var qa=fb.closest('.q-area');
    if(qa){qa.style.setProperty('overflow-y','auto','important');
     [].slice.call(qa.children).forEach(function(c){c.style.setProperty('flex-shrink','0','important');});}
    fb.style.setProperty('overflow','visible','important');
    fb.style.setProperty('max-height','none','important');
    fb.style.setProperty('height','auto','important');
    fb.style.setProperty('flex','0 0 auto','important');
   }
   var tools=document.querySelectorAll('.q-tools.tools-open .tool-btn');
   for(var i=0;i<Math.min(4,tools.length);i++){
    tools[i].style.setProperty('font-size','11px','important');
    tools[i].style.setProperty('padding','6px 0','important');
    tools[i].style.setProperty('letter-spacing','0','important');
    tools[i].style.setProperty('overflow','visible','important');
   }
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2215: Result chipki patti ko ek patti banana + Mistake/chhoote sawal Report Card ke neeche page mein bhi */
(function(){if(window.__erM2215)return;window.__erM2215=1;
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var bt0=document.querySelector('.topbar-brand .brand-text');
   if(bt0){bt0.style.setProperty('font-size','14px','important');bt0.style.setProperty('letter-spacing','-.3px','important');bt0.style.setProperty('white-space','nowrap','important');}
   document.querySelectorAll('.player-page .er-stem,.player-page .opt-rows').forEach(function(el){el.style.setProperty('scrollbar-width','none','important');});
   document.querySelectorAll('.player-page .er-stem').forEach(function(el){el.style.setProperty('flex','0 1 auto','important');el.style.setProperty('min-height','0','important');el.style.setProperty('overflow-y','auto','important');});
   document.querySelectorAll('.player-page .opt-rows').forEach(function(el){el.style.setProperty('flex','0 0 auto','important');el.style.setProperty('min-height','0','important');});
   document.querySelectorAll('.player-page .opt-rows').forEach(function(el){el.style.setProperty('gap','6px','important');});
   document.querySelectorAll('.player-page .opt-row').forEach(function(el){el.style.setProperty('min-height','54px','important');el.style.setProperty('padding-top','7px','important');el.style.setProperty('padding-bottom','7px','important');el.style.setProperty('margin-top','0','important');el.style.setProperty('margin-bottom','0','important');el.style.setProperty('padding-right','54px','important');});
   var more=document.querySelector('.er-result-more');
   if(!more||!more.parentElement)return;
   var bar=more.parentElement;
   if(!bar.classList.contains('er-result-bar'))bar.classList.add('er-result-bar');
   function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
   set(bar,{'display':'flex','flex-wrap':bar.classList.contains('er-actions-open')?'wrap':'nowrap','gap':'6px','padding':'8px','overflow-y':'auto','max-height':'60dvh'});
   var open=bar.classList.contains('er-actions-open');
   var kids=bar.children;
   for(var i=0;i<kids.length;i++){
    var el=kids[i];
    if(el.tagName==='BUTTON')set(el,{'min-height':'52px','height':'auto','font-size':'14.5px','padding':'6px 4px','white-space':'normal','line-height':'1.2','width':'auto','align-items':'center','justify-content':'center'});
    if(i<3)set(el,{'order':String(i+1),'flex':'1 1 0','display':'flex','font-size':open?'14.5px':'13.5px','white-space':open?'normal':'nowrap','padding':'6px 2px'});
    else if(i===3||i===5)set(el,open?{'order':String(i+2),'flex':'1 1 40%','display':'flex'}:{'display':'none'});
    else if(i===4)set(el,{'order':'4','flex':open?'0 0 96px':'0 0 76px','min-width':open?'96px':'76px','display':'flex','min-height':'52px','font-size':open?'13px':'12px','white-space':'normal','line-height':'1.15','padding':'6px 2px'});
    else if(i===6)set(el,open?{'order':'2','flex':'1 1 calc(50% - 3px)','display':'flex','min-height':'48px','font-size':'13.5px'}:{'display':'none'});
    else set(el,open?{'order':'8','flex':'1 1 40%','display':'flex','min-height':'48px','font-size':'13.5px'}:{'display':'none'});
   }
   var bt=document.querySelector('.topbar-brand .brand-text');
   if(bt)set(bt,{'font-size':'14px','letter-spacing':'-.3px','white-space':'nowrap'});
   var thanks=document.querySelector('.thanks-card');
   if(thanks&&thanks.parentElement)thanks.parentElement.style.setProperty('padding-bottom','150px','important');
   if(bar.dataset.erExtra==='1')return;
   var btns=bar.querySelectorAll(':scope > button');
   if(btns.length<6)return;
   var old=document.querySelector('.er-result-extra');
   if(old)old.remove();
   var extra=document.createElement('div');
   extra.className='er-result-extra';
   [btns[3],btns[4]].forEach(function(orig){
    if(!orig)return;
    var c=document.createElement('button');
    c.type='button';
    c.className=orig.className;
    c.innerHTML=orig.innerHTML;
    c.addEventListener('click',function(){orig.click();});
    extra.appendChild(c);
   });
   var anchor=null;
   document.querySelectorAll('h1,h2,h3').forEach(function(h){
    if(h.textContent.trim()==='Report Card'){
     var e=h;
     while(e.parentElement&&!e.parentElement.classList.contains('view-in'))e=e.parentElement;
     anchor=e;
    }
   });
   if(anchor&&anchor.parentElement)anchor.parentElement.insertBefore(extra,anchor.nextSibling);
   else if(thanks&&thanks.parentElement)thanks.parentElement.insertBefore(extra,thanks.nextSibling);
   else return;
   bar.dataset.erExtra='1';
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2240: Hal kram pakka (vikalp poore, phir hal card) + bhasha pill switch */
(function(){
 function fix(){
  try{
   /* er-m0035: bhasha button size yahan se nahi (flicker ki jad thi) */
   var sol=document.querySelector('.player-page .q-area .sol-body');
   if(!sol)return;
   var rows=sol.parentElement.querySelector('.opt-rows');
   if(rows){
    rows.style.setProperty('flex','0 0 auto','important');rows.style.setProperty('height','auto','important');
    rows.style.setProperty('max-height','none','important');rows.style.setProperty('overflow','visible','important');
    rows.style.setProperty('display','flex','important');rows.style.setProperty('flex-direction','column','important');
    rows.style.setProperty('gap','8px','important');rows.style.setProperty('position','relative','important');
    rows.style.setProperty('z-index','2','important');
   }
   sol.style.setProperty('flex','0 0 auto','important');sol.style.setProperty('clear','both','important');
   sol.style.setProperty('margin-top','14px','important');sol.style.setProperty('position','relative','important');
   document.querySelectorAll('.player-page button').forEach(function(btn){
    var t=btn.textContent.trim();
    if(t==='Save'||t==='Report'){btn.style.setProperty('height','44px','important');btn.style.setProperty('min-height','44px','important');btn.style.setProperty('font-size','14.5px','important');}
   });
   var sel=document.querySelector('.player-page .view-select');
   var label=(sel&&sel.value==='en')?'Solution':'हल';
   var head=sol.parentElement.querySelector('.er-sol-head');
   if(!head){
    head=document.createElement('div');head.className='er-sol-head';
    sol.parentElement.insertBefore(head,sol);
   }
   if(head.textContent!==label)head.textContent=label;
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2300: sawal-vikalp gap khatm + Hal vikalp gayab fix + Hal Previous + palette card */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   /* er-m0035: bhasha button size yahan se nahi */
   var qa=document.querySelector('.player-page .q-area');
   if(!qa)return;
   var sol=qa.querySelector('.sol-body');
   var rows=qa.querySelector('.opt-rows');
   var stem=qa.querySelector('.er-stem');
   if(sol){
    set(rows,{'flex':'0 0 auto','height':'auto','min-height':'0','max-height':'none','overflow':'visible','display':'flex','flex-direction':'column','gap':'6px','margin-top':'8px' /*er-ac1900*/,'position':'relative','z-index':'2'});
    set(stem,{'flex':'0 0 auto','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto'}) /*er-ac1900*/;
    qa.querySelectorAll('.sol-tabs').forEach(function(t){set(t,{'display':'none'});});
    qa.querySelectorAll('.q-tools .tool-btn').forEach(function(btn){
     var t=btn.textContent.trim();
     if(t==='Save'||t==='Report')set(btn,{'height':'48px','min-height':'48px','font-size':'14px','border-radius':'999px'});
    });
    /* Hal ke neeche Previous bhi: peeche ke sawal par bina palette khole ja sakte hain */
    var prev=document.querySelector('.player-page .foot-prev');
    var next=document.querySelector('.player-page .foot-next');
    if(prev&&next&&next.textContent.trim()==='Next'){
     if(prev.textContent.trim()!=='Previous')prev.textContent='Previous';
     set(prev,{'display':'flex','align-items':'center','justify-content':'center','flex':'1 1 0','min-width':'0','height':'48px','font-size':'12.5px','padding':'0 2px','white-space':'nowrap'});
     document.querySelectorAll('.player-page .foot-btn').forEach(function(b){
      var r=b.getBoundingClientRect();
      if(/Questions/.test(b.textContent)&&b.textContent.trim()!=='Questions')b.textContent='Questions';
      if(r.width>0||b===prev)set(b,{'flex':'1 1 0','min-width':'0','font-size':'12px','padding':'0 1px','white-space':'nowrap','letter-spacing':'-.2px'});
     });
    }
   }else{
    set(stem,{'flex':'0 0 auto' /*er-c0300*/,'max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto','min-height':'0'}) /*er-ac1900*/;
    set(qa,{'justify-content':'flex-start'});
    set(rows,{'flex':'0 0 auto','height':'auto','overflow':'visible','margin-top':'10px'});
   }
   document.querySelectorAll('.sec-prog-row').forEach(function(r){
    set(r,{'height':'auto','min-height':'62px','padding':'6px'});
    var b=r.querySelector('b');
    set(b,{'font-size':'11.5px','line-height':'1.25','letter-spacing':'-.2px','word-break':'normal','overflow-wrap':'normal','hyphens':'none'});
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2315: test header do panktio mein, English poora, vikalp screen bharen, instructions saaf */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   /* er-m0035: bhasha button size yahan se nahi */
   var qa=document.querySelector('.player-page .q-area');
   if(qa&&!qa.querySelector('.sol-body')){
    var rows=qa.querySelector('.opt-rows');
    var stem=qa.querySelector('.er-stem');
    set(qa,{'display':'flex','flex-direction':'column','justify-content':'flex-start'});
    set(stem,{'flex':'0 0 auto' /*er-c0300*/,'max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto','min-height':'0'}) /*er-ac1900*/;
    set(rows,{'flex':'1 1 auto','display':'flex','flex-direction':'column','gap':'10px','height':'auto','min-height':'0','overflow':'visible','margin-top':'10px'});
    qa.querySelectorAll('.opt-wrap').forEach(function(w){set(w,{'flex':'1 1 auto','min-height':'60px','display':'flex'});});
    qa.querySelectorAll('.opt-row').forEach(function(r){set(r,{'flex':'1 1 auto','height':'auto','min-height':'60px','align-items':'center','font-size':'16px','line-height':'1.3' /*er-ac1900*/,'padding':'10px 38px 10px 10px' /*er-ac1900*/,'box-sizing':'border-box'});});
   }
   document.querySelectorAll('.player-page .q-head-meta > *').forEach(function(p){
    var t=p.textContent.trim();
    if(/^Marks\s*[+−-]/.test(t)){p.setAttribute('title',t);p.textContent=t.replace(/^Marks\s*/,'');}
   });
   var cb=document.querySelector('.declare-box input[type=checkbox]');
   set(cb,{'width':'28px','height':'28px','flex':'0 0 auto'});
   var ls=document.querySelector('.instr-lang-select');
   set(ls,{'width':'auto','width':'156px','min-width':'156px','max-width':'156px','height':'44px','min-height':'44px','border-radius':'999px','font-size':'15px','font-weight':'700','padding':'0 34px 0 16px','box-sizing':'border-box'});
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2340: test list pehla test upar, tab/filter poore dikhen, instructions jaankari poori */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   set(document.querySelector('.crumb'),{'margin':'2px 0 6px','padding':'0 2px'});
   set(document.querySelector('.series-head'),{'padding':'10px 38px 10px 10px' /*er-ac1900*/,'margin':'0 0 8px'});
   set(document.querySelector('.series-head-main h1'),{'font-size':'18px','line-height':'1.25','margin':'0 0 7px','white-space':'normal','overflow':'visible','text-overflow':'clip'});
   var stats=document.querySelector('.series-stats');
   if(stats){
    set(stats,{'display':'flex','flex-wrap':'wrap','gap':'6px','align-items':'center','overflow':'visible','white-space':'normal'});
    [].forEach.call(stats.children,function(c){
     var t=c.textContent.trim();
     if(/^Last updated/i.test(t)){set(c,{'display':'none'});return;}
     var isBtn=c.tagName==='BUTTON';
     set(c,{'min-height':isBtn?'36px':'27px','height':'auto','padding':isBtn?'6px 7px':'3px 7px','font-size':'11.5px','line-height':'1.3','display':'inline-flex','align-items':'center','gap':'4px','box-sizing':'border-box','white-space':'nowrap'});
     if(/Chapter-wise/.test(t)){set(c,{'order':'5'});if(!c.dataset.er2340){c.dataset.er2340='1';c.innerHTML=c.innerHTML.replace('Chapter-wise Tests','Chapter-wise');}}
     else if(/Sections Info/.test(t))set(c,{'order':'6'});
     else if(c.classList.contains('series-lang'))set(c,{'order':'1'});
     else if(/Total Tests/.test(t))set(c,{'order':'2'});
     else if(c.classList.contains('free-pill'))set(c,{'order':'3'});
     else if(c.classList.contains('series-progress'))set(c,{'order':'4'});
    });
   }
   /* er-m0105: tab/filter ka size yahan se nahi (label pill se bahar nikalta tha) */
   /* offline box pehle test se pehle nahi, list ke neeche */
   var fold=document.querySelector('.er-series-fold');
   var list=document.querySelector('.test-list');
   if(fold&&list&&fold.parentElement===list.parentElement){
    set(list.parentElement,{'display':'flex','flex-direction':'column'});
    set(fold,{'order':'99','margin':'10px 0 0'});
   }
   set(document.querySelector('.series-tab-note'),{'font-size':'12.5px','line-height':'1.42','margin':'0 0 7px'});
   set(document.querySelector('.year-divider'),{'margin':'2px 0 7px'});
   document.querySelectorAll('.test-row').forEach(function(row){
    set(row,{'padding':'8px 12px','margin':'0 0 8px','box-sizing':'border-box'});
    set(row.querySelector('h3'),{'font-size':'15px','line-height':'1.3','margin':'0 0 5px'});
    var meta=row.querySelector('.test-meta');
    if(meta){
     set(meta,{'font-size':'11.5px','line-height':'1.4','white-space':'nowrap','overflow':'hidden','margin':'0','flex-wrap':'nowrap','gap':'5px','letter-spacing':'-.3px','display':'flex','align-items':'center'});[].forEach.call(meta.children,function(s2){set(s2,{'flex':'0 0 auto'});});
     [].forEach.call(meta.children,function(s){
      if(/\d{4}.*(Shift|AM|PM)/.test(s.textContent))set(s,{'display':'none'});
      if(/Questions/.test(s.textContent)&&!s.dataset.er2340){s.dataset.er2340='1';s.innerHTML=s.innerHTML.replace('Questions','Q');}
      if(s.classList.contains('neg')&&!s.dataset.er2340){s.dataset.er2340='1';s.textContent=s.textContent.replace(/\s*नेगेटिव/,'');}
     });
    }
    set(row.querySelector('.start-now'),{'min-height':'44px','height':'44px','font-size':'14.5px'});
    set(row.querySelector('.er-off-dl'),{'min-height':'38px','height':'38px'});
    set(row.querySelector('.er-fav-btn'),{'min-height':'38px','height':'38px'});
   });
   ['.instr-sub','.instr-sec-line'].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(e){
     set(e,{'white-space':'normal','overflow':'visible','text-overflow':'clip','height':'auto','max-height':'none','line-height':'1.45'});
    });
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m2355: exam chip poore + series card bade + test gap pakka (purane fix ke takraav ka ilaaj) */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var pills=document.querySelector('.er-cat-pills');
   if(pills&&pills.offsetParent){
    set(pills,{'display':'grid','grid-template-columns':'repeat(4,1fr)','gap':'6px','overflow':'visible','padding':'2px 0 8px','box-sizing':'border-box'});
    pills.querySelectorAll('.er-cat-pill').forEach(function(p){set(p,{'height':'44px','min-height':'44px','font-size':'13.5px','font-weight':'700','padding':'2px','white-space':'normal','text-align':'center','line-height':'1.15','border-radius':'999px','box-sizing':'border-box'});});
   }
   document.querySelectorAll('.cat-band').forEach(function(b){if(b.offsetParent)set(b,{'display':'flex','align-items':'center','justify-content':'space-between','gap':'8px','padding':'4px 2px 8px','box-sizing':'border-box'});});
   document.querySelectorAll('.series-card').forEach(function(c){
    if(!c.offsetParent)return;
    set(c,{'padding':'12px','min-height':'150px','display':'flex','flex-direction':'column','box-sizing':'border-box','text-align':'left'});
    set(c.querySelector('.series-body'),{'display':'flex','flex-direction':'column','flex':'1 1 auto','gap':'4px','width':'100%'});
    set(c.querySelector('h3'),{'font-size':'17px','line-height':'1.25','margin':'0'});
    set(c.querySelector('.series-counts'),{'font-size':'14px','line-height':'1.3'});
    set(c.querySelector('.series-tabs-line'),{'font-size':'12.5px','line-height':'1.4'});
    set(c.querySelector('.series-cta'),{'margin-top':'auto','height':'46px','min-height':'46px','display':'flex','align-items':'center','justify-content':'center','font-size':'15px','font-weight':'800','border-radius':'12px','width':'100%','box-sizing':'border-box'});
   });
   var off=document.querySelector('.er-offline-card');
   if(off&&off.offsetParent){set(off,{'padding':'10px 38px 10px 10px' /*er-ac1900*/,'margin-top':'12px','box-sizing':'border-box'});}
   var qa=document.querySelector('.player-page .q-area');
   if(qa&&!qa.querySelector('.sol-body')){
    set(qa,{'display':'flex','flex-direction':'column','justify-content':'flex-start'});
    set(qa.querySelector('.er-stem'),{'flex':'0 0 auto' /*er-c0300*/,'height':'auto','min-height':'0','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto','margin':'0' /*er-ac1900*/} /*er-ac1900*/);
    set(qa.querySelector('.opt-rows'),{'flex':'0 0 auto','display':'flex','flex-direction':'column','gap':'8px','height':'auto','min-height':'0','max-height':'none','overflow':'visible','margin-top':'10px'});
    qa.querySelectorAll('.opt-wrap').forEach(function(w){set(w,{'flex':'0 0 auto','min-height':'0','display':'flex','height':'auto'});}); /* er-m2110 */
    qa.querySelectorAll('.opt-row').forEach(function(r){set(r,{'flex':'1 1 auto','height':'auto','min-height':'60px','align-items':'center','font-size':'16px','line-height':'1.3' /*er-ac1900*/,'padding':'10px 38px 10px 10px' /*er-ac1900*/,'box-sizing':'border-box'});});
    qa.querySelectorAll('.er-stem img').forEach(function(im){set(im,{'max-height':'30dvh','width':'auto','max-width':'100%','object-fit':'contain'});});
   }
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0015: Hal screen ek screen par + bhasha button sthir aakaar */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   document.querySelectorAll('.player-page .tb-sections-right .view-select').forEach(function(s,i){
    var first=s.parentElement&&s===s.parentElement.querySelector('.view-select');
    var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px' /*er-ac1950*/;
    set(s,{'width':w,'min-width':w,'max-width':w,'flex':'0 0 '+w,'height':'44px','min-height':'44px','max-height':'44px','font-size':'13.5px','font-weight':'700','padding':'0 4px','box-sizing':'border-box'});
   });
   var qa=document.querySelector('.player-page .q-area');
   if(qa&&qa.querySelector('.sol-body')){
    set(qa.querySelector('.q-head-row'),{'display':'flex','flex-wrap':'wrap','align-items':'center','gap':'6px 8px','height':'auto','min-height':'0','padding':'3px 8px 1px' /* er-ac1740 */});
    var qn=qa.querySelector('.q-no');
    set(qn,{'display':'inline-flex','flex-wrap':'wrap','align-items':'center','gap':'5px','height':'auto','font-size':'17px','line-height':'1.2'});
    if(qn)qn.querySelectorAll('.meta-pill').forEach(function(p){set(p,{'display':'inline-flex','align-items':'center','height':'24px','min-height':'24px','padding':'0 9px','font-size':'12.5px','line-height':'1','white-space':'nowrap'});});
    set(qa.querySelector('.tb-sections-right'),{'margin-left':'auto','display':'flex','gap':'6px','align-items':'center'});
    var qt=qa.querySelector('.q-tools');
    set(qt,{'display':'flex','flex':'1 1 100%','gap':'8px','height':'auto','margin':'0'});
    if(qt)qt.querySelectorAll('.tool-btn').forEach(function(t){if(t.offsetParent)set(t,{'flex':'1 1 0','height':'44px','min-height':'44px','font-size':'15px','font-weight':'700'});});
    set(qa.querySelector('.q-text'),{'flex':'0 0 auto','height':'auto','min-height':'0','max-height':'clamp(102px,calc(100dvh - 596px),156px)' /*er-ac1900*/ /* er-ac1005: andar ki pankti 23.1px, theek 6 poori pankti, 7vi ki aadhi jhalak band */ /* er-ac0940: theek 6 poori pankti, agli pankti ki aadhi jhalak band */,'overflow-y':'auto','margin':'0','font-size':'17px','line-height':'1.5'}); /*er-ac1900*/
    set(qa.querySelector('.opt-rows'),{'flex':'0 0 auto','display':'flex','flex-direction':'column','gap':'6px','margin-top':'8px' /*er-ac1900*/,'height':'auto','max-height':'none'});
    qa.querySelectorAll('.opt-row').forEach(function(o){set(o,{'min-height':'54px','height':'auto','padding':'10px 38px 10px 10px' /*er-ac1900*/,'font-size':'16px','line-height':'1.35','align-items':'center','box-sizing':'border-box'});});
    set(qa,{'display':'flex','flex-direction':'column','overflow-y':'auto'})/*er-ac0450*/;set(qa.querySelector('.sol-body'),{'position':'static','flex':'0 0 auto','margin-top':'12px'});
   }
  }catch(e){}
 }
 0/*er-old18 interval band*/; fix();
})();

/* er-m0035: lambe sawal mein chaaron vikalp poore dikhen (D kata tha), sawal aur hai to 'aur' chip, aakriti badi, test header sthir, list/result tap bade */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var qa=document.querySelector('.player-page .q-area');
   if(qa&&!qa.querySelector('.sol-body')&&!qa.querySelector('.feedback.show')){
    set(qa,{'display':'flex','flex-direction':'column','justify-content':'flex-start','min-height':'0','overflow':'hidden'});
    var head=qa.querySelector('.q-head-row');
    set(head,{'flex':'0 0 auto','display':'flex','flex-wrap':'wrap','align-items':'center','gap':'6px 8px','height':'auto','min-height':'0','padding':'6px 0'});
    var qt=qa.querySelector('.q-tools');
    if(qt&&[].some.call(qt.querySelectorAll('button'),function(b){return b.offsetParent;})){
     set(qt,{'display':'flex','flex':'1 1 100%','gap':'8px','height':'auto','margin':'0','overflow':'visible'});
     qt.querySelectorAll('.tool-btn').forEach(function(t){if(t.offsetParent)set(t,{'flex':'1 1 0','height':'44px','min-height':'44px','font-size':'14.5px','font-weight':'700','padding':'0 1px','letter-spacing':'-.2px','white-space':'nowrap'});});
    }
    var stem=qa.querySelector('.er-stem');
    set(stem,{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)' /*er-ac1900*/,'overflow-y':'auto','margin':'0','position':'relative','padding-bottom':'18px'}); /* er-m2110 */
    set(qa.querySelector('.opt-rows'),{'flex':'0 0 auto','display':'flex','flex-direction':'column','gap':'6px','margin-top':'8px' /*er-ac1900*/,'min-height':'0','height':'auto','max-height':'none','overflow':'visible'});
    qa.querySelectorAll('.opt-wrap').forEach(function(w){set(w,{'flex':'0 0 auto','min-height':'0','display':'flex','height':'auto'});}); /* er-m2110 */
    qa.querySelectorAll('.opt-row').forEach(function(r){set(r,{'flex':'1 1 auto','height':'auto','min-height':'56px','align-items':'center','font-size':'16px','line-height':'1.3' /*er-ac1900*/,'padding':'10px 14px','box-sizing':'border-box'});});
    qa.querySelectorAll('.er-stem img').forEach(function(im){set(im,{'max-height':'30dvh','max-width':'92%','width':'auto','height':'auto','object-fit':'contain','display':'block','margin':'8px auto','background':'#ffffff','border-radius':'12px','padding':'6px','box-sizing':'border-box'});});
    /* sawal neeche aur hai to chip dikhao, aakhir par pahunche to hatao */
    var chip=qa.querySelector('.er-stem-more');
    var more=stem&&(stem.scrollHeight-stem.clientHeight-stem.scrollTop>24);
    if(more){
     if(!chip){chip=document.createElement('div');chip.className='er-stem-more';qa.appendChild(chip);}
     var sel=qa.querySelector('.view-select');
     chip.textContent=(sel&&sel.value==='en')?'More ↓':'और ↓';
     var qaR=qa.getBoundingClientRect(), stR=stem.getBoundingClientRect();
     set(chip,{'display':'block','top':(stR.bottom-qaR.top-26)+'px'});
     if(getComputedStyle(qa).position==='static')set(qa,{'position':'relative'});
    }else if(chip){set(chip,{'display':'none'});}
   }
   /* test list: tab/filter/stats tap bade, label kate nahi */
   /* er-m0105: tab/filter ka size yahan se nahi (label pill se bahar nikalta tha) */
   document.querySelectorAll('.test-row .er-off-dl,.test-row .er-fav-btn').forEach(function(b){
    set(b,{'min-height':'44px','height':'44px','box-sizing':'border-box'});
   });
   /* er-m0050: result patti ka size yahan se nahi (360px par kuchalta tha) */
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0050: Result patti do panktio mein badi saaf + chhote tap bade (360px par teen button kuchle the) */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var bar=document.querySelector('.er-result-bar');
   if(bar){
    var open=bar.classList.contains('er-actions-open');
    set(bar,{'display':'flex','flex-wrap':open?'wrap':'nowrap','gap':'6px','padding':'8px','overflow-y':'auto','max-height':'62dvh','align-items':'stretch'});
    var kids=[].slice.call(bar.children);
    kids.forEach(function(el,i){
     var t=(el.textContent||'').trim();
     if(el.tagName!=='BUTTON'){set(el,open?{'order':'9','flex':'1 1 100%','display':'block','font-size':'12.5px','margin':'0'}:{'display':'none'});return;}
     if(i<3)set(el,{'order':String(i+1),'flex':open?'1 1 30%':'1 1 0','min-width':'0','display':'flex','min-height':'52px','font-size':open?'14.5px':'13.5px','padding':'6px 2px','white-space':open?'normal':'nowrap','line-height':'1.2','align-items':'center','justify-content':'center','box-sizing':'border-box'});
     else if(el.classList.contains('er-result-more'))set(el,{'order':open?'6':'4','flex':open?'1 1 100%':'0 0 76px','min-width':open?'0':'76px','display':'flex','min-height':'52px','font-size':open?'13px':'12px','line-height':'1.15','padding':'6px 4px','white-space':'normal','align-items':'center','justify-content':'center','box-sizing':'border-box'});
     else if(/Result Card|डाउनलोड|Download/i.test(t))set(el,open?{'order':'2','flex':'1 1 calc(50% - 3px)','min-width':'0','display':'flex'}:{'display':'none'});else if(false)set(el,{'order':'5','flex':'1 1 40%','min-width':'0','display':'flex','min-height':'48px','font-size':'13.5px','line-height':'1.2','padding':'6px 4px','white-space':'normal','align-items':'center','justify-content':'center','box-sizing':'border-box'});
     else if(/छूटे सवाल/.test(t))set(el,{'display':'none'});else set(el,open?{'order':/प्रिंट/.test(t)?'3':/साझा/.test(t)?'4':'5','flex':'1 1 calc(50% - 3px)','min-width':'0','display':'flex','min-height':'48px','font-size':'13.5px','white-space':'normal','align-items':'center','justify-content':'center','box-sizing':'border-box'}:{'display':'none'});
    });
   }
   document.querySelectorAll('.elim-btn').forEach(function(b){set(b,{'min-width':'44px','width':'44px','min-height':'44px','height':'44px','flex':'0 0 44px'});});
   document.querySelectorAll('.submit-jump').forEach(function(b){set(b,{'min-height':'44px','height':'auto','padding':'8px 12px'});});
   document.querySelectorAll('.sections-info-btn').forEach(function(b){set(b,{'min-height':'44px','height':'auto','font-size':'13px','padding':'8px 12px','white-space':'normal'});});
   document.querySelectorAll('.instr-lang-select').forEach(function(b){set(b,{'height':'48px','min-height':'48px','font-size':'16px'});});
   var hs=document.querySelector('#header-search'); if(hs)set(hs,{'height':'48px','min-height':'48px','font-size':'16px'});
   document.querySelectorAll('.menu-item').forEach(function(b){set(b,{'min-height':'48px'});});
   document.querySelectorAll('.er-off-dl,.er-fav-btn').forEach(function(b){set(b,{'min-height':'44px','height':'44px','min-width':'44px'});});
   document.querySelectorAll('.player-page .view-select').forEach(function(s2){if(s2.offsetParent)set(s2,{'min-height':'44px'});});
   document.querySelectorAll('.player-page .tool-btn').forEach(function(t){if(t.offsetParent)set(t,{'min-height':'44px'});});
   var qa=document.querySelector('.player-page .q-area');
   if(qa&&qa.querySelector('.sol-body')){
    qa.querySelectorAll('.view-select').forEach(function(s,i){
     if(!s.offsetParent)return;
     var first=s.parentElement&&s===s.parentElement.querySelector('.view-select');
     var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px' /*er-ac1950*/;
     set(s,{'width':w,'min-width':w,'max-width':w,'flex':'0 0 '+w,'height':'44px','min-height':'44px','max-height':'44px','font-size':'13.5px','font-weight':'700','padding':'0 4px','box-sizing':'border-box'});
    });
    qa.querySelectorAll('.tool-btn').forEach(function(t){if(t.offsetParent)set(t,{'min-height':'44px','height':'44px'});});
   }
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0105: kate label theek — list tab swipe patti, palette section 2x2, hal patti label andar, declare checkbox bada */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   document.querySelectorAll('.series-tabs,.series-filter').forEach(function(t){
    set(t,t.classList.contains('series-tabs')?{'display':'grid','grid-template-columns':'1fr 1fr','overflow-x':'visible','overflow-y':'visible','gap':'6px','padding':'4px 2px 8px'}:{'display':'flex','flex-wrap':'wrap','overflow-x':'visible','overflow-y':'visible','gap':'6px','padding':'4px 2px 8px','scrollbar-width':'none'}); /* er-m2110 */
    [].slice.call(t.children).forEach(function(el){
     set(el,{'flex':'1 1 auto','width':'auto','min-width':'0','white-space':'nowrap','min-height':'44px','height':'44px','padding':'0 10px','font-size':'13.5px','line-height':'1.15','display':'inline-flex','align-items':'center','justify-content':'center','box-sizing':'border-box'});
    });
   });
   var rows=document.querySelectorAll('.sec-prog-row');
   if(rows.length>1){
    var parent=rows[0].parentElement;
    if(parent&&parent.querySelectorAll('.sec-prog-row').length===rows.length){
     set(parent,{'display':'grid','grid-template-columns':'1fr 1fr','gap':'8px'});
    }
    rows.forEach(function(r){
     set(r,{'min-height':'64px','height':'auto','padding':'8px 10px','box-sizing':'border-box'});
     var b=r.querySelector('b'); if(b)set(b,{'font-size':'13px','line-height':'1.25','overflow-wrap':'anywhere'});
     r.querySelectorAll('span').forEach(function(s){set(s,{'font-size':'11.5px','line-height':'1.35'});});
    });
   }
   document.querySelectorAll('.player-footer').forEach(function(f){
    set(f,{'padding-bottom':'calc(8px + env(safe-area-inset-bottom))','box-sizing':'border-box'});
    var sol=f.classList.contains('er-m2000-solfoot');
    f.querySelectorAll('.foot-btn').forEach(function(btn){
     if(sol)set(btn,{'font-size':'11.5px','letter-spacing':'-.2px','padding':'4px 1px','white-space':'nowrap','min-width':'0','min-height':'52px'});
     else set(btn,{'font-size':'12.5px','padding':'4px 2px','white-space':'normal','line-height':'1.15','min-width':'0'});
    });
   });
   var dc=document.querySelector('#declare-check');
   if(dc)set(dc,{'width':'44px','height':'44px','flex':'0 0 44px'});
   var db=document.querySelector('.declare-box');
   if(db)set(db,{'min-height':'64px','align-items':'center'});
   var rb=document.querySelector('#ready-begin');
   if(rb)set(rb,{'font-size':'15px','line-height':'1.2','min-height':'64px'});
   var sb=document.querySelector('.side-brand');
   if(sb)set(sb,{'min-height':'48px','height':'48px'});
   document.querySelectorAll('.player-page .tool-btn').forEach(function(t){
    if(t.offsetParent)set(t,{'font-size':'13.5px','padding':'0 2px'});
   });
   document.querySelectorAll('.player-page .view-select').forEach(function(v){
    if(v.offsetParent)set(v,{'height':'44px','min-height':'44px'});
   });
   var sol=document.querySelector('.sol-body');
   if(sol)set(sol,{'padding-bottom':'76px'});
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0125: khoj screen — dohra 'aur test dikhao' (upar wala) band, keval neeche wala; Bookmark ko zyada jagah; tab naam mein ginati se pehle jagah */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var mores=[].slice.call(document.querySelectorAll('button')).filter(function(e){
    return /और टेस्ट दिखाओ|Show more tests|More tests/i.test(e.textContent)&&(e.offsetParent||e.getAttribute('data-er-m0125-hidden'));
   });
   if(mores.length>1){
    var keep=mores.filter(function(e){return e.classList.contains('er-m2310-more');})[0]||mores.slice().sort(function(a,b){return b.getBoundingClientRect().top-a.getBoundingClientRect().top;})[0];
    mores.forEach(function(e){
     if(e===keep){e.removeAttribute('data-er-m0125-hidden');set(e,{'display':'flex','align-items':'center','justify-content':'center','width':'100%','min-height':'56px','height':'56px'});}
     else{set(e,{'display':'none'});e.setAttribute('data-er-m0125-hidden','1');
      var p=e.parentElement;
      if(p&&p.children.length===1&&!p.classList.contains('exam-block'))set(p,{'display':'none','margin':'0','padding':'0','height':'0','min-height':'0'});}
    });
   }
   document.querySelectorAll('.q-tools .tool-btn').forEach(function(t){
    if(!t.offsetParent)return;
    if(/Bookmark/.test(t.textContent))set(t,{'font-size':'12.5px','letter-spacing':'-.3px','padding':'0 2px'});
   });
   document.querySelectorAll('.series-tabs>*,.series-filter>*').forEach(function(el){
    if(el.offsetParent)set(el,{'min-height':'48px','height':'48px'});
    if(el.getAttribute('data-er-m0125-sp'))return;
    el.setAttribute('data-er-m0125-sp','1');
    [].slice.call(el.childNodes).forEach(function(n){
     if(n.nodeType===3&&/\(\d/.test(n.textContent))n.textContent=n.textContent.replace(/([^\s])\(/g,'$1 (');
    });
   });
   document.querySelectorAll('.er-off-btn').forEach(function(c){
    if(c.offsetParent)set(c,{'height':'48px','min-height':'48px','padding':'0 16px'});
   });
   document.querySelectorAll('.search-clear:not([hidden])').forEach(function(c){
    set(c,{'height':'48px','min-height':'48px','padding':'0 14px','font-size':'13.5px'});
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0145: hal screen — Save/Report ko 'hal' ke saath ek pankti mein rakho (upar ki jagah bache, sawal+vikalp+hal suno ek screen par); lambe sawal ke kate kinare par halka sanket; Result patti band haalat mein ek pankti; PYQ card ke lambe naam par FREE badge na chadhe */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   document.querySelectorAll('.q-area').forEach(function(qa){
    var sol=qa.querySelector('.sol-body'),head=qa.querySelector('.er-sol-head'),tools=qa.querySelector('.q-head-row .q-tools');
    if(sol&&head&&tools&&/Save/.test(tools.textContent)){
     var row=document.createElement('div');row.className='er-sol-toolsrow';
     head.parentNode.insertBefore(row,head);row.appendChild(head);row.appendChild(tools);
    }
    if(sol){var qn=qa.querySelector('.q-head-row .q-no');if(qn)set(qn,{'display':'contents'});}
    var qt=qa.querySelector('.q-text');
    if(qt)qt.classList.toggle('er-scrollable',qt.scrollHeight>qt.clientHeight+4);
   });
   document.querySelectorAll('.er-pyq-subj b').forEach(function(b){
    set(b,{'white-space':'normal','padding-right':'56px','display':'block','line-height':'1.3'});
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0215: Result par fs-mode hatao (ExamRankers naam/logo wapas), khuli result patti mein dohra 'chhute sawal' hatao aur kram saaf rakho, Bookmark pill ke andar */
(function(){
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var bar=document.querySelector('.er-result-bar');
   if(bar&&bar.offsetParent){document.body.classList.remove('fs-mode');document.body.classList.remove('er-noscroll');}
   if(bar&&bar.classList.contains('er-actions-open')){
    [].slice.call(bar.children).forEach(function(e){
     var t=e.textContent.trim();
     if(/छूटे सवाल/.test(t))set(e,{'display':'none'});
     else if(e.classList.contains('er-result-more'))set(e,{'order':'6','flex':'1 1 100%','max-width':'none','min-height':'48px','height':'48px'});
     else if(/Result Card/.test(t))set(e,{'order':'2','flex':'1 1 calc(50% - 3px)','min-height':'52px'});
     else if(/प्रिंट/.test(t))set(e,{'order':'3','flex':'1 1 calc(50% - 3px)','min-height':'52px'});
     else if(/साझा/.test(t))set(e,{'order':'4','flex':'1 1 calc(50% - 3px)','min-height':'48px'});
     else if(/टेस्ट सूची/.test(t))set(e,{'order':'5','flex':'1 1 calc(50% - 3px)','min-height':'48px'});
     else set(e,{'order':'1','flex':'1 1 calc(33.333% - 4px)','min-height':'52px'});
    });
   }
   var dc=document.querySelector('#declare-check');if(dc)set(dc,{'width':'44px','height':'44px','flex':'0 0 44px'});
   document.querySelectorAll('.player-page .q-head-row .q-tools .tool-btn').forEach(function(t){
    if(!t.offsetParent)return;var x=t.textContent.trim();
    if(x==='Bookmark')set(t,{'flex':'1.42 1 0','font-size':'13px','letter-spacing':'-.2px','padding':'0 4px','height':'48px','min-height':'48px'});
    else if(x==='Mark')set(t,{'flex':'.78 1 0','height':'48px','min-height':'48px','padding':'0 4px'});
    else if(/Pause|Tools/.test(x))set(t,{'flex':'.92 1 0','height':'48px','min-height':'48px','padding':'0 4px'});
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0235: neeche Search = khoj kholo (home nahi), Result patti kram, Bookmark poora, checkbox 44 */
(function(){
 function set(el,p){if(!el)return;for(var k in p)el.style.setProperty(k,p[k],'important');}
 if(!window.__erM0235){window.__erM0235=1;
  document.addEventListener('click',function(ev){
   try{
    if(window.innerWidth>640)return;
    var btn=ev.target.closest&&ev.target.closest('.er-mnav-btn');
    if(!btn||btn.textContent.trim()!=='Search')return;
    var inp=document.querySelector('#header-search');
    if(!inp)return;
    ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();
    document.querySelectorAll('.er-mnav-btn').forEach(function(x){x.classList.toggle('active',x===btn);});
    window.scrollTo({top:0,behavior:'smooth'});
    setTimeout(function(){try{inp.focus({preventScroll:true});inp.scrollIntoView({block:'start'});}catch(e){inp.focus();}},60);
   }catch(e){}
  },true);
 }
 function fix(){
  try{
   if(window.innerWidth>640)return;
   var bar=document.querySelector('.er-result-bar');
   if(bar&&bar.classList.contains('er-actions-open')){
    set(bar,{'display':'flex','flex-wrap':'wrap','gap':'6px','padding':'8px','overflow':'visible','max-height':'none'});
    [].slice.call(bar.children).forEach(function(e){
     var t=e.textContent.trim();
     if(/छूटे सवाल/.test(t))set(e,{'display':'none'});
     else if(e.classList.contains('er-result-more'))set(e,{'order':'6','flex':'1 1 100%','max-width':'none','min-height':'48px','height':'48px','display':'flex'});
     else if(/Result Card/.test(t))set(e,{'order':'2','flex':'1 1 calc(50% - 3px)','min-height':'52px','display':'flex'});
     else if(/प्रिंट/.test(t))set(e,{'order':'3','flex':'1 1 calc(50% - 3px)','min-height':'52px','display':'flex'});
     else if(/साझा/.test(t))set(e,{'order':'4','flex':'1 1 calc(50% - 3px)','min-height':'48px','height':'48px','display':'flex'});
     else if(/टेस्ट सूची/.test(t))set(e,{'order':'5','flex':'1 1 calc(50% - 3px)','min-height':'48px','height':'48px','display':'flex'});
     else set(e,{'order':'1','flex':'1 1 calc(33.333% - 4px)','min-height':'52px','display':'flex'});
    });
   }
   var dc=document.querySelector('#declare-check');if(dc)set(dc,{'width':'44px','height':'44px','flex':'0 0 44px'});
   document.querySelectorAll('.er-ui-lang button').forEach(function(b){set(b,{'min-width':'44px','min-height':'44px'});});
   document.querySelectorAll('.player-page .q-head-row .q-tools .tool-btn').forEach(function(t){
    if(!t.offsetParent)return;var x=t.textContent.trim();
    if(x==='Bookmark')set(t,{'flex':'1.55 1 0','font-size':'12.5px','letter-spacing':'-.3px','padding':'0 2px','height':'48px','min-height':'48px','overflow':'visible'});
    else if(x==='Mark')set(t,{'flex':'.72 1 0','height':'48px','min-height':'48px','padding':'0 2px'});
    else if(/Pause|Tools/.test(x))set(t,{'flex':'.88 1 0','height':'48px','min-height':'48px','padding':'0 2px'});
   });
  }catch(e){}
 }
 fix();0/*er-old18 interval band*/;
})();

/* er-m0255: chuna hua filter/tab chip patti ke beech mein laao, kata na rahe */
(function(){if(window.__erM0255)return;window.__erM0255=1;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.series-tabs>button,.series-filter>button');if(!b)return;setTimeout(function(){try{b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})}catch(_){}},60)},true)})();

/* er-m0255 fixer: purane inline fixer ke upar field-level */
(function(){if(window.__erM0255f)return;window.__erM0255f=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.series-tabs,.series-filter',{'scroll-snap-type':'x proximity'});
  all('.series-tabs>button,.series-filter>button',{'min-height':'48px','scroll-snap-align':'start'});
  var page=document.querySelector('.instr-page');
  if(page){set(page,{'padding-bottom':'124px'});set(page.querySelector('.mode-row'),{'grid-auto-rows':'1fr','align-items':'stretch'});all('.mode-card',{'height':'100%','min-height':'76px'},page);}
  var bar=document.querySelector('.er-result-bar');
  if(bar){all('.er-mnav',{'display':'none'});set(bar,{'bottom':'8px'});}
  all('.player-page .q-text.er-scrollable',{'-webkit-mask-image':'none','mask-image':'none','overscroll-behavior':'contain'});
  all('.er-cat-card',{'min-height':'0' /*er-ac1900*/,'height':'100%'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m0320 fixer: purane inline fixer ke upar field-level */
(function(){if(window.__erM0320)return;window.__erM0320=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props,root){(root||document).querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.topbar-brand .brand-text b,.topbar-brand .brand-text em',{'font-size':'13px'});
  all('.topbar-brand',{'min-width':'0','width':'auto','flex':'0 0 auto','gap':'4px','overflow':'visible'});
  all('.header-search',{'flex':'1 1 100%','order':'9','min-width':'0'});
  all('.top-icons',{'flex':'0 0 auto','gap':'2px'});
  all('.topbar-brand .brand-text',{'font-size':'13px','letter-spacing':'-.4px','white-space':'nowrap','overflow':'visible','max-width':'none','width':'auto','flex':'0 0 auto'});
  all('.topbar-brand .brand-mark',{'width':'26px','height':'26px','flex':'0 0 26px'});
  all('#menu-btn',{'width':'36px','min-width':'36px'});
  all('.er-login-btn,.er-dots-btn',{'width':'36px','min-width':'36px'});
  all('.topbar-in',{'gap':'2px','padding-left':'4px','padding-right':'4px','flex-wrap':'wrap'});
  all('.er-ui-lang>button',{'padding':'0 3px','font-size':'12px','min-width':'0'});
  all('.legend-grid',{'gap':'6px 10px','padding':'8px 12px','font-size':'13.5px'});
  all('.sec-prog-row',{'padding':'8px 10px','min-height':'0'});
  all('.player-page .q-area:has(.sol-body) .opt-rows',{'flex':'0 0 auto','flex-shrink':'0','min-height':'max-content','height':'auto'});
  all('.er-sol-toolsrow',{'position':'relative','z-index':'1','margin':'10px 2px 4px','clear':'both'});
  all('.declare-box input[type=checkbox]',{'width':'26px','height':'26px','flex':'0 0 26px'});
  if(document.querySelector('.er-result-bar'))all('.tb-card',{'padding':'14px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m0355 fixer */
(function(){if(window.__erM0355)return;window.__erM0355=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.q-tools',{'display':'grid','grid-template-columns':'repeat(4,1fr)','gap':'6px','width':'100%'});
  all('.tool-btn',{'min-width':'0','width':'100%','height':'44px','padding':'0 2px','font-size':'13.5px','white-space':'nowrap','overflow':'hidden'});
  all('.view-select',{'width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','min-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','flex':document.querySelector('.sol-body')?'0 0 calc(50% - 3px)':'0 0 88px' /*er-ac1950*/,'height':'42px','min-height':'42px' /* er-ac1850 */,'font-size':'14.5px','padding':'0 6px'} /* er-ac1740 */);
  all('.player-footer .foot-btn',{'font-size':'13px','letter-spacing':'-.4px','padding':'0 2px','white-space':'nowrap','min-width':'0'} /* er-ac1740 */);
  all('.declare-box input[type=checkbox]',{'width':'26px','height':'26px','min-width':'26px','max-width':'26px','flex':'0 0 26px','margin':'0','padding':'0'});
  all('.declare-box',{'display':'flex','align-items':'center','gap':'8px','font-size':'14px','line-height':'1.3'});
  all('.er-instr-declare',{'display':'flex','align-items':'center','gap':'10px','padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.ready-row .cyan-btn',{'height':'52px','min-height':'52px','padding':'0 14px','font-size':'15px','white-space':'nowrap'});
  all('.mode-card',{'min-height':'72px','padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.er-pyq-subj',{'min-height':'0','padding':'12px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m0405 fixer */
(function(){if(window.__erM0405)return;window.__erM0405=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.player-page .view-select',{'width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','min-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','flex':document.querySelector('.sol-body')?'0 0 calc(50% - 3px)':'0 0 88px' /*er-ac1950*/,'height':'42px','min-height':'42px' /* er-ac1850 */,'font-size':'14.5px','padding':'0 6px'} /* er-ac1740 */);
  all('.player-page .q-text',{'margin-top':'6px','margin-bottom':'0','padding-bottom':'2px'});
  all('.player-page .opt-rows',{'margin-top':'4px','gap':'6px'});
  all('.player-page .opt-row',{'min-height':'54px','padding-top':'7px','padding-bottom':'7px','align-items':'center'});
  all('.er-result-bar',{'display':'flex','gap':'8px','height':'auto','max-height':'none','padding':'8px'});
  document.querySelectorAll('.er-result-bar > *').forEach(function(el){
    if(el.tagName==='BUTTON')set(el,{'flex':'1 1 0','min-width':'0','min-height':'54px','height':'54px','font-size':'14px','padding':'4px 2px','white-space':'normal','line-height':'1.15'});
    else set(el,{'display':'none'});});
  all('.mode-card',{'min-height':'84px','height':'auto','padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.instr-lang-select',{'width':'150px','max-width':'150px','height':'44px','min-height':'44px'});
  all('.declare-box input[type=checkbox]',{'width':'24px','height':'24px','min-width':'24px','max-width':'24px','flex':'0 0 24px'});
  all('.er-cat-card',{'height':'100%','min-height':'118px','padding':'12px'});
  document.querySelectorAll('.player-page .q-area').forEach(function(qa){
    if(qa.querySelector('.sol-body')){set(qa,{'display':'block','overflow-y':'auto','overflow-x':'hidden'});
      qa.querySelectorAll(':scope > *').forEach(function(c){set(c,{'flex':'none','position':'relative','clear':'both'});});
      var qt=qa.querySelector('.q-text');set(qt,{'max-height':'none','height':'auto','overflow-y':'visible'});
      var sb=qa.querySelector('.sol-body');set(sb,{'margin-top':'12px','padding-bottom':'84px'});}});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
})();

/* er-m0420 fixer */
(function(){if(window.__erM0420)return;window.__erM0420=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.player-page .tb-topbar',{'min-height':'46px','height':'46px','padding':'1px 6px','gap':'6px'});
  all('.player-page .tb-back',{'width':'38px','height':'38px','min-width':'38px','flex':'0 0 38px'});
  all('.player-page .tb-title-wrap',{'flex':'1 1 auto','min-width':'0'});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'13.5px','line-height':'1.2'});});
  all('.player-page .q-timer',{'padding':'5px 10px','font-size':'14px','min-height':'34px','height':'34px'});
  all('.player-page .fullscreen-btn',{'width':'38px','height':'38px','min-width':'38px','min-height':'38px','flex':'0 0 38px','padding':'0'});
  all('.player-page .tb-sections',{'padding':'4px 6px','gap':'6px','min-height':'50px','height':'50px','box-sizing':'border-box'} /* er-ac1740 */);
  all('.player-page .section-pill',{'height':'36px','min-height':'36px','font-size':'13.5px','padding':'0 6px'});
  all('.player-page .q-head-row',{'padding':'3px 8px 1px' /* er-ac1740 */,'gap':'6px','min-height':'0'});
  all('.player-page .view-select',{'width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','min-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'88px','flex':document.querySelector('.sol-body')?'0 0 calc(50% - 3px)':'0 0 88px' /*er-ac1950*/,'height':'42px','min-height':'42px' /* er-ac1850 */,'font-size':'14.5px','padding':'0 6px'} /* er-ac1740 */);
  all('.player-page .q-tools',{'height':'44px','margin-top':'4px','gap':'6px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'13px','padding':'0 2px'});
  all('.player-page .q-text',{'font-size':'17px','line-height':'1.4','margin-top':'8px','max-height':'25vh','overflow-y':'auto'});
  all('.player-page .opt-rows',{'margin-top':'4px','gap':'6px'});
  all('.player-page .opt-row',{'min-height':'58px','padding':'10px 38px 10px 10px' /*er-ac1900*/,'align-items':'center','flex':'0 0 auto'});
  all('.player-page .opt-rows',{'justify-content':'flex-start'});
  all('.player-page .opt-text',{'font-size':'15.5px','line-height':'1.35'});
  all('.player-page .player-footer',{'padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/,'gap':'7px'});
  all('.player-page .player-footer .foot-btn',{'min-height':'48px','height':'48px','font-size':'13px','letter-spacing':'-.4px','padding':'0 2px'} /* er-ac1740 */);
  all('.player-page .palette-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/,'min-height':'0'});
  all('.player-page .palette-body',{'padding':'8px 12px 10px'});
  all('.player-page .legend-grid',{'gap':'3px 10px','margin':'0 0 6px'});
  all('.player-page .legend-item',{'font-size':'12.5px','padding':'2px 0','gap':'6px'});
  all('.player-page .sec-prog',{'gap':'6px','margin-bottom':'8px'});
  all('.player-page .sec-prog-row',{'padding':'7px 9px','min-height':'0'});
  all('.player-page .sec-prog-name',{'font-size':'13.5px','line-height':'1.2'});
  all('.player-page .sec-prog-meta',{'font-size':'11.5px','line-height':'1.3'});
  all('.player-page .pal-grid2',{'gap':'6px'});
  all('.player-page .pal-tile',{'height':'46px','min-height':'46px','font-size':'15px'});
  all('.player-page .er-stem',{'max-height':'none'});
  all('.player-page .q-no',{'font-size':'16px'});
  all('.player-page .er-pal-actions',{'padding':'8px 12px','gap':'8px'});
  all('.er-cat-card',{'min-height':'0','padding':'9px'});
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'font-size':'13px','white-space':'nowrap','overflow':'hidden','flex':(/Questions/.test(t)?'1.18 1 0':/Previous|Summary/.test(t)?'1.05 1 0':/Mark & Next|Save & Next/.test(t)?'1.28 1 0':/Clear/.test(t)?'0.82 1 0':/Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.55 1 0')});});
  all('.player-page .palette-rail',{'display':'flex','flex-direction':'column','max-height':'100dvh'});
  all('.player-page .palette-body',{'overflow-y':'auto','flex':'1 1 auto','min-height':'0'});
  all('.player-page .er-pal-actions',{'flex':'0 0 auto'});
  all('.er-result-bar',{'display':'flex','gap':'7px','height':'auto','max-height':'none','padding':'6px','align-items':'stretch'});
  document.querySelectorAll('.er-result-bar > *').forEach(function(el){
    if(el.tagName==='BUTTON')set(el,{'flex':'1 1 0','min-width':'0','min-height':'50px','height':'50px','font-size':'13.5px','padding':'4px 2px','white-space':'normal','line-height':'1.15'});
    else set(el,{'display':'none'});});
  document.querySelectorAll('.player-page .q-area').forEach(function(qa){
    if(qa.querySelector('.sol-body')){var qt=qa.querySelector('.q-text');
      set(qt,{'max-height':'none','height':'auto','font-size':'16px','line-height':'1.42','overflow-y':'visible'});
      qa.querySelectorAll('.opt-row').forEach(function(o){set(o,{'min-height':'48px'});});}});
  if(document.querySelector('.er-result-bar')){
    all('.wrap,.content-col',{'padding-bottom':'96px'});
    all('.er-result-bar',{'padding':'6px','gap':'7px'});
    document.querySelectorAll('.er-result-bar > button').forEach(function(el){set(el,{'min-height':'50px','height':'50px'});});}
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0440 fixer */
(function(){if(window.__erM0440)return;window.__erM0440=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  // footer: label ke hisaab se chaudi — Previous/Questions/Summary kate nahi
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    var flex=/Questions/.test(t)?'1.18 1 0':/Previous|Summary/.test(t)?'1.05 1 0':/Mark & Next|Save & Next/.test(t)?'1.28 1 0':/Clear/.test(t)?'0.82 1 0':/Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.7 1 0';
    set(el,{'flex':flex,'font-size':'12.5px','white-space':'nowrap','overflow':'hidden','min-width':'0','padding':'0 2px'});});
  // tools: Bookmark ko zyada jagah
  document.querySelectorAll('.player-page .tool-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Bookmark/.test(t)?'1.4 1 0':/Tools/.test(t)?'0.95 1 0':'0.85 1 0'),'font-size':'13px','white-space':'nowrap','overflow':'hidden','padding':'0 2px'});});
  // test naam zyada dikhe
  all('.player-page .tb-topbar',{'padding':'1px 6px','gap':'6px'});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'12.5px'});});
  all('.player-page .q-timer',{'padding':'5px 8px','font-size':'13px'});
  // lamba sawal: neeche halka fade taaki pata chale aur hai (scroll par hat jaye)
  document.querySelectorAll('.player-page .q-text').forEach(function(el){
    var over=el.scrollHeight>el.clientHeight+4, atEnd=el.scrollTop+el.clientHeight>=el.scrollHeight-4;
    var m='none'; /* er-ac0645 fade hata, strip hai */
    if(el.style.getPropertyValue('-webkit-mask-image')!==m){el.style.setProperty('-webkit-mask-image',m,'important');el.style.setProperty('mask-image',m,'important');}
    if(!el.__erM0440s){el.__erM0440s=1;el.addEventListener('scroll',function(){f();},{passive:true});}});
  // home/list/instr/result kasaa
  all('.er-cat-card',{'min-height':'0','padding':'9px'});
  all('.er-hero',{'padding':'12px'});
  all('.series-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.series-stats',{'gap':'6px','flex-wrap':'wrap','font-size':'13px'});
  all('.er-instr-declare',{'padding':'8px'});
  all('.declare-box',{'font-size':'13px','line-height':'1.25'});
  all('.instr-col',{'padding-bottom':'112px'});
  document.querySelectorAll('.instr-page button,.instr-page [class*=mode]').forEach(function(el){
    if(/^(Exam|Practice|Exam Hall|Section Timer) Mode/.test((el.innerText||'').trim())&&(el.innerText||'').length<90)
      set(el,{'min-height':'0','padding':'10px','height':'auto'});});
  if(document.querySelector('.er-result-bar'))all('.wrap,.content-col',{'padding-bottom':'112px'});
  all('.player-page .legend-item',{'font-size':'12px'});
  all('.player-page .sec-prog-row',{'padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0500 fixer */
(function(){if(window.__erM0500)return;window.__erM0500=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  // header kasaa
  all('.topbar-in',{'padding':'4px 6px','gap':'4px'});
  all('.topbar .brand-text',{'font-size':'13.5px'});
  document.querySelectorAll('.topbar .lang-switch button,.topbar .ui-lang button').forEach(function(el){set(el,{'padding':'0 7px','font-size':'12.5px','height':'36px','min-height':'36px'});});
  all('.topbar .profile-btn',{'width':'40px','height':'40px','min-width':'40px'});
  // home/list khaali jagah kam
  all('.er-cat-card',{'min-height':'0','padding':'9px','gap':'2px'});
  all('.er-cat-counts',{'font-size':'11.5px','line-height':'1.3'});
  document.querySelectorAll('.er-cat-card h3').forEach(function(el){set(el,{'font-size':'14px','line-height':'1.2','margin':'2px 0'});});
  document.querySelectorAll('.topbar .brand-text,.topbar .brand-text *').forEach(function(el){set(el,{'font-size':'13.5px'});});
  document.querySelectorAll('.series-stats > *').forEach(function(el){if(el.offsetParent)set(el,{'min-height':'24px','height':'auto','padding-top':'2px','padding-bottom':'2px','font-size':'12px'});});
  all('.series-head',{'padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.series-stats',{'gap':'4px 6px','font-size':'12.5px','flex-wrap':'wrap'});
  document.querySelectorAll('.series-stats > *').forEach(function(el){set(el,{'white-space':'nowrap','max-width':'100%'});});
  // test tools/footer: label kinare se na chipke, chaudi label hisaab se
  document.querySelectorAll('.player-page .tool-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Bookmark/.test(t)?'1.35 1 0':/Tools/.test(t)?'0.95 1 0':'0.85 1 0'),'font-size':'13px','height':'44px','min-height':'44px','padding':'0 4px','white-space':'nowrap','overflow':'hidden'});});
  document.querySelectorAll('.player-page .player-footer .foot-btn').forEach(function(el){
    var t=(el.textContent||'').trim();
    var flex=/Mark & Next|Save & Next/.test(t)?'1.35 1 0':/Questions/.test(t)?'1.15 1 0':/Previous|Summary/.test(t)?'1.1 1 0':/Clear|Paper/.test(t)?'0.85 1 0':/Next/.test(t)?'0.8 1 0':'0.7 1 0';
    set(el,{'flex':flex,'font-size':'12px','padding':'0 4px','letter-spacing':'-.2px','white-space':'nowrap','overflow':'hidden','min-width':'0'});});
  document.querySelectorAll('.player-page .tb-title-wrap *').forEach(function(el){set(el,{'font-size':'12px'});});
  all('.player-page .q-timer',{'font-size':'12.5px','padding':'4px 7px'});
  // palette kasaa
  all('.player-page .sec-prog-row',{'padding':'5px 7px','min-height':'0'});
  all('.player-page .sec-prog-meta',{'font-size':'11.5px','line-height':'1.3'});
  all('.player-page .legend-item',{'font-size':'11.5px','padding':'1px 0'});
  // instructions: declare na tick ho to box par narangi dhyaan, tick hote hi saaf
  document.querySelectorAll('input[type=checkbox]').forEach(function(c){
    set(c,{'width':'26px','height':'26px','min-width':'26px'});
    var box=c.closest('.declare-box,.er-instr-declare')||c.parentElement;
    if(box)set(box,{'box-shadow':c.checked?'none':'0 0 0 2px #f59e0b','border-radius':'14px'});});
  // result patti chaaron ek line
  document.querySelectorAll('.er-result-bar > button').forEach(function(el){
    var t=(el.textContent||'').trim();
    set(el,{'flex':(/Analysis|Solutions|Reattempt/.test(t)?'1 1 0':'0.85 1 0'),'font-size':'12.5px','padding':'0 4px','min-width':'0','white-space':'nowrap','overflow':'hidden'});});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class','checked']});}catch(e){}
})();

/* er-m0515 fixer */
(function(){if(window.__erM0515)return;window.__erM0515=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.sidebar',{'padding':'6px 8px 10px'});
  all('.side-brand',{'padding':'2px 4px 6px','min-height':'0'});
  all('.side-nav',{'gap':'2px'});
  all('.side-group',{'padding':'3px 5px','margin':'0 0 5px','gap':'1px'});
  all('.side-label',{'height':'14px','line-height':'14px','margin':'1px 0 2px','padding':'0 6px'});
  all('.sidebar .side-item',{'min-height':'42px','height':'42px','padding':'3px 10px','font-size':'14px','margin':'0'});
  all('.sidebar .side-stats',{'padding':'5px 8px','margin':'4px 2px 2px','font-size':'11px','line-height':'1.3'});
  all('.series-tabs,.series-filter',{'gap':'6px','padding':'2px','margin':'4px 0'});
  all('.series-tabs>button,.series-filter>button',{'min-height':'42px','height':'42px','font-size':'13.5px','padding':'0 12px'});
  all('.player-page select',{'height':'36px','min-height':'36px','max-width':'112px','font-size':'13px','padding':'0 22px 0 10px'});
  all('.player-page .q-text',{'line-height':'1.45'});
  all('.player-page .opt-row',{'min-height':'58px','padding':'10px 38px 10px 10px' /*er-ac1900*/});
  all('.er-cat-card',{'padding':'8px'});
  all('.er-cat-counts',{'font-size':'11px'});
  all('.report-tiles',{'gap':'6px'});
  all('.report-tile',{'padding':'7px 4px','min-height':'0'});
  all('.er-result-bar',{'bottom':'8px'});
  all('.topbar .lang-switch button,.topbar .ui-lang button',{'min-width':'44px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0535 fixer */
(function(){if(window.__erM0535)return;window.__erM0535=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.topbar-in',{'flex-wrap':'wrap','gap':'4px','padding':'4px 6px 6px','align-items':'center'});
  all('#menu-btn',{'width':'36px','min-width':'36px','height':'42px','flex':'0 0 36px','padding':'0'});
  all('.topbar-brand',{'width':'auto','min-width':'0','flex':'0 0 auto' /*er-c0300*/,'gap':'5px','padding':'0 2px','height':'42px'});
  all('.topbar-brand .brand-mark,.topbar-brand .brand-mark img',{'width':'25px','height':'25px','flex':'0 0 25px'});
  all('.topbar-brand .brand-text,.topbar-brand .brand-text b',{'font-size':'13px','letter-spacing':'-.3px','white-space':'nowrap' /* er-ac1740 */});
  all('.top-icons',{'display':'contents'});
  all('.er-ui-lang',{'flex':'0 0 auto','margin-left':'auto','height':'40px'});
  all('.er-ui-lang button',{'min-width':'42px','width':'auto','height':'40px','padding':'0 7px','font-size':'13px','flex':'0 0 auto','white-space':'nowrap'});
  all('.er-login-btn',{'width':'37px','min-width':'37px','height':'42px','flex':'0 0 37px','padding':'0'});
  all('.er-dots-wrap',{'flex':'0 0 36px','width':'36px','height':'42px','order':'5'});
  all('.er-dots-btn',{'width':'36px','min-width':'36px','height':'42px','padding':'0','font-size':'20px'});
  all('.header-search',{'order':'6','flex':'1 1 100%','height':'40px','min-height':'40px','margin':'2px 0 0'});
  all('.header-search input',{'height':'40px','font-size':'14px'});
  all('.player-page .q-tools',{'gap':'6px','flex-wrap':'nowrap'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','flex':'1 1 0','padding':'0 4px','font-size':'12.5px','white-space':'nowrap'});
  all('.player-page .tb-title-wrap',{'min-width':'0','flex':'1 1 auto'});
  all('.player-page .q-timer',{'flex':'0 0 auto','padding':'5px 9px','font-size':'13px'});
  all('.sections-info-btn',{'min-height':'44px','height':'44px','padding':'0 10px','display':'inline-flex','align-items':'center'});
  all('.series-tabs,.series-filter',{'scroll-padding':'0 14px'});
  all('.mode-card',{'min-height':'0','padding':'10px'});
  all('.instr-next',{'min-height':'52px','height':'52px'});
  all('.declare-box input[type=checkbox]',{'width':'26px','height':'26px','flex':'0 0 26px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0550 fixer */
(function(){if(window.__erM0550)return;window.__erM0550=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.topbar-in',{'gap':'3px','padding':'4px 5px 6px'});
  all('#menu-btn',{'width':'34px','min-width':'34px','flex':'0 0 34px'});
  all('.topbar-brand',{'gap':'4px','padding':'0 1px','overflow':'visible','width':'96px','min-width':'96px','flex':'0 0 96px'});
  all('.topbar-brand .brand-mark,.topbar-brand .brand-mark img',{'width':'22px','height':'22px','flex':'0 0 22px'});
  all('.topbar-brand .brand-text,.topbar-brand .brand-text b',{'font-size':'13px','letter-spacing':'-.3px'});
  all('.er-ui-lang button',{'min-width':'38px','height':'40px','padding':'0 6px','font-size':'12.5px'});
  all('.er-login-btn',{'width':'34px','min-width':'34px','flex':'0 0 34px'});
  all('.er-login-btn img,.er-login-btn svg',{'width':'22px','height':'22px'});
  all('.er-dots-wrap',{'flex':'0 0 34px','width':'34px'});
  all('.er-dots-btn',{'width':'34px','min-width':'34px'});
  all('.section-pill',{'height':'38px','min-height':'38px','font-size':'13px','padding':'0 4px','display':'inline-flex','align-items':'center','justify-content':'center'});
  all('.player-page .q-tools',{'gap':'5px','height':'44px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'12px','letter-spacing':'-.3px','padding':'0 2px'});
  all('.opt-row',{'padding-right':'38px','min-height':'54px'} /* er-ac1830 */);
  all('.opt-text',{'min-width':'0','flex':'1 1 auto','overflow-wrap':'normal','max-width':'none' /* er-ac1850 */});
  all('.opt-wrap>button:not(.opt-row)',{'width':'40px','height':'44px','right':'4px'});
  all('.player-footer button',{'height':'48px','min-height':'48px','font-size':'13px','letter-spacing':'-.4px','white-space':'nowrap','padding':'0 2px'} /* er-ac1740 */);
  all('.mode-card',{'min-height':'0','height':'auto','padding':'7px 10px','gap':'1px'});
  all('.mode-card b',{'font-size':'14px','line-height':'1.25','margin':'0'});
  all('.mode-card span',{'font-size':'11.5px','line-height':'1.3','margin':'0'});
  all('.declare-box',{'min-height':'56px','align-items':'center','padding':'8px 10px'});
  all('.declare-box input[type=checkbox]',{'width':'30px','height':'30px','min-width':'30px','max-width':'30px','min-height':'30px','max-height':'30px','flex':'0 0 30px','align-self':'center','margin':'0'});
  all('.instr-next',{'min-height':'56px','height':'56px','font-size':'15px'});
  all('.legend-item',{'min-height':'26px','font-size':'12px','align-items':'center'});
  all('.pal-sq,.pal-btn',{'height':'42px','min-height':'42px','font-size':'14px'});
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0735 fixer */
(function(){if(window.__erM0735)return;window.__erM0735=1;
 function set(el,props){if(!el)return;for(var k in props){if(el.style.getPropertyValue(k)!==props[k]||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,props[k],'important');}}
 function all(sel,props){document.querySelectorAll(sel).forEach(function(el){set(el,props);});}
 function f(){try{if(window.innerWidth>640)return;
  all('.player-page .tb-topbar',{'min-height':'46px','height':'46px','padding':'1px 6px'});
  all('.player-page .tb-sections',{'min-height':'50px','height':'50px','padding':'4px 6px','box-sizing':'border-box'} /* er-ac1740 */);
  all('.player-page .section-pill',{'height':'36px','min-height':'36px','font-size':'12.5px'});
  all('.player-page .q-head-row',{'padding':'3px 8px 1px' /* er-ac1740 */,'gap':'4px 6px'});
  all('.player-page .q-tools',{'height':'44px','gap':'5px'});
  all('.player-page .tool-btn',{'height':'44px','min-height':'44px','font-size':'12px'});
  all('.player-page .q-head-row select',{'height':'36px','min-height':'36px','max-width':'104px','font-size':'14px','padding':'0 26px 0 12px'});
  all('.player-page .q-area',{'gap':'0','padding':'0 10px 10px'})/*er-ac0450*/;
  all('.player-page .q-text',{'font-size':'16.2px','line-height':'1.34','max-height':'none','margin':'4px 0 0'});
  all('.player-page .opt-rows',{'flex':'0 0 auto','justify-content':'flex-start','margin-top':'4px','gap':'6px','padding':'0 2px'})/*er-ac0450*/;
  all('.player-page .opt-row',{'min-height':'48px','padding-top':'6px','padding-bottom':'6px'});
  all('.player-page .opt-text',{'font-size':'15.5px','line-height':'1.35'});
  all('.player-page .player-footer',{'gap':'6px','padding':'8px 8px calc(8px + env(safe-area-inset-bottom))' /*er-ac1900*/});
  all('.player-page .player-footer .foot-marknext',{'flex':'1.3 1 0'});
  all('.player-page .player-footer .foot-clear',{'flex':'.72 1 0'});
  all('.player-page .player-footer .foot-next',{'flex':'1.3 1 0'});
  all('.player-page .player-footer .pal-toggle',{'flex':'.62 1 0','font-size':'12px'});
  all('.player-page .player-footer button',{'height':'48px','min-height':'48px','font-size':'13px','letter-spacing':'-.4px','padding':'0 2px','white-space':'nowrap','overflow':'hidden'} /* er-ac1740 */);
  /* sawal ki unchai asal bachi jagah se: lambe sawal ko zyada, chhote par vikalp turant neeche */
  var area=document.querySelector('.player-page .q-area'),stem=document.querySelector('.player-page .er-stem'),opts=document.querySelector('.player-page .opt-rows'),head=document.querySelector('.player-page .q-head-row');
  if(area&&stem&&opts&&head){
    var avail=area.clientHeight-head.offsetHeight-opts.offsetHeight-16;
    if(avail>80){var content=stem.scrollHeight;var h;if(content<=avail){h=Math.max(44,content);}else{h=Math.floor((avail-10)/22.5)*22.5+6;}set(stem,{'flex':'0 0 auto' /*er-c0300*/,'min-height':'0','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)','overflow-y':'auto' /*er-ac1900*/,'padding':'2px 4px 6px 0','margin-bottom':'0'})/*er-ac0450*/;var chip=area.querySelector('.er-stem-more');if(chip){set(chip,{'top':Math.round(stem.offsetTop+stem.offsetHeight+3)+'px','right':'16px'});}}
  }
 }catch(e){}}
 f();0/*er-old18 interval band*/;
 try{var pend=false;new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;f();});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
})();

/* er-m0800: Start dabane par test jaldi khule —
   1) test list dikhte hi test ki filein peeche (idle, low priority)
      pehle load, taaki Start par intezaar na ho;
   2) Start dabate hi turant 'test khul raha hai' skeleton,
      Instructions aate hi hat jaye. Dheeme net par khaali
      screen dekhkar student ko lagega nahi ki test atka hai. */
(function(){
  if(window.__erM0800)return; window.__erM0800=1;
  var BUNDLE=["assets/test.css","assets/player-shared.js","assets/test-ui.js"];
  var prefetched={};
  function prefetch(url){
    if(prefetched[url])return; prefetched[url]=1;
    try{
      var l=document.createElement("link");
      l.rel="prefetch"; l.href=url;
      l.as=url.slice(-4)===".css"?"style":"script";
      document.head.appendChild(l);
    }catch(e){}
  }
  function prefetchBundle(){ BUNDLE.forEach(prefetch); }
  function idle(fn){
    if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:2500});
    else setTimeout(fn,600);
  }
  var bundleQueued=false;
  function maybePrefetch(){
    if(bundleQueued)return;
    if(document.querySelector(".start-now")){
      bundleQueued=true; idle(prefetchBundle);
    }
  }
  function showOpening(){
    if(document.querySelector(".instr-page"))return;
    if(document.getElementById("er-test-opening"))return;
    var hi=(document.documentElement.lang||"hi").indexOf("en")!==0;
    var d=document.createElement("div");
    d.id="er-test-opening"; d.setAttribute("role","status"); d.style.pointerEvents="none";
    d.innerHTML='<div class="er-open-spin"></div>'+
      '<div class="er-open-txt">'+(hi?"टेस्ट खुल रहा है…":"Opening your test…")+'</div>'+
      '<div class="er-open-sub">'+(hi?"धीमे इंटरनेट पर थोड़ा समय लग सकता है, पेज बंद न करें।":"On a slow connection this can take a few seconds. Please keep this page open.")+'</div>';
    document.body.appendChild(d);
    var t0=Date.now();
    var iv=setInterval(function(){
      if(document.querySelector(".instr-page,.opt-row")||Date.now()-t0>20000){
        clearInterval(iv); d.remove();
      }
    },200);
  }
  document.addEventListener("pointerdown",function(e){
    var t=e.target;
    if(t.closest&&t.closest(".series-card")) prefetchBundle();
    if(t.closest&&t.closest(".start-now")){
      prefetchBundle();
      showOpening();
    }
  },true);
  try{
    new MutationObserver(maybePrefetch).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  maybePrefetch();
})();

/* er-m0815: lambe sawal ko poori screen par bade aksharon mein
   padhen — sawal ya 'aur' chip dabane par neeche se padhai-patal
   khulta hai, poora sawal (aakriti sahit) ek saath dikhta hai,
   'Vikalp dekhen' dabate hi wapas wahi sawal, jawab waisa hi.
   Chhote sawal par patal nahi khulta. */
(function(){
  if(window.__erM0815)return; window.__erM0815=1;
  function isEn(){
    var sel=document.querySelector('.player-page .q-head-row select');
    if(sel&&sel.value)return sel.value==='en';
    return (document.documentElement.lang||'hi').indexOf('en')===0;
  }
  function closeReader(){
    var r=document.getElementById('er-q-reader');
    if(r)r.remove();
  }
  function openReader(stem){
    closeReader();
    var en=isEn();
    var wrap=document.createElement('div');
    wrap.id='er-q-reader'; wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label',en?'Full question':'पूरा सवाल');
    var clone=stem.cloneNode(true);
    clone.querySelectorAll('.er-stem-more,button').forEach(function(e){e.remove();});
    clone.removeAttribute('style'); clone.className='';
    wrap.innerHTML='<div class="er-qr-sheet"><div class="er-qr-head">'+
      '<span class="er-qr-title">'+(en?'Full question':'पूरा सवाल')+'</span>'+
      '<button type="button" class="er-qr-close">'+(en?'See options':'विकल्प देखें')+'</button></div>'+
      '<div class="er-qr-body"></div></div>';
    wrap.querySelector('.er-qr-body').appendChild(clone);
    document.body.appendChild(wrap);
    wrap.addEventListener('click',function(e){
      if(e.target===wrap||e.target.closest('.er-qr-close'))closeReader();
    });
  }
  document.addEventListener('click',function(e){
    if(window.innerWidth>640)return;
    var stem=e.target.closest?e.target.closest('.player-page .er-stem'):null;
    var chip=e.target.closest?e.target.closest('.player-page .er-stem-more'):null;
    if(chip){
      var s=document.querySelector('.player-page .er-stem');
      if(s){e.preventDefault();e.stopPropagation();openReader(s);}
      return;
    }
    if(!stem)return;
    if(e.target.closest('a,button,select,input'))return;
    if(stem.scrollHeight<=stem.clientHeight+8)return;
    if(window.getSelection&&String(window.getSelection()).length>0)return;
    openReader(stem);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')closeReader();
  });
})();

/* er-m0835: test mein kisi bhi aakriti (sawal ya vikalp) ko dabane
   par woh poori chaudaai mein badi dikhti hai, taaki chhoti tasveer
   mein akshar/aakriti saaf padh sakein. Band karke wapas wahi sawal,
   jawab waisa hi. Vikalp chunna card ke baaki hisse se hota hai. */
(function(){
  if(window.__erM0835)return; window.__erM0835=1;
  function isEn(){
    var sel=document.querySelector('.player-page .q-head-row select');
    if(sel&&sel.value)return sel.value==='en';
    return (document.documentElement.lang||'hi').indexOf('en')===0;
  }
  function closeViewer(){
    var r=document.getElementById('er-fig-viewer');
    if(r)r.remove();
  }
  function openViewer(img){
    closeViewer();
    var en=isEn();
    var wrap=document.createElement('div');
    wrap.id='er-fig-viewer'; wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label',en?'Figure':'आकृति');
    wrap.innerHTML='<div class="er-fv-sheet"><div class="er-fv-head">'+
      '<span class="er-fv-title">'+(en?'Figure':'आकृति')+'</span>'+
      '<button type="button" class="er-fv-close">'+(en?'Back':'वापस जाएँ')+'</button></div>'+
      '<div class="er-fv-body"><img alt=""></div>'+
      '<div class="er-fv-note">'+(en?'Tap the option card to choose the answer':'जवाब चुनने के लिए विकल्प कार्ड पर दबाएँ')+'</div></div>';
    var big=wrap.querySelector('.er-fv-body img');
    big.src=img.currentSrc||img.src; big.alt=img.alt||'';
    document.body.appendChild(wrap);
    wrap.addEventListener('click',function(e){
      if(e.target===wrap||e.target.closest('.er-fv-close'))closeViewer();
    });
  }
  document.addEventListener('click',function(e){
    if(window.innerWidth>640)return;
    var img=e.target.closest?e.target.closest('.player-page .er-stem img,.player-page .opt-row img'):null;
    if(!img)return;
    e.preventDefault(); e.stopPropagation();
    openViewer(img);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')closeViewer();
  });
})();

/* er-m0855: lamba sawal pehle akshar thoda chhota karke aur
   sawal-hisse ko uncha karke poora ek screen par samaaye;
   phir bhi na samaaye to 'aur' chip + padhai-patal pehle
   jaisa. Tools menu bade 2-column button mein khule.
   Practice mein jawab dete hi sahi uttar dikhai de.
   Instructions par checkbox bada (30px). */
(function(){
  if(window.__erM0855)return; window.__erM0855=1;
  var lastAns=null;
  function imp(el,prop,val){
    try{
      if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
        el.style.setProperty(prop,val,'important');
    }catch(e){}
  }
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var chk=document.querySelector('#declare-check');
      if(chk){imp(chk,'width','30px');imp(chk,'height','30px');
        imp(chk,'min-width','30px');imp(chk,'max-width','30px');
        imp(chk,'min-height','30px');imp(chk,'max-height','30px');
        imp(chk,'flex','0 0 30px');}
      var page=document.querySelector('.player-page');
      if(!page)return;
      var tools=page.querySelector('.q-tools.tools-open');
      if(tools){
        imp(tools,'display','grid');
        imp(tools,'grid-template-columns','1fr 1fr');
        imp(tools,'height','auto');
        imp(tools,'max-height','calc(100dvh - 196px)');
        imp(tools,'overflow-y','auto');
        imp(tools,'gap','8px');
        imp(tools,'position','fixed');
        imp(tools,'top','118px');imp(tools,'left','8px');
        imp(tools,'right','8px');imp(tools,'z-index','9999');
        tools.querySelectorAll('button').forEach(function(btn){
          imp(btn,'min-height','52px');
          imp(btn,'height','auto');
          imp(btn,'width','100%');
          imp(btn,'font-size','14px');
          imp(btn,'white-space','normal');
          imp(btn,'grid-column','auto');
        });
      }
      var stem=page.querySelector('.er-stem');
      var q=page.querySelector('.q-text');
      if(q){imp(q,'mask-image','none');imp(q,'-webkit-mask-image','none');}
      if(stem&&q){
        if(stem.scrollHeight>stem.clientHeight+8){
          imp(q,'font-size','15px');imp(q,'line-height','1.34');
          imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
          if(stem.scrollHeight>stem.clientHeight+8){
            imp(q,'font-size','14.5px');imp(q,'line-height','1.3');
            imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
          }
          page.classList.add('er-qfit2');
        }
        if(stem.scrollHeight<=stem.clientHeight+8){
          imp(stem,'margin-bottom','0');
          var chip=page.querySelector('.er-stem-more');
          if(chip)imp(chip,'display','none');
        }
      }
      var ans=page.querySelector('.sol-ans');
      if(ans&&stem&&q){
        imp(stem,'height','auto');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-e0415*/ /*er-ac1900*/;
        imp(stem,'margin-bottom','0');
        imp(q,'font-size','15px');imp(q,'line-height','1.34');
      }
      page.classList.toggle('er-answered',!!ans);
      if(ans){
        page.querySelectorAll('.opt-row').forEach(function(o){
          imp(o,'min-height','46px');
        });
        if(ans!==lastAns){
          lastAns=ans;
          setTimeout(function(){
            try{ans.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}
          },400);
        }
      }else lastAns=null;
    }catch(e){}
  }
  var queued=false;
  function queue(){
    if(queued)return; queued=true;
    requestAnimationFrame(function(){queued=false;fit();});
  }
  try{
    new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
  }catch(e){}
  0/*er-old18 interval band*/;
  queue();
})();

/* er-m0935: Solutions ek-screen (sawal-hissa santulit unchai,
   vikalp saghan, hal turant neeche dikhe); Result aur
   Instructions mein neeche ki patti ke liye jagah. */
(function(){
  if(window.__erM0935)return; window.__erM0935=1;
  function imp(el,prop,val){try{
    if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
      el.style.setProperty(prop,val,'important');}catch(e){}}
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var page=document.querySelector('.player-page');
      if(page&&page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        var q=page.querySelector('.q-text');
        if(stem){imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-ac1900*/;imp(stem,'height','auto');
          imp(stem,'overflow-y','auto');imp(stem,'margin-bottom','0');}
        if(q){imp(q,'font-size','15px');imp(q,'line-height','1.36');
          imp(q,'max-height','124px');imp(q,'overflow-y','auto');}
        page.querySelectorAll('.opt-row').forEach(function(o){
          imp(o,'min-height','44px');imp(o,'padding-top','5px');
          imp(o,'padding-bottom','5px');imp(o,'font-size','15px');});
        var rows=page.querySelector('.opt-rows');
        if(rows){imp(rows,'gap','5px');imp(rows,'margin-top','4px');}
        var lang=page.querySelector('#player-lang');
        if(lang){imp(lang,'width','88px');imp(lang,'min-width','88px');
          imp(lang,'flex','0 0 88px');imp(lang,'height','42px');
          imp(lang,'min-height','42px');}
        page.querySelectorAll('.er-sol-toolsrow button').forEach(function(b){
          imp(b,'min-height','42px');imp(b,'height','42px');});
        var sol=page.querySelector('.sol-body');
        if(sol)imp(sol,'margin-top','6px');
      }
      if(document.querySelector('.er-result-bar')){
        var m=document.querySelector('main')||document.getElementById('app');
        if(m)imp(m,'padding-bottom','104px');
      }
      var instr=document.querySelector('.instr-page');
      if(instr)imp(instr,'padding-bottom','118px');
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m0950: Vocabulary chip/button bade aur wrap, PYQ khoj
   poori chaudai, test gap kam. */
(function(){
  if(window.__erM0950)return; window.__erM0950=1;
  function imp(el,prop,val){try{
    if(el.style.getPropertyValue(prop)!==val||el.style.getPropertyPriority(prop)!=='important')
      el.style.setProperty(prop,val,'important');}catch(e){}}
  function fit(){
    if(window.innerWidth>640)return;
    try{
      var grid=document.querySelector('.er-vocab-grid');
      if(grid){
        imp(grid,'grid-template-columns','1fr');imp(grid,'gap','12px');
        grid.querySelectorAll('button').forEach(function(b){
          imp(b,'min-height','48px');imp(b,'white-space','nowrap');});
        var wrap=grid.parentElement;
        if(wrap)wrap.querySelectorAll('button').forEach(function(b){
          if(grid.contains(b))return;
          imp(b,'min-height','46px');
          if(b.parentElement){imp(b.parentElement,'flex-wrap','wrap');
            imp(b.parentElement,'overflow-x','visible');}});
      }
      document.querySelectorAll('.er-pyq-page input.instr-lang-select').forEach(function(i){
        imp(i,'width','100%');imp(i,'max-width','100%');
        imp(i,'display','block');imp(i,'min-height','52px');});
      var page=document.querySelector('.player-page');
      if(page&&!page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        if(stem)imp(stem,'margin-bottom','0');
        var rows=page.querySelector('.opt-rows');
        if(rows)imp(rows,'margin-top','2px');
      }
      document.querySelectorAll('.lang-wrap button').forEach(function(b){
        imp(b,'min-width','54px');imp(b,'min-height','44px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1010 fixer: inline fixer se ladkar palette/tools/legend bade saaf */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.pal-tile').forEach(function(t){
        imp(t,'height','46px');imp(t,'min-height','46px');imp(t,'font-size','15.5px');});
      document.querySelectorAll('.legend-grid,.pal-legend-rows').forEach(function(g){
        imp(g,'display','grid');imp(g,'grid-template-columns','1.12fr 1fr');imp(g,'gap','6px 10px');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(r){
        imp(r,'white-space','nowrap');imp(r,'font-size','12.5px');imp(r,'min-height','26px');
        if(/Marked and/.test(r.textContent))imp(r,'grid-column','1 / -1');});
      document.querySelectorAll('.q-tools:not(.tools-open)').forEach(function(t){
        imp(t,'height','auto');imp(t,'max-height','none');});
      document.querySelectorAll('.q-tools:not(.tools-open) .tool-btn').forEach(function(b){
        imp(b,'height','44px');imp(b,'min-height','44px');});
      var page=document.querySelector('.player-page');
      if(page&&!page.querySelector('.sol-body')){
        var stem=page.querySelector('.er-stem');
        if(stem)imp(stem,'margin-bottom','0');
        var rows=page.querySelector('.opt-rows');
        if(rows)imp(rows,'margin-top','2px');
      }
      document.querySelectorAll('.declare-box input[type=checkbox]').forEach(function(c){
        imp(c,'width','32px');imp(c,'height','32px');imp(c,'min-width','32px');
        imp(c,'max-width','32px');imp(c,'min-height','32px');imp(c,'max-height','32px');
        imp(c,'flex','0 0 32px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1030 fixer: purane inline fixer ki barabar-unchai wali bandish
   hatakar vikalp card ko path jitna badhne do, path kata na rahe */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.player-page:not(:has(.sol-body)) .opt-rows').forEach(function(r){imp(r,'height','auto');imp(r,'max-height','calc(100dvh - 468px)');imp(r,'overflow-y','auto');imp(r,'flex','0 1 auto') /*er-e0415*/;});
      document.querySelectorAll('.player-page .opt-wrap').forEach(function(w){
        imp(w,'flex','0 0 auto');imp(w,'height','auto');imp(w,'min-height','52px');});
      document.querySelectorAll('.player-page .opt-row').forEach(function(r){
        imp(r,'flex','0 0 auto');imp(r,'height','auto');imp(r,'min-height','52px');
        imp(r,'overflow','visible');imp(r,'align-items','center');imp(r,'padding','7px 12px');});
      document.querySelectorAll('.player-page .opt-text').forEach(function(t){
        imp(t,'height','auto');imp(t,'max-height','none');imp(t,'overflow','visible');
        imp(t,'line-height','1.32');imp(t,'font-size','15.5px');imp(t,'white-space','normal');});
      document.querySelectorAll('.er-ui-lang button').forEach(function(b){
        imp(b,'min-height','44px');imp(b,'padding','0 7px');});
      document.querySelectorAll('.brand-text').forEach(function(t){
        imp(t,'font-size','14px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.player-page .er-stem').forEach(function(t){
        imp(t,'max-height','clamp(102px,calc(100dvh - 596px),156px)') /*er-ac1900*/;imp(t,'overflow-y','auto');});
      document.querySelectorAll('.declare-box label').forEach(function(l){
        imp(l,'min-height','52px');imp(l,'display','flex');
        imp(l,'align-items','center');imp(l,'gap','10px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1045 fixer: purane inline fixer ke upar hal/sawal/header naap rakho */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.topbar-brand,.topbar-brand span,.topbar-brand em').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'letter-spacing','-.2px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.topbar-brand img').forEach(function(t){
        imp(t,'width','22px');imp(t,'height','22px');});
      document.querySelectorAll('.er-ui-lang button').forEach(function(b){
        imp(b,'min-width','40px');imp(b,'min-height','42px');imp(b,'padding','0 6px');imp(b,'font-size','12.5px');});
      document.querySelectorAll('.player-page .q-text').forEach(function(t){
        imp(t,'-webkit-mask-image','none');imp(t,'mask-image','none');});
      document.querySelectorAll('.player-page:not(.er-sol-page) .er-stem').forEach(function(t){
        /* er-m1825: chhoti unchai par sawal-hissa sikude, vikalp footer ke upar rahen */
        if(window.innerHeight<=760){imp(t,'height','auto');imp(t,'flex','0 1 auto');imp(t,'max-height',window.innerHeight<700?'140px':'none');imp(t,'min-height','0');imp(t,'overflow-y','auto');}
        else{imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','38vh');imp(t,'overflow-y','auto');}});
      document.querySelectorAll('.er-sol-page .q-text').forEach(function(t){
        imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');
        imp(t,'font-size','14.5px');imp(t,'line-height','1.4');});
      document.querySelectorAll('.er-sol-page .er-stem').forEach(function(t){
        imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');});
      document.querySelectorAll('.er-sol-page .opt-row').forEach(function(r){
        imp(r,'height','auto');imp(r,'flex','0 0 auto');imp(r,'min-height','46px');imp(r,'padding','5px 10px');});
      document.querySelectorAll('.er-sol-page .opt-text').forEach(function(t){
        imp(t,'font-size','14.5px');imp(t,'line-height','1.28');});
      document.querySelectorAll('.mode-card').forEach(function(c){
        imp(c,'min-height','0');imp(c,'padding','10px 12px');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1105 fixer: hal/result-patti/palette naap purane inline fixer ke upar rakho */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      var sol=document.querySelector('.sol-body');
      if(sol){
        var page=sol.closest('.player-page')||document;
        page.querySelectorAll('.q-text').forEach(function(t){
          imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','clamp(102px,calc(100dvh - 596px),156px)');
          imp(t,'overflow-y','auto');imp(t,'font-size','14.5px');imp(t,'line-height','1.38');});
        page.querySelectorAll('.er-stem').forEach(function(t){
          imp(t,'height','auto');imp(t,'flex','0 0 auto');imp(t,'max-height','105px') /*er-ac1900*/;imp(t,'overflow-y','auto');});
        page.querySelectorAll('.opt-row').forEach(function(r){
          imp(r,'height','auto');imp(r,'flex','0 0 auto');imp(r,'min-height','44px');imp(r,'padding','4px 10px');});
        page.querySelectorAll('.opt-text').forEach(function(t){
          imp(t,'font-size','14.5px');imp(t,'line-height','1.25');});
        page.querySelectorAll('.opt-rows').forEach(function(t){
          imp(t,'gap','6px');imp(t,'margin-top','6px');});
        page.querySelectorAll('.view-select').forEach(function(t){
          imp(t,'min-height','40px');imp(t,'height','40px');});
      } else {
        document.querySelectorAll('.player-page .er-stem').forEach(function(t){
          imp(t,'scrollbar-width','thin');});
      }
      document.querySelectorAll('.er-result-bar').forEach(function(bar){
        imp(bar,'padding','8px 10px');imp(bar,'gap','8px');imp(bar,'min-height','0');imp(bar,'height','auto');
        bar.querySelectorAll('button').forEach(function(b){
          imp(b,'min-height','48px');imp(b,'height','48px');imp(b,'padding','6px 10px');imp(b,'font-size','14px');});});
      document.querySelectorAll('.sec-prog-row').forEach(function(r){
        imp(r,'padding','6px 8px');imp(r,'min-height','0');imp(r,'height','auto');});
      document.querySelectorAll('.sec-prog-name').forEach(function(t){imp(t,'font-size','13px');imp(t,'line-height','1.2');});
      document.querySelectorAll('.sec-prog-meta').forEach(function(t){imp(t,'font-size','11.5px');imp(t,'line-height','1.25');imp(t,'white-space','nowrap');imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'padding','2px 0');imp(t,'min-height','0');});
      document.querySelectorAll('.er-dots-btn').forEach(function(b){
        imp(b,'min-width','40px');imp(b,'width','40px');imp(b,'height','42px');
        imp(b,'min-height','42px');imp(b,'font-size','20px');imp(b,'font-weight','800');});
    }catch(e){}
  }
  var queued=false;
  function queue(){if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;fit();});}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; queue();
})();

/* er-m1120 fixer: palette saare number ek screen, instructions chhota, tools/lang/result tap */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640)return;
      document.querySelectorAll('.pal-tile').forEach(function(t){
        imp(t,'height','44px');imp(t,'min-height','44px');imp(t,'font-size','15px');imp(t,'padding','0');});
      document.querySelectorAll('.sec-prog-row').forEach(function(r){
        imp(r,'padding','6px 8px');imp(r,'min-height','0');imp(r,'height','auto');});
      document.querySelectorAll('.sec-prog-name').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'line-height','1.2');imp(t,'white-space','nowrap');
        imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');imp(t,'display','block');});
      document.querySelectorAll('.sec-prog-meta').forEach(function(t){
        imp(t,'font-size','11px');imp(t,'line-height','1.25');imp(t,'white-space','nowrap');
        imp(t,'overflow','hidden');imp(t,'text-overflow','ellipsis');imp(t,'display','block');imp(t,'margin-top','2px');});
      document.querySelectorAll('.legend-grid,.pal-legend-rows').forEach(function(g){
        imp(g,'gap','2px 8px');imp(g,'margin','0 0 4px');imp(g,'padding','0');});
      document.querySelectorAll('.legend-item,.pal-legend-row').forEach(function(t){
        imp(t,'font-size','12.5px');imp(t,'line-height','1.3');imp(t,'padding','1px 0');imp(t,'min-height','0');});
      document.querySelectorAll('.palette-head').forEach(function(t){imp(t,'padding','7px 12px');imp(t,'min-height','0');});
      document.querySelectorAll('.mode-card').forEach(function(t){
        imp(t,'padding','9px 11px');imp(t,'min-height','0');imp(t,'height','auto');});
      document.querySelectorAll('.declare-box input,#declare-check').forEach(function(t){
        imp(t,'width','24px');imp(t,'height','24px');imp(t,'flex','0 0 24px');});
      document.querySelectorAll('.declare-box').forEach(function(t){imp(t,'min-height','48px');});
      document.querySelectorAll('.instr-page').forEach(function(t){imp(t,'padding-bottom','132px');});
      document.querySelectorAll('.q-tools button').forEach(function(t){imp(t,'height','44px');imp(t,'min-height','44px');});
      document.querySelectorAll('.er-ui-lang button,.ui-lang button').forEach(function(t){
        imp(t,'min-width','46px');imp(t,'padding','0 10px');imp(t,'white-space','nowrap');imp(t,'flex','0 0 auto');});
      document.querySelectorAll('.er-result-bar>button').forEach(function(t){
        imp(t,'font-size','13px');imp(t,'padding','6px 4px');imp(t,'white-space','nowrap');});
      document.querySelectorAll('.er-sol-toolsrow button').forEach(function(t){
        imp(t,'height','44px');imp(t,'min-height','44px');imp(t,'padding','4px 10px');});
    }catch(e){}
  }
  try{new MutationObserver(function(){fit()}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
  0/*er-old18 interval band*/; fit();
})();

/* er-m1145: page badalte hi turant halka dhacha (skeleton) —
   exam/test card dabate hi safed/khali screen ki jagah dhacha
   dikhe, asal page aate hi apne aap hate. Home ka dhacha bhi
   card aate hi saaf. */
(function(){
  if(window.__erM1145)return; window.__erM1145=1;
  function skelHTML(){
    var h='<div class="sk-bar sk-shim"></div><div class="sk-hero sk-shim"></div>';
    for(var i=0;i<4;i++)h+='<div class="sk-card sk-shim"></div>';
    return h;
  }
  function showNav(){
    if(document.getElementById("er-nav-skel"))return;
    var d=document.createElement("div");
    d.id="er-nav-skel"; d.className="er-skel"; d.setAttribute("role","status");
    d.setAttribute("aria-label","लोड हो रहा है");
    d.innerHTML=skelHTML();
    document.body.appendChild(d);
    var t0=Date.now(), startTxt=document.body.innerText.length;
    var iv=setInterval(function(){
      if(Date.now()-t0>9000){clearInterval(iv);d.remove();return;}
      if(Date.now()-t0>700 && document.querySelector(".instr-page,.opt-row,.series-card,.start-now,.er-exam-page,.test-list")){
        clearInterval(iv); d.remove();
      }
    },180);
  }
  document.addEventListener("pointerdown",function(e){
    if(window.innerWidth>900)return;
    var t=e.target;
    if(t.closest&&t.closest(".er-cat-card,.series-card")) showNav();
  },true);
  var homeIv=setInterval(function(){
    var sk=document.getElementById("er-home-skel");
    if(!sk){clearInterval(homeIv);return;}
    if(document.querySelector(".er-cat-card")){sk.remove();clearInterval(homeIv);}
  },200);
  setTimeout(function(){var sk=document.getElementById("er-home-skel");if(sk)sk.remove();},15000);
})();
/* er-m1225: halki CSS ke saath wahi vyavhaar. */
/* er-m1255 */
/* er-m1305 */
/* er-m1410 antim fixer: search saaf-karo 44px, test Tools button 44px,
   sawal-vikalp gap kam — sabse aakhir mein taaki yahi naap rahe */
(function(){function f(){try{if(window.innerWidth>640)return;
 document.querySelectorAll(".search-clear").forEach(function(e){
  e.style.setProperty("min-height","44px","important");
  e.style.setProperty("min-width","44px","important");});
 document.querySelectorAll(".player-page .q-tools button").forEach(function(e){
  e.style.setProperty("height","44px","important");
  e.style.setProperty("min-height","44px","important");});
 document.querySelectorAll(".player-page .opt-rows").forEach(function(e){
  e.style.setProperty("margin-top","6px","important");});
 }catch(e){}}
 f();0/*er-old18 interval band*/;})();

/* er-m1825 fixer: chhoti unchai wale phone par poora test ek screen (dono file mein ek jaisa, aakhir mein) */
(function(){
  function imp(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}}
  function fit(){
    try{
      if(window.innerWidth>640||window.innerHeight>760)return;
      document.querySelectorAll('.player-page:not(.er-sol-page) .er-stem').forEach(function(t){
        imp(t,'flex','0 1 auto');imp(t,'max-height','none');imp(t,'min-height','0');imp(t,'overflow-y','auto');});
      document.querySelectorAll('.player-page:not(.er-sol-page) .opt-img').forEach(function(t){
        imp(t,'max-height','42px');imp(t,'width','auto');});
    }catch(e){}
  }
  try{new MutationObserver(function(){fit()}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
  0/*er-old18 interval band*/; fit();
})();
/* er-m1855 stabilizer: ek hi sthir test-screen layout — purane fixers ki ladai se vikalp uchaalna band.
   Test screen ke tay aakaar koi fixer badal hi nahi sakta; baaki sab pehle jaisa. */
(function(){if(window.__erStable1855)return;window.__erStable1855=1;
var canonFigV=false,canonFigT=0;
function canonFig(){var n=Date.now();if(n-canonFigT>250){canonFigT=n;try{canonFigV=!!document.querySelector('.player-page.er-figmode');}catch(e){}}return canonFigV;}
var canonCache=new WeakMap();
function canon(el){
 if(!el||!el.classList||!document.body.classList.contains('player'))return null;
 var small=window.innerHeight<700,fig=canonFig();
 var cn=(typeof el.className==='string')?el.className:'';
 var key=cn+'|'+(small?1:0)+(fig?1:0)+(document.querySelector('.sol-body')?'S':'T'); /*er-ac1935*/
 var hit=canonCache.get(el);if(hit&&hit.k===key)return hit.m;
 var m=canonMap(el,el.classList,small,fig);canonCache.set(el,{k:key,m:m});return m;
} /* er-ac0915: har tatva ka tay aakaar yaad, wahi hisaab hazaaron baar nahi */
function canonMap(el,c,small,fig){
 if(c.contains('q-text'))return document.querySelector('.sol-body')?{'font-size':'16px','line-height':'1.5','margin':'0px','padding-bottom':'0px','height':'144px','max-height':'144px' /*er-c0300*/,'overflow-y':'auto','mask-image':'none'} /*er-ac1935*/:{'font-size':'17px','line-height':'1.5','margin':'0px','padding-bottom':'0px','height':'153px','max-height':'153px' /*er-c0300*/,'overflow-y':'auto','mask-image':'none'}; /*er-ac1900*/
 if(c.contains('er-stem'))return{'flex':'0 0 auto' /*er-c0300*/ /*er-ac1900*/,'transition':'none','min-height':'0px','height':'auto','max-height':'clamp(102px,calc(100dvh - 596px),156px)' /*er-ac1900*/ /* er-ac1005: andar ki pankti 23.1px, theek 6 poori pankti, 7vi ki aadhi jhalak band */ /* er-ac0940: theek 6 poori pankti, agli pankti ki aadhi jhalak band */,'overflow-y':'auto','margin':'0px','padding':'2px 4px 2px 0px','padding-bottom':'2px' /*er-c0300*/ /* er-ac0940: neeche khaali jagah se agli pankti na jhalke */ /* er-y0450 */,'scrollbar-width':'none','position':'relative'};
 if(c.contains('opt-rows'))return{'gap':'6px','flex':'0 0 auto' /*er-ac1900*/,'margin':'0px','display':'flex','flex-direction':'column'}; /* er-instr2150 */
 if(c.contains('opt-wrap'))return{'flex':'1 1 auto','display':'flex','min-height':small?'48px':'52px','height':'auto'}; /* er-instr2150 */
 if(c.contains('opt-row'))return{'min-height':document.querySelector('.sol-body')?'54px':'64px' /*er-ac1935*/,'height':'auto','padding':document.querySelector('.sol-body')?'4px 38px 4px 10px':'8px 38px 8px 10px' /*er-ac1935*/ /* er-ac1830 */ /* er-ac0940: X button ki apni jagah, vikalp path uske neeche nahi */,'transition':'none','font-size':'15.5px','line-height':'1.3','flex':'0 0 auto' /*er-ac1935*/,'align-items':'center','margin-top':'0px','margin-bottom':'0px','box-sizing':'border-box','overflow':'visible'}; /* er-instr2150 */
 if(c.contains('opt-text'))return{'font-size':'15.5px','line-height':'1.3'};
 if(c.contains('q-area'))return{'display':'flex','flex-direction':'column','height':'100%','min-height':'0px','justify-content':'flex-start','gap':'0px','padding-top':'0px','padding-bottom':'0px'};
 if(c.contains('player-main'))return{'flex':'1 1 auto','min-height':'0px'};
 if(c.contains('player-footer'))return{'height':small?'60px':'64px','flex':'0 0 auto','box-sizing':'border-box'};
 if(c.contains('foot-btn'))return{'height':small?'46px':'48px','min-height':small?'46px':'48px'};
 if(c.contains('tb-topbar'))return{'height':'auto','min-height':'44px','flex':'0 0 auto','padding-top':'0px','padding-bottom':'0px'}; /* er-instr2150 */
 if(c.contains('tb-sections'))return document.querySelector('.sol-body')?{'height':'auto','min-height':'0','max-height':'none','flex':'0 0 auto','overflow-x':'visible','overflow-y':'visible','display':'flex','flex-wrap':'wrap','align-items':'center'} /*er-ac1935*/:{'height':'44px','min-height':'44px','flex':'0 0 auto','overflow-x':'auto','overflow-y':'hidden','display':'flex','align-items':'center'}; /* er-instr2150 */
 if(c.contains('section-pill'))return{'height':'44px','min-height':'44px','flex':'1 1 0','min-width':'44px','white-space':'nowrap','overflow':'visible','text-overflow':'clip','font-size':'13.5px','line-height':'38px','text-align':'center','padding':'0px 14px'}; /* er-instr2150 */
 if(c.contains('q-prog'))return{'height':'3px','flex':'0 0 auto'};
 if(c.contains('q-head-row'))return document.querySelector('.sol-body')?{'flex':'0 0 auto','margin':'0px','padding':'5px 6px','gap':'4px','height':'46px','min-height':'46px','max-height':'46px','display':'flex','flex-wrap':'nowrap','align-items':'center','overflow':'hidden'} /*er-ac1950*/:{'flex':'0 0 auto','margin':'0px','padding':'2px 6px 0px','gap':'2px 6px','height':'auto','min-height':'0px','display':'flex','flex-wrap':'wrap','align-items':'center'}; /* er-m2005 */
 if(c.contains('q-tools'))return c.contains('tools-open')?{'height':'auto','max-height':'60dvh','flex':'1 1 100%','display':'grid','grid-template-columns':'repeat(3,1fr)','gap':'8px','width':'100%','overflow-y':'auto'}:{'height':small?'40px':'44px','flex':'1 1 100%','display':'flex','gap':'6px','width':'100%','min-width':'0px','max-width':'100%','overflow-x':'auto','flex-wrap':'nowrap'}; /* er-m2005 */
 if(c.contains('tb-sections-right'))return{'height':'34px','min-height':'34px','margin-left':'auto','display':'flex','gap':'4px','flex':'0 0 auto'}; /* er-m2005 */
 if(el.tagName==='BUTTON'&&el.closest&&el.closest('.q-tools'))return{'height':'44px','min-height':'44px','flex':'1 1 0px','min-width':'0px','white-space':'nowrap'}; /* er-m2005 */
 if((el.tagName==='SELECT'||el.tagName==='BUTTON')&&el.closest&&el.closest('.tb-sections-right'))return{'height':'42px','min-height':'42px','width':document.querySelector('.sol-body')?'calc(50% - 3px)':'84px','max-width':document.querySelector('.sol-body')?'calc(50% - 3px)':'84px','padding':'0px 18px 0px 8px','font-size':'13px'} /*er-ac2020*/; /* er-m2005 */
 if(el.tagName==='IMG'&&el.closest&&el.closest('.opt-row'))return{'height':fig?'42px':(small?'44px':'52px'),'max-height':fig?'42px':(small?'44px':'52px'),'width':'auto','max-width':'100%','object-fit':'contain','flex':'0 0 auto'};
 if(c.contains('q-fig'))return{'height':fig?'112px':(small?'116px':'148px'),'min-height':fig?'112px':(small?'116px':'148px'),'max-height':fig?'112px':(small?'116px':'148px'),'margin':'2px 0px','display':'flex','align-items':'center','justify-content':'center','overflow':'hidden','flex':'0 0 auto','box-sizing':'border-box'}; /* er-m1955 */
 if(c.contains('q-no'))return{'height':'21px','line-height':'21px'};
 if(c.contains('q-head-meta'))return{'height':'21px','line-height':'21px'};
 if(el.tagName==='IMG'&&el.closest&&el.closest('.q-fig'))return{'height':'auto','max-height':'100%','min-height':'0px','width':'auto','max-width':'100%','object-fit':'contain','display':'block'};
 return null;
}
var owner=new WeakMap();
try{
 var desc=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'style');
 if(desc&&desc.get&&desc.configurable){
  Object.defineProperty(HTMLElement.prototype,'style',{configurable:true,enumerable:desc.enumerable,get:function(){var s=desc.get.call(this);try{owner.set(s,this);}catch(e){}return s;}});
 }
 var origSet=CSSStyleDeclaration.prototype.setProperty;
 CSSStyleDeclaration.prototype.setProperty=function(prop,val,prio){
  try{var el=owner.get(this),map=el&&canon(el);
   if(map&&Object.prototype.hasOwnProperty.call(map,prop)){val=map[prop];prio='important';}
   /* er-ac0915: wahi maan phir likhne par kuch mat karo - likhawat se saare fixer phir chalte the, yahi chakr test screen ko hilata aur phone ko garam karta tha */
   if(prio==='important'&&this.getPropertyPriority(prop)==='important'&&String(this.getPropertyValue(prop)).replace(/\s+/g,'')===String(val).replace(/\s+/g,''))return;
  }catch(e){}
  return origSet.call(this,prop,val,prio);
 };
 var origRemove=CSSStyleDeclaration.prototype.removeProperty;
 CSSStyleDeclaration.prototype.removeProperty=function(prop){
  try{var el=owner.get(this),map=el&&canon(el);
   if(map&&Object.prototype.hasOwnProperty.call(map,prop))return origSet.call(this,prop,map[prop],'important'),map[prop];
  }catch(e){}
  return origRemove.call(this,prop);
 };
}catch(e){}
function set(el,prop,val){if(el&&el.style.getPropertyValue(prop)!==val)el.style.setProperty(prop,val,'important');}
function fix(){
 var pg=document.querySelector('.player-page');if(!pg)return;
 /* er-m2005: pehli paint se hi settled layout — bhasha/filter aur timer apni jagah par, section kata nahi */
 try{var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right'),tl=pg.querySelector('.q-tools');if(hd&&sr&&sr.parentElement!==hd&&!pg.querySelector('.sol-body'))hd.insertBefore(sr,tl||null);var tm=pg.querySelector('.q-timer'),tr=pg.querySelector('.tb-top-right');if(tm&&tr&&tm.parentElement!==tr)tr.insertBefore(tm,tr.firstChild);pg.querySelectorAll('.q-head-meta > *').forEach(function(ch){if(/^Marks /.test(ch.textContent))ch.textContent=ch.textContent.replace(/^Marks /,'');}); /* er-m2005b */var st=pg.querySelector('.er-stem');if(st){var more=st.scrollHeight>st.clientHeight+6&&st.scrollTop+st.clientHeight<st.scrollHeight-6;var mk=more?'none':'none';if(st.style.webkitMaskImage!==mk){st.style.webkitMaskImage=mk;st.style.maskImage=mk;}}}catch(e){}
 pg.classList.toggle('er-figmode',!!pg.querySelector('.q-fig')); pg.querySelectorAll('.q-fig img,.opt-row img').forEach(function(im){try{if(im.loading!=='eager')im.loading='eager';im.decoding='async';if(im.closest('.q-fig'))im.fetchPriority='high';}catch(e){}}); /* er-m1955 */
 for(var i=1;i<=6;i++)if(pg.classList.contains('er-fit-'+i))pg.classList.remove('er-fit-'+i);
 pg.querySelectorAll('.q-text,.er-stem,.opt-rows,.opt-wrap,.opt-row,.opt-text,.q-area,.player-main,.player-footer,.foot-btn,.tb-topbar,.tb-sections,.section-pill,.q-prog,.q-head-row,.q-tools,.tb-sections-right,.q-tools button,.tb-sections-right select,.tb-sections-right button,.opt-row img,.q-fig,.q-fig img,.q-no,.q-head-meta').forEach(function(el){
  var map=canon(el);if(!map)return;
  for(var prop in map)set(el,prop,map[prop]);
 });
}
var fixing=false,pending=false,mo=null;
function runFix(){pending=false;if(fixing||!document.body.classList.contains('player'))return;fixing=true;try{if(mo)mo.disconnect();canonFigT=0;fix();}catch(e){}finally{fixing=false;try{if(mo)mo.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true});}catch(e){}}}
function schedule(){if(pending||fixing)return;pending=true;setTimeout(runFix,160);}
fix();
try{mo=new MutationObserver(schedule);mo.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true});}catch(e){} /* er-ac0915: apne badlaav par khud phir chalna band, ek saath jama karke 160ms par ek baar */
window.addEventListener('resize',schedule);
document.addEventListener('click',function(){schedule();setTimeout(fix,60);setTimeout(fix,320);},true);
0/*er-old18 interval band*/;
})();

/* er-m2030: phone par kata/glitch khatm — header three-dot screen ke andar,
   Solutions ki neeche wali patti mein label takraav band, palette ki
   section panktI ek saaf line, page khulte hi dhundhla fade band,
   Instructions checkbox ka tap bada. Content/sawal nahi chhua. */
(function(){try{
if(window.__erM2030)return;window.__erM2030=1;
var css="@media(max-width:560px){"
+".topbar-in{padding-left:4px!important;padding-right:4px!important;gap:4px!important;max-width:100vw!important;box-sizing:border-box!important}"
+".er-dots-wrap{flex:0 0 36px!important;width:36px!important;max-width:36px!important}"
+".er-dots-btn{width:36px!important;min-width:36px!important;max-width:36px!important;padding:0!important;margin:0!important}"
+".er-login-btn{flex:0 0 36px!important;width:36px!important;min-width:36px!important;padding:0!important}"
+".er-ui-lang{flex:0 1 auto!important;min-width:0!important}"
+".er-ui-lang button{padding-left:9px!important;padding-right:9px!important}"
+".topbar-brand{flex:0 1 auto!important;min-width:0!important;overflow:hidden!important}"
+".view-in{animation:none!important;opacity:1!important;transform:none!important}"
+".er-sol-page .player-footer{display:flex!important;gap:5px!important;padding:6px!important;box-sizing:border-box!important}"
+".er-sol-page .player-footer .foot-btn{flex:1 1 0!important;min-width:0!important;font-size:12.5px!important;font-weight:700!important;padding:4px 1px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;height:50px!important;min-height:50px!important}"
+".er-sol-page .player-footer .foot-btn:disabled{opacity:.55!important}"
+".sec-prog-meta{font-size:12px!important;line-height:1.35!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}"
+".sec-prog-name{font-size:14.5px!important;line-height:1.25!important}"
+".pal-legend-rows{font-size:13px!important}"
+"#declare-check{width:26px!important;height:26px!important;flex:0 0 auto!important}"
+"label:has(#declare-check){min-height:52px!important;display:flex!important;align-items:center!important;gap:8px!important;padding:6px 10px!important;box-sizing:border-box!important}"
+"}";
var st=document.createElement('style');st.id='er-m2030';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 document.querySelectorAll('.er-dots-btn').forEach(function(e){imp(e,'width','36px');imp(e,'min-width','36px');imp(e,'max-width','36px');});
 document.querySelectorAll('.er-dots-wrap').forEach(function(e){imp(e,'flex','0 0 36px');imp(e,'width','36px');imp(e,'max-width','36px');});
 document.querySelectorAll('.er-sol-page .player-footer .foot-btn').forEach(function(e){
  imp(e,'flex','1 1 0px');imp(e,'min-width','0px');imp(e,'font-size',window.innerWidth<=380?'11.5px':'12.5px');
  imp(e,'padding','4px 1px');imp(e,'white-space','nowrap');imp(e,'overflow','hidden');
  imp(e,'text-overflow','ellipsis');imp(e,'height','50px');imp(e,'min-height','50px');});
 document.querySelectorAll('.sec-prog-meta').forEach(function(e){
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');imp(e,'font-size','11.5px');
  var t=e.textContent;
  if(/Not visited/.test(t))e.textContent=t.replace('Not visited','Left');
 });
 document.querySelectorAll('.pal-legend-row,.legend-item').forEach(function(e){
  e.childNodes.forEach(function(n){if(n.nodeType===3&&/Marked and answered/.test(n.textContent))n.textContent=n.textContent.replace('Marked and answered','Marked + done');});
 });
 document.querySelectorAll('.er-sol-pal-btn').forEach(function(e){
  e.childNodes.forEach(function(n){if(n.nodeType===3&&/Questions/.test(n.textContent))n.textContent=n.textContent.replace(/[^A-Za-z]*Questions/,'Questions');});
 });
 var dc=document.querySelector('#declare-check');
 if(dc){imp(dc,'width','30px');imp(dc,'height','30px');imp(dc,'flex','0 0 30px');}
 document.querySelectorAll('.declare-box').forEach(function(e){imp(e,'min-height','56px');});
}
tidy();
0/*er-old18 interval band*/;
try{new MutationObserver(function(){tidy();}).observe(document.documentElement,{subtree:true,childList:true});}catch(x){}
document.addEventListener('click',function(){setTimeout(tidy,120);setTimeout(tidy,500);setTimeout(tidy,1000);setTimeout(tidy,1400);},true);
}catch(e){}})();

/* er-m2055: test-flow ek-screen pack — palette ke section card ki tooti
   meta panktI ek chhoti line, legend/number ghane par bade tap, Submit
   patti neeche chipki; Solutions mein hal/Save/Report panktI kati nahi;
   Instructions mein Mode card chhote aur declare+begin patti neeche
   chipki taaki Start hamesha dikhe; vikalp mein kata-nishan patla,
   text ko zyada jagah. Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2055)return;window.__erM2055=1;
var css="@media(max-width:560px){"
/* palette ek screen */
+".pal-legend-rows{display:grid!important;grid-template-columns:1fr 1fr!important;gap:2px 10px!important;padding:6px 12px!important}"
+".pal-legend-row{min-height:24px!important;font-size:12.5px!important;display:flex!important;align-items:center!important;gap:6px!important}"
+".sec-prog{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;padding:4px 10px!important}"
+".sec-prog-row{padding:8px 10px!important;min-height:0!important;border-radius:12px!important;text-align:left!important;width:auto!important}"
+".sec-prog-row span:first-child{display:block!important;font-size:14px!important;line-height:1.2!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}"
+".sec-prog-row span:last-child{display:block!important;font-size:11.5px!important;line-height:1.3!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin-top:2px!important}"
+".view-select{min-width:88px!important;width:88px!important;flex:0 0 88px!important}" /* er-ac1850 */
+".pal-grid{gap:6px!important;padding:8px 10px!important}"
+".pal-tile,.pal-btn{min-height:44px!important;height:44px!important;font-size:15px!important;border-radius:10px!important}"
+".pal-actions{position:sticky!important;bottom:0!important;background:#fff!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;gap:8px!important;z-index:5!important}"
+".pal-actions button{min-height:48px!important;font-size:15px!important}"
/* solutions: hal panktI kati nahi */
+".er-sol-page .sol-body{padding-bottom:84px!important}"
+".er-sol-toolsrow{display:flex!important;align-items:center!important;gap:8px!important;min-height:48px!important;padding:6px 2px!important;box-sizing:border-box!important}"
+".er-sol-toolsrow button{min-height:44px!important;flex:1 1 0!important;font-size:14px!important}"
+".er-sol-head{gap:6px!important;row-gap:6px!important}"
/* instructions: chhota + chipki begin patti */
+".instr-page{padding-bottom:92px!important}"
+".instr-panel{padding:12px 14px!important;margin:8px 10px!important;border-radius:14px!important}"
+".instr-list{font-size:14px!important;line-height:1.45!important}"
+".mode-card{min-height:62px!important;padding:10px 12px!important;border-radius:12px!important}"
+".er-instr-declare,.declare-box{position:sticky!important;bottom:0!important;z-index:6!important;background:#fff!important;box-shadow:0 -4px 16px rgba(10,20,60,.14)!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;margin:0!important;border-radius:14px 14px 0 0!important}"
/* vikalp: text ko zyada jagah */
+".opt-row{gap:8px!important;padding:10px 10px!important;min-height:52px!important}"
+".opt-row .opt-elim,.opt-row button[aria-label*=limin]{width:32px!important;min-width:32px!important;height:40px!important;flex:0 0 32px!important;opacity:.55!important}"
+"}";
var st=document.createElement('style');st.id='er-m2055';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 document.querySelectorAll('.sec-prog-row span:last-child').forEach(function(e){
  var t=e.textContent,m=t.match(/Answered\s*(\d+)\/(\d+)\D+(\d+)\s*$/);
  if(m)e.textContent=m[1]+'/'+m[2]+' done · '+m[3]+' left';
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');imp(e,'font-size','11.5px');
 });
 document.querySelectorAll('.sec-prog').forEach(function(e){imp(e,'display','grid');imp(e,'grid-template-columns','1fr 1fr');imp(e,'gap','8px');});
 document.querySelectorAll('.view-select').forEach(function(e,i){var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px'; /*er-ac1950*/ /* er-m2110 */imp(e,'width',w);imp(e,'min-width',w);imp(e,'flex','0 0 '+w);});
 document.querySelectorAll('button').forEach(function(e){var t=e.textContent.trim();if(/^(Pause|Mark|Bookmark|Tools)/.test(t)&&window.innerWidth<=380){imp(e,'font-size','12.5px');imp(e,'padding','0 2px');}});
 document.querySelectorAll('.pal-tile,.pal-btn').forEach(function(e){imp(e,'min-height','44px');imp(e,'height','44px');});
 document.querySelectorAll('.er-sol-toolsrow').forEach(function(e){imp(e,'min-height','48px');imp(e,'align-items','center');});
}
tidy();
0/*er-old18 interval band*/;
try{new MutationObserver(function(){tidy();}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});}catch(x){}
document.addEventListener('click',function(){setTimeout(tidy,80);setTimeout(tidy,300);setTimeout(tidy,700);},true);
}catch(e){}})();

/* er-m2110: phone par kata kuch nahi — 360 par test screen ka 'All' box
   'A.' kata tha (ab poora, bhasha box ke saath ek panktI mein); lambe
   sawal par vikalp kuchle/kate the (ab vikalp hamesha poore, sawal
   apne hisse mein scroll + 'aur' chip); test list ke Chapter/Sectional/
   PYQ aur All/Original/Mock filter chip side-scroll mein kate the (ab
   saare wrap hokar ek saath dikhen, kata chip nahi); Instructions ka
   title/note chhota taaki Mode jaldi dikhe; series card/test card ki
   khaali jagah kam. Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2110)return;window.__erM2110=1;
var css="@media(max-width:560px){"
+".q-head-row select{padding:0 18px 0 8px!important;font-size:13.5px!important}"
+".q-head-meta>*{padding:2px 7px!important;font-size:12px!important}"
+".instr-title{font-size:19px!important;line-height:1.25!important}"
+".instr-sub,.instr-sec-line{font-size:13px!important;line-height:1.4!important}"
+".instr-notes{font-size:12.5px!important;line-height:1.4!important;padding:8px 10px!important}"
+".instr-lang-select{min-height:44px!important;height:44px!important}"
+".mode-card{min-height:56px!important;padding:8px 12px!important}"
+".series-panel{padding:12px 14px!important}"
+".test-row{padding:10px 12px!important;border-radius:14px!important}"
+"}";
var st=document.createElement('style');st.id='er-m2110';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
}catch(e){}})();

/* er-m2145: 'kendra khojo' dabane par page upar-neeche uchhalta tha aur
   kendra card kabhi dikhta kabhi nahi — ab seedha kendra card par rukta
   hai, vishay-wise kendra khule milte hain, user chhue to ruk jaata hai.
   Sidebar mein Install App sabse neeche fold ke paar tha — ab Home ke
   theek neeche, ek screen mein dikhe. Test list mein pehla Start Now
   bottom patti ke peeche aadha kata tha — series head/tab/filter chip
   compact, Start poora ek screen mein. Palette/Solutions ke bhasha/All
   box 34px chhote the — ab 44px tap. Instructions ka declare checkbox
   bada. Result ki neeche wali patti ke chaaron button barabar, kata nahi.
   Content/sawal/hal nahi chhua. */
(function(){try{
if(window.__erM2145)return;window.__erM2145=1;
var css="@media(max-width:560px){"
+".side-group{margin:6px 10px!important;padding:6px!important}"
+".side-brand{min-height:42px!important}"
+".series-head{padding:10px 12px!important;margin-top:6px!important}"
+".series-head h1{font-size:17px!important;margin:0 0 4px!important}"
+".series-tabs{gap:6px!important;padding:4px 2px 6px!important}"
+".series-tabs button{min-height:40px!important;height:40px!important;font-size:13.5px!important;padding:0 6px!important}"
+".view-select{height:44px!important;min-height:44px!important}"
+"#declare-check{width:26px!important;height:26px!important;flex:0 0 26px!important}"
+"}"
+"@media(max-width:380px){"
+".series-head{padding:8px 10px!important}"
+".series-head h1{font-size:16px!important}"
+".series-tabs button{font-size:12.5px!important;min-height:38px!important;height:38px!important}"
+".breadcrumb,.crumbs{margin:4px 0!important;font-size:12.5px!important}"
+"}";
var st=document.createElement('style');st.id='er-m2145';st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function tidy(){
 if(window.innerWidth>560)return;
 /* Install App Home ke theek neeche */
 var items=[].slice.call(document.querySelectorAll('.side-item'));
 var home=null,inst=null;
 items.forEach(function(e){var t=e.textContent.trim();if(/^Home/.test(t))home=e;if(/Install App|ऐप इंस्टॉल/.test(t))inst=e;});
 if(home&&inst&&home.parentNode&&inst.previousElementSibling!==home){
  home.parentNode.insertBefore(inst,home.nextSibling);
 }
 document.querySelectorAll('.view-select').forEach(function(e){imp(e,'height','44px');imp(e,'min-height','44px');});
 var dc2=document.querySelector('#declare-check');
 if(dc2){imp(dc2,'width','26px');imp(dc2,'height','26px');var lb2=dc2.closest('label');if(lb2)imp(lb2,'min-height','48px');}
 /* test list filter chip compact, kata nahi */
 document.querySelectorAll('button').forEach(function(e){
  var t=e.textContent.trim();
  if(e.offsetParent&&/^(All Tests|Original Paper|Mock Test|Memory-Based|किए हुए|बाकी)\s*\(/.test(t)){
   imp(e,'min-height','40px');imp(e,'height','40px');imp(e,'font-size','13px');imp(e,'padding','0 8px');
   if(e.parentNode){imp(e.parentNode,'gap','6px');imp(e.parentNode,'padding-bottom','4px');}
  }
  if(e.offsetParent&&/^(Analysis|Solutions|Reattempt|और विकल्प)/.test(t)){
   imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'font-size','13.5px');
   imp(e,'padding','0 4px');imp(e,'white-space','nowrap');
  }
 });
}
tidy();0/*er-old18 interval band*/;
document.addEventListener('click',function(){setTimeout(tidy,90);setTimeout(tidy,350);},true);
/* kendra: seedha card par, uchhal band */
window.__erGoKendra=function(){/* er-m0035: kendra tap par My Study ka upar hissa jhalak nahi; halka dhacha tab tak jab tak kendra card apni jagah par na aa jaye, phir seedha card dikhe */
 var en=false;try{en=localStorage.getItem('erUiLang')==='en'}catch(e){}
 var ov=document.createElement('div');ov.id='er-kendra-wait';ov.setAttribute('role','status');
 ov.style.cssText='position:fixed;inset:0;z-index:9991;background:var(--bg,#f4f6fb);color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:700 19px system-ui,sans-serif';
 ov.innerHTML='<div style="font-size:34px" aria-hidden="true">🔎</div><div>'+(en?'Find a Study Centre':'केंद्र खोजो')+'</div><div style="font-size:15px;font-weight:600;opacity:.75">'+(en?'Opening…':'खुल रहा है…')+'</div><div style="width:min(320px,86vw);height:14px;border-radius:999px;background:rgba(120,130,160,.25);overflow:hidden"><div style="width:45%;height:100%;border-radius:999px;background:#f97316"></div></div>';
 document.body.appendChild(ov);
 try{location.hash='my-study';}catch(e){}
 var stop=false,t0=Date.now(),opened=false,settled=0;
 function done(){if(ov.parentNode)ov.remove();}
 function userStop(){stop=true;done();}
 window.addEventListener('touchstart',userStop,{passive:true,once:true});
 window.addEventListener('wheel',userStop,{passive:true,once:true});
 var iv=setInterval(function(){
  if(stop||Date.now()-t0>6000){clearInterval(iv);done();return;}
  var card=document.querySelector('#er-kendra-search-card');
  if(!card)return;
  if(!opened){
   var wrap=card.querySelector('.er-kbox-wrap');
   var vis=wrap&&wrap.offsetParent&&wrap.getBoundingClientRect().height>10;
   if(!vis){
    var btn=[].slice.call(card.querySelectorAll('button')).filter(function(b){
     return /विषय के अनुसार|subject-wise/i.test(b.textContent);})[0];
    if(btn)btn.click();
   }
   opened=true;
  }
  var y=card.getBoundingClientRect().top+window.scrollY-172;
  if(Math.abs(window.scrollY-y)>24)window.scrollTo(0,Math.max(0,y));
  var top=card.getBoundingClientRect().top;
  if(top>100&&top<260){settled++;if(settled>=2)done();}else settled=0;
 },60);
};
}catch(e){}})();

/* er-m2155 fixer: chaaron section ek line mein (English chhupa tha),
   bhasha/All chhote box, Pause/Mark/Bookmark/Tools 44px ek line mein. */
(function(){try{
if(window.__erM2155)return;window.__erM2155=1;
function imp(e,p,v){try{if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v,'important');}catch(x){}}
function fix(){
 if(window.innerWidth>640)return;
 var page=document.querySelector('.player-page');if(!page)return;
 page.querySelectorAll('.sections-label').forEach(function(e){imp(e,'display','none');});
 page.querySelectorAll('.tb-sections .section-pill').forEach(function(e){
  imp(e,'flex',/reason/i.test(e.textContent)?'1.45 1 0':/english/i.test(e.textContent)?'1.1 1 0':/gk|general/i.test(e.textContent)?'.85 1 0':'1 1 0');imp(e,'min-width','40px');imp(e,'display','flex');if(e.parentElement){imp(e.parentElement,'display','flex');imp(e.parentElement,'flex','1 1 auto');imp(e.parentElement,'min-width','0');imp(e.parentElement,'gap','3px')}
  imp(e,'align-items','center');imp(e,'justify-content','center');
  imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'padding','0 2px');
  imp(e,'font-size',window.innerWidth<=380?'11.5px':'12px');
  imp(e,'white-space','nowrap');imp(e,'overflow','hidden');imp(e,'text-overflow','ellipsis');});
 page.querySelectorAll('.tb-sections-right .view-select').forEach(function(e,i){
  var w=document.querySelector('.sol-body')?'calc(50% - 3px)':'88px'; /*er-ac1950*/
  imp(e,'width',w);imp(e,'min-width',w);imp(e,'max-width',w);imp(e,'flex','0 0 '+w);
  imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','12.5px');
  imp(e,'padding','0 14px 0 8px');});
 page.querySelectorAll('.q-tools:not(.tools-open) .tool-btn').forEach(function(e){
  if(!e.offsetParent)return;
  imp(e,'height','44px');imp(e,'min-height','44px');});
}
fix();0/*er-old18 interval band*/;
document.addEventListener('click',function(){setTimeout(fix,60);setTimeout(fix,300);},true);
}catch(e){}})();

/* er-m0035: lambe sawal mein card ke andar aur hissa hai to neeche ishara chip; aakhir par pahunche to chip gayab */
(function(){try{
if(window.__erM0035)return;window.__erM0035=1;
var chip=null;
function tick(){
 var stem=document.querySelector('.player-page .er-stem');
 var show=false;
 if(stem&&window.innerWidth<=640&&stem.offsetParent){
  show=stem.scrollHeight-stem.clientHeight>24&&stem.scrollTop<stem.scrollHeight-stem.clientHeight-10;
 }
 if(show){
  if(!chip){chip=document.createElement('div');chip.id='er-stem-hint';chip.setAttribute('aria-hidden','true');
   chip.style.cssText='position:fixed;z-index:65;pointer-events:none;background:rgba(249,115,22,.95);color:#fff;font:700 11px system-ui,sans-serif;padding:3px 8px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.35);white-space:nowrap';
   document.body.appendChild(chip);}
  var en=false;try{en=localStorage.getItem('erUiLang')==='en'}catch(e){}
  chip.textContent=en?'More below ↓':'नीचे और है ↓';var r=stem.getBoundingClientRect();var o=document.querySelector('.player-page .opt-row');var ot=o?o.getBoundingClientRect().top:r.bottom;chip.style.top=(ot-30)+'px';chip.style.left='auto';chip.style.right='18px' /* er-ac0905 */; /* er-y0450 */
  chip.style.display='block';
 }else if(chip){chip.style.display='none';}
}
setInterval(tick,450);
document.addEventListener('scroll',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('er-stem'))tick();},true);
}catch(e){}})();

;/*er-ac1950: solutions mein bhasha/filter hamesha sawal-patti mein*/(function(){if(window.__er1950)return;window.__er1950=1;var mv=function(){try{if(window.innerWidth>640)return;var pg=document.querySelector('.player-page');if(!pg||!pg.querySelector('.sol-body'))return;var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right');if(hd&&sr&&sr.parentElement!==hd&&!document.querySelector('.sol-body'))hd.insertBefore(sr,hd.querySelector('.q-tools')) /*er-d0335*/;}catch(e){}};try{new MutationObserver(mv).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}setInterval(mv,1000);mv();})();

;/*er-ac2020: solutions sthir rakho — hal rang/aakar, bhasha box sawal-pankti mein, takraav band*/
(function(){if(window.__er2020)return;window.__er2020=1;
var imp=function(e,k,v){try{e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;var pg=document.querySelector('.player-page');if(!pg||!pg.querySelector('.sol-body'))return;
var hd=pg.querySelector('.q-head-row'),sr=pg.querySelector('.tb-sections-right');
if(hd&&sr&&sr.parentElement!==hd&&!document.querySelector('.sol-body'))hd.insertBefore(sr,hd.querySelector('.q-tools')) /*er-d0335*/;
var sb=pg.querySelector('.sol-body');
imp(sb,'color','#eef1ff');imp(sb,'font-size','15px');imp(sb,'line-height','1.55');
sb.querySelectorAll('li,p,b,summary').forEach(function(e){imp(e,'color','#eef1ff');imp(e,'font-size','15px');imp(e,'line-height','1.55')});
sb.querySelectorAll('.sol-correct-line').forEach(function(e){imp(e,'color','#ffffff');imp(e,'font-weight','700');imp(e,'margin','6px 0')});
sb.querySelectorAll('.sol-subhead').forEach(function(e){imp(e,'color','#ffffff');imp(e,'font-size','16.5px');imp(e,'line-height','1.35');imp(e,'margin','10px 0 6px')});
sb.querySelectorAll('.key-points>li').forEach(function(e){imp(e,'padding','2px 0 2px 34px');imp(e,'margin','0 0 8px')});
Array.prototype.forEach.call(sb.children,function(e){imp(e,'position','static');imp(e,'transform','none');imp(e,'top','auto');imp(e,'left','auto');imp(e,'flex','0 0 auto');imp(e,'width','100%');imp(e,'box-sizing','border-box')});
imp(sb,'display','flex');imp(sb,'flex-direction','column');imp(sb,'flex-wrap','nowrap');imp(sb,'gap','0px');
Array.prototype.forEach.call(sb.children,function(e,i){imp(e,'order',String(i+1))});
var tb=pg.querySelector('.tb-sections');if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'overflow','visible');
tb.querySelectorAll('.section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','12px');imp(e,'padding','0 2px')});}
if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap') /*er-d0335*/;imp(hd,'height','auto') /*er-d0335*/;imp(hd,'max-height','none') /*er-d0335*/;imp(hd,'overflow','hidden');imp(hd,'align-items','center');imp(hd,'gap','4px');imp(hd,'padding','5px 6px')}
if(sr){imp(sr,'display','flex');imp(sr,'gap','4px');imp(sr,'margin-left','0') /*er-b0230*/;imp(sr,'flex','1 1 100%') /*er-b0230*/;imp(sr,'width','100%') /*er-b0230*/;
sr.querySelectorAll('.view-select').forEach(function(e,i){var w='calc(50% - 3px)';imp(e,'width',w);imp(e,'min-width',w);imp(e,'max-width',w);imp(e,'flex','0 0 '+w);imp(e,'height','36px');imp(e,'min-height','36px');imp(e,'font-size','13px');imp(e,'padding','0 18px 0 8px')});}
var qt=sb.querySelector('.q-tools');if(qt&&sb.firstElementChild!==qt)sb.insertBefore(qt,sb.firstElementChild) /*er-b0230*/;if(qt){imp(qt,'order','-2') /*er-b0230*/;imp(qt,'display','flex');imp(qt,'gap','8px');imp(qt,'height','44px');imp(qt,'margin','0');imp(qt,'width','100%');
qt.querySelectorAll('.tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'height','44px');imp(e,'position','static')});}
sb.querySelectorAll('button.er-m0455-toggle,button.helpful-btn').forEach(function(e){imp(e,'color','#14235c');e.querySelectorAll('*').forEach(function(c){imp(c,'color','#14235c')})});
sb.querySelectorAll(':scope>p').forEach(function(e){imp(e,'margin','0 0 8px');var btn=e.querySelector('.tool-btn');if(btn){imp(btn,'width','100%');imp(btn,'height','44px');imp(btn,'position','static')}});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2200: header pill takraav band, test mein taare nahi, lambe sawal par fade sanket*/
(function(){if(window.__er2200)return;window.__er2200=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.tb-topbar .rate-wrap').forEach(function(e){imp(e,'display','none')});
var ti=document.querySelector('.topbar-in .top-icons');if(ti){imp(ti,'display','flex');imp(ti,'align-items','center');imp(ti,'gap','6px');imp(ti,'flex','0 0 auto')}
document.querySelectorAll('.topbar-in .er-m0110-lp').forEach(function(e){imp(e,'padding','0 5px');imp(e,'font-size','12px');imp(e,'height','34px');imp(e,'line-height','34px');imp(e,'white-space','nowrap')});
var lb=document.querySelector('.topbar-in .er-login-btn');if(lb){imp(lb,'flex','0 0 42px');imp(lb,'width','42px');imp(lb,'margin','0')}
document.querySelectorAll('.report-tile .sub2').forEach(function(e){imp(e,'font-size','9.5px');imp(e,'line-height','1.25');imp(e,'white-space','normal');imp(e,'overflow-wrap','anywhere')});
document.querySelectorAll('.report-tile .lbl').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'white-space','nowrap')});
var st=document.querySelector('.player-page .er-stem');
if(st){var more=st.scrollHeight>st.clientHeight+4&&st.scrollTop<st.scrollHeight-st.clientHeight-4;
 if(more!==st.classList.contains('er2200-more'))st.classList.toggle('er2200-more',more);
 if(!st.__er2200){st.__er2200=1;st.addEventListener('scroll',fix,{passive:true});}}
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2230b: header ek pankti sthir, naam kata nahi, result tile/solutions saaf*/
(function(){if(window.__er2230b)return;window.__er2230b=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var ti=document.querySelector('.topbar-in');if(ti){imp(ti,'align-items','center');imp(ti,'column-gap','4px')}
var br=document.querySelector('.topbar-in .brand');if(br){imp(br,'flex','0 0 auto');imp(br,'width','auto');imp(br,'overflow','visible');imp(br,'gap','5px');imp(br,'padding','0')}
var bt=document.querySelector('.topbar-in .brand-text');if(bt){imp(bt,'font-size','11.5px');imp(bt,'letter-spacing','-.3px');imp(bt,'white-space','nowrap');imp(bt,'overflow','visible')}
var ic=document.querySelector('.topbar-in .top-icons');if(ic){imp(ic,'display','flex');imp(ic,'align-items','center');imp(ic,'gap','4px');imp(ic,'flex','0 0 auto');imp(ic,'margin-left','auto')}
document.querySelectorAll('.topbar-in .lang-wrap,.topbar-in .er-ui-lang').forEach(function(e){imp(e,'flex','0 0 78px');imp(e,'width','78px');imp(e,'margin','0')});
var lb=document.querySelector('.topbar-in .er-login-btn');if(lb){imp(lb,'flex','0 0 36px');imp(lb,'width','36px');imp(lb,'height','44px');imp(lb,'margin','0')}
var dw=document.querySelector('.topbar-in .er-dots-wrap');if(dw){imp(dw,'flex','0 0 36px');imp(dw,'width','36px')}
document.querySelectorAll('.topbar-in .er-ui-lang button,.topbar-in .lang-wrap button').forEach(function(e){imp(e,'font-size','11px');imp(e,'padding','0 3px');imp(e,'white-space','nowrap')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'overflow','hidden')});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'max-height','none');imp(e,'height','auto');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .tb-sections .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'order','9');imp(e,'display','flex');imp(e,'justify-content','flex-end');imp(e,'gap','6px');imp(e,'margin-top','4px')});
document.querySelectorAll('.report-tile .sub2').forEach(function(e){imp(e,'font-size','8.5px');imp(e,'letter-spacing','-.2px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'gap','8px');imp(e,'width','100%');imp(e,'background','transparent');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body>p>.tool-btn').forEach(function(e){imp(e,'background','rgba(255,255,255,.12)');imp(e,'color','#fff');imp(e,'width','100%')});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2305: q-head kram sthir, bhasha select sawal par nahi*/
(function(){if(window.__er2305)return;window.__er2305=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var rt=pg.querySelector('.tb-sections > .tb-sections-right');
 var qh=pg.querySelector('.q-head-row');
 if(rt&&qh&&rt.parentElement!==qh&&!document.querySelector('.sol-body')){qh.appendChild(rt);}
});
document.querySelectorAll('.player-page .q-head-row').forEach(function(h){
 imp(h,'display','flex');imp(h,'flex-wrap','wrap');imp(h,'align-items','center');imp(h,'row-gap','4px');imp(h,'column-gap','6px');imp(h,'height','auto');imp(h,'max-height','none');imp(h,'overflow','visible');
 var qn=h.querySelector('.q-no');if(qn){imp(qn,'order','1');imp(qn,'flex','0 0 auto')}
 var mt=h.querySelector('.q-head-meta');if(mt){imp(mt,'order','2');imp(mt,'flex','0 1 auto');imp(mt,'min-width','0')}
 var rt=h.querySelector('.tb-sections-right');if(rt){imp(rt,'order',document.querySelector('.sol-body')?'99':'3');imp(rt,'flex',document.querySelector('.sol-body')?'1 1 100%':'0 0 auto');imp(rt,'width',document.querySelector('.sol-body')?'100%':'auto');imp(rt,'margin',document.querySelector('.sol-body')?'0':'0 0 0 auto');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'align-items','center');
  var sol=!!document.querySelector('.sol-body');
  rt.querySelectorAll('.view-select').forEach(function(s,i){var w=sol?'calc(50% - 3px)':'88px';imp(s,'flex','0 0 '+w);imp(s,'width',w);imp(s,'min-width',w);imp(s,'max-width',w);imp(s,'height','41px');imp(s,'min-height','41px');imp(s,'max-height','41px')});}
 var tl=h.querySelector('.q-tools');if(tl){imp(tl,'order','4');imp(tl,'flex','1 1 100%');imp(tl,'width','100%');imp(tl,'margin','0');
  tl.querySelectorAll('.tool-btn').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'height','41px');imp(t,'min-height','41px');imp(t,'white-space','nowrap');imp(t,'padding','0 2px')});}
});
document.querySelectorAll('.player-page .tb-sections').forEach(function(sec){
 imp(sec,'display','flex');imp(sec,'flex-wrap','wrap');imp(sec,'height','auto');imp(sec,'max-height','none');imp(sec,'overflow','visible');imp(sec,'gap','4px');
 sec.querySelectorAll('.section-pill').forEach(function(p){imp(p,'flex','1 1 0');imp(p,'min-width','0');imp(p,'justify-content','center');imp(p,'text-align','center');imp(p,'white-space','nowrap');imp(p,'overflow','hidden');imp(p,'padding','0 2px')});
 var rt=sec.querySelector('.tb-sections-right');if(rt){imp(rt,'order','9');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'display','flex');imp(rt,'justify-content','space-between');imp(rt,'gap','6px');imp(rt,'margin','4px 0 0');
  rt.querySelectorAll('.view-select').forEach(function(s,i){var w='calc(50% - 3px)';imp(s,'flex','0 0 '+w);imp(s,'width',w);imp(s,'min-width',w);imp(s,'max-width',w);imp(s,'height','41px');imp(s,'min-height','41px')});}
});
document.querySelectorAll('.player-page .er-stem').forEach(function(e){imp(e,'margin-top','6px')});
if(document.querySelector('.sol-body')){
 document.querySelectorAll('.player-page .q-text,.player-page .er-stem').forEach(function(e){imp(e,'max-height','none');imp(e,'height','auto');imp(e,'overflow','visible');imp(e,'margin-bottom','10px')});
 document.querySelectorAll('.player-page .player-footer button').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'font-size','13px');imp(t,'padding','0 4px');imp(t,'white-space','nowrap');imp(t,'overflow','hidden')});
}
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
setInterval(fix,400);fix();})();


;/*er-ac2325: header sthir, neeche active sahi page, kendra poora, placeholder chhota*/
(function(){if(window.__er2325)return;window.__er2325=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var h=(location.hash||'').toLowerCase();
var want='Home';
if(/test-series|#\/exam|#\/test\//.test(h))want='Test';
else if(/search/.test(h))want='Search';
else if(/practice/.test(h))want='Practice';
else if(/my-study|my-progress|attempted|resume|offline|study-plan|doubt|previous-year/.test(h))want='My Study';
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.textContent.indexOf(want)>=0;
 if(on&&!x.classList.contains('active'))x.classList.add('active');
 if(!on&&x.classList.contains('active'))x.classList.remove('active');
});
document.querySelectorAll('.header-search input').forEach(function(i){
 var hi=/[\u0900-\u097F]/.test(i.placeholder||'');
 var p=hi?'टेस्ट खोजें — ALP, CGL, NTPC…':'Search tests — ALP, CGL, NTPC…';
 if(i.placeholder!==p)i.placeholder=p;
});

document.querySelectorAll('.topbar-brand').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'min-width','0');imp(e,'overflow','visible')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 4px');imp(e,'font-size','11.5px');imp(e,'height','36px')});
document.querySelectorAll('.er-login-btn,.er-dots-btn,.topbar-in .icon-btn').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'flex','0 0 44px')});
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.classList.contains('active');
 imp(x,'background',on?'rgb(255,237,213)':'transparent');
 imp(x,'color',on?'rgb(154,52,18)':'');
});
var g=document.getElementById('er-study-practice');
if(g){imp(g,'display','block');
 [].forEach.call(g.children,function(c){imp(c,'width','100%');imp(c,'max-width','100%');imp(c,'box-sizing','border-box');imp(c,'margin-bottom','10px')});}

var kc=document.getElementById('er-kendra-search-card');
if(kc&&kc.parentElement){var kp=kc.parentElement;imp(kp,'display','block');
 [].forEach.call(kp.children,function(c){imp(c,'width','100%');imp(c,'max-width','100%');imp(c,'box-sizing','border-box');imp(c,'margin-bottom','10px')});}

document.querySelectorAll('h2,h3').forEach(function(h){if(h.textContent.indexOf('केंद्र खोजो')>=0||h.textContent.indexOf('Search a Centre')>=0){
 var e=h;for(var i=0;i<3&&e.parentElement;i++){e=e.parentElement;imp(e,'grid-column','1 / -1');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'box-sizing','border-box')}
}});
document.querySelectorAll('.top-icons,.lang-wrap').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'margin-left','auto')});
document.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'margin-left','0')});
document.querySelectorAll('.player-page .sol-body').forEach(function(e){imp(e,'padding-bottom','92px')});
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'border','0');imp(e,'box-shadow','none');imp(e,'background','transparent');imp(e,'overflow','visible')});
}catch(x){}};
try{new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',fix);setInterval(fix,400);fix();})();


;/*er-ac2350: header sthir, placeholder poora, neeche active sahi page (inline, lazy ka wait nahi)*/
(function(){if(window.__er2350)return;window.__er2350=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
var h=(location.hash||'').toLowerCase();var want='Home';
if(/test-series|#\/exam|#\/test\/|instructions|result|solutions|question-paper|submit/.test(h))want='Test';
else if(/search/.test(h))want='Search';
else if(/practice/.test(h))want='Practice';
else if(/my-study|my-progress|attempted|resume|offline|study-plan|doubt|previous-year/.test(h))want='My Study';
if(want==='Home'&&/Report Card|Solutions|Instructions/.test(document.body?document.body.innerText.slice(0,4000):''))want='Test';
document.querySelectorAll('.er-mnav-btn').forEach(function(x){
 var on=x.textContent.indexOf(want)>=0;
 if(on&&!x.classList.contains('active'))x.classList.add('active');
 if(!on&&x.classList.contains('active'))x.classList.remove('active');
 imp(x,'background',on?'rgb(255,237,213)':'transparent');
 imp(x,'color',on?'rgb(154,52,18)':'rgb(71,85,105)');
});
document.querySelectorAll('.header-search input').forEach(function(i){
 var hi=/[\u0900-\u097F]/.test(i.placeholder||'');
 var p=hi?'टेस्ट खोजें — ALP, CGL, NTPC…':'Search tests — ALP, CGL, NTPC…';
 if(i.placeholder!==p)i.placeholder=p;
});
document.querySelectorAll('.topbar-brand').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'overflow','visible');imp(e,'max-width','none');imp(e,'height','44px');imp(e,'gap','4px');imp(e,'width','auto')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','22px');imp(e,'height','22px');imp(e,'flex','0 0 22px')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'width','auto');imp(e,'flex','0 0 auto');imp(e,'height','44px');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'margin-left','0')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'width','auto');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'height','44px');imp(e,'padding','2px');imp(e,'overflow','hidden');imp(e,'box-sizing','border-box')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 5px');imp(e,'font-size','12px');imp(e,'height','36px');imp(e,'line-height','36px')});
document.querySelectorAll('.er-login-btn,.er-dots-btn,.topbar-in .icon-btn,#menu-btn').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'flex','0 0 44px');imp(e,'margin','0');imp(e,'min-width','44px');imp(e,'max-width','44px')});
document.querySelectorAll('.er-dots-wrap').forEach(function(e){imp(e,'width','44px');imp(e,'height','44px');imp(e,'flex','0 0 44px')});
document.querySelectorAll('.top-icons').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'margin-left','auto');imp(e,'gap','3px');imp(e,'height','44px');imp(e,'max-width','none');imp(e,'width','auto')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0010: Solutions/test strip sthir (inline, lazy ka wait nahi)*/
(function(){if(window.__er0010)return;window.__er0010=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','20px');imp(e,'height','20px');imp(e,'flex','0 0 20px')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 3px');imp(e,'font-size','11px');imp(e,'flex','0 0 auto');imp(e,'height','36px');imp(e,'line-height','36px')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'min-width','max-content');imp(e,'width','auto');imp(e,'overflow','visible')});
document.querySelectorAll('.lang-wrap,.top-icons').forEach(function(e){imp(e,'flex-shrink','0')});
document.querySelectorAll('.player-page .tb-sections .tb-sections-right').forEach(function(e){var q=document.querySelector('.player-page .q-head-row');if(q&&e.parentElement!==q&&!document.querySelector('.sol-body'))q.insertBefore(e,q.querySelector('.q-tools')) /*er-d0335*/});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'gap','5px');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'justify-content','center')});
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'display','flex');imp(e,'gap','6px')}); /*er-d0335*/
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right .view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','42px')}); /*er-d0335*/
document.querySelectorAll('.player-page .q-head-row').forEach(function(e){imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'overflow','visible');imp(e,'gap','6px')});
document.querySelectorAll('.player-page .q-head-row select').forEach(function(e){imp(e,'position','static');imp(e,'flex','0 0 96px');imp(e,'width','96px');imp(e,'height','38px');imp(e,'min-height','38px');imp(e,'margin-left','auto')});
document.querySelectorAll('.player-page .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin-top','10px')});
document.querySelectorAll('.player-page .q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap');imp(e,'padding','0 2px')});
document.querySelectorAll('.player-footer').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'padding','8px')});
document.querySelectorAll('.player-footer button,.player-footer .btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'min-height','52px');imp(e,'font-size','13px');imp(e,'white-space','normal');imp(e,'padding','0 3px')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0030: mobile strip sthir (inline, lazy ka wait nahi)*/
(function(){if(window.__er0030)return;window.__er0030=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page .q-head-row').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'min-height','0');imp(e,'flex-wrap','wrap');imp(e,'overflow','visible');imp(e,'gap','6px');imp(e,'align-items','center')});
document.querySelectorAll('.player-page .q-head-row .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin','2px 0 0');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap');imp(e,'padding','0 2px')});
document.querySelectorAll('.player-page .q-head-row select').forEach(function(e){imp(e,'position','static');imp(e,'flex','0 0 88px');imp(e,'width','88px');imp(e,'min-width','88px');imp(e,'height','38px');imp(e,'min-height','38px');imp(e,'margin-left','auto')});
document.querySelectorAll('.player-page .er-stem,.player-page .q-text').forEach(function(e){imp(e,'margin-top','8px');imp(e,'clear','both')});
document.querySelectorAll('.player-page .tb-sections').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','wrap');imp(e,'height','auto');imp(e,'max-height','none');imp(e,'min-height','44px');imp(e,'overflow','visible');imp(e,'gap','5px')});
document.querySelectorAll('.player-page .tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'justify-content','center')});
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right').forEach(function(e){imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','6px');imp(e,'margin','0');imp(e,'order','99')}); /*er-d0335*/
document.querySelectorAll('.player-page:has(.sol-body) .tb-sections-right .view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','42px');imp(e,'min-height','42px')}); /*er-d0335*/
document.querySelectorAll('.player-page .sol-body .q-tools').forEach(function(e){imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible')});
document.querySelectorAll('.player-page .sol-body .q-tools .tool-btn').forEach(function(e){imp(e,'height','46px');imp(e,'min-height','46px');imp(e,'font-size','14px')});
document.querySelectorAll('.player-footer').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'padding','8px');imp(e,'position','fixed');imp(e,'left','0');imp(e,'right','0');imp(e,'bottom','0');imp(e,'z-index','60')});
document.querySelectorAll('.player-page').forEach(function(e){imp(e,'padding-bottom','80px')});
document.querySelectorAll('.player-footer button,.player-footer .btn').forEach(function(e){if(e.classList.contains('toggle-btn'))return;imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'min-height','52px');imp(e,'font-size','12.5px');imp(e,'white-space','normal');imp(e,'padding','0 3px')});
document.querySelectorAll('.topbar-brand .brand-text').forEach(function(e){imp(e,'font-size','11px');imp(e,'white-space','nowrap');imp(e,'overflow','visible');imp(e,'letter-spacing','-.4px')});
document.querySelectorAll('.topbar-brand .brand-mark,.topbar-brand .brand-mark img').forEach(function(e){imp(e,'width','20px');imp(e,'height','20px');imp(e,'flex','0 0 20px')});
document.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 3px');imp(e,'font-size','10.5px');imp(e,'flex','0 0 auto');imp(e,'height','34px');imp(e,'line-height','34px')});
document.querySelectorAll('.lang-wrap .top-icon-btn').forEach(function(e){imp(e,'min-width','max-content');imp(e,'width','auto');imp(e,'overflow','visible');imp(e,'height','42px')});
document.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px');imp(e,'height','40px')});
document.querySelectorAll('.er-dots-wrap,.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px');imp(e,'height','40px')});
}catch(x){}};
var t=null;var sched=function(){if(t)return;t=setTimeout(function(){t=null;fix()},60)};
try{new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
window.addEventListener('hashchange',sched);window.addEventListener('resize',sched);
[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);})();


;/*er-ac0105: solutions strip sthir, purane fixer se ladai band*/
(function(){if(window.__er0105)return;window.__er0105=1;
var imp=function(e,k,v){try{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){if(!pg.querySelector('.sol-body'))return;
var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right');
if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'min-height','0');imp(tb,'overflow','visible');imp(tb,'gap','5px');imp(tb,'padding','6px')}
pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
if(rt){imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'order','99');
rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'max-width','none');imp(e,'width','auto');imp(e,'height','42px');imp(e,'min-height','42px');imp(e,'font-size','14px')});}
pg.querySelectorAll('.q-head-row').forEach(function(h){imp(h,'display','flex');imp(h,'flex-wrap','wrap');imp(h,'height','auto');imp(h,'max-height','none');imp(h,'min-height','0');imp(h,'overflow','visible');imp(h,'gap','6px');imp(h,'align-items','center')});
var sb=pg.querySelector('.sol-body');imp(sb,'display','flex');imp(sb,'flex-direction','column');
sb.querySelectorAll('.q-tools').forEach(function(e){imp(e,'order','-2');imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible');
e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px')});});
pg.querySelectorAll('.player-footer').forEach(function(f){imp(f,'display','flex');imp(f,'flex-wrap','nowrap');imp(f,'gap','6px');imp(f,'padding','8px');imp(f,'position','fixed');imp(f,'left','0');imp(f,'right','0');imp(f,'bottom','0');imp(f,'z-index','60');
f.querySelectorAll('button').forEach(function(b){if(b.offsetParent||b.style.display!=='none'){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'min-height','52px');imp(b,'font-size','12.5px');imp(b,'padding','0 3px')}});});
});}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-ac0135: sthir upari hissa, har file ki copy chalegi taaki aakhiri loaded jeete*/
(function(){window.__er0135=(window.__er0135||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
var sol=!!pg.querySelector('.sol-body');
var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right'),hd=pg.querySelector('.q-head-row');
if(sol){
 if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
 if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'min-height','0');imp(tb,'overflow','visible');imp(tb,'gap','6px');imp(tb,'padding','6px')}
 pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
 pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
 if(rt){imp(rt,'display','flex');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'order','99');imp(rt,'justify-content','space-between');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','0 0 calc(50% - 3px)');imp(e,'min-width','calc(50% - 3px)');imp(e,'max-width','calc(50% - 3px)');imp(e,'width','calc(50% - 3px)');imp(e,'height','42px');imp(e,'min-height','42px');imp(e,'font-size','14px')});}
 if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','0');imp(hd,'overflow','visible');imp(hd,'gap','6px');imp(hd,'align-items','center');imp(hd,'padding','6px 2px');
  hd.querySelectorAll(':scope > *').forEach(function(e){var t=(e.textContent||'').trim();if(/^Question No\.?$/.test(t))imp(e,'display','none')});}
 var sb=pg.querySelector('.sol-body');imp(sb,'display','flex');imp(sb,'flex-direction','column');
 sb.querySelectorAll('.q-tools').forEach(function(e){imp(e,'order','-2');imp(e,'position','static');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'display','flex');imp(e,'gap','8px');imp(e,'margin','0 0 10px');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px')});});
 pg.querySelectorAll('.player-footer').forEach(function(f){imp(f,'display','flex');imp(f,'flex-wrap','nowrap');imp(f,'gap','6px');imp(f,'padding','8px');imp(f,'position','fixed');imp(f,'left','0');imp(f,'right','0');imp(f,'bottom','0');imp(f,'z-index','60');
  f.querySelectorAll('button').forEach(function(b){if(b.offsetParent){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'min-height','52px');imp(b,'font-size','12.5px');imp(b,'padding','0 3px')}});});
}else{
 if(hd){imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','0');imp(hd,'overflow','visible');imp(hd,'gap','6px');imp(hd,'align-items','center')}
 if(rt&&hd&&rt.parentElement===hd){imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'margin','0 0 0 auto');imp(rt,'flex','0 0 auto');imp(rt,'order','2');imp(rt,'width','auto');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'width','96px');imp(e,'min-width','96px');imp(e,'max-width','96px');imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','14px')});}
 pg.querySelectorAll('.q-tools').forEach(function(e){if(e.closest('.sol-body'))return;imp(e,'order','3');imp(e,'flex','1 1 100%');imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin','2px 0 0');imp(e,'position','static');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','44px');imp(b,'min-height','44px');imp(b,'font-size','12.5px');imp(b,'padding','0 2px')});});
}
});}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-ac0205: header ek pankti + test upari hissa, har copy chalegi taaki aakhiri loaded jeete*/
(function(){window.__er0205=(window.__er0205||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(t){
 imp(t,'display','flex');imp(t,'flex-wrap','wrap');imp(t,'align-items','center');imp(t,'gap','4px');
 var lw=t.querySelector('.lang-wrap'),ul=t.querySelector('.er-ui-lang');
 if(lw)imp(lw,'display','inline-flex');if(ul)imp(ul,'display','none'); /*er-f0600*/
 var br=t.querySelector('.brand');imp(br,'flex','1 1 auto');imp(br,'min-width','0');imp(br,'overflow','hidden');
 var bt=t.querySelector('.brand-text');imp(bt,'font-size','13px');imp(bt,'white-space','nowrap');
 var bm2=t.querySelector('.brand-mark');imp(bm2,'width','22px');imp(bm2,'height','22px');imp(bm2,'flex','0 0 22px');
 var hs=t.querySelector('.header-search');imp(hs,'flex','1 1 100%');imp(hs,'order','99');imp(hs,'width','100%');
 var ti=t.querySelector('.top-icons');imp(ti,'display','flex');imp(ti,'flex-wrap','nowrap');imp(ti,'gap','4px');imp(ti,'flex','0 0 auto');imp(ti,'margin-left','auto');
 if(ul){imp(ul,'display',document.querySelector('.lang-wrap')?'none':'inline-flex') /*er-f0525*/;imp(ul,'flex','0 0 auto');imp(ul,'white-space','nowrap');imp(ul,'width','auto');imp(ul,'min-width','max-content');imp(ul,'max-width','none');
  ul.querySelectorAll('button').forEach(function(b){imp(b,'padding','6px 8px');imp(b,'font-size','13px');imp(b,'white-space','nowrap')});}
 var ib=t.querySelector('.icon-btn');imp(ib,'flex','0 0 44px');imp(ib,'width','44px');imp(ib,'min-width','44px');imp(ib,'height','44px');
 var lb=t.querySelector('.er-login-btn');imp(lb,'flex','0 0 44px');imp(lb,'width','44px');imp(lb,'min-width','44px');imp(lb,'height','44px');imp(lb,'overflow','hidden');
 var db=t.querySelector('.er-dots-btn');imp(db,'flex','0 0 44px');imp(db,'width','44px');imp(db,'min-width','44px');imp(db,'height','44px');
});
document.querySelectorAll('.player-page').forEach(function(pg){
 if(pg.querySelector('.sol-body'))return;
 var hd=pg.querySelector('.q-head-row');if(!hd)return;
 var rt=hd.querySelector('.tb-sections-right');
 imp(hd,'position','relative');imp(hd,'display','flex');imp(hd,'flex-wrap','wrap');imp(hd,'align-items','center');
 imp(hd,'gap','6px');imp(hd,'height','auto');imp(hd,'max-height','none');imp(hd,'min-height','44px');imp(hd,'overflow','visible');
 imp(hd,'padding-right','8px') /*er-d0335*/;pg.querySelectorAll('.er0625-strip').forEach(function(e){var q=pg.querySelector('.q-text');var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden')}); /*er-c0300*/
 if(rt){imp(rt,'position','static');imp(rt,'right','auto');imp(rt,'top','auto');imp(rt,'display','flex');imp(rt,'gap','6px');imp(rt,'order','3');imp(rt,'height','44px') /*er-d0335*/;
  imp(rt,'margin','0 0 0 auto');imp(rt,'width','auto');imp(rt,'flex','0 0 auto') /*er-d0335*/;
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'width','96px');imp(e,'min-width','96px');imp(e,'max-width','96px');imp(e,'height','40px');imp(e,'min-height','40px');imp(e,'font-size','14px')});}
 hd.querySelectorAll('.q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');
  imp(e,'flex','1 1 100%');imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin',rt?'27px -104px 0 0':'2px 0 0');
  imp(e,'position','static');imp(e,'overflow','visible');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');
   imp(b,'height','44px');imp(b,'min-height','44px');imp(b,'font-size','13px');imp(b,'padding','0 2px');imp(b,'white-space','nowrap')});});
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-b0230: Solutions sthir upari hissa + Save/Report upar, har copy chalegi*/
(function(){window.__erb0230=(window.__erb0230||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 pg.querySelectorAll('.er0625-strip').forEach(function(e){var q=pg.querySelector('.q-text');var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden')}); /*er-c0300*/
 var sb=pg.querySelector('.sol-body');if(!sb)return;
 var tb=pg.querySelector('.tb-sections'),rt=pg.querySelector('.tb-sections-right');
 if(tb&&rt&&rt.parentElement!==tb)tb.appendChild(rt);
 if(tb){imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'gap','6px');imp(tb,'padding','6px');imp(tb,'height','auto');imp(tb,'max-height','none');imp(tb,'overflow','visible')}
 pg.querySelectorAll('.tb-sections .sections-label').forEach(function(e){imp(e,'display','none')});
 pg.querySelectorAll('.tb-sections .section-pill').forEach(function(e){imp(e,'flex','1 1 20%');imp(e,'min-width','0');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'font-size','12.5px');imp(e,'padding','0 2px');imp(e,'white-space','nowrap');imp(e,'display','flex');imp(e,'align-items','center');imp(e,'justify-content','center')});
 if(rt){imp(rt,'display','flex');imp(rt,'flex','1 1 100%');imp(rt,'width','100%');imp(rt,'max-width','100%');imp(rt,'gap','6px');imp(rt,'margin','0');imp(rt,'margin-left','0');imp(rt,'order','99');imp(rt,'justify-content','space-between');imp(rt,'position','static');
  rt.querySelectorAll('.view-select').forEach(function(e){imp(e,'flex','0 0 calc(50% - 3px)');imp(e,'min-width','calc(50% - 3px)');imp(e,'max-width','calc(50% - 3px)');imp(e,'width','calc(50% - 3px)');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'font-size','14px')});}
 imp(sb,'display','flex');imp(sb,'flex-direction','column');
 sb.querySelectorAll('.q-tools').forEach(function(e){
  if(sb.firstElementChild!==e)sb.insertBefore(e,sb.firstElementChild);
  imp(e,'order','-2');imp(e,'position','sticky');imp(e,'top','0');imp(e,'z-index','6');
  imp(e,'display','flex');imp(e,'gap','8px');imp(e,'width','100%');imp(e,'max-width','100%');
  imp(e,'margin','0 0 10px');imp(e,'overflow','visible');imp(e,'background','rgb(16,26,70)');imp(e,'padding','6px 0');
  e.querySelectorAll('.tool-btn').forEach(function(b){imp(b,'flex','1 1 0');imp(b,'min-width','0');imp(b,'width','auto');imp(b,'height','46px');imp(b,'min-height','46px');imp(b,'font-size','14px');imp(b,'padding','0 4px');imp(b,'white-space','nowrap')});});
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-c0300: sawal poori pankti par kate, strip keval jab aur sawal ho*/
(function(){window.__erc0300=(window.__erc0300||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var sol=!!pg.querySelector('.sol-body');
 var stem=pg.querySelector('.er-stem'),q=pg.querySelector('.q-text');
 if(stem){imp(stem,'flex','0 0 auto');imp(stem,'height',sol?'148px':'84px');imp(stem,'max-height',sol?'148px':'84px') /*er-e0415*/;imp(stem,'min-height','0');imp(stem,'overflow','hidden');imp(stem,'padding','2px 4px 2px 0');imp(stem,'box-sizing','border-box')}
 if(q){imp(q,'font-size',sol?'16px':'17px');imp(q,'line-height','1.5');imp(q,'height',sol?'144px':'153px');imp(q,'max-height',sol?'144px':'153px') /*er-e0415*/;imp(q,'overflow-y','auto');imp(q,'margin','0');imp(q,'padding-bottom','0');imp(q,'scrollbar-width','none');
  if(!q.__erc0300){q.__erc0300=1;q.addEventListener('scroll',function(){fix()},{passive:true})}}
 var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);
 pg.querySelectorAll('.er0625-strip').forEach(function(e){
  imp(e,'display','none') /*er-f0950*/;imp(e,'visibility',more?'visible':'hidden');
  imp(e,'height','22px');imp(e,'min-height','22px');imp(e,'margin','2px 0 4px');imp(e,'padding','0');
  imp(e,'font-size','12.5px');imp(e,'line-height','22px');imp(e,'text-align','center')});
 var orows=pg.querySelector('.opt-rows');if(orows)imp(orows,'margin-top','4px');
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-d0335: test head do saaf pankti, bhasha select Tools ke peeche nahi*/
(function(){window.__erd0335=(window.__erd0335||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var sol=!!pg.querySelector('.sol-body');
 var strip=pg.querySelector('.er0625-strip');
 if(strip){imp(strip,'position','static');imp(strip,'flex','0 0 auto');imp(strip,'clear','both')}
 if(sol)return;
 var head=pg.querySelector('.q-head-row');if(!head)return;
 imp(head,'display','flex');imp(head,'flex-wrap','wrap');imp(head,'align-items','center');
 imp(head,'column-gap','6px');imp(head,'row-gap','2px');imp(head,'height','103px');
 imp(head,'min-height','103px');imp(head,'max-height','103px');imp(head,'padding','2px 6px 0');
 imp(head,'flex','0 0 auto');imp(head,'box-sizing','border-box');imp(head,'overflow','hidden');
 var right=head.querySelector('.tb-sections-right');
 if(right){imp(right,'position','static');imp(right,'right','auto');imp(right,'top','auto');
  imp(right,'display','flex');imp(right,'align-items','center');imp(right,'gap','6px');
  imp(right,'margin','0 0 0 auto');imp(right,'width','auto');imp(right,'height','44px');
  imp(right,'min-height','44px');imp(right,'flex','0 0 auto');imp(right,'order','3')}
 head.querySelectorAll('.tb-sections-right .view-select').forEach(function(s){
  imp(s,'width','96px');imp(s,'min-width','96px');imp(s,'max-width','96px');
  imp(s,'height','44px');imp(s,'min-height','44px');imp(s,'max-height','44px');imp(s,'flex','0 0 96px')});
 var qn=head.querySelector('.q-no');if(qn){imp(qn,'display','flex');imp(qn,'align-items','center');imp(qn,'min-height','44px');imp(qn,'order','1')}
 var meta=head.querySelector('.q-head-meta');if(meta){imp(meta,'display','flex');imp(meta,'align-items','center');imp(meta,'min-height','44px');imp(meta,'order','2')}
 var tools=head.querySelector('.q-tools');
 if(tools){imp(tools,'display','flex');imp(tools,'flex','1 1 100%');imp(tools,'width','100%');
  imp(tools,'order','99');imp(tools,'margin','0');imp(tools,'height','44px');imp(tools,'min-height','44px');imp(tools,'gap','6px');
  tools.querySelectorAll('.tool-btn').forEach(function(t){imp(t,'flex','1 1 0');imp(t,'min-width','0');imp(t,'height','44px');imp(t,'min-height','44px')})}
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-e0415: strip jagah hamesha aarakshit, vikalp sthir, head tay unchai*/
(function(){window.__ere0415=(window.__ere0415||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 var q=pg.querySelector('.q-text');
 var more=q&&q.scrollHeight>q.clientHeight+8&&(q.scrollTop+q.clientHeight<q.scrollHeight-8);
 pg.querySelectorAll('.er0625-strip').forEach(function(e){
  imp(e,'display','none');imp(e,'visibility',more?'visible':'hidden');
  imp(e,'position','static');imp(e,'flex','0 0 22px');imp(e,'height','22px');
  imp(e,'min-height','22px');imp(e,'max-height','22px');imp(e,'margin','2px 0 4px');
  imp(e,'padding','0');imp(e,'line-height','22px');imp(e,'box-sizing','border-box');imp(e,'clear','both')});
 if(pg.querySelector('.sol-body'))return;
 var stem=pg.querySelector('.er-stem');if(stem){imp(stem,'height','auto');imp(stem,'min-height','0');imp(stem,'max-height','clamp(102px,calc(100dvh - 596px),156px)');imp(stem,'flex','0 1 auto');imp(stem,'overflow','hidden')}
 if(q){imp(q,'height','153px');imp(q,'min-height','153px');imp(q,'max-height','153px')}
 pg.querySelectorAll('.opt-row').forEach(function(r){imp(r,'min-height','60px')});
 var orows=pg.querySelector('.opt-rows');if(orows){imp(orows,'margin-top','4px');imp(orows,'flex','0 1 auto');imp(orows,'min-height','0');imp(orows,'overflow-y','auto');imp(orows,'overscroll-behavior','contain');imp(orows,'padding-bottom','4px');
  var ft=pg.querySelector('.player-footer');var ftTop=ft?ft.getBoundingClientRect().bottom-55:window.innerHeight-55;
  var avail=Math.max(132,Math.floor(ftTop-orows.getBoundingClientRect().top-6));
  imp(orows,'max-height',avail+'px')}
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
try{new MutationObserver(function(){fix()}).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0525: header ek pankti, dohra bhasha pill band, search filter ek pankti, aur-test button neeche, strip tap*/
(function(){window.__erf0525=(window.__erf0525||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(tb){
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');
 imp(tb,'column-gap','4px');imp(tb,'row-gap','6px');imp(tb,'height','auto');imp(tb,'padding','4px 6px 6px');
 var brand=tb.querySelector('.topbar-brand');
 if(brand){imp(brand,'flex','0 1 auto');imp(brand,'width','auto');imp(brand,'max-width','96px');imp(brand,'min-width','0');imp(brand,'order','1');imp(brand,'position','static');imp(brand,'overflow','visible')}
 var menu=tb.querySelector('.icon-btn');if(menu){imp(menu,'flex','0 0 40px');imp(menu,'width','40px');imp(menu,'order','1');imp(menu,'position','static')}
 tb.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'flex','0 0 38px');imp(e,'width','38px');imp(e,'min-width','38px')});
 tb.querySelectorAll('.er-dots-wrap,.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 40px');imp(e,'width','40px')});
 tb.querySelectorAll('.lang-wrap .er-m0110-lp').forEach(function(e){imp(e,'padding','0 4px');imp(e,'font-size','11.5px')});
 var icons=tb.querySelector('.top-icons');
 if(icons){imp(icons,'flex','0 0 auto');imp(icons,'width','auto');imp(icons,'order','3');imp(icons,'position','static');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'align-items','center');imp(icons,'gap','4px');imp(icons,'transform','none');imp(icons,'top','auto');imp(icons,'left','auto');imp(icons,'right','auto');imp(icons,'float','none')}
 var search=tb.querySelector('.header-search');
 if(search){imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'max-width','100%');imp(search,'order','4');imp(search,'position','relative');imp(search,'margin','0')}
 var lw=tb.querySelector('.lang-wrap');if(lw){imp(lw,'display','block');lw.querySelectorAll('button').forEach(function(e){imp(e,'display','flex')});lw.querySelectorAll('span').forEach(function(e){imp(e,'display','inline-flex')})}
 tb.querySelectorAll('.er-ui-lang').forEach(function(e){imp(e,'display',lw?'none':'flex');imp(e,'flex','0 0 auto');imp(e,'align-items','center')});
});
document.querySelectorAll('.er-sf').forEach(function(sf){
 if(!sf.dataset.erf0525seen)sf.dataset.erf0525seen=getComputedStyle(sf).display==='none'?'hidden':'open';
 if(sf.dataset.erf0525seen==='hidden')return;
 imp(sf,'display','flex');imp(sf,'flex-wrap','nowrap');imp(sf,'overflow-x','auto');imp(sf,'overflow-y','hidden');
 imp(sf,'gap','6px');imp(sf,'max-height','58px');imp(sf,'scrollbar-width','none');
 sf.querySelectorAll(':scope>*').forEach(function(c){imp(c,'flex','0 0 auto')});
});
if(document.querySelector('.er-sf'))document.querySelectorAll('button').forEach(function(btn){
 if(/^(फ़िल्टर|Filter)\s*[▾▼]?$/.test(btn.textContent.trim()))imp(btn,'display','none')});
document.querySelectorAll('button.btn-primary').forEach(function(btn){
 if(!/और टेस्ट दिखाओ|Show more tests/.test(btn.textContent))return;
 imp(btn,'position','static');imp(btn,'transform','none');imp(btn,'margin','14px auto 18px');imp(btn,'display','block');
 imp(btn,'order','99');
 var block=btn.closest('main')||btn.closest('.exam-block,.cat-block,section')||btn.parentElement;
 if(block&&btn.dataset.erf0525!=='1'&&block.lastElementChild!==btn){block.appendChild(btn);btn.dataset.erf0525='1'}
});
document.querySelectorAll('.player-page').forEach(function(pg){if(!pg.offsetParent&&getComputedStyle(pg).position!=='fixed')return;
 var q=pg.querySelector('.q-text');if(!q)return;
 var overflow=q.scrollHeight>q.clientHeight+8;
 var atBottom=q.scrollTop+q.clientHeight>=q.scrollHeight-8;
 pg.querySelectorAll('.er0625-strip').forEach(function(st){imp(st,'display','none')});
 var orows=pg.querySelector('.opt-rows');
 if(orows&&!pg.querySelector('.er-f0525-strip')){
  var ns=document.createElement('div');ns.className='er-f0525-strip';ns.setAttribute('role','button');
  ns.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
   var qq=pg.querySelector('.q-text');if(!qq)return;
   if(qq.scrollTop+qq.clientHeight>=qq.scrollHeight-8)qq.scrollTo({top:0,behavior:'smooth'});
   else qq.scrollBy({top:Math.round(qq.clientHeight*0.8),behavior:'smooth'});});
  orows.parentElement.insertBefore(ns,orows);
 }
 pg.querySelectorAll('.er-f0525-strip').forEach(function(st){
  imp(st,'display','block');imp(st,'visibility',overflow?'visible':'hidden');
  imp(st,'height','26px');imp(st,'min-height','26px');imp(st,'max-height','26px');imp(st,'flex','0 0 26px');
  imp(st,'line-height','26px');imp(st,'font-size','13px');imp(st,'font-weight','700');
  imp(st,'color','#7a2e00');imp(st,'background','#ffd9a8');imp(st,'border-radius','999px');imp(st,'cursor','pointer');
  var label=atBottom&&overflow?'सवाल का पहला हिस्सा ↑':'सवाल का बाकी हिस्सा ↓';
  if(st.textContent.trim()!==label)st.textContent=label;
  if(st.dataset.erf0525!=='1'){st.dataset.erf0525='1';st.setAttribute('role','button');
   st.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
    var qq=pg.querySelector('.q-text');if(!qq)return;
    if(qq.scrollTop+qq.clientHeight>=qq.scrollHeight-8)qq.scrollTo({top:0,behavior:'smooth'});
    else qq.scrollBy({top:Math.round(qq.clientHeight*0.8),behavior:'smooth'});});}
 });
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0600: bhasha pill sthir ek hi, PYQ banner padding, Instructions Mode upar + Begin chhota, kuch dhaka nahi*/
(function(){window.__erf0600=(window.__erf0600||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.topbar-in').forEach(function(tb){
 var lw=tb.querySelector('.lang-wrap');
 if(lw){imp(lw,'display','inline-flex');imp(lw,'visibility','visible');imp(lw,'opacity','1');imp(lw,'flex','0 0 auto');imp(lw,'min-width','78px');imp(lw,'align-items','center')}
 tb.querySelectorAll('.er-ui-lang').forEach(function(e){imp(e,'display','none')});
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');imp(tb,'column-gap','4px');imp(tb,'row-gap','6px');
 var brand=tb.querySelector('.topbar-brand');if(brand){imp(brand,'order','1');imp(brand,'flex','0 1 auto');imp(brand,'max-width','96px');imp(brand,'position','static')}
 var menu=tb.querySelector('.icon-btn');if(menu){imp(menu,'order','1');imp(menu,'flex','0 0 40px');imp(menu,'width','40px');imp(menu,'position','static')}
 var icons=tb.querySelector('.top-icons');if(icons){imp(icons,'order','3');imp(icons,'flex','0 0 auto');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'align-items','center');imp(icons,'gap','4px');imp(icons,'position','static');imp(icons,'transform','none')}
 var search=tb.querySelector('.header-search');if(search){imp(search,'order','4');imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'position','relative');imp(search,'margin','0')}
});
document.querySelectorAll('.er-pyq-band').forEach(function(b){
 imp(b,'padding','12px 16px');imp(b,'box-sizing','border-box');imp(b,'overflow','visible');
 b.querySelectorAll('.er-pyq-band-text').forEach(function(t){imp(t,'padding-left','2px');imp(t,'overflow','visible')});
 b.querySelectorAll('h2,p').forEach(function(t){imp(t,'margin-left','0');imp(t,'padding-left','0');imp(t,'text-indent','0');imp(t,'letter-spacing','normal');imp(t,'overflow','visible')});
});
document.querySelectorAll('.instr-page').forEach(function(pg){
 pg.querySelectorAll('.instr-col > *,#instr-main > *').forEach(function(e){imp(e,'margin-top','0');imp(e,'margin-bottom','6px')});
 pg.querySelectorAll('.instr-notes').forEach(function(e){imp(e,'padding','6px 8px')});
 pg.querySelectorAll('.instr-title').forEach(function(e){imp(e,'font-size','19px');imp(e,'line-height','1.28');imp(e,'margin','4px 0 2px')});
 pg.querySelectorAll('.instr-sub,.instr-sec-line').forEach(function(e){imp(e,'font-size','13px');imp(e,'line-height','1.35');imp(e,'margin','0 0 4px')});
 pg.querySelectorAll('.er1610-chip').forEach(function(e){imp(e,'min-height','36px');imp(e,'height','36px');imp(e,'font-size','13px')});
 pg.querySelectorAll('.instr-lang-select').forEach(function(e){imp(e,'min-height','48px');imp(e,'height','48px')});
 pg.querySelectorAll('.instr-notes,.instr-notes p').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'line-height','1.3');imp(e,'margin','0 0 6px')});
 pg.querySelectorAll('.er1300-mode-head').forEach(function(e){imp(e,'font-size','15px');imp(e,'margin','6px 0 4px')});
 pg.querySelectorAll('.mode-row').forEach(function(e){imp(e,'display','grid');imp(e,'grid-template-columns','1fr 1fr');imp(e,'gap','6px');imp(e,'margin','0 0 8px')});
 pg.querySelectorAll('.mode-card').forEach(function(e){imp(e,'min-height','56px');imp(e,'padding','5px 8px');imp(e,'gap','2px')});
 pg.querySelectorAll('.mode-card b,.mode-card strong').forEach(function(e){imp(e,'font-size','13.5px');imp(e,'line-height','1.22')});
 pg.querySelectorAll('.mode-card span,.mode-card small,.mode-card p').forEach(function(e){imp(e,'font-size','11px');imp(e,'line-height','1.2')});
 pg.querySelectorAll('#ready-begin').forEach(function(e){imp(e,'min-height','52px');imp(e,'height','52px');imp(e,'font-size','16px')});
 pg.querySelectorAll('.declare-box').forEach(function(e){imp(e,'min-height','44px');imp(e,'margin','0 0 6px')});
 var mh=pg.querySelector('.er1300-mode-head'),mr=pg.querySelector('.mode-row');
 if(mh&&mr&&mh.parentElement){var mp=mh.parentElement;imp(mp,'display','flex');imp(mp,'flex-direction','column');imp(mh,'order','10');imp(mr,'order','11');
  mp.querySelectorAll(':scope > .instr-panel').forEach(function(p){if(!p.classList.contains('er0540-declare'))imp(p,'order','20')});
  mp.querySelectorAll(':scope > .er-off-panel').forEach(function(p){imp(p,'order','30')});}
 var dec=pg.querySelector('.er0540-declare');
 if(dec){imp(dec,'padding','8px 10px');imp(dec,'left','8px');imp(dec,'right','8px');imp(dec,'width','auto');imp(dec,'box-sizing','border-box');dec.querySelectorAll('.er-ac0020-hint').forEach(function(h){imp(h,'display','none')})}
 var col=pg.querySelector('.instr-col');if(col)imp(col,'padding-bottom','168px');
});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);})();

;/*er-f0640: test poori chaudaai, tools sawal se alag, vikalp gap, footer safe*/
(function(){window.__erf0640=(window.__erf0640||0)+1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fix=function(){try{if(window.innerWidth>640)return;
document.querySelectorAll('.player-page').forEach(function(pg){
 imp(pg,'width','100%');imp(pg,'max-width','100%');imp(pg,'margin-left','0');imp(pg,'margin-right','0');imp(pg,'box-sizing','border-box');
 pg.querySelectorAll('.q-area').forEach(function(e){imp(e,'width','100%');imp(e,'max-width','100%');imp(e,'margin-left','0');imp(e,'margin-right','0');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.q-tools').forEach(function(e){imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'gap','6px');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'margin','4px 0 6px');imp(e,'position','relative');imp(e,'z-index','3');imp(e,'clear','both')});
 pg.querySelectorAll('.q-tools .tool-btn').forEach(function(e){imp(e,'flex','1 1 0');imp(e,'min-width','0');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'padding','0 4px');imp(e,'font-size','13.5px');imp(e,'white-space','nowrap')});
 pg.querySelectorAll('.er-stem').forEach(function(e){imp(e,'position','relative');imp(e,'z-index','1');imp(e,'margin-top','6px');imp(e,'max-height','clamp(102px,calc(100dvh - 596px),156px)');imp(e,'padding-top','2px');imp(e,'clear','both')});
 pg.querySelectorAll('.opt-row').forEach(function(e){imp(e,'margin','0 0 6px');imp(e,'min-height','54px');imp(e,'padding-top','6px');imp(e,'padding-bottom','6px');imp(e,'position','relative');imp(e,'transform','none');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.player-footer').forEach(function(e){imp(e,'padding-bottom','calc(8px + env(safe-area-inset-bottom))');imp(e,'box-sizing','border-box')});
 pg.querySelectorAll('.q-head-row').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'flex-wrap','wrap');imp(e,'overflow','visible')});
 pg.querySelectorAll('.opt-wrap').forEach(function(e){imp(e,'height','auto');imp(e,'min-height','70px');imp(e,'flex','0 0 auto')});
 pg.querySelectorAll('.opt-rows').forEach(function(e){imp(e,'height','auto');imp(e,'max-height','none');imp(e,'gap','0px')});
 var wr=document.querySelector('main.wrap');if(wr&&document.body.classList.contains('player'))imp(wr,'padding','0');
 pg.querySelectorAll('.player-footer button').forEach(function(e){imp(e,'min-height','48px');imp(e,'white-space','nowrap')});
});
var strips=[...document.querySelectorAll('.player-page *')].filter(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0});strips.forEach(function(e,i){var t=e;while(t.parentElement&&t.parentElement.children.length===1&&t.parentElement.className&&String(t.parentElement.className).indexOf('strip')>-1)t=t.parentElement;if(i<strips.length-1)imp(t,'display','none')});
}catch(x){}};
fix();[0,300,900,2000].forEach(function(d){setTimeout(fix,d)});setInterval(fix,400);
window.addEventListener('hashchange',fix);window.addEventListener('resize',fix);var last=0;var tick0640=function(t){if(t-last>200){last=t;fix()}requestAnimationFrame(tick0640)};requestAnimationFrame(tick0640);})();

;/*er-f0715: header sthir, lamba sawal jagah ke hisaab se, strip keval zarurat par*/
(function(){if(window.__erf0715)return;window.__erf0715=1;
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var fixHeader=function(){var tb=document.querySelector('.topbar-in');if(!tb)return;
 imp(tb,'display','flex');imp(tb,'flex-wrap','wrap');imp(tb,'align-items','center');imp(tb,'column-gap','2px');imp(tb,'padding-left','6px');imp(tb,'padding-right','6px');imp(tb,'row-gap','6px');imp(tb,'height','auto');imp(tb,'min-height','52px');imp(tb,'max-height','none');imp(tb,'box-sizing','border-box');imp(tb,'position','relative');
 var icon=tb.querySelector(':scope>.icon-btn'),brand=tb.querySelector(':scope>.brand'),icons=tb.querySelector(':scope>.top-icons'),search=tb.querySelector(':scope>.header-search');
 if(icon){imp(icon,'order','0');imp(icon,'flex','0 0 36px');imp(icon,'width','36px');imp(icon,'min-width','36px');imp(icon,'max-width','36px');imp(icon,'height','44px')}
 if(brand){imp(brand,'order','1');imp(brand,'flex','0 0 110px');imp(brand,'width','110px');imp(brand,'max-width','110px');imp(brand,'gap','3px');imp(brand,'font-size','15px');imp(brand,'padding','0 2px');imp(brand,'min-width','0');imp(brand,'height','44px');imp(brand,'overflow','hidden');imp(brand,'white-space','nowrap')}
 if(icons){imp(icons,'order','2');imp(icons,'flex','0 0 auto');imp(icons,'width','auto');imp(icons,'max-width','190px');imp(icons,'margin-left','auto');imp(icons,'display','flex');imp(icons,'flex-wrap','nowrap');imp(icons,'align-items','center');imp(icons,'gap','2px');imp(icons,'height','44px');imp(icons,'min-height','44px');imp(icons,'max-height','44px');imp(icons,'position','static')}
 if(search){imp(search,'display',document.querySelector('.instr-page,.player-page')?'none':'flex');imp(search,'order','3');imp(search,'flex','1 1 100%');imp(search,'width','100%');imp(search,'max-width','100%');imp(search,'box-sizing','border-box')}
 tb.querySelectorAll('.brand-mark').forEach(function(e){imp(e,'width','22px');imp(e,'height','22px');imp(e,'flex','0 0 22px')});
 tb.querySelectorAll('.brand-text').forEach(function(e){imp(e,'font-size','12.5px');imp(e,'letter-spacing','-.3px');imp(e,'white-space','nowrap')});
 tb.querySelectorAll('.er-login-btn').forEach(function(e){imp(e,'width','38px');imp(e,'min-width','38px');imp(e,'max-width','38px');imp(e,'flex','0 0 38px');imp(e,'height','44px');imp(e,'margin','0')});
 tb.querySelectorAll('input').forEach(function(e){imp(e,'text-align','left')});
 tb.querySelectorAll('.lang-wrap').forEach(function(e){imp(e,'flex','0 0 auto');imp(e,'max-width','80px');imp(e,'width','auto');imp(e,'height','44px');imp(e,'min-height','44px');imp(e,'max-height','44px');imp(e,'display','flex');imp(e,'flex-wrap','nowrap');imp(e,'align-items','center')});
 tb.querySelectorAll('.er-dots-btn').forEach(function(e){imp(e,'flex','0 0 36px');imp(e,'width','36px');imp(e,'min-width','36px');imp(e,'max-width','36px');imp(e,'height','44px');imp(e,'min-height','44px')});
};
var fixStem=function(){var pg=document.querySelector('.player-page');if(!pg)return;
 var stem=pg.querySelector('.er-stem');if(!stem)return;
 var opts=[...pg.querySelectorAll('.opt-row')].filter(function(e){return e.offsetParent});
 opts.forEach(function(e){imp(e,'min-height','58px');imp(e,'margin','0 0 8px');imp(e,'padding-top','7px');imp(e,'padding-bottom','7px');imp(e,'box-sizing','border-box')});
 var footer=pg.querySelector('.player-footer');
 var strip=[...pg.querySelectorAll('*')].find(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0});
 var stripBox=strip;while(stripBox&&stripBox.parentElement&&stripBox.parentElement.children.length===1&&String(stripBox.parentElement.className).indexOf('strip')>-1)stripBox=stripBox.parentElement;
 var lh=parseFloat(getComputedStyle(stem).lineHeight)||25.5;
 var stemTop=stem.getBoundingClientRect().top;
 var footerTop=footer?footer.getBoundingClientRect().top:window.innerHeight;
 var optsH=opts.reduce(function(a,e){return a+e.getBoundingClientRect().height+8},0);
 var stripH=stripBox?Math.max(stripBox.getBoundingClientRect().height,22)+12:0;
 var avail=footerTop-stemTop-optsH-stripH-14;
 var lines=Math.max(3,Math.min(6,Math.floor(avail/lh)));
 var target=Math.round(lines*lh+8);
 if(stem.scrollHeight<=target+4){imp(stem,'height','auto');imp(stem,'max-height','none');if(stripBox)imp(stripBox,'display','none')}
 else{imp(stem,'height',target+'px');imp(stem,'max-height',target+'px');if(stripBox)imp(stripBox,'display','')}
 imp(stem,'overflow-y','auto');
};
var busy=false,queued=false;
var fix=function(){if(window.innerWidth>640||busy)return;busy=true;try{fixHeader();fixStem()}catch(x){}busy=false};
var queue=function(){if(queued)return;queued=true;setTimeout(function(){queued=false;fix()},0);requestAnimationFrame(function(){fix()})};
fix();[0,200,600,1500].forEach(function(d){setTimeout(fix,d)});
setInterval(fix,400);
window.addEventListener('hashchange',queue);window.addEventListener('resize',queue);
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.nodeType===1&&(t.closest&&t.closest('.topbar-in,.player-page'))){queue();break}}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true})}catch(x){}
})();

;/*er-f0810: header/test geometry lock - purane fixer badlein to paint se pehle wapas pakka aakaar*/
(function(){if(window.__erf0810)return;window.__erf0810=1;
var MAP=new WeakMap();
try{var _sp=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(k,v,p){try{var m=MAP.get(this);if(m&&Object.prototype.hasOwnProperty.call(m,k))v=m[k]}catch(x){}return _sp.call(this,k,v,p)}}catch(x){}
var imp=function(e,k,v){try{if(e&&e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important')}catch(x){}};
var set=function(e,o){if(!e)return;try{var m=MAP.get(e.style)||{};for(var k in o)m[k]=o[k];MAP.set(e.style,m)}catch(x){}for(var k in o)imp(e,k,o[k])};
var fixHeader=function(){var tb=document.querySelector('.topbar-in');if(!tb)return;
 set(tb,{'display':'flex','flex-wrap':'wrap','align-items':'center','column-gap':'2px','row-gap':'6px','gap':'6px 2px','padding':'4px 6px 6px','margin':'0','height':'auto','min-height':'54px','max-height':'none','box-sizing':'border-box','position':'relative'});
 set(tb.querySelector(':scope>.icon-btn'),{'order':'0','flex':'0 0 36px','width':'36px','min-width':'36px','max-width':'36px','height':'44px','min-height':'44px'});
 set(tb.querySelector(':scope>.brand'),{'order':'1','flex':'0 0 118px','width':'118px','min-width':'0','max-width':'118px','height':'44px','overflow':'hidden','white-space':'nowrap','padding':'0 2px','gap':'3px','font-size':'15px','margin':'0'});
 set(tb.querySelector(':scope>.top-icons'),{'order':'2','flex':'0 0 auto','width':'auto','max-width':'190px','margin-left':'auto','display':'flex','flex-wrap':'nowrap','align-items':'center','gap':'2px','height':'44px','min-height':'44px','max-height':'44px','position':'static'});
 var search=tb.querySelector(':scope>.header-search');
 if(search)set(search,{'display':document.querySelector('.instr-page,.player-page')?'none':'flex','order':'10','flex':'1 1 100%','width':'100%','max-width':'100%','height':'40px','min-height':'40px','max-height':'40px','box-sizing':'border-box','margin':'0'});
 tb.querySelectorAll('.brand-mark').forEach(function(e){set(e,{'width':'22px','height':'22px','flex':'0 0 22px'})});
 tb.querySelectorAll('.brand-text').forEach(function(e){set(e,{'font-size':'12.5px','letter-spacing':'-.3px','white-space':'nowrap'})});
 tb.querySelectorAll('.lang-wrap').forEach(function(e){set(e,{'order':'3','flex':'0 0 80px','width':'80px','min-width':'80px','max-width':'80px','height':'44px','min-height':'44px','max-height':'44px','display':'flex','flex-wrap':'nowrap','align-items':'center','margin':'0'})});
 tb.querySelectorAll('.er-login-btn').forEach(function(e){set(e,{'order':'4','flex':'0 0 38px','width':'38px','min-width':'38px','max-width':'38px','height':'44px','min-height':'44px','margin':'0'})});
 tb.querySelectorAll('.er-dots-wrap').forEach(function(e){set(e,{'order':'5','flex':'0 0 40px','width':'40px','min-width':'40px','max-width':'40px','height':'44px','min-height':'44px','margin':'0'})});
 tb.querySelectorAll('.er-dots-btn').forEach(function(e){set(e,{'flex':'0 0 40px','width':'40px','min-width':'40px','max-width':'40px','height':'44px','min-height':'44px'})});
 tb.querySelectorAll('input').forEach(function(e){imp(e,'text-align','left')});
};
var stemKey='',stemH='',stemMax='',stripEl=null,stripDisp='';
var fixTest=function(force){var pg=document.querySelector('.player-page');if(!pg)return;
 var opts=pg.querySelectorAll('.opt-row');
 opts.forEach(function(e){if(e.offsetParent)set(e,{'min-height':'58px','margin':'0 0 8px','padding-top':'7px','padding-bottom':'7px','box-sizing':'border-box'})});
 var stem=pg.querySelector('.er-stem');if(!stem)return;
 var key=stem.textContent.length+'|'+window.innerWidth+'x'+window.innerHeight+'|'+opts.length;
 if(force||key!==stemKey){stemKey=key;
  var vis=[...opts].filter(function(e){return e.offsetParent});
  var footer=pg.querySelector('.player-footer');
  stripEl=[...pg.querySelectorAll('*')].find(function(e){return e.children.length===0&&(e.textContent||'').trim().indexOf('सवाल का बाकी हिस्सा')===0})||null;
  while(stripEl&&stripEl.parentElement&&stripEl.parentElement.children.length===1&&String(stripEl.parentElement.className).indexOf('strip')>-1)stripEl=stripEl.parentElement;
  var lh=parseFloat(getComputedStyle(stem).lineHeight)||25.5;
  var footerTop=footer?footer.getBoundingClientRect().top:window.innerHeight;
  var optsH=vis.reduce(function(a,e){return a+e.getBoundingClientRect().height+8},0);
  var stripH=stripEl?Math.max(stripEl.getBoundingClientRect().height,22)+12:0;
  var avail=footerTop-stem.getBoundingClientRect().top-optsH-stripH-14;
  var lines=Math.max(3,Math.min(6,Math.floor(avail/lh)));
  var target=Math.round(lines*lh+8);
  if(stem.scrollHeight<=target+4){stemH='auto';stemMax='none';stripDisp='none'}
  else{stemH=target+'px';stemMax=target+'px';stripDisp=''}
 }
 set(stem,{'height':stemH,'max-height':stemMax,'overflow-y':'auto'});
 if(stripEl&&stripEl.isConnected)imp(stripEl,'display',stripDisp);
};
var busy=false;
var fix=function(force){if(window.innerWidth>640||busy)return;busy=true;try{fixHeader();fixTest(force)}catch(x){}busy=false};
fix(true);[0,200,600,1500].forEach(function(d){setTimeout(function(){fix(true)},d)});
setInterval(fix,400);
window.addEventListener('hashchange',function(){stemKey='';setTimeout(function(){fix(true)},50)});
window.addEventListener('resize',function(){stemKey='';fix(true)});
try{new MutationObserver(function(ms){if(busy||window.innerWidth>640)return;for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.nodeType===1&&t.closest&&t.closest('.topbar-in,.player-page')){fix(false);break}}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['style','class'],childList:true})}catch(x){}
})();
