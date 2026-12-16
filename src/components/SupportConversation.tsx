import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { inputCls } from "@/components/FormField";

export type Conversation = { id: string; customer_id: string; customer_name: string; last_message_at: string };
export type SupportMessage = { id: string; conversation_id: string; sender_id: string; sender_kind: "customer" | "staff"; body: string; created_at: string };

export function SupportConversation({ conversation, viewer }: { conversation: Conversation; viewer: "customer" | "staff" }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const queryKey = ["support", "messages", conversation.id];
  const messages = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase.from("support_messages").select("*").eq("conversation_id", conversation.id).order("created_at").limit(500);
      if (error) throw error;
      return data as SupportMessage[];
    },
  });

  useEffect(() => {
    const channel = supabase.channel(`support-${conversation.id}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages", filter: `conversation_id=eq.${conversation.id}` }, (payload) => {
        queryClient.setQueryData<SupportMessage[]>(queryKey, (current) => {
          const incoming = payload.new as SupportMessage;
          return current?.some((message) => message.id === incoming.id) ? current : [...(current ?? []), incoming];
        });
        queryClient.invalidateQueries({ queryKey: ["support", "conversations"] });
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [conversation.id, queryClient]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "nearest" }); }, [messages.data?.length]);

  const send = useMutation({
    mutationFn: async (text: string) => {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error("سجل الدخول مرة أخرى");
      const { error } = await supabase.from("support_messages").insert({ conversation_id: conversation.id, sender_id: auth.user.id, sender_kind: viewer, body: text });
      if (error) throw error;
    },
    onSuccess: () => { setBody(""); queryClient.invalidateQueries({ queryKey }); },
    onError: () => toast.error("الرسالة ما اتبعتتش، جرب تاني"),
  });

  return (
    <section className="flex min-h-[520px] min-w-0 flex-col overflow-hidden rounded-2xl border bg-card" aria-label="محادثة دعم العملاء">
      <div className="flex items-center gap-3 border-b bg-secondary/50 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="size-5" /></span>
        <div className="min-w-0"><h2 className="truncate font-black">{viewer === "staff" ? conversation.customer_name : "خدمة عملاء أبو عمار"}</h2><p className="text-xs text-muted-foreground">رسائلك خاصة ومش بتظهر لأي عميل تاني</p></div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-5" aria-live="polite">
        {messages.isPending && <p className="py-16 text-center text-sm text-muted-foreground">جاري تحميل الرسائل...</p>}
        {messages.data?.length === 0 && <div className="py-16 text-center"><MessageCircle className="mx-auto size-10 text-muted-foreground" /><p className="mt-3 text-sm font-bold text-muted-foreground">ابدأ المحادثة واكتب استفسارك.</p></div>}
        {messages.data?.map((message) => {
          const mine = message.sender_kind === viewer;
          return <div key={message.id} className={`flex ${mine ? "justify-start" : "justify-end"}`}><div className={`max-w-[88%] rounded-2xl px-4 py-2.5 sm:max-w-[75%] ${mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-secondary text-secondary-foreground"}`}><p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p><time className={`mt-1 block text-[10px] ${mine ? "text-primary-foreground/65" : "text-muted-foreground"}`}>{new Date(message.created_at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}</time></div></div>;
        })}
        <div ref={bottomRef} />
      </div>
      <form className="flex items-end gap-2 border-t p-3" onSubmit={(event) => { event.preventDefault(); const text = body.trim(); if (text) send.mutate(text); }}>
        <label className="sr-only" htmlFor={`message-${conversation.id}`}>اكتب رسالتك</label>
        <textarea id={`message-${conversation.id}`} rows={1} maxLength={4000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="اكتب رسالتك..." className={`${inputCls} max-h-32 min-h-11 flex-1 resize-none`} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); const text = body.trim(); if (text) send.mutate(text); } }} />
        <Button type="submit" disabled={!body.trim() || send.isPending} size="icon" className="size-11 shrink-0 rounded-xl" aria-label="إرسال الرسالة"><Send className="size-5" /></Button>
      </form>
    </section>
  );
}
