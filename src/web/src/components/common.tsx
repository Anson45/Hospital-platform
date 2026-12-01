import type { ReactNode } from "react";
import { STATUS_LABEL } from "../state/roles";

export function Pill({ className = "", children }: { className?: string; children: ReactNode }) {
  return <span className={`pill ${className}`}>{children}</span>;
}

export function StatusPill({ status }: { status: string }) {
  return <Pill className={status}>{STATUS_LABEL[status] ?? status}</Pill>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/** Small ring spinner. Announces "Loading" to screen readers. */
export function Spinner({ size = 16 }: { size?: number }) {
  return <span className="spinner" role="status" aria-label="Loading" style={{ width: size, height: size }} />;
}

/** Overlay for one pane while its data loads. The pane keeps its size. */
export function PaneSpinner() {
  return (
    <div className="pane-loading">
      <Spinner size={22} />
    </div>
  );
}
