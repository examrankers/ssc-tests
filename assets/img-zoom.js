/* Figure zoom (13 Dec 2026, lazy file): figure par tap/click
   se badi image. extras.js ka loader pehli click par is file
   ko load karke wahi click dobara chalata hai. */
(function(){if(window.__erImgZoom)return;window.__erImgZoom=1;
document.addEventListener("click",function(e){var t=e.target;
if(!t||!t.classList||!(t.classList.contains("q-fig")||t.classList.contains("opt-img")))return;
e.preventDefault();e.stopPropagation();
var o=document.createElement("div");o.className="er-img-zoom";
o.setAttribute("role","dialog");o.setAttribute("aria-label",t.alt||"आकृति");
var im=document.createElement("img");im.src=t.currentSrc||t.src;im.alt=t.alt||"";
var b=document.createElement("button");b.type="button";
b.className="er-img-zoom-close";b.textContent="✕";
b.setAttribute("aria-label","बंद करो");
o.appendChild(im);o.appendChild(b);
function close(){o.remove();document.removeEventListener("keydown",kd);}
function kd(ev){if(ev.key==="Escape")close();}
o.addEventListener("click",close);
document.addEventListener("keydown",kd);
document.body.appendChild(o);},true);})();
/* loader ki roki hui pehli click replay karo */
(function(){var t=window.__erZoomSeed;window.__erZoomSeed=null;
if(t&&document.contains(t))t.dispatchEvent(
new MouseEvent("click",{bubbles:true,cancelable:true}));})();
