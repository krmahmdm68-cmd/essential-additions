import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Boxes, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import type { OrderRow } from "@/lib/admin-stats";

type NotificationOrder = OrderRow & { order_number: string; customer_name: string; total: number };

export function OrderNotifications({ orders, lowStock, onOpenOrders }: { orders: NotificationOrder[]; lowStock: number; onOpenOrders: () => void }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState<NotificationOrder[]>([]);
  useEffect(() => {
    const channel = supabase.channel(`order-notifications-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => {
        const order = payload.new as NotificationOrder;
        setLive((current) => [order, ...current.filter((item) => item.id !== order.id)].slice(0, 20));
        toast.success(`طلب جديد ${order.order_number} من ${order.customer_name}`, { description: `${order.total} ج.م` });
        queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
        queryClient.invalidateQueries({ queryKey: ["admin", "order-analytics"] });
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient]);
  const latest = [...live, ...orders.filter((order) => order.status === "new")].filter((order, index, all) => all.findIndex((item) => item.id === order.id) === index).slice(0, 10);
  const count = latest.length + lowStock;
  return (
    <div className="relative">
      <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen((value) => !value)} aria-label="إشعارات الطلبات" aria-expanded={open}><Bell className="size-5" />{count > 0 && <span className="absolute -left-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">{count}</span>}</Button>
      {open && <div className="absolute left-0 top-12 z-50 w-[min(88vw,380px)] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl">
        <div className="flex items-center justify-between border-b p-4"><strong>الإشعارات</strong><Button variant="ghost" size="sm" onClick={() => { onOpenOrders(); setOpen(false); }}>كل الطلبات</Button></div>
        <div className="max-h-[65vh] overflow-y-auto">
          {latest.map((order) => <button key={order.id} onClick={() => { onOpenOrders(); setOpen(false); }} className="flex w-full items-start gap-3 border-b p-4 text-start hover:bg-secondary/60"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><ClipboardList className="size-4" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-black">طلب {order.order_number}</span><span className="block truncate text-xs text-muted-foreground">{order.customer_name} • {order.total} ج.م</span></span></button>)}
          {lowStock > 0 && <div className="flex items-center gap-3 border-b p-4 text-sm"><Boxes className="size-5 text-destructive" /><span><b>{lowStock}</b> منتجات مخزونها منخفض</span></div>}
          {count === 0 && <p className="p-8 text-center text-sm text-muted-foreground">مفيش إشعارات جديدة.</p>}
        </div>
      </div>}
    </div>
  );
}
