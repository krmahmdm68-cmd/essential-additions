import { describe, expect, it } from "vitest";
import { salesSummary, segmentCustomers, type OrderRow } from "@/lib/admin-stats";
const now = Date.parse("2026-12-09T12:00:00Z");
const o = (total: number, daysAgo: number, status = "completed", phone = "01000000000"): OrderRow => ({ id: Math.random() + "", total, status, created_at: new Date(now - daysAgo * 86400000).toISOString(), user_id: null, phone, customer_name: "x", payment_method: "cash", items: [] });
describe("admin stats", () => {
  it("excludes cancelled orders from revenue", () => {
    const s = salesSummary([o(100, 0.1), o(500, 0.1, "cancelled"), o(50, 10)], now);
    expect(s.today).toBe(100); expect(s.total).toBe(150); expect(s.avgOrder).toBe(75);
  });
  it("segments customers", () => {
    const seg = segmentCustomers([o(2500, 1, "completed", "01111111111"), o(10, 90, "completed", "01222222222"), o(10, 1, "completed", "01333333333")], now);
    expect(seg.find((c) => c.phone === "01111111111")?.segment).toBe("VIP");
    expect(seg.find((c) => c.phone === "01222222222")?.segment).toBe("غير نشط");
    expect(seg.find((c) => c.phone === "01333333333")?.segment).toBe("جديد");
  });
});
