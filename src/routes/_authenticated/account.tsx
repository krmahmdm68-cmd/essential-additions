import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getMyRole } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "حسابي | أبو عمار" }, { name: "description", content: "حسابك في سوبر ماركت أبو عمار" }, { property: "og:title", content: "حسابي" }, { property: "og:description", content: "حسابك" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  const [email, setEmail] = useState("");
  const role = useServerFn(getMyRole);
  const q = useQuery({ queryKey: ["my-role"], queryFn: () => role() });
  const qc = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const signOut = async () => {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      <h1 className="text-3xl font-black">حسابي</h1>
      <p className="mt-2 text-muted-foreground" dir="ltr">{email}</p>
      <p className="mt-2 font-bold">{q.data?.isAdmin ? "صلاحية: أدمن" : "صلاحية: عميل"}</p>
      <div className="mt-6 flex flex-col gap-3">
        {q.data?.isAdmin && <Link to="/admin" className="rounded-xl bg-primary py-3 font-black text-primary-foreground">لوحة التحكم</Link>}
        <Link to="/products" className="rounded-xl border py-3 font-bold">تسوق</Link>
        <Button variant="ghost" onClick={signOut} className="rounded-xl border border-destructive py-3 font-bold text-destructive">تسجيل الخروج</Button>
      </div>
    </div>
  );
}
