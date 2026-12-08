import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BadgePercent, ChevronLeft, Clock, CreditCard, Headphones, MapPin, PackageCheck, ShieldCheck, ShoppingBasket, Sparkles, Star, Truck } from "lucide-react";
import logo from "@/assets/abu-ammar-logo.png.asset.json";
import { categories, deliveryAreas, paymentMethods, popularProductIds, products, STORE_HERO_IMAGE } from "@/data/store";
import { ProductCard } from "@/components/ProductCard";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () => pageHead("سوبر ماركت أبو عمار | تسوق أونلاين في دمياط الجديدة", "كل احتياجات بيتك من سوبر ماركت أبو عمار: أكثر من 140 منتجًا، عروض يومية، توصيل سريع وكل وسائل الدفع.", STORE_HERO_IMAGE),
  component: Index,
});

const benefits = [
  { icon: Truck, title: "توصيل سريع", text: "لحد باب بيتك" },
  { icon: ShieldCheck, title: "جودة مضمونة", text: "مختارة بعناية" },
  { icon: Clock, title: "مفتوح يومياً", text: "من 8 ص لـ 2 بالليل" },
  { icon: CreditCard, title: "ادفع براحتك", text: "9 طرق دفع مختلفة" },
];

function Index() {
  const deals = products.filter((product) => product.oldPrice).slice(0, 5);
  const popular = popularProductIds.flatMap((id) => {
    const product = products.find((item) => item.id === id);
    return product ? [product] : [];
  }).slice(0, 5);
  const newArrivals = products.filter((product) => ["tea-coffee", "breakfast", "baby", "kitchen", "beauty", "pets"].includes(product.categoryId)).slice(0, 5);
  const dealSavings = deals.reduce((sum, product) => sum + ((product.oldPrice ?? product.price) - product.price), 0);

  return (
    <div className="overflow-hidden">
      <section className="relative bg-[image:var(--gradient-hero)] text-primary-foreground">
        <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[45px] border-primary-foreground/5" />
        <div aria-hidden="true" className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full border-[35px] border-primary-foreground/5" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3.5 py-1.5 text-xs font-bold backdrop-blur"><MapPin className="h-4 w-4 text-accent" /> بنوصل لكل دمياط الجديدة والمناطق المجاورة</div>
            <h1 className="mt-5 max-w-2xl text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">كل اللي بيتك محتاجه<br /><span className="text-accent">يوصلك لحد الباب</span></h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-primary-foreground/80 sm:text-lg">خضار وفاكهة طازة، بقالة، لحوم، ألبان وكل مستلزمات البيت. اطلب في دقايق وادفع بالطريقة اللي تريحك.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/products" className="group flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-black text-accent-foreground shadow-xl transition hover:brightness-105"><ShoppingBasket className="h-5 w-5" /> ابدأ التسوق <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /></Link>
              <Link to="/offers" className="flex items-center gap-2 rounded-lg border border-primary-foreground/30 bg-primary-foreground/10 px-6 py-3.5 font-black backdrop-blur transition hover:bg-primary-foreground/20"><BadgePercent className="h-5 w-5 text-accent" /> شوف العروض</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-primary-foreground/15 pt-5 text-xs font-semibold text-primary-foreground/75">
              <span><strong className="ml-1 text-xl font-black text-primary-foreground">{products.length}</strong> منتج</span>
              <span><strong className="ml-1 text-xl font-black text-primary-foreground">{categories.length}</strong> قسم</span>
              <span><strong className="ml-1 text-xl font-black text-primary-foreground">{paymentMethods.length}</strong> طرق دفع</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="overflow-hidden rounded-lg border-4 border-primary-foreground/15 shadow-2xl">
              <img src={STORE_HERO_IMAGE} alt="مشتريات طازجة من سوبر ماركت أبو عمار" fetchPriority="high" className="h-80 w-full object-cover sm:h-96 lg:h-[430px]" />
            </div>
            <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-lg bg-card p-3 text-card-foreground shadow-2xl sm:right-7 sm:p-4">
              <img src={logo.url} alt="" className="h-12 w-12 rounded-full sm:h-14 sm:w-14" />
              <div><div className="text-sm font-black text-primary sm:text-base">أبو عمار</div><div className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-muted-foreground"><Star className="h-3.5 w-3.5 fill-accent text-accent" /> جودة تقدر تثق فيها</div></div>
            </div>
            <div className="absolute -top-4 left-3 rounded-lg bg-accent px-4 py-3 text-accent-foreground shadow-xl sm:left-7"><div className="text-[10px] font-bold">خصومات على مختارات</div><div className="text-lg font-black">وفّر في طلبك</div></div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-2 max-w-7xl px-4 py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3 rounded-lg border bg-card p-4 shadow-sm">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="h-5 w-5" /></div>
              <div className="min-w-0"><div className="text-sm font-black">{title}</div><div className="mt-0.5 truncate text-xs text-muted-foreground">{text}</div></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><span className="text-xs font-bold text-primary">كل احتياجاتك في مكان واحد</span><h2 className="mt-1 text-2xl font-black md:text-3xl">تسوق حسب القسم</h2></div>
          <Link to="/products" className="flex items-center gap-1 text-sm font-black text-primary hover:underline">كل الأقسام <ChevronLeft className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.slice(0, 12).map((category) => {
            const count = products.filter((product) => product.categoryId === category.id).length;
            return (
              <Link key={category.id} to="/products" search={{ cat: category.id }} className="group overflow-hidden rounded-lg border bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-card)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-muted"><img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /><span className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-xl bg-card/90 text-xl shadow-sm backdrop-blur">{category.icon}</span></div>
                <div className="p-3"><div className="truncate text-sm font-black group-hover:text-primary">{category.name}</div><div className="mt-1 text-[11px] text-muted-foreground">{count} منتجات</div></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/products" search={{ cat: "vegetables" }} className="group relative overflow-hidden rounded-lg bg-primary p-6 text-primary-foreground shadow-lg md:p-8">
            <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full border-[30px] border-primary-foreground/10" />
            <div className="relative"><span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-bold">طازة كل يوم 🥬</span><h2 className="mt-4 text-2xl font-black md:text-3xl">الخضار والفاكهة<br />على مزاجك</h2><p className="mt-2 text-sm text-primary-foreground/75">مختارة بعناية من أجود المحاصيل</p><span className="mt-5 inline-flex items-center gap-1 text-sm font-black text-accent">اطلب الطازج <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /></span></div>
          </Link>
          <Link to="/products" search={{ cat: "cleaning" }} className="group relative overflow-hidden rounded-lg bg-accent p-6 text-accent-foreground shadow-lg md:p-8">
            <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full border-[30px] border-accent-foreground/5" />
            <div className="relative"><span className="rounded-full bg-accent-foreground/10 px-3 py-1 text-xs font-bold">بيت نضيف ومرتب 🏠</span><h2 className="mt-4 text-2xl font-black md:text-3xl">كل مستلزمات<br />النضافة والبيت</h2><p className="mt-2 text-sm text-accent-foreground/70">منظفات، أدوات مطبخ ومستلزمات يومية</p><span className="mt-5 inline-flex items-center gap-1 text-sm font-black">تسوق مستلزمات البيت <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /></span></div>
          </Link>
        </div>
      </section>

      <section className="bg-secondary/65 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-end justify-between gap-3">
            <div><div className="flex items-center gap-2 text-xs font-bold text-primary"><BadgePercent className="h-4 w-4" /> خصم {dealSavings} ج.م على أول 5 عروض</div><h2 className="mt-1 text-2xl font-black md:text-3xl">عروض ما تتفوتش 🔥</h2></div>
            <Link to="/offers" className="flex items-center gap-1 text-sm font-black text-primary hover:underline">كل العروض <ChevronLeft className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">{deals.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between gap-3"><div><span className="text-xs font-bold text-primary">اختيارات عملائنا</span><h2 className="mt-1 text-2xl font-black md:text-3xl">الأكثر طلباً</h2></div><Link to="/products" search={{ sort: "popular" }} className="flex items-center gap-1 text-sm font-black text-primary hover:underline">شوف المزيد <ChevronLeft className="h-4 w-4" /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">{popular.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="relative overflow-hidden rounded-lg bg-navy p-6 text-primary-foreground shadow-xl md:p-10">
          <div aria-hidden="true" className="absolute -left-16 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div><div className="flex items-center gap-2 text-sm font-bold text-accent"><Sparkles className="h-5 w-5" /> مش عارف تبدأ منين؟</div><h2 className="mt-3 text-2xl font-black md:text-3xl">قولنا محتاج إيه والمساعد الذكي يجهزلك قائمتك</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/70">اكتب أكلة، ميزانية أو عدد أفراد أسرتك، وهنرشحلك منتجات من الكتالوج وتضيفها كلها للسلة بضغطة.</p></div>
            <Link to="/assistant" className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-black text-accent-foreground shadow-lg transition hover:brightness-105">جرب مساعد التسوق <ArrowLeft className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="mb-6 flex items-end justify-between gap-3"><div><span className="text-xs font-bold text-primary">أقسام واختيارات جديدة</span><h2 className="mt-1 text-2xl font-black md:text-3xl">وصل حديثاً</h2></div><Link to="/products" search={{ sort: "newest" }} className="flex items-center gap-1 text-sm font-black text-primary hover:underline">كل الجديد <ChevronLeft className="h-4 w-4" /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">{newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>

      <section className="border-y bg-card py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-2">
          <div><div className="flex items-center gap-2 font-black text-primary"><MapPin className="h-5 w-5" /> مناطق التوصيل</div><h2 className="mt-2 text-2xl font-black">قريبين منك أينما كنت</h2><div className="mt-4 flex flex-wrap gap-2">{deliveryAreas.map((area) => <Link key={area} to="/branches" className="rounded-full border bg-background px-3.5 py-2 text-xs font-bold transition hover:border-primary hover:text-primary">{area}</Link>)}</div></div>
          <div><div className="flex items-center gap-2 font-black text-primary"><CreditCard className="h-5 w-5" /> كل وسائل الدفع</div><h2 className="mt-2 text-2xl font-black">ادفع بالطريقة اللي تريحك</h2><div className="mt-4 flex flex-wrap gap-2">{paymentMethods.map((method) => <span key={method.id} className="rounded-full bg-secondary px-3.5 py-2 text-xs font-bold">{method.icon} {method.name}</span>)}</div></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {[{ icon: PackageCheck, title: "تغليف بعناية", text: "بنراجع طلبك ونجهزه بعناية قبل الخروج" }, { icon: Headphones, title: "خدمة قريبة منك", text: "فريقنا متاح للرد على استفساراتك يومياً" }, { icon: ShieldCheck, title: "تسوق براحتك", text: "اختار منتجاتك وطريقة الدفع المناسبة لك" }].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-3 rounded-lg border bg-card p-5"><Icon className="h-6 w-6 shrink-0 text-primary" /><div><h3 className="font-black">{title}</h3><p className="mt-1 text-xs leading-6 text-muted-foreground">{text}</p></div></div>)}
        </div>
      </section>
    </div>
  );
}
