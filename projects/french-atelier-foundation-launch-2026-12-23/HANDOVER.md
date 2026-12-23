# French Atelier Foundation launch | Full handover

Written 23 December 2026, 17:25 Israel time. Every item is marked VERIFIED (checked in this session, with the time), SIMULATED (run only against a local copy with all outside calls blocked) or NOT VERIFIED.

**Launch status: not cleared.** Ads were not changed or activated. No real payment, CRM order or Meta test event was created.

## 1. Status in one screen

| Area | State | Proof level |
|---|---|---|
| Five Foundation ads, campaign and ad set | All paused, correct store link, $79 + 4 × $179 = $795 | VERIFIED earlier today, not re-read at 17:25 |
| Store page fixes | Live since 16:49 Israel time | VERIFIED 17:23, live file hash matches |
| Server events (CAPI) from the store | **Rejected by the relay, 400 `not_fa_request`** | VERIFIED 17:23 |
| CAPI relay fix | Written and tested offline, **not deployed** | SIMULATED |
| Vercel access to the relay | Denied (403) after four authorizations | VERIFIED 17:15 |
| New payment-screen guards | Live, never run against the real card form | SIMULATED only, see section 2 |
| Events Manager test, 10/10 matching, deduplication | Not done | NOT VERIFIED |
| Real payment, CRM order and class assignment | Not done | NOT VERIFIED |
| Real iPhone, Android, in-app browser | Not done | NOT VERIFIED |

## 2. Open items, in priority order

### 2.1 Relay rejects every store event (launch blocker)

The store lives at `/course-store`. The live relay only accepts three older page paths, so every server event from the store is refused before it reaches Meta, including Purchase. Fix and deployment steps are in section 5.

### 2.2 Decline list in the live page is incomplete (defect shipped today)

The live card error handler treats only these codes as a clear decline that allows a retry: `authentication_declined`, `card_declined`, `issuer_declined`, `payment_declined`, `declined_by_issuer`, `insufficient_funds`, `card_expired`, `expired_card`, plus five `invalid_*` card-detail codes.

Airwallex also documents `provider_declined`, `risk_declined`, `no_3ds_liability_shift`, `3ds_not_supported`, `card_brand_not_supported` and `validation_error` (https://www.airwallex.com/docs/payments/troubleshooting/error-response-codes), and the browser SDK lists `awx_pay_error` "Your payment was declined" (https://www.airwallex.com/docs/developer-tools/sdks/airwallex.js/error-codes).

Effect today: if the card form reports one of those missing codes after the buyer pressed Pay, the page hides the payment form and shows "Payment status is not confirmed. Do not pay again." The buyer cannot retry. Which codes the real drop-in form actually emits was not observed. Fix: add the missing codes to the `declined` pattern in `build.cjs`, rebuild, retest, publish.

### 2.3 Success check not run against a real payment

The live success handler now rejects a success event whose payment intent reports a status other than `SUCCEEDED`, a different intent ID, a non-USD currency or a different amount. In that case it shows the same "not confirmed" hold, sends no Purchase event and no payment report to the CRM. This was tested only with a mock that returns `SUCCEEDED`. If the real intent reports another status at that moment (for example `REQUIRES_CAPTURE` under manual capture), a paid order would be shown as unconfirmed. The capture setting of the CRM-created intent was not checked.

### 2.4 Pay-click lock and refresh

The page locks when the buyer presses Pay. Airwallex documents no event for a validation failure inside the form (https://www.airwallex.com/docs/js/payments/dropin/), so the lock can stay on after an incomplete card entry. New today: if the buyer refreshes while locked, the page stores `pending` for that order and shows the "Do not pay again" hold when it reloads, for the rest of that browser session. Before today the lock existed but a refresh did not hold the order.

### 2.5 How to settle 2.2 to 2.4

The page has a staging mode that uses the Airwallex demo environment (test card 4035 5010 0000 0008). Airwallex test cards that force each outcome are listed at https://www.airwallex.com/docs/payments/test-and-go-live/test-card-numbers, for example 4012 0003 0000 0013 (3DS failure, `authentication_declined`) and 4646 4646 4646 4644 (`risk_declined`, any amount). Run these in staging and record the exact event and code the form emits. Staging access to the CRM was not exercised in this session.

If the owner prefers the previous page, the rollback is one revert (section 4).

### 2.6 Events Manager test

Not done. https://eventsmanager.facebook.com/events_manager2/list/dataset/4075596186030950/test_events requires a signed-in browser. The old code `TEST28311` dates from 9 November and must not be relied on. `TEST43901` belongs to the Longevity pixel and must never be used here. After the relay is fixed: take a fresh test code, send each event from both browser and server with the same event name and event ID, and read the deduplication and match-quality result in Events Manager. A relay reply of `events_received: 1` is not proof of an attributed sale in Ads Manager.

### 2.7 Other unverified points

- Meta diagnostics flagged a catalog ID mismatch on the dataset. Cause not isolated.
- Direct reads of the five Facebook posts returned permission error 10, so post-level settings were read only through the ads.
- The eight class mappings are what the page sends. They were not checked against the CRM roster.

## 3. Ads (read only, nothing changed)

Account `act_1358975119724184` (French Atelier V2). Page 677053902156593. Pixel/dataset 4075596186030950.

- Campaign `120251205793250546` (CRM #116980), Sales objective, paused.
- Ad set `120251212250640546` (CRM #108761), paused. Last targeting change 22 December 09:56:24 Israel time: United States, 45+, all genders, purchaser lookalike 1%, Facebook and Instagram Feed, Stories and Reels.
- Capsule ad set #108759 had 4 purchases against 1 for #108761. Nothing was moved.

| Ad | Ad ID | Video | Thumbnail |
|---|---|---|---|
| See & Hear | 120252148168340546 | 54.72 s | 1280 × 720 |
| Philippe full | 120252148169950546 | 76.87 s | 1280 × 720 |
| Philippe without a script | 120252148170860546 | 27.04 s | 1080 × 1920 |
| Ordering in French | 120252148174620546 | 51.17 s | 1080 × 1920 |
| Beyond bonjour | 120252148174650546 | 50.55 s | 1080 × 1920 |

All five were uploaded 22 December 09:51 to 09:52, are paused, use the SIGN_UP button and the same private invitation link to `https://www.frenchatelierlive.com/course-store` with `cid=116980&adGroupID=108761`. Offer: $79 today, then 4 × $179, total $795, code XmasParis, through 25 December midnight Eastern. Full audit: `French-Atelier-108761-Audit.md` in this package.

## 4. Website

- Repository: `gitteromri-ux/french-atelier` (public), branch `main`, served by GitHub Pages at https://www.frenchatelierlive.com.
- File: `course-store.html`. Landing page and payment screen are the same URL, `/course-store`.
- Live commit: `43dbf555d9dab9d8545a7b793b6099004aa4f21d`, 23 December 16:49 Israel time.
- Live file SHA-256: `ec274495460992b13e16075fb35609cdeb612b161e23545c1759b75a10a8c933` (VERIFIED 17:23).
- Previous commit: `8247d79b12cbe434b708e147d74d9b6e2651df72`, file SHA-256 `2a018f754830e1407e751e73f50d489054fce9a0cf4fad66fa63d0a48d539e82`.
- **Rollback:** revert commit `43dbf555` on `main`, wait for the Pages deploy, confirm the live hash equals `2a018f75…`.

### How the file is built

The page is invitation-gated. It holds two AES-256-GCM encrypted templates (landing and payment). The key is the `invite` value in the URL fragment of the ad destination link. That link is the website URL of each of the five ads and is deliberately not printed here.

`build.cjs` reads `origin.html` (the file at commit `8247d79b`) and `adlink` (one line, the full ad destination URL), decrypts both templates, applies the changes, re-encrypts with a fresh IV and writes `candidate.html`. Every replacement fails loudly if its anchor text is not found exactly once.

### What changed in commit 43dbf555

1. ViewContent now reports only the Foundation product `fa-course`. Before, it listed both course plans and three Capsule plans.
2. Two new events, `Enroll_Click` (enroll button on the landing) and `Pay_Click` (card Pay press and PayPal start). Each fires in the browser as a custom pixel event and is posted to the relay with the same event ID.
3. The CRM free-text note now reads "First payment 79 then 4 payments of 179 Total 795". The structured amounts were already correct and are unchanged.
4. Card errors are split into clear decline (retry allowed), card-detail error (retry allowed) and unknown outcome after Pay was pressed (form hidden, "Do not pay again", order number shown). See 2.2.
5. Card success is checked against the expected intent, status, currency and amount. See 2.3.
6. The outcome per order is remembered in session storage (`fa_foundation_result_<orderid>`: `pending` or `paid`), so a refresh cannot offer payment again. See 2.4.
7. PayPal: an unverifiable capture result now uses the same hold. PayPal cancel releases the lock. PayPal loading stops after 20 attempts with a message.
8. A cancel event from the card form releases the lock.

Prices, invitation, class list, CRM fields and the Airwallex options object were not changed.

## 5. CAPI relay

- Endpoint: https://fa-leads-proxy.vercel.app/api/meta/capi
- Vercel project `fa-leads-proxy`, ID `prj_byAoWWUN5aXdGDrGRb7PJ25hINlI`, team `gitter1` (GITTER). No Git-connected deploy path was found; earlier deployments were made directly.
- Live release: `fa-strict-20261020-2`, health reports pixel 4075596186030950 and `configured: true` (VERIFIED 17:23).
- Environment variable names used by the relay: `FA_META_PIXEL_ID`, `FA_META_CAPI_TOKEN`.
- The same project also serves the lead relay, the CRM order and payment routes and the abandoned-cart writer. A bad deploy breaks checkout, not only tracking.

### Proof of the fault

```
curl -s -X POST https://fa-leads-proxy.vercel.app/api/meta/capi \
  -H 'Origin: https://www.frenchatelierlive.com' -H 'Content-Type: application/json' \
  -d '{"source":"french-atelier","url":"https://www.frenchatelierlive.com/course-store?qa=1","event_name":"PageView","event_id":"fa_pv_handover_check"}'
```

Result at 17:23: `{"error":"not_fa_request"}` 400. The same request with `/enroll-checkout.html?qa=1` returns 200 `qa_excluded`. `?qa=1` makes the relay skip Meta, so this check sends nothing to the pixel.

### The fix

`fa-capi.patch` in this package, four hunks in `lib/fa-capi.js`:

1. Adds `/course-store` and `/course-store.html` to the accepted paths.
2. Accepts `Enroll_Click` and `Pay_Click` on the store paths only.
3. On the store paths, forces the Foundation product at $79 and rejects any other product (`wrong_store_product`) or amount (`wrong_store_amount`).
4. Adds product data to store ViewContent and the two click events.

Older pages keep their existing behavior. `lib/click-id.js` is unchanged.

### Warning before deploying

The patch was written against release `-1`, the only source copy available (`handover-master/projects/french-atelier-golden-relay/`). **Live is release `-2`, and its source was never retrieved.** Deploying `proposed/fa-capi.js` as-is could remove whatever `-2` added. Correct order:

1. Download the source of the current production deployment from Vercel.
2. Compare its `lib/fa-capi.js` with `baseline/fa-capi.release-1.js`.
3. Apply the four hunks to the live source and set a new release name.
4. Note the current production deployment ID as the rollback target.
5. Deploy as a preview, repeat the curl above against the preview URL, expect 200 `qa_excluded` for `/course-store?qa=1`.
6. Promote to production, confirm the health endpoint shows the new release, then run section 2.6.

### Vercel access

The Perplexity connection sees one project, `lla-ac-events`. `fa-leads-proxy` returns 403. Four re-authorizations did not change that. Vercel's own route is Dashboard, Integrations, Manage, Access, Manage Access (https://vercel.com/docs/integrations/install-an-integration/manage-integrations-reference). Any tool with direct access to the `gitter1` team does not need this.

## 6. Tests run today (all SIMULATED)

Local copy of the page, Playwright, every outside request intercepted. No call reached the CRM, Airwallex, PayPal or Meta. Synthetic buyer and synthetic click ID.

| Case | Result |
|---|---|
| Card success | 9 events, browser and server IDs matched, 1 Purchase, 1 payment report |
| Decline, then success | 10 events, 1 Purchase |
| Late success callback | 1 Purchase |
| Success callback fired twice (16:21 audit run, previous page version) | 1 Purchase, 1 payment report |
| Authentication decline | Retry allowed, 0 Purchase |
| Unknown error after Pay | Form hidden, hold message, 0 Purchase |
| Success with wrong intent | Hold message, 0 Purchase |
| Refresh while locked | Hold persists, 0 Purchase |
| PayPal success | 1 Purchase |
| PayPal unverifiable capture | Hold message, 0 Purchase |
| PayPal cancel | Lock released, 0 Purchase |
| Wrong class, wrong price, wrong order from CRM | Card form not shown, 0 Purchase |
| Card library missing | Load error shown, 0 Purchase |
| Widths 320, 360, 375, 390, 412, 430, 768, 1440 | No sideways scroll, 1 Purchase each |
| Classes 111 to 118 | PreferredCourseId 170456 to 170463, ProductID 25, semester 2381, first payment 79, balance 716 |
| WebKit (Safari engine), forced clicks | 9 events matched, 1 Purchase |
| Live file replayed after publishing | Same result as the candidate |
| Click ID | Same `fbc` and `fbp` on every event of a session |
| Relay patch, offline | 18 mock forwards accepted, QA excluded, wrong product rejected, 4 click-ID cases passed |

## 7. Owner's standing rules for whoever continues

- No change in Business Manager or to any ad without his approval. Do not activate anything. Do not reset learning. Never propose turning off Piano FIXED. Do not touch lead campaigns.
- Do not endanger CAPI. Never add browser and server counts together.
- Never edit ActiveCampaign or CRM fields, contacts or deals. Exclude his test contact 7264876.
- No real charge, fake live purchase, CRM order or new lead for checkout tests.
- He has no CRM, Sisense or Airwallex access. Do not ask him for screenshots, exports or logins.
- Answers: verified facts only, simple language, numbers first, no unrequested recommendations.

## 8. Lead pushes (separate workstream)

- "Push" means both French Atelier and Longevity Meta instant forms, new submissions only, never carts, never a replay.
- Last run 23 December 15:08 Israel time: French batch 242, 5 accepted by the queue. Longevity 0 new. One French and one Longevity submission have been held since 19 December and must not be replayed.
- Queue acceptance is not CRM delivery. CRM arrival is unconfirmed.
- The scripts and the ledger of already-sent submissions exist only in the Perplexity workspace and contain personal data. They are not in this package. A tool that pushes without that ledger will send duplicates.

## 9. Package contents

| File | Purpose |
|---|---|
| `HANDOVER.md` | This document |
| `French-Atelier-108761-Audit.md` | Ad and tracking audit from 16:21 |
| `fa-capi.patch` | Relay fix as a diff against release `-1` |
| `proposed/fa-capi.js`, `proposed/click-id.js` | Patched relay module, offline only |
| `baseline/` | Release `-1` source used as the base |
| `check.cjs` | Offline relay test: `node check.cjs success error unknown` |
| `build.cjs` | Builds the patched store page; needs `origin.html` and `adlink` |
| `run.cjs`, `steps.js`, `mock.js` | Browser test harness; `MODE=success node run.cjs`, modes as in section 6 |
| `events*.json` | Recorded synthetic event payloads from the test runs |
