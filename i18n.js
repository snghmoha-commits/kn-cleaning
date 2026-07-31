/* ============================================================================
   KN CLEANING — Gestion des langues (FR / NL)
   ----------------------------------------------------------------------------
   Le français est la langue par défaut. Le choix est conservé (localStorage).
   NL = data-nl.js vient surcharger data.js (FR). Aucune duplication du site.
   ============================================================================ */
(function () {
  // Fusion : les tableaux sont remplacés en entier ; les objets fusionnés ;
  // si NL ne fournit pas une clé, la valeur FR est conservée.
  function mergeLang(base, over) {
    if (over === undefined) return base;
    if (Array.isArray(over)) return over;
    if (over && typeof over === "object" && base && typeof base === "object" && !Array.isArray(base)) {
      const out = Object.assign({}, base);
      for (const k in over) out[k] = mergeLang(base[k], over[k]);
      return out;
    }
    return over;
  }

  window.getLang = function () {
    return localStorage.getItem("kn_lang") === "nl" ? "nl" : "fr";
  };

  // Construit window.KN pour la langue demandée
  window.applyLang = function (lang) {
    window.KN = (lang === "nl" && window.KN_NL)
      ? mergeLang(window.KN_FR, window.KN_NL)
      : window.KN_FR;
    window.__lang = lang;
    if (document && document.documentElement) document.documentElement.lang = lang;
  };

  // Change la langue et redessine l'application
  window.setLang = function (lang) {
    localStorage.setItem("kn_lang", lang);
    window.applyLang(lang);
    if (typeof window.__setAppLang === "function") window.__setAppLang(lang);
  };

  // Initialisation immédiate (avant le rendu React)
  window.applyLang(window.getLang());
})();
