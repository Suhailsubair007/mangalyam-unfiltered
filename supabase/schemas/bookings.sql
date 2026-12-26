-- Booking requests from the website.
-- One request can cover several dates. It starts as 'pending'. Setting it to 'confirmed'
-- marks all its dates as booked on the public calendar.

-- Lets the constraint below compare lists of dates. Must stay immutable.
create function public.dates_as_multirange(dates date[])
returns datemultirange
language sql
immutable
strict
parallel safe
set search_path = ''
as $$
  select range_agg(daterange(d, d, '[]')) from unnest(dates) as d;
$$;

revoke all on function public.dates_as_multirange(date[]) from public, anon;
-- Needed by the double-booking constraint when an admin saves a booking.
grant execute on function public.dates_as_multirange(date[]) to authenticated;

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending',
  event_dates date[] not null,
  name text not null,
  email text,
  phone text,
  location text,
  message text,
  -- 'admin' bookings are added by hand and may leave out the contact details and location.
  source text not null default 'website',
  constraint bookings_status_check check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  constraint bookings_dates_check check (cardinality(event_dates) between 1 and 10 and array_position(event_dates, null) is null),
  constraint bookings_name_check check (char_length(btrim(name)) between 1 and 120),
  constraint bookings_contact_check check (source = 'admin' or email is not null or phone is not null),
  constraint bookings_email_check check (char_length(email) <= 254),
  constraint bookings_phone_check check (char_length(phone) <= 20),
  constraint bookings_location_check check (char_length(btrim(location)) between 1 and 200),
  constraint bookings_location_required_check check (source = 'admin' or location is not null),
  constraint bookings_source_check check (source in ('website', 'admin')),
  constraint bookings_message_check check (char_length(message) <= 2000),
  -- Two confirmed bookings can never share a date.
  constraint bookings_no_double_booking exclude using gist (public.dates_as_multirange(event_dates) with &&) where (status = 'confirmed')
);

-- Accounts that may use /admin. Having a login is not enough: it must be listed here.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;
grant select on table public.admins to authenticated;

create policy "Users can see whether they are an admin" on public.admins
for select to authenticated
using (user_id = (select auth.uid()));

-- Customer details are private: only admins can reach this table. Visitors have no access
-- and can only use the two functions below.
alter table public.bookings enable row level security;
revoke all on table public.bookings from anon, authenticated;
grant select on table public.bookings to authenticated;
grant insert (event_dates, name, email, phone, location, message, status, source) on table public.bookings to authenticated;
grant update (status) on table public.bookings to authenticated;

create policy "Admins can view bookings" on public.bookings
for select to authenticated
using (exists (select 1 from public.admins where user_id = (select auth.uid())));

create policy "Admins can add bookings" on public.bookings
for insert to authenticated
with check (source = 'admin' and exists (select 1 from public.admins where user_id = (select auth.uid())));

create policy "Admins can change booking status" on public.bookings
for update to authenticated
using (exists (select 1 from public.admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

-- Dates to mark as booked. Returns dates only, never customer details.
create function public.booked_dates()
returns setof date
language sql
stable
security definer
set search_path = ''
as $$
  select distinct d
  from public.bookings, unnest(event_dates) as d
  where status = 'confirmed'
    and d >= (now() at time zone 'Asia/Kolkata')::date
  order by d;
$$;

-- Saves a new request. It is always 'pending', so a visitor cannot block dates.
create function public.request_booking(
  p_event_dates date[],
  p_name text,
  p_email text,
  p_phone text,
  p_location text,
  p_message text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dates date[] := array(select distinct d from unnest(p_event_dates) as d order by d);
begin
  if v_dates[1] < (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'DATE_IN_PAST';
  end if;

  if exists (
    select 1 from public.bookings
    where status = 'confirmed' and event_dates && v_dates
  ) then
    raise exception 'DATE_TAKEN';
  end if;

  insert into public.bookings (event_dates, name, email, phone, location, message)
  values (
    v_dates,
    btrim(p_name),
    nullif(btrim(p_email), ''),
    nullif(btrim(p_phone), ''),
    btrim(p_location),
    nullif(btrim(p_message), '')
  );
end;
$$;

revoke all on function public.booked_dates() from public, authenticated;
revoke all on function public.request_booking(date[], text, text, text, text, text) from public, authenticated;
grant execute on function public.booked_dates() to anon;
grant execute on function public.request_booking(date[], text, text, text, text, text) to anon;
