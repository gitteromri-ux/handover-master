# ACTION PLAN FIX - stored Dec 13, 2026, 14:19 IL on the owner's order

Status: BOTH PARTS STAGED, NOTHING LIVE. Live main = de35402. Each part goes live only on the owner's word.

## Part A - Meta grade fix (word: "go live")
- Site: branch `fix/meta-match-keys` fb6c482, 1 line in index.html click-tracking block (visitor ID fallback to the ID the page head already holds).
  https://github.com/Longevity-Academy/Longevity-Academy.github.io/compare/main...fix/meta-match-keys
- Event server (Vercel project lla-ac-events, file api/meta/capi.js, base = production dpl_4U8BULdGm8ZBwzAQmbuWKqDBredu): city + zip from request-geo headers on every event; Pay_Click added to allowed events. Patch: `projects/meta-match-keys-20261213/relay.patch`.
- Not touched: lead form, CRM route (worker), checkout.html, payment, Julie module.
- Offline run with Meta send blocked: Purchase keeps all current keys + ct + zp; unknown events still refused. Not run on live traffic.
- Does NOT raise click ID (83.75% on PageView). Meta Parameter Builder not included.
- After release: read first real events back from Meta; grades show after about 48 h of traffic.

## Part B - Checkout fix (word: "GO checkout")
Branch `fix/deadline-at-pay-step` 45fbf70 (includes release/checkout-dec11 a78a439):
https://github.com/Longevity-Academy/Longevity-Academy.github.io/compare/main...fix/deadline-at-pay-step
1. Bank-refusal message: "Your bank did not confirm this payment, so you were not charged..." + how to retry; card details kept.
2. Continue button stays on screen on phones at the plan-and-date step (live: 136-288 px below the screen).
3. Card-number box 50 px wider on phones (card logos cover part of it today).
4. January tab tap selects a date.
5. Paid order reopened shows the correct message.
6. "Black Friday price ends in" countdown on plan step and payment page.
7. Refusal message mentions the Apple Pay / Google Pay button - owner ruled wallets out; remove on his word before release.
- Tested on test checkout (refused card then good card paid, iPhone + Android). Not run on live with a real card.
- The site cannot switch off the bank verification step (tested Dec 13 04:25).

## Record at time of storing (Meta, Dec 13 14:25 IL)
Dec 12: 4 reached payment page, 3 card forms loaded, 0 Pay presses recorded, 0 paid. Dec 13: 2 reached, 2 forms loaded, 1 Pay press (00:14, bank verification refused), 0 paid.
