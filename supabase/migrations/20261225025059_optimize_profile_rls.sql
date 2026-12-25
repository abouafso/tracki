alter policy "Users can read their own profile" on public.profiles
  using ((select auth.uid()) = id and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false);

alter policy "Users can update their own profile" on public.profiles
  using ((select auth.uid()) = id and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false)
  with check ((select auth.uid()) = id and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false);
