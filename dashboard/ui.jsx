/* ============================================================================
   KN CLEANING — DASHBOARD · UI partagée (modale, champs, toast, hooks)
   ============================================================================ */
const { useMemo, useRef, useCallback } = React;

function dToast(msg, type) { window.dispatchEvent(new CustomEvent("dtoast", { detail: { msg, type: type || "ok" } })); }
function DToastHost() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const on = (e) => { const id = Date.now() + Math.random(); setItems((p) => [...p, { id, ...e.detail }]); setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 2600); };
    window.addEventListener("dtoast", on); return () => window.removeEventListener("dtoast", on);
  }, []);
  useEffect(drawIcons);
  return <div className="dtoast-stack">{items.map((t) => <div key={t.id} className={"dtoast " + (t.type === "err" ? "err" : "ok")}><DIcon name={t.type === "err" ? "alert-circle" : "check-circle"} /> {t.msg}</div>)}</div>;
}

function DModal({ title, onClose, children, footer, large }) {
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; }; }, [onClose]);
  useEffect(drawIcons);
  return (
    <div className="dmodal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={"dmodal" + (large ? " dmodal-lg" : "")} role="dialog" aria-modal="true">
        <div className="dmodal-head"><h3>{title}</h3><button className="icon-btn3" onClick={onClose} aria-label="Fermer"><DIcon name="x" /></button></div>
        <div className="dmodal-body">{children}</div>
        {footer ? <div className="dmodal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}
function useDConfirm() {
  const [st, setSt] = useState(null);
  const confirm = useCallback((o) => new Promise((res) => setSt({ ...o, res })), []);
  const node = st ? (
    <DModal title={st.title || "Confirmer"} onClose={() => { st.res(false); setSt(null); }}
      footer={<><button className="dbtn dbtn-ghost" onClick={() => { st.res(false); setSt(null); }}>Annuler</button><button className={"dbtn " + (st.danger ? "dbtn-primary" : "dbtn-primary")} style={st.danger ? { background: "var(--danger)", boxShadow: "none" } : null} onClick={() => { st.res(true); setSt(null); }}>{st.confirmLabel || "Confirmer"}</button></>}>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "var(--ink-700)" }}>{st.message}</p>
    </DModal>
  ) : null;
  return [confirm, node];
}
function DField({ label, required, error, children }) {
  return <div className="dfield">{label ? <label>{label}{required ? <span className="req"> *</span> : null}</label> : null}{children}{error ? <span className="ferr">{error}</span> : null}</div>;
}
function DText({ value, onChange, error, ...rest }) { return <input className={error ? "bad" : ""} value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)} {...rest} />; }
function DSelect({ value, onChange, error, options, placeholder, ...rest }) {
  return <select className={error ? "bad" : ""} value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)} {...rest}>{placeholder != null ? <option value="">{placeholder}</option> : null}{options.map((o) => typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
}
function DStatusBadge({ status }) {
  const map = window.KNADMIN_STATUS[status] || { fr: status };
  const tone = { pending: "amber", confirmed: "blue", in_progress: "progress", completed: "green", cancelled: "red", no_show: "gray" }[status] || "gray";
  return <span className={"dbadge db-" + tone}>{map.fr}</span>;
}
function DPayBadge({ booking }) {
  const paid = window.KNCalc.paidForBooking(booking.id), price = Number(booking.price) || 0;
  let tone = "gray", label = "Non payé";
  if (booking.status === "cancelled" || booking.status === "no_show") { tone = "gray"; label = "—"; }
  else if (paid >= price && price > 0) { tone = "green"; label = "Payé"; }
  else if (paid > 0) { tone = "amber"; label = "Acompte"; }
  return <span className={"dbadge db-" + tone}>{label}</span>;
}
function useRepoData(compute, deps) {
  const [data, setData] = useState(compute);
  const ref = useRef(compute); ref.current = compute;
  useEffect(() => { const run = () => setData(() => ref.current()); run(); return window.KNRepo.onChange(run); }, deps || []);
  useEffect(drawIcons);
  return data;
}
function DEmpty({ icon, text, hint }) { return <div className="dempty"><DIcon name={icon || "inbox"} /><p style={{ margin: 0, fontWeight: 600 }}>{text}</p>{hint ? <p style={{ fontSize: 12.5, margin: "4px 0 0" }}>{hint}</p> : null}</div>; }

Object.assign(window, { dToast, DToastHost, DModal, useDConfirm, DField, DText, DSelect, DStatusBadge, DPayBadge, useRepoData, DEmpty });
