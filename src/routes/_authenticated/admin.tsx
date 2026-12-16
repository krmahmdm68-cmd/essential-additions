import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Boxes, ChevronRight, ClipboardList, Download, LayoutDashboard, LogOut, MessageCircle, MessageSquareWarning, Moon, Pencil, Plus, Printer, Search, ShieldCheck, Sun, Trash2, TrendingUp, Users, CalendarDays, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/admin.functions";
import { StaffManager } from "@/components/admin/StaffManager";
import { SupportInbox } from "@/components/admin/SupportInbox";
import { OrderAnalytics } from "@/components/admin/OrderAnalytics";
import { OrderNotifications } from "@/components/admin/OrderNotifications";
import { ORDER_STATUSES, salesSummary, segmentCustomers, statusLabel, type OrderRow } from "@/lib/admin-stats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const sections = ["dashboard", "orders", "support", "analytics", "staff", "products", "customers", "finance", "complaints", "leaves"] as const;
type Section = (typeof sections)[number];

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ s: z.string().optional() }),
  head: () => ({ meta: [{ title: "لوحة التحكم | أبو عمار" }, { name: "description", content: "لوحة تحكم الإدارة" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

const money = (n: number) => `${Math.round(n).toLocaleString("ar-EG")} ج.م`;
const fmt = (d: string) => new Date(d).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" });
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

type Product = { id: string; name: string; category_id: string | null; price: number; old_price: number | null; unit: string; image: string; description: string; stock: number | null; active: boolean };
type Order = OrderRow & { order_number: string; area: string; address: string; fulfillment: string; subtotal: number; delivery_fee: number; notes: string | null; driver: string | null };

type Access = { isAdmin: boolean; canOrders: boolean; canSupport: boolean; isStaff: boolean; displayName: string };

function useAdminData(access: Access) {
  const orders = useQuery({ queryKey: ["admin", "orders"], enabled: access.isAdmin || access.canOrders, queryFn: async () => { const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(1000); if (error) throw error; return data as unknown as Order[]; } });
  const products = useQuery({ queryKey: ["admin", "products"], enabled: access.isAdmin, queryFn: async () => { const { data, error } = await supabase.from("products").select("*").order("source_position"); if (error) throw error; return data as Product[]; } });
  const categories = useQuery({ queryKey: ["admin", "categories"], enabled: access.isAdmin, queryFn: async () => (await supabase.from("categories").select("id,name").order("position")).data ?? [] });
  return { orders: orders.data ?? [], products: products.data ?? [], categories: categories.data ?? [], loading: ((access.isAdmin || access.canOrders) && orders.isPending) || (access.isAdmin && products.isPending) };
}

function Page() {
  const getAccess = useServerFn(getMyAccess);
  const access = useQuery({ queryKey: ["my-access"], queryFn: () => getAccess() });
  if (access.isPending) return <p className="py-20 text-center">جاري التحميل...</p>;
  if (!access.data || (!access.data.isAdmin && !access.data.canOrders && !access.data.canSupport)) return <div className="px-4 py-20 text-center"><p className="text-xl font-black">الصفحة دي للأدمن وفريق العمل المخول بس</p><Link to="/" className="mt-4 inline-block text-primary underline">الرجوع للمتجر</Link></div>;
  return <Shell access={access.data} />;
}

const nav: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "الرئيسية", icon: LayoutDashboard }, { id: "orders", label: "الطلبات", icon: ClipboardList },
  { id: "support", label: "شات العملاء", icon: MessageCircle }, { id: "analytics", label: "تحليل الطلبات", icon: TrendingUp },
  { id: "staff", label: "الموظفين والصلاحيات", icon: ShieldCheck }, { id: "products", label: "المنتجات والمخزون", icon: Boxes },
  { id: "customers", label: "العملاء", icon: Users }, { id: "finance", label: "المالية والتقارير", icon: Wallet },
  { id: "complaints", label: "الشكاوى", icon: MessageSquareWarning }, { id: "leaves", label: "إجازات الموظفين", icon: CalendarDays },
];

function Shell() {
  const { s } = Route.useSearch();
  const navigate = Route.useNavigate();
  const section: Section = (sections as readonly string[]).includes(s ?? "") ? (s as Section) : "dashboard";
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  const [q, setQ] = useState("");
  const data = useAdminData();
  const lowStock = data.products.filter((p) => p.stock !== null && p.stock <= 5);
  const newOrders = data.orders.filter((o) => o.status === "new").length;
  const go = (id: Section) => navigate({ search: { s: id } });
  const toggleDark = () => { document.documentElement.classList.toggle("dark"); setDark(!dark); };

  return (
    <div dir="rtl" className="flex min-h-screen bg-muted/40 text-foreground">
      <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-l bg-sidebar text-sidebar-foreground transition-all md:flex ${collapsed ? "w-16" : "w-64"}`}>
        <div className="flex h-16 items-center justify-between border-b px-3">
          {!collapsed && <span className="text-lg font-black">أبو عمار <span className="text-xs font-bold text-muted-foreground">إدارة</span></span>}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} aria-label="طي القائمة"><ChevronRight className={`size-4 transition ${collapsed ? "rotate-180" : ""}`} /></Button>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {nav.map((n) => (
            <button key={n.id} onClick={() => go(n.id)} title={n.label} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold transition ${section === n.id ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent"}`}>
              <n.icon className="size-5 shrink-0" />{!collapsed && <span className="truncate">{n.label}</span>}
              {!collapsed && n.id === "orders" && newOrders > 0 && <Badge className="ms-auto">{newOrders}</Badge>}
            </button>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-3 border-t p-4 text-sm font-bold hover:bg-sidebar-accent"><LogOut className="size-5" />{!collapsed && "العودة للمتجر"}</Link>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur">
          <select className="rounded-md border bg-background p-2 text-sm md:hidden" value={section} onChange={(e) => go(e.target.value as Section)}>{nav.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select>
          <div className="relative max-w-md flex-1"><Search className="absolute right-3 top-2.5 size-4 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث برقم الطلب أو اسم العميل أو المنتج..." className="pr-9" /></div>
          <div className="ms-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" className="relative" onClick={() => go("orders")} aria-label="الإشعارات"><Bell className="size-5" />{newOrders + lowStock.length > 0 && <span className="absolute -top-0.5 -left-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">{newOrders + lowStock.length}</span>}</Button>
            <Button variant="ghost" size="icon" onClick={toggleDark} aria-label="الوضع الليلي">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</Button>
          </div>
        </header>
        <main className="p-4 md:p-6">
          {data.loading ? <p className="py-20 text-center">جاري التحميل...</p> :
            section === "dashboard" ? <Dashboard data={data} lowStock={lowStock} go={go} /> :
            section === "orders" ? <Orders orders={data.orders} q={q} /> :
            section === "products" ? <Products products={data.products} categories={data.categories} q={q} /> :
            section === "customers" ? <Customers orders={data.orders} q={q} /> :
            section === "finance" ? <Finance orders={data.orders} /> :
            section === "complaints" ? <Complaints /> : <Leaves />}
        </main>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: typeof TrendingUp }) {
  return <div className="rounded-xl border bg-card p-4 shadow-xs"><div className="flex items-center justify-between text-sm text-muted-foreground">{label}<Icon className="size-4" /></div><div className="mt-2 text-2xl font-black">{value}</div>{sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}</div>;
}
function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border bg-card p-4 shadow-xs ${className}`}><h2 className="mb-3 font-black">{title}</h2>{children}</section>;
}

function Dashboard({ data, lowStock, go }: { data: ReturnType<typeof useAdminData>; lowStock: Product[]; go: (s: Section) => void }) {
  const s = salesSummary(data.orders);
  const customers = new Set(data.orders.map((o) => o.phone)).size;
  const change = s.prevMonth ? Math.round(((s.month - s.prevMonth) / s.prevMonth) * 100) : null;
  const daily = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000); const key = d.toDateString(); return { day: d.toLocaleDateString("ar-EG", { day: "numeric", month: "short" }), sales: data.orders.filter((o) => o.status !== "cancelled" && new Date(o.created_at).toDateString() === key).reduce((a, o) => a + Number(o.total), 0) }; }), [data.orders]);
  const top = useMemo(() => topProducts(data.orders).slice(0, 6), [data.orders]);
  const byStatus = ORDER_STATUSES.map(([k, l]) => ({ name: l, value: data.orders.filter((o) => o.status === k).length })).filter((x) => x.value);
  const byPay = Object.entries(data.orders.reduce<Record<string, number>>((m, o) => ((m[o.payment_method] = (m[o.payment_method] ?? 0) + Number(o.total)), m), {})).map(([name, value]) => ({ name, value }));
  const catName = new Map(data.categories.map((c) => [c.id, c.name]));
  const prodCat = new Map(data.products.map((p) => [p.id, p.category_id]));
  const byCat = Object.entries(lines(data.orders).reduce<Record<string, number>>((m, l) => { const c = catName.get(prodCat.get(l.id) ?? "") ?? "أخرى"; m[c] = (m[c] ?? 0) + l.qty * l.price; return m; }, {})).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">نظرة عامة</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="إجمالي المبيعات" value={money(s.total)} icon={Wallet} sub={`${s.count} طلب`} />
        <Kpi label="مبيعات اليوم" value={money(s.today)} icon={TrendingUp} sub={`الأسبوع: ${money(s.week)}`} />
        <Kpi label="مبيعات آخر 30 يوم" value={money(s.month)} icon={CalendarDays} sub={change === null ? "لا توجد فترة سابقة للمقارنة" : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% عن الشهر السابق`} />
        <Kpi label="متوسط قيمة الطلب" value={money(s.avgOrder)} icon={Users} sub={`${customers} عميل`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="المبيعات آخر 14 يوم" className="lg:col-span-2"><div className="h-64"><ResponsiveContainer><LineChart data={daily}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} orientation="right" /><Tooltip /><Line dataKey="sales" name="المبيعات" stroke="var(--chart-1)" strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer></div></Card>
        <Card title="حالات الطلبات">{byStatus.length ? <div className="h-64"><ResponsiveContainer><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % 5]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div> : <Empty />}</Card>
        <Card title="المبيعات حسب القسم" className="lg:col-span-2">{byCat.length ? <div className="h-64"><ResponsiveContainer><BarChart data={byCat}><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} orientation="right" /><Tooltip /><Bar dataKey="value" name="المبيعات" fill="var(--chart-2)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty />}</Card>
        <Card title="طرق الدفع">{byPay.length ? <div className="h-64"><ResponsiveContainer><PieChart><Pie data={byPay} dataKey="value" nameKey="name" outerRadius={85}>{byPay.map((_, i) => <Cell key={i} fill={COLORS[i % 5]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div> : <Empty />}</Card>
        <Card title="الأكثر مبيعًا">{top.length ? <ul className="space-y-2 text-sm">{top.map((t) => <li key={t.id} className="flex justify-between gap-2"><span className="truncate">{t.name}</span><span className="shrink-0 font-bold">{t.qty} • {money(t.revenue)}</span></li>)}</ul> : <Empty />}</Card>
        <Card title="منخفض المخزون"><ul className="space-y-2 text-sm">{lowStock.slice(0, 8).map((p) => <li key={p.id} className="flex justify-between"><span className="truncate">{p.name}</span><Badge variant="destructive">{p.stock}</Badge></li>)}{!lowStock.length && <li className="text-muted-foreground">لا توجد منتجات منخفضة (المنتجات بدون كمية محددة لا تُحسب)</li>}</ul></Card>
        <Card title="أحدث الطلبات"><ul className="space-y-2 text-sm">{data.orders.slice(0, 6).map((o) => <li key={o.id} className="flex justify-between gap-2"><button className="truncate text-start hover:underline" onClick={() => go("orders")}>{o.customer_name}</button><span className="shrink-0"><StatusBadge s={o.status} /> {money(o.total)}</span></li>)}{!data.orders.length && <Empty />}</ul></Card>
      </div>
    </div>
  );
}
const Empty = () => <p className="py-8 text-center text-sm text-muted-foreground">لا توجد بيانات بعد</p>;
function lines(orders: OrderRow[]) { return orders.filter((o) => o.status !== "cancelled").flatMap((o) => (Array.isArray(o.items) ? o.items : []) as { id: string; name: string; qty: number; price: number }[]); }
function topProducts(orders: OrderRow[]) { const m = new Map<string, { id: string; name: string; qty: number; revenue: number }>(); for (const l of lines(orders)) { const x = m.get(l.id) ?? { id: l.id, name: l.name, qty: 0, revenue: 0 }; x.qty += Number(l.qty); x.revenue += l.qty * l.price; m.set(l.id, x); } return [...m.values()].sort((a, b) => b.qty - a.qty); }
const StatusBadge = ({ s }: { s: string }) => <Badge variant={s === "cancelled" ? "destructive" : s === "completed" ? "default" : "secondary"}>{statusLabel(s)}</Badge>;

function csv(name: string, rows: (string | number)[][]) {
  const body = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([body], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

function Orders({ orders, q }: { orders: Order[]; q: string }) {
  const qc = useQueryClient();
  const [status, setStatus] = useState("all"); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const [open, setOpen] = useState<Order | null>(null);
  const list = orders.filter((o) => (status === "all" || o.status === status) && (!q || `${o.order_number} ${o.customer_name} ${o.phone}`.includes(q)) && (!from || o.created_at >= from) && (!to || o.created_at.slice(0, 10) <= to));
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: { status?: string; driver?: string } }) => { const { error } = await supabase.from("orders").update(v.patch).eq("id", v.id); if (error) throw error; },
    onSuccess: () => { toast.success("تم التحديث"); qc.invalidateQueries({ queryKey: ["admin", "orders"] }); },
    onError: () => toast.error("تعذر التحديث"),
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2"><h1 className="me-auto text-2xl font-black">الطلبات ({list.length})</h1>
        <Button variant="outline" onClick={() => csv("orders.csv", [["رقم الطلب", "العميل", "الهاتف", "المنطقة", "الحالة", "الدفع", "الإجمالي", "التاريخ"], ...list.map((o) => [o.order_number, o.customer_name, o.phone, o.area, statusLabel(o.status), o.payment_method, o.total, fmt(o.created_at)])])}><Download className="size-4" /> تصدير Excel</Button></div>
      <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-3">
        <select className="rounded-md border bg-background p-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">كل الحالات</option>{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <Label className="flex items-center gap-1 text-sm">من <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" /></Label>
        <Label className="flex items-center gap-1 text-sm">إلى <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" /></Label>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table><TableHeader><TableRow><TableHead>الطلب</TableHead><TableHead>العميل</TableHead><TableHead>المنطقة</TableHead><TableHead>الإجمالي</TableHead><TableHead>الحالة</TableHead><TableHead>التاريخ</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{list.map((o) => (
            <TableRow key={o.id}><TableCell className="font-mono text-xs">{o.order_number}</TableCell><TableCell><div className="font-bold">{o.customer_name}</div><div dir="ltr" className="text-end text-xs text-muted-foreground">{o.phone}</div></TableCell><TableCell>{o.area}</TableCell><TableCell className="font-bold">{money(o.total)}</TableCell>
              <TableCell><select aria-label="حالة الطلب" className="rounded-md border bg-background p-1 text-xs" value={o.status} onChange={(e) => update.mutate({ id: o.id, patch: { status: e.target.value } })}>{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}{!ORDER_STATUSES.some(([k]) => k === o.status) && <option value={o.status}>{statusLabel(o.status)}</option>}</select></TableCell>
              <TableCell className="text-xs">{fmt(o.created_at)}</TableCell><TableCell><Button size="sm" variant="ghost" onClick={() => setOpen(o)}>التفاصيل</Button></TableCell></TableRow>))}
            {!list.length && <TableRow><TableCell colSpan={7}><Empty /></TableCell></TableRow>}</TableBody></Table>
      </div>
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent dir="rtl" className="max-w-lg">{open && <OrderDetails o={open} onDriver={(driver) => update.mutate({ id: open.id, patch: { driver } })} />}</DialogContent>
      </Dialog>
    </div>
  );
}

function OrderDetails({ o, onDriver }: { o: Order; onDriver: (d: string) => void }) {
  const [driver, setDriver] = useState(o.driver ?? "");
  const items = (Array.isArray(o.items) ? o.items : []) as { name: string; qty: number; price: number; unit: string }[];
  const print = () => {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html dir="rtl"><head><title>فاتورة ${o.order_number}</title><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:right}</style></head><body><h2>أسواق أبو عمار</h2><p>فاتورة رقم ${o.order_number}<br>${fmt(o.created_at)}<br>${o.customer_name} - ${o.phone}<br>${o.area} - ${o.address}</p><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${items.map((i) => `<tr><td>${i.name}</td><td>${i.qty} ${i.unit ?? ""}</td><td>${i.price}</td><td>${i.qty * i.price}</td></tr>`).join("")}</table><p>المجموع: ${o.subtotal} ج.م<br>التوصيل: ${o.delivery_fee} ج.م<br><b>الإجمالي: ${o.total} ج.م</b></p><script>print()</script></body></html>`);
    w.document.close();
  };
  return (<>
    <DialogHeader><DialogTitle>طلب {o.order_number}</DialogTitle></DialogHeader>
    <div className="space-y-3 text-sm">
      <div><StatusBadge s={o.status} /> <span className="text-muted-foreground">{fmt(o.created_at)}</span></div>
      <p><b>{o.customer_name}</b> • <span dir="ltr">{o.phone}</span><br />{o.fulfillment === "pickup" ? "استلام من الفرع" : `${o.area} - ${o.address}`}<br />الدفع: {o.payment_method}</p>
      <ul className="divide-y rounded-lg border">{items.map((i, k) => <li key={k} className="flex justify-between p-2"><span>{i.name} × {i.qty}</span><span>{money(i.qty * i.price)}</span></li>)}</ul>
      <p>المجموع {money(o.subtotal)} • التوصيل {money(o.delivery_fee)} • <b>الإجمالي {money(o.total)}</b></p>
      {o.notes && <p className="text-muted-foreground">ملاحظات: {o.notes}</p>}
      <div className="flex gap-2"><Input placeholder="اسم مندوب التوصيل" value={driver} onChange={(e) => setDriver(e.target.value)} /><Button onClick={() => onDriver(driver)}>تعيين</Button></div>
      <Button variant="outline" className="w-full" onClick={print}><Printer className="size-4" /> طباعة الفاتورة</Button>
    </div>
  </>);
}

const emptyProduct: Product = { id: "", name: "", category_id: null, price: 0, old_price: null, unit: "قطعة", image: "", description: "", stock: null, active: true };

function Products({ products, categories, q }: { products: Product[]; categories: { id: string; name: string }[]; q: string }) {
  const qc = useQueryClient();
  const [cat, setCat] = useState("all"); const [filter, setFilter] = useState("all");
  const [edit, setEdit] = useState<Product | null>(null); const [adjust, setAdjust] = useState<Product | null>(null);
  const list = products.filter((p) => (cat === "all" || p.category_id === cat) && (!q || p.name.includes(q) || p.id.includes(q)) && (filter === "all" || (filter === "low" ? p.stock !== null && p.stock <= 5 : filter === "inactive" ? !p.active : !!p.old_price)));
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "products"] });
  const save = useMutation({
    mutationFn: async (p: Product) => { const isNew = !products.some((x) => x.id === p.id); const { error } = isNew ? await supabase.from("products").insert(p) : await supabase.from("products").update(p).eq("id", p.id); if (error) throw error; },
    onSuccess: () => { toast.success("تم الحفظ"); setEdit(null); refresh(); }, onError: (e) => toast.error(e instanceof Error ? e.message : "تعذر الحفظ"),
  });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("products").delete().eq("id", id); if (error) throw error; }, onSuccess: () => { toast.success("تم الحذف"); refresh(); }, onError: () => toast.error("تعذر الحذف — قد يكون المنتج مرتبطًا ببيانات أخرى، يمكنك إيقافه بدلًا من ذلك") });
  const move = useMutation({
    mutationFn: async (v: { p: Product; change: number; reason: string }) => {
      const stock = Math.max(0, (v.p.stock ?? 0) + v.change);
      const { error } = await supabase.from("products").update({ stock }).eq("id", v.p.id); if (error) throw error;
      const { data: u } = await supabase.auth.getUser();
      await supabase.from("stock_movements").insert({ product_id: v.p.id, change: v.change, reason: v.reason, created_by: u.user?.id ?? null });
    },
    onSuccess: () => { toast.success("تم تسجيل الحركة"); setAdjust(null); refresh(); qc.invalidateQueries({ queryKey: ["admin", "moves"] }); },
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2"><h1 className="me-auto text-2xl font-black">المنتجات والمخزون ({list.length})</h1>
        <Button variant="outline" onClick={() => csv("products.csv", [["الكود", "الاسم", "السعر", "السعر القديم", "الوحدة", "المخزون", "مفعل"], ...list.map((p) => [p.id, p.name, p.price, p.old_price ?? "", p.unit, p.stock ?? "غير محدد", p.active ? "نعم" : "لا"])])}><Download className="size-4" /> تصدير</Button>
        <Button onClick={() => setEdit({ ...emptyProduct })}><Plus className="size-4" /> منتج جديد</Button></div>
      <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-3">
        <select className="rounded-md border bg-background p-2 text-sm" value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">كل الأقسام</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        {[["all", "الكل"], ["low", "مخزون منخفض"], ["discount", "عليها خصم"], ["inactive", "موقوفة"]].map(([k, l]) => <Button key={k} size="sm" variant={filter === k ? "default" : "outline"} onClick={() => setFilter(k ?? "all")}>{l}</Button>)}
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table><TableHeader><TableRow><TableHead>المنتج</TableHead><TableHead>السعر</TableHead><TableHead>المخزون</TableHead><TableHead>الحالة</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{list.map((p) => (
            <TableRow key={p.id}><TableCell><div className="flex items-center gap-2">{p.image && <img src={p.image} alt="" className="size-10 rounded-md object-cover" />}<div><div className="font-bold">{p.name}</div><div className="font-mono text-xs text-muted-foreground">{p.id}</div></div></div></TableCell>
              <TableCell><b>{money(p.price)}</b>{p.old_price && <div className="text-xs text-muted-foreground line-through">{money(p.old_price)}</div>}</TableCell>
              <TableCell>{p.stock === null ? <span className="text-xs text-muted-foreground">غير محدد</span> : <span className="flex items-center gap-1">{p.stock <= 5 && <AlertTriangle className="size-4 text-destructive" />}{p.stock} {p.unit}</span>}</TableCell>
              <TableCell>{p.active ? <Badge>مفعل</Badge> : <Badge variant="secondary">موقوف</Badge>}</TableCell>
              <TableCell className="whitespace-nowrap"><Button size="sm" variant="ghost" onClick={() => setAdjust(p)}>توريد/صرف</Button><Button size="icon" variant="ghost" aria-label="تعديل" onClick={() => setEdit(p)}><Pencil className="size-4" /></Button><Button size="icon" variant="ghost" aria-label="حذف" onClick={() => confirm(`حذف ${p.name}؟`) && remove.mutate(p.id)}><Trash2 className="size-4 text-destructive" /></Button></TableCell></TableRow>))}</TableBody></Table>
      </div>
      <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}><DialogContent dir="rtl" className="max-w-lg">{edit && <ProductForm p={edit} isNew={!products.some((x) => x.id === edit.id)} categories={categories} onSave={(p) => save.mutate(p)} busy={save.isPending} />}</DialogContent></Dialog>
      <Dialog open={!!adjust} onOpenChange={(v) => !v && setAdjust(null)}><DialogContent dir="rtl" className="max-w-md">{adjust && <StockForm p={adjust} onSave={(change, reason) => move.mutate({ p: adjust, change, reason })} />}</DialogContent></Dialog>
    </div>
  );
}

function ProductForm({ p, isNew, categories, onSave, busy }: { p: Product; isNew: boolean; categories: { id: string; name: string }[]; onSave: (p: Product) => void; busy: boolean }) {
  const [f, setF] = useState(p);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setF({ ...f, [k]: v });
  const num = (v: string) => (v === "" ? null : Number(v));
  return (<>
    <DialogHeader><DialogTitle>{isNew ? "منتج جديد" : `تعديل ${p.name}`}</DialogTitle></DialogHeader>
    <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); if (!f.id || !f.name) { toast.error("الكود والاسم مطلوبين"); return; } onSave(f); }}>
      <Label className="col-span-2 grid gap-1">الاسم<Input value={f.name} onChange={(e) => set("name", e.target.value)} required /></Label>
      <Label className="grid gap-1">الكود / الباركود<Input dir="ltr" value={f.id} disabled={!isNew} onChange={(e) => set("id", e.target.value)} required /></Label>
      <Label className="grid gap-1">القسم<select className="rounded-md border bg-background p-2" value={f.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}><option value="">—</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Label>
      <Label className="grid gap-1">السعر<Input type="number" step="0.01" min="0" value={f.price} onChange={(e) => set("price", Number(e.target.value))} /></Label>
      <Label className="grid gap-1">السعر قبل الخصم<Input type="number" step="0.01" min="0" value={f.old_price ?? ""} onChange={(e) => set("old_price", num(e.target.value))} /></Label>
      <Label className="grid gap-1">الوحدة<Input value={f.unit} onChange={(e) => set("unit", e.target.value)} /></Label>
      <Label className="grid gap-1">الكمية (فارغ = غير محدد)<Input type="number" min="0" value={f.stock ?? ""} onChange={(e) => set("stock", num(e.target.value))} /></Label>
      <Label className="col-span-2 grid gap-1">رابط الصورة<Input dir="ltr" value={f.image} onChange={(e) => set("image", e.target.value)} /></Label>
      <Label className="col-span-2 grid gap-1">الوصف<Input value={f.description} onChange={(e) => set("description", e.target.value)} /></Label>
      <Label className="col-span-2 flex items-center gap-2"><input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} /> ظاهر في المتجر</Label>
      <Button className="col-span-2" disabled={busy}>{busy ? "جاري الحفظ..." : "حفظ"}</Button>
    </form>
  </>);
}

function StockForm({ p, onSave }: { p: Product; onSave: (change: number, reason: string) => void }) {
  const [qty, setQty] = useState(""); const [type, setType] = useState("توريد"); const [note, setNote] = useState("");
  const moves = useQuery({ queryKey: ["admin", "moves", p.id], queryFn: async () => (await supabase.from("stock_movements").select("*").eq("product_id", p.id).order("created_at", { ascending: false }).limit(20)).data ?? [] });
  return (<>
    <DialogHeader><DialogTitle>حركة مخزون: {p.name}</DialogTitle></DialogHeader>
    <p className="text-sm">الرصيد الحالي: <b>{p.stock ?? "غير محدد"}</b></p>
    <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(qty); if (!n || n < 0) return; onSave(type === "توريد" ? n : -n, `${type}${note ? ` - ${note}` : ""}`); }}>
      <div className="flex gap-2"><select className="rounded-md border bg-background p-2" value={type} onChange={(e) => setType(e.target.value)}><option>توريد</option><option>صرف</option><option>تالف</option><option>مرتجع للمورد</option></select><Input type="number" min="1" placeholder="الكمية" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
      <Input placeholder="ملاحظة (المورد، تاريخ الصلاحية...)" value={note} onChange={(e) => setNote(e.target.value)} />
      <Button>تسجيل</Button>
    </form>
    <h3 className="mt-2 font-bold">سجل الحركة</h3>
    <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">{(moves.data ?? []).map((m) => <li key={m.id} className="flex justify-between"><span>{m.reason}</span><span dir="ltr" className={m.change > 0 ? "text-primary" : "text-destructive"}>{m.change > 0 ? "+" : ""}{m.change}</span></li>)}{!moves.data?.length && <li className="text-muted-foreground">لا توجد حركات</li>}</ul>
  </>);
}

function Customers({ orders, q }: { orders: OrderRow[]; q: string }) {
  const [seg, setSeg] = useState("all");
  const all = segmentCustomers(orders);
  const list = all.filter((c) => (seg === "all" || c.segment === seg) && (!q || c.name.includes(q) || c.phone.includes(q)));
  const counts = ["VIP", "دائم", "جديد", "غير نشط"].map((s) => [s, all.filter((c) => c.segment === s).length] as const);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2"><h1 className="me-auto text-2xl font-black">العملاء ({list.length})</h1><Button variant="outline" onClick={() => csv("customers.csv", [["الاسم", "الهاتف", "الفئة", "الطلبات", "الإنفاق", "آخر طلب"], ...list.map((c) => [c.name, c.phone, c.segment, c.orders, c.spent, fmt(c.last)])])}><Download className="size-4" /> تصدير</Button></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{counts.map(([s, n]) => <button key={s} onClick={() => setSeg(seg === s ? "all" : s)} className={`rounded-xl border bg-card p-4 text-start ${seg === s ? "ring-2 ring-primary" : ""}`}><div className="text-sm text-muted-foreground">{s}</div><div className="text-2xl font-black">{n}</div></button>)}</div>
      <p className="text-xs text-muted-foreground">VIP: إنفاق 2000 ج.م أو أكثر • دائم: 3 طلبات أو أكثر • غير نشط: لا طلبات منذ 60 يومًا</p>
      <div className="overflow-x-auto rounded-xl border bg-card"><Table><TableHeader><TableRow><TableHead>العميل</TableHead><TableHead>الفئة</TableHead><TableHead>الطلبات</TableHead><TableHead>الإنفاق</TableHead><TableHead>متوسط الطلب</TableHead><TableHead>آخر طلب</TableHead></TableRow></TableHeader>
        <TableBody>{list.map((c) => <TableRow key={c.phone}><TableCell><div className="font-bold">{c.name}</div><div dir="ltr" className="text-end text-xs text-muted-foreground">{c.phone}</div></TableCell><TableCell><Badge variant={c.segment === "VIP" ? "default" : "secondary"}>{c.segment}</Badge></TableCell><TableCell>{c.orders}</TableCell><TableCell className="font-bold">{money(c.spent)}</TableCell><TableCell>{money(c.spent / c.orders)}</TableCell><TableCell className="text-xs">{fmt(c.last)}</TableCell></TableRow>)}
          {!list.length && <TableRow><TableCell colSpan={6}><Empty /></TableCell></TableRow>}</TableBody></Table></div>
    </div>
  );
}

function Finance({ orders }: { orders: OrderRow[] }) {
  const s = salesSummary(orders);
  const cancelled = orders.filter((o) => o.status === "cancelled").reduce((a, o) => a + Number(o.total), 0);
  const delivery = (orders as Order[]).filter((o) => o.status !== "cancelled").reduce((a, o) => a + Number(o.delivery_fee), 0);
  const monthly = Object.entries(orders.filter((o) => o.status !== "cancelled").reduce<Record<string, number>>((m, o) => { const k = o.created_at.slice(0, 7); m[k] = (m[k] ?? 0) + Number(o.total); return m; }, {})).sort().slice(-12).map(([month, sales]) => ({ month, sales }));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">المالية والتقارير</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="إجمالي الإيرادات" value={money(s.total)} icon={Wallet} />
        <Kpi label="إيرادات التوصيل" value={money(delivery)} icon={TrendingUp} />
        <Kpi label="الطلبات الملغاة" value={money(cancelled)} icon={AlertTriangle} />
        <Kpi label="صافي الأرباح" value="—" icon={Wallet} sub="يحتاج تسجيل تكلفة المنتجات والمصروفات" />
      </div>
      <Card title="الإيرادات الشهرية">{monthly.length ? <div className="h-72"><ResponsiveContainer><BarChart data={monthly}><XAxis dataKey="month" fontSize={11} /><YAxis orientation="right" fontSize={11} /><Tooltip /><Bar dataKey="sales" name="الإيرادات" fill="var(--chart-1)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty />}</Card>
      <Card title="المنتجات الأقل مبيعًا"><ul className="space-y-1 text-sm">{topProducts(orders).slice(-8).reverse().map((t) => <li key={t.id} className="flex justify-between"><span>{t.name}</span><span>{t.qty}</span></li>)}{!orders.length && <Empty />}</ul></Card>
    </div>
  );
}

function Complaints() {
  const d = useQuery({ queryKey: ["admin", "complaints"], queryFn: async () => (await supabase.from("complaints").select("*").order("created_at", { ascending: false })).data ?? [] });
  return <div className="space-y-3"><h1 className="text-2xl font-black">الشكاوى والاقتراحات</h1>{(d.data ?? []).map((c) => <div key={c.id} className="rounded-xl border bg-card p-4 text-sm"><div className="font-black">{c.kind} • {c.name} • <span dir="ltr">{c.phone}</span></div><div className="text-xs text-muted-foreground">{fmt(c.created_at)}</div><p className="mt-1">{c.message}</p></div>)}{!d.data?.length && <Empty />}</div>;
}
function Leaves() {
  const d = useQuery({ queryKey: ["admin", "leaves"], queryFn: async () => (await supabase.from("leave_requests").select("*").order("created_at", { ascending: false })).data ?? [] });
  return <div className="space-y-3"><h1 className="text-2xl font-black">طلبات الإجازات</h1>{(d.data ?? []).map((l) => <div key={l.id} className="rounded-xl border bg-card p-4 text-sm"><div className="font-black">{l.employee_name} • <span dir="ltr">{l.phone}</span> • {l.branch}</div><div>{l.leave_type}: من {l.start_date} إلى {l.end_date}</div>{l.reason && <p className="text-muted-foreground">{l.reason}</p>}</div>)}{!d.data?.length && <Empty />}</div>;
}
