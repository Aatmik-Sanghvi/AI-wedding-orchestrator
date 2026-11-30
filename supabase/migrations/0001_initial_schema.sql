-- AI Wedding Timeline Orchestrator — Initial Supabase Schema
-- Run this in Supabase SQL Editor or via `supabase db push`

create extension if not exists pgcrypto;

-- 1. Weddings (owned by authenticated user)
create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  couple_names text not null,
  city text not null,
  date_range text not null default '',
  short_date_range text not null default '',
  selected_hashtag text,
  muhurat_at timestamptz,
  max_plate_budget integer not null default 2500,
  rsvp_due_label text not null default 'Responses due 7 days prior',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists weddings_user_id_idx on public.weddings(user_id);

-- Auto-update updated_at on weddings
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists weddings_set_updated_at on public.weddings;
create trigger weddings_set_updated_at
  before update on public.weddings
  for each row
  execute function public.set_updated_at();

-- 2. Ceremonies (Event Schedule & Muhurat)
create table if not exists public.ceremonies (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  ceremony_date date not null,
  start_time text not null,
  end_time text not null,
  venue_name text not null,
  venue_address text not null default '',
  is_muhurat boolean not null default false,
  reminder_channel text not null default 'WhatsApp + SMS · T−24h',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists ceremonies_wedding_id_idx on public.ceremonies(wedding_id);

-- 3. Venue Menus (Global seeded menus have wedding_id = null; parsed/custom menus belong to a wedding)
create table if not exists public.venue_menus (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid references public.weddings(id) on delete cascade,
  venue_name text not null,
  city text not null,
  sublocation text not null default '',
  meal text not null default 'Dinner' check (meal in ('Lunch', 'Dinner')),
  service_hours text not null default '',
  price_per_plate integer not null,
  guest_capacity integer not null default 300,
  dietary_tag text not null default 'All Veg' check (dietary_tag in ('All Veg', 'Pure Veg')),
  secondary_tags text[] not null default '{}',
  is_shortlisted boolean not null default false,
  image_url text,
  plate_items jsonb not null default '{}'::jsonb,
  footer_note text not null default '',
  source_type text not null default 'seeded' check (source_type in ('seeded', 'parsed')),
  created_at timestamptz not null default now()
);

create index if not exists venue_menus_wedding_id_idx on public.venue_menus(wedding_id);
create index if not exists venue_menus_price_idx on public.venue_menus(price_per_plate);

-- 4. Tasting Requests (Lean Phase-1 inquiry log)
create table if not exists public.tasting_requests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  venue_menu_id uuid not null references public.venue_menus(id) on delete cascade,
  status text not null default 'Requested' check (status in ('Requested', 'Confirmed', 'Completed', 'Cancelled')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists tasting_requests_wedding_id_idx on public.tasting_requests(wedding_id);

-- 5. Guests & RSVPs
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  phone text not null,
  side text not null default 'bride' check (side in ('bride', 'groom')),
  guest_group text not null default 'Family' check (guest_group in ('Family', 'Friend', 'VIP')),
  rsvp_status text not null default 'Pending' check (rsvp_status in ('Yes', 'No', 'Pending')),
  last_whatsapp_sent text,
  rsvp_token text not null unique,
  rsvp_updated_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists guests_wedding_id_idx on public.guests(wedding_id);

-- 6. Creative Assets (AI Hashtags & Invite Posters)
create table if not exists public.creative_assets (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  hashtag text not null,
  vibe text,
  poster_style text,
  poster_url text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists creative_assets_wedding_id_idx on public.creative_assets(wedding_id);

-- 7. Reminder Rules (Per-ceremony lead time configuration)
create table if not exists public.reminder_rules (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  ceremony_id uuid references public.ceremonies(id) on delete set null,
  ceremony_name text not null,
  date_time_iso text not null,
  display_date_time text not null,
  lead_hours integer not null default 24 check (lead_hours in (24, 12, 6, 4, 2)),
  is_muhurat boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reminder_rules_wedding_id_idx on public.reminder_rules(wedding_id);

-- 8. Message Logs (WhatsApp / SMS RSVP & Ceremony Reminder Delivery Logs)
create table if not exists public.message_logs (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  ceremony_id uuid references public.ceremonies(id) on delete set null,
  guest_name text not null,
  ceremony_label text not null,
  channel text not null default 'WhatsApp' check (channel in ('WhatsApp', 'SMS')),
  message_type text not null default 'ceremony_reminder' check (message_type in ('rsvp_invite', 'ceremony_reminder')),
  status text not null default 'Queued' check (status in ('Queued', 'Sent', 'Failed')),
  sent_at timestamptz not null default now()
);

create index if not exists message_logs_wedding_id_idx on public.message_logs(wedding_id);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.weddings enable row level security;
alter table public.ceremonies enable row level security;
alter table public.venue_menus enable row level security;
alter table public.tasting_requests enable row level security;
alter table public.guests enable row level security;
alter table public.creative_assets enable row level security;
alter table public.reminder_rules enable row level security;
alter table public.message_logs enable row level security;

-- Weddings: owner only
create policy "Users can view their own weddings"
  on public.weddings for select
  using (auth.uid() = user_id);

create policy "Users can create their own weddings"
  on public.weddings for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own weddings"
  on public.weddings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own weddings"
  on public.weddings for delete
  using (auth.uid() = user_id);

-- Ceremonies: wedding owner only
create policy "Users can manage ceremonies of their weddings"
  on public.ceremonies for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = ceremonies.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = ceremonies.wedding_id and w.user_id = auth.uid()
    )
  );

-- Venue Menus: seeded menus (wedding_id is null) are publicly readable; custom menus are wedding-owner only
create policy "Anyone can view seeded venue menus or their own custom menus"
  on public.venue_menus for select
  using (
    wedding_id is null
    or exists (
      select 1 from public.weddings w
      where w.id = venue_menus.wedding_id and w.user_id = auth.uid()
    )
  );

create policy "Users can insert custom menus for their weddings"
  on public.venue_menus for insert
  with check (
    wedding_id is not null
    and exists (
      select 1 from public.weddings w
      where w.id = venue_menus.wedding_id and w.user_id = auth.uid()
    )
  );

create policy "Users can update their own custom menus"
  on public.venue_menus for update
  using (
    wedding_id is not null
    and exists (
      select 1 from public.weddings w
      where w.id = venue_menus.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    wedding_id is not null
    and exists (
      select 1 from public.weddings w
      where w.id = venue_menus.wedding_id and w.user_id = auth.uid()
    )
  );

create policy "Users can delete their own custom menus"
  on public.venue_menus for delete
  using (
    wedding_id is not null
    and exists (
      select 1 from public.weddings w
      where w.id = venue_menus.wedding_id and w.user_id = auth.uid()
    )
  );

-- Tasting Requests: wedding owner only
create policy "Users can manage tasting requests of their weddings"
  on public.tasting_requests for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = tasting_requests.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = tasting_requests.wedding_id and w.user_id = auth.uid()
    )
  );

-- Guests: wedding owner only
create policy "Users can manage guests of their weddings"
  on public.guests for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = guests.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = guests.wedding_id and w.user_id = auth.uid()
    )
  );

-- Creative Assets: wedding owner only
create policy "Users can manage creative assets of their weddings"
  on public.creative_assets for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = creative_assets.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = creative_assets.wedding_id and w.user_id = auth.uid()
    )
  );

-- Reminder Rules: wedding owner only
create policy "Users can manage reminder rules of their weddings"
  on public.reminder_rules for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = reminder_rules.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = reminder_rules.wedding_id and w.user_id = auth.uid()
    )
  );

-- Message Logs: wedding owner only
create policy "Users can manage message logs of their weddings"
  on public.message_logs for all
  using (
    exists (
      select 1 from public.weddings w
      where w.id = message_logs.wedding_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.weddings w
      where w.id = message_logs.wedding_id and w.user_id = auth.uid()
    )
  );
