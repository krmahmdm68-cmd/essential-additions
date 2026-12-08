import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Clock } from "lucide-react";
import { branches } from "@/data/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/branches")({
  head: () => pageHead("فروعنا | سوبر ماركت أبو عمار", "فرع سوبر ماركت أبو عمار في دمياط الجديدة - المنطقة المركزية."),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black">فروعنا</h1>
      {branches.map((b) => (
        <div key={b.name} className="mt-6 overflow-hidden rounded-lg border bg-card">
          <iframe title={b.name} className="h-72 w-full" loading="lazy" src="https://www.google.com/maps?q=%D8%AF%D9%85%D9%8A%D8%A7%D8%B7+%D8%A7%D9%84%D8%AC%D8%AF%D9%8A%D8%AF%D8%A9+%D8%A7%D9%84%D9%85%D8%B1%D9%83%D8%B2%D9%8A%D8%A9&output=embed" />
          <div className="space-y-2 p-5">
            <h2 className="text-xl font-black text-primary">{b.name} {b.main && <span className="mr-2 rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">جديد</span>}</h2>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {b.address}</p>
            <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {b.hours}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
