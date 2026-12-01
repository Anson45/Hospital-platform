export const pad = (n: number) => String(n).padStart(2, "0");

export const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const fromMin = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const nowHHMM = () => new Date().toTimeString().slice(0, 5);

export const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const weekdayLabel = () =>
  new Date("2026-12-01T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export const money = (n: number) => "$" + n.toLocaleString("en-US");

/** Chart window: 08:00 to 15:00 */
export const DAY_START = 480;
export const DAY_END = 900;
export const DEMO_DAY = "2026-12-01";
export const DOCTORS = ["Dr. Chen", "Dr. Patel", "Dr. Novak"];
export const DEPTS = ["Cardiology", "General", "Orthopedics"];
export const ME = 0;
