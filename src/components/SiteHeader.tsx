import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, MapPin, User, Menu, X, Phone, Clock, Sparkles, Search, ChevronDown, Headphones } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/abu-ammar-logo.png.asset.json";
import { useCart } from "@/lib/cart";
import { categories, paymentMethods, STORE_PHONE, waLink } from "@/data/store";

const mainNav = [
  { to: "/", label: "الرئيسية" },
  { to: "/offers", label: "العروض" },
  { to: "/assistant", label: "مساعد التسوق" },
  { to: "/branches", label: "فروعنا" },
  { to: "/complaints", label: "الشكاوى والاقتراحات" },
] as const;

const mobileNav = [
  ...mainNav.slice(0, 2),
  { to: "/products", label: "كل المنتجات" },
  ...mainNav.slice(2),
  { to: "/leave", label: "طلب إجازة للموظفين" },
] as const;

function WhatsIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.7-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.3.5-.4.5c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.2 1.5Z" />
    </svg>
  );
}

export function SiteHeader() {
  const { count, total } = useCart();
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    void navigate({ to: "/products", search: q ? { q } : {} });
    setOpen(false);
    setCategoriesOpen(false);
  };

  const linkCls = "whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-bold text-foreground/75 transition hover:bg-secondary hover:text-primary xl:px-3 xl:text-sm";
  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="bg-navy text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[11px] font-semibold sm:text-xs">
          <span className="flex min-w-0 items-center gap-1.5 truncate"><MapPin className="h-3.5 w-3.5 shrink-0 text-accent" /> توصيل من فرع دمياط الجديدة - المركزية</span>
          <div className="hidden items-center gap-5 md:flex">
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent" /> يومياً 8 ص - 2 بعد منتصف الليل</span>
            <a href={`tel:${STORE_PHONE}`} className="flex items-center gap-1.5 transition hover:text-accent" dir="ltr"><Phone className="h-3.5 w-3.5" /> {STORE_PHONE}</a>
          </div>
        </div>
      </div>

      <div className="relative border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 md:gap-4">
          <Button variant="ghost" onClick={() => setOpen(true)} aria-label="فتح القائمة" className="rounded-xl p-2 hover:bg-secondary lg:hidden"><Menu className="h-6 w-6" /></Button>
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src={logo.url} alt="سوبر ماركت أبو عمار" className="h-12 w-12 rounded-full ring-2 ring-accent/70" />
            <div className="hidden sm:block">
              <div className="text-base font-black leading-tight text-primary xl:text-lg">سوبر ماركت أبو عمار</div>
              <div className="text-[10px] font-semibold text-muted-foreground">طازج يومياً • جودة وثقة</div>
            </div>
          </Link>

          <form onSubmit={search} role="search" className="mx-auto hidden w-full max-w-xl md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="ابحث في المنتجات" placeholder="ابحث عن منتج أو قسم..." className="h-12 w-full rounded-lg border-2 border-border bg-background pr-12 pl-24 text-sm font-semibold outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
              <Button variant="ghost" className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-primary px-5 py-2 text-sm font-black text-primary-foreground transition hover:bg-primary/90">بحث</Button>
            </div>
          </form>

          <div className="mr-auto flex shrink-0 items-center gap-1.5 md:mr-0 md:gap-2">
            <Link to={signedIn ? "/account" : "/auth"} aria-label={signedIn ? "حسابي" : "تسجيل الدخول"} className="flex items-center gap-2 rounded-xl border px-2.5 py-2.5 text-sm font-bold transition hover:border-primary hover:bg-secondary md:px-3">
              <User className="h-5 w-5" />
              <span className="hidden xl:inline">{signedIn ? "حسابي" : "تسجيل الدخول"}</span>
            </Link>
            <Link to="/cart" className="relative flex items-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-black text-primary-foreground shadow-sm transition hover:bg-primary/90 md:px-4">
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden sm:inline">{count > 0 ? `${total} ج.م` : "السلة"}</span>
              {count > 0 && <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-black text-accent-foreground ring-2 ring-card">{count}</span>}
            </Link>
          </div>
        </div>

        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={search} role="search" className="relative mx-auto max-w-2xl">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="ابحث في المنتجات" placeholder="بتدور على إيه؟" className="h-11 w-full rounded-xl border bg-background pr-10 pl-16 text-sm font-semibold outline-none focus:border-primary" />
            <Button variant="ghost" className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-3 py-1.5 text-xs font-black text-primary-foreground">بحث</Button>
          </form>
        </div>

        <div className="hidden border-t lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-1.5">
            <Button variant="ghost" onClick={() => setCategoriesOpen((value) => !value)} aria-expanded={categoriesOpen} className={`ml-2 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition ${categoriesOpen ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
              <Menu className="h-4 w-4" /> كل الأقسام <ChevronDown className={`h-4 w-4 transition ${categoriesOpen ? "rotate-180" : ""}`} />
            </Button>
            <nav className="flex items-center gap-0.5">
              {mainNav.map((item) => (
                <Link key={item.to} to={item.to} activeOptions={{ exact: item.to === "/" }} className={linkCls} activeProps={{ className: "bg-secondary !text-primary" }}>
                  {item.to === "/assistant" && <Sparkles className="ml-1 inline h-4 w-4 text-primary" />}{item.label}
                </Link>
              ))}
              <Link to="/products" search={{ sort: "popular" }} className={linkCls}>الأكثر طلباً</Link>
              <Link to="/products" search={{ sort: "newest" }} className={linkCls}>وصل حديثاً</Link>
            </nav>
            <a href={waLink("السلام عليكم، عايز أستفسر")} target="_blank" rel="noreferrer" className="mr-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-whatsapp hover:bg-secondary"><Headphones className="h-4 w-4" /> خدمة العملاء</a>
          </div>
        </div>

        {categoriesOpen && (
          <div className="absolute inset-x-0 top-full z-50 hidden px-4 pt-3 lg:block">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-lg border bg-card p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <div><h2 className="text-lg font-black">تسوق كل الأقسام</h2><p className="text-xs text-muted-foreground">اختار القسم ووصل لمنتجاته في ثانية</p></div>
                <Button variant="ghost" onClick={() => setCategoriesOpen(false)} aria-label="إغلاق قائمة الأقسام" className="rounded-lg p-2 hover:bg-secondary"><X className="h-5 w-5" /></Button>
              </div>
              <div className="grid grid-cols-4 gap-2 xl:grid-cols-6">
                {categories.map((category) => (
                  <Link key={category.id} to="/products" search={{ cat: category.id }} onClick={() => setCategoriesOpen(false)} className="group flex items-center gap-3 rounded-xl border p-3 transition hover:border-primary hover:bg-secondary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-xl transition group-hover:bg-card">{category.icon}</span>
                    <span className="text-xs font-extrabold leading-5">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <Button variant="ghost" aria-label="إغلاق" onClick={() => setOpen(false)} className="absolute inset-0 bg-foreground/45 backdrop-blur-sm" />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-card p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2"><img src={logo.url} alt="" className="h-12 w-12 rounded-full" /><div className="font-black text-primary">أبو عمار</div></div>
              <Button variant="ghost" onClick={() => setOpen(false)} aria-label="إغلاق القائمة" className="rounded-xl p-2 hover:bg-secondary"><X className="h-6 w-6" /></Button>
            </div>
            <nav className="grid gap-1">
              {mobileNav.map((item) => (
                <Link key={item.to} to={item.to} onClick={() => setOpen(false)} activeOptions={{ exact: item.to === "/" }} className="rounded-xl px-3 py-3 text-sm font-bold hover:bg-secondary" activeProps={{ className: "bg-secondary text-primary" }}>{item.label}</Link>
              ))}
            </nav>
            <div className="my-4 border-t pt-4">
              <div className="mb-3 text-sm font-black">تسوق حسب القسم</div>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <Link key={category.id} to="/products" search={{ cat: category.id }} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl bg-secondary p-2.5 text-xs font-bold"><span className="text-lg">{category.icon}</span>{category.name}</Link>
                ))}
              </div>
            </div>
            <a href={waLink("السلام عليكم، عايز أستفسر")} target="_blank" rel="noreferrer" className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-whatsapp py-3 font-black text-primary-foreground"><WhatsIcon className="h-5 w-5" /> كلمنا واتساب</a>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4">
        <div className="-translate-y-10 rounded-lg border border-primary-foreground/15 bg-[image:var(--gradient-hero)] p-6 shadow-2xl sm:flex sm:items-center sm:justify-between md:p-8">
          <div>
            <div className="text-xl font-black md:text-2xl">عندك سؤال أو عايز تطلب بسرعة؟</div>
            <div className="mt-1 text-sm text-primary-foreground/80">فريقنا معاك يومياً، كلمنا على واتساب وهنرد عليك.</div>
          </div>
          <a href={waLink("السلام عليكم، عايز أطلب")} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3 font-black text-primary-foreground shadow-lg transition hover:brightness-105 sm:mt-0"><WhatsIcon className="h-5 w-5" /> <span dir="ltr">{STORE_PHONE}</span></a>
        </div>
        <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3"><img src={logo.url} alt="" className="h-14 w-14 rounded-full ring-2 ring-accent/60" loading="lazy" /><div className="text-lg font-black">سوبر ماركت أبو عمار</div></div>
            <p className="mt-4 text-sm leading-7 text-primary-foreground/70">كل احتياجات بيتك في مكان واحد، منتجات مختارة بعناية وتوصيل سريع لحد باب البيت.</p>
          </div>
          <div>
            <div className="mb-4 font-extrabold text-accent">روابط سريعة</div>
            <ul className="space-y-2.5 text-sm text-primary-foreground/75">
              {mobileNav.map((item) => <li key={item.to}><Link to={item.to} className="transition hover:text-accent">{item.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <div className="mb-4 font-extrabold text-accent">الأقسام</div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm text-primary-foreground/75">
              {categories.slice(0, 12).map((category) => <li key={category.id}><Link to="/products" search={{ cat: category.id }} className="transition hover:text-accent">{category.name}</Link></li>)}
            </ul>
            <Link to="/products" className="mt-4 inline-block text-xs font-bold text-accent hover:underline">شوف كل الأقسام ←</Link>
          </div>
          <div>
            <div className="mb-4 font-extrabold text-accent">تواصل معنا</div>
            <ul className="space-y-3 text-sm text-primary-foreground/75">
              <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-accent" /> دمياط الجديدة - المنطقة المركزية</li>
              <li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-accent" /> يومياً 8 ص - 2 بعد منتصف الليل</li>
              <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-accent" /> <a href={`tel:${STORE_PHONE}`} dir="ltr">{STORE_PHONE}</a></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-primary-foreground/10 py-5">
          {paymentMethods.map((method) => <span key={method.id} className="rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-bold">{method.icon} {method.name}</span>)}
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/60">© {new Date().getFullYear()} سوبر ماركت أبو عمار • جميع الحقوق محفوظة</div>
    </footer>
  );
}
