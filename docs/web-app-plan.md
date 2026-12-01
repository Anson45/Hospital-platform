# Web Application Plan: Hospital Management UI

Status: **DRAFT, awaiting approval.** No code has been written yet.

This plan covers the `src/web` front end. It builds on [enterprise-app-plan.md](enterprise-app-plan.md) (section 9, "Web app") and the roles in section 7. The UI design is in [ui-mockup.html](ui-mockup.html).

> Study project notice: synthetic data only. No real patient information.

---

## 1. Goals

The app should be:

| Goal | What it means in practice |
|---|---|
| Easy to understand | One clear page per job. Plain labels ("New appointment", not "Create encounter"). |
| Simple | At most five top-level sections. Each role sees only what it needs. |
| Minimal clicks | Any common task in 2 clicks or fewer. Global search and keyboard shortcuts. |
| Good UI | One design system: consistent spacing, colors, typography, and components. Light and dark themes. |
| Good animation | Purposeful motion only: page transitions, drawers, list reordering, live-update highlights. Respects "reduce motion". |
| Fast | First load under 2 s on a typical connection. Route-level code splitting. Cached data. Virtualized long lists. |
| Better performance | Budgets enforced in CI (see section 8). Server-side aggregation for dashboards, not raw data in the browser. |
| User organized | Information grouped by role and by patient, not by database table. Saved filters and favourites. |

### Non-goals (for the first release)
- Native mobile UI (the optional MAUI app is a later phase).
- Patient-facing portal.
- Full clinical charting or lab/HL7 integration.
- Offline mode.

---

## 2. Recommended Technology

The main plan allows Angular or React. **Recommendation: React + TypeScript + Vite.** This is a decision for you to confirm (see section 10).

| Concern | Choice | Reason |
|---|---|---|
| Framework | React 18+ with TypeScript | Large ecosystem, fast dev server, easy to learn |
| Build | Vite | Very fast builds and hot reload |
| Routing | React Router | Standard, supports lazy-loaded routes |
| Server data | TanStack Query | Caching, background refresh, loading and error states built in |
| Styling | Tailwind CSS + a small set of own components | Consistent tokens, small CSS output |
| Animation | Framer Motion | Declarative, supports reduced motion |
| Tables | TanStack Table + react-virtual | Smooth with thousands of rows |
| Forms | React Hook Form + Zod | Fast, validated input |
| Live updates | `@microsoft/signalr` client | Matches the SignalR plan in the backend |
| Testing | Vitest + Testing Library; Playwright for end-to-end | Free and standard |
| Hosting | Azure Static Web Apps or Cloudflare Pages | Free tier (from the main plan) |

Calls go through the **YARP gateway** only (`/api/...`). The web app never talks to a service directly.

Alternative (if you prefer Angular): same screens and rules; Angular Material for components, Angular animations, and RxJS in place of TanStack Query. Ask before choosing this.

---

## 3. Information Architecture

Five top-level sections in the sidebar. Only the ones the role can use are shown.

| Section | Who sees it | Purpose |
|---|---|---|
| **Home** | All roles | Role-specific dashboard with today's work and live alerts |
| **Patients** | Admin, Doctor, Nurse, Receptionist | Find, register, and open a patient |
| **Appointments** | Admin, Doctor, Nurse, Receptionist | Day view by doctor; book, check in, complete |
| **Pharmacy** | Admin, Pharmacist | Medicine stock, expiry, prescriptions |
| **Billing** | Admin, Billing | Invoices, payments, balances |
| **Settings** | Admin (users and roles); everyone (own profile, theme) | Administration |

The **AI assistant** is not a separate section. It appears as a side panel on a visit or invoice ("Draft summary", "Explain invoice"), so it is always attached to real work. Every AI output is labeled **Draft, needs review**.

### Role-based home screens

| Role | Home shows |
|---|---|
| Admin | Hospital KPIs, bed occupancy, live activity feed |
| Doctor | My schedule today, my patients waiting, my pending notes |
| Nurse | Patients checked in and waiting, vitals to record |
| Receptionist | Today's appointments, check-in queue, quick booking |
| Pharmacist | Low-stock and near-expiry alerts, prescriptions to dispense |
| Billing | Unpaid invoices, payments received today |

---

## 4. Navigation and Interaction Rules

1. **Command bar (Ctrl+K / Cmd+K).** Type a patient name, a doctor, or an action ("book", "new patient", "stock"). This is the fastest way to any screen. Also works as a search box.
2. **Global "+ New" button** in the top bar: New patient, New appointment, New invoice (only the ones the role may do).
3. **Patient drawer.** Clicking a patient opens a right-side panel over the current page. The user does not leave the list. The drawer has tabs: Overview, Appointments, Prescriptions, Invoices.
4. **Booking in three fields.** Patient (search), doctor, time slot. Other fields are optional. Slots are shown as large buttons, not a dropdown.
5. **Status by color and text together.** For example "Waiting" (amber), "With doctor" (blue), "Done" (green), "No-show" (grey). Never color alone.
6. **Undo, not confirm.** For reversible actions (cancel, check-in), show an "Undo" toast instead of an "Are you sure?" dialog. Confirm only for irreversible actions (deleting a record, voiding an invoice).
7. **Saved views.** Users can pin filters (for example "My patients today") to the sidebar.
8. **Keyboard shortcuts** for the frequent actions (N for new, / for search, G then H/P/A/B for go-to). Shown in a help overlay (?).
9. **Empty states and errors** always say what to do next.
10. **Plain language** everywhere. No technical IDs shown to users.

### Click budget (target)

| Task | Clicks |
|---|---|
| Find a patient | 1 (type in command bar) + 1 (select) |
| Book an appointment | "+ New" → patient → slot → Save = 4 (or type in command bar: 3) |
| Check in a patient | 1 (Check in button on the row) |
| Complete a visit | 2 (Open → Complete) |
| See low stock | 1 (Home alert or Pharmacy tab) |
| Mark an invoice paid | 2 (Open → Record payment, then Save) |

---

## 5. Visual Design System

### Principles
- Calm and clinical: white and soft grey surfaces, one teal accent, generous spacing.
- Large touch-friendly targets (minimum 40 px height) for reception and nurse stations on tablets.
- Typography: Inter (Google Fonts), 14 px base for dense tables, 16 px for forms.
- Radius 12 px for cards, 8 px for controls. Soft shadow only on floating layers.

### Tokens (CSS variables, light and dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #F6F8FA | #0E1116 | Page background |
| `--surface` | #FFFFFF | #161B22 | Cards, tables |
| `--text` | #0F172A | #E6EDF3 | Primary text |
| `--muted` | #64748B | #8B949E | Secondary text |
| `--primary` | #0F766E | #2DD4BF | Buttons, active nav, links |
| `--success` | #15803D | #4ADE80 | Done, paid, in stock |
| `--warning` | #B45309 | #FBBF24 | Waiting, low stock, near expiry |
| `--danger` | #B91C1C | #F87171 | Urgent, overdue, error |
| `--info` | #1D4ED8 | #60A5FA | With doctor, informational |

### Motion rules
- Page change: 180 ms fade and 8 px slide.
- Drawer and modal: 220 ms ease-out from the right or centre.
- Live update (new appointment, check-in): row briefly highlights, then fades to normal (600 ms).
- Lists: items animate in and reorder with layout animation, maximum 150 ms each.
- Numbers on KPI cards count up once per load.
- `prefers-reduced-motion`: all of the above become instant or simple fades.

### Components to build once (shared library)
Button, IconButton, Input, Select, DatePicker, SearchBox (command bar), Card, KpiCard, DataTable, StatusBadge, Tabs, Drawer, Modal, Toast (with undo), EmptyState, Skeleton, Avatar, SlotPicker, AiDraftPanel.

---

## 6. Screens (summary; details in the mockup)

1. **Sign in.** Email and password. Remembers the user. Shows the role after sign-in. Link for password reset later.
2. **Home.** Role-specific cards (section 3). Live activity feed on the right.
3. **Patients.** Search-first table with filters (status, doctor, last visit). Row click opens the drawer. "New patient" in the top bar.
4. **Appointments.** Day view: columns per doctor, time rows. Click an empty slot to book. Drag is not in v1 (keeps it simple); reschedule via the drawer.
5. **Patient drawer.** Overview, upcoming and past visits, prescriptions, invoices, and "Draft visit summary" (AI, draft only).
6. **Pharmacy.** Stock table with batch, expiry, and quantity. Filter chips: Low stock, Expiring in 30 days. "Stock in" and "Dispense" actions.
7. **Billing.** Invoice list with status chips (Unpaid, Partly paid, Paid, Void). Invoice drawer with lines and "Record payment".
8. **Settings / Users.** Admin only: create staff accounts, assign one role per user, deactivate.
9. **Errors and empty states.** Friendly message with one next action.

---

## 7. Architecture of the Front End

```
src/web/
├── src/
│   ├── app/            routing, providers, layout shell, role guards
│   ├── features/       one folder per section: home, patients, appointments, pharmacy, billing, settings
│   │   └── <feature>/  api.ts (queries), components/, pages/, types.ts
│   ├── components/ui/  shared design-system components (section 5)
│   ├── lib/            http client, SignalR client, date/time, formatting, i18n-ready strings
│   ├── styles/         tokens, Tailwind config, global CSS
│   └── test/           test helpers and mock API
├── e2e/                Playwright flows
└── vite.config.ts
```

Rules:
- Features do not import each other's internals; shared code goes to `components/ui` or `lib`.
- All server calls live in `features/*/api.ts` and use TanStack Query keys per feature.
- Role checks happen in one place (`app/guards`) and mirror the backend rules. The backend is always the real security check.
- No business rules in components. Calculations (balances, totals) come from the API.

### Backend contract used by the UI
- Served through the gateway at `/api/...`.
- Dashboard endpoints return **pre-aggregated** numbers (from Analytics service, cached in Redis). The browser does not compute KPIs from raw rows.
- Lists are paged (default 25 rows) with server-side search and filters.
- Live updates: a SignalR connection opened only on Home, Appointments, and Pharmacy. Events: `AppointmentChanged`, `CheckedIn`, `LowStock`, `InvoicePaid`.

---

## 8. Performance and Quality Budgets

| Metric | Target |
|---|---|
| First load (JS, gzipped, initial route) | under 180 KB |
| Time to first meaningful content (typical broadband) | under 1.5 s |
| Route change (after first load) | under 200 ms, data from cache when possible |
| Lighthouse performance (mobile) | 90 or higher |
| Lighthouse accessibility | 95 or higher |
| Frame rate during animation | 60 fps on a mid-range laptop |
| Accessibility | WCAG 2.2 AA: keyboard support, contrast, focus visible, screen-reader labels |

How they are kept:
- Route-level lazy loading; the Patients drawer and AI panel load on demand.
- Virtualized tables for lists over about 100 rows.
- Images and icons as SVG; one icon set (Lucide).
- Bundle size checked in CI; build fails over budget.
- Playwright checks the three core flows (sign in, book appointment, check in) on each pull request.

---

## 9. Roadmap for the Web App

This fits the main roadmap (week 6 "Web app: login, role menu, patients and appointments", week 11 "SignalR live updates").

| Step | Deliverable | Needs backend |
|---|---|---|
| W1 | Project setup, design tokens, shared components, layout shell, theme toggle | No |
| W2 | Sign in, role menu, route guards (with a mock API) | Identity (mock first) |
| W3 | Patients list, patient drawer, command bar search | Patient service |
| W4 | Appointments day view, booking, check-in, undo toasts | Patient service |
| W5 | Home dashboards per role (static data first) | Analytics (mock first) |
| W6 | Pharmacy stock and alerts | Pharmacy service |
| W7 | Billing invoices and payments | Pharmacy & Billing service |
| W8 | Live updates (SignalR), AI draft panel | SignalR hub, AI service |
| W9 | Settings and user management, keyboard shortcuts, accessibility pass | Identity |
| W10 | Performance pass against budgets, Playwright suite, deploy to free host | All |

Each step is shippable on its own, and steps W1 to W5 can be shown with mock data before the backend is complete.

---

## 10. Decisions Needed From You

1. **Framework:** React (recommended) or Angular?
2. **UI direction:** the mockup uses a teal, calm clinical look. Keep it, or choose another color?
3. **Home dashboards:** is one screen per role correct, or should Admin have a separate "Operations" page?
4. **Scope for v1:** Is it fine to leave out drag-and-drop rescheduling and the patient portal?
5. **Mock data first:** OK to build W1 to W5 against mock data before the backend endpoints exist?

Once you approve (or change) these, I will scaffold `src/web` and start with step W1.
