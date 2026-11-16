# Phase 1 measured search baseline

Prepared 16 November 2026. Data comes from the user-supplied CSV exports in `catharei/`. This document describes the 90-day historical export and the source implementation reviewed during this session. It does not measure the future effect of code changes.

## Scope and reproducibility

`Filters.csv:2` specifies Web (text-based), and `Filters.csv:3` specifies 16 Aug 2026–13 Nov 2026. The original property selection and additional account settings are not included. Page URLs belong to catharei.com. No country or device filter is listed in Filters.csv. Country and device tables cover multiple segments. Search Console reporting timezone is not encoded in the export and no timezone conversion has been applied.

The Chart.csv date field contains 90 unique, consecutive days. No callable Search Console MCP tool was available in this session. No preceding 90-day export, page-by-date report, query-by-page report, URL Inspection export, index-coverage export, GA4 data or CrUX data was supplied.

| File | Data rows | Total clicks | Total impressions | Source role |
| --- | ---: | ---: | ---: | --- |
| `Chart.csv` | 90 | 1,176 | 32,110 | Property/day baseline |
| `Queries.csv` | 1,000 | 594 | 10,910 | Supplied query sample |
| `Pages.csv` | 79 | 1,198 | 50,560 | Page aggregate sample |
| `Countries.csv` | 140 | 1,176 | 32,110 | Country segmentation |
| `Devices.csv` | 3 | 1,176 | 32,110 | Device segmentation |

The query table has exactly 1,000 rows. Its totals cover fewer observations than the daily chart. Export row limits, anonymized queries and aggregation are possible causes, but the exact contribution of each is NOT VERIFIED. Page aggregates also differ from chart totals. Never add the tables together or substitute query/page sums for total property performance.

## Traffic and position

| Window | Clicks | Impressions | Calculated CTR | Approximate weighted position |
| --- | ---: | ---: | ---: | ---: |
| 16 Aug–13 Nov, full 90 days | 1,176 | 32,110 | 3.66% | 6.63 |
| 16 Aug–14 Sep, first 30 days | 328 | 9,939 | 3.30% | 7.09 |
| 15 Sep–14 Oct, middle 30 days | 420 | 10,623 | 3.95% | 6.43 |
| 15 Oct–13 Nov, last 30 days | 428 | 11,548 | 3.71% | 6.42 |

Last versus first 30 days produced **30.49% more clicks** and **16.19% more impressions**. CTR changed by **0.41 percentage points** and weighted position moved from **7.09 to 6.42**. These are within-window trends, not the requested comparison with the preceding 90 days. Seasonality, query mix and changes to the site may contribute; causation is NOT VERIFIED.

Calculations use sum(clicks) / sum(impressions) for CTR and sum(position × impressions) / sum(impressions) for position. Exported positions are rounded, so weighted results are approximate. Position describes the exported impressions and is not a current rank or promise. Daily source rows are `Chart.csv:2` through `Chart.csv:91`.

## Devices

| Device | Clicks | Impressions | Export CTR | Export position |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 906 | 24110 | 3.76% | 5.71 |
| Desktop | 263 | 7779 | 3.38% | 9.48 |
| Tablet | 7 | 221 | 3.17% | 6.25 |

Mobile supplies 77.04% of chart clicks and 75.09% of impressions. This establishes device importance, without proving that a mobile performance issue caused lost clicks. Actual mobile usability and field Core Web Vitals are NOT VERIFIED.

## Countries

Ten leading countries by exported clicks are shown below. All 140 country rows were included when verifying totals.

| Country | Clicks | Impressions | Export CTR | Export position |
| --- | ---: | ---: | ---: | ---: |
| Qatar | 1062 | 23452 | 4.53% | 6.14 |
| India | 26 | 576 | 4.51% | 9.72 |
| United Kingdom | 12 | 497 | 2.41% | 8.85 |
| United Arab Emirates | 10 | 1160 | 0.86% | 8.37 |
| United States | 8 | 2662 | 0.3% | 6.76 |
| Pakistan | 8 | 167 | 4.79% | 6.23 |
| Saudi Arabia | 5 | 372 | 1.34% | 7.55 |
| Indonesia | 5 | 65 | 7.69% | 6.89 |
| Canada | 4 | 210 | 1.9% | 6.71 |
| Egypt | 4 | 120 | 3.33% | 8.24 |

Qatar represents 90.31% of chart clicks and 73.04% of impressions. Country-specific query and landing-page relationships are NOT VERIFIED. Source `Countries.csv:2`.

## Explicit branded queries and observed variants

The table lists exact exported rows. “catharei” is an explicit brand token. Catherine and Arabic spelling variants are plausible brand-related searches, but ambiguity must be reviewed before treating every row as branded. The official brand spelling should remain consistent.

| Query | Clicks | Impressions | Export CTR | Position | Source row |
| --- | ---: | ---: | ---: | ---: | --- |
| catharei | 110 | 833 | 13.21% | 1.13 | `Queries.csv:3` |
| catharei bakery | 138 | 822 | 16.79% | 1.29 | `Queries.csv:2` |
| catharei bakery and sweets | 79 | 391 | 20.2% | 1.46 | `Queries.csv:4` |
| catharei menu | 76 | 244 | 31.15% | 1.81 | `Queries.csv:5` |
| catharei reviews | 1 | 172 | 0.58% | 8.14 | `Queries.csv:30` |
| catharei photos | 1 | 126 | 0.79% | 3.21 | `Queries.csv:31` |
| catherine bakery qatar | 17 | 167 | 10.18% | 1.11 | `Queries.csv:7` |
| catherine bakery | 17 | 156 | 10.9% | 1.21 | `Queries.csv:8` |
| كتري | 5 | 190 | 2.63% | 3.77 | `Queries.csv:14` |
| كتري الخريطيات | 5 | 175 | 2.86% | 1.31 | `Queries.csv:15` |
| كتري طريق سلوى | 2 | 112 | 1.79% | 1.1 | `Queries.csv:24` |
| كثري حلويات | 2 | 132 | 1.52% | 3.07 | `Queries.csv:23` |

A reproducible conservative filter, case-insensitive query containing `catharei`, matches 14 supplied rows with 463 clicks and 2,867 impressions, giving 16.15% CTR within that subset. It intentionally omits ambiguous spellings and Arabic transliterations. The remaining 986 rows include both likely brand variants and non-brand queries, so their totals must not be labelled non-brand traffic. The full property's branded/non-branded share is NOT VERIFIED because query coverage is incomplete.

## High-impression, low-CTR opportunities

This selected opportunity set uses observed impressions and CTR rather than fabricated keyword search volumes. “High” is relative to this supplied site's query sample. It is not a market-wide volume estimate.

| Query | Clicks | Impressions | Export CTR | Position | Source row |
| --- | ---: | ---: | ---: | ---: | --- |
| baklava near me | 0 | 340 | 0% | 7.67 | `Queries.csv:69` |
| best baklava in qatar | 4 | 153 | 2.61% | 6.92 | `Queries.csv:18` |
| luqaimat origin | 0 | 157 | 0% | 5.93 | `Queries.csv:70` |
| luqimat | 0 | 115 | 0% | 6.87 | `Queries.csv:71` |
| luqaimat meaning | 0 | 104 | 0% | 7 | `Queries.csv:72` |
| cake shop near me | 0 | 64 | 0% | 14.84 | `Queries.csv:81` |
| bakery | 5 | 372 | 1.34% | 8.57 | `Queries.csv:13` |

A query's current landing page is NOT VERIFIED from these separate tables. Low CTR may reflect position, query intent, SERP features or the snippet. Title/content edits should be evaluated with query-by-page and result evidence.

## Landing pages and canonical variants

| URL | Clicks | Impressions | Export CTR | Position |
| --- | ---: | ---: | ---: | ---: |
| https://www.catharei.com/ | 741 | 15449 | 4.8% | 6.17 |
| https://catharei.com/ | 146 | 7170 | 2.04% | 4.52 |
| https://www.catharei.com/blog/history-of-luqaimat | 27 | 3813 | 0.71% | 5.98 |
| https://www.catharei.com/menu.html | 59 | 3219 | 1.83% | 6.06 |
| https://www.catharei.com/locations/al-aziziya.html | 25 | 3197 | 0.78% | 7.12 |
| http://www.catharei.com/ | 38 | 3130 | 1.21% | 4.59 |
| https://www.catharei.com/locations/al-wakrah.html | 37 | 2577 | 1.44% | 6.94 |
| https://www.catharei.com/navigation/Arabic_sweets.html | 26 | 2405 | 1.08% | 9.93 |
| http://catharei.com/ | 25 | 1323 | 1.89% | 6.18 |
| https://www.catharei.com/locations/al-kharaitiyat.html | 9 | 1305 | 0.69% | 7.27 |
| https://www.catharei.com/navigation/cakes.html | 2 | 1069 | 0.19% | 10.23 |
| https://www.catharei.com/delivery.html | 7 | 702 | 1% | 11.36 |
| https://www.catharei.com/contact.html | 6 | 685 | 0.88% | 8.08 |
| https://www.catharei.com/about.html | 3 | 468 | 0.64% | 7.94 |
| https://www.catharei.com/blog | 1 | 422 | 0.24% | 8.56 |

All four protocol/host homepage forms received impressions during the window. This is historical evidence to investigate against current redirects and Google-selected canonicals. It does not establish that the current deployment has a redirect defect. The source already combines production host/protocol/known path aliases into 301 redirects at `server.js:68`.

The page table has only one aggregate period. **Pages losing visibility are NOT VERIFIED.** Request equal-length page exports and preferably daily page data before naming a declining URL. A lower-CTR page is not necessarily losing impressions.

## Indexing, content and measurement status

| Measure requested | Verified scope | Current status |
| --- | --- | --- |
| Indexed pages and excluded pages | No coverage or URL Inspection data supplied | NOT VERIFIED |
| Crawled/discovered not indexed, Google-selected canonical, server error exclusions | No Search Console diagnostic rows supplied | NOT VERIFIED |
| Sitemap status in Google | Source sitemap generator inspected, including active catalogue and article URLs | Google processing NOT VERIFIED |
| Actual organic sessions and engagement | No GA4 export | NOT VERIFIED |
| Organic enquiries, paid orders and revenue | No conversion or transaction export | NOT VERIFIED |
| Core Web Vitals | No current CrUX/RUM dataset | NOT VERIFIED |
| Lab performance before/after | No comparable current Lighthouse pair | NOT VERIFIED |
| Metadata coverage | Generated local 35-page inventory exists in METADATA-INVENTORY.md, including special_cakes | Local source coverage only, not full production deployment |
| Duplicate metadata | Existing local Variant Test Cake IDs36/37 share a title | Source/local-data observation, live duplication NOT VERIFIED |
| Structured data | JSON syntax parsed in generated HTML; types listed in STRUCTURED-DATA.md | External Rich Results Test and live eligibility NOT VERIFIED |
| Product rich-search evidence | Search appearance.csv has 0 clicks, 1 impression, 0% CTR and position8 for Product snippets | One exported observation, no broad eligibility inference |
| Conversion implementation | Existing view_item/add_to_cart/remove_from_cart/begin_checkout/order_submitted events | Source verified, delivery to analytics reports NOT VERIFIED |
| Google Business Profile and Maps | No authenticated profile export | Ownership, verification, local ranking and review authenticity NOT VERIFIED |

Analytics source references include `script.js:3`, `script.js:27`, `script.js:1041`, `script.js:1144`, `menu.js:340`, `checkout.html:400` and `checkout.html:539`. The wrapper permits the production hosts and whitelists item data. GTM and direct gtag installations coexist, so account-level duplicate-event configuration still needs inspection. `order_submitted` records submission, not accepted fulfillment, payment or revenue recognition. Telephone/directions/WhatsApp conversion reporting is NOT VERIFIED.

## Evidence fingerprints

The hashes identify the exact local exports used for this baseline. They are reproducibility identifiers, not proof of account ownership.

| File | SHA-256 |
| --- | --- |
| `Chart.csv` | `2f6f7e8fd5c9b0df6a93de47ef07b92b658df44b790b0d1ef09516fbe14ffe91` |
| `Countries.csv` | `8822374835b56bd1a44e639dc130f0e1d204ae1396e13ce17124bfe392a7bf96` |
| `Devices.csv` | `df38724e94e5f4c02f25bd5bb199397a4e1f559c8a92c43366c6aea2969d9fe0` |
| `Filters.csv` | `50a39481e092aa2505d1e64675857d0c29b6b79930bfbd292bcd344371988554` |
| `Pages.csv` | `1218c838b980406824acad25970c8369b6af97b376211e6945dd8cc3c56eab3f` |
| `Queries.csv` | `52636cfc075595b0f350d78ff79c70723a68df1080e92502ce2c141084c0f32a` |
| `Search appearance.csv` | `68899fdbc8dce2fd1e782b3d9e8166ef7a0d7b02bd3095cc6a1e6c40b6f84b36` |
