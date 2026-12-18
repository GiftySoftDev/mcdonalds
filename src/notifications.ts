import { useEffect, useMemo, useState } from "react";
import type { Order } from "./store";
import { useStore } from "./store";

export type NoteKind = "offer" | "order" | "info";

export interface Note {
  id: string;
  kind: NoteKind;
  title: string;
  body: string;
  /** Sort key. Orders use their real time, the sample notes below use small numbers so they sit under them */
  at: number;
  /** Shown instead of a relative time for notes that are not tied to a moment */
  label?: string;
  /** Where tapping the note goes */
  to?: string;
}

const MIN = 60000;

/** How long after it was placed an order is still being prepared, and then ready to collect */
export const PREPARING_MIN = 3;
export const READY_MIN = 15;

export type OrderStatus = "Preparing" | "Ready to collect" | "Completed";

/** Orders move on by themselves with time, there is no kitchen behind this app */
export const orderStatus = (o: Order, now: number): OrderStatus => {
  const m = (now - o.at) / MIN;
  if (m < PREPARING_MIN) return "Preparing";
  if (m < READY_MIN) return "Ready to collect";
  return "Completed";
};

/** Sample announcements. Edit or replace these with your own content */
const ANNOUNCEMENTS: Note[] = [
  {
    id: "offer-milkshakes",
    kind: "offer",
    title: "Two milkshakes, one price",
    body: "Pick any two milkshakes this weekend and the cheaper one is on us.",
    at: 3,
    label: "This weekend",
    to: "/menu?category=drinks",
  },
  {
    id: "offer-cheese",
    kind: "offer",
    title: "Free cheese upgrade",
    body: "Add extra cheese to any burger at no cost until Sunday.",
    at: 2,
    label: "This week",
    to: "/menu?category=burgers",
  },
  {
    id: "new-strawberry",
    kind: "info",
    title: "New: Strawberry Milkshake",
    body: "Fresh strawberries, blended thick. Find it in the Drinks menu.",
    at: 1,
    label: "New",
    to: "/product/strawberry-milkshake",
  },
];

export const buildNotes = (orders: Order[], now: number): Note[] => {
  const fromOrders = orders.flatMap<Note>((o) => {
    const items = o.lines.reduce((n, l) => n + l.qty, 0);
    const list: Note[] = [];
    if ((now - o.at) / MIN >= PREPARING_MIN) {
      list.push({
        id: `${o.id}-ready`,
        kind: "order",
        title: `Order #${o.number} is ready`,
        body: "It is waiting for you at the counter.",
        at: o.at + PREPARING_MIN * MIN,
        to: "/orders",
      });
    }
    list.push({
      id: `${o.id}-placed`,
      kind: "order",
      title: `Order #${o.number} placed`,
      body: `We are getting your ${items} ${items === 1 ? "item" : "items"} ready.`,
      at: o.at,
      to: "/orders",
    });
    return list;
  });
  return [...fromOrders, ...ANNOUNCEMENTS].sort((a, b) => b.at - a.at);
};

/** Re-renders now and then so relative times and order statuses stay current */
export const useNow = (every = 15000) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
};

export const useNotes = () => {
  const { orders, readIds } = useStore();
  const now = useNow();
  const notes = useMemo(() => buildNotes(orders, now), [orders, now]);
  const unread = notes.filter((n) => !readIds.includes(n.id)).length;
  return { notes, unread, now };
};
