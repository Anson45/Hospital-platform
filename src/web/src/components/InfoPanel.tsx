import { useStore } from "../state/StoreContext";
import { STATUS_LABEL } from "../state/roles";
import { doctorName } from "../state/store";
import { useSimulatedLoading } from "../lib/useSimulatedLoading";
import { Empty, Pill, PaneSpinner } from "./common";

/** Receptionist: patient information only, with no clinical history */
export function InfoPanel() {
  const { state, dispatch } = useStore();
  const patient = state.patients.find((p) => p.id === state.selectedId);
  const loading = useSimulatedLoading(`${state.role}|${state.selectedId}`);

  return (
    <section className="pane" aria-labelledby="info-h">
      <div className="pane-head">
        <div className="row-between">
          <h2 id="info-h">Patient information</h2>
          {patient && <Pill className={patient.status}>{STATUS_LABEL[patient.status]}</Pill>}
        </div>
      </div>
      {!patient ? (
        <div className="record">
          <Empty>Select a patient to see their information.</Empty>
        </div>
      ) : (
        <div className="record">
          <div>
            <h1>{patient.name}</h1>
            <div className="muted num" style={{ fontSize: 13 }}>{patient.id} · {patient.age} years</div>
          </div>
          <dl className="kv" style={{ margin: 0 }}>
            <div><dt>Phone</dt><dd className="num">{patient.phone}</dd></div>
            <div><dt>Allergies</dt><dd>{patient.allergy}</dd></div>
            <div><dt>Doctor</dt><dd>{doctorName(patient)}</dd></div>
            <div><dt>Next appointment</dt><dd className="num">{patient.start ?? "None"}</dd></div>
          </dl>
          <div className="actions">
            <button className="btn primary" onClick={() => dispatch({ type: "dialog", dialog: { kind: "appointment", patientId: patient.id } })}>
              + New appointment
            </button>
          </div>
        </div>
      )}
      {loading && <PaneSpinner />}
    </section>
  );
}
