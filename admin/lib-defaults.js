/* ============================================================================
   KN CLEANING — ADMIN · Valeurs par défaut + utilitaires date/heure
   ============================================================================ */
(function () {
  function settings() {
    return {
      name: "KN Cleaning",
      phone: "0477 74 18 16",
      email: "K.N.Cleaning@hotmail.com",
      address: "",
      whatsapp: "32477741816",
      website: "https://kncleaning.com",
      defaultDuration: 90,
      buffer: 15,
      maxPerDay: 6,
      minLeadHours: 2,
      defaultLang: "fr",
      timezone: "Europe/Brussels",
      timeFormat: "24h",
      hours: {
        1: { closed: false, open: "09:00", close: "18:00" }, // Lundi
        2: { closed: false, open: "09:00", close: "18:00" },
        3: { closed: true },                                  // Mercredi fermé
        4: { closed: false, open: "09:00", close: "20:00" },
        5: { closed: false, open: "09:00", close: "18:00" },
        6: { closed: false, open: "09:00", close: "17:00" }, // Samedi
        0: { closed: true },                                  // Dimanche fermé
      },
    };
  }

  // ---- Dates ----
  const DAYS_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const DAYS_SHORT = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  const pad = (n) => String(n).padStart(2, "0");
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseYmd(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
  function todayYmd() { return ymd(new Date()); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function startOfWeek(d) { const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); x.setHours(0,0,0,0); return x; } // lundi
  function fmtLong(d) { return DAYS_FR[d.getDay()] + " " + d.getDate() + " " + MONTHS_FR[d.getMonth()] + " " + d.getFullYear(); }
  function fmtDateFr(s) { if (!s) return "—"; const d = parseYmd(s); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function minutesToHHMM(mins) { return pad(Math.floor(mins / 60)) + ":" + pad(mins % 60); }
  function hhmmToMinutes(s) { if (!s) return 0; const [h, m] = s.split(":").map(Number); return h * 60 + m; }
  function euro(n) { const v = Math.round((Number(n) || 0) * 100) / 100; return v.toLocaleString("fr-BE", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €"; }

  window.KNAdminDefaults = { settings };
  window.KNDate = {
    DAYS_FR, DAYS_SHORT, MONTHS_FR, pad, ymd, parseYmd, todayYmd, addDays,
    startOfWeek, fmtLong, fmtDateFr, minutesToHHMM, hhmmToMinutes, euro,
  };
})();
