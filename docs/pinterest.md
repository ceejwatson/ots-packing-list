# Pinterest pins

The site publishes its own pins. `lib/pins.ts` holds the pin text, `/pins/<id>.png` draws each image, and `/pins.xml` is an RSS feed that Pinterest reads about once a day. One new pin enters the feed each day at 15:00 UTC.

## Approval

Each batch has a `start` date. While it is `null`, none of its pins appear in the feed. Set it to the first publish day (YYYY-MM-DD) only after the owner approves the batch. Set it back to `null` to stop anything not yet published. Pins already on Pinterest must be deleted there.

## Connect it once

1. Use a Pinterest business account.
2. Claim `otspackinglist.com` in Pinterest settings. DNS is hosted on Vercel, so the verification TXT record is added there.
3. After the first pin is in the feed: Settings, Create Pins in bulk, Auto-publish, Connect RSS feed, `https://otspackinglist.com/pins.xml`, then pick a board.

## Rules for new pins

- Facts come from this site's checklist, FAQ and reporting pages.
- No Amazon product photos, prices or direct Amazon links. Pins link to this site.
- No official seals, and keep the "not affiliated" line.
- Never change the `id` of a published pin. It is the tracking name and stops Pinterest from posting it twice.

Results appear on `/admin` under "Your posts", one row per pin.
