/* Garuda branch worlds: one themed, interactive canvas scene per GATE paper.
   Each world: theme colours, font style, a control (slider) and a draw() function.
   draw(ctx, w, h, t, dt, m, p, s)  m = mouse {x,y,in}, p = control 0..1, s = per-world state */
(function () {
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  // cheap smooth pseudo-noise
  const flow = (x, y, t) => Math.sin(x * 0.006 + t * 0.3) + Math.cos(y * 0.007 - t * 0.25) + Math.sin((x + y) * 0.004 + t * 0.2);

  function gear(ctx, x, y, r, teeth, ang, stroke, fill, lw) {
    const tooth = r * 0.14, step = TAU / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = ang + i * step;
      const pts = [[a - step * 0.5, r - tooth], [a - step * 0.28, r - tooth], [a - step * 0.18, r + tooth * 0.6], [a + step * 0.18, r + tooth * 0.6], [a + step * 0.28, r - tooth], [a + step * 0.5, r - tooth]];
      pts.forEach(([aa, rr], k) => { const px = x + Math.cos(aa) * rr, py = y + Math.sin(aa) * rr; (i === 0 && k === 0) ? ctx.moveTo(px, py) : ctx.lineTo(px, py); });
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.lineWidth = lw || 1.5; ctx.strokeStyle = stroke; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, TAU); ctx.stroke();
    for (let k = 0; k < 4; k++) { const a = ang + k * TAU / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22); ctx.lineTo(x + Math.cos(a) * (r - tooth * 1.6), y + Math.sin(a) * (r - tooth * 1.6)); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, r - tooth * 1.6, 0, TAU); ctx.globalAlpha *= 0.6; ctx.stroke(); ctx.globalAlpha /= 0.6;
  }
  function grid(ctx, w, h, size, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0.5; x < w; x += size) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0.5; y < h; y += size) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  }
  let THUMB = false;
  function label(ctx, txt, x, y, color, size, font) { if (THUMB) return; ctx.fillStyle = color; ctx.font = `${size || 12}px ${font || '"JetBrains Mono", monospace'}`; ctx.fillText(txt, x, y); }

  // readouts sit bottom-right so they never collide with the copy or the control panel
  function foot(ctx, txt, w, h, color, size) { ctx.save(); ctx.textAlign = "right"; label(ctx, txt, w - 28, h - 28, color, size || 12); ctx.restore(); }
  const X0 = (w, f) => (w < 820 ? 0.04 : f); // scene start (fraction of width), clear of the headline on desktop
  const W = {};

  // ---------- COMPUTING ----------
  W.CS = {
    bg: "#05070F", fg: "#DCE4FF", accent: "#8B7BFF", accent2: "#3DF2FF", font: "mono",
    control: { label: "Clock speed", min: 1, max: 5, value: 2.4, unit: " GHz", step: 0.1 },
    tagline: "From pointers to page tables, compiled for GATE.",
    hint: "Move your cursor through the code. Try the terminal.",
    draw(c, w, h, t, dt, m, p, s) {
      const fs = 16, cols = Math.ceil(w / fs);
      if (!s.cols || s.cols.length !== cols) s.cols = Array.from({ length: cols }, () => ({ y: rnd(-h, 0), v: rnd(40, 140) }));
      c.fillStyle = "rgba(5,7,15,0.16)"; c.fillRect(0, 0, w, h);
      c.font = `${fs - 2}px "JetBrains Mono", monospace`;
      const G = "01{}[]<>/=;+*&|!^~#λ∀∃→ABCDEF";
      s.cols.forEach((col, i) => {
        col.y += col.v * dt * (0.4 + p * 2.2);
        if (col.y > h + 60) { col.y = rnd(-200, 0); col.v = rnd(40, 140); }
        const x = i * fs;
        for (let k = 0; k < 14; k++) {
          const y = col.y - k * fs; if (y < -fs || y > h) continue;
          const near = m.in ? clamp(1 - dist(x, y, m.x, m.y) / 170, 0, 1) : 0;
          const a = (1 - k / 14) * (k === 0 ? 1 : 0.55);
          c.fillStyle = near > 0 ? hexA("#3DF2FF", Math.min(1, a + near)) : hexA(k === 0 ? "#E6E1FF" : "#8B7BFF", a * 0.85);
          c.fillText(G[(i * 7 + Math.floor(y / fs) + Math.floor(t * 6)) % G.length], x, y);
        }
      });
    }
  };
  W.DA = {
    bg: "#0A0620", fg: "#EEE8FF", accent: "#C084FC", accent2: "#22D3EE", font: "mono",
    control: { label: "Learning rate", min: 0.001, max: 0.1, value: 0.03, unit: "", step: 0.001 },
    tagline: "Probability, linear algebra and machine learning, trained for GATE.",
    hint: "Hover over the network to activate neurons.",
    draw(c, w, h, t, dt, m, p, s) {
      const layers = [5, 8, 8, 6, 3];
      if (!s.nodes || s.w !== w || s.h !== h) {
        s.w = w; s.h = h; s.nodes = []; s.edges = []; s.pulses = [];
        const x0 = w * Math.max(0.46, X0(w, 0.5)), x1 = w * 0.95;
        layers.forEach((n, li) => { for (let i = 0; i < n; i++) s.nodes.push({ l: li, x: lerp(x0, x1, li / (layers.length - 1)), y: h * 0.5 + (i - (n - 1) / 2) * Math.min(64, h * 0.8 / n), e: 0 }); });
        s.nodes.forEach((a, ai) => s.nodes.forEach((b, bi) => { if (b.l === a.l + 1) s.edges.push([ai, bi]); }));
      }
      c.fillStyle = "#0A0620"; c.fillRect(0, 0, w, h);
      grid(c, w, h, 40, "rgba(192,132,252,0.05)");
      if (Math.random() < 0.15 + p * 0.85) { const e = s.edges[(Math.random() * s.edges.length) | 0]; s.pulses.push({ e, k: 0 }); }
      c.lineWidth = 1;
      s.edges.forEach(([a, b]) => { const A = s.nodes[a], B = s.nodes[b]; c.strokeStyle = `rgba(192,132,252,${0.06 + Math.max(A.e, B.e) * 0.35})`; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); });
      s.pulses = s.pulses.filter(pu => {
        pu.k += dt * (0.8 + p * 2); const A = s.nodes[pu.e[0]], B = s.nodes[pu.e[1]];
        if (pu.k >= 1) { B.e = 1; return false; }
        c.fillStyle = "#22D3EE"; c.beginPath(); c.arc(lerp(A.x, B.x, pu.k), lerp(A.y, B.y, pu.k), 2.4, 0, TAU); c.fill(); return true;
      });
      s.nodes.forEach(n => {
        if (m.in && dist(n.x, n.y, m.x, m.y) < 90) n.e = 1;
        n.e = Math.max(0, n.e - dt * 1.4);
        c.fillStyle = "#0A0620"; c.strokeStyle = hexA("#C084FC", 0.5 + n.e * 0.5); c.lineWidth = 1.6;
        c.beginPath(); c.arc(n.x, n.y, 9 + n.e * 3, 0, TAU); c.fill(); c.stroke();
        if (n.e > 0.05) { c.fillStyle = hexA("#22D3EE", n.e); c.beginPath(); c.arc(n.x, n.y, 4 + n.e * 3, 0, TAU); c.fill(); }
      });
      foot(c, `loss = ${(0.9 * Math.exp(-t * (0.05 + p))).toFixed(4)}`, w, h, "rgba(238,232,255,0.55)", 13);
    }
  };

  // ---------- ELECTRICAL & ELECTRONICS ----------
  W.EC = {
    bg: "#031410", fg: "#D8FFF0", accent: "#33FF9E", accent2: "#FFD23F", font: "mono",
    control: { label: "Carrier frequency", min: 2, max: 20, value: 8, unit: " kHz", step: 0.5 },
    tagline: "Signals in, rank out. Every concept tuned to GATE frequency.",
    hint: "Move up and down to change the amplitude.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "rgba(3,20,16,0.35)"; c.fillRect(0, 0, w, h);
      const cell = Math.max(40, Math.min(w / 12, h / 8));
      grid(c, w, h, cell, "rgba(51,255,158,0.07)");
      c.strokeStyle = "rgba(51,255,158,0.18)"; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
      const amp = m.in ? clamp(1 - Math.abs(m.y - h / 2) / (h / 2), 0.15, 1) : 0.6;
      const fc = 2 + p * 18, fm = 1.2;
      const trace = (fn, col, y0) => { c.beginPath(); for (let x = 0; x <= w; x += 2) { const y = y0 + fn(x / w); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col; c.lineWidth = 2; c.shadowColor = col; c.shadowBlur = 14; c.stroke(); c.shadowBlur = 0; };
      trace(u => -Math.sin(TAU * (fm * u * 2) - t * 2) * h * 0.08, "#FFD23F", h * 0.28);
      trace(u => -(1 + 0.7 * Math.sin(TAU * fm * u * 2 - t * 2)) * Math.sin(TAU * fc * u - t * 9) * h * 0.13 * amp, "#33FF9E", h * 0.62);
      foot(c, `CH1 1.00V  CH2 ${(amp * 2).toFixed(2)}V  fc=${fc.toFixed(1)}kHz  AM`, w, h, "rgba(216,255,240,0.6)", 12);
    }
  };
  W.EE = {
    bg: "#0A0A12", fg: "#FFF6E0", accent: "#FFC531", accent2: "#3BA0FF", font: "cond",
    control: { label: "Load", min: 10, max: 100, value: 45, unit: " %", step: 1 },
    tagline: "Machines, power systems and control. Fully charged for GATE.",
    hint: "Current runs faster wherever your cursor goes.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.traces || s.w !== w) {
        s.w = w; s.traces = [];
        for (let i = 0; i < 26; i++) { let x = rnd(0, w), y = rnd(0, h); const pts = [[x, y]]; for (let k = 0; k < 6; k++) { if (k % 2) x += rnd(-260, 260); else y += rnd(-180, 180); pts.push([x, y]); } s.traces.push({ pts, dots: Array.from({ length: 3 }, () => rnd(0, 1)) }); }
      }
      c.fillStyle = "#0A0A12"; c.fillRect(0, 0, w, h);
      s.traces.forEach(tr => {
        c.strokeStyle = "rgba(255,197,49,0.13)"; c.lineWidth = 2; c.beginPath(); tr.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
        tr.pts.forEach(([x, y], i) => { if (i % 2 === 0) { c.fillStyle = "rgba(255,197,49,0.25)"; c.fillRect(x - 3, y - 3, 6, 6); } });
        const segs = []; let L = 0; for (let i = 1; i < tr.pts.length; i++) { const l = dist(...tr.pts[i - 1], ...tr.pts[i]); segs.push(l); L += l; }
        tr.dots = tr.dots.map(d => {
          let at = d * L, i = 0; while (i < segs.length - 1 && at > segs[i]) { at -= segs[i]; i++; }
          const [ax, ay] = tr.pts[i], [bx, by] = tr.pts[i + 1], k = segs[i] ? at / segs[i] : 0, x = lerp(ax, bx, k), y = lerp(ay, by, k);
          const boost = m.in ? clamp(1 - dist(x, y, m.x, m.y) / 160, 0, 1) : 0;
          c.fillStyle = boost > 0 ? "#FFFFFF" : "#FFC531"; c.shadowColor = "#FFC531"; c.shadowBlur = 10 + boost * 20;
          c.beginPath(); c.arc(x, y, 2.2 + boost * 2.5, 0, TAU); c.fill(); c.shadowBlur = 0;
          return (d + dt * (0.04 + p * 0.25) * (1 + boost * 4)) % 1;
        });
      });
      const ph = [["#FF5A5A", 0], ["#FFC531", TAU / 3], ["#3BA0FF", 2 * TAU / 3]], cy = h * 0.72, A = h * 0.09 * (0.6 + p * 0.6);
      ph.forEach(([col, off]) => { c.beginPath(); const sx0 = w * X0(w, 0.5); for (let x = sx0; x <= w; x += 3) { const y = cy - Math.sin(x * 0.012 - t * 3 + off) * A; x === sx0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = col; c.lineWidth = 2.5; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1; });
      label(c, "R  Y  B   50 Hz   3-phase", w * 0.35, cy + A + 30, "rgba(255,246,224,0.5)", 12);
    }
  };
  W.IN = {
    bg: "#12151C", fg: "#E8ECF2", accent: "#FF8A00", accent2: "#44D7B6", font: "cond",
    control: { label: "Setpoint", min: 0, max: 100, value: 60, unit: " %", step: 1 },
    tagline: "Measure, sense and control your way to a top score.",
    hint: "Move across the panel. The needles follow the process.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#12151C"; c.fillRect(0, 0, w, h);
      grid(c, w, h, 24, "rgba(232,236,242,0.03)");
      const names = [["PRESSURE", "bar"], ["TEMP", "°C"], ["FLOW", "m³/h"]];
      s.v = s.v || [0.3, 0.5, 0.4]; s.hist = s.hist || [];
      const target = m.in ? m.x / w : p;
      const R = Math.min(w < 820 ? w * 0.13 : w * 0.065, h * 0.17), cy = w < 820 ? h * 0.66 : h * 0.4;
      names.forEach(([n, u], i) => {
        const tg = clamp(target * (0.8 + i * 0.12) + Math.sin(t * (1.3 + i) + i) * 0.05, 0, 1);
        s.v[i] = lerp(s.v[i], tg, dt * 3);
        const cx = w < 820 ? w * (0.2 + i * 0.3) : w * (0.56 + i * 0.15);
        c.lineWidth = 10; [[0, 0.6, "#44D7B6"], [0.6, 0.85, "#FFB020"], [0.85, 1, "#FF4D4D"]].forEach(([a, b, col]) => { c.strokeStyle = hexA(col, 0.8); c.beginPath(); c.arc(cx, cy, R, Math.PI * 0.75 + a * Math.PI * 1.5, Math.PI * 0.75 + b * Math.PI * 1.5); c.stroke(); });
        c.lineWidth = 1.5; c.strokeStyle = "rgba(232,236,242,0.6)";
        for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - 16), cy + Math.sin(a) * (R - 16)); c.lineTo(cx + Math.cos(a) * (R - (k % 5 ? 22 : 28)), cy + Math.sin(a) * (R - (k % 5 ? 22 : 28))); c.stroke(); }
        const a = Math.PI * 0.75 + s.v[i] * Math.PI * 1.5;
        c.strokeStyle = "#FF8A00"; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); c.stroke();
        c.fillStyle = "#E8ECF2"; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill();
        c.textAlign = "center"; label(c, n, cx, cy + R * 0.55, "rgba(232,236,242,0.6)", 11); label(c, (s.v[i] * 100).toFixed(1) + " " + u, cx, cy + R * 0.8, "#FF8A00", 15); c.textAlign = "left";
      });
      s.hist.push(s.v[0]); if (s.hist.length > 400) s.hist.shift();
      const y0 = h * 0.86, H = h * 0.1; c.strokeStyle = "rgba(232,236,242,0.15)"; c.strokeRect(w * 0.38, y0 - H, w * 0.58, H * 1.6);
      c.beginPath(); s.hist.forEach((v, i) => { const x = w * 0.38 + (i / 400) * w * 0.58, y = y0 + H * 0.5 - v * H * 1.2; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.strokeStyle = "#44D7B6"; c.lineWidth = 1.5; c.stroke();
      c.setLineDash([6, 6]); c.strokeStyle = "rgba(255,138,0,0.6)"; c.beginPath(); const sy = y0 + H * 0.5 - p * H * 1.2; c.moveTo(w * 0.38, sy); c.lineTo(w * 0.96, sy); c.stroke(); c.setLineDash([]);
    }
  };
  W.BM = {
    bg: "#020B0A", fg: "#E3FFF8", accent: "#2BFFB8", accent2: "#FF4D6D", font: "mono",
    control: { label: "Heart rate", min: 50, max: 150, value: 72, unit: " bpm", step: 1 },
    tagline: "Where circuits meet the human body. Paced for GATE.",
    hint: "Drag the heart-rate slider and watch the monitor.",
    draw(c, w, h, t, dt, m, p, s) {
      const bpm = 50 + p * 100;
      if (!s.buf || s.w !== w) { s.w = w; s.buf = new Float32Array(Math.ceil(w)); s.x = 0; s.ph = 0; c.fillStyle = "#020B0A"; c.fillRect(0, 0, w, h); }
      const g = (x, mu, sg, a) => a * Math.exp(-((x - mu) ** 2) / (2 * sg * sg));
      const ecg = ph => g(ph, 0.18, 0.025, 0.12) - g(ph, 0.36, 0.01, 0.12) + g(ph, 0.4, 0.012, 1) - g(ph, 0.44, 0.012, 0.25) + g(ph, 0.65, 0.04, 0.25);
      const speed = w / 5;
      const steps = Math.max(1, Math.round(speed * dt));
      for (let k = 0; k < steps; k++) { s.ph = (s.ph + (bpm / 60) / speed) % 1; s.buf[s.x] = ecg(s.ph); s.x = (s.x + 1) % s.buf.length; }
      c.fillStyle = "#020B0A"; c.fillRect(0, 0, w, h);
      grid(c, w, h, 25, "rgba(43,255,184,0.05)");
      const base = h * 0.58, A = h * 0.28;
      c.beginPath(); let started = false;
      for (let x = 0; x < s.buf.length; x++) { if (((x - s.x + s.buf.length) % s.buf.length) < 18) { started = false; continue; } const y = base - s.buf[x] * A; if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y); }
      c.strokeStyle = "#2BFFB8"; c.lineWidth = 2.2; c.shadowColor = "#2BFFB8"; c.shadowBlur = 12; c.stroke(); c.shadowBlur = 0;
      c.fillStyle = "#2BFFB8"; c.beginPath(); c.arc(s.x, base - s.buf[(s.x - 1 + s.buf.length) % s.buf.length] * A, 4, 0, TAU); c.fill();
      const beat = s.ph > 0.38 && s.ph < 0.5;
      c.textAlign = "right"; label(c, "HR", w - 28, 140, "rgba(227,255,248,0.6)", 13); label(c, Math.round(bpm), w - 28, 196, beat ? "#FF4D6D" : "#2BFFB8", 54); label(c, "SpO₂ 98%   NIBP 118/76", w - 28, 226, "rgba(227,255,248,0.55)", 13); c.textAlign = "left";
    }
  };

  // ---------- MECHANICAL & PRODUCTION ----------
  W.ME = {
    bg: "#0D3B8C", fg: "#EEF4FF", accent: "#FFFFFF", accent2: "#FFB547", font: "cond",
    control: { label: "Input speed", min: 10, max: 300, value: 60, unit: " RPM", step: 5 },
    tagline: "Every concept machined to GATE tolerance.",
    hint: "Hover over a gear. Change the RPM below.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#0D3B8C"; c.fillRect(0, 0, w, h);
      grid(c, w, h, 20, "rgba(255,255,255,0.05)"); grid(c, w, h, 100, "rgba(255,255,255,0.09)");
      const U = Math.min(w, h * 1.6) / (w < 820 ? 1400 : 1100);
      const G = [{ x: w * (w < 820 ? 0.55 : 0.72), y: h * (w < 820 ? 0.68 : 0.42), r: 150 * U, n: 30 }, { x: 0, y: 0, r: 90 * U, n: 18 }, { x: 0, y: 0, r: 60 * U, n: 12 }, { x: 0, y: 0, r: 110 * U, n: 22 }];
      const mesh = (a, b, ang) => { const d = (a.r + b.r) * 0.98; b.x = a.x + Math.cos(ang) * d; b.y = a.y + Math.sin(ang) * d; };
      mesh(G[0], G[1], -0.35); mesh(G[1], G[2], -1.2); mesh(G[0], G[3], 2.2);
      s.a = (s.a || 0) + dt * (0.2 + p * 3);
      const ang = [s.a, -s.a * 30 / 18 + 0.17, s.a * 30 / 12, -s.a * 30 / 22 + 0.14];
      G.forEach((g, i) => {
        const hot = m.in && dist(m.x, m.y, g.x, g.y) < g.r;
        gear(c, g.x, g.y, g.r, g.n, ang[i], hot ? "#FFB547" : "rgba(255,255,255,0.9)", hot ? "rgba(255,181,71,0.12)" : null, hot ? 2 : 1.4);
        c.setLineDash([4, 4]); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(g.x - g.r - 20, g.y); c.lineTo(g.x + g.r + 20, g.y); c.moveTo(g.x, g.y - g.r - 20); c.lineTo(g.x, g.y + g.r + 20); c.stroke(); c.setLineDash([]);
        if (w >= 820) label(c, `Ø${Math.round(g.r * 2 / U)}  z=${g.n}  ${Math.round((10 + p * 290) * 30 / g.n)} rpm`, g.x + g.r * 0.72, g.y - g.r * 0.78, hot ? "#FFB547" : "rgba(255,255,255,0.7)", 11);
      });
      if (w >= 820) { c.strokeStyle = "rgba(255,255,255,0.6)"; c.strokeRect(w - 250, h - 92, 226, 68); c.beginPath(); c.moveTo(w - 250, h - 64); c.lineTo(w - 24, h - 64); c.stroke();
      label(c, "GARUDA GATE   DWG ME-01", w - 240, h - 72, "#fff", 11); label(c, "SCALE 1:2   SHEET 1/1", w - 240, h - 40, "rgba(255,255,255,0.7)", 11); }
    }
  };
  W.PI = {
    bg: "#1A1A1A", fg: "#F5F1E8", accent: "#FFB000", accent2: "#FF5B2E", font: "cond",
    control: { label: "Line speed", min: 5, max: 60, value: 20, unit: " units/min", step: 1 },
    tagline: "Optimise your preparation like a production line.",
    hint: "The robot arm follows your cursor.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#1A1A1A"; c.fillRect(0, 0, w, h);
      for (let x = -40; x < w + 40; x += 40) { c.fillStyle = "rgba(255,176,0,0.08)"; c.beginPath(); c.moveTo(x, h - 18); c.lineTo(x + 20, h - 18); c.lineTo(x + 40, h); c.lineTo(x + 20, h); c.fill(); }
      const by = h * 0.74, v = 40 + p * 220;
      s.off = ((s.off || 0) + v * dt) % 40; s.boxes = s.boxes || []; s.sp = (s.sp || 0) - dt;
      if (s.sp <= 0) { s.boxes.push({ x: -60, c: Math.random() < 0.2 }); s.sp = 140 / v + rnd(0, 0.6); }
      c.fillStyle = "#2B2B2B"; c.fillRect(0, by, w, 18); c.strokeStyle = "#FFB000"; c.lineWidth = 1;
      for (let x = -s.off; x < w; x += 40) { c.beginPath(); c.arc(x + 20, by + 9, 7, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x + 20, by + 9); c.lineTo(x + 20 + Math.cos(t * v / 7) * 7, by + 9 + Math.sin(t * v / 7) * 7); c.stroke(); }
      s.boxes = s.boxes.filter(b => { b.x += v * dt; c.fillStyle = b.c ? "#FF5B2E" : "#C9A66B"; c.fillRect(b.x, by - 44, 56, 44); c.strokeStyle = "rgba(0,0,0,0.35)"; c.strokeRect(b.x + 0.5, by - 43.5, 55, 43); c.beginPath(); c.moveTo(b.x + 28, by - 44); c.lineTo(b.x + 28, by - 30); c.stroke(); return b.x < w + 60; });
      const bx = w * (w < 820 ? 0.6 : 0.76), byy = by - 60, L1 = Math.min(200, h * 0.3), L2 = L1 * 0.85;
      let tx = m.in ? m.x : bx + Math.cos(t) * L1, ty = m.in ? m.y : byy - L1 + Math.sin(t * 1.3) * 40;
      let dx = tx - bx, dy = ty - byy, D = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 1);
      const a2 = Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
      const a1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(a2), L1 + L2 * Math.cos(a2));
      const ex = bx + Math.cos(a1) * L1, ey = byy + Math.sin(a1) * L1, fx = ex + Math.cos(a1 + a2) * L2, fy = ey + Math.sin(a1 + a2) * L2;
      c.fillStyle = "#333"; c.fillRect(bx - 40, byy, 80, by - byy); c.lineCap = "round";
      c.strokeStyle = "#FFB000"; c.lineWidth = 22; c.beginPath(); c.moveTo(bx, byy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = "#E89E00"; c.lineWidth = 16; c.beginPath(); c.moveTo(ex, ey); c.lineTo(fx, fy); c.stroke(); c.lineCap = "butt";
      [[bx, byy, 16], [ex, ey, 12]].forEach(([x, y, r]) => { c.fillStyle = "#1A1A1A"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = "#FFB000"; c.lineWidth = 3; c.stroke(); });
      c.strokeStyle = "#F5F1E8"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx - 12, fy + 14); c.lineTo(fx - 12, fy); c.lineTo(fx + 12, fy); c.lineTo(fx + 12, fy + 14); c.stroke();
      foot(c, `THROUGHPUT ${Math.round(5 + p * 55)} u/min   OEE ${(78 + p * 12).toFixed(1)}%`, w, h, "rgba(245,241,232,0.6)", 12);
    }
  };
  W.AE = {
    bg: "#050816", fg: "#E6ECFF", accent: "#7FB2FF", accent2: "#FF7A45", font: "wide",
    control: { label: "Angle of attack", min: -4, max: 16, value: 6, unit: "°", step: 0.5 },
    tagline: "Lift your score. From aerodynamics to propulsion.",
    hint: "Change the angle of attack and watch the flow.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.stars || s.w !== w) { s.w = w; s.stars = Array.from({ length: 160 }, () => [rnd(0, w), rnd(0, h), rnd(0.3, 1.4)]); s.pts = Array.from({ length: 700 }, () => ({ x: rnd(0, w), y: rnd(0, h) })); c.fillStyle = "#050816"; c.fillRect(0, 0, w, h); }
      c.fillStyle = "rgba(5,8,22,0.09)"; c.fillRect(0, 0, w, h);
      s.stars.forEach(([x, y, r]) => { c.fillStyle = `rgba(230,236,255,${0.3 + 0.3 * Math.sin(t + x)})`; c.fillRect(x, y, r, r); });
      const aoa = (-4 + p * 20) * Math.PI / 180, cx = w * (w < 820 ? 0.5 : 0.7), cy = h * (w < 820 ? 0.7 : 0.46), R = Math.min(w, h) * 0.12, U = 160;
      s.pts.forEach(q => {
        let x = q.x - cx, y = q.y - cy; const cs = Math.cos(aoa), sn = Math.sin(aoa);
        const xr = x * cs - y * sn, yr = x * sn + y * cs, r2 = xr * xr + yr * yr;
        let ux = U, uy = 0;
        if (r2 > R * R * 0.6) { const k = R * R / (r2 * r2); ux = U * (1 - k * (xr * xr - yr * yr)); uy = -U * k * 2 * xr * yr; ux += -yr / r2 * 3000 * aoa * 4; uy += xr / r2 * 3000 * aoa * 4; }
        const vx = ux * cs + uy * sn, vy = -ux * sn + uy * cs;
        const nx = q.x + vx * dt, ny = q.y + vy * dt;
        const speed = Math.hypot(vx, vy) / U;
        c.strokeStyle = speed > 1.15 ? "rgba(255,122,69,0.9)" : "rgba(127,178,255,0.75)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(nx, ny); c.stroke();
        q.x = nx; q.y = ny; if (q.x > w || q.y < 0 || q.y > h || Math.hypot(q.x - cx, q.y - cy) < R * 0.5) { q.x = rnd(-40, 0); q.y = rnd(0, h); }
      });
      c.save(); c.translate(cx, cy); c.rotate(-aoa); c.beginPath();
      const ch = R * 3.2; for (let i = 0; i <= 40; i++) { const xx = i / 40, yt = 0.12 / 0.2 * (0.2969 * Math.sqrt(xx) - 0.126 * xx - 0.3516 * xx * xx + 0.2843 * xx ** 3 - 0.1015 * xx ** 4); c.lineTo((xx - 0.35) * ch, -yt * ch * 1.1 - 0.04 * ch * Math.sin(Math.PI * xx)); }
      for (let i = 40; i >= 0; i--) { const xx = i / 40, yt = 0.12 / 0.2 * (0.2969 * Math.sqrt(xx) - 0.126 * xx - 0.3516 * xx * xx + 0.2843 * xx ** 3 - 0.1015 * xx ** 4); c.lineTo((xx - 0.35) * ch, yt * ch * 1.1 - 0.04 * ch * Math.sin(Math.PI * xx)); }
      c.closePath(); const ag = c.createLinearGradient(0, -ch * 0.1, 0, ch * 0.1); ag.addColorStop(0, "#DCE6FF"); ag.addColorStop(1, "#7F95C8"); c.fillStyle = ag; c.shadowColor = "#7FB2FF"; c.shadowBlur = 30; c.fill(); c.shadowBlur = 0; c.restore();
      const cl = (2 * Math.PI * aoa).toFixed(2); foot(c, `α = ${(-4 + p * 20).toFixed(1)}°   CL ≈ ${cl}   NACA 2412`, w, h, "rgba(230,236,255,0.7)", 12);
    }
  };
  W.NM = {
    bg: "#04213A", fg: "#E2F3FF", accent: "#3FC1E8", accent2: "#FFFFFF", font: "wide",
    control: { label: "Sea state", min: 1, max: 7, value: 3, unit: "", step: 1 },
    tagline: "Steady through hydrostatics, hydrodynamics and marine structures.",
    hint: "Raise the sea state and watch the hull respond.",
    draw(c, w, h, t, dt, m, p, s) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#071A30"); g.addColorStop(0.5, "#0B3557"); g.addColorStop(1, "#04213A"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const A = 6 + p * 30, wave = (x, k) => Math.sin(x * 0.008 * k + t * (1 + k * 0.3)) * A * (1 / k) + Math.sin(x * 0.019 + t * 1.7 + k) * A * 0.35 + (m.in ? Math.exp(-((x - m.x) ** 2) / 4000) * Math.sin(t * 6) * 8 : 0);
      const layers = [[1, h * 0.55, "rgba(63,193,232,0.25)"], [1.6, h * 0.62, "rgba(30,120,170,0.55)"], [2.3, h * 0.7, "rgba(10,60,100,0.85)"], [3, h * 0.8, "#04213A"]];
      layers.forEach(([k, y0, col], li) => {
        if (li === 2) {
          const sx = w * (w < 820 ? 0.55 : 0.68), y = y0 + wave(sx, k), slope = (wave(sx + 30, k) - wave(sx - 30, k)) / 60, L = Math.min(380, w * 0.32);
          c.save(); c.translate(sx, y - 6); c.rotate(Math.atan(slope));
          c.fillStyle = "#0B1A2B"; c.beginPath(); c.moveTo(-L / 2, -20); c.lineTo(L / 2 + 30, -20); c.lineTo(L / 2, 22); c.lineTo(-L / 2 + 20, 22); c.closePath(); c.fill();
          c.fillStyle = "#C9D6E3"; c.fillRect(-L * 0.25, -64, L * 0.32, 44); c.fillRect(-L * 0.2, -88, L * 0.14, 24); c.fillStyle = "#E25B45"; c.fillRect(-L / 2, 8, L + 20, 6);
          c.strokeStyle = "#3FC1E8"; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(-L / 2 - 30, 0); c.lineTo(L / 2 + 50, 0); c.stroke(); c.setLineDash([]);
          label(c, "WL", L / 2 + 54, 4, "#3FC1E8", 11); c.restore();
        }
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, y0 + wave(x, k)); c.lineTo(w, h); c.fillStyle = col; c.fill();
      });
      foot(c, `Sea state ${Math.round(1 + p * 6)}   Hs ≈ ${(0.1 + p * 6).toFixed(1)} m   GM 1.2 m`, w, h, "rgba(226,243,255,0.6)", 12);
    }
  };

  // ---------- CIVIL & EARTH ----------
  W.CE = {
    bg: "#EEF1F4", fg: "#1B2430", accent: "#1D4ED8", accent2: "#E5484D", font: "cond", light: true,
    control: { label: "Point load", min: 10, max: 200, value: 80, unit: " kN", step: 5 },
    tagline: "Load-tested preparation, from soils to structures.",
    hint: "Move along the bridge to place the load. Blue is tension, red is compression.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#EEF1F4"; c.fillRect(0, 0, w, h); grid(c, w, h, 24, "rgba(27,36,48,0.05)");
      const x0 = w * X0(w, 0.5), x1 = w * 0.96, yb = h * (w < 820 ? 0.72 : 0.6), H = Math.min(130, h * 0.2), n = 8, L = x1 - x0, P = 10 + p * 190;
      s.lx = lerp(s.lx ?? (x0 + L / 2), m.in ? clamp(m.x, x0, x1) : x0 + L * (0.5 + 0.35 * Math.sin(t * 0.6)), 0.12);
      const a = (s.lx - x0) / L, defl = (u) => (P / 200) * 26 * Math.sin(Math.PI * u) * (1 - Math.abs(u - a) * 0.7);
      const node = (i, top) => { const u = (i + (top ? 0.5 : 0)) / n; return [x0 + u * L, yb - (top ? H : 0) + defl(u)]; };
      const M = (u) => (u <= a ? P * (1 - a) * u : P * a * (1 - u));
      const Mmax = P * a * (1 - a) + 1e-6;
      const member = (A, B, f) => { const k = clamp(Math.abs(f) / Mmax, 0, 1); c.strokeStyle = f >= 0 ? `rgba(29,78,216,${0.35 + k * 0.65})` : `rgba(229,72,77,${0.35 + k * 0.65})`; c.lineWidth = 2 + k * 6; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); };
      for (let i = 0; i < n; i++) { member(node(i), node(i + 1), M((i + 0.5) / n)); }
      for (let i = 0; i < n - 1; i++) { member(node(i, true), node(i + 1, true), -M((i + 1) / n)); }
      for (let i = 0; i < n; i++) { const sh = (i + 0.5) / n < a ? P * (1 - a) : -P * a; member(node(i), node(i, true), sh * 0.5 * (i % 2 ? 1 : -1)); member(node(i, true), node(i + 1), -sh * 0.5 * (i % 2 ? 1 : -1)); }
      for (let i = 0; i <= n; i++) { const [x, y] = node(i); c.fillStyle = "#1B2430"; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
      for (let i = 0; i < n; i++) { const [x, y] = node(i, true); c.fillStyle = "#1B2430"; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
      [[x0, yb], [x1, yb]].forEach(([x, y], i) => { c.fillStyle = "#1B2430"; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x - 14, y + 26); c.lineTo(x + 14, y + 26); c.fill(); if (i) { c.beginPath(); c.arc(x - 7, y + 31, 4, 0, TAU); c.arc(x + 7, y + 31, 4, 0, TAU); c.fill(); } c.fillRect(x - 22, y + 36, 44, 3); });
      const ly = yb + defl(a) + 4; c.strokeStyle = "#1B2430"; c.fillStyle = "#1B2430"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s.lx, ly + 70 + P * 0.2); c.lineTo(s.lx, ly + 10); c.stroke(); c.beginPath(); c.moveTo(s.lx, ly + 6); c.lineTo(s.lx - 8, ly + 20); c.lineTo(s.lx + 8, ly + 20); c.fill();
      c.textAlign = "center"; label(c, `P = ${Math.round(P)} kN`, s.lx, ly + 92 + P * 0.2, "#1B2430", 13); c.textAlign = "left";
      foot(c, `RA = ${(P * (1 - a)).toFixed(0)} kN   RB = ${(P * a).toFixed(0)} kN   Mmax = ${(P * a * (1 - a) * 24).toFixed(0)} kN·m`, w, h, "rgba(27,36,48,0.65)", 12);
    }
  };
  W.MN = {
    bg: "#0E0B08", fg: "#F2E6D8", accent: "#FFB347", accent2: "#C0A080", font: "cond",
    control: { label: "Cap-lamp beam", min: 80, max: 360, value: 180, unit: " px", step: 10 },
    tagline: "Dig deep into every topic that matters.",
    hint: "Your cursor is a cap lamp. Explore the strata.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.layers || s.w !== w) {
        s.w = w; const cols = ["#5B4636", "#7A5C3E", "#3E3A36", "#8C6D46", "#4B3B2E", "#2E2A26", "#6B5440"]; s.layers = []; let y = h * 0.12;
        cols.forEach(col => { const pts = []; for (let x = 0; x <= w + 40; x += 40) pts.push(y + Math.sin(x * 0.004 + y) * 18 + rnd(-6, 6)); s.layers.push({ col, pts }); y += h * rnd(0.1, 0.16); });
        s.ore = Array.from({ length: 90 }, () => [rnd(0, w), rnd(h * 0.2, h), rnd(1, 3)]);
      }
      c.fillStyle = "#1A140F"; c.fillRect(0, 0, w, h);
      s.layers.forEach(L => { c.beginPath(); c.moveTo(0, h); L.pts.forEach((y, i) => c.lineTo(i * 40, y)); c.lineTo(w, h); c.fillStyle = L.col; c.fill(); });
      s.ore.forEach(([x, y, r]) => { c.fillStyle = `rgba(255,214,120,${0.5 + 0.5 * Math.sin(t * 3 + x)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      const sx = w * 0.78; c.fillStyle = "#0E0B08"; c.fillRect(sx - 30, 0, 60, h * 0.88); c.strokeStyle = "#C0A080"; c.lineWidth = 2; c.strokeRect(sx - 30, 0, 60, h * 0.88);
      const cy = h * 0.1 + (Math.sin(t * 0.5) * 0.5 + 0.5) * h * 0.65; c.strokeStyle = "#C0A080"; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, cy); c.stroke(); c.fillStyle = "#FFB347"; c.fillRect(sx - 22, cy, 44, 34);
      c.fillStyle = "#0E0B08"; c.fillRect(sx - 30 - w * 0.3, h * 0.55, w * 0.3, 40); c.fillRect(sx + 30, h * 0.78, w * 0.25, 36);
      const lx = m.in ? m.x : w * 0.5 + Math.cos(t * 0.4) * w * 0.2, ly = m.in ? m.y : h * 0.55 + Math.sin(t * 0.6) * h * 0.15, R = 80 + p * 280;
      const gr = c.createRadialGradient(lx, ly, R * 0.1, lx, ly, R); gr.addColorStop(0, "rgba(14,11,8,0)"); gr.addColorStop(0.7, "rgba(14,11,8,0.55)"); gr.addColorStop(1, "rgba(14,11,8,0.94)");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      foot(c, `Depth ${Math.round((cy / h) * 640)} m   CH₄ 0.2%   O₂ 20.6%`, w, h, "#FFB347", 12);
    }
  };
  W.AG = {
    bg: "#F2F6E8", fg: "#1F2A12", accent: "#4C8C2B", accent2: "#E0A100", font: "wide", light: true,
    control: { label: "Wind", min: 0, max: 40, value: 12, unit: " km/h", step: 1 },
    tagline: "Grow your score, season by season.",
    hint: "Brush your cursor through the crop.",
    draw(c, w, h, t, dt, m, p, s) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#DCEBF7"); g.addColorStop(0.55, "#F2F6E8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "#F4C542"; c.beginPath(); c.arc(w * 0.82, h * 0.18, 46, 0, TAU); c.fill();
      c.fillStyle = "rgba(244,197,66,0.2)"; c.beginPath(); c.arc(w * 0.82, h * 0.18, 70 + Math.sin(t) * 6, 0, TAU); c.fill();
      c.fillStyle = "#A8C686"; c.beginPath(); c.moveTo(0, h * 0.58); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * 0.56 + Math.sin(x * 0.004) * 20); c.lineTo(w, h); c.lineTo(0, h); c.fill();
      [["#6B4A2B", 0.86], ["#56391F", 0.93]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(0, h * y, w, h); });
      const wind = p;
      for (let row = 0; row < 5; row++) {
        const yb = h * (0.62 + row * 0.055), hgt = 40 + row * 14, gap = 22 - row * 2;
        for (let x = (row % 2) * gap / 2; x < w; x += gap) {
          let bend = Math.sin(t * 2 + x * 0.02 + row) * (0.05 + wind * 0.35) + wind * 0.2;
          if (m.in && Math.abs(m.x - x) < 70 && Math.abs(m.y - (yb - hgt / 2)) < 80) bend += (x - m.x) / 70 * 0.6;
          const tx = x + Math.sin(bend) * hgt, ty = yb - Math.cos(bend) * hgt;
          c.strokeStyle = row < 2 ? "#7FA84A" : "#4C8C2B"; c.lineWidth = 2 + row * 0.4; c.beginPath(); c.moveTo(x, yb); c.quadraticCurveTo(x + Math.sin(bend) * hgt * 0.3, yb - hgt * 0.6, tx, ty); c.stroke();
          c.fillStyle = "#E0A100"; c.beginPath(); c.ellipse(tx, ty, 3 + row * 0.5, 8 + row, bend, 0, TAU); c.fill();
        }
      }
      foot(c, `Soil moisture 28%   ET₀ 4.6 mm/day   Wind ${Math.round(p * 40)} km/h`, w, h, "rgba(255,255,255,0.8)", 12);
    }
  };
  W.PE = {
    bg: "#0B0906", fg: "#F5EBDC", accent: "#FF7B00", accent2: "#8A7A66", font: "cond",
    control: { label: "Pump pressure", min: 50, max: 500, value: 180, unit: " psi", step: 10 },
    tagline: "From reservoir to rank, prepared under pressure.",
    hint: "Move the cursor to steer the drill bit.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.grains || s.w !== w) { s.w = w; s.grains = Array.from({ length: 260 }, () => [rnd(0, w), rnd(h * 0.5, h * 0.9), rnd(6, 16)]); s.oil = Array.from({ length: 140 }, () => ({ x: rnd(0, w), y: rnd(h * 0.52, h * 0.88) })); }
      c.fillStyle = "#0B0906"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#2A2118"; c.fillRect(0, h * 0.25, w, h * 0.25); c.fillStyle = "#3A2E22"; c.fillRect(0, h * 0.48, w, h * 0.44); c.fillStyle = "#1C1712"; c.fillRect(0, h * 0.9, w, h);
      s.grains.forEach(([x, y, r]) => { c.fillStyle = "#4E3F2F"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      const wx = m.in ? clamp(m.x, w * 0.35, w * 0.95) : w * 0.68; s.wx = lerp(s.wx || wx, wx, 0.05);
      c.fillStyle = "#8A7A66"; c.fillRect(s.wx - 6, h * 0.2, 12, h * 0.62);
      c.save(); c.translate(s.wx, h * 0.82); c.rotate(t * 6); c.fillStyle = "#FF7B00"; for (let k = 0; k < 3; k++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(12, 6); c.lineTo(12, -6); c.fill(); } c.restore();
      const dx = s.wx; c.strokeStyle = "#8A7A66"; c.lineWidth = 3; c.beginPath(); c.moveTo(dx - 50, h * 0.2); c.lineTo(dx, h * 0.02); c.lineTo(dx + 50, h * 0.2); for (let k = 1; k < 5; k++) { const y = h * 0.2 - k * h * 0.036, half = 50 - k * 10; c.moveTo(dx - half, y); c.lineTo(dx + half, y); } c.stroke();
      s.oil.forEach(o => { const dxo = s.wx - o.x, dyo = h * 0.8 - o.y, d = Math.hypot(dxo, dyo) + 1; const v = (20 + p * 160) * (1 + 120 / d); o.x += dxo / d * v * dt + rnd(-1, 1); o.y += dyo / d * v * dt * 0.4 + rnd(-1, 1); if (d < 14) { o.x = Math.random() < 0.5 ? rnd(0, w * 0.2) : rnd(w * 0.8, w); o.y = rnd(h * 0.52, h * 0.88); } c.fillStyle = "#FF7B00"; c.beginPath(); c.arc(o.x, o.y, 2.6, 0, TAU); c.fill(); });
      for (let k = 0; k < 8; k++) { const y = h * 0.8 - ((t * (60 + p * 200) + k * 50) % (h * 0.6)); c.fillStyle = "rgba(255,123,0,0.8)"; c.beginPath(); c.arc(s.wx, y, 3, 0, TAU); c.fill(); }
      foot(c, `BHP ${Math.round(1800 + p * 2200)} psi   Q ${Math.round(200 + p * 1800)} bbl/day   φ 22%  k 150 mD`, w, h, "rgba(245,235,220,0.6)", 12);
    }
  };
  W.ES = {
    bg: "#EAF5F1", fg: "#10302A", accent: "#0E9F7E", accent2: "#7A6A5A", font: "wide", light: true,
    control: { label: "Emissions", min: 0, max: 100, value: 55, unit: " %", step: 1 },
    tagline: "Clean concepts, clear air, clear GATE.",
    hint: "Your cursor is a filter. Clean the air.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.city || s.w !== w) { s.w = w; s.city = []; let x = w * X0(w, 0.5); while (x < w) { const bw = rnd(30, 70); s.city.push([x, bw, rnd(60, 220), Math.random() < 0.3]); x += bw + rnd(2, 10); } s.pp = []; s.clean = 0; }
      c.fillStyle = "#EAF5F1"; c.fillRect(0, 0, w, h);
      s.city.forEach(([x, bw, bh, ch]) => { if (ch && Math.random() < 0.05 + p * 0.6) s.pp.push({ x: x + bw / 2, y: h * 0.88 - bh - 30, vx: rnd(-10, 30), vy: rnd(-40, -20), r: rnd(4, 10), c: 0 }); });
      s.pp = s.pp.filter(q => {
        q.x += q.vx * dt; q.y += q.vy * dt; q.vy *= 0.995; q.r += dt * 2;
        if (!q.c && m.in && dist(q.x, q.y, m.x, m.y) < 80) { q.c = 1; s.clean++; }
        if (q.c) { q.c += dt; c.fillStyle = `rgba(14,159,126,${Math.max(0, 0.8 - q.c * 0.6)})`; c.beginPath(); c.ellipse(q.x, q.y, 5, 2.5, q.c * 3, 0, TAU); c.fill(); return q.c < 1.5; }
        c.fillStyle = `rgba(90,85,80,${clamp(0.35 - q.r / 120, 0, 0.35)})`; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill();
        return q.y > -40 && q.r < 40;
      });
      s.city.forEach(([x, bw, bh, ch]) => { c.fillStyle = "#2E4A44"; c.fillRect(x, h * 0.88 - bh, bw, bh); if (ch) c.fillRect(x + bw / 2 - 5, h * 0.88 - bh - 30, 10, 30); c.fillStyle = "rgba(255,230,150,0.6)"; for (let yy = h * 0.88 - bh + 10; yy < h * 0.86; yy += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if ((xx * yy) % 7 < 3) c.fillRect(xx, yy, 5, 7); });
      c.fillStyle = "#10302A"; c.fillRect(0, h * 0.88, w, h);
      if (m.in) { c.strokeStyle = "rgba(14,159,126,0.5)"; c.setLineDash([4, 4]); c.beginPath(); c.arc(m.x, m.y, 80, 0, TAU); c.stroke(); c.setLineDash([]); }
      const aqi = Math.round(40 + p * 200 - Math.min(80, s.clean * 0.2));
      foot(c, `AQI ${aqi}   PM2.5 ${Math.round(aqi * 0.42)} µg/m³   Particles cleaned ${s.clean}`, w, h, "rgba(234,245,241,0.85)", 12);
    }
  };

  // ---------- CHEMICAL, BIO & MATERIALS ----------
  W.CH = {
    bg: "#0A0F1E", fg: "#EAF4FF", accent: "#FF3D9A", accent2: "#00D4FF", font: "wide",
    control: { label: "Temperature", min: 250, max: 900, value: 420, unit: " K", step: 10 },
    tagline: "Balance every equation, from mass transfer to kinetics.",
    hint: "Heat the reactor. Your cursor is a hot spot.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.P || s.w !== w) { s.w = w; s.lx = w * X0(w, 0.48); s.P = Array.from({ length: 110 }, (_, i) => ({ x: rnd(s.lx, w), y: rnd(0, h), vx: rnd(-1, 1), vy: rnd(-1, 1), k: i % 2 ? "A" : "B", life: 0 })); s.rx = 0; }
      c.fillStyle = "rgba(10,15,30,0.4)"; c.fillRect(0, 0, w, h);
      const T = 250 + p * 650, base = Math.sqrt(T) * 6;
      s.P.forEach(q => {
        const sp = Math.hypot(q.vx, q.vy) || 1, hot = m.in && dist(q.x, q.y, m.x, m.y) < 120 ? 1.8 : 1;
        q.vx = q.vx / sp * base * hot * (q.k === "C" ? 0.6 : 1); q.vy = q.vy / sp * base * hot * (q.k === "C" ? 0.6 : 1);
        if (q.k === "C2") return; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.x < s.lx || q.x > w) { q.vx *= -1; q.x = clamp(q.x, s.lx, w); } if (q.y < 0 || q.y > h) { q.vy *= -1; q.y = clamp(q.y, 0, h); }
        if (q.k === "C") { q.life -= dt; if (q.life <= 0) { q.k = "A"; const o = s.P.find(z => z.k === "C2"); if (o) { o.k = "B"; o.x = q.x + 10; o.y = q.y; o.vx = -q.vx; o.vy = -q.vy; } } }
      });
      for (let i = 0; i < s.P.length; i++) for (let j = i + 1; j < s.P.length; j++) {
        const a = s.P[i], b = s.P[j]; if (!((a.k === "A" && b.k === "B") || (a.k === "B" && b.k === "A"))) continue;
        if (Math.abs(a.x - b.x) < 12 && Math.abs(a.y - b.y) < 12 && Math.random() < (T - 300) / 900) { a.k = "C"; a.life = rnd(2, 5); b.k = "C2"; s.rx++; }
      }
      s.P.forEach(q => {
        if (q.k === "C2") return;
        const col = q.k === "A" ? "#FF3D9A" : q.k === "B" ? "#00D4FF" : "#F4F0FF", r = q.k === "C" ? 8 : 5;
        c.fillStyle = col; c.shadowColor = col; c.shadowBlur = q.k === "C" ? 16 : 6; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill();
        if (q.k === "C") { c.fillStyle = "#FF3D9A"; c.beginPath(); c.arc(q.x - 6, q.y, 4, 0, TAU); c.fill(); c.fillStyle = "#00D4FF"; c.beginPath(); c.arc(q.x + 6, q.y, 4, 0, TAU); c.fill(); }
      });
      c.shadowBlur = 0;
      const nA = s.P.filter(q => q.k === "A").length, nC = s.P.filter(q => q.k === "C").length;
      foot(c, `A + B ⇌ AB    T = ${Math.round(T)} K    [A] ${nA}   [AB] ${nC}   reactions ${s.rx}`, w, h, "rgba(234,244,255,0.65)", 12);
    }
  };
  W.BT = {
    bg: "#070512", fg: "#F3ECFF", accent: "#FF4FA3", accent2: "#4FD1FF", font: "wide",
    control: { label: "Spin", min: 0, max: 100, value: 35, unit: " %", step: 1 },
    tagline: "Decode the syllabus, base pair by base pair.",
    hint: "Move up and down to stretch the helix.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#070512"; c.fillRect(0, 0, w, h);
      if (!s.cells || s.w !== w) { s.w = w; s.cells = Array.from({ length: 24 }, () => [rnd(0, w), rnd(0, h), rnd(8, 30), rnd(0, TAU)]); }
      s.cells.forEach(([x, y, r, ph]) => { c.strokeStyle = "rgba(255,79,163,0.12)"; c.beginPath(); c.arc(x + Math.sin(t * 0.3 + ph) * 10, y + Math.cos(t * 0.2 + ph) * 10, r, 0, TAU); c.stroke(); });
      s.r = (s.r || 0) + dt * (0.3 + p * 3);
      const cy = h * (w < 820 ? 0.7 : 0.5), A = m.in ? clamp(Math.abs(m.y - cy), 40, h * 0.3) : h * 0.18, x0 = w * X0(w, 0.5), k = 0.022;
      const pairs = ["AT", "GC", "TA", "CG"], pc = { A: "#FF4FA3", T: "#4FD1FF", G: "#B78CFF", C: "#7CF2B4" };
      const items = [];
      for (let x = x0; x < w + 20; x += 18) {
        const ph = x * k + s.r, y1 = cy + Math.sin(ph) * A, y2 = cy + Math.sin(ph + Math.PI) * A, z = Math.cos(ph);
        items.push({ x, y1, y2, z, pr: pairs[Math.floor(x / 18) % 4] });
      }
      items.forEach(it => { const [a, b] = it.pr; c.lineWidth = 3; c.strokeStyle = hexA(pc[a], 0.35 + 0.4 * Math.abs(it.z)); c.beginPath(); c.moveTo(it.x, it.y1); c.lineTo(it.x, (it.y1 + it.y2) / 2); c.stroke(); c.strokeStyle = hexA(pc[b], 0.35 + 0.4 * Math.abs(it.z)); c.beginPath(); c.moveTo(it.x, (it.y1 + it.y2) / 2); c.lineTo(it.x, it.y2); c.stroke(); });
      [["y1", 1], ["y2", -1]].forEach(([key, sg]) => { c.beginPath(); items.forEach((it, i) => i ? c.lineTo(it.x, it[key]) : c.moveTo(it.x, it[key])); c.strokeStyle = sg > 0 ? "#FF4FA3" : "#4FD1FF"; c.lineWidth = 4; c.stroke(); });
      items.forEach(it => { [["y1", 1, "#FF4FA3"], ["y2", -1, "#4FD1FF"]].forEach(([key, sg, col]) => { const r = 4 + 2.5 * (sg * it.z + 1); c.fillStyle = col; c.beginPath(); c.arc(it.x, it[key], r, 0, TAU); c.fill(); }); });
      foot(c, "5′-ATGCGTACCTGA-3′   GC content 52%   Tm ≈ 64 °C", w, h, "rgba(243,236,255,0.6)", 12);
    }
  };
  W.MT = {
    bg: "#0D0806", fg: "#FFEFE2", accent: "#FF6A1A", accent2: "#FFD27A", font: "cond",
    control: { label: "Temperature", min: 25, max: 1500, value: 600, unit: " °C", step: 25 },
    tagline: "Forge your preparation at the right temperature.",
    hint: "Heat the lattice. Push atoms with your cursor to create a dislocation.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#0D0806"; c.fillRect(0, 0, w, h);
      const sp = 34, amp = 0.5 + p * 7, heat = p;
      const col = heat < 0.33 ? `rgb(${120 + heat * 400},${30 + heat * 60},20)` : heat < 0.66 ? `rgb(255,${80 + (heat - 0.33) * 400},${30})` : `rgb(255,${210 + (heat - 0.66) * 120},${(heat - 0.66) * 600})`;
      const pos = (i, j) => { let x = w * X0(w, 0.5) + i * sp + (j % 2) * sp / 2, y = j * sp * 0.87 + 20; x += Math.sin(t * 13 + i * 3.1 + j * 1.7) * amp; y += Math.cos(t * 11 + i * 2.3 + j * 2.9) * amp; if (m.in) { const d = dist(x, y, m.x, m.y); if (d < 110) { const f = (110 - d) / 110 * 26; x += (x - m.x) / (d + 1) * f; y += (y - m.y) / (d + 1) * f; } } return [x, y]; };
      const ni = Math.ceil(w * (1 - X0(w, 0.5)) / sp) + 1, nj = Math.ceil(h / (sp * 0.87));
      const P = []; for (let j = 0; j < nj; j++) { P[j] = []; for (let i = 0; i < ni; i++) P[j][i] = pos(i, j); }
      c.strokeStyle = hexA("#FF6A1A", 0.18 + heat * 0.25); c.lineWidth = 1;
      for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const [x, y] = P[j][i]; c.beginPath(); if (i + 1 < ni) { c.moveTo(x, y); c.lineTo(...P[j][i + 1]); } if (j + 1 < nj) { c.moveTo(x, y); c.lineTo(...P[j + 1][i]); } c.stroke(); }
      c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 6 + heat * 20;
      for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const [x, y] = P[j][i]; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
      c.shadowBlur = 0;
      const T = 25 + p * 1475, phase = T < 727 ? "α-ferrite + pearlite" : T < 912 ? "α + γ (two-phase)" : T < 1394 ? "γ-austenite (FCC)" : "δ-ferrite (BCC)";
      foot(c, `T = ${Math.round(T)} °C   ${phase}   Fe–C, 0.4% C`, w, h, "rgba(255,239,226,0.7)", 12);
    }
  };
  W.TF = {
    bg: "#F6F2FA", fg: "#2A1730", accent: "#C2185B", accent2: "#3F51B5", font: "wide", light: true,
    control: { label: "Weave density", min: 8, max: 30, value: 16, unit: " ends/cm", step: 1 },
    tagline: "Weave every subject into one strong preparation.",
    hint: "Hover over the cloth to lift a thread.",
    draw(c, w, h, t, dt, m, p, s) {
      c.fillStyle = "#F6F2FA"; c.fillRect(0, 0, w, h);
      const gap = Math.round(44 - p * 28), x0 = w * X0(w, 0.52), cols = Math.ceil((w - x0) / gap), rows = Math.ceil(h / gap);
      s.rows = Math.min(rows, (s.rows || 0) + dt * (2 + p * 6)); const done = Math.floor(s.rows);
      if (s.rows >= rows) s.rows = 0;
      const warpC = ["#3F51B5", "#5C6BC0", "#283593"], weftC = ["#C2185B", "#E91E63", "#AD1457"];
      const over = (i, j) => ((i + j) % 4) < 2;
      for (let i = 0; i < cols; i++) { const x = x0 + i * gap + gap / 2, hot = m.in && Math.abs(m.x - x) < gap / 2; c.strokeStyle = hot ? "#FFC107" : warpC[i % 3]; c.lineWidth = gap * 0.55; c.globalAlpha = 0.95; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let j = 0; j < done; j++) {
        const y = h - (j + 0.5) * gap, hot = m.in && Math.abs(m.y - y) < gap / 2;
        for (let i = 0; i < cols; i++) { if (!over(i, j)) continue; const x = x0 + i * gap; c.fillStyle = hot ? "#FFC107" : weftC[j % 3]; c.fillRect(x - 1, y - gap * 0.28, gap + 2, gap * 0.56); }
        c.strokeStyle = "rgba(0,0,0,0.08)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y + gap * 0.28); c.lineTo(w, y + gap * 0.28); c.stroke();
      }
      c.globalAlpha = 1;
      const shY = h - (done + 0.5) * gap, shX = x0 + ((Math.sin(t * (2 + p * 4)) + 1) / 2) * (w - x0 - 60);
      c.fillStyle = "#5D4037"; c.beginPath(); c.ellipse(shX + 30, shY, 34, 9, 0, 0, TAU); c.fill(); c.fillStyle = "#FFC107"; c.fillRect(shX + 20, shY - 2, 20, 4);
      foot(c, `2/2 twill   ${Math.round(8 + p * 22)} ends/cm   GSM ≈ ${Math.round(120 + p * 160)}`, w, h, "rgba(42,23,48,0.75)", 12);
    }
  };

  // ---------- SCIENCES ----------
  W.XE = {
    bg: "#0B0F14", fg: "#EEF3F8", accent: "#F2B400", accent2: "#8AB4FF", font: "wide",
    control: { label: "Field strength", min: 0, max: 100, value: 50, unit: " %", step: 1 },
    tagline: "Mathematics plus your choice of sciences, all in one paper.",
    hint: "Your cursor is a vortex. Stir the field.",
    draw(c, w, h, t, dt, m, p, s) {
      if (!s.P || s.w !== w) { s.w = w; s.P = Array.from({ length: 1400 }, () => ({ x: rnd(0, w), y: rnd(0, h), a: rnd(0, 1) })); c.fillStyle = "#0B0F14"; c.fillRect(0, 0, w, h); }
      c.fillStyle = "rgba(11,15,20,0.07)"; c.fillRect(0, 0, w, h);
      const S = 30 + p * 120;
      s.P.forEach(q => {
        const ang = flow(q.x, q.y, t) * 1.3; let vx = Math.cos(ang) * S, vy = Math.sin(ang) * S;
        if (m.in) { const dx = q.x - m.x, dy = q.y - m.y, d2 = dx * dx + dy * dy + 400; vx += -dy / d2 * 9000; vy += dx / d2 * 9000; }
        const nx = q.x + vx * dt, ny = q.y + vy * dt;
        c.strokeStyle = q.a > 0.5 ? "rgba(242,180,0,0.75)" : "rgba(138,180,255,0.7)"; c.lineWidth = 1.3; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(nx, ny); c.stroke();
        q.x = nx; q.y = ny; if (q.x < 0 || q.x > w || q.y < 0 || q.y > h || Math.random() < 0.003) { q.x = rnd(0, w); q.y = rnd(0, h); }
      });
      foot(c, "∇·u = 0     ∂u/∂t + (u·∇)u = −∇p/ρ + ν∇²u", w, h, "rgba(238,243,248,0.6)", 13);
    }
  };

  // ---------- runner ----------
  function mount(canvas, code, getP) {
    const world = W[code]; if (!world) return () => {};
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = performance.now(), t = 0, visible = true, running = true;
    const m = { x: 0, y: 0, in: false }, s = {};
    const size = () => { const r = canvas.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2); w = r.width; h = r.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = world.bg; ctx.fillRect(0, 0, w, h); };
    size();
    const ro = new ResizeObserver(() => { size(); }); ro.observe(canvas);
    const mv = (e) => { const r = canvas.getBoundingClientRect(); const pt = e.touches ? e.touches[0] : e; m.x = pt.clientX - r.left; m.y = pt.clientY - r.top; m.in = m.x >= 0 && m.y >= 0 && m.x <= r.width && m.y <= r.height; };
    const out = () => { m.in = false; };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerleave", out); host.addEventListener("touchmove", mv, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && visible && running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", onVis);
    function frame(now) {
      raf = 0; if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      try { world.draw(ctx, w, h, t, dt, m, getP(), s); } catch (e) { console.error(e); running = false; return; }
      if (reduce) return; // one calm frame only
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    if (reduce) { for (let i = 0; i < 40; i++) world.draw(ctx, w, h, i * 0.05, 0.05, m, getP(), s); }
    else raf = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); host.removeEventListener("pointermove", mv); host.removeEventListener("pointerleave", out); };
  }


  // Small live preview for PYQ tiles: renders a settled frame when visible, animates while hovered.
  function thumb(canvas, code, p) {
    const world = W[code]; if (!world) return () => {};
    const ctx = canvas.getContext("2d"), s = {}, m = { x: 0, y: 0, in: false };
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, t = 0, raf = 0, hover = false, ready = false;
    const draw = (dt) => { THUMB = true; try { world.draw(ctx, w, h, t, dt, m, p, s); } catch (e) {} THUMB = false; t += dt; };
    const size = () => { const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const settle = () => { size(); ctx.fillStyle = world.bg; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 45; i++) draw(1 / 30); ready = true; };
    const loop = () => { if (!hover) { raf = 0; return; } draw(1 / 60); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !ready) settle(); }); io.observe(canvas);
    const host = canvas.closest("a,button,div");
    const enter = () => { if (reduce || !ready) return; hover = true; if (!raf) raf = requestAnimationFrame(loop); };
    const leave = () => { hover = false; m.in = false; };
    const mv = (e) => { const r = canvas.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.in = true; };
    host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave); host.addEventListener("pointermove", mv);
    host.addEventListener("focus", enter); host.addEventListener("blur", leave);
    return () => { hover = false; cancelAnimationFrame(raf); io.disconnect(); };
  }
  window.GarudaWorlds = { W, mount, thumb };
})();
