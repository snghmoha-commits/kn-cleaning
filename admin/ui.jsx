/* ============================================================================
   KN CLEANING — ADMIN · UI partagée (Icon, Modal, Toast, champs, badges)
   ============================================================================ */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

function AIcon({ name, className }) { return <i data-lucide={name} className={className}></i>; }

function refreshAdminIcons() {
  if (window.lucide && window.lucide.createIcons) { try { window.lucide.createIcons(); } catch (e) {} }
}

/* ---- Toasts (via évènement global) ---- */
function toast(msg, type) {
  window.dispatchEvent(new CustomEvent("kn-toast", { detail: { msg, type: type || "ok" } }));
}
function ToastHost() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const on = (e) => {
      const id = Date.now() + Math.random();
      setItems((p) => [...p, { id, ...e.detail }]);
      setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 2800);
    };
    window.addEventListener("kn-toast", on);
    return () => window.removeEventListener("kn-toast", on);
  }, []);
  useEffect(refreshAdminIcons);
  return (
    <div className="toast-stack">
      {items.map((t) => (
        <div key={t.id} className={"toast2 " + (t.type === "err" ? "err" : "ok")}>
          <AIcon name={t.type === "err" ? "alert-circle" : "check-circle"} /> {t.msg}
        </div>
      ))}
    </div>
  );
}

/* ---- Modale ---- */
function Modal({ title, onClose, children, footer, large }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  useEffect(refreshAdminIcons);
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={"modal" + (large ? " modal-lg" : "")} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn2" onClick={onClose} aria-label="Fermer"><AIcon name="x" /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

/* ---- Confirmation ---- */
function useConfirm() {
  const [state, setState] = useState(null);
  const confirm = useCallback((opts) => new Promise((resolve) => {
    setState({ ...opts, resolve });
  }), []);
  const node = state ? (
    <Modal title={state.title || "Confirmer"} onClose={() => { state.resolve(false); setState(null); }}
      footer={<>
        <button className="abtn abtn-ghost" onClick={() => { state.resolve(false); setState(null); }}>Annuler</button>
        <button className={"abtn " + (state.danger ? "abtn-danger" : "abtn-primary")} onClick={() => { state.resolve(true); setState(null); }}>{state.confirmLabel || "Confirmer"}</button>
      </>}>
      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: "var(--ink-700)" }}>{state.message}</p>
    </Modal>
  ) : null;
  return [confirm, node];
}

/* ---- Champs contrôlés ---- */
function Field({ label, required, error, children, full }) {
  return (
    <div className={"afield" + (full ? " full" : "")}>
      {label ? <label>{label}{required ? <span className="req"> *</span> : null}</label> : null}
      {children}
      {error ? <span className="err">{error}</span> : null}
    </div>
  );
}
function TextInput({ value, onChange, error, ...rest }) {
  return <input className={error ? "bad" : ""} value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)} {...rest} />;
}
function Select({ value, onChange, error, options, placeholder, ...rest }) {
  return (
    <select className={error ? "bad" : ""} value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {placeholder != null ? <option value="">{placeholder}</option> : null}
      {options.map((o) => typeof o === "string"
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/* ---- Badge de statut ---- */
function StatusBadge({ status }) {
  const s = window.KNADMIN_STATUS[status] || { fr: status, cls: "badge-soft" };
  return <span className={"badge " + s.cls}>{s.fr}</span>;
}
function PayBadge({ booking }) {
  const paid = window.KNCalc.paidForBooking(booking.id);
  const price = Number(booking.price) || 0;
  let cls = "pay-none", label = "Non payé";
  if (paid >= price && price > 0) { cls = "pay-full"; label = "Payé"; }
  else if (paid > 0) { cls = "pay-partial"; label = "Acompte"; }
  if (booking.status === "cancelled" || booking.status === "no_show") { cls = "pay-none"; label = "—"; }
  return <span className={"pay-badge " + cls}>{label}</span>;
}

/* ---- Carte statistique ---- */
function StatCard({ icon, tone, value, label, sub }) {
  return (
    <div className="stat-card">
      <div className={"stat-ico " + (tone || "")}><AIcon name={icon} /></div>
      <div className="stat-val">{value}</div>
      <div className="stat-label">{label}</div>
      {sub ? <div className="stat-sub">{sub}</div> : null}
    </div>
  );
}

/* ---- État vide ---- */
function Empty({ icon, text, hint }) {
  return (
    <div className="empty">
      <AIcon name={icon || "inbox"} />
      <p>{text}</p>
      {hint ? <p style={{ fontSize: 13 }}>{hint}</p> : null}
    </div>
  );
}

/* ---- Hook : re-render quand les données changent ---- */
function useRepoData(compute, deps) {
  const [data, setData] = useState(compute);
  const fnRef = useRef(compute); fnRef.current = compute;
  useEffect(() => {
    const run = () => setData(() => fnRef.current());
    run();
    return window.KNRepo.onChange(run);
  }, deps || []);
  useEffect(refreshAdminIcons);
  return data;
}

/* ---- Liens WhatsApp / tel ---- */
function waLinkTo(phone, message) {
  const s = window.KNRepo.settings.get();
  let num = (phone || "").replace(/[^0-9]/g, "");
  if (num.startsWith("0")) num = "32" + num.slice(1);
  if (!num) num = s.whatsapp;
  return "https://wa.me/" + num + (message ? "?text=" + encodeURIComponent(message) : "");
}
function telLink(phone) { return "tel:" + (phone || "").replace(/\s/g, ""); }

Object.assign(window, {
  AIcon, refreshAdminIcons, toast, ToastHost, Modal, useConfirm, Field, TextInput,
  Select, StatusBadge, PayBadge, StatCard, Empty, useRepoData, waLinkTo, telLink,
});
