import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useCatalog } from "@/lib/catalog-query";

export const COMPARE_LIMIT = 3;

type CompareResult = { ids: string[]; status: "added" | "removed" | "limit" };

export function toggleCompareId(current: string[], id: string): CompareResult {
  if (current.includes(id)) return { ids: current.filter((item) => item !== id), status: "removed" };
  if (current.length >= COMPARE_LIMIT) return { ids: current, status: "limit" };
  return { ids: [...current, id], status: "added" };
}

type CompareContextValue = {
  ids: string[];
  toggle: (id: string) => CompareResult["status"];
  clear: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem("aa-compare") ?? "[]");
      if (Array.isArray(parsed)) {
        setIds(parsed.filter((id): id is string => typeof id === "string" && products.some((product) => product.id === id)).slice(0, COMPARE_LIMIT));
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try { localStorage.setItem("aa-compare", JSON.stringify(ids)); } catch {}
    }
  }, [ids, ready]);

  const toggle = (id: string) => {
    const result = toggleCompareId(ids, id);
    setIds(result.ids);
    return result.status;
  };

  return <CompareContext.Provider value={{ ids, toggle, clear: () => setIds([]) }}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare outside provider");
  return context;
}
