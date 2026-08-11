/* ============================================================================
   KN CLEANING — DASHBOARD · Module Réservation (complet)
   Ajouter · modifier · supprimer · calendrier · statut · recherche · filtres
   S'appuie sur la couche données partagée (../admin/lib-*.js).
   ============================================================================ */

/* ---------- Modale : créer / modifier un rendez-vous ---------- */
function DBookingModal({ initial, onClose }) {
  const R = window.KNRepo, V = window.KNValidate, D = window.KNDate;
  const editing = initial && initial.id;
  const services = R.service.where((s) => s.active !== false && !s.archived);
  const [form, setForm] = useState({
    customerId: (initial && initial.customerId) || "",
    vehicleId: (initial && initial.vehicleId) || "",
    serviceId: (initial && initial.serviceId) || (services[0] ? services[0].id : ""),
    date: (initial && initial.date) || D.todayYmd(),
    time: (initial && initial.time) || "10:00",
    duration: (initial && initial.duration) || 90,
    price: initial && initial.price != null ? initial.price : "",
    status: (initial && initial.status) || "confirmed",
    source: (initial && initial.source) || "manual",
    notes: (initial && initial.notes) || "",
  });
  const [errors, setErrors] = useState({});
  const [warn, setWarn] = useState([]);
  const [saving, setSaving] = useState(false);
  // Une réservation venant du site (source "site") arrive sans client lié :
  // on propose directement la création d'un nouveau client, même en édition.
  const [custMode, setCustMode] = useState(editing && !initial.customerId ? "new" : "existing");
  const [custSearch, setCustSearch] = useState(editing ? "" : "");
  const [newCust, setNewCust] = useState({ firstName: "", lastName: "", phone: "", email: "" });
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => { const s = R.service.byId(form.serviceId); if (s && !editing) setForm((p) => ({ ...p, duration: s.duration || p.duration, price: s.price != null ? s.price : p.price })); }, [form.serviceId]);

  const customers = R.customer.all();
  const filtered = useMemo(() => {
    const q = custSearch.trim().toLowerCase(); if (!q) return [];
    return customers.filter((c) => (c.firstName + " " + c.lastName + " " + c.phone + " " + (c.email || "")).toLowerCase().includes(q)
      || R.vehicle.where((v) => v.customerId === c.id).some((v) => (v.plate || "").toLowerCase().includes(q))).slice(0, 6);
  }, [custSearch, customers.length]);
  const custVehicles = form.customerId ? R.vehicle.where((v) => v.customerId === form.customerId && !v.archived) : [];

  // Une réservation venant du site n'a pas encore de client lié : il faut
  // pouvoir en choisir un existant ou en créer un nouveau, même en édition.
  const needsCustomerPick = !editing || !form.customerId;

  const save = () => {
    if (saving) return;
    if (custMode === "new") { const cv = V.validateCustomer(newCust); if (!cv.ok) { setErrors((e) => ({ ...e, ...cv.errors, customer: "Client requis" })); return; } }
    const chk = V.validateBooking({ ...form, _newCustomer: custMode === "new" ? newCust : null }, editing ? initial.id : undefined);
    setErrors(chk.errors); setWarn(chk.warnings);
    if (!chk.ok) return;
    setSaving(true);
    setTimeout(() => {
      let customerId = form.customerId;
      if (custMode === "new") { const c = R.customer.create({ ...newCust, lang: "fr" }); customerId = c.id; }
      const data = { customerId, vehicleId: form.vehicleId, serviceId: form.serviceId, date: form.date, time: form.time, duration: Number(form.duration), price: Number(form.price), status: form.status, source: form.source, notes: form.notes };
      if (editing) R.booking.update(initial.id, data); else R.booking.create(data);
      dToast(editing ? "Rendez-vous modifié" : "Rendez-vous créé"); setSaving(false); onClose();
    }, 250);
  };
  const svcOpt = services.map((s) => ({ value: s.id, label: s.nameFr + " · " + D.euro(s.price) }));

  return (
    <DModal large title={editing ? "Modifier le rendez-vous" : "Nouveau rendez-vous"} onClose={onClose}
      footer={<><button className="dbtn dbtn-ghost" onClick={onClose} disabled={saving}>Annuler</button><button className="dbtn dbtn-primary" onClick={save} disabled={saving}>{saving ? "Enregistrement…" : (editing ? "Enregistrer" : "Créer")}</button></>}>
      {warn.length ? <div className="dalert warn"><DIcon name="alert-triangle" /> {warn.join(" · ")}</div> : null}

      <div className="dsection-t">Client</div>
      {needsCustomerPick ? (
        <div className="dseg" style={{ marginBottom: 12 }}>
          <button className={custMode === "existing" ? "active" : ""} onClick={() => setCustMode("existing")}>Existant</button>
          <button className={custMode === "new" ? "active" : ""} onClick={() => setCustMode("new")}>Nouveau</button>
        </div>
      ) : null}
      {(custMode === "existing" || !needsCustomerPick) ? (
        <>
          {needsCustomerPick ? <DField label="Rechercher (nom, téléphone, plaque…)" error={errors.customer}><DText value={custSearch} onChange={setCustSearch} placeholder="Tapez pour rechercher" /></DField> : null}
          {needsCustomerPick && filtered.length ? <div className="dsugg">{filtered.map((c) => <button key={c.id} onClick={() => { set("customerId", c.id); set("vehicleId", ""); setCustSearch(c.firstName + " " + c.lastName); }}><DIcon name="user" /> {c.firstName} {c.lastName} · {c.phone}</button>)}</div> : null}
          {form.customerId ? <div className="dalert ok"><DIcon name="user-check" /> {(() => { const c = R.customer.byId(form.customerId); return c ? c.firstName + " " + c.lastName + " · " + c.phone : ""; })()}</div> : null}
        </>
      ) : (
        <div className="dfrow">
          <DField label="Prénom" required error={errors.firstName}><DText value={newCust.firstName} onChange={(v) => setNewCust((p) => ({ ...p, firstName: v }))} /></DField>
          <DField label="Nom" required error={errors.lastName}><DText value={newCust.lastName} onChange={(v) => setNewCust((p) => ({ ...p, lastName: v }))} /></DField>
          <DField label="Téléphone" required error={errors.phone}><DText value={newCust.phone} onChange={(v) => setNewCust((p) => ({ ...p, phone: v }))} /></DField>
          <DField label="E-mail" error={errors.email}><DText type="email" value={newCust.email} onChange={(v) => setNewCust((p) => ({ ...p, email: v }))} /></DField>
        </div>
      )}

      {custVehicles.length ? <DField label="Véhicule"><DSelect value={form.vehicleId} onChange={(v) => set("vehicleId", v)} placeholder="Optionnel…" options={custVehicles.map((v) => ({ value: v.id, label: v.brand + " " + v.model + (v.plate ? " · " + v.plate : "") }))} /></DField> : null}

      <div className="dsection-t">Prestation</div>
      <DField label="Service" required error={errors.serviceId}><DSelect value={form.serviceId} onChange={(v) => set("serviceId", v)} placeholder="Sélectionner…" options={svcOpt} /></DField>
      <div className="dfrow">
        <DField label="Date" required error={errors.date}><DText type="date" value={form.date} onChange={(v) => set("date", v)} /></DField>
        <DField label="Heure" required error={errors.time}><DText type="time" value={form.time} onChange={(v) => set("time", v)} /></DField>
        <DField label="Durée (min)" required error={errors.duration}><DText type="number" min="15" step="15" value={form.duration} onChange={(v) => set("duration", v)} /></DField>
        <DField label="Prix (€)" required error={errors.price}><DText type="number" min="0" step="0.01" value={form.price} onChange={(v) => set("price", v)} /></DField>
      </div>

      <div className="dsection-t">Détails</div>
      <div className="dfrow">
        <DField label="Statut"><DSelect value={form.status} onChange={(v) => set("status", v)} options={Object.keys(window.KNADMIN_STATUS).map((k) => ({ value: k, label: window.KNADMIN_STATUS[k].fr }))} /></DField>
        <DField label="Source"><DSelect value={form.source} onChange={(v) => set("source", v)} options={Object.keys(window.KNADMIN_SOURCES).map((k) => ({ value: k, label: window.KNADMIN_SOURCES[k] }))} /></DField>
      </div>
      <DField label="Notes internes"><textarea value={form.notes} onChange={(e) => set("notes", e.target.value)}></textarea></DField>
    </DModal>
  );
}

/* ---------- Modale : détail + changement de statut ---------- */
function DBookingDetail({ booking, onClose, onEdit }) {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useDConfirm();
  const b = useRepoData(() => R.booking.byId(booking.id) || booking, [booking.id]);
  if (!b) { onClose(); return null; }
  const c = R.customer.byId(b.customerId), v = R.vehicle.byId(b.vehicleId), s = R.service.byId(b.serviceId);
  const item = (l, val) => <div><div className="di-l">{l}</div><div className="di-v">{val || "—"}</div></div>;
  const setStatus = (st) => { R.booking.update(b.id, { status: st }); dToast("Statut : " + window.KNADMIN_STATUS[st].fr); };
  const del = async () => { if (await confirm({ title: "Supprimer", message: "Supprimer ce rendez-vous " + (b.ref || "") + " ?", danger: true, confirmLabel: "Supprimer" })) { R.deleteBookingCascade(b.id); dToast("Rendez-vous supprimé"); onClose(); } };

  return (
    <DModal large title={"Rendez-vous " + (b.ref || "")} onClose={onClose}
      footer={<><button className="dbtn dbtn-ghost" onClick={del} style={{ color: "var(--danger)" }}><DIcon name="trash-2" /> Supprimer</button><div style={{ flex: 1 }}></div><button className="dbtn dbtn-primary" onClick={() => onEdit(b)}><DIcon name="pencil" /> Modifier</button></>}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}><DStatusBadge status={b.status} /><DPayBadge booking={b} /><span className="dbadge db-gray">{window.KNADMIN_SOURCES[b.source] || b.source}</span></div>
      <div className="ddetail">
        {item("Client", c ? c.firstName + " " + c.lastName : "—")}
        {item("Téléphone", c ? c.phone : "—")}
        {item("Véhicule", v ? v.brand + " " + v.model : "—")}
        {item("Service", s ? s.nameFr : "—")}
        {item("Date", D.fmtDateFr(b.date))}
        {item("Heure", b.time + " · " + b.duration + " min")}
        {item("Prix", D.euro(b.price))}
        {item("Payé / Reste", D.euro(C.paidForBooking(b.id)) + " / " + D.euro(C.remainingForBooking(b)))}
      </div>
      {b.clientMessage ? <div style={{ marginTop: 14 }}>{item("Message du site", <span style={{ whiteSpace: "pre-wrap" }}>{b.clientMessage}</span>)}</div> : null}
      {b.notes ? <div style={{ marginTop: 14 }}>{item("Notes", b.notes)}</div> : null}
      <div className="dsection-t" style={{ marginTop: 20 }}>Changer le statut</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {["confirmed", "in_progress", "completed", "cancelled", "no_show"].map((st) => (
          <button key={st} className={"dbtn " + (b.status === st ? "dbtn-primary" : "dbtn-ghost")} onClick={() => setStatus(st)}>{window.KNADMIN_STATUS[st].fr}</button>
        ))}
      </div>
      {confirmNode}
    </DModal>
  );
}

/* ---------- Calendrier (mois) ---------- */
function DCalendar({ onEvent, onNew }) {
  const R = window.KNRepo, D = window.KNDate;
  const [cursor, setCursor] = useState(new Date());
  const bookings = useRepoData(() => R.booking.all());
  const cust = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = D.addDays(first, -((first.getDay() + 6) % 7));
  const todayY = D.todayYmd();
  const move = (d) => { const x = new Date(cursor); x.setMonth(x.getMonth() + d); setCursor(x); };
  const cells = Array.from({ length: 42 }, (_, i) => D.addDays(start, i));

  return (
    <div className="dgap">
      <div className="dcal-head">
        <button className="dbtn dbtn-ghost" onClick={() => setCursor(new Date())}>Aujourd'hui</button>
        <button className="icon-btn3" onClick={() => move(-1)}><DIcon name="chevron-left" /></button>
        <button className="icon-btn3" onClick={() => move(1)}><DIcon name="chevron-right" /></button>
        <strong style={{ fontSize: 15, textTransform: "capitalize" }}>{D.MONTHS_FR[cursor.getMonth()]} {cursor.getFullYear()}</strong>
        <div style={{ flex: 1 }}></div>
        <button className="dbtn dbtn-primary" onClick={() => onNew()}><DIcon name="plus" /> Nouveau</button>
      </div>
      <div className="dcard dcard-pad">
        <div className="dcal">
          {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => <div key={d} className="dcal-dow">{d}</div>)}
          {cells.map((d, i) => {
            const ymd = D.ymd(d);
            const evs = bookings.filter((b) => b.date === ymd).sort((a, c) => a.time.localeCompare(c.time));
            return (
              <div key={i} className={"dcal-cell" + (d.getMonth() !== cursor.getMonth() ? " other" : "") + (ymd === todayY ? " today" : "")} onClick={() => onNew({ date: ymd })}>
                <span className="dcal-num">{d.getDate()}</span>
                {evs.slice(0, 3).map((b) => <div key={b.id} className={"dcal-ev ev-" + b.status} onClick={(e) => { e.stopPropagation(); onEvent(b); }}>{b.time} {cust(b.customerId)}</div>)}
                {evs.length > 3 ? <span className="dcal-more">+{evs.length - 3}</span> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Page principale : Réservations ---------- */
function ReservationsPage() {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useDConfirm();
  const bookings = useRepoData(() => R.booking.all());
  const services = R.service.all();
  const [tab, setTab] = useState("list"); // list | calendar
  const [q, setQ] = useState(""); const [fStatus, setFStatus] = useState(""); const [fService, setFService] = useState(""); const [fPay, setFPay] = useState(""); const [sort, setSort] = useState("date_desc");
  const [modal, setModal] = useState(null);   // {initial} pour créer/éditer
  const [detail, setDetail] = useState(null);

  const cust = (id) => R.customer.byId(id);
  const custName = (id) => { const c = cust(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const veh = (id) => R.vehicle.byId(id);
  const svcName = (id) => { const s = R.service.byId(id); return s ? s.nameFr : "—"; };
  const payState = (b) => { const p = C.paidForBooking(b.id); if (p >= b.price && b.price > 0) return "full"; if (p > 0) return "partial"; return "none"; };

  const rows = useMemo(() => {
    let list = bookings.filter((b) => {
      if (fStatus && b.status !== fStatus) return false;
      if (fService && b.serviceId !== fService) return false;
      if (fPay && payState(b) !== fPay) return false;
      if (q) { const c = cust(b.customerId), v = veh(b.vehicleId); const hay = ((b.ref || "") + " " + (c ? c.firstName + " " + c.lastName + " " + c.phone : "") + " " + (v ? v.plate : "") + " " + svcName(b.serviceId)).toLowerCase(); if (!hay.includes(q.toLowerCase())) return false; }
      return true;
    });
    list.sort((a, b) => sort === "date_asc" ? (a.date + a.time).localeCompare(b.date + b.time) : sort === "price_desc" ? b.price - a.price : (b.date + b.time).localeCompare(a.date + a.time));
    return list;
  }, [bookings, q, fStatus, fService, fPay, sort]);

  const del = async (b) => { if (await confirm({ title: "Supprimer", message: "Supprimer le rendez-vous " + b.ref + " ?", danger: true, confirmLabel: "Supprimer" })) { R.deleteBookingCascade(b.id); dToast("Rendez-vous supprimé"); } };
  const dup = (b) => { const { id, ref, createdAt, ...rest } = b; setModal({ initial: { ...rest, status: "pending" } }); };

  return (
    <div className="dpage dgap">
      <div className="dtoolbar">
        <div className="dseg"><button className={tab === "list" ? "active" : ""} onClick={() => setTab("list")}>Liste</button><button className={tab === "calendar" ? "active" : ""} onClick={() => setTab("calendar")}>Calendrier</button></div>
        <div style={{ flex: 1 }}></div>
        <button className="dbtn dbtn-primary" onClick={() => setModal({ initial: null })}><DIcon name="plus" /> Nouveau rendez-vous</button>
      </div>

      {tab === "calendar" ? (
        <DCalendar onEvent={setDetail} onNew={(init) => setModal({ initial: init || null })} />
      ) : (
        <>
          <div className="dtoolbar">
            <div className="dsearch"><DIcon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (réf, client, plaque, service…)" /></div>
            <select className="dfilter" value={fStatus} onChange={(e) => setFStatus(e.target.value)}><option value="">Statut</option>{Object.keys(window.KNADMIN_STATUS).map((k) => <option key={k} value={k}>{window.KNADMIN_STATUS[k].fr}</option>)}</select>
            <select className="dfilter" value={fService} onChange={(e) => setFService(e.target.value)}><option value="">Service</option>{services.map((s) => <option key={s.id} value={s.id}>{s.nameFr}</option>)}</select>
            <select className="dfilter" value={fPay} onChange={(e) => setFPay(e.target.value)}><option value="">Paiement</option><option value="full">Payé</option><option value="partial">Acompte</option><option value="none">Non payé</option></select>
            <select className="dfilter" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date_desc">Date ↓</option><option value="date_asc">Date ↑</option><option value="price_desc">Prix ↓</option></select>
          </div>
          <div className="dcard dcard-hover">
            <div className="dtable-wrap">
              <table className="dtable dcards-mob">
                <thead><tr><th>Réf</th><th>Client</th><th>Service</th><th>Date</th><th>Montant</th><th>Reste</th><th>Statut</th><th></th></tr></thead>
                <tbody>
                  {rows.length ? rows.map((b) => {
                    const c = cust(b.customerId), rest = C.remainingForBooking(b);
                    return (
                      <tr key={b.id}>
                        <td data-label="Réf"><span className="mono t-strong">{b.ref}</span>{b.source === "site" ? <span className="dbadge db-blue" style={{ marginLeft: 6 }}><DIcon name="globe" /> Site</span> : null}</td>
                        <td data-label="Client"><div className="dcell-user"><span className="dcell-avatar">{(custName(b.customerId).split(" ").map((w) => w[0]).join("").slice(0, 2)).toUpperCase()}</span><span className="t-strong">{custName(b.customerId)}</span></div></td>
                        <td data-label="Service">{svcName(b.serviceId)}</td>
                        <td data-label="Date">{D.fmtDateFr(b.date)}<div className="t-muted" style={{ fontSize: 12 }}>{b.time}</div></td>
                        <td data-label="Montant" className="t-strong">{D.euro(b.price)}</td>
                        <td data-label="Reste">{rest > 0 ? <span style={{ color: "var(--warning)", fontWeight: 700 }}>{D.euro(rest)}</span> : "—"}</td>
                        <td data-label="Statut"><DStatusBadge status={b.status} /></td>
                        <td className="drow-actions-cell"><div className="drow-actions">
                          <button className="icon-btn3" title="Voir" onClick={() => setDetail(b)}><DIcon name="eye" /></button>
                          <button className="icon-btn3" title="Modifier" onClick={() => setModal({ initial: b })}><DIcon name="pencil" /></button>
                          <button className="icon-btn3" title="Dupliquer" onClick={() => dup(b)}><DIcon name="copy" /></button>
                          <button className="icon-btn3" title="Supprimer" onClick={() => del(b)}><DIcon name="trash-2" /></button>
                        </div></td>
                      </tr>
                    );
                  }) : <tr><td colSpan="8"><DEmpty icon="clipboard-list" text="Aucun rendez-vous" hint="Créez votre premier rendez-vous." /></td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          <div className="t-muted" style={{ fontSize: 12.5, color: "var(--ink-400)" }}>{rows.length} rendez-vous</div>
        </>
      )}

      {modal ? <DBookingModal initial={modal.initial} onClose={() => setModal(null)} /> : null}
      {detail ? <DBookingDetail booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); setModal({ initial: b }); }} /> : null}
      {confirmNode}
    </div>
  );
}

Object.assign(window, { ReservationsPage, DCalendar, DBookingModal, DBookingDetail });
