import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { EXTRAS, getProduct, type SizeId } from "./data";

export interface Line {
  key: string;
  id: string;
  size: SizeId;
  temp?: "hot" | "iced";
  extras: string[];
  qty: number;
}
export type NewLine = Omit<Line, "key" | "qty">;

/** A bag line as it was when the order was placed, with the unit price at that time */
export interface OrderLine extends NewLine {
  qty: number;
  unit: number;
}
export interface Order {
  id: string;
  number: number;
  at: number;
  lines: OrderLine[];
  total: number;
}

interface Store {
  lines: Line[];
  count: number;
  subtotal: number;
  unitPrice: (l: Line) => number;
  add: (line: NewLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Saved product ids, newest first */
  saved: string[];
  toggleSaved: (id: string) => void;
  /** Turns the bag into an order and empties the bag. Returns null if the bag is empty */
  placeOrder: () => Order | null;
  orders: Order[];
  /** Puts every line of a past order back in the bag */
  reorder: (o: Order) => void;
  /** Ids of the updates the user has opened */
  readIds: string[];
  markRead: (ids: string[]) => void;
}
const Ctx = createContext<Store | null>(null);

/** Same product + size + temperature + extras = same line in the bag */
export const lineKey = (l: NewLine) =>
  [l.id, l.size, l.temp ?? "", [...l.extras].sort().join("+")].join("|");
const keyOf = lineKey;

const parse = <T,>(raw: string | null | undefined, fallback: T): T => {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet(["mcd:bag", "mcd:saved", "mcd:orders", "mcd:read"])
      .then(([bag, sv, ord, rd]) => {
        setLines(parse(bag[1], []));
        setSaved(parse(sv[1], []));
        setOrders(parse(ord[1], []));
        setReadIds(parse(rd[1], []));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem("mcd:bag", JSON.stringify(lines)).catch(() => {});
  }, [ready, lines]);
  useEffect(() => {
    if (ready) AsyncStorage.setItem("mcd:saved", JSON.stringify(saved)).catch(() => {});
  }, [ready, saved]);
  useEffect(() => {
    if (ready) AsyncStorage.setItem("mcd:orders", JSON.stringify(orders)).catch(() => {});
  }, [ready, orders]);
  useEffect(() => {
    if (ready) AsyncStorage.setItem("mcd:read", JSON.stringify(readIds)).catch(() => {});
  }, [ready, readIds]);

  const add = useCallback((line: NewLine) => {
    const key = keyOf(line);
    setLines((p) =>
      p.some((l) => l.key === key)
        ? p.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
        : [...p, { ...line, key, qty: 1 }],
    );
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setLines((p) =>
        p.map((l) => (l.key === key ? { ...l, qty: Math.max(1, qty) } : l)),
      ),
    [],
  );
  const remove = useCallback(
    (key: string) => setLines((p) => p.filter((l) => l.key !== key)),
    [],
  );
  const clear = useCallback(() => setLines([]), []);

  const toggleSaved = useCallback(
    (id: string) =>
      setSaved((p) => (p.includes(id) ? p.filter((x) => x !== id) : [id, ...p])),
    [],
  );
  const markRead = useCallback(
    (ids: string[]) => setReadIds((p) => Array.from(new Set([...p, ...ids]))),
    [],
  );
  const reorder = useCallback((o: Order) => {
    setLines((p) => {
      const next = [...p];
      for (const ol of o.lines) {
        const key = keyOf(ol);
        const at = next.findIndex((l) => l.key === key);
        if (at >= 0) next[at] = { ...next[at], qty: next[at].qty + ol.qty };
        else
          next.push({
            id: ol.id,
            size: ol.size,
            temp: ol.temp,
            extras: ol.extras,
            key,
            qty: ol.qty,
          });
      }
      return next;
    });
  }, []);

  const value = useMemo<Store>(() => {
    const valid = lines.filter((l) => getProduct(l.id));
    const unitPrice = (l: Line) =>
      (getProduct(l.id)?.price ?? 0) +
      l.extras.reduce((s, e) => s + (EXTRAS.find((x) => x.id === e)?.price ?? 0), 0);
    const subtotal = valid.reduce((s, l) => s + unitPrice(l) * l.qty, 0);
    const placeOrder = (): Order | null => {
      if (!valid.length) return null;
      const at = Date.now();
      const order: Order = {
        id: `o${at}`,
        number: 1000 + orders.length + 1,
        at,
        lines: valid.map((l) => ({
          id: l.id,
          size: l.size,
          temp: l.temp,
          extras: l.extras,
          qty: l.qty,
          unit: unitPrice(l),
        })),
        total: subtotal,
      };
      setOrders((p) => [order, ...p]);
      setLines([]);
      return order;
    };
    return {
      lines: valid,
      count: valid.reduce((n, l) => n + l.qty, 0),
      subtotal,
      unitPrice,
      add,
      setQty,
      remove,
      clear,
      saved,
      toggleSaved,
      placeOrder,
      orders,
      reorder,
      readIds,
      markRead,
    };
  }, [
    lines,
    add,
    setQty,
    remove,
    clear,
    saved,
    toggleSaved,
    orders,
    reorder,
    readIds,
    markRead,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
};
