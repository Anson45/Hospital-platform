// Synthetic demo data only. No real patient information.
import type { Block, Charge, ImagingRequest, Meeting, Patient, StockItem, LogEntry } from "../lib/types";

export const patients: Patient[] = [
  {
    id: "P-1042", name: "Lena Morales", age: 54, doc: 0, start: "09:00", status: "waiting",
    phone: "555-0142", allergy: "Penicillin",
    records: [
      { id: "r1", date: "2026-12-01", cat: "Diagnostic report", title: "Blood pressure review", detail: "BP 148/92 today. Continue monitoring at home.", by: "Dr. Chen" },
      { id: "r2", date: "2026-11-12", cat: "Prescription", title: "Amlodipine 5 mg", detail: "1 tablet daily for 30 days.", by: "Dr. Chen" },
      { id: "r3", date: "2026-10-02", cat: "X-ray", title: "Chest X-ray", detail: "No acute findings. Heart size normal.", by: "Dr. Chen" },
    ],
  },
  { id: "P-1101", name: "Hannah Weiss", age: 41, doc: 0, start: "09:30", status: "scheduled", phone: "555-0158", allergy: "None known", records: [] },
  {
    id: "P-1071", name: "Peter Lindqvist", age: 67, doc: 0, start: "10:30", status: "scheduled",
    phone: "555-0120", allergy: "Latex",
    records: [
      { id: "r4", date: "2026-11-20", cat: "CT scan", title: "CT abdomen", detail: "Small liver lesion, follow-up in 3 months.", by: "Dr. Chen" },
      { id: "r5", date: "2026-11-20", cat: "Lab result", title: "HbA1c", detail: "7.4%. Diabetes review needed.", by: "Dr. Chen" },
    ],
  },
  { id: "P-1057", name: "Samir Haddad", age: 38, doc: 1, start: "09:30", status: "with", phone: "555-0177", allergy: "None known", records: [] },
  { id: "P-1088", name: "Aiko Tanaka", age: 45, doc: 1, start: "11:00", status: "scheduled", phone: "555-0163", allergy: "None known", records: [] },
  { id: "P-1063", name: "Grace Okonkwo", age: 29, doc: 2, start: "10:00", status: "done", phone: "555-0109", allergy: "None known", records: [] },
  { id: "P-1094", name: "Omar Farouk", age: 31, doc: 2, start: "11:30", status: "scheduled", phone: "555-0195", allergy: "None known", records: [] },
];

export const blocks: Block[] = [
  { id: "b1", doc: 0, start: "08:00", mins: 30, kind: "Other", title: "Clinic admin" },
  { id: "b2", doc: 0, start: "11:00", mins: 60, kind: "Ward round", title: "Cardiology ward round" },
  { id: "b3", doc: 0, start: "13:00", mins: 60, kind: "Surgery", title: "Knee arthroscopy, OR 3" },
];

export const meetings: Meeting[] = [
  { id: "M1", title: "Department review", from: "Dr. Patel", start: "14:00", mins: 45, state: "pending" },
  { id: "M2", title: "Surgery planning: P. Lindqvist", from: "Dr. Novak", start: "12:30", mins: 30, state: "pending" },
  { id: "M3", title: "Ward handover", from: "Ruth Adeyemi", start: "08:30", mins: 15, state: "pending" },
];

// X-ray and CT requests from doctors: the only imaging the pharmacist sees
export const imaging: ImagingRequest[] = [
  { id: "R1", pid: "P-1042", type: "Chest X-ray", from: 0, status: "requested" },
  { id: "R2", pid: "P-1071", type: "CT abdomen", from: 0, status: "requested" },
  { id: "R3", pid: "P-1088", type: "CT head", from: 1, status: "requested" },
];

export const stock: StockItem[] = [
  { name: "Amoxicillin 500 mg", batch: "AM-2291", exp: "2027-01-15", qty: 42, low: true },
  { name: "Salbutamol inhaler", batch: "SB-0744", exp: "2026-12-20", qty: 18, low: true },
  { name: "Paracetamol 500 mg", batch: "PC-3308", exp: "2028-03-30", qty: 920, low: false },
];

// Billing charges: the only thing the billing role sees
export const charges: Charge[] = [
  { id: "C1", date: "2026-12-01", pid: "P-1042", item: "Consultation", amount: 85, status: "Unpaid" },
  { id: "C2", date: "2026-11-12", pid: "P-1042", item: "Prescription (amlodipine)", amount: 40, status: "Unpaid" },
  { id: "C3", date: "2026-11-20", pid: "P-1071", item: "CT abdomen", amount: 310, status: "Unpaid" },
  { id: "C4", date: "2026-12-01", pid: "P-1063", item: "Consultation", amount: 120, status: "Paid" },
  { id: "C5", date: "2026-12-01", pid: "P-1057", item: "Annual review", amount: 85, status: "Unpaid" },
];

export const initialLog: LogEntry[] = [
  { id: "l1", t: "08:12", who: "Dr. Chen", kind: "chart", event: "Block added", detail: "Clinic admin, 08:00", status: "Done", cls: "done" },
  { id: "l2", t: "07:55", who: "Dr. Novak", kind: "meeting", event: "Request sent", detail: "Surgery planning, 12:30", status: "Pending", cls: "pending" },
];
