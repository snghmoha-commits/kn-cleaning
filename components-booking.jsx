/* ============================================================================
   KN CLEANING — Formulaire de réservation (WhatsApp + e-mail)
   ============================================================================ */

function Booking() {
  const F = window.KN.form;
  const C = window.KN.contact;
  const U = window.KN.ui.booking;
  const empty = {
    name: "", phone: "", email: "", city: "",
    vehicle: "", service: "", condition: "", date: "", time: "", message: "",
  };
  const [form, setForm] = useState(empty);
  const [extras, setExtras] = useState([]);
  const [errors, setErrors] = useState({});
  const [prefillMsg, setPrefillMsg] = useState("");

  // Pré-remplissage depuis les CTA (services, packs, options)
  useEffect(() => {
    const handler = (e) => {
      const d = e.detail || {};
      if (d.service) setForm((p) => ({ ...p, service: d.service }));
      if (d.extra) setExtras((p) => (p.includes(d.extra) ? p : [...p, d.extra]));
      if (d.note) setPrefillMsg(d.note);
    };
    window.KNbus.addEventListener("prefill", handler);
    return () => window.KNbus.removeEventListener("prefill", handler);
  }, []);

  // Réservation en ligne : le bouton apparaît seulement quand le gérant l'a ouverte (Réglages de /gerant/)
  const [online, setOnline] = useState(false);
  useEffect(() => {
    const SB = window.KN_SUPABASE;
    if (!SB || !SB.enabled || !window.supabase) return;
    let alive = true;
    window.supabase.createClient(SB.url, SB.key, { auth: { persistSession: false } }).rpc("kn_public")
      .then(({ data }) => { if (alive && data && data.online) setOnline(true); }, () => {});
    return () => { alive = false; };
  }, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  // Jours bloqués publiés depuis l'agenda (agenda.html)
  const [dateErr, setDateErr] = useState("");
  const blockedDays = (() => {
    const c = window.KNContent && window.KNContent.readLocal();
    return (c && c.availability && c.availability.blocked) || [];
  })();
  const onDateChange = (e) => {
    const v = e.target.value;
    if (v && blockedDays.indexOf(v) !== -1) {
      setDateErr(U.errDateBlocked || "Cette date n'est pas disponible — choisissez-en une autre.");
      setForm((p) => ({ ...p, date: "" }));
      return;
    }
    setDateErr("");
    setForm((p) => ({ ...p, date: v }));
  };
  const toggleExtra = (x) =>
    setExtras((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));

  // Supplément selon la catégorie du véhicule (modifiable dans data.js)
  const VEHICLE_SUPP = { "Berline": "+10 €", "SUV": "+15 €" };
  const vehicleSupp = VEHICLE_SUPP[form.vehicle] || "";

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = U.errName;
    if (!form.phone.trim()) er.phone = U.errPhone;
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const buildMessage = () => {
    const L = [];
    L.push(U.msgIntro);
    L.push("");
    L.push(U.lName + " : " + form.name);
    L.push(U.lPhone + " : " + form.phone);
    if (form.email) L.push(U.lEmail + " : " + form.email);
    if (form.city) L.push(U.lCity + " : " + form.city);
    if (form.vehicle) L.push(U.lVehicle + " : " + form.vehicle + (vehicleSupp ? " (" + vehicleSupp + ")" : ""));
    if (form.service) L.push(U.lService + " : " + form.service);
    if (form.condition) L.push(U.lCondition + " : " + form.condition);
    if (extras.length) L.push(U.lExtras + " : " + extras.join(", "));
    if (form.date) L.push(U.lDate + " : " + form.date);
    if (form.time) L.push(U.lTime + " : " + form.time);
    if (prefillMsg) L.push(U.lNote + " : " + prefillMsg);
    if (form.message) L.push(U.lMessage + " : " + form.message);
    return L.join("\n");
  };

  // Enregistre la demande côté cloud (statut "en attente") en plus du message
  // WhatsApp / e-mail : elle apparaît dans le dashboard pour validation manuelle.
  // Best-effort — ne bloque jamais l'envoi WhatsApp / e-mail si ça échoue.
  const sendToDashboard = () => {
    if (window.KNContent && window.KNContent.submitBookingRequest) {
      window.KNContent.submitBookingRequest({ date: form.date, time: form.time, message: buildMessage() });
    }
  };

  const submitWhatsApp = () => {
    if (!validate()) { window.scrollToId("reservation"); return; }
    sendToDashboard();
    window.open(window.waLink(buildMessage()), "_blank");
  };
  const submitEmail = () => {
    if (!validate()) { window.scrollToId("reservation"); return; }
    sendToDashboard();
    window.location.href = window.mailtoLink(U.mailSubject + " " + form.name, buildMessage());
  };

  const points = U.points.map((p, i) => ({ ico: ["message-circle", "file-text", "shield-check"][i], t: p.t, s: p.s }));

  return (
    <section className="section section--mist" id="reservation">
      <div className="container">
        <div className="book-grid">
          <div className="book-aside reveal">
            <span className="eyebrow"><Icon name="calendar-check" /> {U.eyebrow}</span>
            <h2 className="section-title" style={{ marginTop: "var(--space-3)" }}>{U.title}</h2>
            <p className="lead">{U.lead}</p>
            <ul className="book-points">
              {points.map((p, i) => (
                <li key={i}>
                  <span className="bp-ico"><Icon name={p.ico} /></span>
                  <span>
                    <span className="bp-t" style={{ display: "block" }}>{p.t}</span>
                    <span className="bp-s">{p.s}</span>
                  </span>
                </li>
              ))}
            </ul>
            <a className="btn btn-wa" style={{ marginTop: "var(--space-8)" }}
               href={window.waLink(window.KN.ui.wa.header)} target="_blank" rel="noopener">
              <WhatsAppGlyph style={{ width: 18, height: 18 }} /> {U.waSide}
            </a>
          </div>

          <div className="book-card reveal">
            {online ? (
              <div className="book-online">
                <div>
                  <strong>{U.onlineTitle}</strong>
                  <span>{U.onlineText}</span>
                </div>
                <a className="btn btn-primary" href="reserver/">{U.onlineCta}</a>
              </div>
            ) : null}
            {prefillMsg ? (
              <div className="form-summary"><Icon name="check-circle" /> {prefillMsg}</div>
            ) : null}

            <div className="form-grid">
              <div className="field">
                <label>{U.fName} <span className="req">*</span></label>
                <input className={errors.name ? "invalid" : ""} value={form.name} onChange={set("name")} placeholder={U.namePlaceholder} />
                {errors.name ? <span className="err">{errors.name}</span> : null}
              </div>
              <div className="field">
                <label>{U.fPhone} <span className="req">*</span></label>
                <input className={errors.phone ? "invalid" : ""} value={form.phone} onChange={set("phone")} placeholder="+32 ..." inputMode="tel" />
                {errors.phone ? <span className="err">{errors.phone}</span> : null}
              </div>
              <div className="field">
                <label>{U.fEmail}</label>
                <input type="email" value={form.email} onChange={set("email")} placeholder="vous@email.com" />
              </div>
              <div className="field">
                <label>{U.fCity}</label>
                <input value={form.city} onChange={set("city")} placeholder={U.cityPlaceholder} />
              </div>
              <div className="field">
                <label>{U.fVehicle}</label>
                <select value={form.vehicle} onChange={set("vehicle")}>
                  <option value="">{U.select}</option>
                  {F.vehicleTypes.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                {vehicleSupp ? <span className="field-supp"><Icon name="info" /> {vehicleSupp}</span> : null}
              </div>
              <div className="field">
                <label>{U.fService}</label>
                <select value={form.service} onChange={set("service")}>
                  <option value="">{U.select}</option>
                  {F.serviceTypes.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="field full">
                <label>{U.fCondition}</label>
                <select value={form.condition} onChange={set("condition")}>
                  <option value="">{U.select}</option>
                  {F.conditions.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="field full">
                <label>{U.fExtras}</label>
                <div className="chip-group">
                  {F.extras.map((x) => (
                    <span className="chip-check" key={x}>
                      <input type="checkbox" id={"ex-" + x} checked={extras.includes(x)} onChange={() => toggleExtra(x)} />
                      <label htmlFor={"ex-" + x}><Icon name="check" /> {x}</label>
                    </span>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>{U.fDate}</label>
                <input type="date" value={form.date} min={new Date().toISOString().slice(0,10)} onChange={onDateChange} className={dateErr ? "invalid" : ""} />
                {dateErr ? <span className="err">{dateErr}</span> : null}
              </div>
              <div className="field">
                <label>{U.fTime}</label>
                <input type="time" value={form.time} onChange={set("time")} />
              </div>
              <div className="field full">
                <label>{U.fMessage}</label>
                <textarea value={form.message} onChange={set("message")} placeholder={U.messagePlaceholder}></textarea>
              </div>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" onClick={submitEmail}>
                <Icon name="send" /> {U.submitEmail}
              </button>
              <button className="btn btn-wa" onClick={submitWhatsApp}>
                <WhatsAppGlyph style={{ width: 18, height: 18 }} /> {U.submitWa}
              </button>
            </div>
            <p className="form-hint">
              {U.hint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Booking });
