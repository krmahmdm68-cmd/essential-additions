import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Plus, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { addStaffByEmail } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Staff = { user_id: string; email: string; display_name: string; can_orders: boolean; can_support: boolean; active: boolean; created_at: string };

export function StaffManager() {
  const queryClient = useQueryClient();
  const addStaff = useServerFn(addStaffByEmail);
  const [form, setForm] = useState({ email: "", displayName: "", canOrders: false, canSupport: true });
  const staff = useQuery({ queryKey: ["admin", "staff"], queryFn: async () => {
    const { data, error } = await supabase.from("staff_members").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data as Staff[];
  } });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });
  const add = useMutation({
    mutationFn: () => addStaff({ data: form }),
    onSuccess: () => { toast.success("اتضاف الموظف وصلاحياته"); setForm({ email: "", displayName: "", canOrders: false, canSupport: true }); refresh(); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "تعذر إضافة الموظف"),
  });
  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Pick<Staff, "can_orders" | "can_support" | "active">> }) => {
      const { error } = await supabase.from("staff_members").update(patch).eq("user_id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("اتحدثت الصلاحيات"); refresh(); },
    onError: () => toast.error("تعذر تحديث الصلاحيات"),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("staff_members").delete().eq("user_id", id); if (error) throw error; },
    onSuccess: () => { toast.success("اتشال الموظف من فريق العمل"); refresh(); },
  });

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-black">فريق العمل والصلاحيات</h1><p className="mt-1 text-sm text-muted-foreground">الموظف ينشئ حسابه الأول، وبعدها ضيف إيميله وحدد المسموح له. التحليلات والمالية للأدمن فقط.</p></div>
      <form className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end" onSubmit={(event) => { event.preventDefault(); if (form.canOrders || form.canSupport) add.mutate(); else toast.error("اختار صلاحية واحدة على الأقل"); }}>
        <Label className="grid gap-2 text-sm font-bold">اسم الموظف<Input value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} required minLength={2} placeholder="مثال: أحمد — خدمة العملاء" /></Label>
        <Label className="grid gap-2 text-sm font-bold">إيميل حساب الموظف<Input dir="ltr" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required placeholder="staff@example.com" /></Label>
        <Button disabled={add.isPending} className="h-10"><Plus className="size-4" />{add.isPending ? "جاري الإضافة..." : "إضافة الموظف"}</Button>
        <div className="flex flex-wrap gap-4 text-sm font-bold lg:col-span-3">
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.canOrders} onChange={(event) => setForm({ ...form, canOrders: event.target.checked })} /> إدارة الطلبات وإشعاراتها</label>
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.canSupport} onChange={(event) => setForm({ ...form, canSupport: event.target.checked })} /> الرد على العملاء والشكاوى</label>
        </div>
      </form>
      <div className="grid gap-3 xl:grid-cols-2">
        {staff.data?.map((member) => <article key={member.user_id} className={`rounded-xl border bg-card p-4 ${!member.active ? "opacity-65" : ""}`}>
          <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><UserCheck className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="truncate font-black">{member.display_name}</h2><p dir="ltr" className="truncate text-left text-xs text-muted-foreground">{member.email}</p></div><Button variant="ghost" size="icon" aria-label={`حذف ${member.display_name}`} onClick={() => { if (confirm(`إزالة ${member.display_name} من فريق العمل؟`)) remove.mutate(member.user_id); }}><Trash2 className="size-4 text-destructive" /></Button></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <PermissionToggle label="الطلبات" checked={member.can_orders} onChange={(value) => update.mutate({ id: member.user_id, patch: { can_orders: value } })} />
            <PermissionToggle label="دعم العملاء" checked={member.can_support} onChange={(value) => update.mutate({ id: member.user_id, patch: { can_support: value } })} />
            <PermissionToggle label="حساب نشط" checked={member.active} onChange={(value) => update.mutate({ id: member.user_id, patch: { active: value } })} />
          </div>
        </article>)}
      </div>
      {staff.data?.length === 0 && <div className="rounded-xl border bg-card py-16 text-center"><KeyRound className="mx-auto size-10 text-muted-foreground" /><p className="mt-3 font-bold text-muted-foreground">لسه مفيش موظفين مضافين.</p></div>}
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4" /> أي تعديل بيتطبق على الجلسة الحالية عند فتح لوحة التحكم أو تحديثها.</p>
    </div>
  );
}

function PermissionToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs font-bold">{label}<input type="checkbox" className="size-4 accent-[var(--primary)]" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>;
}
