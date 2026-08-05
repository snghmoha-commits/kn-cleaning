/* ============================================================================
   KN CLEANING — ADMIN · Calendrier (/admin/calendrier)
   Vues jour / semaine / mois · filtres · détail RDV · création au clic
   ============================================================================ */
function CalendarPage({ openBooking }) {
  const R = window.KNRepo, D = window.KNDate;
  const [view, setView] = useState("week");
  const [cursor, setCursor] = useState(new Date());
  const [fStatus, setFStatus] = useState("");
  const [fService, setFService] = useState("");
  const [detail, setDetail] = useState(null);
  const [blockDate, setBlockDate] = useState(null);

  const bookings = useRepoData(() => R.booking.all());
  const blocked = useRepoData(() => R.availability.all());
  const services = R.service.all();

  const match = (b) => (!fStatus || b.status === fStatus) && (!fService || b.serviceId === fService);
  const dayBookings = (ymd) => bookings.filter((b) => b.date === ymd && match(b)).sort((a, c) => a.time.localeCompare(c.time));
  const dayBlocks = (ymd) => blocked.filter((s) => s.date === ymd);
  const custName = (id) => { const c = R.customer.byId(id); return c ? c.firstName + " " + c.lastName : "—"; };
  const svcName = (id) => { const s = R.service.byId(id); return s ? s.nameFr : ""; };

  const move = (dir) => {
    const d = new Date(cursor);
    if (view === "day") d.setDate(d.getDate() + dir);
    else if (view === "week") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setCursor(d);
  };

  const label = view === "month" ? (D.MONTHS_FR[cursor.getMonth()] + " " + cursor.getFullYear())
    : view === "week" ? ("Semaine du " + D.fmtDateFr(D.ymd(D.startOfWeek(cursor))))
    : D.fmtLong(cursor);

  return (
    <div className="section-gap">
      <div className="toolbar">
        <div className="seg">
          {[["day", "Jour"], ["week", "Semaine"], ["month", "Mois"]].map(([v, l]) => (
            <button key={v} className={view === v ? "active" : ""} onClick={() => setView(v)}>{l}</button>
          ))}
        </div>
        <button className="abtn abtn-ghost abtn-sm" onClick={() => setCursor(new Date())}>Aujourd'hui</button>
        <button className="icon-btn2" onClick={() => move(-1)}><AIcon name="chevron-left" /></button>
        <button className="icon-btn2" onClick={() => move(1)}><AIcon name="chevron-right" /></button>
        <strong style={{ fontSize: 15, textTransform: "capitalize" }}>{label}</strong>
        <div style={{ flex: 1 }}></div>
        <select className="filter-sel" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">Tous statuts</option>
          {Object.keys(window.KNADMIN_STATUS).map((k) => <option key={k} value={k}>{window.KNADMIN_STATUS[k].fr}</option>)}
        </select>
        <select className="filter-sel" value={fService} onChange={(e) => setFService(e.target.value)}>
          <option value="">Tous services</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.nameFr}</option>)}
        </select>
      </div>

      <div className="acard acard-pad">
        {view === "month" ? <MonthView cursor={cursor} dayBookings={dayBookings} dayBlocks={dayBlocks} custName={custName} onEvent={setDetail} onDay={(ymd) => { setCursor(D.parseYmd(ymd)); setView("day"); }} /> : null}
        {view === "week" ? <WeekView cursor={cursor} dayBookings={dayBookings} dayBlocks={dayBlocks} custName={custName} onEvent={setDetail} onSlot={(ymd, time) => openBooking({ date: ymd, time })} /> : null}
        {view === "day" ? <DayView cursor={cursor} dayBookings={dayBookings} dayBlocks={dayBlocks} custName={custName} svcName={svcName} onEvent={setDetail} onSlot={(ymd, time) => openBooking({ date: ymd, time })} onBlock={(ymd) => setBlockDate(ymd)} /> : null}
      </div>

      {detail ? <BookingDetailModal booking={detail} onClose={() => setDetail(null)} onEdit={(b) => { setDetail(null); openBooking(b); }} /> : null}
      {blockDate ? <BlockSlotModal defaultDate={blockDate} onClose={() => setBlockDate(null)} /> : null}
    </div>
  );
}

function MonthView({ cursor, dayBookings, dayBlocks, custName, onEvent, onDay }) {
  const D = window.KNDate;
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const startMon = (first.getDay() + 6) % 7;
  const gridStart = D.addDays(first, -startMon);
  const todayY = D.todayYmd();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = D.addDays(gridStart, i);
    const ymd = D.ymd(d);
    const evs = dayBookings(ymd);
    const blk = dayBlocks(ymd);
    cells.push(
      <div key={i} className={"cal-cell" + (d.getMonth() !== cursor.getMonth() ? " other" : "") + (ymd === todayY ? " today" : "") + (blk.some((b) => b.allDay) ? " blocked-day" : "")}
        onClick={() => onDay(ymd)}>
        <span className="cal-num">{d.getDate()}</span>
        {evs.slice(0, 3).map((b) => (
          <div key={b.id} className={"cal-ev ev-" + b.status} onClick={(e) => { e.stopPropagation(); onEvent(b); }}>{b.time} {custName(b.customerId)}</div>
        ))}
        {evs.length > 3 ? <span className="cal-more">+{evs.length - 3} autres</span> : null}
      </div>
    );
  }
  return (
    <div className="cal-grid-month">
      {D.DAYS_SHORT.slice(1).concat(D.DAYS_SHORT[0]).map((d) => <div key={d} className="cal-dow">{d}</div>)}
      {cells}
    </div>
  );
}

function WeekView({ cursor, dayBookings, dayBlocks, custName, onEvent, onSlot }) {
  const D = window.KNDate;
  const start = D.startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => D.addDays(start, i));
  const hours = Array.from({ length: 12 }, (_, i) => 8 + i); // 8h → 19h
  const todayY = D.todayYmd();
  return (
    <div className="table-wrap">
      <div className="cal-week" style={{ minWidth: 680 }}>
        <div className="cal-wh"></div>
        {days.map((d) => (
          <div key={d} className={"cal-wh" + (D.ymd(d) === todayY ? " today" : "")}>{D.DAYS_SHORT[d.getDay()]}<small>{d.getDate()}/{d.getMonth() + 1}</small></div>
        ))}
        {hours.map((h) => (
          <React.Fragment key={h}>
            <div className="cal-hourlabel">{D.pad(h)}:00</div>
            {days.map((d) => {
              const ymd = D.ymd(d);
              const evs = dayBookings(ymd).filter((b) => parseInt(b.time) === h);
              const blk = dayBlocks(ymd).some((s) => s.allDay || (s.start && parseInt(s.start) <= h && parseInt(s.end) > h));
              return (
                <div key={ymd + h} className="cal-slot" style={blk ? { background: "repeating-linear-gradient(45deg,var(--danger-bg) 0 6px,#fff 6px 12px)" } : null}
                  onClick={() => onSlot(ymd, D.pad(h) + ":00")}>
                  {evs.map((b) => <div key={b.id} className={"cal-wev ev-" + b.status} onClick={(e) => { e.stopPropagation(); onEvent(b); }}>{b.time} {custName(b.customerId)}</div>)}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function DayView({ cursor, dayBookings, dayBlocks, custName, svcName, onEvent, onSlot, onBlock }) {
  const D = window.KNDate;
  const ymd = D.ymd(cursor);
  const evs = dayBookings(ymd);
  const blocks = dayBlocks(ymd);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button className="abtn abtn-ghost abtn-sm" onClick={() => onBlock(ymd)}><AIcon name="lock" /> Bloquer un créneau ce jour</button>
      </div>
      {blocks.length ? blocks.map((s) => (
        <div key={s.id} className="form-alert warn" style={{ marginBottom: 8 }}>
          <AIcon name="lock" /> Bloqué {s.allDay ? "toute la journée" : "de " + s.start + " à " + s.end}{s.reason ? " · " + s.reason : ""}
        </div>
      )) : null}
      {evs.length ? (
        <div className="cal-day-list">
          {evs.map((b) => (
            <div className="list-row" key={b.id} style={{ cursor: "pointer" }} onClick={() => onEvent(b)}>
              <span className="list-time">{b.time}</span>
              <div className="list-main">
                <div className="lm-t">{custName(b.customerId)}</div>
                <div className="lm-s">{svcName(b.serviceId)} · {b.duration} min · {D.euro(b.price)}</div>
              </div>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      ) : <Empty icon="calendar" text="Aucun rendez-vous ce jour" hint="Cliquez sur « Nouveau rendez-vous » pour en ajouter un." />}
    </div>
  );
}

Object.assign(window, { CalendarPage });
