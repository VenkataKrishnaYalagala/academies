/* Garuda GATE Academy — single-page app (vanilla JS, no build step) */
(function () {
  const app = document.getElementById("app");
  let S = {};          // site settings
  let USER = null;     // current profile
  let examTimer = null;

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
  const fmtDate = (d) => d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const wa = (msg) => `https://wa.me/${(S.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(msg || "Hi Garuda GATE Academy, I'd like to know more about your GATE coaching.")}`;
  const qtext = (t) => esc(t).replace(/\^(\d+)/g, "<sup>$1</sup>");
  function toast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  const go = (hash) => { location.hash = hash; };
  const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);
  const LETTERS = "ABCDEFGH";

  const ICON = {
    logo: `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="translate(8 33)" stroke-linecap="round" stroke-width="5.2" fill="none"><line x1="0" y1="0" x2="0" y2="-27" stroke="#6D4AFF"/><line x1="0" y1="0" x2="8.2" y2="-26" stroke="#1877F2"/><line x1="0" y1="0" x2="15.5" y2="-22" stroke="#0E9F7E"/><line x1="0" y1="0" x2="21.5" y2="-16.5" stroke="#D99A00"/><line x1="0" y1="0" x2="25.5" y2="-10" stroke="#FF5F1F"/><line x1="0" y1="0" x2="26.5" y2="-3" stroke="#E0337E"/></g></svg>`,
    wa: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.5.7 4.8 2 6.8L3.2 29l6.8-2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4 1.2 1.2-3.9-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26 16 26zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.3 1.4 3.5c.2.2 2.4 3.6 5.8 5 2.9 1.1 3.4.9 4 .8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>`,
    yt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>`,
    fb: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>`,
    ig: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 3.4a6.4 6.4 0 1 0 0 12.8 6.4 6.4 0 0 0 0-12.8zm0 10.6a4.2 4.2 0 1 1 0-8.4 4.2 4.2 0 0 1 0 8.4zm6.7-10.9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`
  };

  // ---------- layout ----------
  const FAM = () => window.GARUDA_SEED.families;
  const PAPERS = () => window.GARUDA_SEED.papers;
  function renderChrome() {
    const nav = [["#/home/papers", "Branches"], ["#/home/programmes", "Programmes"], ["#/tests", "Test series"], ["#/pyq", "PYQs"], ["#/home/founder", "Founder"], ["#/home/contact", "Contact"]];
    const userLinks = USER
      ? `<a href="#/${USER.role === "admin" ? "admin" : "dashboard"}">${USER.role === "admin" ? "Admin" : "Dashboard"}</a><a href="#/logout">Log out</a>`
      : `<a href="#/login">Log in</a><a class="nav-cta" href="#/signup">Start free</a>`;
    document.getElementById("header").innerHTML = `
      <div class="wrap">
        <a class="brand" href="#/" aria-label="${esc(S.brand)}, home">${ICON.logo}<span><b>Garuda</b><small>GATE Academy</small></span></a>
        <button class="btn btn-ghost btn-sm menu-btn" aria-expanded="false" aria-controls="nav" id="menuBtn">${ICON.menu}<span>Menu</span></button>
        <nav class="nav" id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}${userLinks}</nav>
      </div>`;
    const mb = document.getElementById("menuBtn"), nv = document.getElementById("nav");
    mb.onclick = () => { const o = nv.classList.toggle("open"); mb.setAttribute("aria-expanded", o); };
    nv.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nv.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }));
    document.getElementById("footer").innerHTML = `
      <div class="wrap">
        <div class="foot-grid">
          <div class="foot-brand"><a class="brand" href="#/">${ICON.logo}<span><b>Garuda</b><small>GATE Academy</small></span></a><p>${esc(S.tagline)}</p></div>
          <div><h4>Learn</h4><ul><li><a href="#/home/papers">All 20 papers</a></li><li><a href="#/home/programmes">Programmes and fees</a></li><li><a href="#/tests">Test series</a></li><li><a href="#/pyq">Previous-year questions</a></li><li><a href="#/resources">Free notes</a></li></ul></div>
          <div><h4>Academy</h4><ul><li><a href="#/home/founder">Founder</a></li><li><a href="#/home/contact">Visit or enquire</a></li><li><a href="#/login">Student login</a></li></ul></div>
          <div><h4>Contact</h4><ul><li><a href="${wa()}" target="_blank" rel="noopener">WhatsApp ${esc(S.phone_display)}</a></li><li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li><li><a href="https://www.youtube.com/@garudagateacademy" target="_blank" rel="noopener">YouTube: GATE CS lessons</a></li><li>${esc(S.address)}</li><li>${esc(S.hours)}</li></ul></div>
        </div>
        <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(S.brand)}. Hyderabad, India.</span><span>${DB.mode === "demo" ? "Preview mode" : "GATE coaching for every engineering branch"}</span></div>
      </div>`;
    let f = document.querySelector(".wa-float");
    if (!f) { f = document.createElement("a"); f.className = "wa-float"; f.target = "_blank"; f.rel = "noopener"; f.setAttribute("aria-label", "Chat with Garuda on WhatsApp"); f.innerHTML = ICON.wa; document.body.appendChild(f); }
    f.href = wa();
  }
  const tone = () => { const h = document.getElementById("header"); if (!h) return; h.classList.toggle("scrolled", window.scrollY > 8);
    if (document.body.classList.contains("home")) { const el = document.elementFromPoint(innerWidth / 2, h.offsetHeight + 2); h.classList.toggle("over-dark", !!(el && el.closest(".dk"))); } else h.classList.remove("over-dark"); };
  window.addEventListener("scroll", tone, { passive: true }); window.addEventListener("hashchange", () => setTimeout(tone, 60));

  // ---------- HOME ----------
  let homeAnimated = false;
  let STOP = null;
  async function viewHome(section) {
    const [courses, resources] = await Promise.all([DB.list("courses"), DB.list("resources")]);
    courses.sort(byOrder); resources.sort(byOrder);
    const papers = PAPERS(), fams = FAM();
    const steps = [
      ["comp", "Learn", "Live classes for your branch, recorded so you can rewatch any topic. Classroom batches in Hyderabad."],
      ["elec", "Practise", "Topic-wise questions and solved previous-year papers after every chapter."],
      ["civil", "Test", "Full-length mocks on an exact copy of the GATE exam screen, with negative marking."],
      ["mech", "Review", "A mentor goes through your mocks with you and fixes the weak topics first."]
    ];
    const pal = Array.from({ length: 65 }, (_, i) => `<i class="${i === 0 ? "cur" : ""}" style="--i:${i}">${i + 1}</i>`).join("");
    app.innerHTML = `
    <section class="a-hero dk${homeAnimated ? "" : " intro"}" aria-label="Introduction">
      <div class="wrap a-hero-copy">
        <p class="a-name">Garuda GATE Academy</p>
        <h1 class="a-h1">Twenty branches.<br>One academy.</h1>
        <p class="a-lead">GATE coaching for every engineering branch, in Hyderabad and online.</p>
        <div class="a-ctas"><a class="a-btn" href="#/home/papers">Find your branch</a><a class="a-link" href="#/tests">Try a free mock test</a></div>
      </div>
      <div class="a-stage"><canvas id="morph" aria-hidden="true"></canvas></div>
      <div class="a-caption">
        <a id="mLink" class="a-cap-link" href="#/home/papers"><b id="mLabel">Garuda</b><span id="mSub">Every branch, one academy</span></a>
        <div class="morph-dots" role="group" aria-label="Choose a form">${window.GarudaHero.SHAPES.map((s, i) => `<button data-m="${i}" aria-label="${esc(s.label)}"></button>`).join("")}</div>
      </div>
    </section>

    <section id="papers" class="a-sec a-grey" aria-labelledby="worldsH"><div class="wrap">
      <header class="a-head"><h2 id="worldsH">Every branch is its own world.</h2><p>Point at a branch to look inside. Choose it to step in.</p></header>
      <div class="wtiles">${papers.map((p) => { const Wd = window.GarudaWorlds.W[p.code];
        return `<a class="wt${Wd.light ? " light" : ""}" href="#/branch/${p.code}" data-code="${p.code}" data-fam="${p.fam}" style="--t-bg:${Wd.bg};--t-fg:${Wd.fg};--t-ac:${Wd.accent}" aria-label="${p.code}, ${esc(p.name)}. Enter the world">
          <canvas aria-hidden="true"></canvas><span class="wt-shade" aria-hidden="true"></span>
          <span class="wt-body"><b class="wt-code">${p.code}</b><span class="wt-name">${esc(p.name)}</span><span class="wt-go" aria-hidden="true">Enter the world</span></span></a>`; }).join("")}</div>
    </div></section>

    <section class="a-sec" aria-labelledby="examH"><div class="wrap">
      <header class="a-head"><h2 id="examH">The exam, before the exam.</h2><p>Every Garuda mock runs on a copy of the GATE screen, with the same palette, timer and negative marking. Try a question.</p></header>
      <div class="device" aria-label="Sample GATE question">
        <div class="screen">
          <div class="ex-top"><span>Garuda mock, General Aptitude</span><span class="ex-timer">Time left <b id="heroTimer">03:00</b></span></div>
          <div class="ex-body">
            <div class="ex-q">
              <p class="ex-qn">Question 1</p>
              <div class="qmeta"><span class="tag">NAT</span><span class="tag">1 mark</span><span class="tag">No negative marking</span></div>
              <p class="qtext">The units digit of 7<sup>2026</sup> is ____.</p>
              <form id="heroQ" class="nat-row" novalidate><label for="heroAns" class="sr-only">Your answer</label>
                <input id="heroAns" inputmode="decimal" autocomplete="off" placeholder="Your answer">
                <button class="a-btn" type="submit">Check answer</button></form>
              <div id="heroFb" aria-live="polite"></div>
            </div>
            <aside class="ex-side" aria-hidden="true"><p>Question palette</p><div class="ex-pal">${pal}</div>
              <div class="ex-key"><span><i class="k-a"></i>Answered</span><span><i class="k-n"></i>Not answered</span><span><i class="k-m"></i>Marked</span><span><i></i>Not visited</span></div></aside>
          </div>
        </div>
        <div class="device-base" aria-hidden="true"></div>
      </div>
      <div class="a-stats"><div><b>65</b><span>questions in a full mock</span></div><div><b>3 hours</b><span>on the clock, like GATE</span></div><div><b>⅓ mark</b><span>lost for a wrong 1-mark MCQ</span></div></div>
      <p class="a-center"><a class="a-link" href="#/test/ga-mini-1">Take the 8-question mock</a></p>
    </div></section>

    <section class="say a-say dk" aria-label="How Garuda teaches"><div class="say-pin"><div class="wrap">
      <p class="say-text">${"Every branch is different. The way to crack GATE is not. Learn it properly, practise it every day, test it the way the exam does, and fix what the test finds.".split(" ").map(w => `<span>${w} </span>`).join("")}</p>
    </div></div></section>
    <section class="a-black dk a-steps-sec"><div class="wrap"><div class="a-steps">${steps.map(([f, t, d]) => `<div style="--c:${fams[f].color}"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>

    <section class="a-sec a-grey"><div class="wrap a-two">
      <a class="a-tile" href="#/pyq">
        <h3>Every past paper.<br>Free.</h3>
        <p>Questions, answers and topic-wise sets for every branch. No login needed.</p>
        <span class="a-link">Browse PYQs</span>
        <strong class="a-giant">₹0</strong>
      </a>
      <div class="a-tile">
        <h3>Classroom or online.<br>Same course.</h3>
        <p class="seg-out" id="segOut" aria-live="polite">Weekday and weekend batches at the Hyderabad centre, and every class is recorded for you to rewatch.</p>
        <div class="seg" role="tablist" aria-label="How you attend">
          <button type="button" role="tab" aria-selected="true" data-seg="0">Hyderabad centre</button><button type="button" role="tab" aria-selected="false" data-seg="1">Online</button><span class="seg-thumb" aria-hidden="true"></span>
        </div>
        <div class="a-modes" aria-hidden="true"><span class="on" data-mode="0">Live in class</span><span data-mode="1">Live online</span><span class="on" data-mode="both">Recorded</span></div>
      </div>
    </div></section>

    <section id="programmes" class="a-sec" aria-labelledby="progH"><div class="wrap">
      <header class="a-head"><h2 id="progH">Choose your programme.</h2><p>Every classroom class is also streamed online. Fees shown are samples.</p></header>
      <div class="a-compare">${courses.map((c, i) => `
        <article class="a-col">
          <p class="a-new">${i === 1 ? "Most chosen" : "&nbsp;"}</p>
          <h3>${esc(c.title)}</h3>
          <p class="a-sum">${esc(c.summary)}</p>
          <p class="a-price">${inr(c.price)}</p><p class="a-note">${esc(c.price_note)}</p>
          <a class="a-btn" href="#/home/contact" data-interest="${esc(c.title)}">Enquire</a>
          <ul>${(c.features || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
        </article>`).join("")}</div>
    </div></section>

    <section id="founder" class="a-sec a-grey"><div class="wrap a-founder">
      <div class="a-portrait" role="img" aria-label="Founder photo placeholder">${ICON.logo}<small>Photo coming soon</small></div>
      <div>
        <h2>Taught by ${esc(S.founder_name)}.</h2>
        <p class="a-role">${esc(S.founder_role)}</p>
        <p>${esc(S.founder_bio)}</p>
        <ul>${(S.founder_points || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul>
        <a class="a-btn" href="${wa("Hi Krishna, I'd like to book a free GATE counselling call.")}" target="_blank" rel="noopener">Book a free counselling call</a>
      </div>
    </div></section>

    <section id="contact" class="a-sec"><div class="wrap">
      <header class="a-head"><h2>Talk to us.</h2><p>Tell us your paper and target year. We'll call back with batch timings and fees.</p></header>
      <div class="a-contact">
        <div class="a-reach">
          <a class="a-btn a-btn-wa" href="${wa()}" target="_blank" rel="noopener">${ICON.wa} Chat on WhatsApp</a>
          <dl>
            <div><dt>WhatsApp and phone</dt><dd><a href="${wa()}" target="_blank" rel="noopener">${esc(S.phone_display)}</a></dd></div>
            <div><dt>Email</dt><dd><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></dd></div>
            <div><dt>Centre</dt><dd>${esc(S.address)}</dd></div>
            <div><dt>Hours</dt><dd>${esc(S.hours)}</dd></div>
          </dl>
        </div>
        <form id="enq" class="a-form" novalidate>
          <h3>Send an enquiry</h3>
          <div class="form-grid">
            <div class="field"><label for="e_name">Full name</label><input id="e_name" name="name" autocomplete="name" required></div>
            <div class="field"><label for="e_phone">Mobile number</label><input id="e_phone" name="phone" inputmode="tel" autocomplete="tel" required><div class="hint">10 digits, WhatsApp preferred</div></div>
            <div class="field"><label for="e_email">Email (optional)</label><input id="e_email" name="email" type="email" autocomplete="email"></div>
            <div class="field"><label for="e_branch">GATE paper</label><select id="e_branch" name="branch"><option value="">Choose your paper</option>${papers.map(p => `<option value="${p.code}">${p.code}, ${esc(p.name)}</option>`).join("")}</select></div>
          </div>
          <div class="field"><label for="e_int">Interested in</label><select id="e_int" name="interest">${courses.map(c => `<option>${esc(c.title)}</option>`).join("")}<option>Not sure yet</option></select></div>
          <div class="field"><label for="e_msg">Message (optional)</label><textarea id="e_msg" name="message" placeholder="Target year, preferred batch, questions"></textarea></div>
          <div id="enqErr" class="err" aria-live="polite"></div>
          <button class="a-btn" type="submit">Send enquiry</button>
        </form>
      </div>
    </div></section>`;
    document.body.classList.add("home");
    homeAnimated = true; dispatchEvent(new Event("scroll"));
    const reduceMo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
    app.querySelectorAll(".a-head, .device, .a-steps, .a-tile, .a-stats").forEach(el => io.observe(el));
    // hybrid segmented control
    const segTxt = ["Weekday and weekend batches at the Hyderabad centre, and every class is recorded for you to rewatch.", "Join the same live classes from anywhere in India, or watch the recording when it suits you."];
    const segBtns = [...app.querySelectorAll(".seg button")], segBox = app.querySelector(".seg"), modes = [...app.querySelectorAll(".a-modes span")];
    segBtns.forEach(bt => bt.onclick = () => { segBtns.forEach(x => x.setAttribute("aria-selected", x === bt)); segBox.dataset.on = bt.dataset.seg; document.getElementById("segOut").textContent = segTxt[bt.dataset.seg]; modes.forEach(m => m.classList.toggle("on", m.dataset.mode === "both" || m.dataset.mode === bt.dataset.seg)); });
    // statement that lights up word by word as you scroll
    const say = app.querySelector(".say"), sayW = [...say.querySelectorAll(".say-text span")];
    let sayRaf = 0;
    const sayPaint = () => { sayRaf = 0; const r = say.getBoundingClientRect(), total = Math.max(1, r.height - innerHeight), pr = Math.min(1, Math.max(0, (-r.top + innerHeight * .35) / total)); const n = Math.round(pr * sayW.length); sayW.forEach((w, i) => w.classList.toggle("lit", i < n)); };
    const onSay = () => { if (!sayRaf) sayRaf = requestAnimationFrame(sayPaint); };
    if (reduceMo) { say.classList.add("static"); sayW.forEach(w => w.classList.add("lit")); } else { addEventListener("scroll", onSay, { passive: true }); sayPaint(); }
    // branch worlds: live thumbnails
    const tStops = [...app.querySelectorAll(".wt")].map(t => window.GarudaWorlds.thumb(t.querySelector("canvas"), t.dataset.code, 0.5));

    // particle hero, centred like a product shot
    const lab = document.getElementById("mLabel"), sub = document.getElementById("mSub"), lnk = document.getElementById("mLink"), dots = [...app.querySelectorAll("[data-m]")];
    const hero = window.GarudaHero.mount(document.getElementById("morph"), (sh, i) => {
      lab.textContent = sh.label; sub.textContent = sh.sub; lnk.href = sh.code ? "#/branch/" + sh.code : "#/home/papers";
      dots.forEach((d, k) => d.setAttribute("aria-pressed", k === i));
    }, { center: true });
    STOP = () => { hero.stop(); tStops.forEach(f => f()); io.disconnect(); removeEventListener("scroll", onSay); };
    dots.forEach(d => d.onclick = () => hero.go(Number(d.dataset.m)));
    document.getElementById("morph").onclick = () => { const sh = hero.current(); go(sh.code ? "#/branch/" + sh.code : "#/home/papers"); };
    // hero question
    let left = 180; const tEl = document.getElementById("heroTimer");
    const hT = setInterval(() => { if (!document.body.contains(tEl)) return clearInterval(hT); left = Math.max(0, left - 1); tEl.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`; }, 1000);
    document.getElementById("heroQ").onsubmit = (e) => {
      e.preventDefault(); const v = document.getElementById("heroAns").value.trim(); const fb = document.getElementById("heroFb");
      if (v === "") { fb.innerHTML = `<div class="feedback bad">Type a number first, then check.</div>`; return; }
      const ok = Number(v) === 9; const q1 = app.querySelector(".ex-pal i"); if (q1) { q1.classList.remove("cur"); q1.classList.add("a"); }
      fb.innerHTML = `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${ok ? "Correct. +1 mark." : "Not quite. The answer is 9."}</strong> Units digits of powers of 7 repeat every 4 steps: 7, 9, 3, 1. 2026 leaves remainder 2 when divided by 4, so it's the 2nd in the cycle: 9.</div>`;
    };
    function wirePrefill() {
      app.querySelectorAll("[data-interest]").forEach(a => a.onclick = () => setTimeout(() => { const s = document.getElementById("e_int"); if (s) s.value = a.dataset.interest; }, 60));
      app.querySelectorAll("[data-branch]").forEach(a => a.onclick = () => setTimeout(() => { const s = document.getElementById("e_branch"); if (s) s.value = a.dataset.branch; }, 60));
    }
    wirePrefill();
    document.getElementById("enq").onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; const err = document.getElementById("enqErr");
      const d = Object.fromEntries(new FormData(f));
      const phone = d.phone.replace(/\D/g, "").slice(-10);
      if (!d.name.trim()) { err.textContent = "Enter your name."; f.name.focus(); return; }
      if (phone.length !== 10) { err.textContent = "Enter a 10-digit mobile number so we can call you back."; f.phone.focus(); return; }
      err.textContent = "";
      const btn = f.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending…";
      try { await DB.upsert("enquiries", { name: d.name.trim(), phone, email: d.email, branch: d.branch, interest: d.interest, message: d.message, status: "new" }); }
      catch (ex) { err.textContent = "Couldn't send right now. Please message us on WhatsApp instead."; btn.disabled = false; btn.textContent = "Send enquiry"; return; }
      f.innerHTML = `<h3 style="font-size:1.4rem">Enquiry sent</h3><p>Thanks, ${esc(d.name.trim())}. We'll call you on ${esc(phone)} soon. For a faster reply, message us on WhatsApp.</p><a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`Hi, I'm ${d.name.trim()}. I just sent an enquiry about ${d.interest}${d.branch ? " for GATE " + d.branch : ""}.`)}">${ICON.wa} Message on WhatsApp</a>`;
    };
    if (section) setTimeout(() => document.getElementById(section)?.scrollIntoView(), 30); else window.scrollTo(0, 0);
  }

  // ---------- BRANCH WORLDS ----------
  // Per-branch links: seed defaults, then placeholders, then anything saved in Admin > Branch links
  function branchLinks(code) {
    const G = window.GARUDA_SEED, saved = (S.branch_links || {})[code] || {};
    const base = { youtube: "", ...G.placeholderSocial, ...(G.links[code] || {}) };
    const out = { ...base }; Object.entries(saved).forEach(([k, v]) => { if (v) out[k] = v; });
    out.placeholder = { facebook: out.facebook === G.placeholderSocial.facebook, instagram: out.instagram === G.placeholderSocial.instagram };
    return out;
  }
  const EXAMSIDE = (slug, yearWise) => `https://questions.examside.com/past-years/${yearWise ? "year-wise/" : ""}gate/${slug}`;


  function syllabusHTML(p, fam) {
    const subs = p.subjects;
    const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    if (fam === "comp") return `<div class="term-list" role="list"><div class="term-bar" aria-hidden="true"><i></i><i></i><i></i><span>~/garuda/gate-${p.code.toLowerCase()}</span></div>
      <div class="term-body"><div class="term-line"><span class="pr">$</span> ls -l syllabus/</div>${subs.map((x, i) => `<div class="term-line ls" role="listitem"><span class="perm">drwxr-xr-x</span><span class="own">garuda</span><span class="nm">${String(i + 1).padStart(2, "0")}_${slug(x)}/</span><span class="human">${esc(x)}</span></div>`).join("")}
      <div class="term-line"><span class="pr">$</span> echo "+ General Aptitude, Engineering Mathematics"</div><div class="term-line"><span class="cursor"></span></div></div></div>`;
    if (fam === "elec") return `<div class="ic-grid" role="list">${subs.map((x, i) => `<div class="ic" role="listitem"><span class="ic-id">U${String(i + 1).padStart(2, "0")}</span><b>${esc(x)}</b></div>`).join("")}</div>`;
    if (fam === "chem") return `<div class="cell-grid" role="list">${subs.map((x, i) => `<div class="cell" role="listitem"><span class="cn">${i + 1}</span><span class="cs">${esc(x.split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join("").slice(0, 3) || x.slice(0, 2))}</span><span class="cl">${esc(x)}</span></div>`).join("")}</div>`;
    return `<div class="bp-grid" role="list">${subs.map((x, i) => `<figure class="bp" role="listitem"><span>${fam === "sci" ? "Eq." : "Fig."} ${String(i + 1).padStart(2, "0")}</span><b>${esc(x)}</b></figure>`).join("")}</div>`;
  }

  async function viewBranch(code) {
    const papers = PAPERS(), p = papers.find(x => x.code === (code || "").toUpperCase());
    if (!p) { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">There's no GATE paper called ${esc(code)}. <a href="#/home/papers">See all branches</a></div></div></div>`; return; }
    const Wd = window.GarudaWorlds.W[p.code], f = FAM()[p.fam];
    const [tests, courses] = await Promise.all([DB.list("tests"), DB.list("courses")]);
    const mine = tests.filter(t => t.branch === p.code || t.branch === "All");
    courses.sort(byOrder);
    const i = papers.indexOf(p), prev = papers[(i - 1 + papers.length) % papers.length], next = papers[(i + 1) % papers.length];
    const b = document.body;
    b.dataset.world = p.code; b.dataset.wfont = Wd.font; b.dataset.fam = p.fam; b.classList.toggle("world-light", !!Wd.light);
    b.style.setProperty("--w-bg", Wd.bg); b.style.setProperty("--w-fg", Wd.fg); b.style.setProperty("--w-accent", Wd.accent); b.style.setProperty("--w-accent2", Wd.accent2);
    const msg = `Hi Garuda, I'm preparing for GATE ${p.code} (${p.name}). Please share batch details and fees.`;
    const L = branchLinks(p.code);
    const ctl = Wd.control, fmt = (v) => (ctl.step < 1 ? Number(v).toFixed(ctl.step < 0.01 ? 3 : 1) : Math.round(v)) + ctl.unit;
    app.innerHTML = `
    <section class="w-hero">
      <canvas class="w-canvas" aria-hidden="true"></canvas>
      <div class="w-scrim" aria-hidden="true"></div>
      <div class="wrap w-hero-inner">
        <div class="w-copy">
          <p class="w-crumb"><a href="#/home/papers">All branches</a> <span aria-hidden="true">/</span> GATE ${p.code}</p>
          <div class="w-code" aria-hidden="true">${p.code}</div>
          <h1>${esc(p.name)}</h1>
          <p class="w-tag">${esc(Wd.tagline)}</p>
          <div class="hero-actions"><a class="btn w-btn" href="${wa(msg)}" target="_blank" rel="noopener">Enquire about GATE ${p.code}</a><a class="btn w-btn-ghost" href="#w-tests">Free mock tests</a>${L.youtube ? `<a class="btn w-btn-ghost" href="${esc(L.youtube)}" target="_blank" rel="noopener">${ICON.yt} Free lessons on YouTube</a>` : ""}</div>
        </div>
        ${p.code === "CS" ? `<div class="term" id="term" aria-label="Interactive terminal"><div class="term-bar"><i></i><i></i><i></i><span>garuda@gate: ~</span></div><div class="term-out" id="termOut" aria-live="polite"></div><form id="termF" class="term-in"><label for="termI" class="sr-only">Type a command</label><span class="pr">$</span><input id="termI" autocomplete="off" spellcheck="false" placeholder="type help"></form></div>` : ""}
      </div>
      <div class="wrap w-controls">
        <div class="w-control"><label for="wCtl">${esc(ctl.label)} <output id="wOut">${fmt(ctl.value)}</output></label><input type="range" id="wCtl" min="${ctl.min}" max="${ctl.max}" step="${ctl.step}" value="${ctl.value}"></div>
        <p class="w-hint">${esc(Wd.hint)}</p>
      </div>
    </section>

    <section class="w-sec"><div class="wrap">
      <div class="section-head"><h2>What you'll study</h2><p>The core subjects of the GATE ${p.code} paper, taught from first principles to exam level, with previous-year questions after every topic.</p></div>
      ${syllabusHTML(p, p.fam)}
    </div></section>

    ${L.youtube ? `<section class="w-sec" style="padding-top:0"><div class="wrap">
      <a class="w-yt" href="${esc(L.youtube)}" target="_blank" rel="noopener">
        <span class="w-yt-play" aria-hidden="true">${ICON.yt}</span>
        <span class="w-yt-copy"><b>Watch free GATE ${p.code} lessons</b><span>Garuda GATE Academy CS on YouTube. Concept-first explanations of the GATE syllabus, free for everyone.</span></span>
        <span class="btn w-btn">Open channel</span>
      </a>
    </div></section>` : ""}

    <section class="w-sec" style="padding-top:0"><div class="wrap">
      <div class="w-strip">
        <div><strong>65</strong><span>questions</span></div>
        <div><strong>100</strong><span>marks</span></div>
        <div><strong>3 h</strong><span>computer-based test</span></div>
        <div><strong>15</strong><span>marks of General Aptitude</span></div>
      </div>
    </div></section>

    <section class="w-sec" id="w-pyq" style="padding-top:0"><div class="wrap">
      <div class="section-head"><h2>Previous-year questions</h2><p>Every GATE ${p.code} paper since 2007, plus chapter-wise and year-wise practice.</p></div>
      <div class="w-pyq">
        <a class="w-pyq-card w-pyq-main" href="#/pyq/${p.code}"><span class="w-pyq-k">Garuda</span><b>Browse GATE ${p.code} PYQs</b><span>Subject-wise, year-wise or both, with answers</span></a>
        <a class="w-pyq-card" href="${esc(window.GARUDA_SEED.officialPapers)}" target="_blank" rel="noopener"><span class="w-pyq-k">Official</span><b>GATE ${p.code} question papers and answer keys</b><span>From the GATE organising institute's archive, 2007 onwards</span></a>
        ${p.examside ? `<a class="w-pyq-card" href="${EXAMSIDE(p.examside)}" target="_blank" rel="noopener"><span class="w-pyq-k">ExamSide</span><b>Chapter-wise PYQs</b><span>Every past question sorted by subject and topic</span></a>
        <a class="w-pyq-card" href="${EXAMSIDE(p.examside, true)}" target="_blank" rel="noopener"><span class="w-pyq-k">ExamSide</span><b>Year-wise papers</b><span>Attempt full past papers year by year</span></a>` : ""}
      </div>
      ${p.examside ? `<p class="small w-muted" style="margin-top:14px">ExamSide links open an external website we don't run.</p>` : ""}
    </div></section>

    <section class="w-sec" style="padding-top:0"><div class="wrap">
      <div class="w-social"><h2 class="w-social-h">Follow GATE ${p.code}</h2>
        <div class="w-social-links">
          ${L.youtube ? `<a class="btn w-btn-ghost" href="${esc(L.youtube)}" target="_blank" rel="noopener">${ICON.yt} YouTube</a>` : ""}
          <a class="btn w-btn-ghost" href="${esc(L.facebook)}" target="_blank" rel="noopener">${ICON.fb} Facebook</a>
          <a class="btn w-btn-ghost" href="${esc(L.instagram)}" target="_blank" rel="noopener">${ICON.ig} Instagram</a>
        </div></div>
    </div></section>

    <section class="w-sec" id="w-tests" style="padding-top:0"><div class="wrap">
      <div class="section-head"><h2>Practise for GATE ${p.code}</h2><p>Same screen, same question types, same negative marking as the real exam.</p></div>
      <div class="w-list">${mine.map(t => `<div class="row"><div class="grow"><h3>${esc(t.title)}</h3><span class="small w-muted">${t.questions.length} questions, ${t.duration_min} minutes${t.branch === "All" ? ", common to every paper" : ""}</span></div><a class="btn w-btn btn-sm" href="#/test/${esc(t.id)}">Start test</a></div>`).join("")}
        <div class="row"><div class="grow"><h3>Full-length GATE ${p.code} mocks</h3><span class="small w-muted">65 questions, 3 hours, part of the test series</span></div><a class="btn w-btn-ghost btn-sm" href="${wa(`Hi Garuda, I'd like the GATE ${p.code} test series.`)}" target="_blank" rel="noopener">Ask about it</a></div>
      </div>
    </div></section>

    <section class="w-sec" style="padding-top:0"><div class="wrap">
      <div class="section-head"><h2>Join the GATE ${p.code} batch</h2><p>Classroom in Hyderabad or fully online. Engineering Mathematics and General Aptitude are taught by Krishna.</p></div>
      <div class="w-plans">${courses.map(c => `<div class="w-plan"><h3>${esc(c.title)}</h3><p class="w-price">${inr(c.price)}<span> ${esc(c.price_note)}</span></p><a class="btn w-btn-ghost btn-sm" href="${wa(`Hi Garuda, I'm interested in "${c.title}" for GATE ${p.code}.`)}" target="_blank" rel="noopener">Enquire</a></div>`).join("")}</div>
    </div></section>

    <nav class="w-sec w-next" aria-label="Other branches" style="padding-top:0"><div class="wrap w-next-grid">
      <a href="#/branch/${prev.code}" style="--c:${FAM()[prev.fam].color}"><span>Previous branch</span><b>${prev.code}</b><em>${esc(prev.name)}</em></a>
      <a href="#/home/papers" class="w-all"><span>See all</span><b>20</b><em>GATE branches</em></a>
      <a href="#/branch/${next.code}" style="--c:${FAM()[next.fam].color}"><span>Next branch</span><b>${next.code}</b><em>${esc(next.name)}</em></a>
    </div></nav>`;

    const input = document.getElementById("wCtl"), out = document.getElementById("wOut");
    const norm = () => (Number(input.value) - ctl.min) / (ctl.max - ctl.min);
    input.oninput = () => { out.textContent = fmt(input.value); };
    STOP = window.GarudaWorlds.mount(app.querySelector(".w-canvas"), p.code, norm);
    if (p.code === "CS") wireTerminal(p, mine, courses);
    window.scrollTo(0, 0);
  }

  function wireTerminal(p, tests, courses) {
    const out = document.getElementById("termOut"), f = document.getElementById("termF"), inp = document.getElementById("termI");
    const hist = []; let hi = 0;
    const print = (html, cls) => { const d = document.createElement("div"); d.className = "t-line " + (cls || ""); d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
    print(`Garuda GATE OS 2.0 (tty1)`, "dim"); print(`Type <b>help</b> to see what I can do.`);
    const cmds = {
      help: () => print(["ls          list the CS syllabus", "tests       list free mock tests", "run &lt;n&gt;     start test number n", "fees        show programmes and fees", "enquire     talk to us on WhatsApp", "youtube     free CS video lessons", "whoami      who are you?", "clear       clear the screen"].map(x => `<span class="c">${x.slice(0, 12)}</span>${x.slice(12)}`).join("<br>")),
      ls: () => print(p.subjects.map((s, i) => `<span class="c">${String(i + 1).padStart(2, "0")}</span> ${esc(s)}`).join("<br>")),
      tests: () => print(tests.map((t, i) => `<span class="c">[${i + 1}]</span> ${esc(t.title)} <span class="dim">(${t.questions.length}q, ${t.duration_min}m)</span>`).join("<br>") + `<br><span class="dim">Type run 1 to start.</span>`),
      fees: () => print(courses.map(c => `${esc(c.title)} <span class="c">${inr(c.price)}</span> <span class="dim">${esc(c.price_note)}</span>`).join("<br>")),
      enquire: () => { print(`Opening WhatsApp… <a href="${wa("Hi Garuda, I'm preparing for GATE CS. Please share batch details.")}" target="_blank" rel="noopener">tap here if it didn't open</a>`); },
      whoami: () => print(USER ? `${esc(USER.full_name || USER.email)}, future GATE topper` : `guest. Run <b>signup</b> to save your scores.`),
      signup: () => { print("Redirecting to signup…"); setTimeout(() => go("#/signup"), 500); },
      youtube: () => print(`Free CS lessons: <a href="${esc(branchLinks("CS").youtube)}" target="_blank" rel="noopener">youtube.com/@garudagateacademy</a>`),
      clear: () => { out.innerHTML = ""; },
      sudo: (a) => print(a.join(" ").includes("crack") ? `Permission granted. Step 1: join Garuda. Step 2: practise daily. Step 3: there is no shortcut.` : `nice try. Type help.`)
    };
    f.onsubmit = (e) => {
      e.preventDefault(); const raw = inp.value.trim(); if (!raw) return; hist.push(raw); hi = hist.length; inp.value = "";
      print(`<span class="pr">$</span> ${esc(raw)}`, "echo");
      const [c, ...args] = raw.split(/\s+/); const k = c.toLowerCase();
      if (k === "run") { const t = tests[Number(args[0]) - 1]; if (t) { print(`Starting ${esc(t.title)}…`); setTimeout(() => go("#/test/" + t.id), 500); } else print(`run: no test ${esc(args[0] || "")}. Type tests.`, "err"); return; }
      if (k === "enquire") window.open(wa("Hi Garuda, I'm preparing for GATE CS. Please share batch details."), "_blank", "noopener");
      (cmds[k] || (() => print(`command not found: ${esc(c)}. Type help.`, "err")))(args);
    };
    inp.onkeydown = (e) => { if (e.key === "ArrowUp" && hi > 0) { hi--; inp.value = hist[hi]; e.preventDefault(); } if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; } };
  }

  // ---------- PYQ LIBRARY: branch tiles -> themed branch page -> subjects/years (left) + PDFs (right) ----------
  const PQ = () => window.GARUDA_PYQ || { papers: {}, subjects: {}, branches: {} };
  const ENG = () => PAPERS().map(p => p.code);
  // Papers without their own world borrow the closest one
  const THEME_ALIAS = { MA: "XE", PH: "XE", ST: "DA", CY: "CH", XL: "BT", EY: "AG", GG: "MN", GE: "CE", AR: "CE", XH: "TF" };
  const themeOf = (code) => window.GarudaWorlds.W[code] ? code : (THEME_ALIAS[code] || "XE");
  function pyqPaperName(code) { const p = PAPERS().find(x => x.code === code); return p ? p.name : (PQ().papers[code] || code); }
  function pyqSubjects(code) { return PQ().subjects[code] || []; }
  function pyqYears(code) { const ys = new Set(); (PQ().branches[code] || []).forEach(e => { if (e.year && !e.subject) ys.add(e.year); }); return [...ys].sort((a, b) => b - a); }
  const pyqUrl = (e) => `https://drive.google.com/file/d/${e.id}/view`;
  function applyWorld(code) {
    const Wd = window.GarudaWorlds.W[code], b = document.body;
    b.dataset.world = code; b.dataset.wfont = Wd.font; b.classList.toggle("world-light", !!Wd.light);
    b.style.setProperty("--w-bg", Wd.bg); b.style.setProperty("--w-fg", Wd.fg); b.style.setProperty("--w-accent", Wd.accent); b.style.setProperty("--w-accent2", Wd.accent2);
    return Wd;
  }
  // Pair each paper's questions with its answers: Questions / Answers / Questions + Answers
  function pyqPairs(list) {
    const m = new Map();
    list.forEach(e => {
      const k = [e.subject || "", e.year || "", e.range ? e.range.join("-") : "", e.set || ""].join("|");
      if (!m.has(k)) m.set(k, { e, q: null, a: null, both: null });
      const g = m.get(k);
      if (/^questions$/i.test(e.kind)) g.q = e;
      else if (/with answers marked/i.test(e.kind)) g.both = e;
      else if (!g.a || /official answer key/i.test(e.kind)) g.a = e;
    });
    return [...m.values()];
  }
  function pyqRow(g, code) {
    const e = g.e, when = e.year ? `GATE ${e.year}` : e.range ? `${e.range[0]}–${e.range[1]}, all sessions` : "";
    const name = e.subject && !e.year ? `${e.subject}, ${when}` : `${when} ${code}${e.set ? ", " + e.set : ""}${e.subject ? ", " + e.subject : ""}`;
    const sz = (x) => x.mb >= 0.1 ? `${x.mb} MB` : "under 0.1 MB";
    const meta = [g.q && `Questions ${sz(g.q)}`, g.a && `${g.a.kind} ${sz(g.a)}`].filter(Boolean).join(", ");
    const btn = (href, label, cls, ext) => `<a class="btn ${cls} btn-sm" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ""}>${label}</a>`;
    const acts = [
      g.q && btn(pyqUrl(g.q), "Questions", "w-btn", true),
      g.a && btn(pyqUrl(g.a), "Answers", "w-btn-ghost", true),
      g.q && g.a && btn(`#/view/${g.q.id}/${g.a.id}`, "Questions + Answers", "w-btn-ghost"),
      g.both && btn(pyqUrl(g.both), "Paper with answers marked", g.q ? "w-btn-ghost" : "w-btn", true)
    ].filter(Boolean).join("");
    return `<div class="row pyq-row"><div class="grow"><h3>${esc(name)}</h3><span class="small w-muted">${esc(meta || (g.both ? "Official paper, answers marked" : ""))}</span></div><div class="pyq-acts">${acts}</div></div>`;
  }

  async function viewPyqHome() {
    const all = Object.keys(PQ().branches), eng = ENG().filter(c => all.includes(c)), other = all.filter(c => !ENG().includes(c)).sort();
    const tile = (c) => { const sub = pyqSubjects(c).length > 0, Wd = window.GarudaWorlds.W[themeOf(c)];
      return `<div class="ptile ${Wd.light ? "light" : ""}" data-code="${c}" style="--t-bg:${Wd.bg};--t-fg:${Wd.fg};--t-ac:${Wd.accent}">
        <canvas data-theme="${themeOf(c)}" aria-hidden="true"></canvas><span class="ptile-shade" aria-hidden="true"></span>
        <a class="ptile-link" href="#/pyq/${c}" aria-label="GATE ${c}, ${esc(pyqPaperName(c))} PYQs"></a>
        <span class="ptile-body"><b class="ptile-code">${c}</b><span class="ptile-name">${esc(pyqPaperName(c))}</span>
        <span class="ptile-acts">${sub ? `<a href="#/pyq/${c}/subject">Subject-wise</a>` : `<span class="soon" title="Subject-wise PYQs for GATE ${c} are being prepared">Subject-wise soon</span>`}<a href="#/pyq/${c}/year">Year-wise</a></span></span></div>`; };
    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Previous-year questions</h1><p>Pick your branch. Every paper comes with official answer keys, and you choose how to practise: questions only, answers only, or both side by side.</p></div>
      <h2 class="ptile-h">Engineering branches</h2><div class="ptiles">${eng.map(tile).join("")}</div>
      <h2 class="ptile-h">Other GATE papers</h2><div class="ptiles">${other.map(tile).join("")}</div>
    </div></div>`;
    const stops = [...app.querySelectorAll(".ptile canvas")].map(cv => { const c = cv.closest(".ptile").dataset.code; const p = window.GarudaWorlds.W[c] ? 0.5 : 0.15 + ((c.charCodeAt(0) * 7 + c.charCodeAt(1) * 3) % 8) / 10; return window.GarudaWorlds.thumb(cv, cv.dataset.theme, p); });
    STOP = () => stops.forEach(f => f());
  }

  async function viewPyqBranch(code, mode, sel) {
    code = (code || "").toUpperCase();
    const L = PQ().branches[code];
    if (!L) { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">No PYQs found for "${esc(code)}". <a href="#/pyq">See all branches</a></div></div></div>`; return; }
    const subjects = pyqSubjects(code), years = pyqYears(code), hasSubj = subjects.length > 0;
    if (mode !== "subject" && mode !== "year") mode = hasSubj ? "subject" : "year";
    if (mode === "subject" && !hasSubj) mode = "year";
    const items = mode === "subject" ? subjects : years.map(String);
    let cur = sel ? decodeURIComponent(sel) : items[0];
    if (!items.includes(cur)) cur = items[0];
    const Wd = applyWorld(themeOf(code));
    const base = `#/pyq/${code}`;

    let groups = [], heading = "", sub = "";
    if (mode === "subject") {
      heading = cur; sub = `GATE ${code} PYQs, grouped by year`;
      const g = {}; L.filter(e => e.subject === cur).forEach(e => { const k = e.year ? String(e.year) : `${e.range[0]}–${e.range[1]}`; (g[k] = g[k] || []).push(e); });
      groups = Object.keys(g).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map(k => [k, g[k]]);
    } else {
      const Y = Number(cur); heading = `GATE ${code} ${Y}`; sub = "Full question papers with answer keys";
      const g = {}; L.filter(e => !e.subject && e.year === Y).forEach(e => { const k = e.set || "Question paper"; (g[k] = g[k] || []).push(e); });
      groups = Object.keys(g).sort().map(k => [k, g[k]]);
      const inR = (e) => e.range && Y >= e.range[0] && Y <= e.range[1];
      const sj = L.filter(e => e.subject && (e.year === Y || inR(e))); if (sj.length) groups.push([`Subject-wise sets that include ${Y}`, sj]);
    }
    const n = groups.reduce((s, [, v]) => s + pyqPairs(v).length, 0);
    const topics = mode === "subject" ? (((PQ().topics || {})[code] || {})[cur] || []) : [];
    const topicHTML = topics.length ? `
        <h3 class="pyq-group">Topic-wise <span class="w-muted small">${topics.length} topics, ${topics.reduce((s, t) => s + t.n, 0)} questions</span></h3>
        <div class="w-list topic-list">${topics.map((t, i) => {
          const ys = t.items.map(x => x[0]), btn = (id, label, cls) => `<a class="btn ${cls} btn-sm" href="${pyqUrl({ id })}" target="_blank" rel="noopener">${label}</a>`;
          return `<div class="row pyq-row topic-row"><div class="grow"><h3><span class="topic-no">${String(i + 1).padStart(2, "0")}</span>${esc(t.name)}</h3>
            <span class="small w-muted">${t.n} questions, GATE ${Math.min(...ys)} to ${Math.max(...ys)}</span>
            <details class="topic-qs"><summary>See the questions</summary><table><thead><tr><th>Paper</th><th>Q</th><th>Type</th><th>Marks</th><th>Answer</th></tr></thead><tbody>
            ${t.items.map(([y, s, q, ty, mk, key]) => `<tr><td>GATE ${y} ${esc(s)}</td><td>${q}</td><td>${esc(ty || "-")}</td><td>${mk || "-"}</td><td>${esc(key)}</td></tr>`).join("")}</tbody></table></details></div>
            <div class="pyq-acts">${btn(t.q, "Questions", "w-btn")}${btn(t.a, "Answers", "w-btn-ghost")}${btn(t.qa, "Questions + Answers", "w-btn-ghost")}</div></div>`; }).join("")}</div>
        <h3 class="pyq-group">Full subject sets</h3>` : "";
    app.innerHTML = `
    <section class="pyq-hero"><canvas class="w-canvas" aria-hidden="true"></canvas><div class="w-scrim" aria-hidden="true"></div>
      <div class="wrap pyq-hero-in">
        <p class="w-crumb"><a href="#/pyq">All branches</a> <span aria-hidden="true">/</span> GATE ${code}</p>
        <h1><span class="w-code">${code}</span> ${esc(pyqPaperName(code))} PYQs</h1>
        <div class="pyq-modes" role="tablist" aria-label="Browse by">
          <a role="tab" href="${hasSubj ? base + "/subject" : "#"}" aria-selected="${mode === "subject"}" ${hasSubj ? "" : 'aria-disabled="true" tabindex="-1" class="off"'}>Subject-wise${hasSubj ? "" : " <small>coming soon</small>"}</a>
          <a role="tab" href="${base}/year" aria-selected="${mode === "year"}">Year-wise</a>
        </div>
      </div></section>
    <section class="w-sec pyq-body"><div class="wrap pyq-2col">
      <nav class="pyq-side" aria-label="${mode === "subject" ? "Subjects" : "Years"}">
        <p class="pyq-side-h">${mode === "subject" ? `${subjects.length} subjects` : `${years.length} years`}</p>
        <ul>${items.map(it => `<li><a href="${base}/${mode}/${encodeURIComponent(it)}" ${it === cur ? 'aria-current="true"' : ""}>${esc(it)}<span>${mode === "subject" ? L.filter(e => e.subject === it).length : L.filter(e => !e.subject && String(e.year) === it).length}</span></a></li>`).join("")}</ul>
      </nav>
      <div class="pyq-main">
        <div class="pyq-head"><div><h2>${esc(heading)}</h2><p class="small w-muted" style="margin:4px 0 0">${sub}. Pick Questions, Answers, or Questions + Answers.</p></div></div>
        ${topicHTML}${n ? groups.map(([k, v]) => `<h3 class="pyq-group">${esc(k)}</h3><div class="w-list">${pyqPairs(v).map(g => pyqRow(g, code)).join("")}</div>`).join("")
        : `<div class="empty">Nothing here yet. <a href="${wa(`Hi Garuda, please share GATE ${code} PYQs for ${cur}.`)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</div>`}
        ${hasSubj ? "" : `<p class="small w-muted" style="margin-top:20px">Subject-wise sorting for GATE ${code} is being prepared. Year-wise papers are complete.</p>`}
      </div>
    </div></section>`;
    STOP = window.GarudaWorlds.mount(app.querySelector(".pyq-hero canvas"), themeOf(code), () => 0.5);
    const off = app.querySelector(".pyq-modes .off"); if (off) off.onclick = (e) => e.preventDefault();
    const active = app.querySelector('.pyq-side a[aria-current]'); if (active) active.scrollIntoView({ block: "nearest", inline: "center" });
    window.scrollTo(0, 0);
  }

  function viewPdfPair(qid, aid) {
    const pv = (id) => `https://drive.google.com/file/d/${id}/preview`;
    app.innerHTML = `<div class="page pdf-page"><div class="wrap-wide">
      <div class="pdf-bar"><button class="btn btn-sm" id="pdfBack">Back to the list</button>
        <div class="pdf-tip muted small">Try each question first, then check the answer on the right.</div>
        <div class="pdf-tabs" role="tablist"><button role="tab" aria-selected="true" data-p="q">Questions</button><button role="tab" aria-selected="false" data-p="a">Answers</button></div></div>
      <div class="pdf-split" data-show="q">
        <section aria-label="Questions"><header><b>Questions</b><a href="https://drive.google.com/file/d/${esc(qid)}/view" target="_blank" rel="noopener">Open in Drive</a></header><iframe src="${pv(esc(qid))}" title="Questions PDF" loading="lazy" allow="autoplay"></iframe></section>
        <section aria-label="Answers"><header><b>Answers</b><a href="https://drive.google.com/file/d/${esc(aid)}/view" target="_blank" rel="noopener">Open in Drive</a></header><iframe src="${pv(esc(aid))}" title="Answers PDF" loading="lazy"></iframe></section>
      </div></div></div>`;
    document.getElementById("pdfBack").onclick = () => history.back();
    const split = app.querySelector(".pdf-split");
    app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { split.dataset.show = b.dataset.p; app.querySelectorAll("[data-p]").forEach(x => x.setAttribute("aria-selected", x === b)); });
  }
  // ---------- TESTS ----------
  async function viewTests(filter) {
    const tests = await DB.list("tests");
    const codes = ["All", ...new Set(tests.map(t => t.branch).filter(b => b !== "All"))];
    const pick = filter || (USER && USER.branch && codes.includes(USER.branch) ? USER.branch : "All");
    const list = tests.filter(t => pick === "All" || t.branch === pick || t.branch === "All");
    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Test series</h1><p>Tests on an exact copy of the GATE exam screen, with negative marking, a question palette and full solutions. Free tests are open to everyone; log in to save your scores.</p></div>
      <div class="tests-filter" role="group" aria-label="Filter by paper">${codes.map(c => `<button class="chip-btn" data-f="${esc(c)}" aria-pressed="${c === pick}">${c === "All" ? "All papers" : "GATE " + esc(c)}</button>`).join("")}</div>
      <div class="list">${list.length ? list.map(t => `
        <div class="row"><div class="grow"><h3>${esc(t.title)}</h3><div class="muted small">${esc(t.description || "")}</div></div>
        <span class="tag">${t.branch === "All" ? "All papers" : "GATE " + esc(t.branch)}</span><span class="tag">${t.questions.length} questions</span><span class="tag">${t.duration_min} min</span>${t.free ? `<span class="tag tag-blue">Free</span>` : ""}
        <a class="btn btn-ink btn-sm" href="#/test/${esc(t.id)}">Start test</a></div>`).join("") : `<div class="empty">No tests for this paper yet. Try the General Aptitude mock, which is common to every paper.</div>`}
      </div>
      <p class="muted" style="margin-top:22px">Full-length 65-question mocks for every paper come with the test series. <a href="#/home/contact">Ask about it</a>.</p>
    </div></div>`;
    app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => viewTests(b.dataset.f));
  }

  function scoreQ(q, a) {
    if (a === undefined || a === null || a === "" || (Array.isArray(a) && !a.length)) return { s: 0, st: "skip" };
    if (q.type === "MCQ") return Number(a) === Number(q.answer) ? { s: q.marks, st: "ok" } : { s: -(q.marks / 3), st: "bad" };
    if (q.type === "MSQ") { const x = [...a].map(Number).sort().join(","), y = [...q.answer].map(Number).sort().join(","); return x === y ? { s: q.marks, st: "ok" } : { s: 0, st: "bad" }; }
    const v = Number(a); const [lo, hi] = q.answer; return v >= Number(lo) && v <= Number(hi) ? { s: q.marks, st: "ok" } : { s: 0, st: "bad" };
  }

  async function viewExam(id) {
    const test = (await DB.list("tests")).find(t => t.id === id);
    if (!test) { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">This test doesn't exist or was removed. <a href="#/tests">See all tests</a></div></div></div>`; return; }
    const Q = test.questions; const ans = Array(Q.length).fill(null); const st = Q.map(() => ({ v: false, r: false }));
    let cur = 0; let left = test.duration_min * 60; const started = Date.now();

    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="exam-top"><div><h2 style="margin:0">${esc(test.title)}</h2><div class="muted small">${Q.length} questions in ${test.duration_min} minutes. Wrong MCQ answers carry negative marks.</div></div>
      <div><span class="muted small">Time left</span><div class="exam-timer" id="clock" role="timer" aria-live="off"></div></div></div>
      ${USER ? "" : `<div class="banner">You're not logged in, so this score won't be saved. <a href="#/login">Log in</a> or <a href="#/signup">create a free account</a> first to keep your results.</div>`}
      <div class="exam"><div class="panel" id="qpane"></div>
      <aside class="panel" aria-label="Question palette"><h3 style="margin:0">Questions</h3><div class="palette" id="pal"></div>
        <ul class="legend"><li><i style="background:var(--ok);border-color:var(--ok)"></i>Answered</li><li><i style="background:var(--bad);border-color:var(--bad)"></i>Not answered</li><li><i style="background:var(--review);border-color:var(--review)"></i>Marked for review</li><li><i style="background:#fff"></i>Not visited</li></ul>
        <button class="btn btn-ink" style="width:100%;margin-top:18px" id="submitBtn">Submit test</button></aside></div>
    </div></div>`;

    const clock = document.getElementById("clock");
    const tick = () => { clock.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`; clock.classList.toggle("low", left <= 60); };
    tick(); clearInterval(examTimer);
    examTimer = setInterval(() => { left--; tick(); if (left <= 0) { clearInterval(examTimer); toast("Time's up. Your test was submitted."); finish(); } }, 1000);

    function readCurrent() {
      const q = Q[cur], pane = document.getElementById("qpane");
      if (q.type === "MCQ") { const c = pane.querySelector("input[name=opt]:checked"); ans[cur] = c ? Number(c.value) : null; }
      else if (q.type === "MSQ") { ans[cur] = [...pane.querySelectorAll("input[name=opt]:checked")].map(i => Number(i.value)); }
      else { const v = pane.querySelector("#natIn").value.trim(); ans[cur] = v === "" ? null : v; }
    }
    const hasAns = (i) => ans[i] !== null && ans[i] !== "" && !(Array.isArray(ans[i]) && !ans[i].length);
    function drawPalette() {
      document.getElementById("pal").innerHTML = Q.map((_, i) => {
        let c = "pal"; if (st[i].r) c += " review" + (hasAns(i) ? " has-ans" : ""); else if (hasAns(i)) c += " answered"; else if (st[i].v) c += " visited";
        if (i === cur) c += " current";
        return `<button class="${c}" data-i="${i}" aria-label="Question ${i + 1}${hasAns(i) ? ", answered" : ""}${st[i].r ? ", marked for review" : ""}">${i + 1}</button>`;
      }).join("");
      document.querySelectorAll(".pal").forEach(b => b.onclick = () => { readCurrent(); show(Number(b.dataset.i)); });
    }
    function show(i) {
      cur = i; st[i].v = true; const q = Q[i];
      const typeNote = { MCQ: "Choose one option. Wrong answer: −" + (q.marks === 1 ? "⅓" : "⅔"), MSQ: "Choose one or more options. No negative marking.", NAT: "Type a numeric answer. No negative marking." }[q.type];
      let body = "";
      if (q.type === "NAT") body = `<div class="field" style="max-width:280px"><label for="natIn">Your answer</label><input id="natIn" inputmode="decimal" autocomplete="off" value="${esc(ans[i] ?? "")}"></div>`;
      else body = `<fieldset style="border:0;padding:0;margin:0"><legend class="sr-only">Options</legend>${q.options.map((o, k) => {
        const checked = q.type === "MCQ" ? Number(ans[i]) === k && ans[i] !== null : (ans[i] || []).includes(k);
        return `<label class="opt"><input type="${q.type === "MCQ" ? "radio" : "checkbox"}" name="opt" value="${k}" ${checked ? "checked" : ""}><span><b>${LETTERS[k]}.</b> ${qtext(o)}</span></label>`; }).join("")}</fieldset>`;
      document.getElementById("qpane").innerHTML = `
        <div class="qmeta" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><span class="tag">Question ${i + 1} of ${Q.length}</span><span class="tag tag-blue">${q.type}</span><span class="tag">${q.marks} mark${q.marks > 1 ? "s" : ""}</span></div>
        <p class="qtext">${qtext(q.text)}</p><p class="muted small">${typeNote}</p>${body}
        <div class="exam-actions">
          <button class="btn btn-ink" id="saveNext">Save and next</button>
          <button class="btn" id="markNext">${st[i].r ? "Unmark review" : "Mark for review and next"}</button>
          <button class="btn btn-ghost" id="clearAns">Clear response</button>
          ${i > 0 ? `<button class="btn btn-ghost" id="prevQ">Previous</button>` : ""}
        </div>`;
      document.getElementById("saveNext").onclick = () => { readCurrent(); st[i].r = false; next(); };
      document.getElementById("markNext").onclick = () => { readCurrent(); st[i].r = !st[i].r; if (st[i].r) next(); else drawPalette(), show(i); };
      document.getElementById("clearAns").onclick = () => { ans[i] = null; show(i); };
      const p = document.getElementById("prevQ"); if (p) p.onclick = () => { readCurrent(); show(i - 1); };
      drawPalette();
    }
    function next() { if (cur < Q.length - 1) show(cur + 1); else { drawPalette(); toast("That was the last question. Review or submit."); } }
    async function finish() {
      clearInterval(examTimer); readCurrent();
      let score = 0, max = 0, c = 0, w = 0, s = 0;
      Q.forEach((q, i) => { max += q.marks; const r = scoreQ(q, ans[i]); score += r.s; if (r.st === "ok") c++; else if (r.st === "bad") w++; else s++; });
      score = Math.round(score * 100) / 100;
      const attempt = { test_id: test.id, test_title: test.title, user_id: USER?.id || null, user_name: USER?.full_name || "Guest", score, max_score: max, correct: c, wrong: w, skipped: s, answers: ans, time_taken_s: Math.round((Date.now() - started) / 1000) };
      let saved = attempt;
      if (USER) { try { saved = await DB.upsert("attempts", attempt); } catch (e) { toast("Couldn't save your score: " + e.message); } }
      sessionStorage && (() => { try { sessionStorage.setItem("garuda:last", JSON.stringify(saved)); } catch (e) {} })();
      window.__lastAttempt = saved;
      go(USER && saved.id ? `#/result/${saved.id}` : "#/result/last");
    }
    document.getElementById("submitBtn").onclick = () => {
      readCurrent(); const un = Q.filter((_, i) => !hasAns(i)).length;
      confirmBox(un ? `You have ${un} unanswered question${un > 1 ? "s" : ""}. Submit anyway?` : "Submit the test now?", "Submit test").then(ok => ok && finish());
    };
    show(0);
  }
  // In-page confirm (avoids blocking browser dialogs inside embedded previews)
  function confirmBox(msg, okLabel = "Yes, continue") {
    return new Promise((resolve) => {
      const prev = document.activeElement;
      const wrap = document.createElement("div");
      wrap.className = "modal-back";
      wrap.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="mMsg"><p id="mMsg">${esc(msg)}</p><div class="exam-actions"><button class="btn btn-ink" data-ok>${esc(okLabel)}</button><button class="btn" data-no>Cancel</button></div></div>`;
      const close = (v) => { wrap.remove(); document.removeEventListener("keydown", onKey); prev && prev.focus && prev.focus(); resolve(v); };
      const onKey = (e) => { if (e.key === "Escape") close(false); };
      wrap.querySelector("[data-ok]").onclick = () => close(true);
      wrap.querySelector("[data-no]").onclick = () => close(false);
      wrap.onclick = (e) => { if (e.target === wrap) close(false); };
      document.addEventListener("keydown", onKey);
      document.body.appendChild(wrap); wrap.querySelector("[data-ok]").focus();
    });
  }

  async function viewResult(id) {
    let a = null;
    if (id === "last") { a = window.__lastAttempt; if (!a) try { a = JSON.parse(sessionStorage.getItem("garuda:last")); } catch (e) {} }
    else a = (await DB.list("attempts")).find(x => x.id === id);
    if (!a) { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">Result not found. <a href="#/tests">Take a test</a></div></div></div>`; return; }
    const test = (await DB.list("tests")).find(t => t.id === a.test_id);
    const pct = a.max_score ? Math.max(0, Math.round((a.score / a.max_score) * 100)) : 0;
    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Your result</h1><p>${esc(a.test_title)}${a.created_at ? ", " + fmtDate(a.created_at) : ""}</p></div>
      <div class="grid-3" style="margin-bottom:28px">
        <div class="stat"><span class="muted small">Score</span><strong>${a.score} / ${a.max_score}</strong><span class="muted small">${pct}%</span></div>
        <div class="stat"><span class="muted small">Correct / wrong / skipped</span><strong>${a.correct} / ${a.wrong} / ${a.skipped}</strong></div>
        <div class="stat"><span class="muted small">Time taken</span><strong>${Math.floor((a.time_taken_s || 0) / 60)}m ${(a.time_taken_s || 0) % 60}s</strong></div>
      </div>
      ${a.user_id ? "" : `<div class="banner">This score wasn't saved. <a href="#/signup">Create a free account</a> to track your progress across tests.</div>`}
      <div class="hero-actions"><a class="btn btn-ink" href="#/test/${esc(a.test_id)}">Retake test</a><a class="btn" href="${USER ? "#/dashboard" : "#/tests"}">${USER ? "Back to dashboard" : "More tests"}</a></div>
      <h2 style="margin-top:56px">Solutions</h2>
      ${test ? test.questions.map((q, i) => {
        const r = scoreQ(q, a.answers?.[i]); const ua = a.answers?.[i];
        const right = q.type === "NAT" ? (q.answer[0] === q.answer[1] ? q.answer[0] : `${q.answer[0]} to ${q.answer[1]}`) : q.type === "MCQ" ? LETTERS[q.answer] : q.answer.map(k => LETTERS[k]).join(", ");
        const yours = ua === null || ua === undefined || ua === "" || (Array.isArray(ua) && !ua.length) ? "Not answered" : q.type === "NAT" ? ua : q.type === "MCQ" ? LETTERS[ua] : ua.map(k => LETTERS[k]).join(", ");
        return `<div class="q-review"><div class="muted small">Question ${i + 1}, ${q.type}, ${q.marks} mark${q.marks > 1 ? "s" : ""}</div>
          <p class="qtext" style="font-size:1.1rem;margin:8px 0">${qtext(q.text)}</p>
          ${q.options ? q.options.map((o, k) => `<div class="opt ${(q.type === "MCQ" ? q.answer === k : q.answer.includes(k)) ? "correct" : ""}" style="cursor:default"><span><b>${LETTERS[k]}.</b> ${qtext(o)}</span></div>`).join("") : ""}
          <p class="small">Your answer: <strong>${esc(yours)}</strong>. Correct answer: <strong>${esc(right)}</strong>. <span class="status-${r.st}">${r.st === "ok" ? "+" + r.s : r.st === "bad" ? (r.s ? r.s.toFixed(2) : "0") : "0"} ${Math.abs(r.s) === 1 ? "mark" : "marks"}</span></p>
          <div class="sol">${qtext(q.solution || "")}</div></div>`; }).join("") : `<p class="muted">The test was removed, so solutions aren't available.</p>`}
    </div></div>`;
  }

  // ---------- RESOURCES ----------
  async function viewResources() {
    const rs = (await DB.list("resources")).sort(byOrder);
    const branches = ["All", ...new Set(rs.map(r => r.branch).filter(b => b !== "All"))];
    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Free PYQs and notes</h1><p>Previous-year GATE papers, solved PYQs and short notes. Free for everyone, no login needed.</p></div>
      <div class="field" style="max-width:280px"><label for="rf">Show resources for</label><select id="rf">${branches.map(b => `<option value="${esc(b)}">${b === "All" ? "All branches" : esc(b)}</option>`).join("")}</select></div>
      <div class="list" id="rlist"></div></div></div>`;
    const draw = () => {
      const b = document.getElementById("rf").value;
      const list = rs.filter(r => b === "All" || r.branch === b || r.branch === "All");
      document.getElementById("rlist").innerHTML = list.length ? list.map(r => `<div class="row"><div class="grow"><h3>${esc(r.title)}</h3><span class="muted small">${esc(r.branch === "All" ? "All papers" : "GATE " + r.branch)}</span></div><span class="tag ${r.type === "PYQ" ? "tag-gold" : "tag-blue"}">${esc(r.type)}</span>${r.url && r.url !== "#" ? `<a class="btn btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener">Open</a>` : `<span class="muted small">Coming soon</span>`}</div>`).join("") : `<div class="empty">No resources for this branch yet. Ask us on WhatsApp and we'll share what we have.</div>`;
    };
    document.getElementById("rf").onchange = draw; draw();
  }

  // ---------- AUTH ----------
  function viewAuth(mode) {
    const signup = mode === "signup";
    app.innerHTML = `<div class="page"><div class="wrap"><div class="auth">
      <h1>${signup ? "Create your free account" : "Log in"}</h1>
      <p class="muted">${signup ? "Save your test scores, ask doubts and track your progress." : "Welcome back. Log in to see your dashboard."}</p>
      
      <form id="authF" class="panel" novalidate>
        ${signup ? `<div class="field"><label for="a_name">Full name</label><input id="a_name" name="full_name" autocomplete="name" required></div>
          <div class="field"><label for="a_phone">Mobile number</label><input id="a_phone" name="phone" inputmode="tel" autocomplete="tel"></div>
          <div class="field"><label for="a_branch">GATE paper</label><select id="a_branch" name="branch">${PAPERS().map(({code: c, name: n}) => `<option value="${c}">${c}, ${esc(n)}</option>`).join("")}</select></div>` : ""}
        <div class="field"><label for="a_email">Email</label><input id="a_email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="a_pw">Password</label><input id="a_pw" name="password" type="password" autocomplete="${signup ? "new-password" : "current-password"}" required>${signup ? `<div class="hint">At least 8 characters</div>` : ""}</div>
        <div class="err" id="authErr" aria-live="polite"></div>
        <button class="btn btn-ink" style="width:100%;margin-top:8px" type="submit">${signup ? "Create account" : "Log in"}</button>
        <p class="small muted" style="margin:16px 0 0">${signup ? `Already have an account? <a href="#/login">Log in</a>` : `New here? <a href="#/signup">Create a free account</a>`}</p>
      </form></div></div></div>`;
    document.getElementById("authF").onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const err = document.getElementById("authErr");
      if (signup && !d.full_name.trim()) { err.textContent = "Enter your full name."; return; }
      if (!/^\S+@\S+\.\S+$/.test(d.email)) { err.textContent = "Enter a valid email address."; return; }
      if (signup && d.password.length < 8) { err.textContent = "Use a password of at least 8 characters."; return; }
      const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = signup ? "Creating account…" : "Logging in…";
      try {
        USER = signup ? await DB.signUp(d) : await DB.signIn(d);
        renderChrome(); toast(signup ? "Account created" : "Logged in");
        go(USER.role === "admin" ? "#/admin" : "#/dashboard");
      } catch (ex) { err.textContent = ex.message; btn.disabled = false; btn.textContent = signup ? "Create account" : "Log in"; }
    };
  }

  // ---------- STUDENT DASHBOARD ----------
  async function viewDashboard(tab = "overview") {
    if (!USER) return go("#/login");
    const [attempts, tests, doubts] = await Promise.all([DB.list("attempts", { user_id: USER.id }), DB.list("tests"), DB.list("doubts", { user_id: USER.id })]);
    attempts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const best = attempts.length ? Math.max(...attempts.map(a => Math.round(a.score / a.max_score * 100))) : 0;
    const tabs = [["overview", "Overview"], ["tests", "My tests"], ["doubts", "Ask a doubt"], ["profile", "Profile"]];
    let body = "";
    if (tab === "overview") body = `
      <div class="grid-3" style="margin-bottom:24px">
        <div class="stat"><span class="muted small">Tests taken</span><strong>${attempts.length}</strong></div>
        <div class="stat"><span class="muted small">Best score</span><strong>${best}%</strong></div>
        <div class="stat"><span class="muted small">Doubts answered</span><strong>${doubts.filter(d => d.reply).length} / ${doubts.length}</strong></div>
      </div>
      <h3>Tests for you</h3>
      <div class="list" style="margin-bottom:24px">${tests.filter(t => t.branch === "All" || t.branch === USER.branch).map(t => `<div class="row"><div class="grow"><h3>${esc(t.title)}</h3><span class="muted small">${t.questions.length} questions, ${t.duration_min} min</span></div><a class="btn btn-ink btn-sm" href="#/test/${esc(t.id)}">Start</a></div>`).join("") || `<div class="empty">No tests for your branch yet.</div>`}</div>
      <h3>Recent scores</h3>${attemptTable(attempts.slice(0, 5))}`;
    if (tab === "tests") body = attempts.length ? attemptTable(attempts) : `<div class="empty">You haven't taken a test yet. <a href="#/tests">Start a free mock test</a></div>`;
    if (tab === "doubts") body = `
      <form id="doubtF" class="panel" style="margin-bottom:24px" novalidate>
        <div class="field"><label for="d_sub">Subject or topic</label><input id="d_sub" name="subject" placeholder="e.g. Engineering Mathematics: eigenvalues"></div>
        <div class="field"><label for="d_q">Your doubt</label><textarea id="d_q" name="question" required placeholder="Write the question and where you got stuck"></textarea></div>
        <div class="err" id="dErr" aria-live="polite"></div>
        <button class="btn btn-ink" type="submit">Send doubt</button>
      </form>
      <div class="list">${doubts.length ? doubts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(d => `<div class="row" style="display:block"><div class="muted small">${esc(d.subject || "General")}, ${fmtDate(d.created_at)}</div><p style="margin:6px 0">${esc(d.question)}</p>${d.reply ? `<div class="sol"><strong>Answer:</strong> ${esc(d.reply)}</div>` : `<span class="tag">Waiting for an answer</span>`}</div>`).join("") : `<div class="empty">No doubts yet. Ask your first one above.</div>`}</div>`;
    if (tab === "profile") body = `
      <form id="profF" class="panel" style="max-width:520px" novalidate>
        <div class="field"><label for="p_name">Full name</label><input id="p_name" name="full_name" value="${esc(USER.full_name)}"></div>
        <div class="field"><label for="p_phone">Mobile number</label><input id="p_phone" name="phone" value="${esc(USER.phone || "")}"></div>
        <div class="field"><label for="p_branch">GATE branch</label><select id="p_branch" name="branch">${PAPERS().map(({code: c, name: n}) => `<option value="${c}" ${USER.branch === c ? "selected" : ""}>${c}, ${esc(n)}</option>`).join("")}</select></div>
        <p class="muted small">Email: ${esc(USER.email)}</p>
        <button class="btn btn-ink" type="submit">Save profile</button></form>`;
    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Hi, ${esc((USER.full_name || "student").split(" ")[0])}</h1><p>${esc(USER.branch ? "GATE " + USER.branch : "")}</p></div>
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join("")}</div>
      ${body}</div></div>`;
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => go("#/dashboard/" + b.dataset.tab));
    const df = document.getElementById("doubtF");
    if (df) df.onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(df)); if (!d.question.trim()) { document.getElementById("dErr").textContent = "Write your doubt before sending."; return; }
      await DB.upsert("doubts", { user_id: USER.id, user_name: USER.full_name, subject: d.subject, question: d.question.trim(), reply: "" }); toast("Doubt sent"); viewDashboard("doubts"); };
    const pf = document.getElementById("profF");
    if (pf) pf.onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(pf)); USER = { ...USER, ...d }; await DB.upsert("profiles", { id: USER.id, full_name: d.full_name, phone: d.phone, branch: d.branch }); toast("Profile saved"); renderChrome(); };
  }
  function attemptTable(rows) {
    if (!rows.length) return `<div class="empty">No scores yet.</div>`;
    return `<div class="table-wrap"><table><thead><tr><th>Test</th><th>Score</th><th>Correct / wrong / skipped</th><th>Date</th><th></th></tr></thead><tbody>${rows.map(a => `<tr><td>${esc(a.test_title)}</td><td>${a.score} / ${a.max_score}</td><td>${a.correct} / ${a.wrong} / ${a.skipped}</td><td>${fmtDate(a.created_at)}</td><td><a href="#/result/${esc(a.id)}">Solutions</a></td></tr>`).join("")}</tbody></table></div>`;
  }

  // ---------- ADMIN ----------
  async function viewAdmin(tab = "overview", arg) {
    if (!USER) return go("#/login");
    if (USER.role !== "admin") { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">The admin panel is only for the academy's staff. <a href="#/dashboard">Go to your dashboard</a></div></div></div>`; return; }
    const tabs = [["overview", "Overview"], ["students", "Students"], ["enquiries", "Enquiries"], ["doubts", "Doubts"], ["programmes", "Programmes & fees"], ["tests", "Tests"], ["resources", "Free resources"], ["links", "Branch links"], ["site", "Site details"]];
    const [profiles, enquiries, doubts, attempts, courses, tests, resources] = await Promise.all(["profiles", "enquiries", "doubts", "attempts", "courses", "tests", "resources"].map(t => DB.list(t)));
    const students = profiles.filter(p => p.role !== "admin");
    const recent = (arr) => [...arr].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    let body = "";

    if (tab === "overview") body = `
      ${DB.mode === "demo" ? `<div class="banner">Demo mode: everything is stored in this browser only. Connect Supabase (see README) to make logins and data real.</div>` : ""}
      <div class="grid-3" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px">
        <div class="stat"><span class="muted small">Students</span><strong>${students.length}</strong></div>
        <div class="stat"><span class="muted small">New enquiries</span><strong>${enquiries.filter(e => e.status === "new").length}</strong></div>
        <div class="stat"><span class="muted small">Unanswered doubts</span><strong>${doubts.filter(d => !d.reply).length}</strong></div>
        <div class="stat"><span class="muted small">Tests taken</span><strong>${attempts.length}</strong></div>
      </div>
      <h3>Latest enquiries</h3>${enqTable(recent(enquiries).slice(0, 5))}`;

    if (tab === "students") body = students.length ? `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Branch</th><th>Tests</th><th>Best</th><th>Joined</th></tr></thead><tbody>${recent(students).map(s => { const at = attempts.filter(a => a.user_id === s.id); return `<tr><td>${esc(s.full_name)}</td><td>${esc(s.email)}</td><td>${s.phone ? `<a href="https://wa.me/91${esc(String(s.phone).replace(/\D/g, "").slice(-10))}" target="_blank" rel="noopener">${esc(s.phone)}</a>` : ""}</td><td>${esc(s.branch)}</td><td>${at.length}</td><td>${at.length ? Math.max(...at.map(a => Math.round(a.score / a.max_score * 100))) + "%" : "–"}</td><td>${fmtDate(s.created_at)}</td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty">No students have signed up yet. Share your site link on YouTube and WhatsApp.</div>`;

    if (tab === "enquiries") body = enqTable(recent(enquiries), true);

    if (tab === "doubts") body = `<div class="list">${doubts.length ? recent(doubts).map(d => `<form class="row" style="display:block" data-doubt="${esc(d.id)}"><div class="muted small">${esc(d.user_name)}, ${esc(d.subject || "General")}, ${fmtDate(d.created_at)}</div><p style="margin:6px 0 10px">${esc(d.question)}</p><label for="r_${esc(d.id)}">Your answer</label><textarea id="r_${esc(d.id)}" name="reply">${esc(d.reply || "")}</textarea><button class="btn btn-ink btn-sm" style="margin-top:10px" type="submit">${d.reply ? "Update answer" : "Send answer"}</button></form>`).join("") : `<div class="empty">No doubts yet.</div>`}</div>`;

    if (tab === "programmes") body = `<p class="muted">Edit titles, fees and features. Changes show on the home page straight away.</p>${courses.sort(byOrder).map(c => `
      <form class="q-editor" data-course="${esc(c.id)}">
        <div class="form-grid"><div class="field"><label>Title</label><input name="title" value="${esc(c.title)}"></div>
        <div class="field"><label>Fee in ₹</label><input name="price" inputmode="numeric" value="${esc(c.price)}"></div></div>
        <div class="form-grid"><div class="field"><label>Fee note</label><input name="price_note" value="${esc(c.price_note)}"><div class="hint">e.g. "per year". Remove "(sample fee)" once real.</div></div>
        <div class="field"><label>Display order</label><input name="order" inputmode="numeric" value="${esc(c.order)}"></div></div>
        <div class="field"><label>Summary</label><textarea name="summary" style="min-height:70px">${esc(c.summary)}</textarea></div>
        <div class="field"><label>Features (one per line)</label><textarea name="features">${esc((c.features || []).join("\n"))}</textarea></div>
        <button class="btn btn-ink btn-sm" type="submit">Save programme</button> <button class="btn btn-ghost btn-sm" type="button" data-del-course="${esc(c.id)}">Delete</button>
      </form>`).join("")}<button class="btn" id="addCourse">Add a programme</button>`;

    if (tab === "tests") {
      if (arg) body = testEditor(tests.find(t => t.id === arg) || { id: arg === "new" ? "" : arg, title: "", branch: "All", duration_min: 30, free: true, description: "", questions: [] });
      else body = `<div class="list" style="margin-bottom:16px">${tests.map(t => `<div class="row"><div class="grow"><h3>${esc(t.title)}</h3><span class="muted small">${esc(t.branch)}, ${t.questions.length} questions, ${t.duration_min} min, ${attempts.filter(a => a.test_id === t.id).length} attempts</span></div><a class="btn btn-sm" href="#/admin/tests/${esc(t.id)}">Edit</a><a class="btn btn-ghost btn-sm" href="#/test/${esc(t.id)}">Preview</a></div>`).join("") || `<div class="empty">No tests yet.</div>`}</div><a class="btn btn-ink" href="#/admin/tests/new">Create a test</a>`;
    }

    if (tab === "resources") body = `<div class="table-wrap" style="margin-bottom:20px"><table><thead><tr><th>Title</th><th>Type</th><th>Branch</th><th>Link</th><th></th></tr></thead><tbody>${resources.sort(byOrder).map(r => `<tr><td>${esc(r.title)}</td><td>${esc(r.type)}</td><td>${esc(r.branch)}</td><td class="small">${esc(r.url)}</td><td><button class="btn btn-ghost btn-sm" data-del-res="${esc(r.id)}">Delete</button></td></tr>`).join("")}</tbody></table></div>
      <form id="resF" class="panel" novalidate><h3>Add a resource</h3>
        <div class="field"><label for="rs_t">Title</label><input id="rs_t" name="title" required></div>
        <div class="form-grid"><div class="field"><label for="rs_type">Type</label><select id="rs_type" name="type"><option>PYQ</option><option>Notes</option><option>Video</option></select></div>
        <div class="field"><label for="rs_b">Branch</label><select id="rs_b" name="branch"><option value="All">All branches</option>${PAPERS().map(({code: c}) => `<option>${c}</option>`).join("")}</select></div></div>
        <div class="field"><label for="rs_u">Link</label><input id="rs_u" name="url" placeholder="Google Drive, YouTube or PDF link"><div class="hint">Upload the PDF to Google Drive, set sharing to "Anyone with the link", then paste the link here.</div></div>
        <button class="btn btn-ink" type="submit">Add resource</button></form>`;

    if (tab === "links") body = `<p class="muted">YouTube, Facebook and Instagram for each branch page. Leave a box empty to keep the current link. Facebook and Instagram currently point to placeholders.</p>
      <form id="linksF" novalidate><div class="table-wrap"><table><thead><tr><th>Branch</th><th>YouTube</th><th>Facebook</th><th>Instagram</th></tr></thead><tbody>${PAPERS().map(pp => { const L = branchLinks(pp.code); const sv = (S.branch_links || {})[pp.code] || {}; return `<tr><td><b>${pp.code}</b></td>${["youtube", "facebook", "instagram"].map(k => `<td><label class="sr-only" for="ln_${pp.code}_${k}">${pp.code} ${k}</label><input id="ln_${pp.code}_${k}" data-code="${pp.code}" data-k="${k}" value="${esc(sv[k] || "")}" placeholder="${esc(L[k] || "https://")}${k !== "youtube" && L.placeholder[k] ? " (placeholder)" : ""}"></td>`).join("")}</tr>`; }).join("")}</tbody></table></div>
      <button class="btn btn-ink" type="submit" style="margin-top:18px">Save branch links</button></form>`;

    if (tab === "site") body = `<form id="siteF" class="panel" novalidate>
      <div class="form-grid">
        <div class="field"><label>WhatsApp number (with 91)</label><input name="whatsapp" value="${esc(S.whatsapp)}"><div class="hint">Digits only, e.g. 916303264958</div></div>
        <div class="field"><label>Phone as shown on site</label><input name="phone_display" value="${esc(S.phone_display)}"></div>
        <div class="field"><label>Email</label><input name="email" value="${esc(S.email)}"></div>
        <div class="field"><label>Working hours</label><input name="hours" value="${esc(S.hours)}"></div>
      </div>
      <div class="field"><label>Centre address</label><input name="address" value="${esc(S.address)}"></div>
      <div class="field"><label>Tagline (home page)</label><input name="tagline" value="${esc(S.tagline)}"></div>
      <h3 style="margin-top:12px">Founder section</h3>
      <div class="form-grid"><div class="field"><label>Name</label><input name="founder_name" value="${esc(S.founder_name)}"></div><div class="field"><label>Role line</label><input name="founder_role" value="${esc(S.founder_role)}"></div></div>
      <div class="field"><label>Your story</label><textarea name="founder_bio" style="min-height:150px">${esc(S.founder_bio)}</textarea></div>
      <div class="field"><label>Highlights (one per line): GATE score, degrees, years teaching, results</label><textarea name="founder_points">${esc((S.founder_points || []).join("\n"))}</textarea></div>
      <button class="btn btn-ink" type="submit">Save site details</button>
      ${DB.mode === "demo" ? `<button class="btn btn-ghost" type="button" id="resetDemo">Reset demo data</button>` : ""}
    </form>`;

    app.innerHTML = `<div class="page"><div class="wrap">
      <div class="section-head"><h1>Admin panel</h1><p>Manage students, enquiries, doubts, fees, tests and site content.</p></div>
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join("")}</div>
      ${body}</div></div>`;
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => go("#/admin/" + b.dataset.tab));

    // wire actions
    app.querySelectorAll("[data-enq]").forEach(s => s.onchange = async () => { const e = enquiries.find(x => x.id === s.dataset.enq); await DB.upsert("enquiries", { ...e, status: s.value }); toast("Enquiry updated"); });
    app.querySelectorAll("[data-doubt]").forEach(f => f.onsubmit = async (e) => { e.preventDefault(); const d = doubts.find(x => x.id === f.dataset.doubt); await DB.upsert("doubts", { ...d, reply: f.reply.value.trim() }); toast("Answer sent"); viewAdmin("doubts"); });
    app.querySelectorAll("[data-course]").forEach(f => f.onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const c = courses.find(x => x.id === f.dataset.course);
      await DB.upsert("courses", { ...c, title: d.title, price: Number(String(d.price).replace(/\D/g, "")) || 0, price_note: d.price_note, order: Number(d.order) || 0, summary: d.summary, features: d.features.split("\n").map(s => s.trim()).filter(Boolean) }); toast("Programme saved"); });
    app.querySelectorAll("[data-del-course]").forEach(b => b.onclick = async () => { if (await confirmBox("Delete this programme?", "Delete")) { await DB.remove("courses", b.dataset.delCourse); viewAdmin("programmes"); } });
    const ac = document.getElementById("addCourse"); if (ac) ac.onclick = async () => { await DB.upsert("courses", { id: "p-" + Date.now().toString(36), title: "New programme", kind: "course", price: 0, price_note: "", summary: "", features: [], order: courses.length + 1 }); viewAdmin("programmes"); };
    app.querySelectorAll("[data-del-res]").forEach(b => b.onclick = async () => { await DB.remove("resources", b.dataset.delRes); viewAdmin("resources"); });
    const rf = document.getElementById("resF"); if (rf) rf.onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(rf)); if (!d.title.trim()) return toast("Add a title first"); await DB.upsert("resources", { ...d, id: "r-" + Date.now().toString(36), order: resources.length + 1 }); toast("Resource added"); viewAdmin("resources"); };
    const lf = document.getElementById("linksF"); if (lf) lf.onsubmit = async (e) => { e.preventDefault(); const bl = {}; lf.querySelectorAll("input[data-code]").forEach(i => { const v = i.value.trim(); if (v) { (bl[i.dataset.code] = bl[i.dataset.code] || {})[i.dataset.k] = v; } }); S = { ...S, branch_links: bl }; await DB.saveSettings(S); toast("Branch links saved"); };
    const sf = document.getElementById("siteF"); if (sf) sf.onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(sf)); S = { ...S, ...d, founder_points: d.founder_points.split("\n").map(s => s.trim()).filter(Boolean) }; await DB.saveSettings(S); renderChrome(); toast("Site details saved"); };
    const rd = document.getElementById("resetDemo"); if (rd) rd.onclick = async () => { if (await confirmBox("Reset all demo data? This logs you out.", "Reset")) { await DB.resetDemo(); USER = null; S = await DB.getSettings(); renderChrome(); go("#/"); } };
    const tf = document.getElementById("testF"); if (tf) wireTestEditor(tf, tests);
  }
  function enqTable(rows, editable) {
    if (!rows.length) return `<div class="empty">No enquiries yet.</div>`;
    return `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Mobile</th><th>Branch</th><th>Interested in</th><th>Message</th><th>Date</th><th>Status</th></tr></thead><tbody>${rows.map(e => `<tr><td>${esc(e.name)}<br><span class="muted small">${esc(e.email || "")}</span></td><td><a href="https://wa.me/91${esc(e.phone)}" target="_blank" rel="noopener">${esc(e.phone)}</a></td><td>${esc(e.branch || "–")}</td><td>${esc(e.interest)}</td><td class="small">${esc(e.message || "")}</td><td class="small">${fmtDate(e.created_at)}</td><td>${editable ? `<label class="sr-only" for="st_${esc(e.id)}">Status</label><select id="st_${esc(e.id)}" data-enq="${esc(e.id)}" style="min-width:130px">${["new", "called", "joined", "not interested"].map(s => `<option ${e.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>` : esc(e.status)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  function qEditor(q, i) {
    const ansStr = q.type === "NAT" ? (q.answer ? q.answer.join(",") : "") : q.type === "MCQ" ? (q.answer !== undefined && q.answer !== null ? LETTERS[q.answer] : "") : (q.answer || []).map(k => LETTERS[k]).join(",");
    return `<div class="q-editor" data-q="${i}"><div class="form-grid">
      <div class="field"><label>Question ${i + 1} type</label><select name="type"><option ${q.type === "MCQ" ? "selected" : ""}>MCQ</option><option ${q.type === "MSQ" ? "selected" : ""}>MSQ</option><option ${q.type === "NAT" ? "selected" : ""}>NAT</option></select></div>
      <div class="field"><label>Marks</label><select name="marks"><option ${q.marks == 1 ? "selected" : ""}>1</option><option ${q.marks == 2 ? "selected" : ""}>2</option></select></div></div>
      <div class="field"><label>Question text</label><textarea name="text" style="min-height:70px">${esc(q.text || "")}</textarea><div class="hint">Write powers as 7^2026.</div></div>
      <div class="field"><label>Options, one per line (MCQ/MSQ only)</label><textarea name="options" style="min-height:90px">${esc((q.options || []).join("\n"))}</textarea></div>
      <div class="field"><label>Correct answer</label><input name="answer" value="${esc(ansStr)}"><div class="hint">MCQ: one letter (B). MSQ: letters with commas (A,C). NAT: a number (9) or a range (2.4,2.6).</div></div>
      <div class="field"><label>Solution</label><textarea name="solution" style="min-height:70px">${esc(q.solution || "")}</textarea></div>
      <button class="btn btn-ghost btn-sm" type="button" data-rmq="${i}">Remove question</button></div>`;
  }
  function testEditor(t) {
    return `<p><a href="#/admin/tests">Back to all tests</a></p><form id="testF" class="panel" data-id="${esc(t.id)}" novalidate>
      <div class="form-grid"><div class="field"><label for="t_title">Test title</label><input id="t_title" name="title" value="${esc(t.title)}"></div>
      <div class="field"><label for="t_branch">Branch</label><select id="t_branch" name="branch"><option value="All">All branches</option>${PAPERS().map(({code: c}) => `<option ${t.branch === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
      <div class="field"><label for="t_dur">Duration (minutes)</label><input id="t_dur" name="duration_min" inputmode="numeric" value="${esc(t.duration_min)}"></div>
      <div class="field"><label class="check" style="margin-top:34px"><input type="checkbox" name="free" ${t.free ? "checked" : ""}> Free test (open to everyone)</label></div></div>
      <div class="field"><label for="t_desc">Short description</label><input id="t_desc" name="description" value="${esc(t.description)}"></div>
      <h3>Questions</h3><div id="qList">${t.questions.map(qEditor).join("")}</div>
      <button class="btn" type="button" id="addQ">Add a question</button>
      <div class="err" id="tErr" aria-live="polite" style="margin-top:12px"></div>
      <div class="exam-actions"><button class="btn btn-ink" type="submit">Save test</button>${t.id ? `<button class="btn btn-ghost" type="button" id="delTest">Delete test</button>` : ""}</div></form>`;
  }
  function wireTestEditor(f, tests) {
    const list = f.querySelector("#qList");
    const renumber = () => list.querySelectorAll("[data-rmq]").forEach(b => b.onclick = () => { b.closest(".q-editor").remove(); });
    f.querySelector("#addQ").onclick = () => { list.insertAdjacentHTML("beforeend", qEditor({ type: "MCQ", marks: 1 }, list.children.length)); renumber(); };
    renumber();
    const del = f.querySelector("#delTest"); if (del) del.onclick = async () => { if (await confirmBox("Delete this test? Past scores stay saved.", "Delete test")) { await DB.remove("tests", f.dataset.id); go("#/admin/tests"); } };
    f.onsubmit = async (e) => {
      e.preventDefault(); const err = f.querySelector("#tErr"); const qs = [];
      for (const [n, el] of [...list.querySelectorAll(".q-editor")].entries()) {
        const g = (k) => el.querySelector(`[name=${k}]`).value.trim();
        const type = g("type"), marks = Number(g("marks")), text = g("text"), options = g("options").split("\n").map(s => s.trim()).filter(Boolean), raw = g("answer").toUpperCase();
        if (!text) { err.textContent = `Question ${n + 1} has no text.`; return; }
        let answer;
        if (type === "NAT") { const p = raw.split(",").map(Number); if (p.some(isNaN) || !p.length) { err.textContent = `Question ${n + 1}: NAT answer must be a number or a range like 2.4,2.6.`; return; } answer = [p[0], p[1] ?? p[0]]; }
        else { if (options.length < 2) { err.textContent = `Question ${n + 1} needs at least two options.`; return; }
          const idx = raw.split(",").map(s => LETTERS.indexOf(s.trim())).filter(i => i >= 0 && i < options.length);
          if (!idx.length) { err.textContent = `Question ${n + 1}: enter the correct option letter(s).`; return; }
          answer = type === "MCQ" ? idx[0] : idx; }
        qs.push({ type, marks, text, options: type === "NAT" ? undefined : options, answer, solution: g("solution") });
      }
      if (!f.title.value.trim()) { err.textContent = "Give the test a title."; return; }
      if (!qs.length) { err.textContent = "Add at least one question."; return; }
      const id = f.dataset.id || f.title.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) + "-" + Date.now().toString(36).slice(-4);
      await DB.upsert("tests", { id, title: f.title.value.trim(), branch: f.branch.value, duration_min: Number(f.duration_min.value) || 30, free: f.free.checked, description: f.description.value.trim(), questions: qs });
      toast("Test saved"); go("#/admin/tests");
    };
  }

  // ---------- router ----------
  function leaveWorld() { const b = document.body; b.classList.remove("home"); delete b.dataset.world; delete b.dataset.wfont; delete b.dataset.fam; b.classList.remove("world-light"); ["--w-bg", "--w-fg", "--w-accent", "--w-accent2"].forEach(v => b.style.removeProperty(v)); }
  async function route() {
    clearInterval(examTimer);
    if (STOP) { try { STOP(); } catch (e) {} STOP = null; }
    leaveWorld();
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
    const [p, a, b, c] = parts;
    document.querySelectorAll(".nav a").forEach(l => l.removeAttribute("aria-current"));
    const curLink = document.querySelector(`.nav a[href="#/${p || ""}"]`); if (curLink) curLink.setAttribute("aria-current", "page");
    try {
      if (!p || p === "home") await viewHome(a);
      else if (p === "branch") await viewBranch(a);
      else if (p === "tests") await viewTests();
      else if (p === "test") await viewExam(a);
      else if (p === "result") await viewResult(a);
      else if (p === "resources") await viewResources();
      else if (p === "pyq") { if (a) await viewPyqBranch(a, b, c); else await viewPyqHome(); }
      else if (p === "view") viewPdfPair(a, b);
      else if (p === "login") viewAuth("login");
      else if (p === "signup") viewAuth("signup");
      else if (p === "logout") { await DB.signOut(); USER = null; renderChrome(); toast("Logged out"); go("#/"); return; }
      else if (p === "dashboard") await viewDashboard(a);
      else if (p === "admin") await viewAdmin(a, b);
      else await viewHome();
      if (p && p !== "home" && p !== "branch") window.scrollTo(0, 0);
      const h1 = app.querySelector("h1"); if (h1 && p && p !== "home") { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">Something went wrong loading this page: ${esc(e.message)}. Refresh to try again, or message us on WhatsApp.</div></div></div>`;
    }
  }

  (async function boot() {
    try { await DB.init(); } catch (e) { app.innerHTML = `<div class="page"><div class="wrap"><div class="empty">Couldn't connect to the database: ${esc(e.message)}</div></div></div>`; return; }
    S = { ...window.GARUDA_SEED.settings, ...(await DB.getSettings()) };
    USER = await DB.currentUser();
    renderChrome();
    window.addEventListener("hashchange", route);
    route();
  })();
})();
