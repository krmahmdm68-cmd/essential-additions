CREATE TABLE public.staff_members (
  user_id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  display_name text NOT NULL DEFAULT '',
  can_orders boolean NOT NULL DEFAULT false,
  can_support boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.staff_members TO authenticated;
GRANT ALL ON public.staff_members TO service_role;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_staff_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.staff_members
    WHERE user_id = _user_id AND active AND CASE _permission
      WHEN 'orders' THEN can_orders
      WHEN 'support' THEN can_support
      ELSE false
    END
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_staff_permission(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_staff_permission(uuid, text) TO authenticated, service_role;

CREATE POLICY staff_select ON public.staff_members FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY staff_insert ON public.staff_members FOR INSERT TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY staff_update ON public.staff_members FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY staff_delete ON public.staff_members FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.support_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL UNIQUE,
  customer_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.support_conversations TO authenticated;
GRANT ALL ON public.support_conversations TO service_role;
ALTER TABLE public.support_conversations ENABLE ROW LEVEL SECURITY;
CREATE INDEX support_conversations_last_message_idx ON public.support_conversations (last_message_at DESC);

CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.support_conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  sender_kind text NOT NULL CHECK (sender_kind IN ('customer', 'staff')),
  body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.support_messages TO authenticated;
GRANT ALL ON public.support_messages TO service_role;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX support_messages_conversation_idx ON public.support_messages (conversation_id, created_at);
CREATE INDEX support_conversations_customer_idx ON public.support_conversations (customer_id);

CREATE POLICY support_conversations_select ON public.support_conversations FOR SELECT TO authenticated
USING (
  customer_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
  OR (select public.has_staff_permission((select auth.uid()), 'support'))
);
CREATE POLICY support_conversations_insert ON public.support_conversations FOR INSERT TO authenticated
WITH CHECK (customer_id = (select auth.uid()));

CREATE POLICY support_messages_select ON public.support_messages FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.support_conversations c
  WHERE c.id = conversation_id AND (
    c.customer_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'admin'))
    OR (select public.has_staff_permission((select auth.uid()), 'support'))
  )
));
CREATE POLICY support_messages_insert ON public.support_messages FOR INSERT TO authenticated
WITH CHECK (
  sender_id = (select auth.uid()) AND EXISTS (
    SELECT 1 FROM public.support_conversations c
    WHERE c.id = conversation_id AND (
      (sender_kind = 'customer' AND c.customer_id = (select auth.uid()))
      OR (sender_kind = 'staff' AND ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_staff_permission((select auth.uid()), 'support'))))
    )
  )
);

CREATE OR REPLACE FUNCTION public.touch_support_conversation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.support_conversations SET last_message_at = NEW.created_at WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER support_message_created AFTER INSERT ON public.support_messages
FOR EACH ROW EXECUTE FUNCTION public.touch_support_conversation();

DROP POLICY admin_orders ON public.orders;
DROP POLICY own_orders ON public.orders;
CREATE POLICY orders_select ON public.orders FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
  OR (select public.has_staff_permission((select auth.uid()), 'orders'))
);
CREATE POLICY orders_insert ON public.orders FOR INSERT TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY orders_update ON public.orders FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_staff_permission((select auth.uid()), 'orders')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_staff_permission((select auth.uid()), 'orders')));
CREATE POLICY orders_delete ON public.orders FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY admin_complaints ON public.complaints;
CREATE POLICY complaints_select ON public.complaints FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_staff_permission((select auth.uid()), 'support')));

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'orders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'support_messages') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.support_messages;
  END IF;
END $$;