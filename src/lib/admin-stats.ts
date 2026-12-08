export type OrderRow = { id: string; total: number; status: string; created_at: string; user_id: string | null; phone: string; customer_name: string; payment_method: string; items: unknown };

export const ORDER_STATUSES = [
  ["new", "جديد"], ["confirmed", "مؤكد"], ["preparing", "قيد التجهيز"], ["ready", "جاهز للتوصيل"],
  ["out_for_delivery", "خرج للتوصيل"], ["completed", "تم التسليم"], ["cancelled", "ملغي"],
] as const;
export const statusLabel = (s: string) => ORDER_STATUSES.find(([k]) => k === s)?.[1] ?? s;

const dayMs = 86400000;
/** Revenue excludes cancelled orders. Periods are measured back from `now`. */
export function salesSummary(orders: OrderRow[], now = Date.now()) {
  const valid = orders.filter((o) => o.status !== "cancelled");
  const sumSince = (ms: number, until = now) => valid.filter((o) => { const t = +new Date(o.created_at); return t > until - ms && t <= until; }).reduce((s, o) => s + Number(o.total), 0);
  const total = valid.reduce((s, o) => s + Number(o.total), 0);
  return {
    total, today: sumSince(dayMs), week: sumSince(7 * dayMs), month: sumSince(30 * dayMs),
    prevMonth: sumSince(30 * dayMs, now - 30 * dayMs),
    avgOrder: valid.length ? total / valid.length : 0, count: orders.length,
  };
}

/** Customers grouped by phone: VIP ≥ 2000 EGP spent, regular ≥ 3 orders, inactive if no order in 60 days, else new. */
export function segmentCustomers(orders: OrderRow[], now = Date.now()) {
  const map = new Map<string, { phone: string; name: string; orders: number; spent: number; last: string }>();
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const c = map.get(o.phone) ?? { phone: o.phone, name: o.customer_name, orders: 0, spent: 0, last: o.created_at };
    c.orders++; c.spent += Number(o.total); if (o.created_at > c.last) c.last = o.created_at;
    map.set(o.phone, c);
  }
  return [...map.values()].map((c) => ({
    ...c,
    segment: now - +new Date(c.last) > 60 * dayMs ? "غير نشط" : c.spent >= 2000 ? "VIP" : c.orders >= 3 ? "دائم" : "جديد",
  })).sort((a, b) => b.spent - a.spent);
}
