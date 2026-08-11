/* ============================================================================
   KN CLEANING — DASHBOARD · Navigation, layout, routeur (interface premium)
   Structure seule : contenus d'exemple, aucune logique métier connectée.
   ============================================================================ */
const { useState, useEffect } = React;

function DIcon({ name }) { return <i data-lucide={name}></i>; }
function drawIcons() { if (window.lucide) { try { window.lucide.createIcons(); } catch (e) {} } }

const DNAV = [
  { group: "Général", items: [
    { id: "", icon: "layout-dashboard", label: "Tableau de bord" },
    { id: "calendrier", icon: "calendar-days", label: "Calendrier" },
    { id: "taches", icon: "check-square", label: "Tâches" },
    { id: "contenu", icon: "pencil-ruler", label: "Contenu du site" },
  ]},
  { group: "Gestion", items: [
    { id: "reservations", icon: "clipboard-list", label: "Rendez-vous" },
    { id: "clients", icon: "users", label: "Clients" },
    { id: "vehicules", icon: "car", label: "Véhicules" },
    { id: "services", icon: "sparkles", label: "Services" },
    { id: "paiements", icon: "wallet", label: "Paiements" },
  ]},
  { group: "Configuration", items: [
    { id: "disponibilites", icon: "clock", label: "Disponibilités" },
    { id: "statistiques", icon: "bar-chart-3", label: "Statistiques" },
    { id: "parametres", icon: "settings", label: "Paramètres" },
  ]},
];
const DTITLES = {};
DNAV.forEach((g) => g.items.forEach((i) => { DTITLES[i.id] = i.label; }));

function parseDRoute() {
  const h = (location.hash || "#/").replace(/^#\/?/, "").split("/").filter(Boolean);
  return { page: h[0] || "", param: h[1] };
}

/* ---- Sidebar ---- */
function DSidebar({ page, open, onClose, onLogout }) {
  useEffect(drawIcons);
  const go = (id) => (e) => { e.preventDefault(); onClose(); location.hash = "#/" + id; };
  return (
    <>
      <div className={"dside-back" + (open ? " open" : "")} onClick={onClose}></div>
      <aside className={"dside" + (open ? " open" : "")}>
        <div className="dside-brand">
          <span className="db-logo"><img src="../assets/logo-kn.png" alt="" /></span>
          <div><div className="db-name">KN Cleaning</div><div className="db-sub">Dashboard</div></div>
        </div>
        <nav className="dside-nav">
          {DNAV.map((g) => (
            <React.Fragment key={g.group}>
              <div className="dside-group">{g.group}</div>
              {g.items.map((it) => (
                <a key={it.id} href={"#/" + it.id} className={"dside-link" + (page === it.id ? " active" : "")} onClick={go(it.id)}>
                  <DIcon name={it.icon} /> {it.label}
                </a>
              ))}
            </React.Fragment>
          ))}
        </nav>
        <div className="dside-foot">
          <button className="dside-logout" onClick={onLogout}><DIcon name="log-out" /> Déconnexion</button>
        </div>
      </aside>
    </>
  );
}

/* ---- Topbar ---- */
function DTopbar({ page, onBurger }) {
  useEffect(drawIcons);
  const today = new Date().toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="dtop">
      <button className="dburger" onClick={onBurger} aria-label="Menu"><DIcon name="menu" /></button>
      <div>
        <div className="dtop-title">{DTITLES[page] || "Tableau de bord"}</div>
        <div className="dtop-date">{today}</div>
      </div>
      <div className="dtop-actions">
        <div className="dtop-search"><DIcon name="search" /> Rechercher… <span className="kbd">⌘K</span></div>
        <button className="dbtn dbtn-primary"><DIcon name="plus" /><span className="dnew-label">Nouveau</span></button>
        <button className="icon-btn3" aria-label="Notifications"><DIcon name="bell" /></button>
        <div className="dtop-profile">
          <span className="dtop-avatar">KN</span>
          <span className="dp-meta"><span className="dp-name" style={{ display: "block" }}>KN Cleaning</span><span className="dp-role">Administrateur</span></span>
        </div>
      </div>
    </div>
  );
}

/* ---- Blocs réutilisables ---- */
function DStat({ icon, tone, value, label, sub }) {
  return (
    <div className="dstat">
      <div className="dstat-top">
        <span className={"dstat-ico " + (tone || "")}><DIcon name={icon} /></span>
      </div>
      <div className="dstat-val">{value != null && value !== "" ? value : "—"}</div>
      <div className="dstat-label">{label}</div>
      {sub ? <div className="dstat-sub">{sub}</div> : null}
    </div>
  );
}
function DPlaceholder({ icon, title, sub }) {
  return (
    <div className="dplace">
      <span className="dpi"><DIcon name={icon || "layout"} /></span>
      <div className="dp-t">{title}</div>
      <div className="dp-s">{sub || "Structure prête. Le contenu et les fonctionnalités seront développés à l'étape suivante."}</div>
    </div>
  );
}
/* Squelette de tableau élégant (aperçu de structure) */
function DTablePreview({ cols, rows }) {
  return (
    <div className="dcard dcard-hover">
      <div className="dtable-wrap">
        <table className="dtable dcards-mob">
          <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{r.map((cell, j) => <td key={j} data-label={cols[j]}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function Avatar({ name }) {
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return <span className="dcell-avatar">{initials}</span>;
}
function Badge({ tone, children }) { return <span className={"dbadge db-" + tone}>{children}</span>; }

/* ---- Pages ---- */
function PDashboard() {
  useEffect(drawIcons);
  const D = window.KNDate, R = window.KNRepo, C = window.KNCalc;
  const stats = useRepoData(() => C.dashboard());
  const revDays = useRepoData(() => C.revenueLastDays(14));
  const [detail, setDetail] = useState(null);
  const [modal, setModal] = useState(null);
  const maxRev = Math.max(1, ...revDays.map((d) => d.total));

  const custName = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const vehName = (id) => { const v = R.vehicle.byId(id); return v ? v.brand + " " + v.model : ""; };
  const svcName = (id) => { const s = R.service.byId(id); return s ? s.nameFr : "—"; };
  const recent = useRepoData(() => R.booking.all().slice().sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || ""))).slice(0, 6));

  return (
    <div className="dpage dgap">
      <div className="dstat-grid">
        <DStat icon="calendar-check" value={stats.todayCount} label="Rendez-vous aujourd'hui" />
        <DStat icon="calendar-days" value={stats.weekCount} label="Cette semaine" />
        <DStat icon="banknote" tone="green" value={D.euro(stats.revenueCashed)} label="Encaissé ce mois" />
        <DStat icon="hourglass" tone="amber" value={D.euro(stats.outstanding)} label="Reste à recevoir" />
        <DStat icon="bell-ring" tone="amber" value={stats.pendingCount} label="En attente de validation" />
      </div>
      <div className="dtwo">
        <div className="dcard dcard-hover">
          <div className="dcard-head"><h3>Revenus encaissés · 14 jours</h3></div>
          <div className="dcard-pad">
            <div className="dchart">
              {revDays.map((d) => (
                <div className="dchart-col" key={d.date} title={D.fmtDateFr(d.date) + " · " + D.euro(d.total)}>
                  <div className="dchart-bar" style={{ height: (d.total / maxRev * 100) + "%" }}></div>
                  <span className="dchart-x">{d.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="dcard dcard-hover">
          <div className="dcard-head"><h3>Prochains rendez-vous</h3><a className="dch-link" href="#/calendrier">Voir <DIcon name="arrow-right" /></a></div>
          <div className="dcard-pad" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {stats.upcoming.length ? stats.upcoming.slice(0, 4).map((b) => (
              <div className="drow" key={b.id} style={{ cursor: "pointer" }} onClick={() => setDetail(b)}>
                <span className="drow-time">{b.time}</span>
                <div className="drow-main"><div className="dr-t">{custName(b.customerId)}</div><div className="dr-s">{svcName(b.serviceId)}{vehName(b.vehicleId) ? " · " + vehName(b.vehicleId) : ""}</div></div>
                <DStatusBadge status={b.status} />
              </div>
            )) : <DEmpty icon="calendar" text="Aucun rendez-vous à venir" />}
          </div>
        </div>
      </div>
      <div className="dcard dcard-hover">
        <div className="dcard-head"><h3>Rendez-vous récents</h3><a className="dch-link" href="#/reservations">Tout voir <DIcon name="arrow-right" /></a></div>
        <div className="dtable-wrap">
          <table className="dtable dcards-mob">
            <thead><tr><th>Client</th><th>Service</th><th>Date</th><th>Montant</th><th>Statut</th></tr></thead>
            <tbody>
              {recent.length ? recent.map((b) => (
                <tr key={b.id} style={{ cursor: "pointer" }} onClick={() => setDetail(b)}>
                  <td data-label="Client"><div className="dcell-user"><Avatar name={custName(b.customerId)} /><span className="t-strong">{custName(b.customerId)}</span>{b.source === "site" ? <span className="dbadge db-blue" style={{ marginLeft: 6 }}><DIcon name="globe" /> Site</span> : null}</div></td>
                  <td data-label="Service">{svcName(b.serviceId)}</td>
                  <td data-label="Date" className="t-muted">{D.fmtDateFr(b.date)}</td>
                  <td data-label="Montant" className="t-strong">{D.euro(b.price)}</td>
                  <td data-label="Statut"><DStatusBadge status={b.status} /></td>
                </tr>
              )) : <tr><td colSpan="5"><DEmpty icon="clipboard-list" text="Aucun rendez-vous pour l'instant" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {detail ? <DBookingDetail booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); setModal({ initial: b }); }} /> : null}
      {modal ? <DBookingModal initial={modal.initial} onClose={() => setModal(null)} /> : null}
    </div>
  );
}

function PList({ intro, cols, rows, toolbar }) {
  useEffect(drawIcons);
  return (
    <div className="dpage dgap">
      {intro ? <p className="dpage-intro">{intro}</p> : null}
      {toolbar !== false ? (
        <div className="dtoolbar">
          <div className="dsearch"><DIcon name="search" /><input placeholder="Rechercher…" /></div>
          <select className="dfilter"><option>Tous les statuts</option></select>
          <button className="dbtn dbtn-ghost"><DIcon name="sliders-horizontal" /> Filtres</button>
        </div>
      ) : null}
      <DTablePreview cols={cols} rows={rows} />
    </div>
  );
}

function PGeneric({ icon, title, intro, sub }) {
  useEffect(drawIcons);
  return <div className="dpage dgap">{intro ? <p className="dpage-intro">{intro}</p> : null}<DPlaceholder icon={icon} title={title} sub={sub} /></div>;
}

/* Disponibilités : lecture des jours bloqués publiés sur le site — fusion
   des congés définis dans agenda.html (manuels) et des dates automatiquement
   bloquées par un rendez-vous confirmé (voir l'effet de synchro dans DashApp). */
function PAvailability() {
  useEffect(drawIcons);
  const [avail, setAvail] = useState(() => (window.KNContent && window.KNContent.readLocal() && window.KNContent.readLocal().availability) || {});
  useEffect(() => {
    if (!window.KNRepo) return;
    const refresh = () => setAvail((window.KNContent.readLocal() && window.KNContent.readLocal().availability) || {});
    return window.KNRepo.onChange(refresh);
  }, []);
  const D = window.KNDate;
  const fmt = (list) => (list && list.length ? list.slice().sort() : []);
  const manual = fmt(avail.blockedManual);
  const auto = fmt(avail.blockedBookings);
  const Row = ({ d }) => <span className="dtask-chip" style={{ marginRight: 8, marginBottom: 8 }}><DIcon name="calendar-x" /> {D.fmtDateFr(d)}</span>;
  return (
    <div className="dpage dgap">
      <p className="dpage-intro">Jours indisponibles publiés sur le site public — mis à jour automatiquement dès qu'un rendez-vous passe au statut Confirmé, En cours ou Terminé.</p>
      <div className="dcard dcard-pad">
        <div className="dsection-t" style={{ marginTop: 0 }}>Bloqués par des rendez-vous (automatique)</div>
        {auto.length ? <div style={{ display: "flex", flexWrap: "wrap" }}>{auto.map((d) => <Row d={d} key={d} />)}</div> : <p className="t-muted" style={{ fontSize: 13 }}>Aucun pour l'instant — confirmez un rendez-vous pour le voir apparaître ici.</p>}
      </div>
      <div className="dcard dcard-pad">
        <div className="dsection-t" style={{ marginTop: 0 }}>Congés & indisponibilités manuelles</div>
        {manual.length ? <div style={{ display: "flex", flexWrap: "wrap" }}>{manual.map((d) => <Row d={d} key={d} />)}</div> : <p className="t-muted" style={{ fontSize: 13 }}>Aucun congé bloqué.</p>}
        <a className="dbtn dbtn-ghost" href="../agenda.html" target="_blank" rel="noopener" style={{ marginTop: 10 }}><DIcon name="calendar-plus" /> Gérer les congés (agenda)</a>
      </div>
    </div>
  );
}

const PAGES = {
  "": PDashboard,
  calendrier: () => { useEffect(drawIcons); return <div className="dpage dgap"><p className="dpage-intro">Vues calendrier des rendez-vous — cliquez un jour pour créer, un rendez-vous pour l'ouvrir.</p><DCalendar onEvent={(b) => window.__dOpenDetail && window.__dOpenDetail(b)} onNew={(i) => window.__dOpenNew && window.__dOpenNew(i)} /><DCalHost /></div>; },
  taches: TasksPage,
  contenu: ContentEditorPage,
  reservations: ReservationsPage,
  clients: () => <PList intro="Base clients et historique."
    cols={["Client", "Téléphone", "Véhicule", "Visites", "Total"]}
    rows={[
      [<div className="dcell-user"><Avatar name="Yassine B." /><span className="t-strong">Yassine Benali</span></div>, "0477 …", "BMW Série 3", "4", "479,60 €"],
      [<div className="dcell-user"><Avatar name="Sarah L." /><span className="t-strong">Sarah Lambert</span></div>, "0499 …", "Audi A4", "2", "239,80 €"],
      [<div className="dcell-user"><Avatar name="Mehdi K." /><span className="t-strong">Mehdi Khan</span></div>, "0488 …", "Renault Clio", "6", "419,40 €"],
    ]} />,
  vehicules: () => <PGeneric icon="car" title="Véhicules" intro="Véhicules rattachés aux clients." />,
  services: () => <PList intro="Catalogue des prestations." toolbar={false}
    cols={["Service", "Durée", "Prix", "Statut"]}
    rows={[
      ["Nettoyage intérieur", "90 min", "69,90 €", <Badge tone="green">Actif</Badge>],
      ["Nettoyage complet", "150 min", "119,90 €", <Badge tone="green">Actif</Badge>],
      ["Polissage", "180 min", "179,00 €", <Badge tone="green">Actif</Badge>],
    ]} />,
  paiements: () => <PGeneric icon="wallet" title="Paiements" intro="Encaissements, acomptes et soldes." />,
  disponibilites: PAvailability,
  statistiques: () => <PGeneric icon="bar-chart-3" title="Statistiques" intro="Chiffre d'affaires, panier moyen et tendances." />,
  parametres: () => <PGeneric icon="settings" title="Paramètres" intro="Informations de l'entreprise et préférences." />,
};

/* Hôte des modales pour la page Calendrier autonome */
function DCalHost() {
  const [modal, setModal] = useState(null);
  const [detail, setDetail] = useState(null);
  useEffect(() => { window.__dOpenNew = (i) => setModal({ initial: i || null }); window.__dOpenDetail = (b) => setDetail(b); return () => { window.__dOpenNew = null; window.__dOpenDetail = null; }; }, []);
  return (<>{modal ? <DBookingModal initial={modal.initial} onClose={() => setModal(null)} /> : null}{detail ? <DBookingDetail booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); setModal({ initial: b }); }} /> : null}</>);
}

function DashApp() {
  const [route, setRoute] = useState(parseDRoute());
  const [open, setOpen] = useState(false);
  const [boot, setBoot] = useState({ ready: false, authed: false });

  // Démarrage : connexion Supabase (données + session) ou repli local (démo hors-ligne)
  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        if (window.KNSupa && window.KN_SUPABASE && window.KN_SUPABASE.enabled) {
          await window.KNSupa.boot();
        } else if (window.KNSeed) {
          window.KNSeed.ensureSeeded();
        }
      } catch (e) {
        console.error("Boot error", e);
        if (window.KNSeed) window.KNSeed.ensureSeeded();
      }
      if (!cancelled) setBoot({ ready: true, authed: !!(window.KNAuth && window.KNAuth.isAuthed && window.KNAuth.isAuthed()) });
    }
    start();
    return () => { cancelled = true; };
  }, []);

  // Synchro automatique des dates bloquées sur le site public : dès qu'un
  // rendez-vous passe à un statut confirmé (validation manuelle par vous),
  // sa date rejoint la liste des jours indisponibles publiée sur le site.
  useEffect(() => {
    if (!boot.ready || !boot.authed) return;
    const BLOCKING = ["confirmed", "in_progress", "completed"];
    const sync = () => {
      if (!window.KNRepo || !window.KNContent) return;
      const dates = Array.from(new Set(
        window.KNRepo.booking.all().filter((b) => BLOCKING.includes(b.status)).map((b) => b.date).filter(Boolean)
      )).sort();
      const cur = window.KNContent.readLocal() || {};
      const already = ((cur.availability && cur.availability.blockedBookings) || []).slice().sort();
      if (JSON.stringify(already) !== JSON.stringify(dates)) window.KNContent.publishAvailability({ blockedBookings: dates });
    };
    sync();
    return window.KNRepo.onChange(sync);
  }, [boot.ready, boot.authed]);

  useEffect(() => {
    const onHash = () => { setRoute(parseDRoute()); setOpen(false); window.scrollTo(0, 0); };
    if (!location.hash) location.hash = "#/";
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(drawIcons);

  if (!boot.ready) {
    return (
      <div className="dlogin-wrap">
        <div style={{ textAlign: "center", color: "var(--ink-400)" }}>
          <img src="../assets/logo-kn.png" alt="KN Cleaning" style={{ height: 52, marginBottom: 14 }} />
          <div>Chargement…</div>
        </div>
      </div>
    );
  }
  if (!boot.authed) {
    return <DLoginPage onSuccess={() => setBoot((b) => ({ ...b, authed: true }))} />;
  }

  const onLogout = () => {
    const r = window.KNAuth.signOut();
    setBoot((b) => ({ ...b, authed: false }));
    if (r && r.catch) r.catch(() => {});
  };

  const Page = PAGES[route.page] || PDashboard;
  return (
    <div className="dash-shell">
      <DSidebar page={route.page} open={open} onClose={() => setOpen(false)} onLogout={onLogout} />
      <div className="dash-main">
        <DTopbar page={route.page} onBurger={() => setOpen(true)} />
        <div className="dash-content"><Page /></div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("dash-root")).render(<><DashApp /><DToastHost /></>);
