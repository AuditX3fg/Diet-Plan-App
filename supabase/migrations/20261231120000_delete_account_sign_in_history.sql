-- The sign-in service keeps its own history, with email addresses, after a user is deleted.
-- Deleting an account must erase that too.
create or replace function public.forget_tawazon_sign_ins(p_user_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.audit_log_entries
  where payload ->> 'actor_id' = p_user_id::text
     or payload -> 'traits' ->> 'user_id' = p_user_id::text;
$$;

revoke execute on function public.forget_tawazon_sign_ins(uuid) from public, anon, authenticated;
grant execute on function public.forget_tawazon_sign_ins(uuid) to service_role;
