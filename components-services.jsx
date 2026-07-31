/* ============================================================================
   KN CLEANING — Services, Options supplémentaires, Packs
   ============================================================================ */

/* Index du service pré-sélectionné dans le formulaire (selon window.KN.form.serviceTypes) */
const SERVICE_IDX = { exterieur: 0, interieur: 1, polissage: 2, detailing: 4 };
const PACK_IDX = { interieur: 3, complet: 4, premium: 5, golden: 7 };
function serviceName(idx) { const a = window.KN.form.serviceTypes; return a[idx] || a[a.length - 1]; }

function Services() {
  const list = window.KN.services;
  const U = window.KN.ui;
  return (
    <section className="section section--mist" id="services">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="car-front" /> {U.services.eyebrow}</span>
          <h2 className="section-title">{U.services.title}</h2>
          <p className="lead">{U.services.lead}</p>
        </div>

        <div className="services-grid">
          {list.map((s) => (
            <article className={"service-card reveal" + (s.featured ? " featured" : "")} key={s.id}>
              <span className="svc-ico"><Icon name={s.icon} /></span>
              <h3>{s.title}</h3>
              <p className="svc-text">{s.text}</p>
              <ul className="svc-list">
                {s.items.map((it, i) => (
                  <li key={i}><Icon name="check" /> {it}</li>
                ))}
              </ul>
              <button
                className={"btn " + (s.featured ? "btn-primary" : "btn-ghost")}
                onClick={() => window.prefillBooking({ service: serviceName(SERVICE_IDX[s.id]), note: U.booking.lService + " : " + s.title })}
              >
                {s.cta} <Icon name="arrow-right" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Options() {
  const list = window.KN.options;
  const U = window.KN.ui;
  const formExtras = window.KN.form.extras;
  const [added, setAdded] = useState({});

  const add = (label, idx) => {
    setAdded((p) => ({ ...p, [idx]: true }));
    const inForm = formExtras.includes(label);
    window.prefillBooking(inForm ? { extra: label } : { note: label });
    window.showToast(label + " " + U.options.toast);
  };

  return (
    <section className="section" id="options">
      <div className="container">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="plus-circle" /> {U.options.eyebrow}</span>
          <h2 className="section-title">{U.options.title}</h2>
          <p className="lead">{U.options.lead}</p>
        </div>

        <div className="options-grid">
          {list.map((o, i) => (
            <article className={"option-card reveal" + (added[i] ? " added" : "")} key={i}>
              <div className="option-top">
                <span className="opt-ico"><Icon name={o.icon} /></span>
                {/* 👉 Prix de l'option (data.js) */}
                <span className="opt-price">{o.price}</span>
              </div>
              <span className="opt-label">{o.label}</span>
              <p className="opt-desc">{o.desc}</p>
              <button className={"opt-add" + (added[i] ? " added" : "")} onClick={() => add(o.label, i)}>
                {added[i]
                  ? <><Icon name="check" /> {U.options.added}</>
                  : <><Icon name="plus" /> {U.options.add}</>}
              </button>
            </article>
          ))}
        </div>
        <p className="form-hint" style={{ marginTop: "var(--space-8)" }}>
          {U.options.note}
        </p>
      </div>
    </section>
  );
}

function Packs() {
  const list = window.KN.packs;
  const U = window.KN.ui;
  return (
    <section className="section section--mist" id="packs">
      <div className="container container--packs">
        <div className="section-head center reveal">
          <span className="eyebrow"><Icon name="layers" /> {U.packs.eyebrow}</span>
          <h2 className="section-title">{U.packs.title}</h2>
          <p className="lead">{U.packs.lead}</p>
        </div>

        <div className="packs-grid">
          {list.map((p) => (
            <article className={"pack-card reveal" + (p.featured ? " featured" : "") + (p.gold ? " gold" : "")} key={p.id}>
              {p.featured ? <span className="pack-flag">{U.packs.flagFeatured}</span> : null}
              {p.gold ? <span className="pack-flag pack-flag-gold">{U.packs.flagGold}</span> : null}
              <span className="pack-tag">{p.tag}</span>
              <h3>{p.name}</h3>
              <p className="pack-desc">{p.desc}</p>
              {/* 👉 Prix du pack (data.js) */}
              <div className="pack-price">{p.price}</div>
              <ul className="pack-list">
                {p.items.map((it, i) => (
                  <li key={i}><Icon name="check" /> {it}</li>
                ))}
              </ul>
              <button
                className={"btn btn-block " + (p.gold ? "btn-gold" : p.featured ? "btn-primary" : "btn-dark")}
                onClick={() => window.prefillBooking({ service: serviceName(PACK_IDX[p.id]), note: U.booking.lService + " : " + p.name })}
              >
                {p.cta}
              </button>
            </article>
          ))}
        </div>
        {window.KN.packsNote ? (
          <div className="packs-note reveal">
            <p className="pn-intro"><Icon name="info" /> {window.KN.packsNote.intro}</p>
            <ul className="pn-list">
              {window.KN.packsNote.items.map((it, i) => (
                <li key={i}>
                  <span className="pn-label"><Icon name={it.icon} /> {it.label}</span>
                  <span className="pn-price">{it.price}</span>
                </li>
              ))}
            </ul>
            <p className="pn-outro">{window.KN.packsNote.outro}</p>
          </div>
        ) : null}

        {window.KN.vehicleSupplements ? (
          <div className="veh-supp reveal">
            <p className="vs-intro"><Icon name="car" /> {window.KN.vehicleSupplements.intro}</p>
            <div className="vs-grid">
              {window.KN.vehicleSupplements.items.map((it, i) => (
                <div className="vs-item" key={i}>
                  <span className="vs-ico"><Icon name={it.icon} /></span>
                  <span className="vs-label">{it.label}</span>
                  <span className="vs-price">{it.price}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

Object.assign(window, { Services, Options, Packs });
