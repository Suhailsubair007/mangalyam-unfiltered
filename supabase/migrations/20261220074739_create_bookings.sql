SET local check_function_bodies = off;

CREATE TABLE "public"."bookings" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "status"     text                     NOT NULL DEFAULT 'pending'::text,
  "event_date" date                     NOT NULL,
  "name"       text                     NOT NULL,
  "email"      text,
  "phone"      text,
  "location"   text                     NOT NULL,
  "message"    text,
  CONSTRAINT "bookings_contact_check" CHECK (((email IS NOT NULL) OR (phone IS NOT NULL))),
  CONSTRAINT "bookings_email_check" CHECK ((char_length(email) <= 254)),
  CONSTRAINT "bookings_location_check" CHECK (((char_length(btrim(location)) >= 1) AND (char_length(btrim(location)) <= 200))),
  CONSTRAINT "bookings_message_check" CHECK ((char_length(message) <= 2000)),
  CONSTRAINT "bookings_name_check" CHECK (((char_length(btrim(name)) >= 1) AND (char_length(btrim(name)) <= 120))),
  CONSTRAINT "bookings_phone_check" CHECK ((char_length(phone) <= 20)),
  CONSTRAINT "bookings_pkey" PRIMARY KEY (id),
  CONSTRAINT "bookings_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'declined'::text, 'cancelled'::text])))
);

ALTER TABLE "public"."bookings"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."bookings" FROM "anon", "authenticated";

CREATE OR REPLACE FUNCTION public.booked_dates()
  RETURNS SETOF date
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select event_date
  from public.bookings
  where status = 'confirmed'
    and event_date >= (now() at time zone 'Asia/Kolkata')::date
  order by event_date;
$function$;

REVOKE ALL ON FUNCTION "public"."booked_dates"() FROM PUBLIC, "authenticated";

CREATE OR REPLACE FUNCTION public.request_booking (
  p_event_date date,
  p_name       text,
  p_email      text,
  p_phone      text,
  p_location   text,
  p_message    text
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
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
$function$;

REVOKE ALL ON FUNCTION "public"."request_booking"(date, text, text, text, text, text) FROM PUBLIC, "authenticated";

CREATE UNIQUE INDEX bookings_one_confirmed_per_date ON public.bookings USING btree (event_date)
  WHERE (status = 'confirmed'::text);

GRANT EXECUTE ON FUNCTION "public"."booked_dates"() TO "anon";

REVOKE ALL ON FUNCTION "public"."booked_dates"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."booked_dates"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."booked_dates"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."request_booking"(date, text, text, text, text, text) TO "anon";

REVOKE ALL ON FUNCTION "public"."request_booking"(date, text, text, text, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."request_booking"(date, text, text, text, text, text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."request_booking"(date, text, text, text, text, text) TO "service_role";

REVOKE ALL ON TABLE "public"."bookings" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."bookings" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."bookings" TO "service_role";
