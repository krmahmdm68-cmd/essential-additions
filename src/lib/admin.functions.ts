import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildOrderAnalytics } from "@/lib/order-analytics";
import type { OrderRow } from "@/lib/admin-stats";

export const getMyRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
    return { isAdmin: (data ?? []).some((r) => r.role === "admin") };
  });

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [roles, staff] = await Promise.all([
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
      context.supabase.from("staff_members").select("can_orders,can_support,active,display_name").eq("user_id", context.userId).maybeSingle(),
    ]);
    const isAdmin = (roles.data ?? []).some((row) => row.role === "admin");
    const activeStaff = staff.data?.active === true;
    return {
      isAdmin,
      canOrders: isAdmin || (activeStaff && staff.data?.can_orders === true),
      canSupport: isAdmin || (activeStaff && staff.data?.can_support === true),
      isStaff: activeStaff,
      displayName: staff.data?.display_name || "",
    };
  });

export const addStaffByEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    email: z.string().trim().email().max(320),
    displayName: z.string().trim().min(2).max(100),
    canOrders: z.boolean(),
    canSupport: z.boolean(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("العملية دي للأدمن بس");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();
    const users = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (users.error) throw new Error("تعذر البحث عن الحساب");
    const user = users.data.users.find((candidate) => candidate.email?.toLowerCase() === email);
    if (!user) throw new Error("الإيميل ده لسه مسجلش حساب؛ الموظف يسجل الأول وبعدين ضيفه");
    const { error } = await supabaseAdmin.from("staff_members").upsert({
      user_id: user.id,
      email,
      display_name: data.displayName,
      can_orders: data.canOrders,
      can_support: data.canSupport,
      active: true,
    });
    if (error) throw new Error("تعذر حفظ صلاحيات الموظف");
    return { saved: true };
  });

export const getOrderAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("التحليلات متاحة للأدمن بس");
    const { data, error } = await context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) throw new Error("تعذر تحميل تحليلات الطلبات");
    return buildOrderAnalytics((data ?? []) as unknown as OrderRow[]);
  });

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const [o, c, l] = await Promise.all([
      sb.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("complaints").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("leave_requests").select("*").order("created_at", { ascending: false }).limit(200),
    ]);
    return { orders: o.data ?? [], complaints: c.data ?? [], leaves: l.data ?? [] };
  });
