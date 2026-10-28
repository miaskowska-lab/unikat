# Unikat

Landing page for unikatedu.com. Next.js and Tailwind, hosted on Vercel.

## Run locally

```
npm ci
npm run dev
```

Use `npm ci`, not `npm install`. A plain `npm install` on a Mac rewrites
`package-lock.json` into a form that fails on the server (see Dependencies).

The contact form sends through Resend using `RESEND_API_KEY`. Without the key
it falls back to a mailto link, so it works locally without any setup.

## Deploy

Every push to `main` is built by Vercel on Linux / Node 24 and goes live on
unikatedu.com. GitHub Actions runs lint and build on every push and pull
request with the same Node version.

Push changes to a branch first and merge once CI is green. Vercel attaches a
preview URL to the pull request.

## Dependencies

The lockfile must be generated on Linux / Node 24, the environment Vercel and
CI build in. npm on macOS skips Linux-only packages, so a lockfile written or
rewritten on a Mac fails `npm ci` on the server.

To add or update a dependency:

1. Edit the version in `package.json` by hand.
2. Run `npm run lockfile` (needs Docker running). It builds the lockfile in a
   Linux / Node 24 container, runs a strict install against it, and only then
   writes it back.
3. Run `npm ci` locally to sync `node_modules`.
4. Commit `package.json` and `package-lock.json` together.

Never run a bare `npm install` or `npm install <package>` in this repo.
