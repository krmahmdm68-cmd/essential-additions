import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/register")({
  head: () => pageHead("إنشاء حساب جديد | أبو عمار", "أنشئ حسابك في سوبر ماركت أبو عمار لتتابع طلباتك وتسوق بسهولة."),
  component: Page,
});

function Page() {
  return <AuthForm mode="up" />;
}
