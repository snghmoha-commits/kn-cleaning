/* ============================================================================
   KN CLEANING — ADMIN · Validateurs (formulaires, conflits, créneaux)
   ============================================================================ */
(function () {
  const R = window.KNRepo;
  const D = window.KNDate;
  const ACTIVE = ["pending", "confirmed", "in_progress"];

  // Deux intervalles [aS,aE) [bS,bE) se chevauchent ?
  function overlap(aS, aE, bS, bE) { return aS < bE && bS < aE; }

  // Conflit avec un autre RDV actif le même jour ?
  function bookingConflict({ date, time, duration, excludeId }) {
    const start = D.hhmmToMinutes(time);
    const end = start + (Number(duration) || 0);
    return R.booking.where((b) => b.date === date && b.id !== excludeId && ACTIVE.includes(b.status))
      .some((b) => overlap(start, end, D.hhmmToMinutes(b.time), D.hhmmToMinutes(b.time) + (Number(b.duration) || 0)));
  }

  // Le créneau tombe-t-il sur un blocage ?
  function isBlocked({ date, time, duration }) {
    const start = D.hhmmToMinutes(time);
    const end = start + (Number(duration) || 0);
    return R.availability.where((s) => s.date === date).some((s) => {
      if (s.allDay) return true;
      return overlap(start, end, D.hhmmToMinutes(s.start), D.hhmmToMinutes(s.end));
    });
  }

  // Le jour est-il ouvert (selon horaires) et le créneau dans les heures ?
  function withinBusinessHours({ date, time, duration }) {
    const settings = R.settings.get();
    const dow = D.parseYmd(date).getDay();
    const h = settings.hours[dow];
    if (!h || h.closed) return false;
    const start = D.hhmmToMinutes(time), end = start + (Number(duration) || 0);
    return start >= D.hhmmToMinutes(h.open) && end <= D.hhmmToMinutes(h.close);
  }

  function isPast(date, time) {
    const dt = new Date(date + "T" + (time || "00:00"));
    return dt.getTime() < Date.now();
  }

  // Validation complète d'un rendez-vous. Retourne { ok, errors:{}, warnings:[] }
  function validateBooking(form, excludeId) {
    const errors = {}, warnings = [];
    if (!form.customerId && !(form._newCustomer && form._newCustomer.firstName)) errors.customer = "Client requis";
    if (!form.serviceId) errors.serviceId = "Service requis";
    if (!form.date) errors.date = "Date requise";
    if (!form.time) errors.time = "Heure requise";
    if (!form.duration || form.duration <= 0) errors.duration = "Durée invalide";
    if (form.price === "" || form.price == null || isNaN(Number(form.price))) errors.price = "Prix requis";

    if (form.date && form.time) {
      if (isPast(form.date, form.time)) errors.date = "Date/heure dans le passé";
      else {
        const slot = { date: form.date, time: form.time, duration: Number(form.duration) || 0, excludeId };
        if (bookingConflict(slot)) errors.time = "Un rendez-vous existe déjà sur ce créneau";
        else if (isBlocked(slot)) errors.time = "Créneau bloqué (indisponible)";
        else if (!withinBusinessHours(slot)) warnings.push("Hors des horaires habituels d'ouverture");
      }
    }
    return { ok: Object.keys(errors).length === 0, errors, warnings };
  }

  function validateCustomer(form) {
    const errors = {};
    if (!form.firstName || !form.firstName.trim()) errors.firstName = "Prénom requis";
    if (!form.lastName || !form.lastName.trim()) errors.lastName = "Nom requis";
    if (!form.phone || !form.phone.trim()) errors.phone = "Téléphone requis";
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = "E-mail invalide";
    return { ok: Object.keys(errors).length === 0, errors };
  }

  function validateService(form) {
    const errors = {};
    if (!form.nameFr || !form.nameFr.trim()) errors.nameFr = "Nom (FR) requis";
    if (form.price === "" || isNaN(Number(form.price)) || Number(form.price) < 0) errors.price = "Prix invalide";
    if (!form.duration || Number(form.duration) <= 0) errors.duration = "Durée invalide";
    return { ok: Object.keys(errors).length === 0, errors };
  }

  // Validation d'un paiement contre le solde restant
  function validatePayment(form, booking) {
    const errors = {}, warnings = [];
    const amount = Number(form.amount);
    if (!amount || amount <= 0) errors.amount = "Montant supérieur à 0 requis";
    if (!form.method) errors.method = "Moyen de paiement requis";
    if (!form.date) errors.date = "Date requise";
    if (booking && amount > 0) {
      const remaining = window.KNCalc.remainingForBooking(booking);
      if (amount > remaining + 0.001) warnings.push("Le montant dépasse le solde restant (" + D.euro(remaining) + ")");
    }
    return { ok: Object.keys(errors).length === 0, errors, warnings };
  }

  window.KNValidate = {
    overlap, bookingConflict, isBlocked, withinBusinessHours, isPast,
    validateBooking, validateCustomer, validateService, validatePayment,
  };
})();
