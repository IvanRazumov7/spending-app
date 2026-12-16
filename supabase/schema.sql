-- One private ledger per signed-in person. Row level security: each person can only read and change their own row.
create table if not exists public.ledgers (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  doc        jsonb not null default '{}'::jsonb,
  settings   jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.ledgers enable row level security;

create policy "read own ledger"   on public.ledgers for select using (auth.uid() = user_id);
create policy "create own ledger" on public.ledgers for insert with check (auth.uid() = user_id);
create policy "update own ledger" on public.ledgers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Newer Supabase projects do not give the signed-in role access to new tables automatically.
grant select, insert, update on public.ledgers to authenticated;
