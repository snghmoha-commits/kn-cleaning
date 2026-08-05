/* ============================================================================
   KN CLEANING — ADMIN · Page de connexion (/admin/login)
   ============================================================================ */
function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(refreshAdminIcons);

  const submit = (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!email.trim() || !password) { setError("Veuillez remplir tous les champs."); return; }
    setLoading(true);
    window.KNAuth.signIn(email, password)
      .then(() => { if (window.KNSecurity) window.KNSecurity.log("Connexion", email); location.hash = "#/"; })
      .catch((err) => { if (window.KNSecurity) window.KNSecurity.log("Échec de connexion", email); setError(err.message); setLoading(false); });
  };

  const fillDemo = () => { setEmail(window.KNAuth.DEMO_EMAIL); setPassword(window.KNAuth.DEMO_PASSWORD); setError(""); };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo"><img src="../assets/logo-kn.png" alt="KN Cleaning" /></div>
        <h1>Espace de gestion</h1>
        <p className="login-sub">Connectez-vous pour gérer vos rendez-vous</p>

        {error ? <div className="form-alert error"><AIcon name="alert-circle" /> {error}</div> : null}

        <Field label="Adresse e-mail" required>
          <TextInput type="email" value={email} onChange={setEmail} placeholder="vous@kncleaning.be" autoComplete="username" disabled={loading} />
        </Field>
        <Field label="Mot de passe" required>
          <div className="pw-wrap">
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" disabled={loading} />
            <button type="button" className="pw-toggle" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer" : "Afficher"}>
              <AIcon name={show ? "eye-off" : "eye"} />
            </button>
          </div>
        </Field>

        <button type="submit" className="abtn abtn-primary abtn-block" disabled={loading} style={{ marginTop: 6, padding: "12px" }}>
          {loading ? <><AIcon name="loader" /> Connexion…</> : <>Se connecter</>}
        </button>

        <div className="login-demo">
          <div>Mode démonstration</div>
          <div><b>{window.KNAuth.DEMO_EMAIL}</b> · <b>{window.KNAuth.DEMO_PASSWORD}</b></div>
          <button type="button" onClick={fillDemo}>Remplir automatiquement</button>
        </div>
      </form>
    </div>
  );
}
Object.assign(window, { LoginPage });
