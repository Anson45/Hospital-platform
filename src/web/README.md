# Hospital Desk (web)

React + TypeScript + Vite front end for the hospital platform. Demo data only, synthetic patients.

## Run

```powershell
cd src/web
npm install
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

## Build

```powershell
npm run build
```

## Structure

- `src/state` role rules, store with a reducer and undo support
- `src/components` header, patient list, work chart, record, receptionist info, doctors and booking, pharmacy, billing, activity log, notifications, dialogs
- `src/data/seed.ts` synthetic demo data
- `src/styles.css` tokens and layout, ported from `docs/ui-mockup.html`
