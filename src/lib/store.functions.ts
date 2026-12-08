import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { orderSchema, complaintSchema, leaveSchema } from "./store.schemas";
import { products as originalProducts, categories as originalCategories, type Product } from "@/data/store";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("./public-client.server");
  const sb = publicClient();
  const [p, c, z] = await Promise.all([sb.from("products").select("*").order("source_position"), sb.from("categories").select("*").order("position"), sb.from("delivery_zones").select("*")]);
  if (p.error || c.error || z.error) throw new Error("تعذر تحميل منتجات المتجر");
  const products: Product[] = (p.data ?? []).map((item) => ({ id: item.id, name: item.name, categoryId: item.category_id ?? "", price: Number(item.price), unit: item.unit, image: item.image || originalProducts.find((o) => o.id === item.id)?.image || originalCategories.find((o) => o.id === item.category_id)?.image || "", ...(item.old_price ? { oldPrice: Number(item.old_price) } : {}), description: item.description, stock: item.stock, createdAt: item.created_at }));
  return { products, categories: (c.data ?? []).map((item) => ({ id: item.id, name: item.name, icon: item.icon, image: item.image || originalCategories.find((o) => o.id === item.id)?.image || "" })), zones: z.data ?? [] };
});
export const createGuestOrder = createServerFn({ method: "POST" }).inputValidator((d) => orderSchema.parse(d)).handler(async ({ data }) => {
  const { saveOrder } = await import("./orders.server"); return saveOrder(data, null);
});
export const createCustomerOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => orderSchema.parse(d)).handler(async ({ data, context }) => {
  const { saveOrder } = await import("./orders.server"); return saveOrder(data, context.userId);
});
export const sendComplaint = createServerFn({ method: "POST" }).inputValidator((d) => complaintSchema.parse(d)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("complaints").insert(data); if (error) throw new Error("تعذر إرسال الرسالة"); return { saved: true };
});
export const sendLeave = createServerFn({ method: "POST" }).inputValidator((d) => leaveSchema.parse(d)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("leave_requests").insert(data); if (error) throw new Error("تعذر إرسال الطلب"); return { saved: true };
});
export const subscribeNewsletter = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ email: z.string().email(), consent: z.literal(true) }).parse(d)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("newsletter").upsert({ email: data.email.toLowerCase(), active: true, consented_at: new Date().toISOString() }, { onConflict: "email" }); if (error) throw new Error("تعذر حفظ الاشتراك"); return { saved: true };
});