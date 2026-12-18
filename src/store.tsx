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

interface Store {
  lines: Line[];
  count: number;
  subtotal: number;
  unitPrice: (l: Line) => number;
  add: (line: NewLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}
const Ctx = createContext<Store | null>(null);

/** Same product + size + temperature + extras = same line in the bag */
export const lineKey = (l: NewLine) =>
  [l.id, l.size, l.temp ?? "", [...l.extras].sort().join("+")].join("|");
const keyOf = lineKey;

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("mcd:bag")
      .then((raw) => raw && setLines(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem("mcd:bag", JSON.stringify(lines)).catch(() => {});
  }, [ready, lines]);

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

  const value = useMemo<Store>(() => {
    const valid = lines.filter((l) => getProduct(l.id));
    const unitPrice = (l: Line) =>
      (getProduct(l.id)?.price ?? 0) +
      l.extras.reduce(
        (s, e) => s + (EXTRAS.find((x) => x.id === e)?.price ?? 0),
        0,
      );
    return {
      lines: valid,
      count: valid.reduce((n, l) => n + l.qty, 0),
      subtotal: valid.reduce((s, l) => s + unitPrice(l) * l.qty, 0),
      unitPrice,
      add,
      setQty,
      remove,
      clear,
    };
  }, [lines, add, setQty, remove, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
};
