import { dayLabel } from "../lib/time";
import { useStore } from "../state/StoreContext";
import { STATUS_LABEL } from "../state/roles";
import { doctorName, visiblePatients } from "../state/store";
import type { RecordEntry } from "../lib/types";
import { useSimulatedLoading } from "../lib/useSimulatedLoading";
import { Empty, Pill, PaneSpinner } from "./common";

/** Doctor and admin: the full patient record, newest entries first, grouped by date */
export function RecordPanel() {
  const { state, dispatch } = useStore();
  const patient = state.patients.find((p) => p.id === state.selectedId);
  const canSee = patient && visiblePatients(state).includes(patient);
  const isDoctor = state.role === "doctor";
  const loading = useSimulatedLoading(`${state.role}|${state.selectedId}`);

  return (
    <section className="pane" aria-labelledby="rec-h">
      <div className="pane-head">
        <div className="row-between">
          <h2 id="rec-h">Patient record</h2>
          {canSee && patient && <Pill className={patient.status}>{STATUS_LABEL[patient.status]}</Pill>}
        </div>
      </div>
      {!canSee || !patient ? (
        <div className="record">
          <Empty>Select a patient to see the full record and add entries.</Empty>
        </div>
      ) : (
        <div className="record">
          <div>
            <h1>{patient.name}</h1>
            <div className="muted num" style={{ fontSize: 13 }}>{patient.id} · {patient.age} years · {doctorName(patient)}</div>
          </div>
          <dl className="kv" style={{ margin: 0 }}>
            <div><dt>Phone</dt><dd className="num">{patient.phone}</dd></div>
            <div><dt>Allergies</dt><dd>{patient.allergy}</dd></div>
            <div><dt>Appointment</dt><dd className="num">{patient.start ?? "None"}</dd></div>
            <div><dt>Status</dt><dd>{STATUS_LABEL[patient.status]}</dd></div>
          </dl>
          <div className="actions">
            <button className="btn primary" onClick={() => dispatch({ type: "dialog", dialog: { kind: "record", patientId: patient.id } })}>
              + Add entry
            </button>
            {isDoctor && patient.status === "waiting" && (
              <button className="btn" onClick={() => dispatch({ type: "visitDone", patientId: patient.id })}>Mark visit done</button>
            )}
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: -4 }}>Timeline, newest first</div>
          <Timeline entries={patient.records} />
        </div>
      )}
      {loading && <PaneSpinner />}
    </section>
  );
}

function Timeline({ entries }: { entries: RecordEntry[] }) {
  if (entries.length === 0) return <Empty>No entries yet. Add the first report or prescription.</Empty>;
  const byDate = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const dates = [...new Set(byDate.map((e) => e.date))];
  return (
    <>
      {dates.map((date) => (
        <div className="day" key={date}>
          <div className="day-head">{dayLabel(date)}</div>
          {byDate.filter((e) => e.date === date).map((e) => (
            <div className="entry" key={e.id}>
              <div className="top">
                <strong>{e.title}</strong>
                <Pill className="info">{e.cat}</Pill>
              </div>
              <p>{e.detail}</p>
              <div className="by">Added by {e.by}</div>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
