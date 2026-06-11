/* ============================================================================
   KN CLEANING — Helpers partagés (liens WhatsApp / e-mail, navigation)
   ============================================================================ */
(function () {
  const C = window.KN.contact;

  // Lien WhatsApp pré-rempli
  window.waLink = function (message) {
    const base = "https://wa.me/" + C.whatsapp;
    return message ? base + "?text=" + encodeURIComponent(message) : base;
  };

  // Lien e-mail pré-rempli
  window.mailtoLink = function (subject, body) {
    return "mailto:" + C.email +
      "?subject=" + encodeURIComponent(subject || "") +
      "&body=" + encodeURIComponent(body || "");
  };

  // Défilement doux vers une section
  window.scrollToId = function (id) {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  // Bus d'évènements pour pré-remplir le formulaire depuis les CTA
  window.KNbus = new EventTarget();
  window.prefillBooking = function (detail) {
    window.KNbus.dispatchEvent(new CustomEvent("prefill", { detail }));
    window.scrollToId("reservation");
  };

  // Petit toast de confirmation
  window.showToast = function (msg) {
    let t = document.getElementById("kn-toast");
    if (!t) return;
    t.querySelector(".toast-msg").textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__toastT);
    window.__toastT = setTimeout(() => t.classList.remove("show"), 2600);
  };

  // Rafraîchir les icônes Lucide
  window.refreshIcons = function () {
    if (window.lucide && window.lucide.createIcons) {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  };
})();
