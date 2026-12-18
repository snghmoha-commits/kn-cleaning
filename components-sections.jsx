/* ============================================================================
   KN CLEANING — Entreprises, Pourquoi nous, Avant/Après, À propos, Avis, FAQ
   ============================================================================ */

function Business() {
  const B = window.KN.business;
  const U = window.KN.ui;
  return (
    <section className="section section--dark" id="entreprises">
      <div className="container">
        <div className="biz-grid">
          <div className="reveal">
            <span className="eyebrow on-dark"><Icon name="briefcase" /> {U.business.eyebrow}</span>
            <h2 className="section-title" style={{ marginTop: "var(--space-3)" }}>{B.title}</h2>
            <p className="lead" style={{ color: "rgba(234,241,251,0.72)", marginTop: "var(--space-4)" }}>{B.text}</p>
            <div className="biz-items">
              {B.items.map((it, i) => (
                <span className="biz-item" key={i}><Icon name="check-circle" /> {it}</span>
              ))}
            </div>
            <a className="btn btn-primary" href={window.waLink(U.wa.business)} target="_blank" rel="noopener">
              <Icon name="file-text" /> {B.cta}
            </a>
          </div>

          <div className="biz-visual reveal">
            {/* 👉 Image entreprise : assets/r-side.png */}
            <img src="assets/r-side.png" alt="Nettoyage de véhicule d'entreprise et de flotte par KN Cleaning à Bruxelles" />
            <div className="biz-stat">
              <div className="bs"><div className="bs-n">{U.business.statFlex}</div><div className="bs-l">{U.business.statFlexLabel}</div></div>
              <div className="bs"><div className="bs-n">{U.business.statQuote}</div><div className="bs-l">{U.business.statQuoteLabel}</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Why() {
  const W = window.KN.why;
  const U = window.KN.ui;
  return (
    <section className="section" id="pourquoi">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="award" /> {U.why.eyebrow}</span>
          <h2 className="section-title">{U.why.title}</h2>
          <p className="lead">{W.intro}</p>
        </div>
        <div className="why-grid">
          {W.items.map((it, i) => (
            <article className="why-card reveal" key={i}>
              <span className="why-ico"><Icon name={it.icon} /></span>
              <h4>{it.title}</h4>
              <p>{it.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Carte vidéo — lecture directe au clic (une seule à la fois) */
function VideoCard({ item }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const v = ref.current; if (!v) return;
    if (v.paused) {
      document.querySelectorAll("video.kn-video").forEach((o) => { if (o !== v) o.pause(); });
      v.play();
    } else {
      v.pause();
    }
  };

  return (
    <article className="video-card reveal">
      <div className="video-shell" onClick={toggle}>
        {/* 👉 Vidéo d'intervention (data.js → videos.items) */}
        <video
          ref={ref}
          className="kn-video"
          src={item.src}
          playsInline
          preload="metadata"
          controls={playing}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        ></video>
        {!playing ? (
          <div className="video-overlay">
            <span className="video-play"><Icon name="play" /></span>
            <span className="video-label">{item.label}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
}

/* Carte vedette — vidéo avant / après + texte et réservation */
function FeaturedVideo({ item }) {
  const U = window.KN.ui.videos;
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  const play = () => {
    const v = ref.current; if (!v) return;
    document.querySelectorAll("video.kn-video").forEach((o) => { if (o !== v) o.pause(); });
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  // À la fin : retour à l'image avant / après
  const reset = () => { setPlaying(false); setStarted(false); if (ref.current) ref.current.load(); };

  return (
    <article className="fv-card reveal">
      <div className="fv-shell">
        {/* 👉 Vidéo avant / après (data.js → videos.featured) */}
        <video
          ref={ref}
          className="kn-video"
          src={item.src}
          poster={item.poster}
          playsInline
          preload="none"
          controls={playing}
          aria-label={item.title}
          onPlay={() => { setPlaying(true); setStarted(true); }}
          onPause={() => setPlaying(false)}
          onEnded={reset}
        ></video>
        {!playing ? (
          <button type="button" className="fv-play" onClick={play} aria-label={U.play + " : " + item.title}>
            {!started ? <span className="fv-tag fv-before">{U.before}</span> : null}
            {!started ? <span className="fv-tag fv-after">{U.after}</span> : null}
            <span className="video-play">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </button>
        ) : null}
      </div>
      <div className="fv-body">
        <span className="eyebrow on-dark">{U.before} / {U.after}</span>
        <h3 className="fv-title">{item.title}</h3>
        <p className="fv-text">{item.text}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.prefillBooking({ service: serviceName(item.service), note: U.note + " : " + item.title })}>
          {U.cta}
        </button>
      </div>
    </article>
  );
}

/* Section dédiée — KN Cleaning en action (2 avant / après + 4 vidéos) */
function Videos() {
  const V = window.KN.videos;
  const U = window.KN.ui;
  // Les traductions ne contiennent que les textes : fichiers vidéo repris de data.js (FR)
  const F = window.KN_FR.videos;
  const withFiles = (list, base) => (list || []).map((it, i) => Object.assign({}, (base || [])[i], it));
  return (
    <section className="section section--dark" id="videos">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow on-dark"><Icon name="video" /> {U.videos.eyebrow}</span>
          <h2 className="section-title">{U.videos.title}</h2>
          <p className="lead" style={{ color: "rgba(234,241,251,0.74)" }}>{V.subtitle}</p>
        </div>

        <div className="fv-grid">
          {withFiles(V.featured, F.featured).map((it, i) => <FeaturedVideo key={i} item={it} />)}
        </div>

        <div className="videos-grid">
          {withFiles(V.items, F.items).map((it, i) => <VideoCard key={i} item={it} />)}
        </div>
      </div>
    </section>
  );
}

/* Galerie "Nos réalisations" — 6 cartes photos premium */
function BeforeAfter() {
  const G = window.KN.gallery;
  const U = window.KN.ui;
  return (
    <section className="section section--mist" id="avant-apres">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="images" /> {U.gallery.eyebrow}</span>
          <h2 className="section-title">{U.gallery.title}</h2>
          <p className="lead">{G.subtitle}</p>
        </div>

        <div className="real-grid">
          {G.items.map((it, i) => (
            <article className="real-card reveal" key={i}>
              {/* 👉 Photo de réalisation (data.js → gallery.items) */}
              <img src={it.img} alt={it.title + " — nettoyage automobile KN Cleaning à Bruxelles"} loading="lazy" />
              <div className="real-overlay">
                <h3 className="real-title">{it.title}</h3>
                <p className="real-desc">{it.text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="real-cta reveal">
          <button className="btn btn-primary" onClick={() => window.prefillBooking({ note: U.gallery.noteResult })}>
            <Icon name="sparkles" /> {U.gallery.ctaResult}
          </button>
        </div>
      </div>
    </section>
  );
}

function About() {
  const A = window.KN.about;
  return (
    <section className="section" id="apropos">
      <div className="container">
        <div className="about-grid">
          <div className="about-visual reveal">
            {/* 👉 Visuel à propos : assets/r-interieur.png */}
            <img src="assets/r-interieur.png" alt="Intérieur premium nettoyé par KN Cleaning" />
          </div>
          <div className="reveal">
            <span className="about-logo">
              <img src="assets/logo-kn.png" alt="KN Cleaning" />
            </span>
            <span className="eyebrow" style={{ display: "block", marginBottom: "var(--space-3)" }}><Icon name="info" /> {window.KN.ui.about.eyebrow}</span>
            <h2 className="section-title">{window.KN.ui.about.title}</h2>
            <p className="lead" style={{ marginTop: "var(--space-4)" }}>{A.text}</p>
            <blockquote className="about-statement">{A.statement}</blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const R = window.KN.reviews;
  const U = window.KN.ui;
  return (
    <section className="section section--mist" id="avis">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="star" /> {U.reviews.eyebrow}</span>
          <h2 className="section-title">{U.reviews.title}</h2>
          <p className="lead">{U.reviews.lead}</p>
        </div>
        <div className="reviews-grid">
          {R.map((r, i) => (
            <article className="review-card reveal" key={i}>
              <div className="review-stars">
                {Array.from({ length: r.stars }).map((_, k) => <Icon key={k} name="star" />)}
              </div>
              <p className="review-text">« {r.text} »</p>
              <div className="review-meta">
                <span className="review-avatar">{(r.name || "?").charAt(0)}</span>
                <span>
                  <span className="rm-n" style={{ display: "block" }}>{r.name}</span>
                  <span className="rm-c">{r.car}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const list = window.KN.faq;
  const U = window.KN.ui;
  const [open, setOpen] = useState(0);
  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="help-circle" /> {U.faq.eyebrow}</span>
          <h2 className="section-title">{U.faq.title}</h2>
        </div>
        <div className="faq-list">
          {list.map((f, i) => {
            const isOpen = open === i;
            return (
              <div className={"faq-item reveal" + (isOpen ? " open" : "")} key={i}>
                <button className="faq-q" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                  <span>{f.q}</span>
                  <span className="faq-ico"><Icon name="plus" /></span>
                </button>
                <div className="faq-a" style={{ maxHeight: isOpen ? "320px" : "0" }}>
                  <div className="faq-a-inner">{f.a}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* Section dédiée — Polissage carrosserie (avant/après + tarif) */
function Polish() {
  const P = window.KN.polish;
  const U = window.KN.ui;
  const [split, setSplit] = useState(52);
  const stageRef = useRef(null);
  const dragging = useRef(false);

  const setFromX = (clientX) => {
    const el = stageRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    let pct = ((clientX - r.left) / r.width) * 100;
    setSplit(Math.max(3, Math.min(97, pct)));
  };
  useEffect(() => {
    const move = (e) => { if (dragging.current) { if (e.cancelable && e.touches) e.preventDefault(); setFromX(e.touches ? e.touches[0].clientX : e.clientX); } };
    const up = () => { dragging.current = false; };
    window.addEventListener("mousemove", move);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchend", up);
    };
  }, []);

  return (
    <section className="section section--dark" id="polissage">
      <div className="container">
        <div className="polish-grid">
          <div className="reveal">
            <span className="eyebrow on-dark"><Icon name="sun" /> {P.eyebrow}</span>
            <h2 className="section-title" style={{ marginTop: "var(--space-3)" }}>{P.title}</h2>
            <p className="lead" style={{ color: "rgba(234,241,251,0.74)", marginTop: "var(--space-4)" }}>{P.text}</p>

            <ul className="polish-points">
              {P.points.map((pt, i) => (
                <li key={i}><span className="pp-ico"><Icon name={pt.icon} /></span> {pt.t}</li>
              ))}
            </ul>

            <div className="polish-price">
              {/* 👉 Tarif modifiable dans data.js (polish.price) */}
              <div className="pprice-row"><Icon name="badge-check" /> <span>{U.polish.quoteLabel}</span></div>
              <div className="pprice-row pprice-amount"><Icon name="sparkles" /> <span>{P.price}</span></div>
            </div>

            <div className="polish-cta">
              <button className="btn btn-primary" onClick={() => window.prefillBooking({ service: serviceName(2), note: U.polish.noteQuote })}>
                <Icon name="file-text" /> {U.polish.cta1}
              </button>
              <a className="btn btn-wa" href={window.waLink(U.wa.polish)} target="_blank" rel="noopener">
                <WhatsAppGlyph style={{ width: 18, height: 18 }} /> {U.polish.cta2}
              </a>
            </div>
          </div>

          <div className="reveal">
            <div className="polish-ba" ref={stageRef} style={{ "--split": split + "%" }}
                 onMouseDown={(e) => { dragging.current = true; setFromX(e.clientX); }}
                 onTouchStart={(e) => { dragging.current = true; setFromX(e.touches[0].clientX); }}>
              {/* 👉 Images avant / après (data.js → polish.before / polish.after) */}
              <img className="ba-img" src={P.after} alt="Carrosserie après polissage — effet miroir" draggable="false" />
              <img className="ba-img ba-before-img" src={P.before} alt="Carrosserie avant polissage" draggable="false"
                   style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
              <span className="ba-tagline tag-before">{U.polish.before}</span>
              <span className="ba-tagline tag-after">{U.polish.after}</span>
              <div className="ba-divider" style={{ left: split + "%" }}></div>
              <div className="ba-handle" style={{ left: split + "%" }}><Icon name="chevrons-left-right" /></div>
            </div>
            <p className="polish-hint"><Icon name="move-horizontal" /> {U.polish.hint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Business, Why, Polish, BeforeAfter, Videos, About, Reviews, FAQ });
