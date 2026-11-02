# Needs Marta

## To go live

1. Supabase: new project `unikat`, region Central EU (Frankfurt).
   - SQL Editor: run `supabase/migrations/0001_schema.sql`, then `0002_rls.sql`.
   - Authentication > URL Configuration: Site URL `https://app.unikatedu.com`;
     redirect URLs `https://app.unikatedu.com/**`, `http://localhost:3001/**`,
     `https://*-martas-projects-94914869.vercel.app/**`.
   - Authentication > Emails > Magic Link template: change the link to
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
     so a link requested on a laptop also works on a phone.
   - Authentication > SMTP: use Resend (smtp.resend.com, user `resend`,
     password = Resend API key, sender plan@unikatedu.com). The built-in
     sender only allows a few emails per hour.
2. Resend: verify the domain unikatedu.com (DNS records go in Cloudflare).
3. Vercel: New Project from the same repo, Root Directory `apps/app`.
   Env vars from `.env.example`; `CRON_SECRET` = any long random string.
   Domains: add `app.unikatedu.com`.
4. Cloudflare DNS: CNAME `app` -> `cname.vercel-dns.com`, proxy OFF (grey cloud).
5. Make yourself admin, after your first login:
   `update profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR EMAIL');`
6. Import the drafted data and approve it in /admin/review.

## Before more students use it

- Privacy policy on unikatedu.com: add Supabase (EU), Resend, the account
  data stored, the calendar link, retention. Still no analytics.
- Cal.com link for "Book a call with Marta" (`NEXT_PUBLIC_CAL_URL`).
- Reminder sender name and address.
