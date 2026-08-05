/* ============================================================================
   KN CLEANING — ADMIN · Paiements (/admin/paiements)
   ============================================================================ */
function PaymentsPage() {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const [confirm, confirmNode] = useConfirm();
  const payments = useRepoData(() => R.payment.all().slice().sort((a, b) => (b.date + "").localeCompare(a.date + "")));
  const [q, setQ] = useState("");
  const [fMethod, setFMethod] = useState("");
  const [modal, setModal] = useState(false);

  const custName = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const bkRef = (id) => { const b = R.booking.byId(id); return b ? b.ref : "—"; };

  const rows = useMemo(() => payments.filter((p) => {
    if (fMethod && p.method !== fMethod) return false;
    if (q) { const hay = (custName(p.customerId) + " " + bkRef(p.bookingId) + " " + (p.reference || "")).toLowerCase(); if (!hay.includes(q.toLowerCase())) return false; }
    return true;
  }), [payments, q, fMethod]);

  const total = rows.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const del = async (p) => {
    if (await confirm({ title: "Supprimer le paiement", message: "Supprimer ce paiement de " + D.euro(p.amount) + " ? Le solde de la réservation sera recalculé.", danger: true, confirmLabel: "Supprimer" }))
      { R.payment.remove(p.id); window.toast("Paiement supprimé"); }
  };

  return (
    <div className="section-gap">
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <StatCard icon="banknote" tone="green" value={D.euro(total)} label="Total affiché" />
        <StatCard icon="hash" value={rows.length} label="Paiements" />
        <StatCard icon="hourglass" tone="amber" value={D.euro(R.booking.all().reduce((s, b) => s + C.remainingForBooking(b), 0))} label="Total à recevoir" />
      </div>

      <div className="toolbar">
        <div className="search-box"><AIcon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (client, réf, référence…)" /></div>
        <select className="filter-sel" value={fMethod} onChange={(e) => setFMethod(e.target.value)}><option value="">Tous moyens</option>{Object.keys(window.KNADMIN_METHODS).map((k) => <option key={k} value={k}>{window.KNADMIN_METHODS[k]}</option>)}</select>
        <button className="abtn abtn-primary" onClick={() => setModal(true)}><AIcon name="plus" /> Enregistrer un paiement</button>
      </div>

      <div className="acard">
        <div className="table-wrap">
          <table className="atable cards-on-mobile">
            <thead><tr><th>Date</th><th>Client</th><th>Réservation</th><th>Montant</th><th>Moyen</th><th>Référence</th><th></th></tr></thead>
            <tbody>
              {rows.length ? rows.map((p) => (
                <tr key={p.id}>
                  <td data-label="Date">{D.fmtDateFr(p.date)}</td>
                  <td data-label="Client" className="t-strong">{custName(p.customerId)}</td>
                  <td data-label="Réservation"><span className="mono">{bkRef(p.bookingId)}</span></td>
                  <td data-label="Montant" className="t-strong">{D.euro(p.amount)}</td>
                  <td data-label="Moyen"><span className="badge badge-soft">{window.KNADMIN_METHODS[p.method] || p.method}</span></td>
                  <td data-label="Référence" className="t-muted">{p.reference || p.notes || "—"}</td>
                  <td className="row-actions-cell"><div className="row-actions">
                    <button className="icon-btn2" title="Supprimer" onClick={() => del(p)}><AIcon name="trash-2" /></button>
                  </div></td>
                </tr>
              )) : <tr><td colSpan="7"><Empty icon="wallet" text="Aucun paiement" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {modal ? <PaymentModal onClose={() => setModal(false)} /> : null}
      {confirmNode}
    </div>
  );
}
Object.assign(window, { PaymentsPage });
