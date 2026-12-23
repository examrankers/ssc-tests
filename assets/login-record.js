/* ExamRankers login record (12 Dec 2026).
   Login par naam/email/samaye Firebase (free) mein record hota hai,
   taaki admin ko pata chale site par kaun login hua.
   Setup 12 Dec 2026 ko poora ho gaya, config lag gayi hai:
   login par record banta hai. SDK sirf login/panel par lazy
   load hota hai, pehla page bhari nahi hota.
   List sirf admin email ko dikhti hai — asal rok Firestore rules
   mein hai, is file mein nahi. */
(function () {
  "use strict";
  var ER_FIREBASE_CONFIG = {
    apiKey: "AIzaSyDsfgLGrfX5cNwkSB0FKc960uWQU0GDV38",
    authDomain: "examrank-517209.firebaseapp.com",
    projectId: "examrank-517209",
    storageBucket: "examrank-517209.firebasestorage.app",
    messagingSenderId: "58868598197",
    appId: "1:58868598197:web:29ae397be44015f92385fc"
  };

  /* Admin email site par saaf nahi likha (17 Dec 2026): sirf uska
     SHA-256 hash hai, jaanch hash mila kar hoti hai. Ye privacy hai,
     asal suraksha Firebase login + Firestore rules hain. */
  var ER_ADMIN_HASH = "453e1fcbdf4cc397a7a11e7f88c0d6a1b2ffdde7f34489824424899cabcf4393";
  function erSha256(ascii) {
    function rr(v,a){return (v>>>a)|(v<<(32-a));}
    var maxWord=Math.pow(2,32), result="", words=[], bitLen=ascii.length*8;
    var hash=erSha256.h=erSha256.h||[], k=erSha256.k=erSha256.k||[];
    var primeCounter=k.length, isComposite={};
    for (var candidate=2; primeCounter<64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i=0;i<313;i+=candidate) isComposite[i]=candidate;
        hash[primeCounter]=(Math.pow(candidate,.5)*maxWord)|0;
        k[primeCounter++]=(Math.pow(candidate,1/3)*maxWord)|0;
      }
    }
    ascii+="\x80";
    while (ascii.length%64-56) ascii+="\x00";
    for (var i=0;i<ascii.length;i++) {
      var j=ascii.charCodeAt(i); if (j>>8) return "";
      words[i>>2]|=j<<((3-i)%4)*8;
    }
    words[words.length]=(bitLen/maxWord)|0;
    words[words.length]=bitLen;
    for (var j=0;j<words.length;) {
      var w=words.slice(j,j+=16), oldHash=hash;
      hash=hash.slice(0,8);
      for (var i=0;i<64;i++) {
        var w15=w[i-15], w2=w[i-2], a=hash[0], e=hash[4];
        var temp1=hash[7]
          +(rr(e,6)^rr(e,11)^rr(e,25))
          +((e&hash[5])^((~e)&hash[6]))+k[i]
          +(w[i]=(i<16)?w[i]:(w[i-16]
            +(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]
            +(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);
        var temp2=(rr(a,2)^rr(a,13)^rr(a,22))
          +((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
        hash=[(temp1+temp2)|0].concat(hash);
        hash[4]=(hash[4]+temp1)|0;
      }
      for (var i=0;i<8;i++) hash[i]=(hash[i]+oldHash[i])|0;
    }
    for (var i=0;i<8;i++) {
      for (var j=3;j+1;j--) {
        var b=(hash[i]>>(j*8))&255;
        result+=((b<16)?"0":"")+b.toString(16);
      }
    }
    return result;
  }
  window.erIsAdminEmail = function (email) {
    var em = String(email || "").trim().toLowerCase();
    return !!em && erSha256(em) === ER_ADMIN_HASH;
  };
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/";

  function configured() {
    return !!(ER_FIREBASE_CONFIG.apiKey && ER_FIREBASE_CONFIG.projectId &&
              ER_FIREBASE_CONFIG.authDomain && ER_FIREBASE_CONFIG.appId);
  }
  window.erLoginRecordConfigured = configured;
  /* Web config secret nahi hai; site-control halki REST jaanch
     ke liye istemal karta hai (SDK har page par nahi). */
  window.erFirebaseConfig = ER_FIREBASE_CONFIG;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.async = true;
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  var sdkPromise = null;
  function loadSdk() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = loadScript(SDK + "firebase-app-compat.js")
      .then(function () { return loadScript(SDK + "firebase-auth-compat.js"); })
      .then(function () { return loadScript(SDK + "firebase-firestore-compat.js"); })
      .then(function () {
        if (!firebase.apps.length) firebase.initializeApp(ER_FIREBASE_CONFIG);
        return firebase;
      });
    return sdkPromise;
  }
  window.erLoginRecordLoadSdk = loadSdk;

  /* Login screen par saaf notice — sirf tab jab record asal mein
     chalu ho, warna jhootha vaada nahi. */
  window.erLoginRecordNotice = function () {
    if (!configured()) return;
    var card = document.querySelector(".er-login-card");
    if (!card || document.getElementById("er-login-record-notice")) return;
    var en = window.erUiLangPref === "en";
    var p = document.createElement("p");
    p.id = "er-login-record-notice";
    p.style.cssText = "font-size:12px;line-height:1.5;opacity:.75;margin:10px 4px 0";
    p.textContent = en
      ? "When you log in, your name and email are recorded so the site admin can see who has logged in."
      : "लॉगिन करने पर आपका नाम और ईमेल रिकॉर्ड होता है, ताकि साइट के admin को पता चले कि कौन लॉगिन हुआ।";
    card.appendChild(p);
  };

  /* Google login ke baad bulaya jata hai. Access token se Firebase
     mein sign-in karke apna record likhta hai. Fail ho to chup —
     login/test kabhi nahi rukta. */

  function erWriteRecord(user, name, email) {
    var db = firebase.firestore();
    var ref = db.collection("users").doc(user.uid);
    var em = String(email || user.email || "").trim().toLowerCase();
    function blind() {
      var data = {
        name: name || user.displayName || "",
        email: em,
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
        loginCount: firebase.firestore.FieldValue.increment(1)
      };
      var key = "erFirstLoginDone:" + em, seen = false;
      try { seen = !!localStorage.getItem(key); } catch (e) {}
      if (!seen) {
        data.firstLogin = firebase.firestore.FieldValue.serverTimestamp();
      }
      return ref.set(data, { merge: true }).then(function () {
        try { localStorage.setItem(key, "1"); } catch (e) {}
      });
    }
    return ref.get().then(function (snap) {
      var data = {
        name: name || user.displayName || "",
        email: em,
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
        loginCount: firebase.firestore.FieldValue.increment(1)
      };
      if (!snap.exists) {
        data.firstLogin = firebase.firestore.FieldValue.serverTimestamp();
      }
      return ref.set(data, { merge: true });
    }).catch(function () { return blind(); });
  }

  window.erRecordLogin = function (profile, accessToken, report) {
    if (!configured() || !profile || !profile.email || !accessToken) {
      return report ? Promise.reject(new Error("not-configured")) : undefined;
    }
    return loadSdk().then(function (fb) {
      var cred = fb.auth.GoogleAuthProvider.credential(null, accessToken);
      return fb.auth().signInWithCredential(cred);
    }).then(function (res) {
      return erWriteRecord(res.user, profile.name, profile.email);
    }).catch(function (e) {
      /* record fail = site login phir bhi chale; panel maange to batao */
      if (report) throw e;
    });
  };

  /* Admin page ke liye list. Sirf admin email par; asal rok
     Firestore rules mein hai (dusra account list padh hi nahi sakta). */

  /* Email/password login (12 Dec 2026): Firebase Authentication.
     Form login modal mein yahin se judta hai — 30 page ke HTML
     chhoone ki zarurat nahi, SDK lazy load hota hai. */
  function erEmailText(en) {
    return en ? {
      or: "or", name: "Your name (for a new account)", email: "Email",
      pass: "Password", login: "Log in with Email", signup: "Create new account",
      forgot: "Forgot password?", wait: "Please wait…",
      need: "Enter your email and password.",
      short: "Password must be at least 6 characters.",
      wrong: "Email or password is wrong. Try again.",
      exists: "Account could not be created. If you already have an account, log in instead.",
      bademail: "This email does not look right.",
      disabled: "Email login is being switched on. Please log in with Google for now.",
      reset: "Password reset email sent. Check your inbox.",
      fail: "Login failed. Try again."
    } : {
      or: "या", name: "आपका नाम (नए account के लिए)", email: "Email",
      pass: "Password", login: "Email से Login करो", signup: "नया account बनाओ",
      forgot: "Password भूल गए?", wait: "रुको…",
      need: "Email और password दोनों लिखो।",
      short: "Password कम से कम 6 अक्षर का रखो।",
      wrong: "Email या password गलत है। फिर कोशिश करो।",
      exists: "Account नहीं बन पाया। पहले से account हो तो Login करो।",
      bademail: "Email सही नहीं लग रहा।",
      disabled: "Email login चालू हो रहा है। अभी Google से login करो।",
      reset: "Password बदलने का email भेज दिया। Inbox देखो।",
      fail: "Login नहीं हो पाया। फिर कोशिश करो।"
    };
  }
  function erEmailError(code, t) {
    if (code === "auth/operation-not-allowed") return t.disabled;
    if (code === "auth/email-already-in-use") return t.exists;
    if (code === "auth/invalid-email") return t.bademail;
    if (code === "auth/weak-password") return t.short;
    if (code === "auth/wrong-password" || code === "auth/user-not-found" ||
        code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") return t.wrong;
    return t.fail;
  }
  function erWriteUserRecord(user, name, email) {
    return erWriteRecord(user, name, email).catch(function () {});
  }
  window.erEmailLoginUI = function () {
    if (!configured()) return;
    var card = document.querySelector(".er-login-card");
    if (!card || document.getElementById("er-email-form")) return;
    var en = window.erUiLangPref === "en";
    var t = erEmailText(en);
    var box = document.createElement("div");
    box.id = "er-email-form";
    box.style.cssText = "margin-top:14px;text-align:left";
    var inp = "width:100%;box-sizing:border-box;padding:11px 12px;margin:5px 0;border:1px solid #c9c9d6;border-radius:10px;font-size:15px;background:transparent;color:inherit";
    box.innerHTML =
      '<div style="text-align:center;opacity:.65;font-size:13px;margin:2px 0 6px">— ' + t.or + ' —</div>' +
      '<input id="er-email-name" type="text" autocomplete="name" placeholder="' + t.name + '" style="' + inp + '">' +
      '<input id="er-email-email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="' + t.email + '" style="' + inp + '">' +
      '<input id="er-email-pass" type="password" autocomplete="current-password" placeholder="' + t.pass + '" style="' + inp + '">' +
      '<button id="er-email-login" type="button" style="width:100%;padding:12px;margin-top:7px;border:0;border-radius:10px;background:#4b3fd6;color:#fff;font-size:15px;font-weight:600;cursor:pointer">' + t.login + '</button>' +
      '<button id="er-email-signup" type="button" style="width:100%;padding:11px;margin-top:7px;border:1px solid #4b3fd6;border-radius:10px;background:transparent;color:inherit;font-size:15px;cursor:pointer">' + t.signup + '</button>' +
      '<button id="er-email-forgot" type="button" style="display:block;margin:8px auto 0;border:0;background:none;color:inherit;opacity:.75;font-size:13px;cursor:pointer;text-decoration:underline">' + t.forgot + '</button>';
    var err = document.getElementById("er-login-error");
    if (err && err.parentNode === card) card.insertBefore(box, err);
    else card.appendChild(box);
    function showErr(msg) {
      var e = document.getElementById("er-login-error");
      if (e) { e.textContent = msg; e.hidden = false; }
    }
    function vals() {
      return {
        name: (document.getElementById("er-email-name").value || "").trim(),
        email: (document.getElementById("er-email-email").value || "").trim(),
        pass: document.getElementById("er-email-pass").value || ""
      };
    }
    function busy(on) {
      ["er-email-login", "er-email-signup", "er-email-forgot"].forEach(function (id) {
        var b = document.getElementById(id); if (b) b.disabled = on;
      });
      var b = document.getElementById("er-email-login");
      if (b) b.textContent = on ? t.wait : t.login;
    }
    function done(user, name) {
      /* Record likhkar hi login poora karo (18 Dec 2026): pehle
         record peeche chalta tha, tab band/navigation par kho
         sakta tha. 5 second se zyada login nahi rukega. */
      busy(true);
      var write = erWriteRecord(user, name, user.email).catch(function () {});
      var wait = new Promise(function (r) { setTimeout(r, 5000); });
      Promise.race([write, wait]).then(function () {
        busy(false);
        if (window.erCompleteExternalLogin) {
          window.erCompleteExternalLogin({ name: name || user.displayName || user.email, email: user.email, picture: user.photoURL || "" });
        }
      });
    }
    document.getElementById("er-email-login").addEventListener("click", function () {
      var v = vals();
      if (!v.email || !v.pass) { showErr(t.need); return; }
      busy(true);
      loadSdk().then(function (fb) {
        return fb.auth().signInWithEmailAndPassword(v.email, v.pass);
      }).then(function (res) { busy(false); done(res.user, v.name); })
        .catch(function (e) { busy(false); showErr(erEmailError(e && e.code, t)); });
    });
    document.getElementById("er-email-signup").addEventListener("click", function () {
      var v = vals();
      if (!v.email || !v.pass) { showErr(t.need); return; }
      if (v.pass.length < 6) { showErr(t.short); return; }
      busy(true);
      loadSdk().then(function (fb) {
        return fb.auth().createUserWithEmailAndPassword(v.email, v.pass);
      }).then(function (res) {
        var user = res.user;
        var p = v.name ? user.updateProfile({ displayName: v.name }).catch(function () {}) : Promise.resolve();
        return p.then(function () { busy(false); done(user, v.name); });
      }).catch(function (e) { busy(false); showErr(erEmailError(e && e.code, t)); });
    });
    document.getElementById("er-email-forgot").addEventListener("click", function () {
      var v = vals();
      if (!v.email) { showErr(t.need); return; }
      busy(true);
      loadSdk().then(function (fb) {
        return fb.auth().sendPasswordResetEmail(v.email);
      }).then(function () { busy(false); showErr(t.reset); })
        .catch(function (e) { busy(false); showErr(erEmailError(e && e.code, t)); });
    });
  };

  /* Panel jaanch (18 Dec 2026): maujooda Firebase session se
     apna record phir likho, taaki admin khud dekh sake ki
     record banta hai aur list mein aata hai. */
  window.erRecordOwnLogin = function () {
    if (!configured()) return Promise.reject(new Error("setup-pending"));
    return loadSdk().then(function (fb) {
      return new Promise(function (resolve, reject) {
        var settled = false, timer = null;
        var unsub = fb.auth().onAuthStateChanged(function (user) {
          if (settled) return;
          if (!user) {
            if (!timer) timer = setTimeout(function () {
              if (settled) return; settled = true;
              if (unsub) unsub();
              reject(new Error("not-logged-in"));
            }, 3000);
            return;
          }
          settled = true;
          if (timer) clearTimeout(timer);
          if (unsub) unsub();
          if (!user.emailVerified || !window.erIsAdminEmail(user.email)) {
            reject(new Error("not-admin")); return;
          }
          erWriteRecord(user, user.displayName, user.email)
            .then(function () { resolve(user.email); }, reject);
        });
      });
    });
  };

  /* Admin kisi login record ko hata sake (18 Dec 2026):
     test record saaf karne ke liye. Asal rok Firestore
     rules mein hai — sirf admin session se chalega. */
  window.erDeleteLoginRecord = function (email) {
    if (!configured()) return Promise.reject(new Error("setup-pending"));
    var em = String(email || "").trim().toLowerCase();
    if (!em) return Promise.reject(new Error("no-email"));
    return loadSdk().then(function (fb) {
      var user = fb.auth().currentUser;
      if (!user || !user.emailVerified ||
          !window.erIsAdminEmail(user.email)) {
        throw new Error("not-admin");
      }
      return firebase.firestore().collection("users")
        .where("email", "==", em).get()
        .then(function (snap) {
          var jobs = [];
          snap.forEach(function (doc) { jobs.push(doc.ref.delete()); });
          return Promise.all(jobs).then(function () { return jobs.length; });
        });
    });
  };

  window.erLoginRecordList = function () {
    if (!configured()) return Promise.reject(new Error("setup-pending"));
    return loadSdk().then(function (fb) {
      return new Promise(function (resolve, reject) {
        /* Session restore mein pal bhar lag sakta hai (18 Dec
           2026): pehle khaali jawab par list band mat karo,
           3 second tak asal user ka intezaar karo. */
        var settled = false, timer = null;
        var unsub = fb.auth().onAuthStateChanged(function (user) {
          if (settled) return;
          if (!user) {
            if (!timer) timer = setTimeout(function () {
              if (settled) return; settled = true;
              if (unsub) unsub();
              reject(new Error("not-logged-in"));
            }, 3000);
            return;
          }
          settled = true;
          if (timer) clearTimeout(timer);
          if (unsub) unsub();
          if (!user.emailVerified || !window.erIsAdminEmail(user.email)) {
            reject(new Error("not-admin")); return;
          }
          firebase.firestore().collection("users").limit(1000).get()
            .then(function (snap) {
              var byEmail = {}, rows = [];
              snap.forEach(function (doc) {
                var d = doc.data() || {};
                var em = String(d.email || "").trim().toLowerCase();
                var first = d.firstLogin && d.firstLogin.toDate ? d.firstLogin.toDate() : null;
                var last = d.lastLogin && d.lastLogin.toDate ? d.lastLogin.toDate() : null;
                if (!first) first = last;
                if (!last) last = first;
                var row = byEmail[em];
                if (!row) {
                  row = { name: d.name || "", email: em, loginCount: 0,
                          firstLogin: first, lastLogin: last };
                  byEmail[em] = row; rows.push(row);
                }
                if (d.name && !row.name) row.name = d.name;
                row.loginCount += Number(d.loginCount) || 1;
                if (first && (!row.firstLogin || first < row.firstLogin)) row.firstLogin = first;
                if (last && (!row.lastLogin || last > row.lastLogin)) row.lastLogin = last;
              });
              rows.sort(function (a, b) {
                return (b.lastLogin || 0) - (a.lastLogin || 0);
              });
              resolve(rows);
            }).catch(reject);
        });
      });
    });
  };
})();
