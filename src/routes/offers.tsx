import { useCatalog } from "@/lib/catalog-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgePercent, ChevronLeft, ShoppingBasket } from "lucide-react";

import { queryProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/offers")({
  head: () => pageHead("العروض والخصومات | سوبر ماركت أبو عمار", "اكتشف أحدث عروض وخصومات سوبر ماركت أبو عمار على البقالة والخضروات ومستلزمات البيت."),
  component: OffersPage,
});

function OffersPage() {
  const { products } = useCatalog();
  const offers = queryProducts(products, { onlyOffers: true, sort: "discount" });
  const savings = products.reduce((sum, product) => sum + (product.oldPrice ? product.oldPrice - product.price : 0), 0);

  return (
    <div>
      <section className="bg-[image:var(--gradient-hero)] text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between md:py-16">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-xs font-black text-accent-foreground"><BadgePercent className="h-4 w-4" /> عروض مختارة</div>
            <h1 className="text-4xl font-black leading-tight md:text-5xl">وفّر أكتر في كل طلب</h1>
            <p className="mt-3 max-w-xl text-primary-foreground/80">خصومات على أساسيات البيت والخضروات والفطار ومستلزمات العناية. اختار اللي يناسبك وأضفه للسلة.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:w-80">
            <div className="rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 p-5 text-center backdrop-blur"><div className="text-3xl font-black text-accent">{offers.length}</div><div className="mt-1 text-xs font-bold">منتج عليه خصم</div></div>
            <div className="rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 p-5 text-center backdrop-blur"><div className="text-3xl font-black text-accent">{savings}</div><div className="mt-1 text-xs font-bold">ج.م إجمالي قيمة الخصومات</div></div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"><Link to="/" className="hover:text-primary">الرئيسية</Link><ChevronLeft className="h-4 w-4" /><span className="font-bold text-foreground">العروض</span></div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-2xl font-black">كل الخصومات الحالية</h2><p className="mt-1 text-sm text-muted-foreground">مرتبة من أعلى نسبة خصم للأقل</p></div>
          <Link to="/products" className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm font-black text-primary hover:bg-secondary"><ShoppingBasket className="h-4 w-4" /> تسوق كل المنتجات</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {offers.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </main>
    </div>
  );
}
