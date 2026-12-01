import type { ReactNode } from "react";
import { ChartPane } from "./components/ChartPane";
import { Header } from "./components/Header";
import { InfoPanel } from "./components/InfoPanel";
import { PatientsPane } from "./components/PatientsPane";
import { RecordPanel } from "./components/RecordPanel";
import { BillingPane, DoctorsPane, PharmacyPane } from "./components/CenterViews";
import { DialogHost } from "./components/Dialogs";
import { ActivityLog, NotificationPanel, Toasts } from "./components/Feedback";
import { useStore } from "./state/StoreContext";
import { ROLES } from "./state/roles";

export function App() {
  const { state } = useStore();
  const cfg = ROLES[state.role];
  const solo = !cfg.left && cfg.right === null;

  // Center column: the doctor's record, or the view chosen for other roles
  let center: ReactNode;
  if (state.role === "doctor") center = <RecordPanel />;
  else if (state.view === "chart") center = <ChartPane />;
  else if (state.view === "doctors") center = <DoctorsPane />;
  else if (state.view === "pharmacy") center = <PharmacyPane />;
  else center = <BillingPane />;

  // Right column
  let right: ReactNode = null;
  if (cfg.right === "record") right = <RecordPanel />;
  else if (cfg.right === "info") right = <InfoPanel />;
  else if (cfg.right === "chart") right = <ChartPane />;

  return (
    <>
      <Header />
      <NotificationPanel />
      <main className={`workspace${solo ? " solo" : ""}`}>
        {cfg.left && <PatientsPane />}
        {center}
        {right}
      </main>
      <ActivityLog />
      <DialogHost />
      <Toasts />
    </>
  );
}
