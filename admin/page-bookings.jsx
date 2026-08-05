/* ============================================================================
   KN CLEANING — ADMIN · Rendez-vous (/admin/reservations)
   ============================================================================ */
function BookingsPage({ openBooking }) {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useConfirm();
  const bookings = useRepoData(() => R.booking.all());
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fService, setFService] = useState("");
  const [fSource, setFSource] = useState("");
  const [fPay, setFPay] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [detail, setDetail] = useState(null);
  const services = R.service.all();

  const custName = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const cust = (id) => R.customer.byId(id);
  const veh = (id) => R.vehicle.byId(id);
  const svcName = (id) => { const s = R.service.byId(id); return s ? s.nameFr : "—"; };
  const payState = (b) => { const paid = C.paidForBooking(b.id); if (paid >= b.price && b.price > 0) return "full"; if (paid > 0) return "partial"; return "none"; };

  const rows = useMemo(() => {
    let list = bookings.filter((b) => {
      if (fStatus && b.status !== fStatus) return false;
      if (fService && b.serviceId !== fService) return false;
      if (fSource && b.source !== fSource) return false;
      if (fPay && payState(b) !== fPay) return false;
      if (q) {
        const c = cust(b.customerId), v = veh(b.vehicleId);
        const hay = ((b.ref || "") + " " + (c ? c.firstName + " " + c.lastName + " " + c.phone : "") + " " + (v ? v.plate : "") + " " + svcName(b.serviceId)).toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
    list.sort((a, b) => {
      if (sort === "date_desc") return (b.date + b.time).localeCompare(a.date + a.time);
      if (sort === "date_asc") return (a.date + a.time).localeCompare(b.date + b.time);
      if (sort === "price_desc") return b.price - a.price;
      return 0;
    });
    return list;
  }, [bookings, q, fStatus, fService, fSource, fPay, sort]);

  const dup = (b) => { const { id, ref, createdAt, ...rest } = b; openBooking({ ...rest, status: "pending" }); };
  const del = async (b) => {
    if (await confirm({ title: "Supprimer", message: "Supprimer le rendez-vous " + b.ref + " et ses paiements ?", danger: true, confirmLabel: "Supprimer" })) {
      R.deleteBookingCascade(b.id); window.toast("Rendez-vous supprimé");
    }
  };

  return (
    <div className="section-gap">
      <div className="toolbar">
        <div className="search-box"><AIcon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (réf, client, plaque, service…)" /></div>
        <select className="filter-sel" value={fStatus} onChange={(e) => setFStatus(e.target.value)}><option value="">Statut</option>{Object.keys(window.KNADMIN_STATUS).map((k) => <option key={k} value={k}>{window.KNADMIN_STATUS[k].fr}</option>)}</select>
        <select className="filter-sel" value={fService} onChange={(e) => setFService(e.target.value)}><option value="">Service</option>{services.map((s) => <option key={s.id} value={s.id}>{s.nameFr}</option>)}</select>
        <select className="filter-sel" value={fSource} onChange={(e) => setFSource(e.target.value)}><option value="">Source</option>{Object.keys(window.KNADMIN_SOURCES).map((k) => <option key={k} value={k}>{window.KNADMIN_SOURCES[k]}</option>)}</select>
        <select className="filter-sel" value={fPay} onChange={(e) => setFPay(e.target.value)}><option value="">Paiement</option><option value="full">Payé</option><option value="partial">Acompte</option><option value="none">Non payé</option></select>
        <select className="filter-sel" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date_desc">Date ↓</option><option value="date_asc">Date ↑</option><option value="price_desc">Prix ↓</option></select>
      </div>

      <div className="acard">
        <div className="table-wrap">
          <table className="atable cards-on-mobile">
            <thead><tr>
              <th>Réf</th><th>Date</th><th>Client</th><th>Véhicule</th><th>Service</th><th>Prix</th><th>Payé</th><th>Reste</th><th>Statut</th><th></th>
            </tr></thead>
            <tbody>
              {rows.length ? rows.map((b) => {
                const c = cust(b.customerId), v = veh(b.vehicleId), paid = C.paidForBooking(b.id), rest = C.remainingForBooking(b);
                return (
                  <tr key={b.id}>
                    <td data-label="Réf"><span className="mono t-strong">{b.ref}</span></td>
                    <td data-label="Date">{D.fmtDateFr(b.date)}<div className="t-muted" style={{ fontSize: 12 }}>{b.time}</div></td>
                    <td data-label="Client"><span className="t-strong">{custName(b.customerId)}</span><div className="t-muted" style={{ fontSize: 12 }}>{c ? c.phone : ""}</div></td>
                    <td data-label="Véhicule">{v ? v.brand + " " + v.model : "—"}<div className="t-muted" style={{ fontSize: 12 }}>{v ? v.plate : ""}</div></td>
                    <td data-label="Service">{svcName(b.serviceId)}</td>
                    <td data-label="Prix" className="t-strong">{D.euro(b.price)}</td>
                    <td data-label="Payé">{D.euro(paid)}</td>
                    <td data-label="Reste">{rest > 0 ? <span style={{ color: "var(--warning)", fontWeight: 700 }}>{D.euro(rest)}</span> : D.euro(0)}</td>
                    <td data-label="Statut"><StatusBadge status={b.status} /></td>
                    <td className="row-actions-cell">
                      <div className="row-actions">
                        <button className="icon-btn2" title="Voir" onClick={() => setDetail(b)}><AIcon name="eye" /></button>
                        <button className="icon-btn2" title="Modifier" onClick={() => openBooking(b)}><AIcon name="pencil" /></button>
                        <button className="icon-btn2" title="Dupliquer" onClick={() => dup(b)}><AIcon name="copy" /></button>
                        <button className="icon-btn2" title="Supprimer" onClick={() => del(b)}><AIcon name="trash-2" /></button>
                      </div>
                    </td>
                  </tr>
                );
              }) : <tr><td colSpan="10"><Empty icon="clipboard-list" text="Aucun rendez-vous" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div className="t-muted" style={{ fontSize: 13 }}>{rows.length} rendez-vous</div>

      {detail ? <BookingDetailModal booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); openBooking(b); }} /> : null}
      {confirmNode}
    </div>
  );
}
Object.assign(window, { BookingsPage });
