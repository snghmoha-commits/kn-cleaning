/* ============================================================================
   KN CLEANING — DASHBOARD · Éditeur de contenu du site public
   Prix · Services · Photos · Descriptions · Horaires · Coordonnées
   → « Publier » applique les changements sur le site public (via KNContent).
   ============================================================================ */

function ContentEditorPage() {
  const KNC = window.KNContent;
  // Base : contenu déjà publié, sinon valeurs par défaut du site
  // (le site public expose window.KN_FR ; window.KN existe une fois i18n appliqué)
  const base = (window.KN_FR || window.KN || {});
  const published = (KNC && KNC.readLocal()) || {};

  const initial = {
    contact: Object.assign({}, base.contact, published.contact),
    hero: Object.assign({}, base.hero, published.hero),
    about: Object.assign({}, base.about, published.about),
    services: (published.services || base.services || []).map((s) => ({ ...s })),
    packs: (published.packs || base.packs || []).map((p) => ({ ...p })),
    polish: Object.assign({}, base.polish, published.polish),
  };
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(published.updatedAt || null);
  const setC = (k, v) => setForm((p) => ({ ...p, contact: { ...p.contact, [k]: v } }));
  const setH = (k, v) => setForm((p) => ({ ...p, hero: { ...p.hero, [k]: v } }));
  const setA = (k, v) => setForm((p) => ({ ...p, about: { ...p.about, [k]: v } }));
  const setSvc = (i, k, v) => setForm((p) => { const s = p.services.slice(); s[i] = { ...s[i], [k]: v }; return { ...p, services: s }; });
  const setPack = (i, k, v) => setForm((p) => { const a = p.packs.slice(); a[i] = { ...a[i], [k]: v }; return { ...p, packs: a }; });
  const setPol = (k, v) => setForm((p) => ({ ...p, polish: { ...p.polish, [k]: v } }));

  const hours = (form.contact.hours || "");

  const publish = () => {
    if (!KNC) { dToast("Module de publication indisponible", "err"); return; }
    setSaving(true);
    Promise.resolve(KNC.publish(form)).then(() => {
      setSaving(false); setSavedAt(Date.now());
      if (window.KNSecurity) window.KNSecurity.log("Publication contenu site");
      dToast("Publié sur le site public");
    });
  };
  const openSite = () => window.open("../KN Cleaning.html", "_blank");

  return (
    <div className="dpage dgap">
      <div className="dalert ok" style={{ margin: 0 }}>
        <DIcon name="info" /> Modifiez ci-dessous, puis cliquez <strong>&nbsp;Publier&nbsp;</strong>. Les changements apparaissent sur le site public — aucun code à toucher.
      </div>

      <div className="dtoolbar">
        <div style={{ fontSize: 12.5, color: "var(--ink-400)" }}>{savedAt ? "Dernière publication : " + new Date(savedAt).toLocaleString("fr-BE") : "Jamais publié"}</div>
        <div style={{ flex: 1 }}></div>
        <button className="dbtn dbtn-ghost" onClick={openSite}><DIcon name="external-link" /> Voir le site</button>
        <button className="dbtn dbtn-primary" onClick={publish} disabled={saving}><DIcon name="upload-cloud" /> {saving ? "Publication…" : "Publier"}</button>
      </div>

      {/* Coordonnées */}
      <div className="dcard"><div className="dcard-head"><h3>Coordonnées</h3></div><div className="dcard-pad">
        <div className="dfrow">
          <DField label="Téléphone (affiché)"><DText value={form.contact.phoneDisplay} onChange={(v) => setC("phoneDisplay", v)} /></DField>
          <DField label="WhatsApp (international, sans +)"><DText value={form.contact.whatsapp} onChange={(v) => setC("whatsapp", v)} /></DField>
          <DField label="E-mail"><DText value={form.contact.email} onChange={(v) => setC("email", v)} /></DField>
          <DField label="Zone d'intervention"><DText value={form.contact.zone} onChange={(v) => setC("zone", v)} /></DField>
        </div>
        <DField label="Instagram (lien)"><DText value={form.contact.instagram} onChange={(v) => setC("instagram", v)} /></DField>
        <DField label="Horaires (texte affiché)"><DText value={hours} onChange={(v) => setC("hours", v)} placeholder="Ex. Sur rendez-vous" /></DField>
      </div></div>

      {/* Hero / accueil */}
      <div className="dcard"><div className="dcard-head"><h3>Section d'accueil</h3></div><div className="dcard-pad">
        <DField label="Titre principal"><DText value={form.hero.title} onChange={(v) => setH("title", v)} /></DField>
        <DField label="Sous-titre"><textarea value={form.hero.subtitle || ""} onChange={(e) => setH("subtitle", e.target.value)}></textarea></DField>
        <DField label="Image principale (chemin)"><DText value={form.hero.image || ""} onChange={(v) => setH("image", v)} placeholder="assets/hero.png" /></DField>
      </div></div>

      {/* Services : nom, description, prix */}
      <div className="dcard"><div className="dcard-head"><h3>Services</h3></div><div className="dcard-pad dgap">
        {form.services.map((s, i) => (
          <div key={i} style={{ borderBottom: "1px solid var(--line-soft)", paddingBottom: 12 }}>
            <div className="dfrow">
              <DField label="Titre"><DText value={s.title} onChange={(v) => setSvc(i, "title", v)} /></DField>
              <DField label="Prix / mention"><DText value={s.price != null ? s.price : ""} onChange={(v) => setSvc(i, "price", v)} placeholder="ex. 69,90 € ou Sur devis" /></DField>
            </div>
            <DField label="Description"><textarea value={s.text || ""} onChange={(e) => setSvc(i, "text", e.target.value)}></textarea></DField>
          </div>
        ))}
      </div></div>

      {/* Packs : nom + prix */}
      <div className="dcard"><div className="dcard-head"><h3>Packs & tarifs</h3></div><div className="dcard-pad">
        {form.packs.map((p, i) => (
          <div className="dfrow" key={i} style={{ marginBottom: 8 }}>
            <DField label="Nom du pack"><DText value={p.name} onChange={(v) => setPack(i, "name", v)} /></DField>
            <DField label="Prix"><DText value={p.price != null ? p.price : ""} onChange={(v) => setPack(i, "price", v)} /></DField>
          </div>
        ))}
        <DField label="Polissage — tarif affiché"><DText value={form.polish.price || ""} onChange={(v) => setPol("price", v)} placeholder="À partir de 179 €" /></DField>
      </div></div>

      {/* À propos */}
      <div className="dcard"><div className="dcard-head"><h3>À propos</h3></div><div className="dcard-pad">
        <DField label="Texte"><textarea value={form.about.text || ""} onChange={(e) => setA("text", e.target.value)}></textarea></DField>
        <DField label="Phrase forte"><DText value={form.about.statement || ""} onChange={(v) => setA("statement", v)} /></DField>
      </div></div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button className="dbtn dbtn-ghost" onClick={openSite}><DIcon name="external-link" /> Voir le site</button>
        <button className="dbtn dbtn-primary" onClick={publish} disabled={saving}><DIcon name="upload-cloud" /> {saving ? "Publication…" : "Publier les changements"}</button>
      </div>
    </div>
  );
}
Object.assign(window, { ContentEditorPage });
