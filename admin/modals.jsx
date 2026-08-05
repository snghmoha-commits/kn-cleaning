/* ============================================================================
   KN CLEANING — ADMIN · Modales partagées
   Détail RDV · Blocage créneau · Client · Service · Paiement
   ============================================================================ */

/* ---- Détail d'un rendez-vous (calendrier, dashboard, réservations) ---- */
function BookingDetailModal({ booking, onClose, onEdit }) {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useConfirm();
  const b = useRepoData(() => R.booking.byId(booking.id) || booking, [booking.id]);
  if (!b) { onClose(); return null; }
  const cust = R.customer.byId(b.customerId);
  const veh = R.vehicle.byId(b.vehicleId);
  const svc = R.service.byId(b.serviceId);
  const paid = C.paidForBooking(b.id);
  const remaining = C.remainingForBooking(b);
  const [payOpen, setPayOpen] = useState(false);

  const setStatus = (status) => { R.booking.update(b.id, { status }); window.toast("Statut : " + window.KNADMIN_STATUS[status].fr); };
  const del = async () => {
    if (await confirm({ title: "Supprimer", message: "Supprimer définitivement ce rendez-vous et ses paiements ?", danger: true, confirmLabel: "Supprimer" })) {
      R.deleteBookingCascade(b.id); window.toast("Rendez-vous supprimé"); onClose();
    }
  };
  const waMsg = cust ? "Bonjour " + cust.firstName + ", concernant votre rendez-vous KN Cleaning du " + D.fmtDateFr(b.date) + " à " + b.time + "." : "";

  const item = (l, v) => <div className="detail-item"><div className="di-l">{l}</div><div className="di-v">{v || "—"}</div></div>;

  return (
    <Modal large title={"Rendez-vous " + (b.ref || "")} onClose={onClose}
      footer={<>
        <button className="abtn abtn-ghost abtn-sm" onClick={del}><AIcon name="trash-2" /> Supprimer</button>
        <div style={{ flex: 1 }}></div>
        <button className="abtn abtn-ghost" onClick={() => onEdit(b)}><AIcon name="pencil" /> Modifier</button>
        <button className="abtn abtn-primary" onClick={() => setPayOpen(true)}><AIcon name="wallet" /> Paiement</button>
      </>}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <StatusBadge status={b.status} /><PayBadge booking={b} />
        <span className="badge badge-soft">{window.KNADMIN_SOURCES[b.source] || b.source}</span>
      </div>

      <div className="detail-grid">
        {item("Client", cust ? cust.firstName + " " + cust.lastName : "—")}
        {item("Téléphone", cust ? cust.phone : "—")}
        {item("Véhicule", veh ? veh.brand + " " + veh.model : "—")}
        {item("Plaque", veh ? veh.plate : "—")}
        {item("Service", svc ? svc.nameFr : "—")}
        {item("Durée", b.duration + " min")}
        {item("Date", D.fmtDateFr(b.date))}
        {item("Heure", b.time)}
        {item("Prix", D.euro(b.price))}
        {item("Payé", D.euro(paid))}
        {item("Reste dû", D.euro(remaining))}
        {item("Statut", window.KNADMIN_STATUS[b.status].fr)}
      </div>
      {b.notes ? <div style={{ marginTop: 14 }}>{item("Notes internes", b.notes)}</div> : null}
      {b.clientMessage ? <div style={{ marginTop: 10 }}>{item("Message du client", b.clientMessage)}</div> : null}

      {/* Contacts rapides */}
      <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
        {cust ? <a className="abtn abtn-ghost abtn-sm" href={window.telLink(cust.phone)}><AIcon name="phone" /> Appeler</a> : null}
        {cust ? <a className="abtn abtn-wa abtn-sm" href={window.waLinkTo(cust.phone, waMsg)} target="_blank" rel="noopener"><AIcon name="message-circle" /> WhatsApp</a> : null}
      </div>

      {/* Changement de statut */}
      <div className="modal-section-title" style={{ marginTop: 22 }}>Changer le statut</div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {["confirmed", "in_progress", "completed", "cancelled", "no_show"].map((s) => (
          <button key={s} className={"abtn abtn-sm " + (b.status === s ? "abtn-primary" : "abtn-ghost")} onClick={() => setStatus(s)}>
            {window.KNADMIN_STATUS[s].fr}
          </button>
        ))}
      </div>

      {payOpen ? <PaymentModal booking={b} onClose={() => setPayOpen(false)} /> : null}
      {confirmNode}
    </Modal>
  );
}

/* ---- Blocage d'un créneau ---- */
function BlockSlotModal({ onClose, defaultDate }) {
  const R = window.KNRepo, D = window.KNDate;
  const [form, setForm] = useState({ date: defaultDate || D.todayYmd(), allDay: true, start: "12:00", end: "13:00", reason: "" });
  const [err, setErr] = useState({});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => {
    const e = {};
    if (!form.date) e.date = "Date requise";
    if (!form.allDay && D.hhmmToMinutes(form.end) <= D.hhmmToMinutes(form.start)) e.end = "Fin après le début";
    setErr(e); if (Object.keys(e).length) return;
    R.availability.create({ date: form.date, allDay: form.allDay, start: form.allDay ? null : form.start, end: form.allDay ? null : form.end, reason: form.reason });
    window.toast("Créneau bloqué"); onClose();
  };
  return (
    <Modal title="Bloquer un créneau" onClose={onClose}
      footer={<><button className="abtn abtn-ghost" onClick={onClose}>Annuler</button><button className="abtn abtn-primary" onClick={save}><AIcon name="lock" /> Bloquer</button></>}>
      <Field label="Date" required error={err.date}><TextInput type="date" value={form.date} onChange={(v) => set("date", v)} /></Field>
      <Field>
        <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <span className="switch"><input type="checkbox" checked={form.allDay} onChange={(e) => set("allDay", e.target.checked)} /><span className="sl"></span></span>
          Journée entière
        </label>
      </Field>
      {!form.allDay ? (
        <div className="afield-row">
          <Field label="De" error={err.start}><TextInput type="time" value={form.start} onChange={(v) => set("start", v)} /></Field>
          <Field label="À" error={err.end}><TextInput type="time" value={form.end} onChange={(v) => set("end", v)} /></Field>
        </div>
      ) : null}
      <Field label="Raison"><TextInput value={form.reason} onChange={(v) => set("reason", v)} placeholder="Congé, pause, indisponible…" /></Field>
    </Modal>
  );
}

/* ---- Client (création / édition) ---- */
function CustomerModal({ customer, onClose, onSaved }) {
  const R = window.KNRepo, V = window.KNValidate;
  const editing = customer && customer.id;
  const [form, setForm] = useState(Object.assign({ firstName: "", lastName: "", phone: "", email: "", address: "", zip: "", city: "", lang: "fr", notes: "" }, customer || {}));
  const [err, setErr] = useState({});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => {
    const c = V.validateCustomer(form); setErr(c.errors); if (!c.ok) return;
    let saved;
    if (editing) { saved = R.customer.update(customer.id, form); window.toast("Client mis à jour"); }
    else { saved = R.customer.create(form); window.toast("Client créé"); }
    if (onSaved) onSaved(saved); onClose();
  };
  return (
    <Modal title={editing ? "Modifier le client" : "Nouveau client"} onClose={onClose}
      footer={<><button className="abtn abtn-ghost" onClick={onClose}>Annuler</button><button className="abtn abtn-primary" onClick={save}><AIcon name="check" /> Enregistrer</button></>}>
      <div className="afield-row">
        <Field label="Prénom" required error={err.firstName}><TextInput value={form.firstName} onChange={(v) => set("firstName", v)} /></Field>
        <Field label="Nom" required error={err.lastName}><TextInput value={form.lastName} onChange={(v) => set("lastName", v)} /></Field>
        <Field label="Téléphone" required error={err.phone}><TextInput value={form.phone} onChange={(v) => set("phone", v)} /></Field>
        <Field label="E-mail" error={err.email}><TextInput type="email" value={form.email} onChange={(v) => set("email", v)} /></Field>
      </div>
      <Field label="Adresse"><TextInput value={form.address} onChange={(v) => set("address", v)} /></Field>
      <div className="afield-row">
        <Field label="Code postal"><TextInput value={form.zip} onChange={(v) => set("zip", v)} /></Field>
        <Field label="Ville"><TextInput value={form.city} onChange={(v) => set("city", v)} /></Field>
      </div>
      <Field label="Langue préférée"><Select value={form.lang} onChange={(v) => set("lang", v)} options={[{ value: "fr", label: "Français" }, { value: "nl", label: "Nederlands" }]} /></Field>
      <Field label="Notes internes"><textarea value={form.notes} onChange={(e) => set("notes", e.target.value)}></textarea></Field>
    </Modal>
  );
}

/* ---- Service (création / édition) ---- */
function ServiceModal({ service, onClose }) {
  const R = window.KNRepo, V = window.KNValidate;
  const editing = service && service.id;
  const [form, setForm] = useState(Object.assign({ nameFr: "", nameNl: "", descFr: "", descNl: "", price: "", duration: 90, active: true }, service || {}));
  const [err, setErr] = useState({});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => {
    const c = V.validateService(form); setErr(c.errors); if (!c.ok) return;
    const data = { ...form, price: Number(form.price), duration: Number(form.duration) };
    if (editing) { R.service.update(service.id, data); window.toast("Service mis à jour"); }
    else { const count = R.service.all().length; R.service.create({ ...data, order: count }); window.toast("Service ajouté"); }
    onClose();
  };
  return (
    <Modal title={editing ? "Modifier le service" : "Nouveau service"} onClose={onClose}
      footer={<><button className="abtn abtn-ghost" onClick={onClose}>Annuler</button><button className="abtn abtn-primary" onClick={save}><AIcon name="check" /> Enregistrer</button></>}>
      <div className="afield-row">
        <Field label="Nom (FR)" required error={err.nameFr}><TextInput value={form.nameFr} onChange={(v) => set("nameFr", v)} /></Field>
        <Field label="Nom (NL)"><TextInput value={form.nameNl} onChange={(v) => set("nameNl", v)} /></Field>
      </div>
      <div className="afield-row">
        <Field label="Description (FR)"><textarea value={form.descFr} onChange={(e) => set("descFr", e.target.value)}></textarea></Field>
        <Field label="Description (NL)"><textarea value={form.descNl} onChange={(e) => set("descNl", e.target.value)}></textarea></Field>
      </div>
      <div className="afield-row">
        <Field label="Prix de base (€)" required error={err.price}><TextInput type="number" min="0" step="0.01" value={form.price} onChange={(v) => set("price", v)} /></Field>
        <Field label="Durée (min)" required error={err.duration}><TextInput type="number" min="15" step="15" value={form.duration} onChange={(v) => set("duration", v)} /></Field>
      </div>
      <Field>
        <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <span className="switch"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} /><span className="sl"></span></span>
          Service actif (visible dans les formulaires)
        </label>
      </Field>
    </Modal>
  );
}

/* ---- Paiement (enregistrer) ---- */
function PaymentModal({ booking, onClose }) {
  const R = window.KNRepo, V = window.KNValidate, D = window.KNDate, C = window.KNCalc;
  const [bookingId, setBookingId] = useState(booking ? booking.id : "");
  const b = R.booking.byId(bookingId);
  const remaining = b ? C.remainingForBooking(b) : 0;
  const [form, setForm] = useState({ amount: b ? remaining : "", method: "cash", date: D.todayYmd(), reference: "", notes: "" });
  const [err, setErr] = useState({}); const [warn, setWarn] = useState([]);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  // Réservations payables (non annulées, avec solde)
  const payable = R.booking.where((x) => x.status !== "cancelled" && x.status !== "no_show")
    .sort((a, c) => (c.date).localeCompare(a.date));

  useEffect(() => { if (b) setForm((p) => ({ ...p, amount: C.remainingForBooking(b) || "" })); }, [bookingId]);

  const save = () => {
    if (!bookingId) { setErr({ booking: "Réservation requise" }); return; }
    const v = V.validatePayment(form, b); setErr(v.errors); setWarn(v.warnings);
    if (!v.ok) return;
    R.payment.create({ bookingId, customerId: b.customerId, amount: Number(form.amount), method: form.method, date: form.date, reference: form.reference, notes: form.notes });
    window.toast("Paiement enregistré"); onClose();
  };
  const custName = (bk) => { const c = R.customer.byId(bk.customerId); return (c ? c.firstName + " " + c.lastName : "—"); };

  return (
    <Modal title="Enregistrer un paiement" onClose={onClose}
      footer={<><button className="abtn abtn-ghost" onClick={onClose}>Annuler</button><button className="abtn abtn-primary" onClick={save}><AIcon name="check" /> Enregistrer</button></>}>
      {warn.length ? <div className="form-alert warn"><AIcon name="alert-triangle" /> {warn.join(" · ")}</div> : null}
      {!booking ? (
        <Field label="Réservation" required error={err.booking}>
          <Select value={bookingId} onChange={setBookingId} placeholder="Choisir une réservation…"
            options={payable.map((bk) => ({ value: bk.id, label: (bk.ref || "") + " · " + custName(bk) + " · " + D.fmtDateFr(bk.date) + " · reste " + D.euro(C.remainingForBooking(bk)) }))} />
        </Field>
      ) : (
        <div className="form-alert ok"><AIcon name="clipboard-check" /> {b.ref} · {custName(b)} · Solde : {D.euro(remaining)}</div>
      )}
      <div className="afield-row">
        <Field label="Montant (€)" required error={err.amount}><TextInput type="number" min="0" step="0.01" value={form.amount} onChange={(v) => set("amount", v)} /></Field>
        <Field label="Moyen de paiement" required error={err.method}><Select value={form.method} onChange={(v) => set("method", v)} options={Object.keys(window.KNADMIN_METHODS).map((k) => ({ value: k, label: window.KNADMIN_METHODS[k] }))} /></Field>
      </div>
      <div className="afield-row">
        <Field label="Date" required error={err.date}><TextInput type="date" value={form.date} onChange={(v) => set("date", v)} /></Field>
        <Field label="Référence"><TextInput value={form.reference} onChange={(v) => set("reference", v)} placeholder="Optionnel" /></Field>
      </div>
      <Field label="Notes"><TextInput value={form.notes} onChange={(v) => set("notes", v)} /></Field>
    </Modal>
  );
}

Object.assign(window, { BookingDetailModal, BlockSlotModal, CustomerModal, ServiceModal, PaymentModal });
