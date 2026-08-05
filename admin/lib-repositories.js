/* ============================================================================
   KN CLEANING — ADMIN · Repositories (CRUD centralisé)
   ----------------------------------------------------------------------------
   Chaque repository encapsule l'accès aux données d'une entité. Les pages
   n'appellent JAMAIS localStorage directement — elles passent par ici.
   Pour migrer vers Supabase : réécrire l'intérieur de ces méthodes.
   ============================================================================ */
(function () {
  const S = window.KNStore;

  // Petit émetteur d'évènements : les pages se rafraîchissent sur "change"
  const bus = new EventTarget();
  function emit() { bus.dispatchEvent(new CustomEvent("change")); }
  function onChange(fn) { bus.addEventListener("change", fn); return () => bus.removeEventListener("change", fn); }

  function makeRepo(key, prefix) {
    return {
      all() { return S.read(key, []); },
      byId(id) { return this.all().find((x) => x.id === id) || null; },
      where(pred) { return this.all().filter(pred); },
      create(obj) {
        const list = this.all();
        const item = Object.assign({ id: S.uid(prefix), createdAt: Date.now() }, obj);
        list.push(item); S.write(key, list); emit();
        return item;
      },
      update(id, patch) {
        const list = this.all();
        const i = list.findIndex((x) => x.id === id);
        if (i < 0) return null;
        list[i] = Object.assign({}, list[i], patch);
        S.write(key, list); emit();
        return list[i];
      },
      remove(id) {
        const list = this.all().filter((x) => x.id !== id);
        S.write(key, list); emit();
      },
      bulkSet(list) { S.write(key, list || []); emit(); },
    };
  }

  const customerRepository = makeRepo(S.KEYS.customers, "cus");
  const vehicleRepository = makeRepo(S.KEYS.vehicles, "veh");
  const serviceRepository = makeRepo(S.KEYS.services, "svc");
  const paymentRepository = makeRepo(S.KEYS.payments, "pay");
  const availabilityRepository = makeRepo(S.KEYS.blocked, "blk");

  // Booking : ajoute une référence lisible à la création
  const bookingRepository = Object.assign(makeRepo(S.KEYS.bookings, "bkg"), {
    create(obj) {
      const list = this.all();
      const ref = "KN-" + String(1000 + list.length + 1);
      const item = Object.assign({ id: S.uid("bkg"), ref, createdAt: Date.now() }, obj);
      list.push(item); S.write(S.KEYS.bookings, list); emit();
      if (window.KNSecurity) window.KNSecurity.log("Création rendez-vous", ref);
      return item;
    },
  });

  // Settings : objet unique (pas une liste)
  const settingsRepository = {
    get() { return S.read(S.KEYS.settings, null) || window.KNAdminDefaults.settings(); },
    save(patch) {
      const cur = this.get();
      const next = Object.assign({}, cur, patch);
      S.write(S.KEYS.settings, next); emit();
      return next;
    },
  };

  // ---- Suppressions en cascade (cohérence entre entités) ----
  function deleteCustomerCascade(customerId) {
    vehicleRepository.bulkSet(vehicleRepository.where((v) => v.customerId !== customerId));
    paymentRepository.bulkSet(paymentRepository.where((p) => p.customerId !== customerId));
    bookingRepository.bulkSet(bookingRepository.where((b) => b.customerId !== customerId));
    customerRepository.remove(customerId);
  }
  function deleteBookingCascade(bookingId) {
    paymentRepository.bulkSet(paymentRepository.where((p) => p.bookingId !== bookingId));
    bookingRepository.remove(bookingId);
    if (window.KNSecurity) window.KNSecurity.log("Suppression rendez-vous", bookingId);
  }

  window.KNRepo = {
    customer: customerRepository,
    vehicle: vehicleRepository,
    service: serviceRepository,
    booking: bookingRepository,
    payment: paymentRepository,
    availability: availabilityRepository,
    settings: settingsRepository,
    deleteCustomerCascade,
    deleteBookingCascade,
    onChange,
    emit,
  };
})();
