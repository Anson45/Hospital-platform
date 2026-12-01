import { useStore } from "../state/StoreContext";
import { ROLES, VIEW_LABEL } from "../state/roles";
import type { Role, View } from "../lib/types";

export function Header() {
  const { state, dispatch } = useStore();
  const cfg = ROLES[state.role];
  const pending = state.meetings.filter((m) => m.state === "pending").length;

  const toggleTheme = () => {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = isDark ? "light" : "dark";
  };

  return (
    <header className="header">
      <div className="brand">
        <div className="mark" aria-hidden="true">H+</div>
        <div>
          <div className="name">Hospital<span>Desk</span></div>
          <div className="sub">Clinical workspace</div>
        </div>
      </div>
      <div className="divider" aria-hidden="true" />
      <div>
        <label className="label-small" htmlFor="role">Signed in as</label>
        <select
          className="select"
          id="role"
          value={state.role}
          onChange={(e) => dispatch({ type: "role", role: e.target.value as Role })}
        >
          {(Object.keys(ROLES) as Role[]).map((r) => (
            <option key={r} value={r}>{ROLES[r].label}</option>
          ))}
        </select>
      </div>
      <div className="spacer" />
      {cfg.views.length > 1 && (
        <div>
          <div className="label-small">Show</div>
          <div className="seg" role="group" aria-label="Center view">
            {cfg.views.map((v: View) => (
              <button key={v} aria-pressed={state.view === v} onClick={() => dispatch({ type: "view", view: v })}>
                {VIEW_LABEL[v]}
              </button>
            ))}
          </div>
        </div>
      )}
      {cfg.bell && (
        <button
          className="icon-btn bell"
          aria-label={`Notifications, ${pending} pending`}
          aria-expanded={state.notifOpen}
          onClick={() => dispatch({ type: "notif" })}
        >
          &#128276;
          {pending > 0 && <span className="bell-badge">{pending}</span>}
        </button>
      )}
      <button className="icon-btn" aria-label="Toggle dark theme" title="Toggle theme" onClick={toggleTheme}>
        &#9680;
      </button>
    </header>
  );
}
