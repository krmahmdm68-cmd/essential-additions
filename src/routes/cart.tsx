import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { deliveryAreas, paymentMethods, STORE_PHONE, waLink } from "@/data/store";
import { Field, inputCls } from "@/components/FormField";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("السلة وإتمام الطلب | أبو عمار", "راجع سلتك واختار طريقة الدفع المناسبة لك."),
  component: CartPage,
});

const DELIVERY_FEE = 15;
const schema = z.object({
  customer_name: z.string().trim().min(2, "اكتب اسمك").max(100),
  phone: z.string().trim().regex(/^01[0-9]{9}$/, "رقم موبايل غير صحيح"),
  area: z.string().min(1),
  address: z.string().trim().min(5, "اكتب العنوان بالتفصيل").max(300),
  notes: z.string().max(500),
});

function CartPage() {
  const { lines, total, setQty, clear } = useCart();
  const [pay, setPay] = useState<string>(paymentMethods[0].id);
  const [form, setForm] = useState({ customer_name: "", phone: "", area: deliveryAreas[0] ?? "", address: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState("");
  const method = paymentMethods.find((m) => m.id === pay);

  if (done) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="text-6xl">✅</div>
      <h1 className="mt-4 text-3xl font-black">تم تسجيل طلبك!</h1>
      <p className="mt-2 text-muted-foreground">طريقة الدفع: {done}. اضغط "إرسال" في واتساب عشان الطلب يوصلنا.</p>
      <a href={waUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-xl bg-[var(--whatsapp)] px-6 py-3 font-black text-primary-foreground">ابعت الطلب على واتساب</a>
      <Link to="/products" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground">كمل تسوق</Link>
    </div>
  );

  if (lines.length === 0) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="text-6xl">🛒</div>
      <h1 className="mt-4 text-2xl font-black">السلة فاضية</h1>
      <Link to="/products" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground">ابدأ التسوق</Link>
    </div>
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "راجع البيانات"); return; }
    // Open the tab now (inside the click) so the browser doesn't block it after the save.
    const win = window.open("about:blank", "_blank");
    setBusy(true);
    const { error } = await supabase.from("orders").insert({
      ...r.data,
      notes: r.data.notes || null,
      payment_method: method?.name ?? pay,
      items: lines.map((l) => ({ id: l.product.id, name: l.product.name, qty: l.qty, price: l.product.price })),
      total: total + DELIVERY_FEE,
    });
    setBusy(false);
    if (error) { win?.close(); toast.error("حصلت مشكلة، حاول تاني"); return; }
    const msg = [
      "🛒 طلب جديد - سوبر ماركت أبو عمار",
      `الاسم: ${r.data.customer_name}`,
      `الموبايل: ${r.data.phone}`,
      `المنطقة: ${r.data.area}`,
      `العنوان: ${r.data.address}`,
      `الدفع: ${method?.name ?? pay}`,
      "",
      ...lines.map((l, i) => `${i + 1}. ${l.product.name} × ${l.qty} = ${l.qty * l.product.price} ج.م`),
      "",
      `التوصيل: ${DELIVERY_FEE} ج.م`,
      `الإجمالي: ${total + DELIVERY_FEE} ج.م`,
      ...(r.data.notes ? [`ملاحظات: ${r.data.notes}`] : []),
    ].join("\n");
    const url = waLink(msg);
    setWaUrl(url);
    if (win) win.location.href = url;
    else window.location.href = url;
    clear();
    setDone(method?.name ?? "");
  };

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <h1 className="text-3xl font-black">السلة وإتمام الطلب</h1>
        <div className="divide-y rounded-lg border bg-card">
          {lines.map(({ product, qty }) => (
            <div key={product.id} className="flex items-center gap-3 p-3">
              <img src={product.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1"><div className="truncate font-extrabold">{product.name}</div><div className="text-xs text-muted-foreground">{product.price} ج.م / {product.unit}</div></div>
              <input type="number" min={1} value={qty} onChange={(e) => setQty(product.id, Number(e.target.value))} className="w-16 rounded-lg border px-2 py-1 text-center" aria-label="الكمية" />
              <Button variant="ghost" type="button" aria-label="حذف" onClick={() => setQty(product.id, 0)} className="text-destructive"><Trash2 className="h-5 w-5" /></Button>
            </div>
          ))}
        </div>
        <div className="grid gap-4 rounded-lg border bg-card p-5 sm:grid-cols-2">
          <h2 className="text-lg font-black sm:col-span-2">بيانات التوصيل</h2>
          <Field label="الاسم"><input className={inputCls} value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></Field>
          <Field label="رقم الموبايل"><input className={inputCls} dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="المنطقة"><select className={inputCls} value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>{deliveryAreas.map((a) => <option key={a}>{a}</option>)}</select></Field>
          <Field label="العنوان بالتفصيل"><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label="ملاحظات (اختياري)"><textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <h2 className="mb-4 text-lg font-black">طريقة الدفع</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {paymentMethods.map((m) => (
              <label key={m.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 ${pay === m.id ? "border-primary bg-secondary" : "border-border"}`}>
                <input type="radio" name="pay" checked={pay === m.id} onChange={() => setPay(m.id)} className="mt-1 accent-[var(--primary)]" />
                <div><div className="font-extrabold">{m.icon} {m.name}</div><div className="text-xs text-muted-foreground">{m.note}</div></div>
              </label>
            ))}
          </div>
          {["vodafone-cash", "etisalat-cash", "orange-cash", "we-pay", "instapay"].includes(pay) && (
            <p className="mt-3 rounded-xl bg-secondary p-3 text-sm font-bold">رقم التحويل: <span dir="ltr">{STORE_PHONE}</span></p>
          )}
        </div>
      </div>
      <aside className="h-fit space-y-3 rounded-lg border bg-card p-5 lg:sticky lg:top-36">
        <h2 className="text-lg font-black">ملخص الطلب</h2>
        <div className="flex justify-between text-sm"><span>المنتجات</span><span>{total} ج.م</span></div>
        <div className="flex justify-between text-sm"><span>التوصيل</span><span>{DELIVERY_FEE} ج.م</span></div>
        <div className="flex justify-between border-t pt-3 text-xl font-black text-primary"><span>الإجمالي</span><span>{total + DELIVERY_FEE} ج.م</span></div>
        <Button variant="ghost" disabled={busy} className="w-full rounded-xl bg-primary py-3 font-black text-primary-foreground disabled:opacity-60">{busy ? "جاري الإرسال..." : "تأكيد الطلب"}</Button>
      </aside>
    </form>
  );
}
