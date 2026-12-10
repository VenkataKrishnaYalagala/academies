// Course player shared by every site. Each site supplies window.SITE in its data.js.
// Flow per lesson: video -> practice (if any) -> previous-year questions (if any) -> next lesson.
(function () {
  "use strict";
  var S = window.SITE, CFG = window.CORE_CONFIG || {}, app = document.getElementById("app");
  var KEY = "progress:" + S.id, user = null, fb = null;
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { done = {}; }
  if (!done || typeof done !== "object" || Array.isArray(done)) done = {};

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
    if (fb && user) fb.doc.set({ done: done }, { merge: true }).catch(function () {});
  }
  function lessonsOf(c) { return c.lessons || []; }
  function pct(keys) { if (!keys.length) return 0; var n = keys.filter(function (k) { return done[k]; }).length; return Math.round(100 * n / keys.length); }
  function keysOfCourse(g, c) { return lessonsOf(S.groups[g].courses[c]).map(function (_, l) { return g + "/" + c + "/" + l; }); }
  function keysOfGroup(g) { var k = []; S.groups[g].courses.forEach(function (_, c) { k = k.concat(keysOfCourse(g, c)); }); return k; }
  function bar(p) { return '<div class="bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div>'; }
  function count(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function header() {
    var b = fb ? (user ? '<button id="out">Sign out</button>' : '<button id="in">Sign in</button>') : "";
    return '<header class="top"><div class="in"><a class="brand" href="#">' + esc(S.name) + "</a>" + b + "</div></header>";
  }
  function page(html) {
    app.innerHTML = header() + "<main>" + html + "</main>";
    var i = document.getElementById("in"), o = document.getElementById("out");
    if (i) i.onclick = function () { fb.signIn(); };
    if (o) o.onclick = function () { fb.signOut(); };
    window.scrollTo(0, 0);
  }

  function courseCards(g) {
    return '<div class="grid">' + S.groups[g].courses.map(function (c, ci) {
      var k = keysOfCourse(g, ci);
      return '<a class="card" href="#c/' + g + "/" + ci + '"><b>' + esc(c.title) + "</b><small>" +
        (k.length ? count(k.length, "lesson") + " · " + pct(k) + "% done" : "Lessons coming soon") + "</small>" + (k.length ? bar(pct(k)) : "") + "</a>";
    }).join("") + "</div>";
  }
  function linkBtn(g) {
    var L = S.groups[g].link;
    return L ? '<a class="btn ghost" href="' + esc(L.url) + '" target="_blank" rel="noopener">' + esc(L.label) + "</a>" : "";
  }

  function home() {
    var h = "<h1>" + esc(S.name) + '</h1><p class="lead">' + esc(S.tagline) + "</p>";
    if (S.groups.length === 1) {
      h += "<h2>Courses</h2>" + courseCards(0) + linkBtn(0);
    } else {
      h += "<h2>" + esc(S.groupLabel || "Courses") + '</h2><div class="grid">' + S.groups.map(function (g, gi) {
        var k = keysOfGroup(gi);
        return '<a class="card" href="#g/' + gi + '"><b>' + esc(g.name) + "</b><small>" + count(g.courses.length, "course") +
          (k.length ? " · " + pct(k) + "% done" : "") + "</small>" + (k.length ? bar(pct(k)) : "") + "</a>";
      }).join("") + "</div>";
    }
    h += '<p class="note">' + (fb ? (user ? "Signed in. Your progress is saved to your account." : "Sign in with Google to keep your progress on every device.") : "Your progress is saved on this device.") + "</p>";
    page(h);
  }

  function group(g) {
    var G = S.groups[g];
    page('<p class="crumb"><a href="#">' + esc(S.name) + "</a></p><h1>" + esc(G.name) + "</h1>" +
      (G.note ? '<p class="lead">' + esc(G.note) + "</p>" : "") + "<h2>Courses</h2>" + courseCards(g) + linkBtn(g));
  }

  function course(g, c) {
    var G = S.groups[g], C = G.courses[c], L = lessonsOf(C), k = keysOfCourse(g, c), p = pct(k);
    var crumb = '<p class="crumb"><a href="#">' + esc(S.name) + "</a>" + (S.groups.length > 1 ? ' › <a href="#g/' + g + '">' + esc(G.name) + "</a>" : "") + "</p>";
    var h = crumb + "<h1>" + esc(C.title) + "</h1>";
    if (!L.length) { page(h + '<p class="lead">Lessons for this course are being prepared. They will appear here as soon as they are published.</p>' + linkBtn(g)); return; }
    var next = k.findIndex(function (x) { return !done[x]; });
    h += '<p class="lead">' + p + "% complete · " + count(L.length, "lesson") + "</p>" + bar(p) +
      '<a class="btn" href="#l/' + g + "/" + c + "/" + (next < 0 ? 0 : next) + '/0">' + (p === 0 ? "Start course" : next < 0 ? "Review course" : "Continue") + "</a>" +
      '<h2>Lessons</h2><div class="list">' + L.map(function (l, li) {
        return '<a class="row' + (done[k[li]] ? " done" : "") + '" href="#l/' + g + "/" + c + "/" + li + '/0"><span class="n">' + (done[k[li]] ? "✓" : li + 1) +
          '</span><span class="t">' + esc(l.title) + "</span><small>" + (l.practice && l.practice.length ? "Practice" : "") + (l.pyq && l.pyq.length ? " · PYQ" : "") + "</small></a>";
      }).join("") + "</div>";
    page(h);
  }

  function stepsOf(l) {
    var s = ["video"];
    if (l.practice && l.practice.length) s.push("practice");
    if (l.pyq && l.pyq.length) s.push("pyq");
    return s;
  }

  function lesson(g, c, li, si) {
    var G = S.groups[g], C = G.courses[c], L = lessonsOf(C), l = L[li];
    if (!l) { location.hash = "c/" + g + "/" + c; return; }
    var steps = stepsOf(l);
    si = Number.isInteger(si) && si >= 0 ? Math.min(si, steps.length - 1) : 0;
    var kind = steps[si], key = g + "/" + c + "/" + li, last = si === steps.length - 1;
    var nextHash = last ? (li + 1 < L.length ? "l/" + g + "/" + c + "/" + (li + 1) + "/0" : "c/" + g + "/" + c) : "l/" + g + "/" + c + "/" + li + "/" + (si + 1);
    var nextLabel = last ? (li + 1 < L.length ? "Next lesson" : "Finish course") : (steps[si + 1] === "practice" ? "Next: practice" : "Next: previous-year questions");
    var h = '<p class="crumb"><a href="#c/' + g + "/" + c + '">' + esc(C.title) + "</a> › Lesson " + (li + 1) + " of " + L.length + "</p><h1>" + esc(l.title) + "</h1>" +
      '<div class="steps">' + steps.map(function (_, i) { return '<span class="' + (i <= si ? "on" : "") + '"></span>'; }).join("") + "</div>";

    if (kind === "video") {
      h += l.video
        ? '<iframe class="video" src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(l.video) + '?rel=0" title="' + esc(l.title) + '" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
        : '<div class="soon"><p>The video for this lesson is coming soon.</p></div>';
      h += '<button class="btn" id="next">' + nextLabel + "</button>";
      page(h);
      document.getElementById("next").onclick = function () { if (last) { done[key] = true; save(); } location.hash = nextHash; };
      return;
    }

    var Q = kind === "practice" ? l.practice : l.pyq;
    h += "<h2>" + (kind === "practice" ? "Practice questions" : "Previous-year questions") + '</h2><form id="quiz">' + Q.map(function (q, qi) {
      return '<div class="q" id="q' + qi + '"><p>' + (qi + 1) + ". " + esc(q.q) + (q.year ? ' <span class="yr">(' + esc(q.year) + ")</span>" : "") + "</p>" +
        q.options.map(function (o, oi) { return '<label><input type="radio" name="q' + qi + '" value="' + oi + '"><span>' + esc(o) + "</span></label>"; }).join("") + "</div>";
    }).join("") + '<button class="btn" type="submit">Check answers</button></form><p class="note" id="msg" aria-live="polite"></p>';
    page(h);
    document.getElementById("quiz").onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, right = 0;
      Q.forEach(function (q, qi) {
        var pick = f.querySelector('input[name="q' + qi + '"]:checked'), ok = pick && Number(pick.value) === q.answer;
        if (ok) right++;
        var box = document.getElementById("q" + qi), old = box.querySelector(".res"); if (old) old.remove();
        var w = box.querySelector(".why"); if (w) w.remove();
        box.insertAdjacentHTML("beforeend", '<p class="res ' + (ok ? "ok" : "no") + '">' + (ok ? "Correct." : "Answer: " + esc(q.options[q.answer])) + "</p>" + (q.why ? '<p class="why">' + esc(q.why) + "</p>" : ""));
      });
      f.querySelectorAll("input").forEach(function (i) { i.disabled = true; });
      var b = f.querySelector("button"); b.type = "button"; b.textContent = nextLabel;
      b.onclick = function () { if (last) { done[key] = true; save(); } location.hash = nextHash; };
      document.getElementById("msg").textContent = right === Q.length ? "All correct. Well done." : "You got " + right + " of " + Q.length + ". The answers are shown above. Read them, then move on.";
    };
  }

  function route() {
    var p = location.hash.replace(/^#\/?/, "").split("/"), n = p.slice(1).map(Number);
    var g = S.groups[n[0]], c = g && g.courses[n[1]];
    if (p[0] === "g" && g) return group(n[0]);
    if (p[0] === "c" && c) return course(n[0], n[1]);
    if (p[0] === "l" && c) return lesson(n[0], n[1], n[2] || 0, n[3] || 0);
    home();
  }

  // Optional Google sign-in. Only runs when a Firebase config is supplied in core/config.js.
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function startFirebase() {
    var v = "https://www.gstatic.com/firebasejs/10.12.5/";
    return loadScript(v + "firebase-app-compat.js").then(function () { return loadScript(v + "firebase-auth-compat.js"); }).then(function () { return loadScript(v + "firebase-firestore-compat.js"); }).then(function () {
      firebase.initializeApp(CFG.FIREBASE);
      fb = {
        doc: null,
        signIn: function () { firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function () {}); },
        signOut: function () { firebase.auth().signOut(); }
      };
      firebase.auth().onAuthStateChanged(function (u) {
        user = u; fb.doc = u ? firebase.firestore().collection("users").doc(u.uid).collection("progress").doc(S.id) : null;
        if (!u) { route(); return; }
        fb.doc.get().then(function (d) {
          var remote = (d.exists && d.data().done) || {};
          Object.keys(remote).forEach(function (k) { done[k] = true; });
          save(); route();
        }).catch(route);
      });
    });
  }

  if (S.accent) document.documentElement.style.setProperty("--acc", S.accent);
  document.title = S.name;
  window.addEventListener("hashchange", route);
  route();
  if (CFG.FIREBASE && CFG.FIREBASE.apiKey) startFirebase().catch(function () { fb = null; });
})();
