/* ============================================================================
   KN CLEANING — DASHBOARD · Module Tâches (professionnel)
   créer · modifier · supprimer · priorité · employé · date · terminé
   ============================================================================ */

/* ---- Dépôt Tâches (localStorage, réutilise le bus KNRepo) ---- */
(function () {
  const S = window.KNStore, R = window.KNRepo;
  const KEY = S.NS + ".tasks";
  const EKEY = S.NS + ".employees";
  const DEFAULT_EMP = ["Karim", "Sofiane", "Équipe"];
  function all() { return S.read(KEY, []); }
  const taskRepo = {
    all, byId(id) { return all().find((t) => t.id === id) || null; },
    where(p) { return all().filter(p); },
    create(o) { const l = all(); const it = Object.assign({ id: S.uid("tsk"), createdAt: Date.now(), done: false }, o); l.push(it); S.write(KEY, l); R.emit(); return it; },
    update(id, patch) { const l = all(); const i = l.findIndex((x) => x.id === id); if (i < 0) return null; l[i] = Object.assign({}, l[i], patch); S.write(KEY, l); R.emit(); return l[i]; },
    remove(id) { S.write(KEY, all().filter((x) => x.id !== id)); R.emit(); },
  };
  const employees = {
    all() { return S.read(EKEY, DEFAULT_EMP); },
    add(name) { const l = employees.all(); if (name && !l.includes(name)) { l.push(name); S.write(EKEY, l); R.emit(); } },
  };
  // Quelques tâches de démo au premier lancement
  if (!S.read(S.NS + ".tasks_seeded", false)) {
    const D = window.KNDate;
    taskRepo.create({ title: "Rappeler client pour confirmer le rendez-vous", priority: "haute", assignee: "Karim", due: D.todayYmd(), demo: true });
    taskRepo.create({ title: "Commander produit de polissage", priority: "normale", assignee: "Sofiane", due: D.ymd(D.addDays(new Date(), 2)), demo: true });
    taskRepo.create({ title: "Nettoyer et ranger le local", priority: "basse", assignee: "Équipe", due: D.ymd(D.addDays(new Date(), 1)), done: true, demo: true });
    taskRepo.create({ title: "Relancer paiement en attente", priority: "urgente", assignee: "Karim", due: D.ymd(D.addDays(new Date(), -1)), demo: true });
    S.write(S.NS + ".tasks_seeded", true); R.emit();
  }
  window.KNTasks = { repo: taskRepo, employees };
})();

const PRIORITIES = {
  urgente: { label: "Urgente", cls: "pr-urgent", rank: 0 },
  haute:   { label: "Haute",   cls: "pr-high",   rank: 1 },
  normale: { label: "Normale", cls: "pr-normal", rank: 2 },
  basse:   { label: "Basse",   cls: "pr-low",    rank: 3 },
};

/* ---- Modale créer / modifier ---- */
function DTaskModal({ initial, onClose }) {
  const T = window.KNTasks, D = window.KNDate;
  const editing = initial && initial.id;
  const emps = T.employees.all();
  const [form, setForm] = useState({
    title: (initial && initial.title) || "",
    priority: (initial && initial.priority) || "normale",
    assignee: (initial && initial.assignee) || (emps[0] || ""),
    due: (initial && initial.due) || D.todayYmd(),
    notes: (initial && initial.notes) || "",
  });
  const [err, setErr] = useState({});
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const save = () => {
    const e = {}; if (!form.title.trim()) e.title = "Titre requis"; setErr(e); if (Object.keys(e).length) return;
    if (editing) { T.repo.update(initial.id, form); dToast("Tâche modifiée"); }
    else { T.repo.create(form); dToast("Tâche créée"); }
    onClose();
  };
  return (
    <DModal title={editing ? "Modifier la tâche" : "Nouvelle tâche"} onClose={onClose}
      footer={<><button className="dbtn dbtn-ghost" onClick={onClose}>Annuler</button><button className="dbtn dbtn-primary" onClick={save}><DIcon name="check" /> Enregistrer</button></>}>
      <DField label="Titre de la tâche" required error={err.title}><DText value={form.title} onChange={(v) => set("title", v)} placeholder="Ex. Rappeler un client" /></DField>
      <div className="dfrow">
        <DField label="Priorité"><DSelect value={form.priority} onChange={(v) => set("priority", v)} options={Object.keys(PRIORITIES).map((k) => ({ value: k, label: PRIORITIES[k].label }))} /></DField>
        <DField label="Employé"><DSelect value={form.assignee} onChange={(v) => set("assignee", v)} options={emps} placeholder={emps.length ? null : "—"} /></DField>
      </div>
      <DField label="Échéance"><DText type="date" value={form.due} onChange={(v) => set("due", v)} /></DField>
      <DField label="Notes"><textarea value={form.notes} onChange={(e) => set("notes", e.target.value)}></textarea></DField>
    </DModal>
  );
}

/* ---- Page Tâches ---- */
function TasksPage() {
  const T = window.KNTasks, D = window.KNDate;
  const [confirm, confirmNode] = useDConfirm();
  const tasks = useRepoData(() => T.repo.all());
  const emps = T.employees.all();
  const [q, setQ] = useState(""); const [fPrio, setFPrio] = useState(""); const [fEmp, setFEmp] = useState(""); const [fState, setFState] = useState("todo");
  const [modal, setModal] = useState(null);

  const rows = useMemo(() => {
    let list = tasks.filter((t) => {
      if (fState === "todo" && t.done) return false;
      if (fState === "done" && !t.done) return false;
      if (fPrio && t.priority !== fPrio) return false;
      if (fEmp && t.assignee !== fEmp) return false;
      if (q && !((t.title + " " + (t.assignee || "")).toLowerCase().includes(q.toLowerCase()))) return false;
      return true;
    });
    list.sort((a, b) => (a.done - b.done) || (PRIORITIES[a.priority].rank - PRIORITIES[b.priority].rank) || ((a.due || "").localeCompare(b.due || "")));
    return list;
  }, [tasks, q, fPrio, fEmp, fState]);

  const toggle = (t) => { T.repo.update(t.id, { done: !t.done }); };
  const del = async (t) => { if (await confirm({ title: "Supprimer", message: "Supprimer la tâche « " + t.title + " » ?", danger: true, confirmLabel: "Supprimer" })) { T.repo.remove(t.id); dToast("Tâche supprimée"); } };
  const todo = tasks.filter((t) => !t.done).length;
  const overdue = tasks.filter((t) => !t.done && t.due && t.due < D.todayYmd()).length;

  return (
    <div className="dpage dgap">
      <div className="dstat-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="dstat"><div className="dstat-top"><span className="dstat-ico"><DIcon name="list-todo" /></span></div><div className="dstat-val" style={{ color: "var(--ink-900)" }}>{todo}</div><div className="dstat-label">À faire</div></div>
        <div className="dstat"><div className="dstat-top"><span className="dstat-ico amber"><DIcon name="alarm-clock" /></span></div><div className="dstat-val" style={{ color: "var(--ink-900)" }}>{overdue}</div><div className="dstat-label">En retard</div></div>
        <div className="dstat"><div className="dstat-top"><span className="dstat-ico green"><DIcon name="check-circle-2" /></span></div><div className="dstat-val" style={{ color: "var(--ink-900)" }}>{tasks.filter((t) => t.done).length}</div><div className="dstat-label">Terminées</div></div>
      </div>

      <div className="dtoolbar">
        <div className="dseg"><button className={fState === "todo" ? "active" : ""} onClick={() => setFState("todo")}>À faire</button><button className={fState === "done" ? "active" : ""} onClick={() => setFState("done")}>Terminées</button><button className={fState === "all" ? "active" : ""} onClick={() => setFState("all")}>Toutes</button></div>
        <div className="dsearch"><DIcon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une tâche…" /></div>
        <select className="dfilter" value={fPrio} onChange={(e) => setFPrio(e.target.value)}><option value="">Priorité</option>{Object.keys(PRIORITIES).map((k) => <option key={k} value={k}>{PRIORITIES[k].label}</option>)}</select>
        <select className="dfilter" value={fEmp} onChange={(e) => setFEmp(e.target.value)}><option value="">Employé</option>{emps.map((e) => <option key={e} value={e}>{e}</option>)}</select>
        <button className="dbtn dbtn-primary" onClick={() => setModal({ initial: null })}><DIcon name="plus" /> Nouvelle tâche</button>
      </div>

      <div className="dcard dcard-hover">
        {rows.length ? (
          <div style={{ padding: "6px 4px" }}>
            {rows.map((t) => {
              const late = !t.done && t.due && t.due < D.todayYmd();
              return (
                <div className="dtask" key={t.id}>
                  <button className={"dcheck" + (t.done ? " on" : "")} onClick={() => toggle(t)} aria-label="Terminé">{t.done ? <DIcon name="check" /> : null}</button>
                  <div className="dtask-main">
                    <div className={"dtask-title" + (t.done ? " done" : "")}>{t.title}</div>
                    <div className="dtask-meta">
                      <span className={"dprio " + PRIORITIES[t.priority].cls}>{PRIORITIES[t.priority].label}</span>
                      {t.assignee ? <span className="dtask-chip"><DIcon name="user" /> {t.assignee}</span> : null}
                      {t.due ? <span className={"dtask-chip" + (late ? " late" : "")}><DIcon name="calendar" /> {D.fmtDateFr(t.due)}{late ? " · en retard" : ""}</span> : null}
                    </div>
                  </div>
                  <div className="drow-actions">
                    <button className="icon-btn3" title="Modifier" onClick={() => setModal({ initial: t })}><DIcon name="pencil" /></button>
                    <button className="icon-btn3" title="Supprimer" onClick={() => del(t)}><DIcon name="trash-2" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : <DEmpty icon="check-square" text="Aucune tâche" hint="Créez votre première tâche." />}
      </div>

      {modal ? <DTaskModal initial={modal.initial} onClose={() => setModal(null)} /> : null}
      {confirmNode}
    </div>
  );
}

Object.assign(window, { TasksPage, DTaskModal, PRIORITIES });
