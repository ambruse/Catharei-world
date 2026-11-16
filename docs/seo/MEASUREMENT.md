# Measurement contract and release checks

2026-11-16. Source-visible GA4 ID `G-RYKLR11ZQT`, GTM container `GTM-NQ5NWZC4`. Account ownership/settings, consent configuration, tag firing and received data are NOT VERIFIED. Existing configuration was preserved.

## Implemented events

| Event | Trigger | Allowed added fields | Interpretation |
| --- | --- | --- | --- |
| `view_item` | Product detail | Sanitized catalogue items; QAR/value only when price known | Viewed an item |
| `add_to_cart`, `remove_from_cart` | Existing cart actions | Sanitized catalogue items, quantities, QAR/value | Cart interaction |
| `begin_checkout` | Existing checkout action | Sanitized catalogue items, QAR/value | Checkout started |
| `order_submitted` | Existing successful submission | Sanitized catalogue items, QAR/value | Pending submission, not payment or realized revenue |
| `click_to_call` | Click on one of three exact branch tel links | Fixed `branch_id` | Call intent, not a connected call |
| `get_directions` | Click on one of three exact branch map links | Fixed `branch_id` | Direction intent, not a store visit |
| `delivery_partner_click` | Click on exact Talabat, Snoonu or Rafeeq restaurant URL | Fixed `partner` | Referral intent, not a completed order |

Branch labels: `salwa-road`, `al-wakrah`, `al-kharaitiyat`. New event payloads include only measurement destination and the fixed label. They exclude raw link URL, link text, phone numbers, names, email, address, location coordinates, search text and form content. Arbitrary destination variants are intentionally ignored. Existing tag-level automatic collection still needs a separate account audit; the custom payload test is not a claim about all data collected by GA/GTM.

Production hostname check, existing GA opt-out flag and missing-tag/error guards protect optional measurement. The contact listener installs once, handles dynamically present anchors and never prevents or delays navigation. Existing consent/tag behavior is not replaced. The custom events may coexist with GA enhanced-measurement `click`; do not sum both as separate conversions for one interaction.

## Account/release checklist (not performed)

1. In an authorized production-like browser session after deployment, use Tag Assistant and GA4 DebugView/Realtime to click each branch call/map link and each partner once. Verify exactly one corresponding custom event and its label; ensure the link still works. Keyboard activation should also produce the normal click event.
2. Inspect GTM for duplicate GA configurations or event tags sending these same names. Direct gtag and GTM both exist in source; their presence alone does not prove duplicate reporting. Remove duplication only after observing its cause.
3. Register event-scoped custom dimensions `branch_id` and `partner` if useful in reports. Decide which intent events to mark as key events; do not mark all clicks as purchases. No GA4 account settings were changed here.
4. Build a landing-page report segmented by session default channel group Organic Search, date, device and landing page. Compare sessions, engaged sessions, submissions and contact intents. Reconcile completed orders with verified business records separately. Avoid identifying customer data in analytics.
5. Audit consent behavior, automatic page URLs/search parameters and any GTM variables for customer information. Do not infer compliance or adequate consent from the existence of a privacy page.
6. Do not add `purchase` until a verified completion signal and stable unique order identifier can prevent duplicate revenue events. Do not track WhatsApp, quotations, bookings or form success without a verified working action/endpoint. This increment found and instrumented the existing phone/maps/partner anchors only.

## Search Console data needed

Existing 90-day evidence: [BASELINE.md](BASELINE.md). Request the preceding **18 May–15 Aug 2026** for a matched comparison with **16 Aug–13 Nov 2026**, with the same property, Web search type and filters. Also obtain page-by-date, query-by-page, device/country segments, sitemap status and URL Inspection results. Page-loss analysis needs per-page comparison data; a single aggregate page table cannot show decline.

Prioritize URL Inspection for `/`, `/menu.html`, `/menu.html?lang=ar`, `/baklava-qatar.html`, one active product and all three `/locations/` pages. Record inspection date, last crawl, fetch status, indexing eligibility, selected/user canonicals and referring sitemap. An excluded discontinued/empty/search URL is not automatically defective. Do not submit repeated indexing requests as a substitute for diagnosis.

Branded analysis should include confirmed English and Arabic spellings and reviewed query variants; the current exact `catharei` sample is incomplete. Do not label every other query non-branded. For CTR, compare query-page segments at similar position/device, prioritize actual available products and measure subsequent business intent. AI visibility requires its own observed reports or protocol, not relabeling Web totals.

## Three separate scorecards

- Technical: important routes available, canonical/index controls, schema checks, sitemap validity, real-user performance when available.
- Visibility: comparable GSC clicks/impressions/CTR/position, indexing results, observed local/AI citations. No invented rank tracking.
- Business: qualified inquiries, accepted orders and revenue from verified systems; clicks and pending submissions remain intent signals.

Source: https://developers.google.com/analytics/devguides/collection/ga4/events
