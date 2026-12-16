import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Headphones } from "lucide-react";
import { getMySupportConversation } from "@/lib/support.functions";
import { SupportConversation } from "@/components/SupportConversation";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/support")({
  head: () => pageHead("شات خدمة العملاء | أسواق أبو عمار", "كلم فريق خدمة عملاء أبو عمار في محادثة خاصة وآمنة من حسابك."),
  component: SupportPage,
});

function SupportPage() {
  const getConversation = useServerFn(getMySupportConversation);
  const conversation = useQuery({ queryKey: ["support", "mine"], queryFn: () => getConversation() });
  return (
    <main className="mx-auto max-w-4xl px-3 py-7 sm:px-4 md:py-10">
      <div className="mb-5 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Headphones className="size-6" /></span><div><h1 className="text-2xl font-black sm:text-3xl">كلمنا في أي وقت</h1><p className="mt-1 text-sm text-muted-foreground">استفسار عن طلب أو منتج؟ فريقنا هيرد عليك هنا.</p></div></div>
      {conversation.isPending && <p className="py-20 text-center text-muted-foreground">جاري فتح الشات...</p>}
      {conversation.isError && <p className="rounded-xl bg-destructive/10 p-4 text-center font-bold text-destructive">تعذر فتح الشات، جرب مرة أخرى.</p>}
      {conversation.data && <SupportConversation conversation={conversation.data} viewer="customer" />}
    </main>
  );
}
