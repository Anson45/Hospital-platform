import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { DAY_END, DAY_START, DEMO_DAY, DOCTORS, ME, fromMin } from "../lib/time";
import { useStore } from "../state/StoreContext";
import { freeSlots } from "../state/store";
import type { BlockKind, Dialog } from "../lib/types";

const CATEGORIES = ["Diagnostic report", "Prescription", "X-ray", "CT scan", "MRI", "Ultrasound", "Lab result", "Other"];
const ALLERGIES = ["None known", "Penicillin", "Latex", "Other"];

/** Chooses the right dialog for the store's `dialog` state */
export function DialogHost() {
  const { state, dispatch } = useStore();
  const close = () => dispatch({ type: "dialog", dialog: null });
  const d: Dialog | null = state.dialog;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  if (!d) return null;
  switch (d.kind) {
    case "record": return <RecordDialog patientId={d.patientId} onClose={close} />;
    case "block": return <BlockDialog onClose={close} />;
    case "patient": return <PatientDialog onClose={close} />;
    case "appointment": return <AppointmentDialog patientId={d.patientId} doc={d.doc} time={d.time} onClose={close} />;
  }
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h2 style={{ marginBottom: 12 }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function FormActions({ onCancel, submitLabel }: { onCancel: () => void; submitLabel: string }) {
  return (
    <div className="actions" style={{ justifyContent: "flex-end", marginTop: 4 }}>
      <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      <button type="submit" className="btn primary">{submitLabel}</button>
    </div>
  );
}

function RecordDialog({ patientId, onClose }: { patientId: string; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const patient = state.patients.find((p) => p.id === patientId);
  const [date, setDate] = useState(DEMO_DAY);
  const [cat, setCat] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    dispatch({ type: "addRecord", patientId, entry: { date, cat, title: title.trim(), detail: detail.trim() || "No details." } });
  };

  return (
    <Modal title="Add to record" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="muted" style={{ fontSize: 13 }}>For {patient?.name} ({patient?.id})</div>
        <div className="row2">
          <label>Date <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Type
            <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <label>Title
          <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chest X-ray, Amlodipine 5 mg" />
        </label>
        <label>Details
          <textarea value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Findings, dose, instructions" />
        </label>
        <FormActions onCancel={onClose} submitLabel="Save entry" />
      </form>
    </Modal>
  );
}

function BlockDialog({ onClose }: { onClose: () => void }) {
  const { dispatch } = useStore();
  const starts: string[] = [];
  for (let t = DAY_START; t < DAY_END; t += 30) starts.push(fromMin(t));
  const [kind, setKind] = useState<BlockKind>("Surgery");
  const [title, setTitle] = useState("");
  const [start, setStart] = useState(starts[0]);
  const [mins, setMins] = useState(60);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    dispatch({ type: "addBlock", doc: ME, start, mins, kind, title: title.trim() });
  };

  return (
    <Modal title="Add to work chart" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Activity
          <select className="select" value={kind} onChange={(e) => setKind(e.target.value as BlockKind)}>
            <option>Surgery</option><option>Ward round</option><option>Meeting</option><option>Other</option>
          </select>
        </label>
        <label>Title
          <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Knee arthroscopy, OR 3" />
        </label>
        <div className="row2">
          <label>Start
            <select className="select" value={start} onChange={(e) => setStart(e.target.value)}>
              {starts.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Length
            <select className="select" value={mins} onChange={(e) => setMins(+e.target.value)}>
              <option value={30}>30 min</option><option value={60}>1 hour</option><option value={90}>1.5 hours</option>
              <option value={120}>2 hours</option><option value={180}>3 hours</option>
            </select>
          </label>
        </div>
        <FormActions onCancel={onClose} submitLabel="Add" />
      </form>
    </Modal>
  );
}

function PatientDialog({ onClose }: { onClose: () => void }) {
  const { dispatch } = useStore();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [allergy, setAllergy] = useState(ALLERGIES[0]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !+age) return;
    dispatch({ type: "registerPatient", name: name.trim(), age: +age, phone: phone.trim(), allergy });
  };

  return (
    <Modal title="Register new patient" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Full name <input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="row2">
          <label>Age <input className="input" type="number" min={0} max={120} required value={age} onChange={(e) => setAge(e.target.value)} /></label>
          <label>Phone <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="555-0000" /></label>
        </div>
        <label>Allergies
          <select className="select" value={allergy} onChange={(e) => setAllergy(e.target.value)}>
            {ALLERGIES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <FormActions onCancel={onClose} submitLabel="Register" />
      </form>
    </Modal>
  );
}

function AppointmentDialog({ patientId, doc, time, onClose }: { patientId?: string; doc?: number; time?: string; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const [pid, setPid] = useState(patientId ?? state.selectedId ?? state.patients[0]?.id ?? "");
  const [d, setD] = useState(doc ?? 0);
  const free = freeSlots(state, d);
  const [slot, setSlot] = useState(time && free.includes(time) ? time : free[0] ?? "");

  // When the doctor changes, offer that doctor's free times
  useEffect(() => {
    setSlot((cur) => (freeSlots(state, d).includes(cur) ? cur : freeSlots(state, d)[0] ?? ""));
  }, [d, state]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!pid || !slot) return;
    dispatch({ type: "book", patientId: pid, doc: d, time: slot });
  };

  return (
    <Modal title="New appointment" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Patient
          <select className="select" value={pid} onChange={(e) => setPid(e.target.value)}>
            {state.patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
          </select>
        </label>
        <div className="row2">
          <label>Doctor
            <select className="select" value={d} onChange={(e) => setD(+e.target.value)}>
              {DOCTORS.map((name, i) => <option key={name} value={i}>{name}</option>)}
            </select>
          </label>
          <label>Free time
            <select className="select" value={slot} onChange={(e) => setSlot(e.target.value)} disabled={free.length === 0}>
              {free.length === 0 && <option value="">No free time</option>}
              {free.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <FormActions onCancel={onClose} submitLabel="Book" />
      </form>
    </Modal>
  );
}
