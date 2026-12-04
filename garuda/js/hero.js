/* Home hero: thousands of particles that morph between engineering forms.
   Wing -> </> (CS) -> sine (EE) -> gear (ME) -> truss (CE) -> DNA (BT) -> ∇ (XE). Cursor scatters them. */
(function () {
  const TAU = Math.PI * 2;
  const SHAPES = [
    { key: "wing", label: "Garuda", sub: "Every branch, one academy", code: null, colors: ["#6D4AFF", "#1877F2", "#0E9F7E", "#D99A00", "#FF5F1F", "#E0337E"] },
    { key: "code", label: "Computer Science", sub: "Enter the CS world", code: "CS", colors: ["#8B7BFF", "#3DF2FF"] },
    { key: "wave", label: "Electrical Engineering", sub: "Enter the EE world", code: "EE", colors: ["#1877F2", "#FFC531"] },
    { key: "gear", label: "Mechanical Engineering", sub: "Enter the ME world", code: "ME", colors: ["#FF5F1F", "#FFB547"] },
    { key: "truss", label: "Civil Engineering", sub: "Enter the CE world", code: "CE", colors: ["#0E9F7E", "#1D4ED8"] },
    { key: "dna", label: "Biotechnology", sub: "Enter the BT world", code: "BT", colors: ["#E0337E", "#4FD1FF"] },
    { key: "nabla", label: "Engineering Sciences", sub: "Enter the XE world", code: "XE", colors: ["#D99A00", "#8AB4FF"] }
  ];

  function drawShape(g, key, W, H) {
    g.clearRect(0, 0, W, H); g.fillStyle = "#000"; g.strokeStyle = "#000"; g.lineCap = "round"; g.lineJoin = "round";
    const cx = W / 2, cy = H / 2;
    if (key === "wing") { g.lineWidth = 34; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * (Math.PI / 2.2) / 5; g.beginPath(); g.moveTo(cx - 140, cy + 130); g.lineTo(cx - 140 + Math.cos(a) * 300, cy + 130 + Math.sin(a) * 300); g.stroke(); } }
    if (key === "code" || key === "nabla") { g.font = `800 ${key === "code" ? 250 : 300}px Archivo, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(key === "code" ? "</>" : "∇²", cx, cy + 10); }
    if (key === "wave") { g.lineWidth = 26; g.beginPath(); for (let x = 30; x <= W - 30; x += 3) { const y = cy - Math.sin((x - 30) / (W - 60) * TAU * 2) * 110; x === 30 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(30, cy); g.lineTo(W - 30, cy); g.stroke(); }
    if (key === "gear") {
      const r = 170, n = 12, tooth = 34; g.beginPath();
      for (let i = 0; i < n; i++) { const a = i * TAU / n, s = TAU / n; [[a - s * .5, r - tooth], [a - s * .25, r - tooth], [a - s * .18, r + tooth * .4], [a + s * .18, r + tooth * .4], [a + s * .25, r - tooth], [a + s * .5, r - tooth]].forEach(([aa, rr], k) => { const x = cx + Math.cos(aa) * rr, y = cy + Math.sin(aa) * rr; (i || k) ? g.lineTo(x, y) : g.moveTo(x, y); }); }
      g.closePath(); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(cx, cy, 62, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over";
    }
    if (key === "truss") {
      g.lineWidth = 16; const x0 = 40, x1 = W - 40, yb = cy + 90, yt = cy - 70, n = 6, L = x1 - x0;
      g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.moveTo(x0 + L / (2 * n), yt); g.lineTo(x1 - L / (2 * n), yt);
      for (let i = 0; i < n; i++) { const xa = x0 + i * L / n, xm = xa + L / (2 * n), xb = xa + L / n; g.moveTo(xa, yb); g.lineTo(xm, yt); g.lineTo(xb, yb); }
      g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(x0, yb + 10); g.lineTo(x0 - 24, yb + 50); g.lineTo(x0 + 24, yb + 50); g.closePath(); g.moveTo(x1, yb + 10); g.lineTo(x1 - 24, yb + 50); g.lineTo(x1 + 24, yb + 50); g.closePath(); g.stroke();
    }
    if (key === "dna") {
      g.lineWidth = 16; [0, Math.PI].forEach(off => { g.beginPath(); for (let x = 40; x <= W - 40; x += 3) { const y = cy + Math.sin((x - 40) * 0.022 + off) * 120; x === 40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); });
      g.lineWidth = 8; for (let x = 52; x < W - 40; x += 26) { const y1 = cy + Math.sin((x - 40) * 0.022) * 120, y2 = cy + Math.sin((x - 40) * 0.022 + Math.PI) * 120; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke(); }
    }
  }

  function sample(key, N) {
    const W = 640, H = 420, off = document.createElement("canvas"); off.width = W; off.height = H;
    const g = off.getContext("2d"); drawShape(g, key, W, H);
    const d = g.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) pts.push([(x - W / 2) / W, (y - H / 2) / W]);
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    const out = []; for (let i = 0; i < N; i++) out.push(pts[i % pts.length]);
    return out;
  }
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  function mount(canvas, ui, opts = {}) {
    const ctx = canvas.getContext("2d"), host = canvas.parentElement;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, running = true, idx = 0, last = performance.now(), hold = 0, visible = true;
    const small = () => w < 820;
    const N = () => (small() ? 1100 : 2200);
    let P = [], targets = [];
    const m = { x: -999, y: -999, in: false };
    const size = () => { const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const layout = () => opts.center ? { cx: w / 2, cy: h * 0.5, s: Math.min(w * 0.88, h * 1.05, 640) } : small() ? { cx: w / 2, cy: h * 0.69, s: Math.min(w * 0.85, 400) } : { cx: w * 0.7, cy: h * 0.5, s: Math.min(w * 0.46, 680) };
    function setShape(i) {
      idx = (i + SHAPES.length) % SHAPES.length; const sh = SHAPES[idx];
      if (!targets[idx]) targets[idx] = sample(sh.key, N());
      const T = targets[idx], cols = sh.colors.map(hex);
      P.forEach((p, k) => { p.t = T[k % T.length]; let c; if (sh.key === "wing") { const a = Math.atan2(p.t[1] - 0.203, p.t[0] + 0.219); c = cols[Math.max(0, Math.min(5, Math.round((a + Math.PI / 2) / (Math.PI / 2.2) * 5)))]; } else c = cols[k % 7 === 0 ? 1 : 0]; p.tc = c; });
      hold = 0; ui && ui(sh, idx);
    }
    function init() { P = Array.from({ length: N() }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, c: [120, 130, 160], tc: [0, 0, 0], t: [0, 0] })); targets = []; setShape(idx); }
    const ro = new ResizeObserver(() => { const ow = w; size(); if ((ow < 820) !== small() || !P.length) init(); }); ro.observe(canvas);
    init();
    const mv = e => { const r = canvas.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.in = true; };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerleave", () => { m.in = false; });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }); io.observe(canvas);
    function frame(now) {
      raf = 0; if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; hold += dt;
      if (hold > 3.4) setShape(idx + 1);
      const L = layout();
      ctx.clearRect(0, 0, w, h);
      for (const p of P) {
        const tx = L.cx + p.t[0] * L.s, ty = L.cy + p.t[1] * L.s;
        let ax = (tx - p.x) * 7, ay = (ty - p.y) * 7;
        if (m.in) { const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy; if (d2 < 120 * 120) { const f = (1 - Math.sqrt(d2) / 120) * 2600; const d = Math.sqrt(d2) + 0.01; ax += dx / d * f; ay += dy / d * f; } }
        p.vx = (p.vx + ax * dt) * 0.86; p.vy = (p.vy + ay * dt) * 0.86; p.x += p.vx * dt * 6; p.y += p.vy * dt * 6;
        p.c[0] += (p.tc[0] - p.c[0]) * 0.08; p.c[1] += (p.tc[1] - p.c[1]) * 0.08; p.c[2] += (p.tc[2] - p.c[2]) * 0.08;
        ctx.fillStyle = `rgb(${p.c[0] | 0},${p.c[1] | 0},${p.c[2] | 0})`; ctx.fillRect(p.x, p.y, 2.4, 2.4);
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    if (reduce) { const L = layout(); P.forEach(p => { p.x = L.cx + p.t[0] * L.s; p.y = L.cy + p.t[1] * L.s; ctx.fillStyle = `rgb(${p.tc.join(",")})`; ctx.fillRect(p.x, p.y, 2.4, 2.4); }); }
    else raf = requestAnimationFrame(frame);
    const onVis = () => { if (!document.hidden && running && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", onVis);
    return {
      go: (i) => { setShape(i); if (reduce) { ctx.clearRect(0, 0, w, h); const L = layout(); P.forEach(p => { ctx.fillStyle = `rgb(${p.tc.join(",")})`; ctx.fillRect(L.cx + p.t[0] * L.s, L.cy + p.t[1] * L.s, 2.4, 2.4); }); } },
      current: () => SHAPES[idx],
      stop: () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); }
    };
  }
  window.GarudaHero = { mount, SHAPES };
})();
