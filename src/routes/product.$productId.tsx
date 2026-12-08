import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, Minus, PackageCheck, Plus, Scale, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/lib/catalog-query";
import { useCart } from "@/lib/cart";
import { useCompare } from "@/lib/compare";
import { categories } from "@/data/store";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/product/$productId")({
  head: () => pageHead("تفاصيل المنتج | أسواق أبو عمار", "شوف سعر المنتج ووحدة البيع والتوفر، وقارنه بمنتجات تانية قبل إضافته لسلة أبو عمار."),
  component: ProductPage,
});

function ProductPage() {
  const { productId } = Route.useParams();
  const { products } = useCatalog();
  const product = products.find((item) => item.id === productId);
  const { items, setQty } = useCart();
  const { ids, toggle } = useCompare();
  const [qty, setLocalQty] = useState(1);

  if (!product) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><div className="text-5xl">🔎</div><h1 className="mt-4 text-2xl font-black">المنتج ده مش موجود</h1><p className="mt-2 text-muted-foreground">ممكن يكون اتشال من الكتالوج أو الرابط غلط.</p><Link to="/products" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-black text-primary-foreground">تصفح المنتجات</Link></div>;

  const category = categories.find((item) => item.id === product.categoryId);
  const related = products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 4);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const maxQty = product.stock == null ? 99 : Math.max(1, Math.min(99, product.stock));
  const compared = ids.includes(product.id);

  const addToCart = () => {
    setQty(product.id, (items[product.id] ?? 0) + qty);
    toast.success(`اتضاف ${qty} × ${product.name} للسلة`);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 md:py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">الرئيسية</Link><ChevronLeft className="h-3.5 w-3.5" /><Link to="/products" search={{ cat: product.categoryId }} className="hover:text-primary">{category?.name}</Link><ChevronLeft className="h-3.5 w-3.5" /><span className="font-bold text-foreground">{product.name}</span></nav>

      <section className="grid overflow-hidden rounded-2xl border bg-card shadow-sm lg:grid-cols-2">
        <div className="relative bg-secondary/60 p-5 md:p-8"><div className="overflow-hidden rounded-2xl bg-muted"><img src={product.image} alt={product.name} className="aspect-square h-full w-full object-cover" /></div>{discount > 0 && <span className="absolute right-10 top-10 rounded-xl bg-accent px-4 py-2 text-sm font-black text-accent-foreground shadow-lg">خصم {discount}%</span>}<span className="absolute bottom-10 right-10 rounded-xl bg-card/90 px-3 py-2 text-xs font-bold shadow-sm backdrop-blur">{category?.icon} {category?.name}</span></div>
        <div className="flex flex-col p-6 md:p-9">
          <div className="flex items-center gap-2 text-xs font-bold text-primary"><span className="h-2 w-2 rounded-full bg-primary" />{product.stock === 0 ? "غير متاح حاليًا" : product.stock == null ? "متاح للطلب" : `متاح — باقي ${product.stock}`}</div>
          <h1 className="mt-3 text-3xl font-black leading-snug md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{product.description || `من قسم ${category?.name}، متاح بوحدة ${product.unit}. اطلبه أونلاين وراجع الكمية المناسبة ليك قبل تأكيد الطلب.`}</p>
          <div className="mt-6 flex flex-wrap items-end gap-3 border-y py-5"><div><span className="text-4xl font-black text-primary">{product.price}</span> <span className="font-black text-primary">ج.م</span></div>{product.oldPrice && <span className="pb-1 text-lg text-muted-foreground line-through">{product.oldPrice} ج.م</span>}<span className="mr-auto rounded-full bg-secondary px-3 py-1.5 text-xs font-bold">الوحدة: {product.unit}</span></div>

          <div className="mt-6"><div className="mb-2 text-sm font-black">اختار الكمية</div><div className="flex items-center gap-3"><div className="flex h-12 items-center gap-2 rounded-xl bg-secondary p-1.5"><Button variant="ghost" type="button" aria-label="زيادة الكمية" disabled={qty >= maxQty} onClick={() => setLocalQty((value) => Math.min(maxQty, value + 1))} className="grid h-9 w-9 place-items-center rounded-lg bg-primary p-0 text-primary-foreground"><Plus className="h-4 w-4" /></Button><span className="min-w-8 text-center text-lg font-black">{qty}</span><Button variant="ghost" type="button" aria-label="تقليل الكمية" disabled={qty <= 1} onClick={() => setLocalQty((value) => Math.max(1, value - 1))} className="grid h-9 w-9 place-items-center rounded-lg bg-card p-0 text-primary shadow-sm"><Minus className="h-4 w-4" /></Button></div><span className="text-xs text-muted-foreground">الإجمالي: <strong className="text-foreground">{product.price * qty} ج.م</strong></span></div></div>

          <div className="mt-6 grid gap-2 sm:grid-cols-[1fr_auto]"><Button variant="ghost" disabled={product.stock === 0} onClick={addToCart} className="rounded-xl bg-primary px-6 py-3.5 font-black text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"><ShoppingCart className="h-5 w-5" /> أضف للسلة</Button><Button variant="ghost" onClick={() => { const status = toggle(product.id); if (status === "limit") toast.error("المقارنة بتاخد 3 منتجات بس"); }} aria-pressed={compared} className={`rounded-xl border px-5 py-3.5 font-black ${compared ? "border-primary bg-secondary text-primary" : "bg-background"}`}><Scale className="h-5 w-5" /> {compared ? "في المقارنة" : "قارن المنتج"}</Button></div>
          {ids.length > 0 && <Link to="/compare" className="mt-3 text-center text-xs font-black text-primary hover:underline">افتح المقارنة ({ids.length} من 3)</Link>}

          <div className="mt-auto grid grid-cols-3 gap-2 pt-8">{[{ icon: Truck, label: "توصيل لحد البيت" }, { icon: PackageCheck, label: "تجهيز بعناية" }, { icon: ShieldCheck, label: "جودة مضمونة" }].map(({ icon: Icon, label }) => <div key={label} className="rounded-xl bg-secondary/60 p-3 text-center"><Icon className="mx-auto h-5 w-5 text-primary" /><div className="mt-2 text-[11px] font-bold">{label}</div></div>)}</div>
        </div>
      </section>

      {related.length > 0 && <section className="mt-12"><div className="mb-5 flex items-end justify-between"><div><span className="text-xs font-bold text-primary">من نفس القسم</span><h2 className="mt-1 text-2xl font-black">ممكن يعجبك كمان</h2></div><Link to="/products" search={{ cat: product.categoryId }} className="text-sm font-black text-primary hover:underline">كل {category?.name}</Link></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
    </main>
  );
}
