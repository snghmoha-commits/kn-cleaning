/* ============================================================================
   KN CLEANING — ADMIN · Sécurité (journal d'audit, permissions, session)
   ----------------------------------------------------------------------------
   S'appuie sur Supabase Auth (déjà en place) qui fournit :
     • mots de passe CHIFFRÉS (bcrypt côté Supabase)
     • SESSION signée (JWT) avec rafraîchissement automatique
     • protection des routes (garde dans shell.jsx : redirection vers #/login)
   Anti-CSRF : Supabase authentifie par jeton "Bearer" (en-tête Authorization),
   pas par cookie de session → les attaques CSRF classiques ne s'appliquent pas.
   Ce module ajoute : journal des actions, vérification des permissions,
   validation de session et utilitaires de sécurité.
   ============================================================================ */
(function () {
  const S = window.KNStore;
  const LOG_KEY = S.NS + ".audit";
  const SB = window.KN_SUPABASE || null;
  const MAX_LOCAL = 500;

  /* ---- Rôles & permissions ---- */
  const ROLES = {
    admin: ["*"], // tout
    staff: ["booking.view", "booking.edit", "customer.view", "task.view", "task.edit"],
  };
  function currentRole() {
    const s = window.KNAuth && window.KNAuth.getSession ? window.KNAuth.getSession() : null;
    return (s && s.role === "staff") ? "staff" : (s ? "admin" : null);
  }
  function can(perm) {
    const role = currentRole(); if (!role) return false;
    const perms = ROLES[role] || [];
    return perms.includes("*") || perms.includes(perm);
  }
  function requireAuth() { return !!(window.KNAuth && window.KNAuth.isAuthed && window.KNAuth.isAuthed()); }

  /* ---- Journal d'audit ---- */
  function readLog() { return S.read(LOG_KEY, []); }
  function log(action, detail) {
    const s = window.KNAuth && window.KNAuth.getSession ? window.KNAuth.getSession() : null;
    const entry = {
      id: S.uid("log"), ts: Date.now(),
      user: s ? s.email : "anonyme",
      action, detail: detail || "",
    };
    const list = readLog(); list.unshift(entry);
    if (list.length > MAX_LOCAL) list.length = MAX_LOCAL;
    S.write(LOG_KEY, list);
    // Cloud (optionnel) — table audit_log
    if (SB && SB.enabled && window.supabase) {
      try {
        const c = window.supabase.createClient(SB.url, SB.key);
        c.from("audit_log").insert({ id: entry.id, user_email: entry.user, action, detail: entry.detail, created_at: new Date().toISOString() });
      } catch (e) {}
    }
    if (window.KNRepo && window.KNRepo.emit) window.KNRepo.emit();
    return entry;
  }
  function clearLog() { S.write(LOG_KEY, []); if (window.KNRepo) window.KNRepo.emit(); }

  /* ---- Validation générique (défense en profondeur) ---- */
  const validators = {
    email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || "").trim()),
    phone: (v) => /^[0-9+().\s-]{6,20}$/.test(String(v || "").trim()),
    required: (v) => String(v == null ? "" : v).trim().length > 0,
    number: (v) => !isNaN(Number(v)) && Number(v) >= 0,
    maxLen: (v, n) => String(v || "").length <= n,
  };
  // Nettoyage anti-injection basique pour l'affichage (React échappe déjà par défaut)
  function sanitize(str) { return String(str == null ? "" : str).replace(/[<>]/g, ""); }

  window.KNSecurity = { ROLES, currentRole, can, requireAuth, log, readLog, clearLog, validators, sanitize };
})();
