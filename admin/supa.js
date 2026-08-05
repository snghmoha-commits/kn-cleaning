/* ============================================================================
   KN CLEANING — ADMIN · Intégration Supabase
   ----------------------------------------------------------------------------
   Branche l'admin sur Supabase SANS toucher aux pages : le cache local reste
   la source de lecture (synchrone), et chaque écriture est répercutée dans
   le cloud. L'auth passe par Supabase Auth. Si KN_SUPABASE.enabled = false,
   tout retombe automatiquement en mode local (démo hors-ligne).
   ============================================================================ */
(function () {
  const CFG = window.KN_SUPABASE || { enabled: false };
  const S = window.KNStore, R = window.KNRepo;

  // Correspondance table ↔ clé de cache local + mapping camelCase/snake_case
  const TABLES = {
    customers: { key: S.KEYS.customers, map: { firstName: "first_name", lastName: "last_name", phone: "phone", email: "email", address: "address", zip: "zip", city: "city", lang: "lang", notes: "notes", demo: "demo", createdAt: "created_at" } },
    vehicles:  { key: S.KEYS.vehicles,  map: { customerId: "customer_id", brand: "brand", model: "model", plate: "plate", type: "type", color: "color", year: "year", notes: "notes", archived: "archived", demo: "demo", createdAt: "created_at" } },
    services:  { key: S.KEYS.services,  map: { nameFr: "name_fr", nameNl: "name_nl", descFr: "desc_fr", descNl: "desc_nl", price: "price", duration: "duration", active: "active", order: "order", archived: "archived", demo: "demo", createdAt: "created_at" } },
    bookings:  { key: S.KEYS.bookings,  map: { ref: "ref", customerId: "customer_id", vehicleId: "vehicle_id", serviceId: "service_id", date: "date", time: "time", duration: "duration", price: "price", deposit: "deposit", status: "status", source: "source", notes: "notes", clientMessage: "client_message", demo: "demo", createdAt: "created_at" } },
    payments:  { key: S.KEYS.payments,  map: { bookingId: "booking_id", customerId: "customer_id", amount: "amount", method: "method", date: "date", reference: "reference", notes: "notes", demo: "demo", createdAt: "created_at" } },
    blocked_slots: { key: S.KEYS.blocked, map: { date: "date", allDay: "all_day", start: "start", end: "end", reason: "reason", demo: "demo", createdAt: "created_at" } },
  };
  // Quel repo correspond à quelle table
  const REPO_TABLE = { customers: "customer", vehicles: "vehicle", services: "service", bookings: "booking", payments: "payment", blocked_slots: "availability" };

  let client = null;
  const state = { enabled: false, session: null, ready: false };

  function toRow(table, item) {
    const m = TABLES[table].map, row = {};
    Object.keys(m).forEach((camel) => {
      if (camel === "createdAt") return; // laissé à la BDD (default now())
      if (item[camel] !== undefined) row[m[camel]] = item[camel] === "" ? null : item[camel];
    });
    row.id = item.id;
    return row;
  }
  function fromRow(table, row) {
    const m = TABLES[table].map, item = { id: row.id };
    Object.keys(m).forEach((camel) => {
      const col = m[camel];
      if (camel === "createdAt") item.createdAt = row.created_at ? Date.parse(row.created_at) : Date.now();
      else if (row[col] !== undefined && row[col] !== null) item[camel] = row[col];
    });
    return item;
  }

  async function init() {
    if (!CFG.enabled || !window.supabase) return false;
    client = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
    state.enabled = true;
    const { data } = await client.auth.getSession();
    state.session = data && data.session ? sessionShape(data.session) : null;
    client.auth.onAuthStateChange((_e, s) => { state.session = s ? sessionShape(s) : null; });
    return true;
  }
  function sessionShape(s) {
    const u = s.user || {};
    return { email: u.email, name: (u.user_metadata && u.user_metadata.name) || "KN Cleaning", role: "Administrateur", ts: Date.now() };
  }

  // Charge toutes les tables du cloud → cache local
  async function loadAll() {
    if (!state.enabled) return;
    let missing = false;
    for (const table of Object.keys(TABLES)) {
      try {
        const { data, error } = await client.from(table).select("*");
        if (error) { console.error("Supabase load " + table, error.message); if (/does not exist|schema cache|relation/i.test(error.message)) missing = true; continue; }
        S.write(TABLES[table].key, (data || []).map((r) => fromRow(table, r)));
      } catch (e) { console.error("load exc " + table, e); }
    }
    if (missing) {
      window.toast && window.toast("Tables Supabase manquantes — exécutez le script SQL", "err");
    }
    // Réglages
    try {
      const { data: st } = await client.from("settings").select("*").eq("id", 1).maybeSingle();
      if (st && st.data) S.write(S.KEYS.settings, st.data);
    } catch (e) {}
    // Premiers services par défaut si le cloud est vide (et si les tables existent)
    if (!missing && !R.service.all().length) {
      for (let i = 0; i < window.KNSeed.DEFAULT_SERVICES.length; i++) {
        const s = window.KNSeed.DEFAULT_SERVICES[i];
        await create("services", Object.assign({ id: S.uid(), active: true, order: i, createdAt: Date.now() }, s), true);
      }
      // Recharge après création
      try { const { data } = await client.from("services").select("*"); if (data) S.write(S.KEYS.services, data.map((r) => fromRow("services", r))); } catch (e) {}
    }
    R.emit();
  }

  // Opérations cloud (fire-and-forget avec toast d'erreur)
  async function create(table, item) {
    if (!state.enabled) return;
    const { error } = await client.from(table).insert(toRow(table, item));
    if (error) { console.error("insert " + table, error); window.toast && window.toast("Sync cloud échouée", "err"); }
  }
  async function update(table, id, patch) {
    if (!state.enabled) return;
    const row = {}, m = TABLES[table].map;
    Object.keys(patch).forEach((camel) => { if (m[camel] && camel !== "createdAt") row[m[camel]] = patch[camel] === "" ? null : patch[camel]; });
    const { error } = await client.from(table).update(row).eq("id", id);
    if (error) { console.error("update " + table, error); window.toast && window.toast("Sync cloud échouée", "err"); }
  }
  async function del(table, id) {
    if (!state.enabled) return;
    const { error } = await client.from(table).delete().eq("id", id);
    if (error) console.error("delete " + table, error);
  }
  async function delMany(table, ids) {
    if (!state.enabled || !ids.length) return;
    const { error } = await client.from(table).delete().in("id", ids);
    if (error) console.error("delete many " + table, error);
  }
  async function saveSettings(obj) {
    if (!state.enabled) return;
    const { error } = await client.from("settings").upsert({ id: 1, data: obj, updated_at: new Date().toISOString() });
    if (error) console.error("settings", error);
  }

  // Enrobe les repositories pour répercuter les écritures dans le cloud
  function patchRepos() {
    if (!state.enabled) return;
    Object.keys(REPO_TABLE).forEach((table) => {
      const repo = R[REPO_TABLE[table]];
      const oCreate = repo.create.bind(repo), oUpdate = repo.update.bind(repo), oRemove = repo.remove.bind(repo), oBulk = repo.bulkSet.bind(repo);
      repo.create = function (obj) { const it = oCreate(obj); create(table, it); return it; };
      repo.update = function (id, patch) { const it = oUpdate(id, patch); if (it) update(table, id, patch); return it; };
      repo.remove = function (id) { oRemove(id); del(table, id); };
      repo.bulkSet = function (list) {
        const oldIds = repo.all().map((x) => x.id);
        oBulk(list);
        const newIds = new Set(list.map((x) => x.id));
        const removed = oldIds.filter((id) => !newIds.has(id));
        if (removed.length) delMany(table, removed);
      };
    });
    // Réglages
    const oSave = R.settings.save.bind(R.settings);
    R.settings.save = function (patch) { const next = oSave(patch); saveSettings(next); return next; };
  }

  // Remplace l'auth démo par Supabase Auth
  function patchAuth() {
    if (!state.enabled) return;
    window.KNAuth.getSession = () => state.session;
    window.KNAuth.isAuthed = () => !!state.session;
    window.KNAuth.signIn = async (email, password) => {
      const { data, error } = await client.auth.signInWithPassword({ email: String(email).trim(), password });
      if (error) throw new Error("E-mail ou mot de passe incorrect.");
      state.session = sessionShape(data.session);
      try { await loadAll(); } catch (e) { console.error("loadAll after signIn", e); }
      return state.session;
    };
    window.KNAuth.signOut = async () => { try { await client.auth.signOut(); } catch (e) {} state.session = null; location.hash = "#/login"; };
  }

  async function boot() {
    const ok = await init();
    if (!ok) { window.KNSeed.ensureSeeded(); return; } // repli local
    patchRepos();
    patchAuth();
    if (state.session) await loadAll();
  }

  window.KNSupa = { get enabled() { return state.enabled; }, boot, loadAll };
})();
