/* ============================================================================
   KN CLEANING — Application principale (assemblage des sections)
   ============================================================================ */

function App() {
  // Langue courante (FR par défaut). setLang() dans i18n.js déclenche ce re-rendu.
  const [lang, setLang] = useState(window.getLang());
  useEffect(() => { window.__setAppLang = setLang; return () => { window.__setAppLang = null; }; }, []);

  // Apparition au défilement + initialisation des icônes
  useEffect(() => {
    window.refreshIcons();
    // Révèle un élément de façon PERSISTANTE : on pose aussi des styles inline,
    // car un re-rendu React réécrit la className et effacerait la classe "in"
    // (ce qui re-masquait des sections comme la FAQ après un clic → écran blanc).
    const reveal = (el) => {
      el.classList.add("in");
      el.style.opacity = "1";
      el.style.transform = "none";
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    // Réinitialiser les icônes après le rendu complet
    const t = setTimeout(window.refreshIcons, 60);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [lang]);

  // Rafraîchit le contenu publié depuis le cloud (prix, services, photos, horaires…)
  useEffect(() => {
    if (window.KNContent && window.KNContent.refreshFromCloud) {
      window.KNContent.refreshFromCloud(() => { if (window.__setAppLang) window.__setAppLang((l) => l); setLang((l) => l); });
    }
  }, []);

  return (
    <React.Fragment key={lang}>
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Services />
        <Options />
        <Polish />
        <Packs />
        <Business />
        <Why />
        <BeforeAfter />
        <Videos />
        <About />
        <Reviews />
        <Booking />
        <FAQ />
      </main>
      <Footer />
      <WhatsAppFloat />
      <Toast />
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
