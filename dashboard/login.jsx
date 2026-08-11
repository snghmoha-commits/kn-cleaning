/* ============================================================================
   KN CLEANING — DASHBOARD · Page de connexion
   Protège /dashboard/ avec le même compte Supabase Auth que /admin/.
   ============================================================================ */
function DLoginPage({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(drawIcons);

  const submit = (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!email.trim() || !password) { setError("Veuillez remplir tous les champs."); return; }
    setLoading(true);
    window.KNAuth.signIn(email, password)
      .then(() => { if (window.KNSecurity) window.KNSecurity.log("Connexion", email); onSuccess && onSuccess(); })
      .catch((err) => { if (window.KNSecurity) window.KNSecurity.log("Échec de connexion", email); setError(err.message); setLoading(false); });
  };

  return (
    <div className="dlogin-wrap">
      <form className="dlogin-card" onSubmit={submit}>
        <img src="../assets/logo-kn.png" alt="KN Cleaning" className="dlogin-logo" />
        <h1>Dashboard</h1>
        <p className="dlogin-sub">Connectez-vous pour gérer vos rendez-vous</p>

        {error ? <div className="dlogin-alert"><DIcon name="alert-circle" /> {error}</div> : null}

        <DField label="Adresse e-mail" required>
          <DText type="email" value={email} onChange={setEmail} placeholder="vous@kncleaning.be" autoComplete="username" disabled={loading} />
        </DField>
        <DField label="Mot de passe" required>
          <DText type="password" value={password} onChange={setPassword} placeholder="••••••••" autoComplete="current-password" disabled={loading} />
        </DField>

        <button type="submit" className="dbtn dbtn-primary dlogin-submit" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
Object.assign(window, { DLoginPage });
