import type { Role, View } from "../lib/types";

export interface RoleConfig {
  label: string;
  actor: string;
  views: View[];
  left: boolean;
  /** What the right-hand panel shows; null hides it */
  right: "record" | "info" | "chart" | null;
  bell: boolean;
  newPatient: boolean;
  /** Doctor-only: the patient record sits in the center and the work chart on the right */
  swap: boolean;
}

export const ROLES: Record<Role, RoleConfig> = {
  doctor: { label: "Doctor", actor: "Dr. Chen", views: ["chart"], left: true, right: "chart", bell: true, newPatient: false, swap: true },
  receptionist: { label: "Receptionist", actor: "Ruth Adeyemi", views: ["doctors"], left: true, right: "info", bell: false, newPatient: true, swap: false },
  admin: { label: "Admin", actor: "Admin", views: ["chart", "pharmacy", "billing"], left: true, right: "record", bell: false, newPatient: true, swap: false },
  billing: { label: "Billing", actor: "Mei Lin", views: ["billing"], left: false, right: null, bell: false, newPatient: false, swap: false },
  pharmacist: { label: "Pharmacist", actor: "Tomas Berg", views: ["pharmacy"], left: false, right: null, bell: false, newPatient: false, swap: false },
};

export const VIEW_LABEL: Record<View, string> = {
  chart: "Work chart",
  doctors: "Doctors and booking",
  pharmacy: "Pharmacy",
  billing: "Billing charges",
};

export const STATUS_LABEL: Record<string, string> = {
  waiting: "Waiting",
  with: "With doctor",
  done: "Done",
  scheduled: "Scheduled",
  unbooked: "Not booked",
};
