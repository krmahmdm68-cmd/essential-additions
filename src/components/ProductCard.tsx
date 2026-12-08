import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus, Minus } from "lucide-react";
import { categories, type Product } from "@/data/store";
import { useCart } from "@/lib/cart";

export function ProductCard({ product }: { product: Product }) {
  const { items, add, setQty } = useCart();
  const qty = items[product.id] ?? 0;
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const category = categories.find((item) => item.id === product.categoryId);

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-card)]">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-foreground/15 to-transparent" />
        {off > 0 && <span className="absolute right-2.5 top-2.5 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-black text-accent-foreground shadow-sm">خصم {off}%</span>}
        <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-card/90 px-2 py-1 text-[10px] font-bold text-muted-foreground backdrop-blur">{category?.icon} {category?.name}</span>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="line-clamp-2 min-h-10 text-sm font-extrabold leading-5">{product.name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{product.unit}</p>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="whitespace-nowrap text-lg font-black text-primary">{product.price} <span className="text-xs">ج.م</span></div>
            <div className="h-4 text-[11px] text-muted-foreground line-through">{product.oldPrice ? `${product.oldPrice} ج.م` : ""}</div>
          </div>
          {qty === 0 ? (
            <Button variant="ghost" onClick={() => { add(product.id); toast.success(`اتضاف ${product.name} للسلة`); }} aria-label={`أضف ${product.name} للسلة`} className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-black text-primary-foreground shadow-sm transition hover:bg-primary/90 active:scale-95"><Plus className="h-4 w-4" /> أضف</Button>
          ) : (
            <div className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-secondary p-1">
              <Button variant="ghost" aria-label={`زيادة ${product.name}`} onClick={() => setQty(product.id, qty + 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground transition hover:bg-primary/90"><Plus className="h-4 w-4" /></Button>
              <span className="min-w-4 text-center text-sm font-black">{qty}</span>
              <Button variant="ghost" aria-label={`تقليل ${product.name}`} onClick={() => setQty(product.id, qty - 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-card text-primary shadow-sm transition hover:bg-muted"><Minus className="h-4 w-4" /></Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
