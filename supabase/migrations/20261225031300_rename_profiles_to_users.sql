-- Rename in place: rows, RLS policies, grants and the auth.users foreign key stay intact.
alter table public.profiles rename to users;

alter policy "Users can read their own profile" on public.users
  rename to "Users can read their own record";
alter policy "Users can update their own profile" on public.users
  rename to "Users can update their own record";

alter trigger on_profile_updated on public.users rename to on_user_updated;

-- The existing auth trigger continues to call this function after the rename.
create or replace function private.create_profile_for_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id) values (new.id);
  return new;
end;
$$;
