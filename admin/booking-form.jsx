/* ============================================================================
   KN CLEANING — ADMIN · Modale création / édition d'un rendez-vous
   ============================================================================ */
function BookingModal({ initial, onClose }) {
  const R = window.KNRepo, V = window.KNValidate, D = window.KNDate;
  const editing = initial && initial.id;
  const services = R.service.where((s) => s.active !== false);

  const blank = {
    customerId: initial && initial.customerId || "",
    vehicleId: initial && initial.vehicleId || "",
    serviceId: initial && initial.serviceId || (services[0] ? services[0].id : ""),
    date: initial && initial.date || D.todayYmd(),
    time: initial && initial.time || "10:00",
    duration: initial && initial.duration || 90,
    price: initial && (initial.price != null ? initial.price : "") ,
    deposit: initial && initial.deposit || "",
    depositMethod: "cash",
    status: initial && initial.status || "confirmed",
    source: initial && initial.source || "manual",
    notes: initial && initial.notes || "",
    clientMessage: initial && initial.clientMessage || "",
  };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [saving, setSaving] = useState(false);

  // Client : recherche ou création
  const [custMode, setCustMode] = useState(initial && initial.customerId ? "existing" : "existing");
  const [custSearch, setCustSearch] = useState("");
  const [newCust, setNewCust] = useState({ firstName: "", lastName: "", phone: "", email: "" });
  // Véhicule : ajout inline
  const [newVeh, setNewVeh] = useState({ brand: "", model: "", plate: "", type: "" });
  const [addVeh, setAddVeh] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  // Pré-remplir prix/durée depuis le service choisi (si non édité)
  useEffect(() => {
    const svc = R.service.byId(form.serviceId);
    if (svc && !editing) setForm((p) => ({ ...p, duration: svc.duration || p.duration, price: svc.price != null ? svc.price : p.price }));
  }, [form.serviceId]);

  const customers = R.customer.all();
  const filteredCust = useMemo(() => {
    const q = custSearch.trim().toLowerCase();
    let list = customers;
    if (q) list = customers.filter((c) => (c.firstName + " " + c.lastName + " " + c.phone + " " + (c.email || "")).toLowerCase().includes(q)
      || R.vehicle.where((v) => v.customerId === c.id).some((v) => (v.plate || "").toLowerCase().includes(q)));
    return list.slice(0, 6);
  }, [custSearch, customers.length]);

  const custVehicles = form.customerId ? R.vehicle.where((v) => v.customerId === form.customerId && !v.archived) : [];

  const save = () => {
    if (saving) return;
    // Résoudre client (création si nécessaire)
    let customerId = form.customerId;
    let payload = { ...form };
    if (custMode === "new") {
      const cv = V.validateCustomer(newCust);
      if (!cv.ok) { setErrors((e) => ({ ...e, ...cv.errors, customer: "Client requis" })); return; }
    }
    const check = V.validateBooking({ ...form, _newCustomer: custMode === "new" ? newCust : null }, editing ? initial.id : undefined);
    setErrors(check.errors); setWarnings(check.warnings);
    if (!check.ok) return;

    setSaving(true);
    setTimeout(() => {
      if (custMode === "new") {
        const c = R.customer.create({ firstName: newCust.firstName, lastName: newCust.lastName, phone: newCust.phone, email: newCust.email, lang: "fr" });
        customerId = c.id;
      }
      let vehicleId = form.vehicleId;
      if (addVeh && newVeh.brand) {
        const v = R.vehicle.create({ customerId, brand: newVeh.brand, model: newVeh.model, plate: newVeh.plate, type: newVeh.type });
        vehicleId = v.id;
      }
      const data = {
        customerId, vehicleId, serviceId: form.serviceId, date: form.date, time: form.time,
        duration: Number(form.duration), price: Number(form.price), status: form.status,
        source: form.source, notes: form.notes, clientMessage: form.clientMessage,
      };
      let bkg;
      if (editing) { bkg = R.booking.update(initial.id, data); }
      else {
        data.deposit = Number(form.deposit) || 0;
        bkg = R.booking.create(data);
        if (Number(form.deposit) > 0) {
          R.payment.create({ bookingId: bkg.id, customerId, amount: Number(form.deposit), method: form.depositMethod, date: D.todayYmd(), notes: "Acompte" });
        }
      }
      window.toast(editing ? "Rendez-vous mis à jour" : "Rendez-vous créé");
      setSaving(false);
      onClose();
    }, 300);
  };

  const svcOptions = services.map((s) => ({ value: s.id, label: s.nameFr + " · " + D.euro(s.price) }));

  return (
    <Modal large title={editing ? "Modifier le rendez-vous" : "Nouveau rendez-vous"} onClose={onClose}
      footer={<>
        <button className="abtn abtn-ghost" onClick={onClose} disabled={saving}>Annuler</button>
        <button className="abtn abtn-primary" onClick={save} disabled={saving}>
          {saving ? <><AIcon name="loader" /> Enregistrement…</> : <><AIcon name="check" /> {editing ? "Enregistrer" : "Créer le rendez-vous"}</>}
        </button>
      </>}>

      {warnings.length ? <div className="form-alert warn"><AIcon name="alert-triangle" /> {warnings.join(" · ")}</div> : null}

      {/* CLIENT */}
      <div className="modal-section-title">Client</div>
      {!editing ? (
        <div className="seg" style={{ marginBottom: 14 }}>
          <button className={custMode === "existing" ? "active" : ""} onClick={() => setCustMode("existing")}>Client existant</button>
          <button className={custMode === "new" ? "active" : ""} onClick={() => setCustMode("new")}>Nouveau client</button>
        </div>
      ) : null}

      {custMode === "existing" || editing ? (
        <>
          {!editing ? (
            <Field label="Rechercher (nom, téléphone, plaque…)" error={errors.customer}>
              <TextInput value={custSearch} onChange={setCustSearch} placeholder="Tapez pour rechercher" />
            </Field>
          ) : null}
          {!editing && custSearch ? (
            <div style={{ display: "grid", gap: 6, marginBottom: 12 }}>
              {filteredCust.length ? filteredCust.map((c) => (
                <button key={c.id} className="abtn abtn-ghost" style={{ justifyContent: "flex-start" }}
                  onClick={() => { set("customerId", c.id); set("vehicleId", ""); setCustSearch(c.firstName + " " + c.lastName); }}>
                  <AIcon name="user" /> {c.firstName} {c.lastName} · {c.phone}
                </button>
              )) : <div className="t-muted" style={{ fontSize: 13 }}>Aucun client trouvé.</div>}
            </div>
          ) : null}
          {form.customerId ? (
            <div className="form-alert ok" style={{ marginBottom: 14 }}>
              <AIcon name="user-check" /> {(() => { const c = R.customer.byId(form.customerId); return c ? c.firstName + " " + c.lastName + " · " + c.phone : ""; })()}
            </div>
          ) : null}
        </>
      ) : (
        <div className="afield-row">
          <Field label="Prénom" required error={errors.firstName}><TextInput value={newCust.firstName} onChange={(v) => setNewCust((p) => ({ ...p, firstName: v }))} /></Field>
          <Field label="Nom" required error={errors.lastName}><TextInput value={newCust.lastName} onChange={(v) => setNewCust((p) => ({ ...p, lastName: v }))} /></Field>
          <Field label="Téléphone" required error={errors.phone}><TextInput value={newCust.phone} onChange={(v) => setNewCust((p) => ({ ...p, phone: v }))} /></Field>
          <Field label="E-mail" error={errors.email}><TextInput type="email" value={newCust.email} onChange={(v) => setNewCust((p) => ({ ...p, email: v }))} /></Field>
        </div>
      )}

      {/* VÉHICULE */}
      <div className="modal-section-title">Véhicule</div>
      {form.customerId && custVehicles.length && !addVeh ? (
        <Field label="Véhicule">
          <Select value={form.vehicleId} onChange={(v) => set("vehicleId", v)} placeholder="Sélectionner…"
            options={custVehicles.map((v) => ({ value: v.id, label: v.brand + " " + v.model + (v.plate ? " · " + v.plate : "") }))} />
        </Field>
      ) : null}
      {!addVeh ? (
        <button className="abtn abtn-ghost abtn-sm" onClick={() => setAddVeh(true)}><AIcon name="plus" /> Ajouter un véhicule</button>
      ) : (
        <div>
          <div className="afield-row">
            <Field label="Marque"><TextInput value={newVeh.brand} onChange={(v) => setNewVeh((p) => ({ ...p, brand: v }))} placeholder="Peugeot" /></Field>
            <Field label="Modèle"><TextInput value={newVeh.model} onChange={(v) => setNewVeh((p) => ({ ...p, model: v }))} placeholder="308" /></Field>
            <Field label="Plaque"><TextInput value={newVeh.plate} onChange={(v) => setNewVeh((p) => ({ ...p, plate: v }))} placeholder="1-ABC-123" /></Field>
            <Field label="Type"><Select value={newVeh.type} onChange={(v) => setNewVeh((p) => ({ ...p, type: v }))} placeholder="—" options={["Citadine", "Berline", "SUV", "Utilitaire", "Luxe"]} /></Field>
          </div>
          <button className="abtn abtn-ghost abtn-sm" onClick={() => { setAddVeh(false); setNewVeh({ brand: "", model: "", plate: "", type: "" }); }}>Annuler l'ajout</button>
        </div>
      )}

      {/* PRESTATION */}
      <div className="modal-section-title">Prestation</div>
      <Field label="Service" required error={errors.serviceId}>
        <Select value={form.serviceId} onChange={(v) => set("serviceId", v)} placeholder="Sélectionner…" options={svcOptions} />
      </Field>
      <div className="afield-row">
        <Field label="Date" required error={errors.date}><TextInput type="date" value={form.date} onChange={(v) => set("date", v)} /></Field>
        <Field label="Heure" required error={errors.time}><TextInput type="time" value={form.time} onChange={(v) => set("time", v)} /></Field>
        <Field label="Durée (min)" required error={errors.duration}><TextInput type="number" min="15" step="15" value={form.duration} onChange={(v) => set("duration", v)} /></Field>
        <Field label="Prix (€)" required error={errors.price}><TextInput type="number" min="0" step="0.01" value={form.price} onChange={(v) => set("price", v)} /></Field>
      </div>

      {!editing ? (
        <div className="afield-row">
          <Field label="Acompte (€)"><TextInput type="number" min="0" step="0.01" value={form.deposit} onChange={(v) => set("deposit", v)} placeholder="0" /></Field>
          <Field label="Moyen (acompte)"><Select value={form.depositMethod} onChange={(v) => set("depositMethod", v)} options={Object.keys(window.KNADMIN_METHODS).map((k) => ({ value: k, label: window.KNADMIN_METHODS[k] }))} /></Field>
        </div>
      ) : null}

      {/* DÉTAILS */}
      <div className="modal-section-title">Détails</div>
      <div className="afield-row">
        <Field label="Statut"><Select value={form.status} onChange={(v) => set("status", v)} options={Object.keys(window.KNADMIN_STATUS).map((k) => ({ value: k, label: window.KNADMIN_STATUS[k].fr }))} /></Field>
        <Field label="Source"><Select value={form.source} onChange={(v) => set("source", v)} options={Object.keys(window.KNADMIN_SOURCES).map((k) => ({ value: k, label: window.KNADMIN_SOURCES[k] }))} /></Field>
      </div>
      <Field label="Notes internes"><textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Visible uniquement en interne"></textarea></Field>
      <Field label="Message du client"><textarea value={form.clientMessage} onChange={(e) => set("clientMessage", e.target.value)}></textarea></Field>
    </Modal>
  );
}
Object.assign(window, { BookingModal });
