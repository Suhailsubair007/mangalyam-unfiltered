SET local check_function_bodies = off;

ALTER TABLE "public"."bookings"
  DROP CONSTRAINT "bookings_contact_check";

CREATE TABLE "public"."admins" (
  "user_id"    uuid                     NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "admins_pkey" PRIMARY KEY (user_id)
);

ALTER TABLE "public"."admins"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."admins" FROM "anon";

ALTER TABLE "public"."bookings"
  ADD COLUMN "source" text NOT NULL DEFAULT 'website'::text;

ALTER TABLE "public"."bookings"
  ALTER COLUMN "location" DROP NOT NULL;

ALTER TABLE "public"."admins"
  ADD CONSTRAINT "admins_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_contact_check" CHECK (((source = 'admin'::text) OR (email IS NOT NULL) OR (phone IS NOT NULL)));

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_location_required_check" CHECK (((source = 'admin'::text) OR (location IS NOT NULL)));

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_source_check" CHECK ((source = ANY (ARRAY['website'::text, 'admin'::text])));

CREATE POLICY "Users can see whether they are an admin" ON "public"."admins"
  FOR SELECT
  TO "authenticated"
  USING ((user_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "Admins can add bookings" ON "public"."bookings"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((source = 'admin'::text) AND (EXISTS ( SELECT 1
   FROM public.admins
  WHERE (admins.user_id = ( SELECT auth.uid() AS uid))))));

CREATE POLICY "Admins can change booking status" ON "public"."bookings"
  FOR UPDATE
  TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM public.admins
  WHERE (admins.user_id = ( SELECT auth.uid() AS uid)))))
  WITH CHECK ((EXISTS ( SELECT 1
   FROM public.admins
  WHERE (admins.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "Admins can view bookings" ON "public"."bookings"
  FOR SELECT
  TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM public.admins
  WHERE (admins.user_id = ( SELECT auth.uid() AS uid)))));

REVOKE ALL ON FUNCTION "public"."dates_as_multirange"(date[]) FROM "authenticated";

GRANT EXECUTE ON FUNCTION "public"."dates_as_multirange"(date[]) TO "authenticated";

REVOKE ALL ON TABLE "public"."admins" FROM "authenticated";

GRANT SELECT ON TABLE "public"."admins" TO "authenticated";

REVOKE ALL ON TABLE "public"."admins" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."admins" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."admins" TO "service_role";

REVOKE ALL ON TABLE "public"."bookings" FROM "authenticated";

REVOKE ALL ("email") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("email") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("event_dates") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("event_dates") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("location") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("location") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("message") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("message") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("name") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("name") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("phone") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("phone") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("source") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("source") ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ("status") ON TABLE "public"."bookings" FROM "authenticated";

GRANT INSERT ("status"), UPDATE ("status") ON TABLE "public"."bookings" TO "authenticated";

GRANT SELECT ON TABLE "public"."bookings" TO "authenticated";
