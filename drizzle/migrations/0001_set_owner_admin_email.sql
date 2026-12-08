CREATE OR REPLACE FUNCTION public.verified_customer_identity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.profiles(id) VALUES(new.id) ON CONFLICT DO NOTHING;
 IF new.email_confirmed_at IS NOT NULL THEN
  UPDATE public.legacy_identities SET auth_user_id=new.id WHERE lower(email)=lower(new.email) AND (auth_user_id IS NULL OR auth_user_id=new.id);
  IF lower(new.email)='krmahmdm68@gmail.com' THEN INSERT INTO public.user_roles(user_id,role) VALUES(new.id,'admin') ON CONFLICT DO NOTHING; END IF;
 END IF;
 RETURN new;
END $$;

DELETE FROM public.user_roles
WHERE role = 'admin'
  AND user_id IN (SELECT id FROM auth.users WHERE lower(email) = 'radwankaramahed@gmail.com');

INSERT INTO public.user_roles(user_id, role)
SELECT id, 'admin' FROM auth.users WHERE lower(email) = 'krmahmdm68@gmail.com'
ON CONFLICT DO NOTHING;