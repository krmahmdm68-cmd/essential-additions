import { useCatalog } from "@/lib/catalog-query";
import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { askAssistant } from "@/lib/assistant.functions";

import { useCart } from "@/lib/cart";
import { inputCls } from "@/components/FormField";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/assistant")({
  head: () => pageHead("مساعد التسوق الذكي | أبو عمار", "اكتب محتاج إيه والمساعد يقترحلك المنتجات المناسبة من سوبر ماركت أبو عمار."),
  component: Page,
});

const examples = ["عايز أعمل غدا محشي لـ 6 أفراد", "خزين الشهر لأسرة 4 أفراد بميزانية 1500 جنيه", "فطار صحي للأسبوع", "مستلزمات تنظيف البيت"];

function Page() {
  const { products } = useCatalog();
  const [need, setNeed] = useState("");
  const ask = useServerFn(askAssistant);
  const m = useMutation({ mutationFn: (n: string) => ask({ data: { need: n } }) });
  const { setQty, items } = useCart();
  const res = m.data;
  const lines = (res?.items ?? []).flatMap((s) => {
    const p = products.find((x) => x.id === s.id);
    return p ? [{ ...s, p }] : [];
  });
  const total = lines.reduce((a, l) => a + l.p.price * l.qty, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="flex items-center gap-2 text-3xl font-black"><Sparkles className="h-7 w-7 text-accent" /> مساعد التسوق الذكي</h1>
      <p className="mt-2 text-muted-foreground">اكتب محتاج إيه، وهنقترحلك المنتجات المناسبة من عندنا.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (need.trim().length >= 3) m.mutate(need); }} className="mt-6 space-y-3 rounded-lg border bg-card p-5">
        <textarea rows={3} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="مثال: عايز أعمل عزومة لـ 8 أفراد فيها فراخ ورز وسلطة" className={inputCls} aria-label="احتياجاتك" />
        <div className="flex flex-wrap gap-2">
          {examples.map((x) => <Button variant="ghost" type="button" key={x} onClick={() => setNeed(x)} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">{x}</Button>)}
        </div>
        <Button variant="ghost" disabled={m.isPending || need.trim().length < 3} className="w-full rounded-xl bg-primary py-3 font-black text-primary-foreground disabled:opacity-60">{m.isPending ? "بنجهزلك الاقتراحات..." : "اقترح عليا"}</Button>
      </form>

      {res?.error && <p className="mt-6 rounded-xl bg-destructive/10 p-4 font-bold text-destructive">{res.error}</p>}
      {m.isError && <p className="mt-6 rounded-xl bg-destructive/10 p-4 font-bold text-destructive">حصلت مشكلة، جرب تاني</p>}
      {lines.length > 0 && (
        <div className="mt-6 space-y-3">
          {res?.intro && <p className="rounded-xl bg-secondary p-4 font-semibold">{res.intro}</p>}
          <div className="divide-y rounded-lg border bg-card">
            {lines.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-3">
                <img src={l.p.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold">{l.p.name} <span className="text-sm text-muted-foreground">× {l.qty}</span></div>
                  <div className="text-xs text-muted-foreground">{l.reason}</div>
                </div>
                <div className="shrink-0 font-black text-primary">{l.p.price * l.qty} ج.م</div>
              </div>
            ))}
          </div>
          <Button variant="ghost" onClick={() => { lines.forEach((l) => setQty(l.id, (items[l.id] ?? 0) + l.qty)); toast.success("اتضافت كل المنتجات للسلة"); }} className="w-full rounded-xl bg-accent py-3 font-black text-accent-foreground">
            أضف الكل للسلة ({total} ج.م)
          </Button>
        </div>
      )}
      {res && !res.error && lines.length === 0 && <p className="mt-6 text-center font-bold text-muted-foreground">مالقيناش منتجات مناسبة، جرب توصف بطريقة تانية.</p>}
    </div>
  );
}
