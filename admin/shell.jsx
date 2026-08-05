/* ============================================================================
   KN CLEANING — ADMIN · Shell (layout + routeur par hash + garde)
   ============================================================================ */

const NAV_ITEMS = [
  { id: "", icon: "layout-dashboard", label: "Tableau de bord" },
  { id: "calendrier", icon: "calendar-days", label: "Calendrier" },
  { id: "reservations", icon: "clipboard-list", label: "Rendez-vous" },
  { id: "clients", icon: "users", label: "Clients" },
  { id: "services", icon: "sparkles", label: "Services" },
  { id: "paiements", icon: "wallet", label: "Paiements" },
  { id: "disponibilites", icon: "clock", label: "Disponibilités" },
  { id: "parametres", icon: "settings", label: "Paramètres" },
];

const PAGE_TITLES = {
  "": "Tableau de bord", calendrier: "Calendrier", reservations: "Rendez-vous",
  clients: "Clients", services: "Services", paiements: "Paiements",
  disponibilites: "Disponibilités", parametres: "Paramètres",
};

// Parse le hash → { page, param }
function parseRoute() {
  let h = (location.hash || "#/").replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  if (parts[0] === "login") return { page: "login" };
  if (parts[0] === "clients" && parts[1]) return { page: "clients", param: parts[1] };
  return { page: parts[0] || "", param: parts[1] };
}

function Sidebar({ route, open, onClose, onLogout }) {
  useEffect(refreshAdminIcons);
  const go = (id) => (e) => { e.preventDefault(); onClose(); location.hash = "#/" + id; };
  return (
    <>
      <div className={"sidebar-back" + (open ? " open" : "")} onClick={onClose}></div>
      <aside className={"sidebar" + (open ? " open" : "")}>
        <div className="sb-brand">
          <img src="../assets/logo-kn.png" alt="KN Cleaning" />
          <div>
            <div className="sb-name">KN Cleaning</div>
            <div className="sb-sub">Gestion</div>
          </div>
        </div>
        <nav className="sb-nav">
          {NAV_ITEMS.map((n) => (
            <a key={n.id} href={"#/" + n.id} className={"sb-link" + (route.page === n.id ? " active" : "")} onClick={go(n.id)}>
              <AIcon name={n.icon} /> {n.label}
            </a>
          ))}
        </nav>
        <div className="sb-foot">
          <button className="sb-logout" onClick={() => { if (window.KNSecurity) window.KNSecurity.log("Déconnexion"); onLogout(); }}><AIcon name="log-out" /> Déconnexion</button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ route, onBurger, onNewApt }) {
  const session = window.KNAuth.getSession() || {};
  const today = window.KNDate.fmtLong(new Date());
  const initials = (session.name || "KN").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  useEffect(refreshAdminIcons);
  return (
    <div className="topbar">
      <button className="burger2" onClick={onBurger} aria-label="Menu"><AIcon name="menu" /></button>
      <div className="topbar-titles">
        <div className="topbar-title">{PAGE_TITLES[route.page] || "Fiche client"}</div>
        <div className="topbar-date">{today}</div>
      </div>
      <div className="topbar-actions">
        <button className="abtn abtn-primary" onClick={onNewApt}><AIcon name="plus" /><span className="newapt-label">Nouveau rendez-vous</span></button>
        <button className="icon-btn2 notif-btn" onClick={() => location.hash = "#/reservations"} aria-label="Notifications">
          <AIcon name="bell" />
          <NotifDot />
        </button>
        <div className="topbar-profile">
          <span className="topbar-avatar">{initials}</span>
          <span className="tp-meta">
            <span className="tp-name" style={{ display: "block" }}>{session.name || "Admin"}</span>
            <span className="tp-role">{session.role || ""}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
function NotifDot() {
  const pending = useRepoData(() => window.KNRepo.booking.where((b) => b.status === "pending").length);
  return pending > 0 ? <span className="notif-dot"></span> : null;
}

/* Rendu de la page courante */
function PageRouter({ route, openBooking }) {
  switch (route.page) {
    case "": return <DashboardPage openBooking={openBooking} />;
    case "calendrier": return <CalendarPage openBooking={openBooking} />;
    case "reservations": return <BookingsPage openBooking={openBooking} />;
    case "clients": return route.param ? <ClientDetailPage id={route.param} openBooking={openBooking} /> : <ClientsPage openBooking={openBooking} />;
    case "services": return <ServicesPage />;
    case "paiements": return <PaymentsPage />;
    case "disponibilites": return <AvailabilityPage />;
    case "parametres": return <SettingsPage />;
    default: return <DashboardPage openBooking={openBooking} />;
  }
}

function AdminApp() {
  const [route, setRoute] = useState(parseRoute());
  const [sbOpen, setSbOpen] = useState(false);
  const [booking, setBooking] = useState(null); // {mode, data} ou null

  useEffect(() => {
    const onHash = () => {
      const r = parseRoute();
      // Garde : pages protégées
      if (r.page !== "login" && !window.KNAuth.isAuthed()) { location.hash = "#/login"; return; }
      if (r.page === "login" && window.KNAuth.isAuthed()) { location.hash = "#/"; return; }
      setRoute(r); setSbOpen(false); window.scrollTo(0, 0);
    };
    if (!location.hash) location.hash = window.KNAuth.isAuthed() ? "#/" : "#/login";
    else onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(refreshAdminIcons);

  // Ouvre la modale de rendez-vous (création ou édition)
  const openBooking = useCallback((data) => setBooking({ data: data || null }), []);
  const closeBooking = useCallback(() => setBooking(null), []);

  if (route.page === "login") return <><LoginPage /><ToastHost /></>;

  return (
    <div className="admin-shell">
      <Sidebar route={route} open={sbOpen} onClose={() => setSbOpen(false)} onLogout={() => window.KNAuth.signOut()} />
      <div className="admin-main">
        <Topbar route={route} onBurger={() => setSbOpen(true)} onNewApt={() => openBooking()} />
        <div className="admin-content">
          <PageRouter route={route} openBooking={openBooking} />
        </div>
      </div>
      {booking ? <BookingModal initial={booking.data} onClose={closeBooking} /> : null}
      <ToastHost />
    </div>
  );
}

Object.assign(window, { AdminApp, NAV_ITEMS, parseRoute });
