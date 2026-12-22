# Dashboard and analytics

`/admin` shows page views, clicks to Amazon, traffic sources, results per post, clicks per product, and the last Amazon link check.

## Turn it on

1. Vercel, project `otspackinglist`, **Storage**: create an Upstash Redis database and connect it to the project (keep the default `KV` prefix).
2. Vercel, **Settings, Environment Variables**: add `ADMIN_KEY`, 20 or more random characters, for Production.
3. Redeploy. Open `/admin`, enter any username, and use `ADMIN_KEY` as the password.

Without both settings nothing is recorded and the public site is unaffected.

## Access for Claude and scripts

Send `Authorization: Bearer <ADMIN_KEY>`:

- `GET /api/admin/stats?days=30` returns everything on the dashboard as JSON (`days` is 7, 30, 90 or 365).
- `GET /api/check-stock` checks every Amazon product link and saves the result. Limited to once every five minutes.

## Tracking posts

Use the link maker on the dashboard. It adds `utm_source` (the channel) and `utm_campaign` (the post name). Known channels are listed in `lib/analytics-events.ts`; an Amazon click later in the same tab still credits the post that brought the visitor.

## What is stored

Daily totals only, kept for about two years. No cookies, no visitor IDs, no full URLs. An address is held as a keyed hash for 60 seconds to limit abuse. Browsers sending Do Not Track or Global Privacy Control are not counted. Preview deployments count separately from production.

Orders and commissions are not available here. Amazon reports them in Associates Central.
