/* ============================================================================
   KN CLEANING — ADMIN · Disponibilités (/admin/disponibilites)
   ============================================================================ */
function AvailabilityPage() {
  const R = window.KNRepo, D = window.KNDate;
  const [confirm, confirmNode] = useConfirm();
  const settings = useRepoData(() => R.settings.get());
  const blocked = useRepoData(() => R.availability.all().slice().sort((a, b) => (a.date).localeCompare(b.date)));
  const [hours, setHours] = useState(settings.hours);
  const [rules, setRules] = useState({ buffer: settings.buffer, maxPerDay: settings.maxPerDay, minLeadHours: settings.minLeadHours });
  const [blockModal, setBlockModal] = useState(false);

  const dayOrder = [1, 2, 3, 4, 5, 6, 0];
  const setDay = (dow, patch) => setHours((h) => ({ ...h, [dow]: { ...h[dow], ...patch } }));
  const saveHours = () => { R.settings.save({ hours, buffer: Number(rules.buffer), maxPerDay: Number(rules.maxPerDay), minLeadHours: Number(rules.minLeadHours) }); window.toast("Horaires enregistrés"); };
  const unblock = async (s) => {
    if (await confirm({ title: "Débloquer", message: "Débloquer le " + D.fmtDateFr(s.date) + (s.allDay ? "" : " (" + s.start + "–" + s.end + ")") + " ?", confirmLabel: "Débloquer" }))
      { R.availability.remove(s.id); window.toast("Créneau débloqué"); }
  };
  const today = D.todayYmd();
  const upcomingBlocks = blocked.filter((s) => s.date >= today);

  return (
    <div className="section-gap">
      <div className="two-col">
        {/* Horaires habituels */}
        <div className="acard">
          <div className="acard-head"><h3>Horaires habituels</h3></div>
          <div className="acard-pad">
            {dayOrder.map((dow) => {
              const h = hours[dow] || { closed: true };
              return (
                <div key={dow} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
                  <span style={{ width: 92, fontWeight: 600, fontSize: 14 }}>{D.DAYS_FR[dow]}</span>
                  <label className="switch"><input type="checkbox" checked={!h.closed} onChange={(e) => setDay(dow, { closed: !e.target.checked, open: h.open || "09:00", close: h.close || "18:00" })} /><span className="sl"></span></label>
                  {h.closed ? <span className="t-muted" style={{ fontSize: 13 }}>Fermé</span> : (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="time" value={h.open || "09:00"} onChange={(e) => setDay(dow, { open: e.target.value })} style={{ padding: "6px 8px", border: "1.5px solid var(--line)", borderRadius: 8, fontFamily: "inherit" }} />
                      <span className="t-muted">→</span>
                      <input type="time" value={h.close || "18:00"} onChange={(e) => setDay(dow, { close: e.target.value })} style={{ padding: "6px 8px", border: "1.5px solid var(--line)", borderRadius: 8, fontFamily: "inherit" }} />
                    </div>
                  )}
                </div>
              );
            })}
            <div className="afield-row" style={{ marginTop: 16 }}>
              <Field label="Marge entre 2 clients (min)"><TextInput type="number" min="0" step="5" value={rules.buffer} onChange={(v) => setRules((p) => ({ ...p, buffer: v }))} /></Field>
              <Field label="RDV max / jour"><TextInput type="number" min="1" value={rules.maxPerDay} onChange={(v) => setRules((p) => ({ ...p, maxPerDay: v }))} /></Field>
            </div>
            <Field label="Délai minimal avant réservation (heures)"><TextInput type="number" min="0" value={rules.minLeadHours} onChange={(v) => setRules((p) => ({ ...p, minLeadHours: v }))} /></Field>
            <button className="abtn abtn-primary" onClick={saveHours} style={{ marginTop: 6 }}><AIcon name="check" /> Enregistrer les horaires</button>
          </div>
        </div>

        {/* Blocages / congés */}
        <div className="acard">
          <div className="acard-head"><h3>Jours & créneaux bloqués</h3><button className="abtn abtn-ghost abtn-sm" onClick={() => setBlockModal(true)}><AIcon name="plus" /> Bloquer</button></div>
          <div className="acard-pad" style={{ paddingTop: 8, paddingBottom: 8 }}>
            {upcomingBlocks.length ? upcomingBlocks.map((s) => (
              <div className="list-row" key={s.id}>
                <span className="list-time" style={{ minWidth: 76, fontSize: 13 }}>{D.fmtDateFr(s.date)}</span>
                <div className="list-main">
                  <div className="lm-t">{s.allDay ? "Journée entière" : s.start + " → " + s.end}</div>
                  <div className="lm-s">{s.reason || "Indisponible"}{s.demo ? " · démo" : ""}</div>
                </div>
                <button className="icon-btn2" title="Débloquer" onClick={() => unblock(s)}><AIcon name="unlock" /></button>
              </div>
            )) : <Empty icon="calendar-check" text="Aucun blocage à venir" hint="Bloquez un jour de congé ou une pause." />}
          </div>
        </div>
      </div>
      {blockModal ? <BlockSlotModal onClose={() => setBlockModal(false)} /> : null}
      {confirmNode}
    </div>
  );
}
Object.assign(window, { AvailabilityPage });
