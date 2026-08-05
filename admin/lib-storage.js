/* ============================================================================
   KN CLEANING — ADMIN · Couche de stockage (localStorage)
   ----------------------------------------------------------------------------
   Un seul point d'accès au stockage. Namespacé + versionné pour permettre,
   plus tard, de remplacer cette couche par Supabase sans toucher aux pages.
   ============================================================================ */
(function () {
  const NS = "kn_admin_v1";
  const KEYS = {
    customers: NS + ".customers",
    vehicles: NS + ".vehicles",
    services: NS + ".services",
    bookings: NS + ".bookings",
    payments: NS + ".payments",
    blocked: NS + ".blocked",
    settings: NS + ".settings",
    session: NS + ".session",
    seeded: NS + ".seeded",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : (fallback !== undefined ? fallback : null);
    } catch (e) { return fallback !== undefined ? fallback : null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { console.error("Storage write failed", key, e); return false; }
  }
  function remove(key) { try { localStorage.removeItem(key); } catch (e) {} }

  // ID unique — vrai UUID quand disponible (compatible clés primaires Supabase)
  function uid(prefix) {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return (prefix || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  window.KNStore = { NS, KEYS, read, write, remove, uid };
})();
