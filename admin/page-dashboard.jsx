/* ============================================================================
   KN CLEANING — ADMIN · Tableau de bord (/admin)
   ============================================================================ */
function DashboardPage({ openBooking }) {
  const D = window.KNDate, R = window.KNRepo, C = window.KNCalc;
  const stats = useRepoData(() => C.dashboard());
  const breakdown = useRepoData(() => C.serviceBreakdown());
  const revDays = useRepoData(() => C.revenueLastDays(14));
  const [detail, setDetail] = useState(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const [custOpen, setCustOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  const maxRev = Math.max(1, ...revDays.map((d) => d.total));
  const maxSvc = Math.max(1, ...breakdown.map((s) => s.count));
  const custName = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const vehName = (id) => { const v = R.vehicle.byId(id); return v ? v.brand + " " + v.model : ""; };
  const svcName = (id) => { const s = R.service.byId(id); return s ? s.nameFr : "—"; };

  return (
    <div className="section-gap">
      {/* Cartes principales */}
      <div className="stat-grid">
        <StatCard icon="calendar-check" value={stats.todayCount} label="Rendez-vous aujourd'hui" />
        <StatCard icon="calendar-days" value={stats.weekCount} label="Rendez-vous cette semaine" />
        <StatCard icon="banknote" tone="green" value={D.euro(stats.revenueCashed)} label="Encaissé ce mois" />
        <StatCard icon="trending-up" value={D.euro(stats.revenueBooked)} label="CA prévu (confirmés)" />
        <StatCard icon="hourglass" tone="amber" value={D.euro(stats.outstanding)} label="Reste à recevoir" />
        <StatCard icon="bell-ring" tone="amber" value={stats.pendingCount} label="En attente de confirmation" />
        <StatCard icon="shopping-bag" tone="gold" value={D.euro(stats.avgBasket)} label="Panier moyen" />
        <StatCard icon="arrow-right-circle" value={stats.nextBooking ? D.fmtDateFr(stats.nextBooking.date) + " · " + stats.nextBooking.time : "—"} label="Prochain rendez-vous" sub={stats.nextBooking ? custName(stats.nextBooking.customerId) : ""} />
      </div>

      {/* Actions rapides */}
      <div className="acard acard-pad">
        <div className="acard-head" style={{ padding: 0, border: "none", marginBottom: 14 }}><h3>Actions rapides</h3></div>
        <div className="quick-actions">
          <button className="quick-btn" onClick={() => openBooking()}><span className="qi"><AIcon name="calendar-plus" /></span><span>Nouveau rendez-vous</span></button>
          <button className="quick-btn" onClick={() => setCustOpen(true)}><span className="qi"><AIcon name="user-plus" /></span><span>Nouveau client</span></button>
          <button className="quick-btn" onClick={() => setPayOpen(true)}><span className="qi"><AIcon name="wallet" /></span><span>Enregistrer un paiement</span></button>
          <button className="quick-btn" onClick={() => setBlockOpen(true)}><span className="qi"><AIcon name="lock" /></span><span>Bloquer un créneau</span></button>
          <button className="quick-btn" onClick={() => setSvcOpen(true)}><span className="qi"><AIcon name="plus-circle" /></span><span>Ajouter un service</span></button>
        </div>
      </div>

      <div className="two-col">
        {/* Rendez-vous du jour */}
        <div className="acard">
          <div className="acard-head"><h3>Rendez-vous du jour</h3><span className="badge badge-soft">{stats.todays.length}</span></div>
          <div className="acard-pad" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {stats.todays.length ? stats.todays.map((b) => (
              <div className="list-row" key={b.id} style={{ cursor: "pointer" }} onClick={() => setDetail(b)}>
                <span className="list-time">{b.time}</span>
                <div className="list-main">
                  <div className="lm-t">{custName(b.customerId)}</div>
                  <div className="lm-s">{svcName(b.serviceId)}{vehName(b.vehicleId) ? " · " + vehName(b.vehicleId) : ""}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="t-strong">{D.euro(b.price)}</div>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            )) : <Empty icon="coffee" text="Aucun rendez-vous aujourd'hui" />}
          </div>
        </div>

        {/* Prochains rendez-vous */}
        <div className="acard">
          <div className="acard-head"><h3>Prochains rendez-vous</h3></div>
          <div className="acard-pad" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {stats.upcoming.length ? stats.upcoming.map((b) => (
              <div className="list-row" key={b.id} style={{ cursor: "pointer" }} onClick={() => setDetail(b)}>
                <div className="list-main">
                  <div className="lm-t">{custName(b.customerId)}</div>
                  <div className="lm-s">{D.fmtDateFr(b.date)} · {b.time} · {svcName(b.serviceId)}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            )) : <Empty icon="calendar" text="Aucun rendez-vous à venir" />}
          </div>
        </div>
      </div>

      <div className="two-col">
        {/* Revenus récents */}
        <div className="acard acard-pad">
          <div className="acard-head" style={{ padding: 0, border: "none", marginBottom: 16 }}><h3>Revenus encaissés · 14 jours</h3></div>
          <div className="chart-days">
            {revDays.map((d) => (
              <div className="chart-col" key={d.date} title={D.fmtDateFr(d.date) + " · " + D.euro(d.total)}>
                <div className="chart-bar" style={{ height: (d.total / maxRev * 100) + "%" }}></div>
                <span className="chart-x">{d.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Répartition des services */}
        <div className="acard acard-pad">
          <div className="acard-head" style={{ padding: 0, border: "none", marginBottom: 16 }}><h3>Services les plus réservés</h3></div>
          {breakdown.length ? (
            <div style={{ display: "grid", gap: 12 }}>
              {breakdown.slice(0, 6).map((s) => (
                <div key={s.serviceId}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                    <span style={{ fontWeight: 600 }}>{s.name}</span><span className="t-muted">{s.count}</span>
                  </div>
                  <div className="mini-bar"><span style={{ width: (s.count / maxSvc * 100) + "%" }}></span></div>
                </div>
              ))}
            </div>
          ) : <Empty icon="pie-chart" text="Pas encore de données" />}
        </div>
      </div>

      {detail ? <BookingDetailModal booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); openBooking(b); }} /> : null}
      {blockOpen ? <BlockSlotModal onClose={() => setBlockOpen(false)} /> : null}
      {custOpen ? <CustomerModal onClose={() => setCustOpen(false)} /> : null}
      {svcOpen ? <ServiceModal onClose={() => setSvcOpen(false)} /> : null}
      {payOpen ? <PaymentModal onClose={() => setPayOpen(false)} /> : null}
    </div>
  );
}
Object.assign(window, { DashboardPage });
