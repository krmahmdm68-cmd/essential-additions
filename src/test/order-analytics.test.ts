import { describe, expect, it } from "vitest";
import { buildOrderAnalytics } from "@/lib/order-analytics";
import type { OrderRow } from "@/lib/admin-stats";

const order = (id: string, created_at: string, status: string, items: { id: string; name: string; qty: number; price: number }[]): OrderRow => ({
  id,
  order_number: id,
  user_id: null,
  customer_name: "عميل",
  phone: "01000000000",
  area: "المركزية",
  address: "عنوان",
  payment_method: "كاش",
  fulfillment: "delivery",
  items,
  total: items.reduce((sum, item) => sum + item.qty * item.price, 0),
  subtotal: 0,
  delivery_fee: 0,
  notes: null,
  status,
  driver: null,
  created_at,
} as OrderRow);

describe("order analytics", () => {
  it("ranks products by sold quantity and excludes cancelled orders", () => {
    const result = buildOrderAnalytics([
      order("1", "2026-12-14T12:00:00Z", "completed", [{ id: "rice", name: "أرز", qty: 2, price: 40 }]),
      order("2", "2026-12-15T12:00:00Z", "new", [{ id: "rice", name: "أرز", qty: 3, price: 40 }, { id: "oil", name: "زيت", qty: 1, price: 90 }]),
      order("3", "2026-12-15T13:00:00Z", "cancelled", [{ id: "oil", name: "زيت", qty: 20, price: 90 }]),
    ]);
    expect(result.topProducts[0]).toMatchObject({ id: "rice", qty: 5, orders: 2 });
    expect(result.topProducts[1]).toMatchObject({ id: "oil", qty: 1 });
  });

  it("finds the weekday and hour with the most valid orders", () => {
    const result = buildOrderAnalytics([
      order("1", "2026-12-14T12:00:00Z", "new", []),
      order("2", "2026-12-15T12:00:00Z", "new", []),
      order("3", "2026-12-15T13:00:00Z", "completed", []),
      order("4", "2026-12-15T14:00:00Z", "cancelled", []),
    ]);
    expect(result.bestDay?.day).toBe("الثلاثاء");
    expect(result.bestDay?.orders).toBe(2);
    expect(result.bestHour?.hour).toBe("12:00");
  });
});
