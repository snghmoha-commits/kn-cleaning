/* ============================================================================
   KN CLEANING — ADMIN · Paramètres (/admin/parametres)
   ============================================================================ */
function SettingsPage() {
  const R = window.KNRepo, S = window.KNStore;
  const [confirm, confirmNode] = useConfirm();
  const settings = useRepoData(() => R.settings.get());
  const [form, setForm] = useState(settings);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => { R.settings.save(form); window.toast("Paramètres enregistrés"); };

  // Export / import
  const exportData = () => {
    const dump = {};
    ["customers", "vehicles", "services", "bookings", "payments", "blocked", "settings"].forEach((k) => dump[k] = S.read(S.KEYS[k], k === "settings" ? {} : []));
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kn-cleaning-donnees-" + window.KNDate.todayYmd() + ".json";
    a.click();
    window.toast("Données exportées");
  };
  const importData = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        ["customers", "vehicles", "services", "bookings", "payments", "blocked"].forEach((k) => { if (d[k]) S.write(S.KEYS[k], d[k]); });
        if (d.settings) S.write(S.KEYS.settings, d.settings);
        R.emit(); window.toast("Données importées");
      } catch (e) { window.toast("Fichier invalide", "err"); }
    };
    reader.readAsText(file);
  };

  const clearDemo = async () => {
    if (await confirm({ title: "Supprimer les données de démo", message: "Supprimer toutes les données marquées « démo » ? Vos vraies saisies sont conservées.", danger: true, confirmLabel: "Supprimer la démo" }))
      { window.KNSeed.clearDemo(); window.toast("Données de démonstration supprimées"); }
  };
  const resetAll = async () => {
    if (await confirm({ title: "Réinitialiser", message: "Effacer TOUTES les données et régénérer un jeu de démonstration ? Action irréversible.", danger: true, confirmLabel: "Tout réinitialiser" }))
      { window.KNSeed.resetAll(); window.toast("Interface réinitialisée"); }
  };

  return (
    <div className="section-gap">
      <div className="two-col">
        {/* Entreprise */}
        <div className="acard">
          <div className="acard-head"><h3>Informations de l'entreprise</h3></div>
          <div className="acard-pad">
            <Field label="Nom"><TextInput value={form.name} onChange={(v) => set("name", v)} /></Field>
            <div className="afield-row">
              <Field label="Téléphone"><TextInput value={form.phone} onChange={(v) => set("phone", v)} /></Field>
              <Field label="WhatsApp (international, sans +)"><TextInput value={form.whatsapp} onChange={(v) => set("whatsapp", v)} /></Field>
            </div>
            <Field label="E-mail"><TextInput type="email" value={form.email} onChange={(v) => set("email", v)} /></Field>
            <Field label="Adresse"><TextInput value={form.address} onChange={(v) => set("address", v)} /></Field>
            <Field label="Site internet"><TextInput value={form.website} onChange={(v) => set("website", v)} /></Field>
          </div>
        </div>

        {/* Réservations */}
        <div className="acard">
          <div className="acard-head"><h3>Réservations</h3></div>
          <div className="acard-pad">
            <div className="afield-row">
              <Field label="Durée par défaut (min)"><TextInput type="number" min="15" step="15" value={form.defaultDuration} onChange={(v) => set("defaultDuration", Number(v))} /></Field>
              <Field label="Délai entre 2 RDV (min)"><TextInput type="number" min="0" step="5" value={form.buffer} onChange={(v) => set("buffer", Number(v))} /></Field>
            </div>
            <div className="afield-row">
              <Field label="Langue par défaut"><Select value={form.defaultLang} onChange={(v) => set("defaultLang", v)} options={[{ value: "fr", label: "Français" }, { value: "nl", label: "Nederlands" }]} /></Field>
              <Field label="Format de l'heure"><Select value={form.timeFormat} onChange={(v) => set("timeFormat", v)} options={[{ value: "24h", label: "24 heures" }, { value: "12h", label: "12 heures" }]} /></Field>
            </div>
            <Field label="Fuseau horaire"><TextInput value={form.timezone} onChange={(v) => set("timezone", v)} /></Field>
            <div className="t-muted" style={{ fontSize: 12.5 }}>Fuseau recommandé : Europe/Brussels</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="abtn abtn-primary" onClick={save}><AIcon name="check" /> Enregistrer les paramètres</button>
      </div>

      {/* Données */}
      <div className="acard">
        <div className="acard-head"><h3>Données</h3></div>
        <div className="acard-pad">
          <p className="t-muted" style={{ fontSize: 13.5, marginTop: 0, marginBottom: 14 }}>
            Toutes les données sont stockées localement dans ce navigateur (mode démonstration). Rien n'est encore connecté à Supabase.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="abtn abtn-ghost" onClick={exportData}><AIcon name="download" /> Exporter les données</button>
            <label className="abtn abtn-ghost" style={{ cursor: "pointer" }}>
              <AIcon name="upload" /> Importer des données
              <input type="file" accept="application/json" style={{ display: "none" }} onChange={(e) => e.target.files[0] && importData(e.target.files[0])} />
            </label>
            <button className="abtn abtn-danger" onClick={clearDemo}><AIcon name="eraser" /> Supprimer les données de démo</button>
            <button className="abtn abtn-danger" onClick={resetAll}><AIcon name="rotate-ccw" /> Réinitialiser l'interface</button>
          </div>
        </div>
      </div>
      {confirmNode}
    </div>
  );
}
Object.assign(window, { SettingsPage });
