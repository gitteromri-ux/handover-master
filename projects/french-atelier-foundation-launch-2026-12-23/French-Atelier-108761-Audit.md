# French Atelier Foundation | Sales ad set #108761

23 December 2026, Israel time. **Do not sign off yet.** The live CAPI relay rejected every store-path test before Meta. No live payment, CRM write, campaign edit or production deployment was performed.

## Ads and destination

Meta account 1358975119724184, campaign 120251205793250546, ad set 120251212250640546. The campaign and five ads were paused. Purchase optimization and the five ad tracking specifications point to pixel 4075596186030950. All five video assets reported ready. Meta returned no ad-level issues in the fields checked. This does not establish placement quality or ad approval.

| Ad | Meta ad ID | Facebook post ID suffix | Video | Thumbnail |
|---|---|---|---|---|
| See & Hear | 120252148168340546 | 122199676418903548 | 54.72 s | 1280 × 720 |
| Philippe full | 120252148169950546 | 122199676430903548 | 76.87 s | 1280 × 720 |
| Philippe without a script | 120252148170860546 | 122199676442903548 | 27.04 s | 1080 × 1920 |
| Ordering in French | 120252148174620546 | 122199676490903548 | 51.17 s | 1080 × 1920 |
| Beyond bonjour | 120252148174650546 | 122199676496903548 | 50.55 s | 1080 × 1920 |

Facebook Page 677053902156593. All five have separate effective Facebook and Instagram post IDs. Direct Facebook post reads returned permission error 10. The thumbnail sheet follows the row order above. The two landscape covers are not vertical-specific assets. No live Feed, Reels or Stories crop is certified.

All five SIGN_UP buttons use the same private invitation on https://www.frenchatelierlive.com/course-store with cid=116980 and adGroupID=108761. The invitation is omitted here. These are not instant forms. The store, offer, checkout and simulated order agree on Foundation, XmasParis, $79 now and four payments of $179 ($795). The gate expires December 26 at 00:00 Eastern, 07:00 Israel. The landing page removes the invite fragment and only restores access from session storage on the payment route. A bare store URL or a lost invitation is not equivalent to the ad link.

## CAPI evidence

Live endpoint: https://fa-leads-proxy.vercel.app/api/meta/capi. Health response: configured, French pixel 4075596186030950, release fa-strict-20261020-2. Health alone does not verify delivery.

| Page | Event | Live relay result with test code |
|---|---|---|
| Store | PageView | 400 not_fa_request |
| Store | ViewContent | 400 not_fa_request |
| Payment | AddToCart | 400 not_fa_request |
| Payment | InitiateCheckout | 400 not_fa_request |
| Payment | PageView | 400 not_fa_request |
| Payment | ViewContent | 400 not_fa_request |
| Simulated success | Purchase | 400 not_fa_request |

These were test-coded requests using the previously recorded French test code, with no customer identifiers or real order. The code was not independently refreshed in Events Manager. Both pages use /course-store. A QA-only control on /enroll-checkout.html returned 200 qa_excluded; /course-store returned 400 not_fa_request. Without the QA flag, requests without an event ID reached missing_event_id on the old checkout but not on /course-store or /course-store.html. This isolates the path rejection. It does not imply that an actual payment failed.

The isolated browser queued the five distinct event types; no separate Enroll or Pay_Click was observed. The live Longevity checkout at https://www.longevitylifeacademy.com/checkout.html explicitly calls Pay_Click. Both French ViewContent payloads included two course identifiers and three Capsule identifiers. Pixel diagnostics flagged a catalog-ID mismatch across the dataset; its cause is not isolated to this store. Missing-parameter check passed. No 10/10 score, browser receipt, Meta deduplication or Ads Manager attribution verified. Events Manager required a signed-in browser: https://eventsmanager.facebook.com/events_manager2/list/dataset/4075596186030950/test_events

## Checkout tests and boundaries

Isolated copies of the live pages with CRM, payment provider and external writes intercepted. The tests used a synthetic click ID. Across eight Chromium widths from 360 to 1440 px, the same fbc and fbp persisted through the simulated checkout, with a single order request, one Purchase and one payment report even when the success callback ran twice. This is client behavior only. WebKit completed one assisted simulation; ordinary button interaction timed out before forced clicks. No real iPhone, Android, in-app browser, bank authorization or wallet result is certified.

| January group | PreferredCourseId sent |
|---|---|
| 111 | 170456 |
| 112 | 170457 |
| 113 | 170458 |
| 114 | 170459 |
| 115 | 170460 |
| 116 | 170461 |
| 117 | 170462 |
| 118 | 170463 |

The order payloads included ProductID 25, semester 2381, FirstPayment 79, NumberOfPayments 4 and LeftToPay 716. The tested query preserved the campaign, ad group, Meta IDs and click ID. The source sends US for both country fields. The eTeacher lead guide does not prove the separate e-commerce service accepted or assigned an order. The mapping above is what the site sent to the simulator, not an independent CRM roster check.

Wrong class or wrong amount blocked the simulated card form. Missing SDK displayed the load error. The public SDK at https://static.airwallex.com/components/sdk/v1/index.js returned HTTP 200, not proof that real hosted fields mount. After a simulated submit and decline, FA_PAYMENT_LOCKED stayed true. Editing was still guarded as though payment was processing. The checkout note also rendered “First payment 79 x 5” beside total 795, despite the correct structured amounts. No real decline was attempted.

## Retest before sign-off

Verify the deployed relay permits only the intended store paths, check each event on both sides in Meta Test Events with shared IDs, inspect real placement previews, and validate payment recovery plus class assignment against an authorized non-production order. Do not use a fabricated live purchase as proof of attribution.
