import { useRef } from "react";
import { DAY_END, DAY_START, DOCTORS, fromMin, pad, weekdayLabel } from "../lib/time";
import { useElementHeight } from "../lib/useElementHeight";
import { useSimulatedLoading } from "../lib/useSimulatedLoading";
import { PaneSpinner } from "./common";
import { useStore } from "../state/StoreContext";
import { chartItems } from "../state/store";
import type { BlockKind } from "../lib/types";

const KIND_CLASS: Record<string, string> = { Surgery: "surgery", "Ward round": "ward", Meeting: "meeting", Other: "other" };
const APPT_LENGTHS = [15, 20, 30, 45, 60];

export function ChartPane() {
  const { state, dispatch } = useStore();
  const isDoctor = state.role === "doctor";
  const d = isDoctor ? 0 : state.docView;
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasHeight = useElementHeight(canvasRef);
  const loading = useSimulatedLoading(`${state.role}|${state.view}|${state.docView}`);

  const items = chartItems(state, d);
  // Scale the 08:00 to 15:00 window to the pane height so nothing scrolls
  const avail = canvasHeight - 32;
  const PX = avail > 100 ? avail / (DAY_END - DAY_START) : 1.5;
  const height = (DAY_END - DAY_START) * PX;

  return (
    <section className="pane chart-pane" aria-labelledby="chart-h">
      <div className="canvas-head">
        <div className="title">
          <h2 id="chart-h">Work chart</h2>
          <div className="sub">{DOCTORS[d]} · {weekdayLabel()} · Appointments take {state.apptLen} min</div>
        </div>
        {!isDoctor && (
          <div>
            <label className="label-small" htmlFor="doc-sel">Doctor</label>
            <select id="doc-sel" className="select" value={d} onChange={(e) => dispatch({ type: "docView", doc: +e.target.value })}>
              {DOCTORS.map((name, i) => <option key={name} value={i}>{name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="label-small" htmlFor="appt-len">Appointment length</label>
          <select id="appt-len" className="select" value={state.apptLen} onChange={(e) => dispatch({ type: "apptLen", mins: +e.target.value })}>
            {APPT_LENGTHS.map((m) => <option key={m} value={m}>{m} min</option>)}
          </select>
        </div>
        {isDoctor && (
          <button className="btn primary" onClick={() => dispatch({ type: "dialog", dialog: { kind: "block" } })}>+ Add to chart</button>
        )}
      </div>
      <div className="canvas" ref={canvasRef}>
        <div className="chart" style={{ height }}>
          {Array.from({ length: DAY_END / 60 - DAY_START / 60 + 1 }, (_, i) => {
            const h = DAY_START / 60 + i;
            const y = (h * 60 - DAY_START) * PX;
            return (
              <div key={h}>
                <div className="hline" style={{ top: y }} />
                <div className="hlabel" style={{ top: y }}>{pad(h)}:00</div>
              </div>
            );
          })}
          {items.map((b, i) => {
            const top = (b.start - DAY_START) * PX;
            const h = Math.max(b.mins * PX - 4, 26);
            const conflict = items.some((o, j) => j !== i && o.start < b.start + b.mins && b.start < o.start + o.mins);
            const cls =
              b.kind === "Appointment"
                ? b.status === "waiting" ? "waiting" : b.status === "done" ? "done" : ""
                : KIND_CLASS[b.kind as BlockKind] ?? "";
            const clickable = b.pid !== undefined;
            return (
              <div
                key={b.key}
                className={`block ${cls} ${conflict ? "conflict" : ""}`}
                style={{ top: top + 2, height: h }}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={clickable ? () => dispatch({ type: "select", id: b.pid as string }) : undefined}
                onKeyDown={clickable ? (e) => { if (e.key === "Enter") dispatch({ type: "select", id: b.pid as string }); } : undefined}
              >
                <strong>{b.title}</strong>
                <small>{fromMin(b.start)}–{fromMin(b.start + b.mins)} · {b.kind}</small>
              </div>
            );
          })}
        </div>
      </div>
      {loading && <PaneSpinner />}
    </section>
  );
}
