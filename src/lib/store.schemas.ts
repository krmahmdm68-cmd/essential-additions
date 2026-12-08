import { z } from "zod";
import { paymentMethods } from "@/data/store";

export const orderStatuses = ["new", "confirming", "preparing", "out_for_delivery", "completed", "cancelled"] as const;
export const statusLabels: Record<(typeof orderStatuses)[number], string> = { new: "جديد", confirming: "قيد التأكيد", preparing: "قيد التجهيز", out_for_delivery: "خرج للتوصيل", completed: "مكتمل", cancelled: "ملغي" };
export const orderSchema = z.object({
  key: z.string().uuid(), customer_name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^01[0-9]{9}$/), area: z.string().max(100),
  address: z.string().max(300), notes: z.string().max(500),
  payment: z.string().refine((id) => paymentMethods.some((p) => p.id === id)),
  fulfillment: z.enum(["delivery", "pickup"]),
  items: z.array(z.object({ id: z.string().min(1), qty: z.number().int().positive().max(999) })).min(1).max(136),
}).refine((data) => data.fulfillment === "pickup" || data.address.trim().length >= 5, { message: "اكتب العنوان بالتفصيل", path: ["address"] });
export const complaintSchema = z.object({ kind: z.enum(["شكوى", "اقتراح"]), name: z.string().trim().min(2).max(100), phone: z.string().regex(/^01[0-9]{9}$/), message: z.string().trim().min(5).max(2000) });
export const leaveSchema = z.object({ employee_name: z.string().trim().min(2).max(100), phone: z.string().regex(/^01[0-9]{9}$/), branch: z.string().min(1), leave_type: z.string().min(1), start_date: z.string().date(), end_date: z.string().date(), reason: z.string().max(1000) }).refine((d) => d.end_date >= d.start_date);
export const savedOrderSchema = z.object({ id: z.string(), order_number: z.string(), subtotal: z.number(), delivery_fee: z.number(), total: z.number(), items: z.array(z.object({ id: z.string(), name: z.string(), qty: z.number(), price: z.number(), unit: z.string() })) });
export type OrderInput = z.infer<typeof orderSchema>;
export const purchaseIsComplete = (status: string) => status === "completed";