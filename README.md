# ormitech-status

Public status page for OrmiTech (status.ormitechit.com). Next.js, same look and nav as `ormitech-web`.

## Where the data comes from

Everything on the page comes from the OrmiTech API, `GET /api/v1/status`. Nothing is made up here: if the API cannot be read the page says so instead of showing a state.

The API probes five components every minute and keeps the results (table `status_checks`, migration 0121 in `ormitech-api`):

| Component | Measured by |
| --- | --- |
| Website | the website answers, fast |
| Dashboard & login | the app loads, the API reaches PostgreSQL, maintenance mode is off |
| AI replies | Redis and the queues answer, no reply queue is backed up |
| Scheduled messages | the repeating jobs for reminders and broadcasts exist and are moving |
| Photos & files | storage (R2) answers; the virus scanner being down shows as degraded |

A day on the 90-day bar is marked when at least 3 minutes of it were affected. A day with no recorded probes is "No data".

## Live, and light on the server

- The open page asks `/api/status` (this site's own route) every 15 seconds while the tab is visible, and right away when you come back to it. Hidden tabs do not poll.
- That route is cached for 15 seconds here and at the CDN, and the API caches for 15 seconds too, so the API and database see about one read per 15 seconds however many people are watching.
- The "ms" under each component is how long the latest check took.
- `/history` has two tabs: Incidents (stretches of at least 3 bad minutes, found from the recorded probes; ongoing ones are marked) and Uptime (a month calendar per component). Nothing is written by hand.

## Run

```bash
npm install
npm run dev      # http://localhost:3010
npm run build && npm start
```

## Environment

| Variable | Default | Use |
| --- | --- | --- |
| `STATUS_API_URL` | `https://api.ormitechit.com` | API read on the server (no CORS entry needed) |
| `NEXT_PUBLIC_SITE_URL` | `https://www.ormitechit.com` | where the nav links point |
| `NEXT_PUBLIC_APP_URL` | `https://app.ormitechit.com` | Log in / Get started |
| `NEXT_PUBLIC_DOCS_URL` | `https://docs.ormitechit.com` | Documentation link |
| `NEXT_PUBLIC_STATUS_URL` | `https://status.ormitechit.com` | metadata base |
