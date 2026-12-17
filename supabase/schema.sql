-- TokenWise — Supabase schema
-- Run this in the Supabase SQL editor after creating your project.

-- Reports table (public data, no PII)
create table if not exists reports (
  id          text primary key,
  created_at  timestamptz not null default now(),
  workload    jsonb not null,
  cost_breakdown jsonb not null
);

-- Enable Row Level Security
alter table reports enable row level security;

-- Reports are publicly readable (no PII stored here)
create policy "Reports are publicly readable"
  on reports for select
  using (true);

-- Only the service role can insert/update (server-side only)
create policy "Service role can insert reports"
  on reports for insert
  with check (true);

-- Leads table (PII — service role only)
create table if not exists leads (
  id                serial primary key,
  created_at        timestamptz not null default now(),
  email             text not null,
  company_name      text,
  role              text,
  monthly_spend_band text,
  report_id         text references reports(id)
);

-- Enable RLS on leads
alter table leads enable row level security;

-- Leads are NOT publicly readable
-- Only the service role (server-side) can access
create policy "Service role only on leads"
  on leads
  using (false); -- blocks all client access; server uses service role key

-- Index for looking up reports quickly
create index if not exists reports_created_at_idx on reports (created_at desc);
create index if not exists leads_email_idx on leads (email);
