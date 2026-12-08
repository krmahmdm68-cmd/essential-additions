import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
    return { isAdmin: (data ?? []).some((r) => r.role === "admin") };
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
