/* ============================================================================
   KN CLEANING — ADMIN · Services (/admin/services)
   ============================================================================ */
function ServicesPage() {
  const R = window.KNRepo, D = window.KNDate;
  const [confirm, confirmNode] = useConfirm();
  const services = useRepoData(() => R.service.all().slice().sort((a, b) => (a.order || 0) - (b.order || 0)));
  const [modal, setModal] = useState(null); // {service} or {}

  const move = (svc, dir) => {
    const sorted = R.service.all().slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const i = sorted.findIndex((s) => s.id === svc.id);
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const a = sorted[i], b = sorted[j];
    R.service.update(a.id, { order: j }); R.service.update(b.id, { order: i });
  };
  const toggle = (svc) => R.service.update(svc.id, { active: !svc.active });
  const del = async (svc) => {
    if (await confirm({ title: "Archiver le service", message: "Archiver « " + svc.nameFr + " » ? Il n'apparaîtra plus dans les formulaires.", confirmLabel: "Archiver" }))
      { R.service.update(svc.id, { active: false, archived: true }); window.toast("Service archivé"); }
  };
  const visible = services.filter((s) => !s.archived);

  return (
    <div className="section-gap">
      <div className="toolbar">
        <div style={{ flex: 1 }}></div>
        <button className="abtn abtn-primary" onClick={() => setModal({})}><AIcon name="plus" /> Ajouter un service</button>
      </div>
      <div className="acard">
        <div className="table-wrap">
          <table className="atable cards-on-mobile">
            <thead><tr><th>Ordre</th><th>Nom (FR)</th><th>Nom (NL)</th><th>Prix</th><th>Durée</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {visible.length ? visible.map((s, i) => (
                <tr key={s.id}>
                  <td data-label="Ordre">
                    <div className="row-actions">
                      <button className="icon-btn2" disabled={i === 0} onClick={() => move(s, -1)}><AIcon name="chevron-up" /></button>
                      <button className="icon-btn2" disabled={i === visible.length - 1} onClick={() => move(s, 1)}><AIcon name="chevron-down" /></button>
                    </div>
                  </td>
                  <td data-label="Nom (FR)"><span className="t-strong">{s.nameFr}</span>{s.descFr ? <div className="t-muted" style={{ fontSize: 12 }}>{s.descFr}</div> : null}</td>
                  <td data-label="Nom (NL)">{s.nameNl || "—"}</td>
                  <td data-label="Prix" className="t-strong">{D.euro(s.price)}</td>
                  <td data-label="Durée">{s.duration} min</td>
                  <td data-label="Statut">
                    <label className="switch" title={s.active ? "Actif" : "Inactif"}>
                      <input type="checkbox" checked={!!s.active} onChange={() => toggle(s)} /><span className="sl"></span>
                    </label>
                  </td>
                  <td className="row-actions-cell"><div className="row-actions">
                    <button className="icon-btn2" title="Modifier" onClick={() => setModal({ service: s })}><AIcon name="pencil" /></button>
                    <button className="icon-btn2" title="Archiver" onClick={() => del(s)}><AIcon name="archive" /></button>
                  </div></td>
                </tr>
              )) : <tr><td colSpan="7"><Empty icon="sparkles" text="Aucun service" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {modal ? <ServiceModal service={modal.service} onClose={() => setModal(null)} /> : null}
      {confirmNode}
    </div>
  );
}
Object.assign(window, { ServicesPage });
