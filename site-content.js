/* ============================================================================
   KN CLEANING — Contenu du site partagé (publier depuis l'admin → site public)
   ----------------------------------------------------------------------------
   Charge ce fichier À LA FOIS dans l'admin/dashboard ET dans le site public.
   L'admin publie le contenu ; le site public le lit et l'applique.
   Canal : localStorage (instantané, même appareil) + Supabase (tous appareils).
   ============================================================================ */
(function () {
  const KEY = "kn_site_content_v1";
  const SB = window.KN_SUPABASE || null;

  function readLocal() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function writeLocal(obj) { try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {} }

  /* Fusion profonde : n'écrase que ce qui est défini dans l'admin */
  function deepMerge(base, over) {
    if (Array.isArray(over)) return over.slice();
    if (over && typeof over === "object") {
      const out = Object.assign({}, base);
      Object.keys(over).forEach((k) => { out[k] = deepMerge(base ? base[k] : undefined, over[k]); });
      return out;
    }
    return over === undefined ? base : over;
  }

  /* Applique le contenu publié sur window.KN (prix, services, photos, horaires, coordonnées) */
  function applyTo(KN, content) {
    if (!KN || !content) return KN;
    if (content.contact) KN.contact = deepMerge(KN.contact, content.contact);
    if (content.hero) KN.hero = deepMerge(KN.hero, content.hero);
    if (content.about) KN.about = deepMerge(KN.about, content.about);
    if (content.services) KN.services = content.services;
    if (content.packs) KN.packs = content.packs;
    if (content.options) KN.options = content.options;
    if (content.polish) KN.polish = deepMerge(KN.polish, content.polish);
    if (content.gallery) KN.gallery = deepMerge(KN.gallery, content.gallery);
    if (content.videos) KN.videos = deepMerge(KN.videos, content.videos);
    if (content.business) KN.business = deepMerge(KN.business, content.business);
    if (content.reviews) KN.reviews = content.reviews;
    if (content.faq) KN.faq = content.faq;
    if (content.availability) KN.availability = deepMerge(KN.availability, content.availability);
    return KN;
  }

  /* ---- CÔTÉ ADMIN : publier ---- */
  async function publish(content) {
    const payload = Object.assign({}, content, { updatedAt: Date.now() });
    writeLocal(payload);
    // Supabase (partage entre appareils) — table site_content, id=1
    if (SB && SB.enabled && window.supabase) {
      try {
        const c = window.supabase.createClient(SB.url, SB.key);
        await c.from("site_content").upsert({ id: 1, data: payload, updated_at: new Date().toISOString() });
      } catch (e) { console.error("publish site_content", e); }
    }
    return payload;
  }

  /* ---- CÔTÉ SITE PUBLIC : charger + appliquer ---- */
  // 1) Immédiat depuis localStorage (même appareil)
  function applyLocalNow() { const c = readLocal(); if (c && window.KN) applyTo(window.KN, c); return c; }
  // 2) Rafraîchit depuis Supabase ; si différent, applique et rappelle onUpdate
  async function refreshFromCloud(onUpdate) {
    if (!(SB && SB.enabled && window.supabase)) return;
    try {
      const c = window.supabase.createClient(SB.url, SB.key);
      const { data } = await c.from("site_content").select("data,updated_at").eq("id", 1).maybeSingle();
      if (data && data.data) {
        const cloud = data.data, local = readLocal();
        if (!local || (cloud.updatedAt || 0) >= (local.updatedAt || 0)) {
          writeLocal(cloud);
          if (window.KN) applyTo(window.KN, cloud);
          if (onUpdate) onUpdate(cloud);
        }
      }
    } catch (e) { console.error("refresh site_content", e); }
  }

  /* ---- Disponibilités : fusionne les jours bloqués manuellement (agenda.html)
     et les jours automatiquement bloqués par une réservation confirmée
     (dashboard) → c'est "availability.blocked" que le site public consulte. ---- */
  async function publishAvailability(patch) {
    const cur = readLocal() || {};
    const avail = Object.assign({}, cur.availability, patch);
    const manual = avail.blockedManual || [];
    const auto = avail.blockedBookings || [];
    avail.blocked = Array.from(new Set(manual.concat(auto))).sort();
    const payload = Object.assign({}, cur, { availability: avail });
    return publish(payload);
  }

  /* ---- CÔTÉ SITE PUBLIC : envoyer une demande de réservation ----
     Insère directement une ligne "en attente" dans la table Supabase
     "bookings" (le visiteur n'est pas connecté : seule la création d'une
     demande "pending" / source "site" est autorisée, voir supabase-schema.sql).
     N'interrompt jamais le parcours WhatsApp / e-mail existant : en cas
     d'échec (Supabase désactivé, hors-ligne…), on échoue silencieusement. */
  async function submitBookingRequest(fields) {
    if (!(SB && SB.enabled && window.supabase)) return null;
    try {
      const c = window.supabase.createClient(SB.url, SB.key);
      const row = {
        id: (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : ("bkg_" + Date.now().toString(36)),
        date: fields.date || null,
        time: fields.time || null,
        status: "pending",
        source: "site",
        client_message: fields.message || "",
      };
      const { error } = await c.from("bookings").insert(row);
      if (error) { console.error("submitBookingRequest", error.message); return null; }
      return row;
    } catch (e) { console.error("submitBookingRequest", e); return null; }
  }

  window.KNContent = { KEY, readLocal, writeLocal, applyTo, publish, applyLocalNow, refreshFromCloud, deepMerge, publishAvailability, submitBookingRequest };
})();
