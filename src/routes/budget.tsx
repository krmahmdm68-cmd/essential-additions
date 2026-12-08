import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BadgePercent, CheckCircle2, PackageOpen, ShoppingBasket, Sparkles, Users, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/lib/catalog-query";
import { buildBudgetBasket, type BudgetGoal } from "@/lib/budget-basket";
import { useCart } from "@/lib/cart";
import { categories } from "@/data/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { inputCls } from "@/components/FormField";

export const Route = createFileRoute("/budget")({
  head: () => pageHead("سلة الميزانية الذكية | أسواق أبو عمار", "حدد ميزانيتك وعدد أفراد بيتك، وجهّز سلة متنوعة من منتجات أبو عمار من غير ما تتعدى المبلغ المطلوب."),
  component: BudgetPage,
});

const goals: { id: BudgetGoal; title: string; text: string; icon: string }[] = [
  { id: "mixed", title: "سلة متوازنة", text: "أكل وأساسيات ونضافة", icon: "🧺" },
  { id: "food", title: "أكل البيت", text: "خضار وبقالة وفطار", icon: "🍽️" },
  { id: "essentials", title: "خزين أساسي", text: "أرز وزيت ومعلبات", icon: "🛍️" },
  { id: "cleaning", title: "نضافة وعناية", text: "البيت والعناية الشخصية", icon: "✨" },
];

function BudgetPage() {
  const { products } = useCatalog();
  const { items, setQty } = useCart();
  const [budget, setBudget] = useState(500);
  const [household, setHousehold] = useState(3);
  const [goal, setGoal] = useState<BudgetGoal>("mixed");
  const lines = useMemo(() => buildBudgetBasket(products, { budget, household, goal }), [products, budget, household, goal]);
  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const savings = lines.reduce((sum, line) => sum + ((line.product.oldPrice ?? line.product.price) - line.product.price), 0);
  const remaining = Math.max(0, budget - total);
  const usedPercent = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0;

  const addAll = () => {
    lines.forEach((line) => setQty(line.product.id, (items[line.product.id] ?? 0) + line.qty));
    toast.success(`اتضافت ${lines.length} منتجات لسلتك`);
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-primary-foreground">
        <div aria-hidden="true" className="absolute -left-20 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 right-1/4 h-64 w-64 rounded-full border-[36px] border-primary-foreground/5" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:grid-cols-[1fr_auto] md:py-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-3 py-1.5 text-xs font-bold"><Sparkles className="h-4 w-4 text-accent" /> تسوق أذكى، من غير مفاجآت عند الحساب</div>
            <h1 className="mt-4 text-4xl font-black leading-tight md:text-5xl">سلتك على قد <span className="text-accent">ميزانيتك</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/75 md:text-base">قولنا معاك كام ولمين بتجهّز، وهنختارلك منتجات متنوعة بأسعارها الحالية، والإجمالي مش هيعدّي ميزانيتك.</p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-5 backdrop-blur">
            <WalletCards className="h-12 w-12 text-accent" />
            <div><div className="text-xs font-bold text-primary-foreground/65">ميزانيتك الحالية</div><div className="mt-1 text-3xl font-black">{budget} <span className="text-sm">ج.م</span></div></div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-8 lg:grid-cols-[360px_1fr] lg:py-10">
        <aside className="rounded-2xl border bg-card p-5 shadow-sm lg:sticky lg:top-56">
          <div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary"><WalletCards className="h-5 w-5" /></span><div><h2 className="font-black">ظبط سلتك</h2><p className="text-xs text-muted-foreground">الاختيارات بتتحدث فورًا</p></div></div>

          <div className="mt-6">
            <label htmlFor="budget" className="text-sm font-extrabold">الميزانية بالجنيه</label>
            <input id="budget" type="number" min={50} max={10000} step={50} value={budget} onChange={(event) => setBudget(Number(event.target.value))} className={`${inputCls} mt-2 h-12 text-lg font-black`} />
            <div className="mt-2 flex flex-wrap gap-2">{[300, 500, 1000, 1500].map((value) => <Button key={value} type="button" variant="ghost" onClick={() => setBudget(value)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${budget === value ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{value} ج.م</Button>)}</div>
          </div>

          <div className="mt-6">
            <label htmlFor="household" className="flex items-center gap-2 text-sm font-extrabold"><Users className="h-4 w-4 text-primary" /> عدد أفراد البيت</label>
            <select id="household" value={household} onChange={(event) => setHousehold(Number(event.target.value))} className={`${inputCls} mt-2 h-11`}>{[1, 2, 3, 4, 5, 6, 7, 8].map((value) => <option key={value} value={value}>{value} {value === 1 ? "فرد" : "أفراد"}</option>)}</select>
          </div>

          <fieldset className="mt-6">
            <legend className="text-sm font-extrabold">السلة مخصصة لإيه؟</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">{goals.map((item) => <Button key={item.id} type="button" variant="ghost" onClick={() => setGoal(item.id)} aria-pressed={goal === item.id} className={`h-auto flex-col items-start whitespace-normal rounded-xl border-2 p-3 text-right ${goal === item.id ? "border-primary bg-secondary" : "border-border bg-background"}`}><span className="text-xl">{item.icon}</span><span className="mt-1 text-xs font-black">{item.title}</span><span className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{item.text}</span></Button>)}</div>
          </fieldset>
        </aside>

        <section>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="grid gap-5 bg-secondary/60 p-5 sm:grid-cols-[1fr_auto] sm:items-center md:p-6">
              <div><div className="text-xs font-bold text-primary">السلة المقترحة لـ {household} {household === 1 ? "فرد" : "أفراد"}</div><h2 className="mt-1 text-2xl font-black">{lines.length > 0 ? `${lines.length} اختيارات مناسبة` : "زوّد الميزانية شوية"}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">بنراعي تنوع الأقسام والعروض المتاحة، وتقدر تعدّل الكميات من السلة.</p></div>
              <div className="sm:text-left"><div className="text-3xl font-black text-primary">{total} <span className="text-sm">ج.م</span></div><div className="mt-1 text-xs font-bold text-muted-foreground">فاضلك {remaining} ج.م</div></div>
            </div>
            <div className="h-2 bg-muted"><div className="h-full rounded-l-full bg-primary transition-all duration-500" style={{ width: `${usedPercent}%` }} /></div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-b px-5 py-3 text-xs font-bold text-muted-foreground"><span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-primary" /> {usedPercent}% من الميزانية</span>{savings > 0 && <span className="flex items-center gap-1.5"><BadgePercent className="h-4 w-4 text-primary" /> وفّرت {savings} ج.م من العروض</span>}</div>

            {lines.length > 0 ? <div className="divide-y">{lines.map(({ product, qty }) => {
              const category = categories.find((item) => item.id === product.categoryId);
              return <div key={product.id} className="flex items-center gap-3 p-3.5 transition hover:bg-secondary/40 md:px-5"><Link to="/product/$productId" params={{ productId: product.id }} className="shrink-0"><img src={product.image} alt={product.name} className="h-16 w-16 rounded-xl object-cover md:h-20 md:w-20" loading="lazy" /></Link><div className="min-w-0 flex-1"><Link to="/product/$productId" params={{ productId: product.id }} className="line-clamp-1 text-sm font-black hover:text-primary md:text-base">{product.name}</Link><div className="mt-1 text-xs text-muted-foreground">{category?.icon} {category?.name} • {product.unit}</div>{product.oldPrice && <div className="mt-1 text-[11px] font-bold text-primary">خصم {product.oldPrice - product.price} ج.م</div>}</div><div className="shrink-0 text-left"><div className="font-black text-primary">{product.price * qty} ج.م</div><div className="mt-1 text-[11px] text-muted-foreground">الكمية {qty}</div></div></div>;
            })}</div> : <div className="py-16 text-center"><PackageOpen className="mx-auto h-12 w-12 text-muted-foreground" /><h3 className="mt-4 font-black">مفيش منتجات جوه المبلغ ده</h3><p className="mt-2 text-sm text-muted-foreground">جرّب ميزانية أكبر أو غيّر نوع السلة.</p></div>}
          </div>

          {lines.length > 0 && <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-navy p-4 text-primary-foreground sm:flex-row sm:items-center sm:justify-between"><div><div className="font-black">جاهزة للإضافة بضغطة واحدة</div><div className="mt-1 text-xs text-primary-foreground/65">هتقدر تراجع كل الكميات قبل تأكيد الطلب.</div></div><div className="flex gap-2"><Button variant="ghost" onClick={addAll} className="rounded-xl bg-accent px-5 py-3 font-black text-accent-foreground hover:brightness-105"><ShoppingBasket className="h-5 w-5" /> أضف السلة</Button><Link to="/cart" className="flex items-center gap-1 rounded-xl border border-primary-foreground/20 px-4 py-3 text-sm font-black">راجع الطلب <ArrowLeft className="h-4 w-4" /></Link></div></div>}
        </section>
      </main>
    </div>
  );
}
