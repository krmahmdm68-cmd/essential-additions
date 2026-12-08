import type { ReactNode } from "react";
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-bold">
      {label}
      {children}
    </label>
  );
}
export const inputCls = "w-full rounded-xl border bg-background px-3.5 py-2.5 font-medium outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30";
