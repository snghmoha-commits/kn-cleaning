/* ============================================================================
   KN CLEANING — ADMIN · Amorçage
   ============================================================================ */
(function () {
  const rootEl = document.getElementById("admin-root");
  const root = ReactDOM.createRoot(rootEl);

  // Écran de chargement pendant l'initialisation (Supabase)
  root.render(
    <div className="login-wrap">
      <div style={{ textAlign: "center", color: "#eaf1fb" }}>
        <img src="../assets/logo-kn.png" alt="KN Cleaning" style={{ height: 70, marginBottom: 18 }} />
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18 }}>Chargement…</div>
      </div>
    </div>
  );

  async function start() {
    try {
      if (window.KNSupa && window.KN_SUPABASE && window.KN_SUPABASE.enabled) {
        await window.KNSupa.boot();      // Supabase : init + session + données cloud
      } else {
        window.KNSeed.ensureSeeded();    // Mode local (démo hors-ligne)
      }
    } catch (e) {
      console.error("Boot error", e);
      window.KNSeed.ensureSeeded();      // Repli local si Supabase échoue
    }
    root.render(<AdminApp />);
  }
  start();
})();
