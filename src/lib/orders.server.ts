import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { paymentMethods, waLink } from "@/data/store";
import { savedOrderSchema, type OrderInput } from "./store.schemas";

export async function saveOrder(data: OrderInput, userId: string | null) {
  const payment = paymentMethods.find((p) => p.id === data.payment);
  if (!payment) throw new Error("وسيلة الدفع غير متاحة");
  const { data: result, error } = await supabaseAdmin.rpc("place_order", {
    p_key: data.key, p_user: userId ?? "00000000-0000-0000-0000-000000000000", p_name: data.customer_name,
    p_phone: data.phone, p_area: data.area, p_address: data.address, p_payment: payment.name,
    p_fulfillment: data.fulfillment, p_items: data.items, p_notes: data.notes,
  });
  if (error) throw new Error("تعذر حفظ الطلب؛ راجع التوافر والكمية والعنوان ثم حاول مجدداً.");
  const order = savedOrderSchema.parse(result);
  const text = ["🛒 طلب جديد — أسواق أبو عمار", `رقم الطلب: ${order.order_number}`, `الاسم: ${data.customer_name}`, `الهاتف: ${data.phone}`, `الاستلام: ${data.fulfillment === "pickup" ? "من الفرع" : "توصيل"}`, `المنطقة: ${data.area}`, `العنوان: ${data.address}`, `الدفع: ${payment.name}`, "", ...order.items.map((p) => `${p.name} × ${p.qty} = ${p.price * p.qty} ج.م`), "", `التوصيل: ${order.delivery_fee} ج.م`, `الإجمالي: ${order.total} ج.م`, ...(data.notes ? [`ملاحظات: ${data.notes}`] : [])].join("\n");
  return { ...order, whatsapp: waLink(text) };
}