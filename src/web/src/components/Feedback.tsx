import { useEffect } from "react";
import { useStore } from "../state/StoreContext";
import { ROLES } from "../state/roles";
import type { LogEntry, Role } from "../lib/types";
import { Pill } from "./common";

/** Toasts with Undo. Each one clears itself after five seconds. */
export function Toasts() {
  const { state, dispatch } = useStore();

  useEffect(() => {
    const timers = state.toasts.map((t) => setTimeout(() => dispatch({ type: "dismiss", toastId: t.id }), 5000));
    return () => timers.forEach(clearTimeout);
  }, [state.toasts, dispatch]);

  return (
    <div className="toasts" aria-live="polite">
      {state.toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span>{t.message}</span>
          {t.snapshot && <button type="button" onClick={() => dispatch({ type: "undo", toastId: t.id })}>Undo</button>}
        </div>
      ))}
    </div>
  );
}

// Which kinds of activity each role may see. Clinical entries stay with doctors and admin.
const LOG_KINDS: Record<Role, LogEntry["kind"][]> = {
  doctor: ["record", "chart", "meeting", "patient", "billing"],
  admin: ["record", "chart", "meeting", "patient", "billing"],
  receptionist: ["patient"],
  pharmacist: ["patient"],
  billing: ["billing"],
};

/** Activity log across the bottom of the workspace */
export function ActivityLog() {
  const { state, dispatch } = useStore();
  const allowed = LOG_KINDS[state.role];
  const rows = state.log.filter((l) => allowed.includes(l.kind) && (state.logFilter === "all" || l.kind === state.logFilter));
  return (
    <section className="log" aria-labelledby="log-h">
      <div className="log-head">
        <h2 id="log-h">Activity</h2>
        <div className="spacer" />
        <select id="log-filter" className="select" aria-label="Filter activity" value={state.logFilter} onChange={(e) => dispatch({ type: "logFilter", value: e.target.value })}>
          <option value="all">All events</option>
          <option value="record">Records</option>
          <option value="chart">Work chart</option>
          <option value="meeting">Meetings</option>
          <option value="patient">Patients and bookings</option>
          <option value="billing">Billing</option>
        </select>
      </div>
      <div className="log-table">
        <table>
          <thead>
            <tr><th>Time</th><th>Who</th><th>Event</th><th>Detail</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td className="num">{l.t}</td>
                <td>{l.who}</td>
                <td>{l.event}</td>
                <td>{l.detail}</td>
                <td><Pill className={l.cls}>{l.status}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Doctor notification panel: meeting requests, one at a time, with Accept and Reject */
export function NotificationPanel() {
  const { state, dispatch } = useStore();
  if (!ROLES[state.role].bell || !state.notifOpen) return null;
  const pending = state.meetings.filter((m) => m.state === "pending");
  const m = pending[0];

  return (
    <div className="req-pop" role="region" aria-label="Notifications">
      {!m && <div className="muted" style={{ fontSize: 13 }}>No new requests.</div>}
      {m && (
        <>
          <span className="label-small" style={{ margin: 0 }}>
            Meeting request{pending.length > 1 ? ` · 1 of ${pending.length}` : ""}
          </span>
          <strong>{m.title}</strong>
          <div className="muted" style={{ fontSize: 12 }}>From {m.from} · {m.start}, {m.mins} min</div>
          <div className="actions">
            <button className="btn sm primary" onClick={() => dispatch({ type: "decideMeeting", id: m.id, state: "accepted" })}>Accept</button>
            <button className="btn sm" onClick={() => dispatch({ type: "decideMeeting", id: m.id, state: "rejected" })}>Reject</button>
          </div>
        </>
      )}
    </div>
  );
}
