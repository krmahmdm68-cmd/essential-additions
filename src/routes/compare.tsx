import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Scale, ShoppingCart, Trash2, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/lib/catalog-query";
import { useCompare } from "@/lib/compare";
import { useCart } from "@/lib/cart";
import { categories } from "@/data/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/compare")({
  head: () => pageHead("قارن المنتجات | أسواق أبو عمار", "قارن أسعار ووحدات وخصومات حتى ثلاثة منتجات من أسواق أبو عمار جنب بعض قبل ما تضيف للسلة."),
  component: ComparePage,
});

function ComparePage() {
  const { products } = useCatalog();
  const { ids, toggle, clear } = useCompare();
  const { add } = useCart();
  const selected = ids.flatMap((id) => {
    const product = products.find((item) => item.id === id);
    return product ? [product] : [];
  });

  if (selected.length === 0) return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-24">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-secondary text-primary"><Scale className="h-10 w-10" /></div>
      <h1 className="mt-6 text-3xl font-black">حيرتك بين منتجين؟ قارنهم هنا</h1>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">اضغط علامة المقارنة على أي منتج، وتقدر تجمع لحد 3 منتجات وتشوف السعر والوحدة والخصم جنب بعض.</p>
      <Link to="/products" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-black text-primary-foreground">اختار المنتجات <ArrowLeft className="h-5 w-5" /></Link>
    </div>
  );

  const lowestPrice = Math.min(...selected.map((product) => product.price));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="flex items-center gap-2 text-xs font-bold text-primary"><Scale className="h-4 w-4" /> مقارنة واضحة قبل الشراء</div><h1 className="mt-2 text-3xl font-black md:text-4xl">قارن اختياراتك</h1><p className="mt-2 text-sm text-muted-foreground">{selected.length} من 3 منتجات • الأسعار من الكتالوج الحالي</p></div>
        <Button variant="ghost" onClick={clear} className="rounded-xl border px-4 py-2 text-sm font-bold text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /> امسح المقارنة</Button>
      </div>

      <div className="mt-7 overflow-x-auto rounded-2xl border bg-card shadow-sm">
        <div className="min-w-[720px]">
          <div className="grid border-b bg-secondary/50" style={{ gridTemplateColumns: `150px repeat(${selected.length}, minmax(0, 1fr))` }}>
            <div className="flex items-center p-4 text-sm font-black text-muted-foreground">المنتج</div>
            {selected.map((product) => <div key={product.id} className="relative border-r p-4"><Button variant="ghost" onClick={() => toggle(product.id)} aria-label={`احذف ${product.name} من المقارنة`} className="absolute left-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90 p-0 shadow-sm hover:bg-muted"><X className="h-4 w-4" /></Button><Link to="/product/$productId" params={{ productId: product.id }}><img src={product.image} alt={product.name} className="aspect-[4/3] w-full rounded-xl object-cover" /><h2 className="mt-3 line-clamp-2 min-h-12 font-black hover:text-primary">{product.name}</h2></Link>{product.price === lowestPrice && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[10px] font-black text-accent-foreground"><Trophy className="h-3 w-3" /> أقل سعر في المقارنة</span>}</div>)}
          </div>

          <CompareRow label="السعر" selected={selected} render={(product) => <span className="text-xl font-black text-primary">{product.price} ج.م</span>} />
          <CompareRow label="السعر قبل الخصم" selected={selected} render={(product) => product.oldPrice ? <span className="line-through">{product.oldPrice} ج.م</span> : <span>—</span>} />
          <CompareRow label="قيمة الخصم" selected={selected} render={(product) => product.oldPrice ? <span className="font-black text-primary">وفّر {product.oldPrice - product.price} ج.م</span> : <span>مفيش خصم</span>} />
          <CompareRow label="وحدة البيع" selected={selected} render={(product) => <span className="font-bold">{product.unit}</span>} />
          <CompareRow label="القسم" selected={selected} render={(product) => { const category = categories.find((item) => item.id === product.categoryId); return <Link to="/products" search={{ cat: product.categoryId }} className="font-bold hover:text-primary">{category?.icon} {category?.name}</Link>; }} />
          <CompareRow label="التوفر" selected={selected} render={(product) => <span className="inline-flex items-center gap-1.5 font-bold">{product.stock !== 0 ? <><Check className="h-4 w-4 text-primary" /> متاح للطلب</> : "غير متاح حاليًا"}</span>} />
          <div className="grid" style={{ gridTemplateColumns: `150px repeat(${selected.length}, minmax(0, 1fr))` }}>
            <div className="p-4 text-sm font-black text-muted-foreground">إضافة للسلة</div>
            {selected.map((product) => <div key={product.id} className="border-r p-4"><Button variant="ghost" disabled={product.stock === 0} onClick={() => { add(product.id); toast.success(`اتضاف ${product.name} للسلة`); }} className="w-full rounded-xl bg-primary py-2.5 font-black text-primary-foreground disabled:opacity-50"><ShoppingCart className="h-4 w-4" /> أضف للسلة</Button></div>)}
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-between gap-3"><Link to="/products" className="text-sm font-black text-primary hover:underline">+ ضيف منتجات تانية</Link><Link to="/cart" className="flex items-center gap-1 text-sm font-black text-primary hover:underline">روح للسلة <ArrowLeft className="h-4 w-4" /></Link></div>
    </main>
  );
}

function CompareRow({ label, selected, render }: { label: string; selected: ReturnType<typeof useCatalog>["products"]; render: (product: ReturnType<typeof useCatalog>["products"][number]) => React.ReactNode }) {
  return <div className="grid border-b last:border-0" style={{ gridTemplateColumns: `150px repeat(${selected.length}, minmax(0, 1fr))` }}><div className="bg-secondary/25 p-4 text-sm font-black text-muted-foreground">{label}</div>{selected.map((product) => <div key={product.id} className="border-r p-4 text-sm">{render(product)}</div>)}</div>;
}
