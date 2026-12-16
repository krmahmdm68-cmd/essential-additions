import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SupportConversation, type Conversation } from "@/components/SupportConversation";

export function SupportInbox() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const conversations = useQuery({ queryKey: ["support", "conversations"], queryFn: async () => {
    const { data, error } = await supabase.from("support_conversations").select("*").order("last_message_at", { ascending: false }).limit(200);
    if (error) throw error;
    return data as Conversation[];
  } });
  useEffect(() => {
    const channel = supabase.channel(`support-inbox-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages" }, () => queryClient.invalidateQueries({ queryKey: ["support", "conversations"] }))
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient]);
  useEffect(() => {
    if (!selectedId && conversations.data?.[0]) setSelectedId(conversations.data[0].id);
  }, [conversations.data, selectedId]);
  const selected = conversations.data?.find((conversation) => conversation.id === selectedId) ?? null;

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-black">شات العملاء</h1><p className="mt-1 text-sm text-muted-foreground">رد على استفسارات العملاء من المحادثات الخاصة بيهم.</p></div>
      {conversations.data?.length === 0 && <div className="rounded-xl border bg-card py-20 text-center"><MessageCircle className="mx-auto size-12 text-muted-foreground" /><p className="mt-3 font-bold text-muted-foreground">لسه مفيش محادثات من العملاء.</p></div>}
      {(conversations.data?.length ?? 0) > 0 && <>
        <label className="grid gap-2 text-sm font-bold md:hidden">اختار العميل<select className="rounded-lg border bg-card p-3" value={selectedId ?? ""} onChange={(event) => setSelectedId(event.target.value)}>{conversations.data?.map((conversation) => <option key={conversation.id} value={conversation.id}>{conversation.customer_name}</option>)}</select></label>
        <div className="grid items-start gap-4 md:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="hidden max-h-[650px] overflow-y-auto rounded-xl border bg-card md:block">
            <div className="sticky top-0 flex items-center gap-2 border-b bg-card p-4 font-black"><Users className="size-5 text-primary" /> المحادثات ({conversations.data?.length})</div>
            {conversations.data?.map((conversation) => <button key={conversation.id} onClick={() => setSelectedId(conversation.id)} className={`w-full border-b p-4 text-start transition ${selectedId === conversation.id ? "bg-secondary" : "hover:bg-secondary/50"}`}><div className="truncate text-sm font-black">{conversation.customer_name}</div><time className="mt-1 block text-xs text-muted-foreground">{new Date(conversation.last_message_at).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}</time></button>)}
          </aside>
          {selected && <SupportConversation key={selected.id} conversation={selected} viewer="staff" />}
        </div>
      </>}
    </div>
  );
}
