import { useCatalog } from "./catalog-query";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { type Product } from "@/data/store";

type CartCtx = {
  items: Record<string, number>;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  lines: { product: Product; qty: number }[];
  count: number;
  total: number;
};
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [items, setItems] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("aa-cart");
      if (raw) { const parsed: unknown = JSON.parse(raw); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setItems(Object.fromEntries(Object.entries(parsed).filter(([id,qty]) => products.some((p) => p.id === id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= 999))); }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) { try { localStorage.setItem("aa-cart", JSON.stringify(items)); } catch {} }
  }, [items, ready]);

  const setQty = (id: string, qty: number) =>
    setItems((s) => {
      const n = { ...s };
      if (!Number.isFinite(qty) || !Number.isInteger(qty)) return s;
      const product = products.find((p) => p.id === id);
      if (!product || qty > 999 || (product.stock != null && qty > product.stock)) return s;
      if (qty <= 0) delete n[id];
      else n[id] = qty;
      return n;
    });
  const lines = Object.entries(items).flatMap(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    return product ? [{ product, qty }] : [];
  });
  return (
    <Ctx.Provider
      value={{
        items,
        add: (id) => setQty(id, (items[id] ?? 0) + 1),
        setQty,
        clear: () => setItems({}),
        lines,
        count: lines.reduce((a, l) => a + l.qty, 0),
        total: lines.reduce((a, l) => a + l.qty * l.product.price, 0),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
