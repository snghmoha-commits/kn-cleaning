/* ============================================================================
   KN CLEANING — ADMIN · Types (JSDoc)
   ----------------------------------------------------------------------------
   TypeScript ne tourne pas sans build dans ce projet : les types sont donc
   décrits en JSDoc. Ils documentent la forme des données et facilitent la
   future migration vers Supabase (chaque @typedef = une table).
   ============================================================================ */

/**
 * @typedef {Object} Customer
 * @property {string} id
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} phone
 * @property {string} [email]
 * @property {string} [address]
 * @property {string} [zip]
 * @property {string} [city]
 * @property {"fr"|"nl"} [lang]
 * @property {string} [notes]
 * @property {boolean} [demo]         — donnée de démonstration
 * @property {number} createdAt       — timestamp ms
 */

/**
 * @typedef {Object} Vehicle
 * @property {string} id
 * @property {string} customerId
 * @property {string} brand
 * @property {string} model
 * @property {string} [plate]
 * @property {string} [type]          — Citadine, Berline, SUV, Utilitaire, Luxe…
 * @property {string} [color]
 * @property {string} [year]
 * @property {string} [notes]
 * @property {boolean} [archived]
 * @property {boolean} [demo]
 * @property {number} createdAt
 */

/**
 * @typedef {Object} Service
 * @property {string} id
 * @property {string} nameFr
 * @property {string} nameNl
 * @property {string} [descFr]
 * @property {string} [descNl]
 * @property {number} price           — prix de base €
 * @property {number} duration        — minutes
 * @property {boolean} active
 * @property {number} order
 * @property {boolean} [archived]
 * @property {boolean} [demo]
 * @property {number} createdAt
 */

/**
 * @typedef {"pending"|"confirmed"|"in_progress"|"completed"|"cancelled"|"no_show"} BookingStatus
 * @typedef {"site"|"phone"|"whatsapp"|"instagram"|"manual"|"other"} BookingSource
 */

/**
 * @typedef {Object} Booking
 * @property {string} id
 * @property {string} ref              — référence lisible (KN-XXXX)
 * @property {string} customerId
 * @property {string} [vehicleId]
 * @property {string} serviceId
 * @property {string} date             — "YYYY-MM-DD"
 * @property {string} time             — "HH:MM"
 * @property {number} duration         — minutes
 * @property {number} price            — prix estimé/final €
 * @property {number} [deposit]        — acompte initial (info)
 * @property {BookingStatus} status
 * @property {BookingSource} source
 * @property {string} [notes]          — notes internes
 * @property {string} [clientMessage]  — message du client
 * @property {boolean} [demo]
 * @property {number} createdAt
 */

/**
 * @typedef {Object} Payment
 * @property {string} id
 * @property {string} bookingId
 * @property {string} customerId
 * @property {number} amount           — €
 * @property {"cash"|"card"|"transfer"|"payconiq"|"other"} method
 * @property {string} date             — "YYYY-MM-DD"
 * @property {string} [reference]
 * @property {string} [notes]
 * @property {boolean} [demo]
 * @property {number} createdAt
 */

/**
 * @typedef {Object} BlockedSlot
 * @property {string} id
 * @property {string} date             — "YYYY-MM-DD"
 * @property {boolean} allDay
 * @property {string} [start]          — "HH:MM" si !allDay
 * @property {string} [end]            — "HH:MM" si !allDay
 * @property {string} [reason]
 * @property {boolean} [demo]
 * @property {number} createdAt
 */

/**
 * @typedef {Object} BusinessSettings
 * @property {string} name
 * @property {string} phone
 * @property {string} email
 * @property {string} address
 * @property {string} whatsapp         — format international sans +
 * @property {string} website
 * @property {number} defaultDuration  — minutes
 * @property {number} buffer           — marge minutes entre 2 RDV
 * @property {number} maxPerDay
 * @property {number} minLeadHours     — délai min avant réservation
 * @property {"fr"|"nl"} defaultLang
 * @property {string} timezone
 * @property {"24h"|"12h"} timeFormat
 * @property {Object.<string,{closed:boolean,open?:string,close?:string}>} hours — par jour 0-6
 */

/**
 * @typedef {Object} AdminUser
 * @property {string} email
 * @property {string} name
 * @property {string} role
 */

/* Libellés de statut (FR) + couleur associée (classe CSS) */
window.KNADMIN_STATUS = {
  pending:     { fr: "En attente", cls: "st-pending" },
  confirmed:   { fr: "Confirmé",   cls: "st-confirmed" },
  in_progress: { fr: "En cours",   cls: "st-progress" },
  completed:   { fr: "Terminé",    cls: "st-completed" },
  cancelled:   { fr: "Annulé",     cls: "st-cancelled" },
  no_show:     { fr: "Absent",     cls: "st-noshow" },
};
window.KNADMIN_SOURCES = {
  site: "Site internet", phone: "Téléphone", whatsapp: "WhatsApp",
  instagram: "Instagram", manual: "Création manuelle", other: "Autre",
};
window.KNADMIN_METHODS = {
  cash: "Espèces", card: "Carte", transfer: "Virement", payconiq: "Payconiq", other: "Autre",
};
