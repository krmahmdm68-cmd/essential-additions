import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMySupportConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const existing = await supabase.from("support_conversations").select("*").eq("customer_id", userId).maybeSingle();
    if (existing.error) throw new Error("تعذر فتح المحادثة");
    if (existing.data) return existing.data;

    const profile = await supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle();
    const created = await supabase.from("support_conversations").insert({
      customer_id: userId,
      customer_name: profile.data?.display_name || "عميل أبو عمار",
    }).select("*").single();
    if (created.error) {
      const retry = await supabase.from("support_conversations").select("*").eq("customer_id", userId).single();
      if (retry.error) throw new Error("تعذر إنشاء المحادثة");
      return retry.data;
    }
    return created.data;
  });
