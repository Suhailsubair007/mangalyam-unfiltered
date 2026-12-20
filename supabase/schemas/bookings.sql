-- Booking requests from the website.
-- A request starts as 'pending'. Setting it to 'confirmed' marks the date as booked
-- on the public calendar, and only one booking can be confirmed per date.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending',
  event_date date not null,
  name text not null,
  email text,
  phone text,
  location text not null,
  message text,
  constraint bookings_status_check check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  constraint bookings_name_check check (char_length(btrim(name)) between 1 and 120),
  constraint bookings_contact_check check (email is not null or phone is not null),
  constraint bookings_email_check check (char_length(email) <= 254),
  constraint bookings_phone_check check (char_length(phone) <= 20),
  constraint bookings_location_check check (char_length(btrim(location)) between 1 and 200),
  constraint bookings_message_check check (char_length(message) <= 2000)
);

create unique index bookings_one_confirmed_per_date on public.bookings (event_date) where (status = 'confirmed');

-- Customer details are private: RLS is on with no policies, so the public API can
-- neither read nor write this table. The two functions below are the only way in.
alter table public.bookings enable row level security;
revoke all on table public.bookings from anon, authenticated;

-- Dates to mark as booked. Returns dates only, never customer details.
create function public.booked_dates()
returns setof date
language sql
stable
security definer
set search_path = ''
as $$
  select event_date
  from public.bookings
  where status = 'confirmed'
    and event_date >= (now() at time zone 'Asia/Kolkata')::date
  order by event_date;
$$;

-- Saves a new request. It is always 'pending', so a visitor cannot block a date.
create function public.request_booking(
  p_event_date date,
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
begin
  if p_event_date < (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'DATE_IN_PAST';
  end if;

  if exists (
    select 1 from public.bookings
    where event_date = p_event_date and status = 'confirmed'
  ) then
    raise exception 'DATE_TAKEN';
  end if;

  insert into public.bookings (event_date, name, email, phone, location, message)
  values (
    p_event_date,
    btrim(p_name),
    nullif(btrim(p_email), ''),
    nullif(btrim(p_phone), ''),
    btrim(p_location),
    nullif(btrim(p_message), '')
  );
end;
$$;

revoke all on function public.booked_dates() from public, authenticated;
revoke all on function public.request_booking(date, text, text, text, text, text) from public, authenticated;
grant execute on function public.booked_dates() to anon;
grant execute on function public.request_booking(date, text, text, text, text, text) to anon;
