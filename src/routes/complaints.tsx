import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendComplaint } from "@/lib/store.functions";
import { Field, inputCls } from "@/components/FormField";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/complaints")({
  head: () => pageHead("الشكاوي والاقتراحات | أبو عمار", "ابعت شكوتك أو اقتراحك لإدارة سوبر ماركت أبو عمار."),
  component: Page,
});

const schema = z.object({
  kind: z.enum(["شكوى", "اقتراح"]),
  name: z.string().trim().min(2, "اكتب اسمك").max(100),
  phone: z.string().trim().regex(/^01[0-9]{9}$/, "رقم موبايل غير صحيح"),
  message: z.string().trim().min(5, "اكتب رسالتك").max(2000),
});

function Page() {
  const save = useServerFn(sendComplaint);
  const empty = { kind: "شكوى" as "شكوى" | "اقتراح", name: "", phone: "", message: "" };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "راجع البيانات"); return; }
    setBusy(true);
    try { await save({ data: r.data }); } catch { setBusy(false); toast.error("حصلت مشكلة، حاول تاني"); return; }
    setBusy(false);
    toast.success("وصلتنا رسالتك، شكراً ليك!");
    setF(empty);
  };
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-black">الشكاوي والاقتراحات</h1>
      <p className="mt-2 text-muted-foreground">رأيك يهمنا. كل رسالة بتوصل للإدارة مباشرة.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border bg-card p-6">
        <div className="flex gap-2">
          {(["شكوى", "اقتراح"] as const).map((k) => (
            <Button variant="ghost" type="button" key={k} onClick={() => setF({ ...f, kind: k })} className={`flex-1 rounded-xl border-2 py-2.5 font-black ${f.kind === k ? "border-primary bg-secondary text-primary" : ""}`}>{k}</Button>
          ))}
        </div>
        <Field label="الاسم"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="رقم الموبايل"><input dir="ltr" className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="الرسالة"><textarea rows={5} className={inputCls} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
        <Button variant="ghost" disabled={busy} className="w-full rounded-xl bg-primary py-3 font-black text-primary-foreground disabled:opacity-60">{busy ? "جاري الإرسال..." : "إرسال"}</Button>
      </form>
    </div>
  );
}
