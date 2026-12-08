import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Field, inputCls } from "@/components/FormField";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("تسجيل الدخول | أبو عمار", "سجل دخولك أو اعمل حساب جديد في سوبر ماركت أبو عمار."),
  component: Page,
});

function Page() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("كلمة السر لازم 6 حروف على الأقل"); return; }
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error("الإيميل أو كلمة السر غلط"); return; }
      navigate({ to: "/account" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success("بعتنالك إيميل تأكيد، افتحه عشان تفعّل حسابك");
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) { toast.error("تعذر الدخول بجوجل"); return; }
    if (r.redirected) return;
    navigate({ to: "/account" });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-center text-3xl font-black">{mode === "in" ? "تسجيل الدخول" : "حساب جديد"}</h1>
      <div className="mt-6 space-y-4 rounded-lg border bg-card p-6">
        <Button variant="ghost" type="button" onClick={google} className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-google-border bg-google-background py-2.5 text-sm font-medium text-google-foreground">
          <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          المتابعة باستخدام Google
        </Button>
        <div className="text-center text-xs text-muted-foreground">أو بالإيميل</div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="الإيميل"><input type="email" dir="ltr" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="كلمة السر"><input type="password" dir="ltr" required className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Button variant="ghost" disabled={busy} className="w-full rounded-xl bg-primary py-3 font-black text-primary-foreground disabled:opacity-60">{mode === "in" ? "دخول" : "إنشاء حساب"}</Button>
        </form>
        <Button variant="ghost" type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-sm font-bold text-primary">
          {mode === "in" ? "معندكش حساب؟ اعمل حساب جديد" : "عندك حساب؟ سجل دخول"}
        </Button>
      </div>
    </div>
  );
}
