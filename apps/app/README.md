# Unikat app

The student app at app.unikatedu.com: login, onboarding, universities with
sourced data, a dated plan with email reminders and a calendar feed, and an
admin review page. Separate Next.js app and Vercel project from the
marketing site at the repo root.

## Run locally

```
cp .env.example .env.local   # fill in the Supabase values
npm ci
npm run dev                  # http://localhost:3001
```

## Checks

```
npm test          # deadline engine, reminders, calendar, source watch
npm run test:db   # migrations, source constraints and RLS on a throwaway Postgres (Docker)
npm run lint
npm run build
```

CI runs all of them on every pull request.

## Data rules

- A university, programme or round can only be published with an https
  `source_url` and a `verified_at` date. The database enforces it.
- New data comes in as drafts: `node --env-file=.env.local scripts/import-drafts.ts <file.json>`.
  The script re-fetches every source page and skips any fact whose quote is
  not on the page. Approve the rest in `/admin/review`.
- Source watch re-reads every cited page daily and flags changed dates,
  amounts or missing quotes in `/admin/review`.

## Jobs (Vercel Cron, see vercel.json)

- `/api/cron/reminders` daily 06:00 UTC: one email per student for tasks due in 14/7/3/1 days.
- `/api/cron/source-watch` daily 04:30 UTC.

Both need `Authorization: Bearer $CRON_SECRET`, which Vercel sends.

## Dependencies

Same rule as the root: edit `package.json` by hand, then `npm run lockfile`
(Linux / Node 24 in Docker), then `npm ci`. Never `npm install` here.
