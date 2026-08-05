/* ============================================================================
   KN CLEANING — ADMIN · Clients (/admin/clients)
   ============================================================================ */
function ClientsPage({ openBooking }) {
  const R = window.KNRepo, D = window.KNDate, C = window.KNCalc;
  const customers = useRepoData(() => R.customer.all());
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = customers.slice();
    if (query) list = list.filter((c) => {
      const vehs = R.vehicle.where((v) => v.customerId === c.id);
      const hay = (c.firstName + " " + c.lastName + " " + c.phone + " " + (c.email || "") + " " + vehs.map((v) => v.plate + " " + v.brand + " " + v.model).join(" ")).toLowerCase();
      return hay.includes(query);
    });
    return list.sort((a, b) => (a.lastName || "").localeCompare(b.lastName || ""));
  }, [customers, q]);

  return (
    <div className="section-gap">
      <div className="toolbar">
        <div className="search-box"><AIcon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (nom, téléphone, e-mail, plaque, marque…)" /></div>
        <button className="abtn abtn-primary" onClick={() => setModal(true)}><AIcon name="user-plus" /> Nouveau client</button>
      </div>

      <div className="acard">
        <div className="table-wrap">
          <table className="atable cards-on-mobile">
            <thead><tr><th>Client</th><th>Téléphone</th><th>Véhicule</th><th>Visites</th><th>Dernière</th><th>Prochain RDV</th><th>Total</th><th>Reste dû</th><th></th></tr></thead>
            <tbody>
              {rows.length ? rows.map((c) => {
                const st = C.customerStats(c.id);
                const mainV = R.vehicle.where((v) => v.customerId === c.id && !v.archived)[0];
                return (
                  <tr key={c.id} style={{ cursor: "pointer" }} onClick={() => location.hash = "#/clients/" + c.id}>
                    <td data-label="Client"><span className="t-strong">{c.firstName} {c.lastName}</span>{c.demo ? <span className="badge badge-soft" style={{ marginLeft: 6 }}>démo</span> : null}<div className="t-muted" style={{ fontSize: 12 }}>{c.email || ""}</div></td>
                    <td data-label="Téléphone">{c.phone}</td>
                    <td data-label="Véhicule">{mainV ? mainV.brand + " " + mainV.model : "—"}<div className="t-muted" style={{ fontSize: 12 }}>{mainV ? mainV.plate : ""}</div></td>
                    <td data-label="Visites">{st.visits}</td>
                    <td data-label="Dernière">{st.lastVisit ? D.fmtDateFr(st.lastVisit) : "—"}</td>
                    <td data-label="Prochain">{st.nextBooking ? D.fmtDateFr(st.nextBooking) : "—"}</td>
                    <td data-label="Total" className="t-strong">{D.euro(st.totalSpent)}</td>
                    <td data-label="Reste dû">{st.remaining > 0 ? <span style={{ color: "var(--warning)", fontWeight: 700 }}>{D.euro(st.remaining)}</span> : "—"}</td>
                    <td className="row-actions-cell"><div className="row-actions">
                      <button className="icon-btn2" title="Fiche" onClick={(e) => { e.stopPropagation(); location.hash = "#/clients/" + c.id; }}><AIcon name="arrow-right" /></button>
                    </div></td>
                  </tr>
                );
              }) : <tr><td colSpan="9"><Empty icon="users" text="Aucun client" hint="Ajoutez votre premier client." /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div className="t-muted" style={{ fontSize: 13 }}>{rows.length} clients</div>
      {modal ? <CustomerModal onClose={() => setModal(false)} onSaved={(c) => location.hash = "#/clients/" + c.id} /> : null}
    </div>
  );
}
Object.assign(window, { ClientsPage });
