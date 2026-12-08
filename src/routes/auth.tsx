import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("تسجيل الدخول | أبو عمار", "سجل دخولك إلى حسابك في سوبر ماركت أبو عمار."),
  component: Page,
});

function Page() {
  return <AuthForm mode="in" />;
}
