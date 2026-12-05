-- Step 4: manager applications, account deletion, report limit.

alter table public.profiles
  add column whatsapp text check (length(whatsapp) <= 20),
  add column applied_hostel_name text check (length(applied_hostel_name) <= 120),
  add column applied_hostel_role text check (applied_hostel_role in ('owner', 'caretaker')),
  add column manager_applied_at timestamptz;

-- Lets a signed-in person delete their own account. Their hostels stay, unclaimed.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if public.is_admin() then raise exception 'Admin accounts cannot be deleted here'; end if;
  -- Clear the caller for this transaction so hostels_guard lets manager_id become null.
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
  update public.hostels set manager_id = null, claimed = false where manager_id = uid;
  delete from auth.users where id = uid;
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- At most 5 reports per person per day.
create or replace function public.limit_reports()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports
      where user_id = new.user_id and created_at > now() - interval '1 day') >= 5 then
    raise exception 'You can send 5 reports a day. Please try again tomorrow.';
  end if;
  return new;
end;
$$;
revoke execute on function public.limit_reports() from public, anon, authenticated;
create trigger reports_limit before insert on public.reports
  for each row execute function public.limit_reports();
