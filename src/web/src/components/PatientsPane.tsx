import { useEffect, useRef } from "react";
import { useSimulatedLoading } from "../lib/useSimulatedLoading";
import { useStore } from "../state/StoreContext";
import { PaneSpinner } from "./common";
import { ROLES } from "../state/roles";
import { doctorName, visiblePatients } from "../state/store";
import type { PatientStatus } from "../lib/types";

const FILTERS: { value: PatientStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "waiting", label: "Waiting" },
  { value: "with", label: "With doctor" },
  { value: "done", label: "Done" },
];

export function PatientsPane() {
  const { state, dispatch } = useStore();
  const searchRef = useRef<HTMLInputElement>(null);
  const cfg = ROLES[state.role];
  const loading = useSimulatedLoading(state.role);

  // Ctrl+K focuses the search box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  // Matches name, patient ID, or phone. Phone matching ignores spaces and dashes.
  const q = state.search.trim().toLowerCase();
  const qDigits = q.replace(/\D/g, "");
  const matches = (p: (typeof state.patients)[number]) =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.id.toLowerCase().includes(q) ||
    (qDigits.length > 0 && p.phone.replace(/\D/g, "").includes(qDigits));
  const rows = visiblePatients(state).filter(
    (p) => (state.statusFilter === "all" || p.status === state.statusFilter) && matches(p),
  );

  return (
    <section className="pane" aria-labelledby="left-h">
      <div className="pane-head">
        <div className="row-between">
          <div>
            <h2 id="left-h">Patients</h2>
            <span className="muted" style={{ fontSize: 12 }}>{state.role === "doctor" ? "My patients" : "All patients"}</span>
          </div>
          {cfg.newPatient && (
            <button className="btn sm primary" onClick={() => dispatch({ type: "dialog", dialog: { kind: "patient" } })}>
              + New patient
            </button>
          )}
        </div>
        <input
          ref={searchRef}
          className="input"
          type="search"
          placeholder="Search by name, ID or phone"
          aria-label="Search patients"
          autoComplete="off"
          style={{ width: "100%" }}
          value={state.search}
          onChange={(e) => dispatch({ type: "search", value: e.target.value })}
        />
        <div className="chips" role="group" aria-label="Patient status">
          {FILTERS.map((f) => (
            <button key={f.value} className="chip" aria-pressed={state.statusFilter === f.value} onClick={() => dispatch({ type: "filter", status: f.value })}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="list" role="listbox" aria-label="Patients">
        {rows.length === 0 && <div className="empty">No patients match. Clear the search or the filter.</div>}
        {rows.map((p) => (
          <button
            key={p.id}
            className="item"
            role="option"
            aria-selected={p.id === state.selectedId}
            onClick={() => dispatch({ type: "select", id: p.id })}
          >
            <span className={`dot ${["waiting", "with", "done"].includes(p.status) ? p.status : ""}`} />
            <span>
              <span className="title">{p.name}</span>
              <br />
              <span className="meta">{p.id} · {doctorName(p)}</span>
            </span>
            <span className="time num">{p.start ?? "—"}</span>
          </button>
        ))}
      </div>
      {loading && <PaneSpinner />}
    </section>
  );
}
