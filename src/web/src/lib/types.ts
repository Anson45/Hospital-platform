export type Role = "doctor" | "receptionist" | "admin" | "billing" | "pharmacist";
export type View = "chart" | "doctors" | "pharmacy" | "billing";
export type PatientStatus = "waiting" | "with" | "done" | "scheduled" | "unbooked";
export type MeetingState = "pending" | "accepted" | "rejected";
export type BlockKind = "Surgery" | "Ward round" | "Meeting" | "Other";

export interface RecordEntry {
  id: string;
  date: string;
  cat: string;
  title: string;
  detail: string;
  by: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  doc: number | null;
  start: string | null;
  status: PatientStatus;
  phone: string;
  allergy: string;
  records: RecordEntry[];
}

export interface Block {
  id: string;
  doc: number;
  start: string;
  mins: number;
  kind: BlockKind;
  title: string;
}

export interface Meeting {
  id: string;
  title: string;
  from: string;
  start: string;
  mins: number;
  state: MeetingState;
}

export interface ImagingRequest {
  id: string;
  pid: string;
  type: string;
  from: number;
  status: "requested" | "done";
}

export interface StockItem {
  name: string;
  batch: string;
  exp: string;
  qty: number;
  low: boolean;
}

export interface Charge {
  id: string;
  date: string;
  pid: string;
  item: string;
  amount: number;
  status: "Unpaid" | "Paid";
}

export type LogClass = "done" | "pending" | "rejected";

export interface LogEntry {
  id: string;
  t: string;
  who: string;
  kind: "record" | "chart" | "meeting" | "patient" | "billing";
  event: string;
  detail: string;
  status: string;
  cls: LogClass;
}

export interface Toast {
  id: string;
  message: string;
  undoable: boolean;
}

export type Dialog =
  | { kind: "record"; patientId: string }
  | { kind: "block" }
  | { kind: "patient" }
  | { kind: "appointment"; patientId?: string; doc?: number; time?: string };
