/* ExamRankers colour tint (13 Dec 2026).
   Padhne ki suvidha mein chuna gaya opt-in rang-patti overlay:
   safed page ki chamak kam karke aankhon par zor ghataata hai
   (cream / gulabi / hara / neela). Sirf tab load hota hai jab
   user ise chalu kare ya saved pasand ho; aam pehle page par
   iska code download nahi hota. Overlay click/touch/keyboard
   kabhi nahi rokta (pointer-events:none), isliye test ke
   button aur option hamesha kaam karte hain. Koi popup nahi. */
window.__erColorTint = 1;
(function () {
  var COLORS = ["", "rgba(255,214,120,.20)", "rgba(255,160,190,.18)",
    "rgba(140,230,180,.17)", "rgba(130,180,255,.18)"];
  var root = null, current = 0;
  function prefTint() {
    try {
      var v = JSON.parse(localStorage.getItem("erA11y") || "{}");
      return (v.tint >= 1 && v.tint <= 4) ? v.tint : 0;
    } catch (e) { return 0; }
  }
  function ensure() {
    if (root) return;
    root = document.createElement("div");
    root.className = "er-color-tint";
    root.id = "er-color-tint";
    root.setAttribute("aria-hidden", "true");
    root.style.cssText = "position:fixed;inset:0;z-index:10040;" +
      "pointer-events:none";
    document.body.appendChild(root);
  }
  function apply(tint) {
    current = typeof tint === "number" ? tint : prefTint();
    if (current < 0 || current > 4) current = 0;
    document.documentElement.classList.toggle(
      "er-a11y-tint", current > 0);
    if (!current) {
      if (root) root.hidden = true;
      return 0;
    }
    ensure();
    root.hidden = false;
    root.style.background = COLORS[current];
    root.setAttribute("data-tint", String(current));
    return current;
  }
  window.erColorTintApply = apply;
  window.addEventListener("storage", function (ev) {
    if (ev.key === "erA11y") apply();
  });
  apply();
})();
