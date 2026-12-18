import { EXTRAS, SIZES } from "./data";
import type { NewLine } from "./store";

/** "Medium · Iced · Extra cheese" */
export const describeLine = (l: NewLine) =>
  [
    SIZES.find((s) => s.id === l.size)?.label,
    l.temp && (l.temp === "hot" ? "Hot" : "Iced"),
    ...l.extras.map((e) => EXTRAS.find((x) => x.id === e)?.label),
  ]
    .filter(Boolean)
    .join(" · ");

/** "Just now", "5 min ago", "2 h ago", "3 d ago", then the date */
export const relTime = (at: number, now: number) => {
  const m = Math.max(0, Math.floor((now - at) / 60000));
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/** "18 Dec, 10:42" */
export const dateTime = (at: number) => {
  const d = new Date(at);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${day}, ${time}`;
};
