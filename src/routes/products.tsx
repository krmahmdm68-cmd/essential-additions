import { useCatalog } from "@/lib/catalog-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, Search, SlidersHorizontal, BadgePercent } from "lucide-react";

import { ProductCard } from "@/components/ProductCard";
import { pageHead } from "@/lib/head";
import { inputCls } from "@/components/FormField";
import { queryProducts, type SortOption } from "@/lib/catalog";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "recommended", label: "الترتيب المقترح" },
  { value: "popular", label: "الأكثر طلباً" },
  { value: "newest", label: "وصل حديثاً" },
  { value: "price-asc", label: "السعر: من الأقل للأعلى" },
  { value: "price-desc", label: "السعر: من الأعلى للأقل" },
  { value: "discount", label: "أعلى نسبة خصم" },
];
const sortValues = sortOptions.map((option) => option.value);

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(typeof search["cat"] === "string" ? { cat: search["cat"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["sort"] === "string" && sortValues.includes(search["sort"] as SortOption) ? { sort: search["sort"] as SortOption } : {}),
  }) as { cat?: string; q?: string; sort?: SortOption },
  head: () => pageHead("تسوق كل المنتجات | سوبر ماركت أبو عمار", "تصفح أكثر من 140 منتجًا في 22 قسمًا: خضار، فاكهة، بقالة، ألبان، منظفات، عناية بالبيت والطفل والحيوانات الأليفة."),
  component: ProductsPage,
});

function ProductsPage() {
  const { categories, products } = useCatalog();
  const { cat, q, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = queryProducts(products, { ...(cat ? { categoryId: cat } : {}), ...(q ? { query: q } : {}), ...(sort ? { sort } : {}) });
  const current = categories.find((category) => category.id === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 md:py-10">
      <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">الرئيسية</Link><ChevronLeft className="h-3.5 w-3.5" /><Link to="/products" className="hover:text-primary">المنتجات</Link>{current && <><ChevronLeft className="h-3.5 w-3.5" /><span className="font-bold text-foreground">{current.name}</span></>}</div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-col gap-4 bg-secondary/60 p-5 md:flex-row md:items-center md:justify-between md:p-7">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-primary"><span>توصيل سريع</span><span className="h-1 w-1 rounded-full bg-primary" /><span>منتجات مختارة بعناية</span></div>
            <h1 className="text-3xl font-black md:text-4xl">{current ? `${current.icon} ${current.name}` : "كل اللي بيتك محتاجه"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{q ? `نتائج البحث عن «${q}»` : current ? `تصفح ${list.length} منتج في قسم ${current.name}` : `اختار من ${products.length} منتج في ${categories.length} قسمًا`}</p>
          </div>
          <Link to="/offers" className="inline-flex w-fit items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-black text-accent-foreground shadow-sm transition hover:brightness-105"><BadgePercent className="h-5 w-5" /> شوف العروض</Link>
        </div>
        <div className="p-4 md:p-5">
          <label className="relative block">
            <span className="sr-only">ابحث داخل المنتجات</span>
            <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input value={q ?? ""} onChange={(event) => navigate({ search: (previous) => ({ ...previous, q: event.target.value }), replace: true })} placeholder="اكتب اسم المنتج أو القسم اللي بتدور عليه..." className={`${inputCls} h-12 pr-12`} />
          </label>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden overflow-hidden rounded-lg border bg-card lg:block lg:sticky lg:top-56">
          <div className="border-b p-4 font-black">تسوق حسب القسم</div>
          <nav className="max-h-[65vh] overflow-y-auto p-2">
            <Link to="/products" search={{}} className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition ${!cat ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}><span>كل المنتجات</span><span className="text-xs opacity-70">{products.length}</span></Link>
            {categories.map((category) => {
              const count = products.filter((product) => product.categoryId === category.id).length;
              return <Link key={category.id} to="/products" search={{ cat: category.id }} className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition ${cat === category.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}><span className="flex min-w-0 items-center gap-2"><span>{category.icon}</span><span className="truncate">{category.name}</span></span><span className="text-xs opacity-70">{count}</span></Link>;
            })}
          </nav>
        </aside>

        <section>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            <Link to="/products" search={{}} className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold ${!cat ? "bg-primary text-primary-foreground" : "bg-card"}`}>الكل</Link>
            {categories.map((category) => <Link key={category.id} to="/products" search={{ cat: category.id }} className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold ${cat === category.id ? "bg-primary text-primary-foreground" : "bg-card"}`}>{category.icon} {category.name}</Link>)}
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
            <div className="px-1 text-sm"><span className="font-black">{list.length}</span> <span className="text-muted-foreground">منتج متاح</span></div>
            <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><SlidersHorizontal className="h-4 w-4" /><span>ترتيب حسب</span>
              <select value={sort ?? "recommended"} onChange={(event) => navigate({ search: (previous) => ({ ...previous, sort: event.target.value as SortOption }) })} className="rounded-xl border bg-background px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-primary">
                {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {list.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          {list.length === 0 && (
            <div className="rounded-lg border bg-card py-16 text-center"><div className="text-5xl">🔎</div><h2 className="mt-4 text-xl font-black">ملقيناش نتائج مطابقة</h2><p className="mt-2 text-sm text-muted-foreground">جرب كلمة تانية أو تصفح كل الأقسام.</p><Link to="/products" search={{}} className="mt-5 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-black text-primary-foreground">عرض كل المنتجات</Link></div>
          )}
        </section>
      </div>
    </div>
  );
}
