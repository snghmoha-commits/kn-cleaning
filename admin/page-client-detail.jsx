/* ============================================================================
   KN CLEANING — ADMIN · Fiche client (/admin/clients/:id)
   ============================================================================ */
function VehicleModal({ customerId, vehicle, onClose }) {
  const R = window.KNRepo;
  const editing = vehicle && vehicle.id;
  const [form, setForm] = useState(Object.assign({ brand: "", model: "", plate: "", type: "", color: "", year: "", notes: "" }, vehicle || {}));
  const [err, setErr] = useState({});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => {
    const e = {}; if (!form.brand.trim()) e.brand = "Marque requise";
    setErr(e); if (Object.keys(e).length) return;
    if (editing) { R.vehicle.update(vehicle.id, form); window.toast("Véhicule mis à jour"); }
    else { R.vehicle.create({ ...form, customerId }); window.toast("Véhicule ajouté"); }
    onClose();
  };
  return (
    <Modal title={editing ? "Modifier le véhicule" : "Ajouter un véhicule"} onClose={onClose}
      footer={<><button className="abtn abtn-ghost" onClick={onClose}>Annuler</button><button className="abtn abtn-primary" onClick={save}><AIcon name="check" /> Enregistrer</button></>}>
      <div className="afield-row">
        <Field label="Marque" required error={err.brand}><TextInput value={form.brand} onChange={(v) => set("brand", v)} /></Field>
        <Field label="Modèle"><TextInput value={form.model} onChange={(v) => set("model", v)} /></Field>
        <Field label="Plaque"><TextInput value={form.plate} onChange={(v) => set("plate", v)} /></Field>
        <Field label="Type"><Select value={form.type} onChange={(v) => set("type", v)} placeholder="—" options={["Citadine", "Berline", "SUV", "Utilitaire", "Luxe"]} /></Field>
        <Field label="Couleur"><TextInput value={form.color} onChange={(v) => set("color", v)} /></Field>
        <Field label="Année"><TextInput value={form.year} onChange={(v) => set("year", v)} /></Field>
      </div>
      <Field label="Notes"><TextInput value={form.notes} onChange={(v) => set("notes", v)} /></Field>
    </Modal>
  );
}

function ClientDetailPage({ id, openBooking }) {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useConfirm();
  const customer = useRepoData(() => R.customer.byId(id), [id]);
  const vehicles = useRepoData(() => R.vehicle.where((v) => v.customerId === id), [id]);
  const bookings = useRepoData(() => R.booking.where((b) => b.customerId === id).sort((a, b) => (b.date).localeCompare(a.date)), [id]);
  const [editClient, setEditClient] = useState(false);
  const [vehModal, setVehModal] = useState(null); // {vehicle} or {}
  const [detail, setDetail] = useState(null);

  if (!customer) return <Empty icon="user-x" text="Client introuvable" hint="Il a peut-être été supprimé." />;
  const st = C.customerStats(id);
  const svcName = (sid) => { const s = R.service.byId(sid); return s ? s.nameFr : "—"; };
  const item = (l, v) => <div className="detail-item"><div className="di-l">{l}</div><div className="di-v">{v || "—"}</div></div>;

  const archiveVeh = async (v) => {
    if (await confirm({ title: "Archiver", message: "Archiver " + v.brand + " " + v.model + " ?", confirmLabel: "Archiver" }))
      { R.vehicle.update(v.id, { archived: true }); window.toast("Véhicule archivé"); }
  };
  const delClient = async () => {
    if (await confirm({ title: "Supprimer le client", message: "Supprimer " + customer.firstName + " " + customer.lastName + ", ses véhicules, rendez-vous et paiements ? Action irréversible.", danger: true, confirmLabel: "Supprimer" }))
      { R.deleteCustomerCascade(id); window.toast("Client supprimé"); location.hash = "#/clients"; }
  };
  const waMsg = "Bonjour " + customer.firstName + ", ";

  return (
    <div className="section-gap">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button className="abtn abtn-ghost abtn-sm" onClick={() => location.hash = "#/clients"}><AIcon name="arrow-left" /> Clients</button>
        <h2 style={{ fontSize: 22 }}>{customer.firstName} {customer.lastName}</h2>
        {customer.demo ? <span className="badge badge-soft">démo</span> : null}
        <div style={{ flex: 1 }}></div>
        <a className="abtn abtn-ghost abtn-sm" href={window.telLink(customer.phone)}><AIcon name="phone" /> Appeler</a>
        <a className="abtn abtn-wa abtn-sm" href={window.waLinkTo(customer.phone, waMsg)} target="_blank" rel="noopener"><AIcon name="message-circle" /> WhatsApp</a>
        <button className="abtn abtn-ghost abtn-sm" onClick={() => setEditClient(true)}><AIcon name="pencil" /> Modifier</button>
        <button className="abtn abtn-primary abtn-sm" onClick={() => openBooking({ customerId: id })}><AIcon name="calendar-plus" /> Rendez-vous</button>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <StatCard icon="repeat" value={st.visits} label="Visites" />
        <StatCard icon="banknote" tone="green" value={D.euro(st.totalSpent)} label="Total dépensé" />
        <StatCard icon="shopping-bag" tone="gold" value={D.euro(st.avgBasket)} label="Panier moyen" />
        <StatCard icon="hourglass" tone="amber" value={D.euro(st.remaining)} label="Reste dû" />
      </div>

      <div className="two-col">
        {/* Infos + véhicules */}
        <div className="section-gap">
          <div className="acard">
            <div className="acard-head"><h3>Informations</h3></div>
            <div className="acard-pad">
              <div className="detail-grid">
                {item("Téléphone", customer.phone)}
                {item("E-mail", customer.email)}
                {item("Adresse", customer.address)}
                {item("Ville", [customer.zip, customer.city].filter(Boolean).join(" "))}
                {item("Langue", customer.lang === "nl" ? "Nederlands" : "Français")}
                {item("Dernière visite", st.lastVisit ? D.fmtDateFr(st.lastVisit) : "—")}
              </div>
              {customer.notes ? <div style={{ marginTop: 12 }}>{item("Notes", customer.notes)}</div> : null}
            </div>
          </div>

          <div className="acard">
            <div className="acard-head"><h3>Véhicules</h3><button className="abtn abtn-ghost abtn-sm" onClick={() => setVehModal({})}><AIcon name="plus" /> Ajouter</button></div>
            <div className="acard-pad" style={{ paddingTop: 8, paddingBottom: 8 }}>
              {vehicles.filter((v) => !v.archived).length ? vehicles.filter((v) => !v.archived).map((v) => (
                <div className="list-row" key={v.id}>
                  <div className="list-main">
                    <div className="lm-t">{v.brand} {v.model} {v.year ? "· " + v.year : ""}</div>
                    <div className="lm-s">{[v.plate, v.type, v.color].filter(Boolean).join(" · ")}</div>
                  </div>
                  <div className="row-actions">
                    <button className="icon-btn2" title="Modifier" onClick={() => setVehModal({ vehicle: v })}><AIcon name="pencil" /></button>
                    <button className="icon-btn2" title="Archiver" onClick={() => archiveVeh(v)}><AIcon name="archive" /></button>
                  </div>
                </div>
              )) : <Empty icon="car" text="Aucun véhicule" />}
            </div>
          </div>
        </div>

        {/* Historique */}
        <div className="acard">
          <div className="acard-head"><h3>Historique des rendez-vous</h3><span className="badge badge-soft">{bookings.length}</span></div>
          <div className="acard-pad" style={{ paddingTop: 8, paddingBottom: 8 }}>
            {bookings.length ? bookings.map((b) => (
              <div className="list-row" key={b.id} style={{ cursor: "pointer" }} onClick={() => setDetail(b)}>
                <div className="list-main">
                  <div className="lm-t">{svcName(b.serviceId)}</div>
                  <div className="lm-s">{D.fmtDateFr(b.date)} · {b.time} · {D.euro(b.price)}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                  <StatusBadge status={b.status} /><PayBadge booking={b} />
                </div>
              </div>
            )) : <Empty icon="calendar" text="Aucun rendez-vous" />}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="abtn abtn-danger abtn-sm" onClick={delClient}><AIcon name="trash-2" /> Supprimer le client</button>
      </div>

      {editClient ? <CustomerModal customer={customer} onClose={() => setEditClient(false)} /> : null}
      {vehModal ? <VehicleModal customerId={id} vehicle={vehModal.vehicle} onClose={() => setVehModal(null)} /> : null}
      {detail ? <BookingDetailModal booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); openBooking(b); }} /> : null}
      {confirmNode}
    </div>
  );
}
Object.assign(window, { ClientDetailPage, VehicleModal });
