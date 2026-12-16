import type { OrderRow } from "@/lib/admin-stats";

export type AnalyticsLine = { id: string; name: string; qty: number; price: number };
export const weekdayLabels = ["الأحد", "الاتنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function buildOrderAnalytics(orders: OrderRow[]) {
  const valid = orders.filter((order) => order.status !== "cancelled");
  const products = new Map<string, { id: string; name: string; qty: number; revenue: number; orders: number }>();
  const weekdays = weekdayLabels.map((day, index) => ({ day, index, orders: 0, revenue: 0 }));
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour: `${hour}:00`, orders: 0 }));

  for (const order of valid) {
    const date = new Date(order.created_at);
    const weekday = weekdays[date.getDay()];
    const hour = hours[date.getHours()];
    if (weekday) {
      weekday.orders += 1;
      weekday.revenue += Number(order.total);
    }
    if (hour) hour.orders += 1;

    const seenInOrder = new Set<string>();
    const items = (Array.isArray(order.items) ? order.items : []) as AnalyticsLine[];
    for (const item of items) {
      const current = products.get(item.id) ?? { id: item.id, name: item.name, qty: 0, revenue: 0, orders: 0 };
      current.qty += Number(item.qty);
      current.revenue += Number(item.qty) * Number(item.price);
      if (!seenInOrder.has(item.id)) {
        current.orders += 1;
        seenInOrder.add(item.id);
      }
      products.set(item.id, current);
    }
  }

  const topProducts = [...products.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
  const bestDay = [...weekdays].sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)[0] ?? null;
  const bestHour = [...hours].sort((a, b) => b.orders - a.orders)[0] ?? null;

  return {
    totalOrders: valid.length,
    totalRevenue: valid.reduce((sum, order) => sum + Number(order.total), 0),
    topProducts,
    weekdays,
    hours,
    bestDay: bestDay && bestDay.orders > 0 ? bestDay : null,
    bestHour: bestHour && bestHour.orders > 0 ? bestHour : null,
  };
}

export type OrderAnalytics = ReturnType<typeof buildOrderAnalytics>;
