create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 name text not null,
 department text not null,
 role text not null check (role in ('manager','employee'))
);
create table public.reviews (
 id uuid primary key default gen_random_uuid(),
 employee_id uuid not null references public.profiles(id),
 manager_id uuid not null references public.profiles(id),
 month date not null check (extract(day from month)=1),
 quality integer not null check (quality between 1 and 5),
 attendance integer not null check (attendance between 1 and 5),
 teamwork integer not null check (teamwork between 1 and 5),
 comment text not null check (length(trim(comment)) between 1 and 3000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(employee_id,month)
);
create function public.is_manager() returns boolean language sql stable security definer set search_path = public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='manager');
$$;
revoke all on function public.is_manager() from public;
grant execute on function public.is_manager() to authenticated;
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;
create policy "Read own profile or manager team" on public.profiles for select to authenticated using (id=auth.uid() or public.is_manager());
create policy "Read own reviews or manager team" on public.reviews for select to authenticated using (employee_id=auth.uid() or public.is_manager());
create policy "Managers create reviews" on public.reviews for insert to authenticated with check (public.is_manager() and manager_id=auth.uid() and exists(select 1 from public.profiles where id=employee_id and role='employee'));
create policy "Managers update reviews" on public.reviews for update to authenticated using (public.is_manager()) with check (public.is_manager() and manager_id=auth.uid() and exists(select 1 from public.profiles where id=employee_id and role='employee'));
create function public.stamp_review() returns trigger language plpgsql set search_path = public as $$
begin
 if new.month > date_trunc('month',current_date)::date then raise exception 'Cannot review a future month'; end if;
 new.updated_at = now(); return new;
end; $$;
create trigger stamp_review before insert or update on public.reviews for each row execute function public.stamp_review();
create index reviews_employee_month on public.reviews(employee_id,month desc);
