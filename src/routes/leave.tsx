import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendLeave } from "@/lib/store.functions";
import { Field, inputCls } from "@/components/FormField";
import { branches } from "@/data/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/leave")({
  head: () => pageHead("طلب إجازة | أبو عمار", "قدّم طلب إجازتك أونلاين لإدارة سوبر ماركت أبو عمار."),
  component: Page,
});

const types = ["إجازة اعتيادية", "إجازة مرضية", "إجازة عارضة", "إجازة بدون مرتب"];
const schema = z.object({
  employee_name: z.string().trim().min(2, "اكتب اسمك").max(100),
  phone: z.string().trim().regex(/^01[0-9]{9}$/, "رقم موبايل غير صحيح"),
  branch: z.string().min(1),
  leave_type: z.string().min(1),
  start_date: z.string().min(1, "اختار تاريخ البداية"),
  end_date: z.string().min(1, "اختار تاريخ النهاية"),
  reason: z.string().max(1000),
}).refine((d) => d.end_date >= d.start_date, { message: "تاريخ النهاية لازم يكون بعد البداية" });

function Page() {
  const save = useServerFn(sendLeave);
  const empty = { employee_name: "", phone: "", branch: branches[0]?.name ?? "", leave_type: types[0] ?? "", start_date: "", end_date: "", reason: "" };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "راجع البيانات"); return; }
    setBusy(true);
    try { await save({ data: r.data }); } catch { setBusy(false); toast.error("حصلت مشكلة، حاول تاني"); return; }
    setBusy(false);
    toast.success("طلب الإجازة اتبعت للإدارة");
    setF(empty);
  };
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-black">طلب إجازة</h1>
      <p className="mt-2 text-muted-foreground">للموظفين: قدّم طلب إجازتك وهيوصل للإدارة للمراجعة.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-lg border bg-card p-6 sm:grid-cols-2">
        <Field label="اسم الموظف"><input className={inputCls} value={f.employee_name} onChange={(e) => setF({ ...f, employee_name: e.target.value })} /></Field>
        <Field label="رقم الموبايل"><input dir="ltr" className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="الفرع"><select className={inputCls} value={f.branch} onChange={(e) => setF({ ...f, branch: e.target.value })}>{branches.map((b) => <option key={b.name}>{b.name}</option>)}</select></Field>
        <Field label="نوع الإجازة"><select className={inputCls} value={f.leave_type} onChange={(e) => setF({ ...f, leave_type: e.target.value })}>{types.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="من تاريخ"><input type="date" className={inputCls} value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} /></Field>
        <Field label="إلى تاريخ"><input type="date" className={inputCls} value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="السبب (اختياري)"><textarea rows={3} className={inputCls} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></Field></div>
        <Button variant="ghost" disabled={busy} className="rounded-xl bg-primary py-3 font-black text-primary-foreground disabled:opacity-60 sm:col-span-2">{busy ? "جاري الإرسال..." : "إرسال الطلب"}</Button>
      </form>
    </div>
  );
}
