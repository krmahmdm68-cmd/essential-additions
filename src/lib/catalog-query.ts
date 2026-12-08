import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getCatalog } from "./store.functions";

export const catalogOptions = queryOptions({ queryKey: ["catalog"], queryFn: () => getCatalog(), staleTime: 30_000 });
export function useCatalog() { return useSuspenseQuery(catalogOptions).data; }