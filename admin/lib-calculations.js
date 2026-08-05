/* ============================================================================
   KN CLEANING — ADMIN · Calculs (statistiques, CA, soldes)
   ----------------------------------------------------------------------------
   Toutes les statistiques du tableau de bord viennent d'ici — jamais de
   chiffres écrits en dur dans les composants.
   ============================================================================ */
(function () {
  const R = window.KNRepo;
  const D = window.KNDate;

  const ACTIVE = ["pending", "confirmed", "in_progress", "completed"];
  const REVENUE_STATUS = ["confirmed", "in_progress", "completed"]; // comptent dans le CA prévu

  // Total payé pour une réservation
  function paidForBooking(bookingId) {
    return R.payment.where((p) => p.bookingId === bookingId).reduce((s, p) => s + (Number(p.amount) || 0), 0);
  }
  // Solde restant d'une réservation (jamais négatif pour l'affichage)
  function remainingForBooking(b) {
    if (!b) return 0;
    if (b.status === "cancelled" || b.status === "no_show") return 0;
    return Math.max(0, (Number(b.price) || 0) - paidForBooking(b.id));
  }

  // Stats d'un client
  function customerStats(customerId) {
    const bookings = R.booking.where((b) => b.customerId === customerId);
    const payments = R.payment.where((p) => p.customerId === customerId);
    const visits = bookings.filter((b) => b.status === "completed");
    const totalSpent = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const remaining = bookings.reduce((s, b) => s + remainingForBooking(b), 0);
    const today = D.todayYmd();
    const upcoming = bookings
      .filter((b) => ACTIVE.includes(b.status) && b.date >= today)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const past = visits.slice().sort((a, b) => (b.date).localeCompare(a.date));
    return {
      visits: visits.length,
      totalSpent,
      avgBasket: visits.length ? totalSpent / visits.length : 0,
      remaining,
      lastVisit: past[0] ? past[0].date : null,
      nextBooking: upcoming[0] ? upcoming[0].date : null,
    };
  }

  // Dans un intervalle [from,to] inclus (YYYY-MM-DD)
  function inRange(dateStr, from, to) { return (!from || dateStr >= from) && (!to || dateStr <= to); }

  // Tableau de bord — tout calculé
  function dashboard(range) {
    const bookings = R.booking.all();
    const payments = R.payment.all();
    const today = D.todayYmd();
    const now = new Date();
    const weekStart = D.ymd(D.startOfWeek(now));
    const weekEnd = D.ymd(D.addDays(D.startOfWeek(now), 6));
    const monthStart = today.slice(0, 8) + "01";

    const from = range && range.from, to = range && range.to;
    const scoped = (b) => inRange(b.date, from, to);

    const todays = bookings.filter((b) => b.date === today && ACTIVE.includes(b.status))
      .sort((a, b) => a.time.localeCompare(b.time));
    const weeks = bookings.filter((b) => b.date >= weekStart && b.date <= weekEnd && ACTIVE.includes(b.status));

    // CA encaissé = somme des paiements réels (sur le mois, ou range)
    const cashedPayments = payments.filter((p) => range ? inRange(p.date, from, to) : (p.date >= monthStart && p.date <= today));
    const revenueCashed = cashedPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

    // CA prévu = prix des RDV confirmés/en cours/terminés (hors annulés/absents)
    const revenueBooked = bookings
      .filter((b) => REVENUE_STATUS.includes(b.status) && (range ? scoped(b) : true))
      .reduce((s, b) => s + (Number(b.price) || 0), 0);

    // À recevoir = somme des soldes restants
    const outstanding = bookings.reduce((s, b) => s + remainingForBooking(b), 0);

    const pendingCount = bookings.filter((b) => b.status === "pending").length;

    const completed = bookings.filter((b) => b.status === "completed");
    const avgBasket = completed.length
      ? completed.reduce((s, b) => s + (Number(b.price) || 0), 0) / completed.length : 0;

    const upcoming = bookings
      .filter((b) => ACTIVE.includes(b.status) && (b.date > today || (b.date === today && b.time >= now.toTimeString().slice(0, 5))))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return {
      todayCount: todays.length,
      weekCount: weeks.length,
      revenueCashed, revenueBooked, outstanding,
      pendingCount, avgBasket,
      todays,
      upcoming: upcoming.slice(0, 8),
      nextBooking: upcoming[0] || null,
    };
  }

  // Répartition des services (les plus réservés)
  function serviceBreakdown() {
    const bookings = R.booking.where((b) => b.status !== "cancelled");
    const map = {};
    bookings.forEach((b) => { map[b.serviceId] = (map[b.serviceId] || 0) + 1; });
    return Object.keys(map).map((sid) => {
      const svc = R.service.byId(sid);
      return { serviceId: sid, name: svc ? svc.nameFr : "—", count: map[sid] };
    }).sort((a, b) => b.count - a.count);
  }

  // Revenus des N derniers jours (paiements) — pour un mini-graphique
  function revenueLastDays(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const day = D.ymd(D.addDays(new Date(), -i));
      const total = R.payment.where((p) => p.date === day).reduce((s, p) => s + (Number(p.amount) || 0), 0);
      out.push({ date: day, total });
    }
    return out;
  }

  // Filtres de période nommés → {from,to}
  function rangeFor(name) {
    const now = new Date(), t = D.todayYmd();
    if (name === "today") return { from: t, to: t };
    if (name === "week") return { from: D.ymd(D.startOfWeek(now)), to: D.ymd(D.addDays(D.startOfWeek(now), 6)) };
    if (name === "month") return { from: t.slice(0, 8) + "01", to: t };
    if (name === "year") return { from: t.slice(0, 4) + "-01-01", to: t };
    return null; // all
  }

  window.KNCalc = {
    paidForBooking, remainingForBooking, customerStats, dashboard,
    serviceBreakdown, revenueLastDays, rangeFor, ACTIVE, REVENUE_STATUS,
  };
})();
