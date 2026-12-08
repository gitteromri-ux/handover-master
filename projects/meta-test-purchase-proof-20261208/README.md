# Proof: the $79 purchase on the Hot ad set (Dec 8, 16:00 hour) is a QA test event

Read from Meta at 18:12 Israel time, Dec 8 2026. Raw Meta responses are the .json files in this folder.

| Attribute | Meta's record | QA test event QATEST8DEC1422 |
|---|---|---|
| Purchases in the dataset today | exactly 1 (px_event_total_counts.json) | 1 sent |
| Hour | 16:00–16:59 Israel time | sent 16:22:26; Meta reply: 1 event received, trace A9kSbMlxqXI8sH-4X6AWGM2; Events Manager row "Processed, Server, 4:22:26 PM" |
| Source | SERVER only, no browser copy (px_event_source.json) | sent server-side only |
| Device | Android phone (px_device_os.json, px_device_type.json) | Android Pixel 7 Facebook-app device string |
| Site / URL | www.longevitylifeacademy.com / root URL (px_host.json, px_url.json) | Events Manager row showed the same root URL |
| Fields | value, currency, order_id, content_ids, content_type, contents (px_custom_data_field.json) | same fields sent (my_test_event_sent.json) |
| Value | $79 (acct_ads.json) | 79 USD |
| Purchases credited in ads today | exactly 1: ad 52683018696028 Piano FIXED, ad set 52673824399628, 16:00 hour, 1-day view, 0 click | built from that ad's link tags |

Buyer trail Meta holds for today (steps_*.json): no InitiateCheckout after the 06:00 hour, no AddPaymentInfo after the 05:00 hour. The live checkout sends both before any Purchase. Meta has a Purchase at 16:00 with no checkout step and no card step before it.

Limits: Ads Manager does not expose an event ID for a credited purchase, so the link from the ad credit to the dataset event is by count (one Purchase exists, one is credited). The CRM was not read by this thread. Meta credited a viewer it reports as male 18–24, Instagram feed, iPhone, US; which identifier it matched is not shown by Meta.
