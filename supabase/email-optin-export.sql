-- Export users who opted in to CryptoBolt emails, for import into Hostinger Reach.
--
-- Run in Supabase: SQL Editor -> New query -> paste -> Run -> Export / Download CSV.
-- Then in Reach: Contacts -> Add contact (arrow) -> import the CSV, map
-- email -> Email and first_name -> First name, and tag the list (e.g. site-users).
--
-- Consent is stored in auth.users.raw_user_meta_data by:
--   * js/17-auth.js   - the "Email me CryptoBolt tips..." box on the Sign Up form
--   * js/18-account.js - the "Email updates" card on account.html (also covers
--                        Google sign-ups and accounts created before this change)
-- Only users with marketing_opt_in = true AND a confirmed email are exported.
-- Users who later untick the box drop out of the next export, but Reach keeps
-- them until you remove them there, so re-check unsubscribes before each send.

select
  u.email,
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), p.username, '') as first_name,
  u.raw_user_meta_data->>'marketing_opt_in_at' as opted_in_at
from auth.users u
left join public.profiles p on p.id = u.id
where u.email is not null
  and u.email_confirmed_at is not null
  and (u.raw_user_meta_data->>'marketing_opt_in')::boolean is true
order by u.created_at;

-- Quick count of who has opted in vs not:
-- select coalesce(raw_user_meta_data->>'marketing_opt_in', 'not set') as opt_in, count(*)
-- from auth.users group by 1;
