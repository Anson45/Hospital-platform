import { blocks as seedBlocks, charges as seedCharges, imaging as seedImaging, initialLog, meetings as seedMeetings, patients as seedPatients, stock as seedStock } from "../data/seed";
import { DAY_END, DAY_START, DOCTORS, ME, fromMin, nowHHMM, toMin } from "../lib/time";
import type {
  Block, BlockKind, Charge, Dialog, ImagingRequest, LogEntry, Meeting, MeetingState, Patient, PatientStatus, Role, StockItem, View,
} from "../lib/types";
import { ROLES } from "./roles";

/** The part of the data an undo restores */
export interface Domain {
  patients: Patient[];
  blocks: Block[];
  meetings: Meeting[];
  imaging: ImagingRequest[];
  charges: Charge[];
}

export interface Toast {
  id: number;
  message: string;
  snapshot?: Domain;
}

export interface State extends Domain {
  stock: StockItem[];
  role: Role;
  view: View;
  selectedId: string | null;
  docView: number;
  statusFilter: PatientStatus | "all";
  search: string;
  apptLen: number;
  logFilter: string;
  notifOpen: boolean;
  dialog: Dialog | null;
  log: LogEntry[];
  toasts: Toast[];
  nextId: number;
}

export const initialState: State = {
  stock: seedStock,
  role: "doctor",
  view: "chart",
  selectedId: "P-1042",
  docView: ME,
  statusFilter: "all",
  search: "",
  apptLen: 30,
  logFilter: "all",
  notifOpen: false,
  dialog: null,
  patients: seedPatients,
  blocks: seedBlocks,
  meetings: seedMeetings,
  imaging: seedImaging,
  charges: seedCharges,
  log: initialLog,
  toasts: [],
  nextId: 1,
};

export type Action =
  | { type: "role"; role: Role }
  | { type: "view"; view: View }
  | { type: "select"; id: string }
  | { type: "filter"; status: PatientStatus | "all" }
  | { type: "search"; value: string }
  | { type: "docView"; doc: number }
  | { type: "apptLen"; mins: number }
  | { type: "logFilter"; value: string }
  | { type: "notif"; open?: boolean }
  | { type: "dialog"; dialog: Dialog | null }
  | { type: "addRecord"; patientId: string; entry: { date: string; cat: string; title: string; detail: string } }
  | { type: "visitDone"; patientId: string }
  | { type: "addBlock"; doc: number; start: string; mins: number; kind: BlockKind; title: string }
  | { type: "decideMeeting"; id: string; state: Exclude<MeetingState, "pending"> }
  | { type: "registerPatient"; name: string; age: number; phone: string; allergy: string }
  | { type: "book"; patientId: string; doc: number; time: string }
  | { type: "imagingDone"; id: string }
  | { type: "payCharge"; id: string }
  | { type: "undo"; toastId: number }
  | { type: "dismiss"; toastId: number };

const snap = (s: State): Domain => ({
  patients: s.patients,
  blocks: s.blocks,
  meetings: s.meetings,
  imaging: s.imaging,
  charges: s.charges,
});

function addLog(s: State, e: Omit<LogEntry, "id" | "t">): State {
  const entry: LogEntry = { id: `l${s.nextId}`, t: nowHHMM(), ...e };
  return { ...s, nextId: s.nextId + 1, log: [entry, ...s.log] };
}

function addToast(s: State, message: string, snapshot?: Domain): State {
  return { ...s, nextId: s.nextId + 1, toasts: [...s.toasts, { id: s.nextId, message, snapshot }] };
}

// Selectors

export function visiblePatients(s: State): Patient[] {
  return s.role === "doctor" ? s.patients.filter((p) => p.doc === ME) : s.patients;
}

export const doctorName = (p: Patient) => (p.doc === null ? "Not booked" : DOCTORS[p.doc]);

export interface ChartItem {
  key: string;
  kind: string;
  title: string;
  start: number;
  mins: number;
  pid?: string;
  status?: PatientStatus;
}

export function chartItems(s: State, d: number): ChartItem[] {
  const appts: ChartItem[] = s.patients
    .filter((p) => p.doc === d && p.start)
    .map((p) => ({ key: p.id, kind: "Appointment", title: p.name, start: toMin(p.start as string), mins: s.apptLen, pid: p.id, status: p.status }));
  const others: ChartItem[] = s.blocks
    .filter((b) => b.doc === d)
    .map((b) => ({ key: b.id, kind: b.kind, title: b.title, start: toMin(b.start), mins: b.mins }));
  const accepted: ChartItem[] = s.meetings
    .filter((m) => m.state === "accepted" && d === ME)
    .map((m) => ({ key: m.id, kind: "Meeting", title: m.title, start: toMin(m.start), mins: m.mins }));
  return [...appts, ...others, ...accepted].sort((a, b) => a.start - b.start);
}

export const isBusy = (s: State, d: number, start: number, mins: number) =>
  chartItems(s, d).some((o) => o.start < start + mins && start < o.start + o.mins);

export function freeSlots(s: State, d: number, mins = 30): string[] {
  const out: string[] = [];
  for (let t = DAY_START; t <= DAY_END - mins; t += mins) if (!isBusy(s, d, t, mins)) out.push(fromMin(t));
  return out;
}

// Reducer

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "role": {
      const cfg = ROLES[a.role];
      const visible = a.role === "doctor" ? s.patients.filter((p) => p.doc === ME) : s.patients;
      return { ...s, role: a.role, view: cfg.views[0], selectedId: visible[0]?.id ?? null, statusFilter: "all", dialog: null, notifOpen: false };
    }
    case "view":
      return { ...s, view: a.view };
    case "select":
      return { ...s, selectedId: a.id };
    case "filter":
      return { ...s, statusFilter: a.status };
    case "search":
      return { ...s, search: a.value };
    case "docView":
      return { ...s, docView: a.doc };
    case "apptLen":
      return { ...s, apptLen: a.mins };
    case "logFilter":
      return { ...s, logFilter: a.value };
    case "notif":
      return { ...s, notifOpen: a.open ?? !s.notifOpen };
    case "dialog":
      return { ...s, dialog: a.dialog };

    case "addRecord": {
      const p = s.patients.find((x) => x.id === a.patientId);
      if (!p) return s;
      const prev = snap(s);
      const entry = { id: `r${s.nextId}`, ...a.entry, by: ROLES.doctor.actor };
      const next: State = {
        ...s,
        nextId: s.nextId + 1,
        patients: s.patients.map((x) => (x.id === p.id ? { ...x, records: [...x.records, entry] } : x)),
        dialog: null,
      };
      return addToast(
        addLog(next, { who: ROLES.doctor.actor, kind: "record", event: "Entry added", detail: `${entry.cat}: ${entry.title}`, status: "Done", cls: "done" }),
        `${entry.cat} added to ${p.name}`,
        prev,
      );
    }

    case "visitDone": {
      const p = s.patients.find((x) => x.id === a.patientId);
      if (!p) return s;
      const prev = snap(s);
      const next = { ...s, patients: s.patients.map((x) => (x.id === p.id ? { ...x, status: "done" as const } : x)) };
      return addToast(addLog(next, { who: ROLES.doctor.actor, kind: "record", event: "Visit done", detail: p.name, status: "Done", cls: "done" }), `${p.name}: visit marked done`, prev);
    }

    case "addBlock": {
      const prev = snap(s);
      const block: Block = { id: `b${s.nextId}`, doc: a.doc, start: a.start, mins: a.mins, kind: a.kind, title: a.title };
      const next: State = { ...s, nextId: s.nextId + 1, blocks: [...s.blocks, block], dialog: null };
      return addToast(
        addLog(next, { who: ROLES.doctor.actor, kind: "chart", event: "Block added", detail: `${a.kind}: ${a.title}, ${a.start}`, status: "Done", cls: "done" }),
        `${a.kind} added at ${a.start}`,
        prev,
      );
    }

    case "decideMeeting": {
      const m = s.meetings.find((x) => x.id === a.id);
      if (!m) return s;
      const prev = snap(s);
      const accepted = a.state === "accepted";
      const next = { ...s, meetings: s.meetings.map((x) => (x.id === m.id ? { ...x, state: a.state } : x)) };
      return addToast(
        addLog(next, {
          who: ROLES.doctor.actor, kind: "meeting", event: accepted ? "Accepted" : "Rejected",
          detail: `${m.title}, ${m.start}`, status: accepted ? "Done" : "Rejected", cls: accepted ? "done" : "rejected",
        }),
        `${m.title} ${a.state}`,
        prev,
      );
    }

    case "registerPatient": {
      const prev = snap(s);
      const patient: Patient = {
        id: `P-${1200 + s.patients.length}`,
        name: a.name, age: a.age, doc: null, start: null, status: "unbooked",
        phone: a.phone || "Not given", allergy: a.allergy, records: [],
      };
      const next: State = { ...s, nextId: s.nextId + 1, patients: [...s.patients, patient], selectedId: patient.id, dialog: null };
      return addToast(
        addLog(next, { who: ROLES[s.role].actor, kind: "patient", event: "Patient registered", detail: `${a.name}, ${patient.id}`, status: "Done", cls: "done" }),
        `${a.name} registered`,
        prev,
      );
    }

    case "book": {
      const p = s.patients.find((x) => x.id === a.patientId);
      if (!p) return s;
      if (isBusy(s, a.doc, toMin(a.time), 30)) return addToast(s, "That time was just taken");
      const prev = snap(s);
      const next: State = {
        ...s,
        patients: s.patients.map((x) => (x.id === p.id ? { ...x, doc: a.doc, start: a.time, status: "scheduled" as const } : x)),
        selectedId: p.id,
        dialog: null,
      };
      return addToast(
        addLog(next, { who: ROLES[s.role].actor, kind: "patient", event: "Appointment booked", detail: `${p.name} with ${DOCTORS[a.doc]}, ${a.time}`, status: "Done", cls: "done" }),
        `Booked ${p.name} with ${DOCTORS[a.doc]} at ${a.time}`,
        prev,
      );
    }

    case "imagingDone": {
      const r = s.imaging.find((x) => x.id === a.id);
      if (!r) return s;
      const prev = snap(s);
      const next = { ...s, imaging: s.imaging.map((x) => (x.id === r.id ? { ...x, status: "done" as const } : x)) };
      return addToast(addLog(next, { who: ROLES[s.role].actor, kind: "patient", event: "Request done", detail: r.type, status: "Done", cls: "done" }), `${r.type} marked done`, prev);
    }

    case "payCharge": {
      const c = s.charges.find((x) => x.id === a.id);
      if (!c) return s;
      const prev = snap(s);
      const next = { ...s, charges: s.charges.map((x) => (x.id === c.id ? { ...x, status: "Paid" as const } : x)) };
      return addToast(addLog(next, { who: ROLES[s.role].actor, kind: "billing", event: "Charge paid", detail: `${c.item}, $${c.amount}`, status: "Done", cls: "done" }), `$${c.amount} paid for ${c.item}`, prev);
    }

    case "undo": {
      const t = s.toasts.find((x) => x.id === a.toastId);
      if (!t?.snapshot) return s;
      return { ...s, ...t.snapshot, toasts: s.toasts.filter((x) => x.id !== a.toastId) };
    }

    case "dismiss":
      return { ...s, toasts: s.toasts.filter((x) => x.id !== a.toastId) };
  }
}
