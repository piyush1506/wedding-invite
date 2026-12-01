-- Gulabi Patrika SaaS Wedding Platform - Supabase Schema
-- Paste into Supabase SQL Editor and run once to enable live multi-device sync.

create table if not exists public.events (
  id text primary key,
  custom_event_id text not null unique,
  name text not null,
  pack_slug text not null default 'gulabi-patrika',
  status text not null default 'active',
  payment_status text not null default 'paid',
  plan text not null default 'royal',
  host_pin text not null default '1506',
  host_email text,
  created_at timestamptz not null default now(),
  function_access_mode text not null default 'per_guest',
  wishes_enabled boolean not null default true,
  allow_rsvp_edit boolean not null default true,
  details jsonb not null
);

create table if not exists public.guests (
  id text primary key,
  event_id text not null references public.events(id) on delete cascade,
  custom_guest_id text not null,
  name text not null,
  mobile_number text default '',
  sent boolean not null default false,
  sent_at timestamptz,
  sent_count integer not null default 0,
  viewed boolean not null default false,
  viewed_at timestamptz,
  accepted boolean not null default false,
  accepted_at timestamptz,
  view_count integer not null default 0,
  rsvp_data jsonb,
  allowed_ceremony_ids jsonb not null default '[]'::jsonb,
  unique (event_id, custom_guest_id)
);

create table if not exists public.wishes (
  id text primary key,
  event_id text not null references public.events(id) on delete cascade,
  guest_id text,
  guest_name text not null,
  message text not null,
  created_at timestamptz not null default now(),
  approved boolean not null default true
);

create index if not exists idx_guests_event on public.guests(event_id);
create index if not exists idx_wishes_event on public.wishes(event_id);

-- Public anon policies (for client-side guest views, RSVPs, wishes, and host dashboard)
alter table public.events enable row level security;
alter table public.guests enable row level security;
alter table public.wishes enable row level security;

drop policy if exists "events_all" on public.events;
create policy "events_all" on public.events for all using (true) with check (true);

drop policy if exists "guests_all" on public.guests;
create policy "guests_all" on public.guests for all using (true) with check (true);

drop policy if exists "wishes_all" on public.wishes;
create policy "wishes_all" on public.wishes for all using (true) with check (true);
