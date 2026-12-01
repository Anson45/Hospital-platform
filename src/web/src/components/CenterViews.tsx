import { DEPTS, DOCTORS, dayLabel, money } from "../lib/time";
import { useSimulatedLoading } from "../lib/useSimulatedLoading";
import { useStore } from "../state/StoreContext";
import { VIEW_LABEL } from "../state/roles";
import { freeSlots } from "../state/store";
import { PaneSpinner, Pill } from "./common";

/** Receptionist: each doctor's free times, tap one to book */
export function DoctorsPane() {
  const { state, dispatch } = useStore();
  const loading = useSimulatedLoading(`doctors|${state.role}`);
  return (
    <section className="pane chart-pane" aria-labelledby="docs-h">
      <div className="canvas-head">
        <div className="title">
          <h2 id="docs-h">{VIEW_LABEL.doctors}</h2>
          <div className="sub">Tap a free time to book an appointment</div>
        </div>
        <button className="btn primary" onClick={() => dispatch({ type: "dialog", dialog: { kind: "appointment" } })}>
          + New appointment
        </button>
      </div>
      <div className="canvas plain">
        <div className="doc-list">
          {DOCTORS.map((name, d) => {
            const booked = state.patients.filter((p) => p.doc === d && p.start).length;
            const free = freeSlots(state, d);
            return (
              <div className="doc-card" key={name}>
                <div className="row-between">
                  <div>
                    <strong>{name}</strong>
                    <div className="muted" style={{ fontSize: 12 }}>{DEPTS[d]} · {booked} booked today</div>
                  </div>
                  <Pill className={free.length ? "done" : "waiting"}>{free.length ? `${free.length} free` : "Full"}</Pill>
                </div>
                <div className="slot-grid">
                  {free.length === 0 && <span className="muted" style={{ fontSize: 12 }}>No free time today</span>}
                  {free.map((t) => (
                    <button
                      key={t}
                      className="slot-btn"
                      onClick={() => dispatch({ type: "dialog", dialog: { kind: "appointment", doc: d, time: t } })}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {loading && <PaneSpinner />}
    </section>
  );
}

/** Pharmacist and admin: medicine stock, and X-ray or CT requests from doctors */
export function PharmacyPane() {
  const { state, dispatch } = useStore();
  const loading = useSimulatedLoading(`pharmacy|${state.role}`);
  const name = (pid: string) => state.patients.find((p) => p.id === pid)?.name ?? pid;
  return (
    <section className="pane" aria-labelledby="ph-h">
      <div className="canvas-head">
        <div className="title">
          <h2 id="ph-h">{VIEW_LABEL.pharmacy}</h2>
          <div className="sub">Medicine stock and X-ray or CT requests from doctors</div>
        </div>
      </div>
      <div className="canvas plain">
        <div className="section-title">Medicine stock</div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th className="r">Quantity</th><th>Status</th></tr>
            </thead>
            <tbody>
              {state.stock.map((s) => (
                <tr key={s.batch}>
                  <td><strong>{s.name}</strong></td>
                  <td className="num muted">{s.batch}</td>
                  <td className="num">{dayLabel(s.exp)}</td>
                  <td className="r num">{s.qty}</td>
                  <td><Pill className={s.low ? "low" : "ok"}>{s.low ? "Low stock" : "In stock"}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-title" style={{ marginTop: 16 }}>X-ray and CT requests</div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Patient</th><th>Request</th><th>From</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {state.imaging.map((r) => (
                <tr key={r.id}>
                  <td>{name(r.pid)}</td>
                  <td>{r.type}</td>
                  <td>{DOCTORS[r.from]}</td>
                  <td><Pill className={r.status === "done" ? "done" : "requested"}>{r.status === "done" ? "Done" : "Requested"}</Pill></td>
                  <td className="r">
                    {r.status !== "done" && (
                      <button className="btn sm" onClick={() => dispatch({ type: "imagingDone", id: r.id })}>Mark done</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {loading && <PaneSpinner />}
    </section>
  );
}

/** Billing: charges by patient. Mark paid when settled. */
export function BillingPane() {
  const { state, dispatch } = useStore();
  const loading = useSimulatedLoading(`billing|${state.role}`);
  const name = (pid: string) => state.patients.find((p) => p.id === pid)?.name ?? pid;
  const unpaid = state.charges.filter((c) => c.status === "Unpaid").reduce((sum, c) => sum + c.amount, 0);
  return (
    <section className="pane" aria-labelledby="bill-h">
      <div className="canvas-head">
        <div className="title">
          <h2 id="bill-h">{VIEW_LABEL.billing}</h2>
          <div className="sub">Charges by patient. Mark paid when settled.</div>
        </div>
      </div>
      <div className="canvas plain">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Date</th><th>Patient</th><th>Charge</th><th className="r">Amount</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {state.charges.map((c) => (
                <tr key={c.id}>
                  <td className="num">{dayLabel(c.date)}</td>
                  <td>{name(c.pid)}</td>
                  <td>{c.item}</td>
                  <td className="r num">{money(c.amount)}</td>
                  <td><Pill className={c.status === "Paid" ? "paid" : "unpaid"}>{c.status}</Pill></td>
                  <td className="r">
                    {c.status === "Unpaid" && <button className="btn sm" onClick={() => dispatch({ type: "payCharge", id: c.id })}>Mark paid</button>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={3}>Total unpaid</td><td className="r num">{money(unpaid)}</td><td colSpan={2} /></tr>
            </tfoot>
          </table>
        </div>
      </div>
      {loading && <PaneSpinner />}
    </section>
  );
}
