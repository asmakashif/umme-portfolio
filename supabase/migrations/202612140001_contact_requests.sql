create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 30),
  subject text not null check (char_length(subject) between 1 and 160),
  message text not null check (char_length(message) between 10 and 4000),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.contact_requests enable row level security;
revoke all on table public.contact_requests from anon, authenticated;
grant all on table public.contact_requests to service_role;

create table if not exists public.contact_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null,
  attempts integer not null default 1
);

alter table public.contact_rate_limits enable row level security;
revoke all on table public.contact_rate_limits from anon, authenticated;
grant all on table public.contact_rate_limits to service_role;

create or replace function public.allow_contact_attempt(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_attempts integer;
begin
  insert into public.contact_rate_limits as limits (ip_hash, window_started_at, attempts)
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
    set window_started_at = case
          when limits.window_started_at < now() - interval '15 minutes' then now()
          else limits.window_started_at
        end,
        attempts = case
          when limits.window_started_at < now() - interval '15 minutes' then 1
          else limits.attempts + 1
        end
  returning attempts into current_attempts;

  return current_attempts <= 5;
end;
$$;

revoke all on function public.allow_contact_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_contact_attempt(text) to service_role;

