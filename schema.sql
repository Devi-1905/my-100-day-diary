-- Run once in Supabase: SQL Editor
create table ig_accounts (
  ig_id text primary key,
  username text not null,
  token text not null,
  refreshed_at timestamptz not null default now(),
  history jsonb not null default '[]'
);
create table ig_sessions (
  hash text primary key,
  ig_id text not null references ig_accounts on delete cascade,
  created_at timestamptz not null default now()
);
-- No policies on purpose: only the server function can read these tables.
alter table ig_accounts enable row level security;
alter table ig_sessions enable row level security;
