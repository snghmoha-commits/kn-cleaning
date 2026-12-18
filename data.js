/* ============================================================================
   KN CLEANING — CONFIGURATION DU SITE
   ----------------------------------------------------------------------------
   👉 TOUT CE QUE VOUS POUVEZ MODIFIER FACILEMENT SE TROUVE ICI.
   Changez les textes, prix, services, options, avis, le numéro WhatsApp,
   l'e-mail et les réseaux sociaux ci-dessous. Pas besoin de toucher au reste.
   Les prix sont laissés en "XX€" — remplacez-les par vos vrais tarifs.
   ============================================================================ */

window.KN_FR = {

  /* ---------------------------------------------------------------- CONTACT */
  contact: {
    // ⚠️ Numéro WhatsApp au format international, SANS espaces ni "+", ni "0".
    //    Belgique : 32 puis le numéro sans le 0. Ex : +32 477 74 18 16 -> "32477741816"
    whatsapp: "32477741816",
    phoneDisplay: "0477 74 18 16",
    phoneTel: "+32477741816",
    email: "K.N.Cleaning@hotmail.com",
    zone: "Toute la Belgique",
    instagram: "https://www.instagram.com/k.n.cleaning/",
    hours: "7j/7, sur rendez-vous",
  },

  /* ------------------------------------------------------------------- MARQUE */
  brand: {
    name: "KN Cleaning",
    tagline: "Detailing automobile premium",
  },

  /* --------------------------------------------------------------------- HERO */
  hero: {
    eyebrow: "DETAILING AUTOMOBILE",
    title: "100% propre. 100% pro.",
    highlight: "100% pro.",
    subtitle: "KN Cleaning se déplace pour assurer le nettoyage intérieur et extérieur soigné, avec une finition brillante digne d'un showroom. Un service rapide, précis et réalisé avec soin.",
    // Phrase d'accroche (affichée sous le sous-titre)
    servicesLine: "KN Cleaning, c'est le premium qui sublime votre véhicule.",
    proofs: [
      "Service à domicile",
      "Finition showroom",
      "Intervention rapide",
    ],
    // 👉 Image du hero (remplaçable)
    image: "assets/hero-van.jpg",
  },

  /* ---------------------------------------------------------------- INTERVENTION MOBILE */
  mobileService: {
    badge: "INTERVENTION MOBILE",
    title: "Votre véhicule, notre priorité. Partout en Belgique.",
    text: "KN Cleaning vient à vous : nous intervenons directement chez vous ou sur votre lieu de travail, avec tout le matériel professionnel embarqué. Vous gagnez du temps, nous nous occupons du reste.",
    items: [
      { icon: "home",       t: "Déplacement à domicile" },
      { icon: "package-2",  t: "Équipement professionnel embarqué" },
      { icon: "map-pin",    t: "Intervention rapide partout en Belgique" },
    ],
    cta: "Demander un devis",
    image: "assets/hero-van.jpg",
  },

  /* ----------------------------------------------------------------- SERVICES */
  services: [
    {
      id: "exterieur",
      icon: "car-front",
      title: "Nettoyage extérieur",
      text: "Carrosserie, jantes et vitres traitées à la main pour un extérieur net, brillant et sans la moindre trace.",
      items: [
        "Lavage carrosserie à la main",
        "Jantes & pneus",
        "Dégraissage extérieur",
        "Vitres extérieures",
        "Séchage microfibre sans traces",
        "Finition brillante",
      ],
      cta: "Demander un devis",
    },
    {
      id: "interieur",
      icon: "armchair",
      title: "Nettoyage intérieur",
      text: "Sièges, plastiques, tapis et zones difficiles d'accès : un habitacle propre, sain et agréable à vivre.",
      items: [
        "Aspiration complète",
        "Sièges tissu & cuir",
        "Tapis & moquettes",
        "Tableau de bord & plastiques",
        "Coffre & vitres intérieures",
        "Désodorisation",
      ],
      cta: "Réserver ce service",
    },
    {
      id: "detailing",
      icon: "sparkles",
      title: "Detailing complet",
      text: "Intérieur et extérieur traités en profondeur, avec protection des surfaces et finition digne d'un showroom.",
      items: [
        "Intérieur complet",
        "Extérieur complet",
        "Soin approfondi des détails",
        "Protection des surfaces",
        "Finition brillante",
        "Résultat type showroom",
      ],
      cta: "Réserver un detailing",
      featured: true,
    },
    {
      id: "polissage",
      icon: "sun",
      title: "Polissage carrosserie",
      text: "Redonnez de la profondeur et de la brillance à votre véhicule grâce à un polissage professionnel. Idéal pour réduire les micro-rayures, raviver la peinture et améliorer l'aspect général de la carrosserie.",
      items: [
        "Réduction des micro-rayures",
        "Correction des défauts légers",
        "Peinture ravivée",
        "Effet miroir & profondeur",
        "Finition premium durable",
        "Idéal avant une vente",
      ],
      cta: "Demander un devis polissage",
    },
  ],

  /* ----------------------------------------------------------------- POLISSAGE */
  // Section dédiée au polissage carrosserie (avant/après + tarif).
  polish: {
    eyebrow: "POLISSAGE CARROSSERIE",
    title: "Polissage professionnel pour une carrosserie éclatante",
    text: "Le polissage permet de corriger les défauts légers de la peinture, d'atténuer les micro-rayures et de redonner un effet miroir à votre véhicule. Chez KN Cleaning, chaque intervention est réalisée avec soin pour offrir un résultat propre, brillant et durable.",
    points: [
      { icon: "scan-line",   t: "Réduction des micro-rayures" },
      { icon: "sparkles",    t: "Brillance renforcée" },
      { icon: "paintbrush",  t: "Peinture ravivée" },
      { icon: "gem",         t: "Finition premium" },
      { icon: "git-compare", t: "Résultat visible avant / après" },
    ],
    // 👉 Images avant / après (remplaçables)
    before: "assets/polish-before.png",
    after: "assets/polish-after.png",
    // 👉 Tarif polissage (modifiable)
    price: "À partir de 179 €",
  },

  /* ------------------------------------------------------------------ OPTIONS */
  // "price" : laissez "XX€" ou mettez "+15€", "Sur devis"...
  options: [
    { icon: "sofa",        label: "Shampoing sièges",          desc: "Inclus dans le Pack Complet. Sinon 4,99 € par siège.",       price: "4,99 €/siège" },
    { icon: "layout-grid", label: "Shampoing tapis",           desc: "Inclus dans le Pack Complet. Sinon 4,99 € par tapis.",        price: "4,99 €/tapis" },
    { icon: "armchair",    label: "Nettoyage cuir",            desc: "Nettoyage et soin doux du cuir, tous les sièges du véhicule.", price: "34,99 €" },
    { icon: "truck",       label: "Utilitaire",                desc: "Adapté aux camionnettes et véhicules de travail. Supplément par véhicule.",  price: "+14,99 €" },
  ],

  /* -------------------------------------------------------------------- PACKS */
  packs: [
    {
      id: "interieur",
      name: "Pack Intérieur",
      tag: "Habitacle comme neuf",
      desc: "Pour retrouver un intérieur propre, frais et agréable.",
      price: "69,90 €",
      items: [
        "Aspiration complète",
        "Sièges & tapis",
        "Plastiques & tableau de bord",
        "Vitres intérieures",
        "Désodorisation",
      ],
      cta: "Réserver ce pack",
    },
    {
      id: "complet",
      name: "Pack Complet",
      tag: "Dedans & dehors",
      desc: "Le meilleur équilibre : propre à l'intérieur comme à l'extérieur.",
      price: "119,90 €",
      items: [
        "Intérieur complet",
        "Extérieur complet",
        "Jantes & vitres",
        "Shampoing sièges & tapis inclus",
        "Traitement des odeurs inclus",
        "Finition brillante",
      ],
      cta: "Réserver ce pack",
    },
    {
      id: "premium",
      name: "Pack Premium Detail",
      tag: "Le plus complet",
      desc: "Notre service signature, pour un résultat haut de gamme.",
      price: "149,90 €",
      items: [
        "Intérieur approfondi",
        "Extérieur approfondi",
        "Soin des détails",
        "Protection des surfaces",
        "Finition showroom",
        "Zones difficiles traitées",
      ],
      cta: "Demander un devis",
      featured: true,
    },
    {
      id: "golden",
      name: "Pack Golden",
      tag: "Le summum KN Cleaning",
      desc: "L'expérience ultime : nettoyage complet et polissage carrosserie réunis.",
      price: "329,90 €",
      items: [
        "Full Pack complet (intérieur + extérieur)",
        "Polissage carrosserie",
        "Correction des micro-rayures",
        "Effet miroir & finition showroom",
        "Protection des surfaces",
        "Résultat premium durable",
      ],
      cta: "Réserver ce pack",
      gold: true,
    },
  ],

  // Suppléments selon la catégorie du véhicule (s'ajoutent au prix du pack)
  vehicleSupplements: {
    intro: "Un supplément peut s'appliquer selon la catégorie du véhicule :",
    items: [
      { icon: "car",        label: "Citadine", price: "Prix normal" },
      { icon: "car-front",  label: "Berline",  price: "+10 €" },
      { icon: "truck",      label: "SUV",      price: "+15 €" },
    ],
  },

  // Conditions de prestation affichées sous les packs (suppléments évalués sur place)
  packsNote: {
    intro: "Des suppléments peuvent être appliqués selon l'état réel du véhicule :",
    items: [
      { icon: "paw-print",      label: "Poils d'animaux importants",            price: "+24,99 €" },
      { icon: "alert-triangle", label: "Véhicule fortement encrassé",           price: "+29,99 €" },
      { icon: "mountain",       label: "Boue, sable ou résidus de chantier",     price: "+34,99 €" },
    ],
    outro: "Ces montants sont évalués lors de l'intervention afin de garantir un nettoyage de qualité.",
  },

  /* ---------------------------------------------------------------- ENTREPRISES */
  business: {
    title: "Nettoyage de flottes & véhicules professionnels",
    text: "Société, indépendant, chauffeur, garage ou gestionnaire de flotte ? KN Cleaning garde vos véhicules propres et présentables toute l'année, avec des formules souples et un tarif adapté au volume.",
    items: [
      "Flottes automobiles",
      "Véhicules de société",
      "Taxis & VTC",
      "Camionnettes",
      "Véhicules de livraison",
      "Garages automobiles",
      "Nettoyage régulier sur demande",
      "Devis multi-véhicules",
    ],
    cta: "Demander un devis entreprise",
  },

  /* --------------------------------------------------------------- POURQUOI NOUS */
  why: {
    intro: "Chaque véhicule est traité avec attention et méthode. Notre objectif est simple : un résultat propre, net et professionnel, à chaque passage.",
    items: [
      { icon: "hand-helping", title: "Travail soigné",     text: "Lavage à la main et souci du détail, de l'habitacle aux finitions." },
      { icon: "sparkles",     title: "Résultat premium",   text: "Une finition propre, brillante et digne d'un showroom." },
      { icon: "calendar-check", title: "Service flexible", text: "Réservation simple, contact rapide, prestation adaptée à votre véhicule." },
      { icon: "shield-check", title: "Respect du véhicule", text: "Des produits et méthodes adaptés pour préserver chaque surface." },
      { icon: "tag",          title: "Idéal avant vente",  text: "Un véhicule propre se vend mieux et inspire confiance." },
      { icon: "clock",        title: "Gain de temps",      text: "KN Cleaning se déplace directement chez vous ou sur votre lieu de travail afin de vous faire gagner du temps. Vous déposez simplement vos clés et nous nous occupons du reste." },
    ],
  },

  /* ---------------------------------------------------------------- RÉALISATIONS */
  // Galerie "Nos réalisations" — 6 cartes photos.
  // 👉 Remplacez "img" par le chemin de vos propres photos quand vous les avez.
  gallery: {
    subtitle: "Des interventions réelles réalisées par KN Cleaning : extérieur, tableau de bord, volant, aérateurs, tapis et finitions soignées.",
    items: [
      { img: "assets/work-1.jpeg", title: "Soin extérieur",        text: "Traitement et protection de la carrosserie pour une finition nette et brillante." },
      { img: "assets/work-4.jpeg", title: "Écran & tableau de bord", text: "Nettoyage minutieux à la microfibre pour des surfaces impeccables, sans traces." },
      { img: "assets/work-5.jpeg", title: "Volant & finitions",    text: "Soin des zones de contact et des détails, pour un habitacle sain et agréable." },
      { img: "assets/work-2.jpeg", title: "Aérateurs & grilles",   text: "Dépoussiérage précis au pinceau des moindres recoins de l'habitacle." },
      { img: "assets/work-3.jpeg", title: "Tapis & moquettes",     text: "Nettoyage en profondeur des tapis pour retrouver un intérieur frais." },
      { img: "assets/work-8.jpeg", title: "Coffre & utilitaires",  text: "Remise à neuf des coffres et véhicules de travail, sol et surfaces compris." },
    ],
  },

  /* ------------------------------------------------------------------- VIDÉOS */
  // Section "KN Cleaning en action" — 2 vidéos avant / après en vedette + 4 vidéos d'intervention.
  // 👉 Remplacez "src" par vos propres vidéos et adaptez les libellés.
  videos: {
    subtitle: "Découvrez nos interventions réelles et la qualité de finition apportée à chaque véhicule.",
    // Vidéos avant / après (grandes cartes). "poster" = image affichée avant la lecture.
    // "service" = position du service présélectionné dans le formulaire (form.serviceTypes, à partir de 0).
    featured: [
      { src: "assets/avant-apres-suv.mp4", poster: "assets/avant-apres-suv.jpg", service: 1,
        title: "Intérieur SUV", text: "Tapis, coffre, console et sièges en cuir : le même habitacle, avant et après notre passage." },
      { src: "assets/avant-apres-utilitaire.mp4", poster: "assets/avant-apres-utilitaire.jpg", service: 1,
        title: "Cabine d'utilitaire", text: "Marchepied, sièges, tableau de bord et portières d'une camionnette de travail, remis au propre." },
    ],
    items: [
      { src: "assets/video-1.mp4", label: "En intervention" },
      { src: "assets/video-2.mp4", label: "Finition premium" },
      { src: "assets/video-3.mp4", label: "Travail soigné" },
      { src: "assets/video-4.mp4", label: "Résultat showroom" },
    ],
  },

  /* ------------------------------------------------------------------- À PROPOS */
  about: {
    text: "KN Cleaning est spécialisée dans le nettoyage automobile et le detailing. Notre métier : rendre votre véhicule propre, brillant et agréable à conduire, avec précision et un vrai souci du résultat.",
    statement: "Votre véhicule mérite plus qu'un simple lavage. Il mérite un vrai soin.",
  },

  /* --------------------------------------------------------------------- AVIS */
  reviews: [
    { name: "Yassine B.",  car: "Berline · Detailing complet", stars: 5, text: "Voiture méconnaissable, comme neuve à l'intérieur comme à l'extérieur. Travail rapide et vraiment soigné." },
    { name: "Sarah L.",    car: "SUV · Pack Complet",          stars: 5, text: "Résultat impeccable et contact très facile. Je recommande KN Cleaning les yeux fermés." },
    { name: "Mehdi K.",    car: "Citadine · Pack Intérieur",   stars: 5, text: "Habitacle parfait, finitions au top et bon rapport qualité-prix. Je reviendrai sans hésiter." },
  ],

  /* ---------------------------------------------------------------------- FAQ */
  // 👉 Ces 8 questions correspondent aussi au schema FAQPage (index.html).
  //    Si vous modifiez ce contenu, pensez à mettre à jour le JSON-LD FAQPage dans index.html pour qu'il reste identique.
  faq: [
    { q: "KN Cleaning se déplace-t-il à domicile à Bruxelles ?", a: "Oui. KN Cleaning est un service de nettoyage automobile mobile : nous intervenons directement chez vous ou sur votre lieu de travail, à Bruxelles et dans sa périphérie, avec tout le matériel professionnel embarqué." },
    { q: "Combien coûte un nettoyage de voiture à Bruxelles ?", a: "Le Pack Intérieur démarre à 69,90 €, le Pack Complet (intérieur + extérieur) à 119,90 €, le Pack Premium Detail à 149,90 € et le Pack Golden (nettoyage complet + polissage) à 329,90 €. Un supplément peut s'appliquer selon la catégorie et l'état du véhicule." },
    { q: "Combien de temps dure un nettoyage ou un detailing complet ?", a: "Cela dépend du pack, du type de véhicule et de son état. Un nettoyage simple est rapide ; un detailing complet demande davantage de temps. Une estimation est donnée à la réservation." },
    { q: "Dois-je vider mon véhicule avant le rendez-vous ?", a: "Oui, retirez vos objets personnels avant l'intervention : cela permet de nettoyer chaque zone efficacement." },
    { q: "Les prix changent-ils selon l'état du véhicule ?", a: "Un supplément peut s'appliquer pour les véhicules très sales, les poils d'animaux, les odeurs fortes, la boue ou le sable. Le montant est confirmé lors du devis." },
    { q: "KN Cleaning propose-t-il un service pour les entreprises et flottes à Bruxelles ?", a: "Oui : véhicules de société, taxis, VTC, camionnettes, garages et flottes automobiles, avec un tarif adapté au volume et un nettoyage régulier possible sur demande." },
    { q: "Quel est le prix d'un polissage de carrosserie ?", a: "Le polissage carrosserie démarre à 179 €. Il réduit les micro-rayures, ravive la peinture et donne un effet miroir, idéal avant une vente." },
    { q: "Comment réserver un nettoyage de voiture à Bruxelles ?", a: "Via le formulaire du site ou directement sur WhatsApp au 0477 74 18 16. Une confirmation et un devis précis sont envoyés rapidement." },
  ],

  /* ------------------------------------------------ RÉSERVATION EN LIGNE (Calendly) */
  // 👉 Collez ici le lien de votre page Calendly (créneaux + blocage automatique).
  //    Étapes : 1) créez un compte gratuit sur calendly.com  2) créez un "Event type"
  //    (ex. "Nettoyage véhicule") avec vos créneaux 09h/13h/17h et vos jours d'ouverture
  //    3) copiez l'URL de l'événement (ex. https://calendly.com/votre-compte/nettoyage)
  //    et collez-la ci-dessous à la place du lien d'exemple.
  calendly: {
    url: "https://calendly.com/votre-compte/nettoyage",   // 👈 À REMPLACER par votre lien Calendly
    // Couleurs du calendrier (laisser tel quel pour rester dans le thème KN Cleaning)
    primaryColor: "1a66d6",   // bleu KN
    textColor: "0a0f1a",
    bgColor: "ffffff",
  },

  /* ------------------------------------------------ FORMULAIRE DE RÉSERVATION */
  form: {
    vehicleTypes: ["Citadine", "Berline", "SUV", "Utilitaire", "Voiture de luxe", "Autre"],
    serviceTypes: ["Nettoyage extérieur", "Nettoyage intérieur", "Polissage carrosserie", "Pack Intérieur", "Pack Complet", "Pack Premium Detail", "Service entreprise", "Autre demande"],
    conditions: ["Normal", "Sale", "Très sale", "Poils d'animaux", "Odeurs", "Sable / boue / chantier"],
    extras: ["Shampoing sièges", "Shampoing tapis", "Nettoyage cuir"],
  },

  /* ============================================================================
     TEXTES D'INTERFACE (boutons, titres de sections, formulaire, footer…)
     Ces libellés sont traduits en néerlandais dans data-nl.js.
     ============================================================================ */
  ui: {
    langLabel: "FR",
    nav: {
      home: "Accueil", services: "Services", polissage: "Polissage", packs: "Packs",
      realisations: "Réalisations", entreprises: "Entreprises", avis: "Avis", contact: "Contact",
    },
    header: { book: "Réserver maintenant", brandSub: "Detailing automobile" },
    heroBtns: { book: "Réserver un nettoyage", services: "Voir nos services" },
    trust: [
      { t: "Lavage à la main", s: "Soin minutieux, sans rayures" },
      { t: "Produits premium", s: "Adaptés à chaque surface" },
      { t: "Service à domicile", s: "Déplacement partout en Belgique" },
      { t: "Réservation rapide", s: "Site ou WhatsApp en 2 min" },
    ],
    services: { eyebrow: "Nos prestations", title: "Nos services de detailing", lead: "Un soin complet du véhicule, de la carrosserie à l'habitacle. Chaque prestation est réalisée avec méthode, des produits adaptés et une finition premium." },
    options: {
      eyebrow: "Sur mesure", title: "Options supplémentaires",
      lead: "Ces options sont proposées en complément des packs de nettoyage afin d'adapter la prestation à l'état réel du véhicule.",
      note: "Les prix définitifs sont confirmés lors du devis, selon l'état réel du véhicule.",
      add: "Ajouter à ma demande", added: "Ajouté", toast: "ajouté à votre demande",
    },
    packs: {
      eyebrow: "Formules", title: "Nos packs",
      lead: "Des formules claires pour chaque besoin. Choisissez votre pack et réservez en quelques secondes — un devis précis vous est confirmé avant l'intervention.",
      flagFeatured: "Le plus complet", flagGold: "Édition Golden",
    },
    polish: { quoteLabel: "Polissage carrosserie", cta1: "Demander un devis polissage", cta2: "Réserver via WhatsApp", hint: "Faites glisser pour comparer avant / après", before: "Avant", after: "Après", noteQuote: "Demande de devis : Polissage carrosserie." },
    business: { eyebrow: "Professionnels & flottes", statFlex: "Flexible", statFlexLabel: "Nettoyage régulier sur demande", statQuote: "Sur devis", statQuoteLabel: "Tarif adapté au volume" },
    why: { eyebrow: "Nos engagements", title: "Pourquoi choisir KN Cleaning ?" },
    gallery: { eyebrow: "Nos réalisations", title: "Nos réalisations", cta: "Demander à voir nos réalisations", ctaResult: "Demander un résultat comme celui-ci", noteResult: "Je souhaite un résultat comme vos réalisations." },
    videos: { eyebrow: "En vidéo", title: "KN Cleaning en action", before: "Avant", after: "Après", play: "Lire la vidéo", cta: "Réserver ce nettoyage", note: "Je souhaite un résultat comme dans la vidéo" },
    about: { eyebrow: "À propos", title: "Un vrai soin pour votre véhicule" },
    reviews: { eyebrow: "Avis clients", title: "Ils nous font confiance", lead: "Des clients satisfaits, un résultat propre et professionnel à chaque passage." },
    faq: { eyebrow: "Questions fréquentes", title: "Tout ce qu'il faut savoir" },
    booking: {
      onlineTitle: "Choisissez votre créneau en ligne", onlineText: "Voyez les heures libres et réservez en une minute.", onlineCta: "Voir les créneaux libres",
      eyebrow: "Réservation", title: "Réservez votre nettoyage",
      lead: "Remplissez le formulaire : envoyez votre demande directement via WhatsApp ou par e-mail. C'est rapide, et sans engagement.",
      points: [
        { t: "Réponse rapide", s: "Nous revenons vers vous dans les meilleurs délais." },
        { t: "Devis clair", s: "Un tarif précis confirmé avant toute intervention." },
        { t: "Sans engagement", s: "Demande gratuite et sans obligation." },
      ],
      waSide: "Réserver via WhatsApp",
      fName: "Nom complet", fPhone: "Numéro de téléphone", fEmail: "Adresse e-mail", fCity: "Ville / zone",
      fVehicle: "Type de véhicule", fService: "Service souhaité", fCondition: "État du véhicule",
      fExtras: "Options supplémentaires", fDate: "Date souhaitée", fTime: "Heure souhaitée", fMessage: "Message supplémentaire",
      select: "Sélectionner…", cityPlaceholder: "Ex. Bruxelles", namePlaceholder: "Votre nom",
      messagePlaceholder: "Précisez votre demande, le modèle du véhicule, l'adresse…",
      errName: "Votre nom est requis", errPhone: "Un numéro de contact est requis",
      submitEmail: "Envoyer ma demande", submitWa: "Réserver via WhatsApp",
      hint: "Votre demande est préparée dans votre messagerie ou dans WhatsApp — vous gardez la main avant l'envoi final. Réponse rapide et sans engagement.",
      msgIntro: "Nouvelle demande — KN Cleaning",
      lName: "Nom", lPhone: "Téléphone", lEmail: "E-mail", lCity: "Ville / zone", lVehicle: "Type de véhicule",
      lService: "Service souhaité", lCondition: "État du véhicule", lExtras: "Options", lDate: "Date souhaitée",
      lTime: "Heure souhaitée", lNote: "Note", lMessage: "Message", mailSubject: "Demande de nettoyage —",
    },
    footer: {
      desc: "Detailing automobile premium. Nettoyage intérieur, extérieur et finition showroom pour particuliers et professionnels — partout en Belgique.",
      quickLinks: "Liens rapides", servicesCol: "Services", contactCol: "Contact",
      lProc: ["Nettoyage extérieur", "Nettoyage intérieur", "Detailing complet", "Flottes & entreprises"],
      lQuick: ["Services", "Packs", "Réalisations", "Avis clients", "FAQ"],
      rights: "Tous droits réservés.", legal: "Mentions légales", privacy: "Politique de confidentialité",
    },
    wa: {
      header: "Bonjour KN Cleaning, je souhaite réserver un nettoyage.",
      float: "Bonjour KN Cleaning, je souhaite réserver un nettoyage / demander un devis.",
      floatLabel: "Réserver via WhatsApp",
      business: "Bonjour KN Cleaning, je représente une entreprise et je souhaite un devis pour plusieurs véhicules / une flotte.",
      polish: "Bonjour KN Cleaning, je souhaite un devis pour un polissage carrosserie.",
      gallery: "Bonjour KN Cleaning, j'aimerais voir vos réalisations avant / après.",
    },
  },
};
