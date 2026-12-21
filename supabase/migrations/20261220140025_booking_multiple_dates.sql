-- One booking can now cover several dates: event_date becomes event_dates.
-- Existing bookings are kept, each with its single date.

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

revoke all on function public.dates_as_multirange(date[]) from public, anon, authenticated;

alter table public.bookings add column event_dates date[];
update public.bookings set event_dates = array[event_date];

drop index public.bookings_one_confirmed_per_date;
alter table public.bookings drop column event_date;

alter table public.bookings
  alter column event_dates set not null,
  add constraint bookings_dates_check check (cardinality(event_dates) between 1 and 10 and array_position(event_dates, null) is null),
  add constraint bookings_no_double_booking exclude using gist (public.dates_as_multirange(event_dates) with &&) where (status = 'confirmed');

create or replace function public.booked_dates()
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

drop function public.request_booking(date, text, text, text, text, text);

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

revoke all on function public.request_booking(date[], text, text, text, text, text) from public, authenticated;
grant execute on function public.request_booking(date[], text, text, text, text, text) to anon;
