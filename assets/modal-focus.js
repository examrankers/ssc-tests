/* Modal focus (13 Dec 2026, lazy file): har modal (submit/pause/analytics/
   report/login/summary/flashcard/figure zoom) khulte hi focus
   surakshit jagah (submit/pause-confirm par Cancel pehle), Tab
   andar hi ghoome, peeche scroll band, band par focus kholne wale
   button par wapas (rerender ke baad usi id par). */
(function(){if(window.__erModalFocus)return;window.__erModalFocus=1;
var SEL=".modal-overlay:not([hidden]),.er-img-zoom,.er-a11y-back,.er-keys-ov";
var SAFE={"submit-modal":"#btn-submit-cancel","pause-confirm-modal":"#btn-pause-cancel",
"pause-modal":"#btn-resume","analytics-modal":"#analytics-close",
"test-report-modal":"#test-report-reason","report-modal":"#report-reason",
"er-login-modal":"#er-google-btn","er-a11y-back":"#er-a11y-close"};
var seed=window.__erModalSeed||{};
var cur=null,retEl=null,retId="",prevOv=(seed.prevOv===undefined?null:seed.prevOv),queued=false,lastOut=seed.lastOut||null;
function focusables(m){var els=m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'),out=[],i,el,st;
for(i=0;i<els.length;i++){el=els[i];if(el.hidden||el.closest("[hidden]"))continue;
st=window.getComputedStyle?getComputedStyle(el):null;
if(st&&(st.display==="none"||st.visibility==="hidden"))continue;out.push(el);}return out;}
function target(m){var s=SAFE[m.id]&&m.querySelector(SAFE[m.id]);if(s)return s;
var list=focusables(m),i,el;
for(i=0;i<list.length;i++){el=list[i];
if(el.tagName==="SELECT"||el.tagName==="TEXTAREA"||(el.tagName==="INPUT"&&el.type!=="checkbox"&&el.type!=="radio"))return el;}
for(i=0;i<list.length;i++){el=list[i];
if(/cancel|close|बंद|हो गया|✕/.test((el.id+" "+(el.textContent||"")).toLowerCase()))return el;}
return list[0]||null;}
function focusIt(el){if(!el)return;try{el.focus({preventScroll:true});}catch(e){el.focus();}}
function lock(on){if(!document.body)return;
if(on){if(prevOv===null){prevOv=document.body.style.overflow||"";document.body.style.overflow="hidden";}}
else if(prevOv!==null){document.body.style.overflow=prevOv;prevOv=null;}}
function sync(){queued=false;var m=document.querySelector(SEL);
if(m===cur)return;
if(m){if(!cur){var ae=document.activeElement;
retEl=(ae&&ae!==document.body&&!m.contains(ae))?ae:
((lastOut&&lastOut.isConnected&&!m.contains(lastOut))?lastOut:null);
retId=retEl&&retEl.id?retEl.id:"";}
cur=m;lock(true);
var tg=target(m);
if(tg&&(SAFE[m.id]||!m.contains(document.activeElement)))focusIt(tg);return;}
var prev=cur;cur=null;lock(false);var ae2=document.activeElement;
if(ae2&&ae2!==document.body&&ae2.isConnected&&!(prev&&prev.contains(ae2))){retEl=null;retId="";return;}
var back=(retEl&&retEl.isConnected)?retEl:(retId?document.getElementById(retId):null);
retEl=null;retId="";if(back&&!back.hidden)focusIt(back);}
function queue(){if(queued)return;queued=true;
if(window.requestAnimationFrame)requestAnimationFrame(sync);else setTimeout(sync,0);}
function noteOut(e){var t=e.target;if(!t||!t.closest)return;
if(t.closest(SEL))return;
var el=t.closest("button,a[href],input,select,textarea,[tabindex]");
if(el)lastOut=el;}
document.addEventListener("focusin",noteOut,true);
document.addEventListener("click",noteOut,true);
document.addEventListener("keydown",function(e){
if(e.key!=="Tab"||!cur||!cur.isConnected||cur.hidden)return;
var list=focusables(cur);if(!list.length){e.preventDefault();return;}
var first=list[0],last=list[list.length-1],ae=document.activeElement;
if(e.shiftKey&&(ae===first||!cur.contains(ae))){e.preventDefault();last.focus();}
else if(!e.shiftKey&&(ae===last||!cur.contains(ae))){e.preventDefault();first.focus();}},true);
new MutationObserver(queue).observe(document.documentElement,
{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
queue();})();
