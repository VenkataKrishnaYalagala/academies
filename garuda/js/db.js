// Data layer. One interface, two backends:
//  - Supabase (real accounts and database) when config.js has keys
//  - Demo mode (this browser's storage) otherwise
(function () {
  const cfg = window.GARUDA_CONFIG || {};
  const LIVE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const TABLES = ["courses", "resources", "tests", "attempts", "enquiries", "doubts", "profiles"];

  // ---------- Demo backend ----------
  const mem = {};
  const store = {
    get(k) { try { const v = localStorage.getItem("garuda:" + k); return v ? JSON.parse(v) : null; } catch (e) { return mem[k] ?? null; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem("garuda:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  function seedDemo() {
    if (store.get("seeded_v2")) return;
    const S = window.GARUDA_SEED;
    store.set("settings", S.settings);
    store.set("courses", S.courses);
    store.set("resources", S.resources);
    store.set("tests", S.tests);
    store.set("attempts", []);
    store.set("enquiries", []);
    store.set("doubts", []);
    store.set("profiles", [
      { id: "admin-demo", email: "admin@garuda.demo", password: "admin123", full_name: "Krishna (admin)", phone: "", branch: "All", role: "admin", created_at: new Date().toISOString() }
    ]);
    store.set("seeded_v2", true);
  }

  const demo = {
    mode: "demo",
    async init() { seedDemo(); },
    async getSettings() { return store.get("settings") || {}; },
    async saveSettings(s) { store.set("settings", s); return s; },
    async list(table, filter) {
      let rows = store.get(table) || [];
      if (filter) rows = rows.filter(r => Object.entries(filter).every(([k, v]) => r[k] === v));
      return rows.map(r => { if (table === "profiles") { const { password, ...rest } = r; return rest; } return r; });
    },
    async upsert(table, row) {
      const rows = store.get(table) || [];
      if (!row.id) row.id = uid();
      if (!row.created_at) row.created_at = new Date().toISOString();
      const i = rows.findIndex(r => r.id === row.id);
      if (i >= 0) rows[i] = { ...rows[i], ...row }; else rows.push(row);
      store.set(table, rows);
      return row;
    },
    async remove(table, id) { store.set(table, (store.get(table) || []).filter(r => r.id !== id)); },
    async signUp({ email, password, full_name, phone, branch }) {
      email = email.trim().toLowerCase();
      const rows = store.get("profiles") || [];
      if (rows.some(r => r.email === email)) throw new Error("An account with this email already exists. Log in instead.");
      const p = { id: uid(), email, password, full_name, phone, branch, role: "student", created_at: new Date().toISOString() };
      rows.push(p); store.set("profiles", rows); store.set("session", p.id);
      return p;
    },
    async signIn({ email, password }) {
      email = email.trim().toLowerCase();
      const p = (store.get("profiles") || []).find(r => r.email === email && r.password === password);
      if (!p) throw new Error("Email or password is incorrect.");
      store.set("session", p.id); return p;
    },
    async signOut() { store.set("session", null); },
    async currentUser() {
      const id = store.get("session"); if (!id) return null;
      const p = (store.get("profiles") || []).find(r => r.id === id);
      if (!p) return null; const { password, ...rest } = p; return rest;
    },
    async resetDemo() { localStorage && Object.keys(localStorage).filter(k => k.startsWith("garuda:")).forEach(k => localStorage.removeItem(k)); for (const k in mem) delete mem[k]; seedDemo(); }
  };

  // ---------- Supabase backend ----------
  let sb = null;
  const live = {
    mode: "live",
    async init() {
      const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      sb = mod.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    },
    async getSettings() {
      const { data, error } = await sb.from("settings").select("value").eq("key", "site").maybeSingle();
      if (error) throw error; return data ? data.value : {};
    },
    async saveSettings(s) {
      const { error } = await sb.from("settings").upsert({ key: "site", value: s });
      if (error) throw error; return s;
    },
    async list(table, filter) {
      let q = sb.from(table).select("*");
      if (filter) for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
      const { data, error } = await q; if (error) throw error; return data || [];
    },
    async upsert(table, row) {
      if (table === "enquiries" && !row.id) { // visitors can send but not read enquiries
        const { error } = await sb.from(table).insert(row); if (error) throw error; return row;
      }
      const { data, error } = await sb.from(table).upsert(row).select().single();
      if (error) throw error; return data;
    },
    async remove(table, id) { const { error } = await sb.from(table).delete().eq("id", id); if (error) throw error; },
    async signUp({ email, password, full_name, phone, branch }) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name, phone, branch } } });
      if (error) throw error;
      if (!data.session) throw new Error("Account created. Check your email and click the confirmation link, then log in.");
      return this.currentUser();
    },
    async signIn({ email, password }) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message === "Invalid login credentials" ? "Email or password is incorrect." : error.message);
      return this.currentUser();
    },
    async signOut() { await sb.auth.signOut(); },
    async currentUser() {
      const { data } = await sb.auth.getUser(); if (!data.user) return null;
      const { data: p } = await sb.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
      return p || { id: data.user.id, email: data.user.email, role: "student", full_name: "" };
    }
  };

  window.DB = LIVE ? live : demo;
  window.DB.TABLES = TABLES;
})();
