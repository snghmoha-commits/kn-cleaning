/* ============================================================================
   KN CLEANING — ADMIN · Authentification (démo) + garde de route
   ----------------------------------------------------------------------------
   Mode démonstration front-end : la session est stockée localement. Le compte
   démo n'est PAS écrit dans l'interface publique. Prêt à remplacer par
   Supabase Auth : il suffit de réécrire signIn / getSession / signOut.
   ============================================================================ */
(function () {
  const S = window.KNStore;

  // ⚠️ Démo uniquement — à remplacer par Supabase Auth ensuite.
  const DEMO = { email: "admin@kncleaning.be", password: "demo1234", name: "KN Cleaning", role: "Administrateur" };

  function getSession() { return S.read(S.KEYS.session, null); }
  function isAuthed() { const s = getSession(); return !!(s && s.email); }

  function signIn(email, password) {
    return new Promise((resolve, reject) => {
      // Simule une latence réseau (état de chargement réel)
      setTimeout(() => {
        if (String(email).trim().toLowerCase() === DEMO.email && password === DEMO.password) {
          const session = { email: DEMO.email, name: DEMO.name, role: DEMO.role, ts: Date.now() };
          S.write(S.KEYS.session, session);
          resolve(session);
        } else {
          reject(new Error("E-mail ou mot de passe incorrect."));
        }
      }, 650);
    });
  }
  function signOut() { S.remove(S.KEYS.session); location.hash = "#/login"; }

  window.KNAuth = { getSession, isAuthed, signIn, signOut, DEMO_EMAIL: DEMO.email, DEMO_PASSWORD: DEMO.password };
})();
