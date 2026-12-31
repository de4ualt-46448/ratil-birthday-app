-- Run this in Supabase SQL Editor. Keep the service-role key server-side only.
create extension if not exists pgcrypto;
create table if not exists public.birthday_gifts (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(sender_name) between 1 and 60),
  letter_content text not null check (char_length(letter_content) between 1 and 3000),
  box_design text not null default 'classic',
  box_color text not null default 'rose',
  envelope_design text not null default 'classic',
  envelope_color text not null default 'blush',
  created_at timestamptz not null default now(),
  opened_at timestamptz
);
create table if not exists public.birthday_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.birthday_gifts enable row level security;
alter table public.birthday_settings enable row level security;
-- No anon/authenticated policies: browser clients cannot read or mutate tables directly.
-- All database access is performed by Next.js server routes using the service-role key.
