import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, Clock3, PackageOpen, ShoppingBag, TrendingUp, Trophy } from "lucide-react";
import { getOrderAnalytics } from "@/lib/admin.functions";

const money = (value: number) => `${Math.round(value).toLocaleString("ar-EG")} ج.م`;

export function OrderAnalytics() {
  const fetchAnalytics = useServerFn(getOrderAnalytics);
  const analytics = useQuery({ queryKey: ["admin", "order-analytics"], queryFn: () => fetchAnalytics(), staleTime: 30_000 });
  const data = analytics.data;
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-black">تحليل بيانات الطلبات</h1><p className="mt-1 text-sm text-muted-foreground">قراءة أعمق للمنتجات والأيام والساعات الأعلى طلبًا — القسم ده للأدمن فقط.</p></div>
      {analytics.isPending && <p className="py-20 text-center text-muted-foreground">جاري تجهيز التحليلات...</p>}
      {analytics.isError && <p className="rounded-xl bg-destructive/10 p-4 font-bold text-destructive">تعذر تحميل التحليلات.</p>}
      {data && <>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi icon={Trophy} label="أكثر منتج اتباع" value={data.topProducts[0]?.name ?? "لا توجد مبيعات"} sub={data.topProducts[0] ? `${data.topProducts[0].qty} قطعة في ${data.topProducts[0].orders} طلب` : "ابدأ استقبال الطلبات"} />
          <Kpi icon={CalendarDays} label="أقوى يوم في الطلبات" value={data.bestDay?.day ?? "لا توجد بيانات"} sub={data.bestDay ? `${data.bestDay.orders} طلب • ${money(data.bestDay.revenue)}` : "لا توجد طلبات مكتملة أو جارية"} />
          <Kpi icon={Clock3} label="أعلى ساعة طلب" value={data.bestHour?.hour ?? "—"} sub={data.bestHour ? `${data.bestHour.orders} طلب في الساعة دي` : "لا توجد بيانات"} />
          <Kpi icon={ShoppingBag} label="الطلبات المحللة" value={String(data.totalOrders)} sub={`إيراد ${money(data.totalRevenue)} — بدون الملغي`} />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
          <section className="min-w-0 rounded-xl border bg-card p-4"><h2 className="mb-4 flex items-center gap-2 font-black"><CalendarDays className="size-5 text-primary" /> الطلبات حسب يوم الأسبوع</h2><div className="h-72"><ResponsiveContainer><BarChart data={data.weekdays}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="day" fontSize={11} /><YAxis orientation="right" allowDecimals={false} fontSize={11} /><Tooltip /><Bar dataKey="orders" name="عدد الطلبات" fill="var(--chart-2)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
          <section className="min-w-0 rounded-xl border bg-card p-4"><h2 className="mb-4 flex items-center gap-2 font-black"><TrendingUp className="size-5 text-primary" /> أكثر 10 منتجات مبيعًا</h2>{data.topProducts.length ? <ol className="space-y-2">{data.topProducts.slice(0, 10).map((product, index) => <li key={product.id} className="flex items-center gap-3 rounded-lg bg-secondary/45 p-2.5 text-sm"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-card font-black text-primary">{index + 1}</span><div className="min-w-0 flex-1"><div className="truncate font-bold">{product.name}</div><div className="text-xs text-muted-foreground">{product.orders} طلب • {money(product.revenue)}</div></div><strong className="shrink-0">{product.qty} قطعة</strong></li>)}</ol> : <Empty />}</section>
        </div>
        <section className="min-w-0 rounded-xl border bg-card p-4"><h2 className="mb-4 flex items-center gap-2 font-black"><Clock3 className="size-5 text-primary" /> مواعيد استقبال الطلبات خلال اليوم</h2><div className="h-64"><ResponsiveContainer><BarChart data={data.hours}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="hour" fontSize={10} interval={2} /><YAxis orientation="right" allowDecimals={false} fontSize={11} /><Tooltip /><Bar dataKey="orders" name="الطلبات" fill="var(--chart-1)" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      </>}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: typeof Trophy; label: string; value: string; sub: string }) {
  return <article className="rounded-xl border bg-card p-4 shadow-xs"><div className="flex items-center justify-between gap-2 text-xs font-bold text-muted-foreground">{label}<Icon className="size-5 shrink-0 text-primary" /></div><div className="mt-3 break-words text-xl font-black leading-8">{value}</div><p className="mt-1 text-xs leading-5 text-muted-foreground">{sub}</p></article>;
}
function Empty() { return <div className="py-12 text-center"><PackageOpen className="mx-auto size-10 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">لا توجد مبيعات للتحليل بعد.</p></div>; }
