/* ExamRankers keyboard layer (13 Dec 2026): Ctrl/Cmd+K ya /
   dabane par khoj box par focus, ? dabane par shortcut madad.
   Sirf pehli shortcut kunji par assets/extras.js ke loader se
   load hota hai; baaki page ise download/parse nahi karte. */
/* Keyboard layer (13 Dec 2026): Ctrl/Cmd+K ya / dabane par khoj
   box par focus, ? dabane par shortcut madad. Test chalte samay
   (player/instructions) aur type karte samay band — test ke apne
   shortcut (1-5, N, P, M, X) bilkul waise hi chalte hain.
   Madad Hindi/English mode ke hisaab se khulti hai. */
(function () {
  if (window.__erKeys) return; window.__erKeys = 1;
  __erExtrasStyle("er-keys-css",
    ".er-keys-ov{position:fixed;inset:0;z-index:1300;background:rgba(8,18,38,.55);" +
    "display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".er-keys-card{background:var(--surface,#fff);color:var(--ink,#141a24);" +
    "border-radius:18px;max-width:min(94vw,460px);width:100%;max-height:88dvh;" +
    "overflow:auto;padding:20px 22px;box-shadow:0 18px 50px rgba(10,25,47,.35)}" +
    ".er-keys-card h2{margin:0 36px 12px 0;font-size:20px}" +
    ".er-keys-card table{width:100%;border-collapse:collapse;font-size:14.5px}" +
    ".er-keys-card td{padding:7px 4px;border-top:1px solid var(--line,#d7dee8);vertical-align:top}" +
    ".er-keys-card td:first-child{white-space:nowrap;width:38%}" +
    ".er-keys-card kbd{display:inline-block;border:1.5px solid var(--line,#d7dee8);" +
    "border-bottom-width:3px;border-radius:7px;padding:1px 7px;margin:1px 2px;" +
    "font:inherit;font-size:13px;font-weight:700;background:var(--surface-2,#f2f5f9)}" +
    ".er-keys-x{float:right;border:0;background:transparent;font-size:18px;" +
    "cursor:pointer;color:var(--muted,#5b6b7f);padding:6px 8px;border-radius:8px}" +
    "@media print{.er-keys-ov{display:none!important}}");
  function en() { return window.erUiLangPref === "en"; }
  function typing(t) {
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
      t.tagName === "SELECT" || t.isContentEditable);
  }
  function busy() {
    return document.querySelector(".player-page,.instr-page") ||
      document.querySelector(".modal-overlay:not([hidden])") ||
      document.querySelector(".er-img-zoom");
  }
  function focusSearch() {
    var hero = document.getElementById("er-hero-search");
    var head = document.getElementById("header-search");
    var box = (hero && hero.offsetParent !== null) ? hero : head;
    if (!box) return false;
    box.focus();
    try { box.select(); } catch (e) {}
    return true;
  }
  var lastFocus = null;
  function closeHelp() {
    var ov = document.getElementById("er-keys-help");
    if (ov) ov.remove();
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus(); } catch (e) {}
    }
    lastFocus = null;
  }
  function openHelp() {
    if (document.getElementById("er-keys-help")) { closeHelp(); return; }
    lastFocus = document.activeElement;
    var rows = en() ? [
      ["<kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>/</kbd>", "Search tests"],
      ["<kbd>?</kbd>", "This help"],
      ["<kbd>Esc</kbd>", "Close dialog / menu"],
      ["<kbd>1</kbd>–<kbd>5</kbd> / <kbd>A</kbd>–<kbd>E</kbd>", "Choose option (in test)"],
      ["<kbd>N</kbd> / <kbd>→</kbd>", "Next question (in test)"],
      ["<kbd>P</kbd> / <kbd>←</kbd>", "Previous question (in test)"],
      ["<kbd>M</kbd>", "Mark for review (in test)"],
      ["<kbd>X</kbd>", "Clear answer (in test)"],
      ["<kbd>Home</kbd> / <kbd>End</kbd>", "First / last question (in test)"],
      ["<kbd>+</kbd> / <kbd>-</kbd>", "Question font size (in test)"]
    ] : [
      ["<kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>/</kbd>", "टेस्ट खोजें"],
      ["<kbd>?</kbd>", "यह मदद"],
      ["<kbd>Esc</kbd>", "संवाद / मेनू बंद करें"],
      ["<kbd>1</kbd>–<kbd>5</kbd> / <kbd>A</kbd>–<kbd>E</kbd>", "विकल्प चुनें (टेस्ट में)"],
      ["<kbd>N</kbd> / <kbd>→</kbd>", "अगला सवाल (टेस्ट में)"],
      ["<kbd>P</kbd> / <kbd>←</kbd>", "पिछला सवाल (टेस्ट में)"],
      ["<kbd>M</kbd>", "समीक्षा के लिए चिह्नित करें (टेस्ट में)"],
      ["<kbd>X</kbd>", "उत्तर साफ़ करें (टेस्ट में)"],
      ["<kbd>Home</kbd> / <kbd>End</kbd>", "पहला / आख़िरी सवाल (टेस्ट में)"],
      ["<kbd>+</kbd> / <kbd>-</kbd>", "सवाल के अक्षर का आकार (टेस्ट में)"]
    ];
    var ov = document.createElement("div");
    ov.className = "er-keys-ov"; ov.id = "er-keys-help";
    var title = en() ? "Keyboard Shortcuts" : "कीबोर्ड शॉर्टकट";
    ov.innerHTML = '<div class="er-keys-card" role="dialog" aria-modal="true" ' +
      'aria-label="' + title + '">' +
      '<button type="button" class="er-keys-x" aria-label="' +
      (en() ? "Close" : "बंद करें") + '">✕</button>' +
      "<h2>" + title + "</h2><table>" +
      rows.map(function (r) {
        return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>";
      }).join("") + "</table></div>";
    ov.addEventListener("click", function (e) {
      if (e.target === ov || e.target.closest(".er-keys-x")) closeHelp();
    });
    document.body.appendChild(ov);
    var x = ov.querySelector(".er-keys-x");
    if (x) x.focus();
  }
  window.__erKeysAction = function (a) {
    if (a === "search") focusSearch();
    else if (a === "help") openHelp();
  };
  document.addEventListener("keydown", function (e) {
    var help = document.getElementById("er-keys-help");
    if (help) {
      if (e.key === "Escape") { e.preventDefault(); closeHelp(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        var x = help.querySelector(".er-keys-x");
        if (x) x.focus();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey &&
        (e.key === "k" || e.key === "K")) {
      if (busy()) return;
      if (focusSearch()) e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing(e.target) || busy()) return;
    if (e.key === "/") {
      if (focusSearch()) e.preventDefault();
    } else if (e.key === "?") {
      e.preventDefault(); openHelp();
    }
  });
  function mark() {
    ["header-search", "er-hero-search"].forEach(function (id) {
      var b = document.getElementById(id);
      if (b && !b.getAttribute("aria-keyshortcuts")) {
        b.setAttribute("aria-keyshortcuts", "Control+K");
        b.title = en() ? "Search tests (Ctrl+K)" : "टेस्ट खोजें (Ctrl+K)";
      }
    });
  }
  mark();
  var markQueued = false;
  new MutationObserver(function () {
    if (markQueued) return; markQueued = true;
    requestAnimationFrame(function () { markQueued = false; mark(); });
  }).observe(document.documentElement,
    { childList: true, subtree: true });
})();

