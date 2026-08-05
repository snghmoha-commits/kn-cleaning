/* ============================================================================
   KN CLEANING — ADMIN · Données de démonstration
   ----------------------------------------------------------------------------
   Génère un jeu de données réaliste marqué demo:true. Supprimable en un clic
   depuis Paramètres. Cohérent entre clients / véhicules / RDV / paiements.
   ============================================================================ */
(function () {
  const R = window.KNRepo;
  const S = window.KNStore;
  const D = window.KNDate;

  const DEFAULT_SERVICES = [
    { nameFr: "Nettoyage intérieur",  nameNl: "Interieurreiniging",  descFr: "Aspiration, plastiques, vitres, désodorisation.", descNl: "Stofzuigen, kunststof, ruiten, geurbehandeling.", price: 69.9, duration: 90 },
    { nameFr: "Nettoyage extérieur",  nameNl: "Exterieurreiniging",  descFr: "Carrosserie, jantes, vitres, séchage.",           descNl: "Carrosserie, velgen, ruiten, drogen.",           price: 49.9, duration: 60 },
    { nameFr: "Nettoyage complet",    nameNl: "Volledige reiniging", descFr: "Intérieur + extérieur, finition brillante.",     descNl: "Interieur + exterieur, glansafwerking.",         price: 119.9, duration: 150 },
    { nameFr: "Nettoyage des sièges", nameNl: "Zetelreiniging",      descFr: "Shampoing et extraction des sièges.",            descNl: "Shampoo en extractie van de zetels.",            price: 39.9, duration: 60 },
    { nameFr: "Polissage",            nameNl: "Polijsten",           descFr: "Correction légère et effet miroir.",             descNl: "Lichte correctie en spiegeleffect.",             price: 179, duration: 180 },
    { nameFr: "Autre demande",        nameNl: "Andere aanvraag",     descFr: "Prestation sur mesure selon devis.",             descNl: "Maatwerk volgens offerte.",                      price: 0, duration: 90 },
  ];

  // Installe les services par défaut (utilisés même hors démo)
  function ensureServices() {
    if (R.service.all().length) return;
    DEFAULT_SERVICES.forEach((s, i) =>
      R.service.create(Object.assign({}, s, { active: true, order: i })));
  }

  const FIRST = ["Yassine", "Sarah", "Mehdi", "Julie", "Karim", "Elena", "David", "Aïcha", "Thomas", "Nadia", "Lucas", "Fatima"];
  const LAST = ["Benali", "Lambert", "Khan", "Dubois", "El Amrani", "Peeters", "Martin", "Haddad", "Janssens", "Bakkali", "Wouters", "Cherif"];
  const CITIES = [["Bruxelles", "1000"], ["Anvers", "2000"], ["Gand", "9000"], ["Liège", "4000"], ["Charleroi", "6000"], ["Namur", "5000"]];
  const BRANDS = [["Peugeot", "308"], ["Renault", "Clio"], ["BMW", "Série 3"], ["Mercedes", "Classe A"], ["Audi", "A4"], ["Volkswagen", "Golf"], ["Toyota", "Yaris"], ["Ford", "Focus"]];
  const TYPES = ["Citadine", "Berline", "SUV", "Utilitaire", "Luxe"];
  const COLORS = ["Noir", "Blanc", "Gris", "Bleu", "Rouge"];
  const SOURCES = ["site", "phone", "whatsapp", "instagram", "manual"];
  const METHODS = ["cash", "card", "transfer", "payconiq"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  function plate() {
    const L = "ABCDEFGHJKLMNPQRSTVWXYZ";
    return "1-" + L[randInt(0,22)] + L[randInt(0,22)] + L[randInt(0,22)] + "-" + randInt(100, 999);
  }

  function seed() {
    ensureServices();
    const services = R.service.all();
    const customers = [];
    const n = randInt(9, 12);
    for (let i = 0; i < n; i++) {
      const fn = FIRST[i % FIRST.length], ln = LAST[i % LAST.length];
      const [city, zip] = pick(CITIES);
      const c = R.customer.create({
        firstName: fn, lastName: ln,
        phone: "04" + randInt(60, 99) + " " + randInt(10, 99) + " " + randInt(10, 99) + " " + randInt(10, 99),
        email: (fn + "." + ln).toLowerCase().replace(/[^a-z.]/g, "") + "@email.be",
        address: randInt(1, 120) + " Rue " + pick(["des Fleurs", "du Parc", "Haute", "Neuve", "de la Gare"]),
        zip, city, lang: Math.random() < 0.35 ? "nl" : "fr",
        notes: "", demo: true,
      });
      // 1-2 véhicules
      const nv = Math.random() < 0.3 ? 2 : 1;
      const vehicles = [];
      for (let v = 0; v < nv; v++) {
        const [brand, model] = pick(BRANDS);
        vehicles.push(R.vehicle.create({
          customerId: c.id, brand, model, plate: plate(),
          type: pick(TYPES), color: pick(COLORS), year: String(randInt(2012, 2024)),
          notes: "", demo: true,
        }));
      }
      customers.push({ c, vehicles });
    }

    // Rendez-vous passés et futurs
    const today = new Date();
    const statusesPast = ["completed", "completed", "completed", "cancelled", "no_show"];
    const statusesFuture = ["confirmed", "confirmed", "pending", "in_progress"];
    let created = 0;
    for (let k = 0; k < 26; k++) {
      const { c, vehicles } = pick(customers);
      const svc = pick(services.filter((s) => s.price > 0));
      const isPast = Math.random() < 0.55;
      const offset = isPast ? -randInt(1, 40) : randInt(0, 21);
      const day = D.addDays(today, offset);
      const time = D.minutesToHHMM(randInt(9, 17) * 60);
      const status = isPast ? pick(statusesPast) : pick(statusesFuture);
      const b = R.booking.create({
        customerId: c.id, vehicleId: vehicles[0].id, serviceId: svc.id,
        date: D.ymd(day), time, duration: svc.duration, price: svc.price,
        status, source: pick(SOURCES), notes: "", clientMessage: "", demo: true,
      });
      // Paiements pour les RDV terminés (et parfois acompte sur les confirmés)
      if (status === "completed") {
        if (Math.random() < 0.7) {
          R.payment.create({ bookingId: b.id, customerId: c.id, amount: svc.price, method: pick(METHODS), date: b.date, reference: "", notes: "", demo: true });
        } else {
          const dep = Math.round(svc.price * 0.4);
          R.payment.create({ bookingId: b.id, customerId: c.id, amount: dep, method: pick(METHODS), date: b.date, reference: "", notes: "Acompte", demo: true });
          R.payment.create({ bookingId: b.id, customerId: c.id, amount: svc.price - dep, method: pick(METHODS), date: b.date, reference: "", notes: "Solde", demo: true });
        }
      } else if (status === "confirmed" && Math.random() < 0.4) {
        R.payment.create({ bookingId: b.id, customerId: c.id, amount: Math.round(svc.price * 0.4), method: pick(METHODS), date: D.todayYmd(), reference: "", notes: "Acompte", demo: true });
      }
      created++;
    }

    // Créneaux bloqués
    R.availability.create({ date: D.ymd(D.addDays(today, 3)), allDay: true, reason: "Congé", demo: true });
    R.availability.create({ date: D.ymd(D.addDays(today, 5)), allDay: false, start: "12:00", end: "13:30", reason: "Pause déjeuner", demo: true });

    S.write(S.KEYS.seeded, true);
    R.emit();
    return { customers: customers.length, bookings: created };
  }

  function hasDemo() {
    return R.customer.all().some((c) => c.demo) || R.booking.all().some((b) => b.demo);
  }
  function clearDemo() {
    R.customer.bulkSet(R.customer.where((x) => !x.demo));
    R.vehicle.bulkSet(R.vehicle.where((x) => !x.demo));
    R.booking.bulkSet(R.booking.where((x) => !x.demo));
    R.payment.bulkSet(R.payment.where((x) => !x.demo));
    R.availability.bulkSet(R.availability.where((x) => !x.demo));
    R.emit();
  }
  // Réinitialise TOUT (démo + saisies) puis re-seed
  function resetAll() {
    ["customers", "vehicles", "services", "bookings", "payments", "blocked"].forEach((k) => S.write(S.KEYS[k], []));
    S.remove(S.KEYS.seeded);
    ensureServices();
    seed();
  }

  // Au premier lancement : services + démo
  function ensureSeeded() {
    ensureServices();
    if (!S.read(S.KEYS.seeded, false)) seed();
  }

  window.KNSeed = { seed, hasDemo, clearDemo, resetAll, ensureSeeded, ensureServices, DEFAULT_SERVICES };
})();
