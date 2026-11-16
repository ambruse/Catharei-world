# Catharei search baseline

Current content, local SEO, internal links and performance work are documented in [PHASES-7-10.md](PHASES-7-10.md). There are 35 passing available tests; production/browser validation remains outstanding.

Latest phase 4–6 implementation and verification are recorded in [PHASES-4-6.md](PHASES-4-6.md). The current result is 29 available tests passed; full server integration is blocked by socket permissions. Earlier checks below are historical.

Prepared 16 November 2026 from the repository and the seven CSV files in `catharei/`. This baseline describes the state before this implementation. The implementation log records subsequent changes.

## Business and scope

CATHAREi Bakery & Sweets operates a Qatar bakery and sweets storefront at `https://www.catharei.com`. Customers can browse cakes, Arabic and oriental sweets, savouries, catering and corporate gifting, with branch contact details for Salwa Road, Al Wakrah and Al Kharaitiyat. The application uses Express, SQLite and HTML/CSS/browser JavaScript. Catalogue and product content is rendered by `catalogue-seo.js`. This project has no Next.js build pipeline.

## Search Console baseline

`Filters.csv` identifies Web (text-based) search and 16 August–13 November 2026. The export does not show additional filters or the original property selector. Page URLs establish that the exported pages belong to catharei.com. All 90 dates are present in `Chart.csv`.

| Window | Clicks | Impressions | Calculated CTR | Approximate position |
| --- | ---: | ---: | ---: | ---: |
| 16 Aug–13 Nov, 90 days | 1,176 | 32,110 | 3.66% | 6.63 |
| 16 Aug–14 Sep, first 30 days | 328 | 9,939 | 3.30% | 7.09 |
| 15 Sep–14 Oct, middle 30 days | 420 | 10,623 | 3.95% | 6.43 |
| 15 Oct–13 Nov, last 30 days | 428 | 11,548 | 3.71% | 6.42 |

Last versus first 30-day clicks increased 30.49%, impressions increased 16.19%, and CTR increased about 0.41 percentage points. This is an internal trend comparison within the supplied window. The preceding 90-day export was not supplied. Page-level losses cannot be calculated from a single aggregate Pages.csv.

CTR equals total clicks divided by total impressions. Position is weighted by daily impressions and is approximate because the exported daily positions are rounded. It is not a fixed rank for every user or query.

| Segment | Clicks | Impressions | CTR | Exported average position |
| --- | ---: | ---: | ---: | ---: |
| Mobile | 906 | 24,110 | 3.76% | 5.71 |
| Desktop | 263 | 7,779 | 3.38% | 9.48 |
| Tablet | 7 | 221 | 3.17% | 6.25 |
| Qatar | 1,062 | 23,452 | 4.53% | 6.14 |

`Queries.csv` contains exactly 1,000 rows totaling 594 clicks and 10,910 impressions. These rows do not cover the entire chart total. Privacy filtering, export limits and aggregation can affect query coverage. Branded query share of total traffic is NOT VERIFIED. `Pages.csv` contains 79 rows totaling 1,198 clicks and 50,560 impressions. Page totals use a different aggregation basis from property-level totals and must not replace the chart baseline. `Search appearance.csv` reports one product-snippet impression and zero clicks. It does not establish eligibility for all product pages.

## Prioritized source findings

| ID | Priority | Evidence before implementation | Interpretation and verification |
| --- | --- | --- | --- |
| G01 | P1 | All four homepage protocol/host forms have impressions during the export window | Historical canonical consolidation signal. Verify current 301 destinations and Google-selected canonical before attributing current loss to it. `server.js` already redirects production aliases |
| G02 | P1 | Arabic menu response has Arabic source text but an English canonical in `catalogue-seo.js` | Align supported Arabic equivalents, canonical and reciprocal alternate signals. Do not publish unreviewed duplicate pages |
| G03 | P1 | Product cards link their names to product URLs while order links return to the full menu | Link each card action to its relevant product destination and retain a clear full-menu path |
| G04 | P1 | Low CTR on commercial category and branch URLs in Pages.csv | Improve titles, descriptions and useful selection information. Query-to-page relationships remain NOT VERIFIED |
| G05 | P2 | Multiple branch address spellings and different IDs appear in root/contact/branch markup | Preserve confirmed facts, standardize stable entity references, and obtain manager confirmation before changing addresses or hours |
| G06 | P2 | Product and article templates already emit JSON-LD and initial HTML | Validate syntax, graph relationships and visible-content agreement. Rich-result display is NOT VERIFIED |
| G07 | P2 | Local catalogue snapshot has only ten active products, including one baklava item and no active luqaimat item | Keep runtime catalogue behavior inventory-driven. Do not treat this local snapshot as production stock |

## Unknown baseline measures

Google index coverage, URL Inspection statuses, Google-selected canonicals, live sitemap processing, GSC property ownership, GA4 organic conversions, real-user Core Web Vitals, current Business Profile state, backlink metrics and external rankings are all NOT VERIFIED. No overall numeric SEO score is assigned. Public search retrieval is evidence of readable content, not a Google index inspection.

## Source files

- `catharei/Chart.csv`, `Filters.csv`, `Queries.csv`, `Pages.csv`, `Devices.csv`, `Countries.csv`, `Search appearance.csv`
- `server.js`, `catalogue-seo.js`, `seo.js`, `script.js`, `menu-ar.js`, `sitemap.xml`, `robots.txt`
- Public HTML pages and local `database.sqlite` opened read-only

The export is private working evidence. It must stay outside Express's public asset allowlist.

## Implemented response to this baseline

The Arabic menu now has a self-canonical URL, reciprocal hreflang, an anchor-based language switch and sitemap coverage. An inventory-driven baklava collection is linked from the home, menu and Arabic sweets pages and is excluded from indexing and sitemap coverage without active matching stock. Product source cards link to their detail pages and survive a client API failure. The luqaimat article now directly addresses meaning and cultural origin. About, branch and contact metadata have been refined. Conflicting unverified hours, invisible FAQ markup and unsupported dietary claims have been removed from affected contact/delivery content. Uploaded static media receives one-day caching.

Seventeen available tests passed. The full npm suite has two blocked suites because sqlite3 is unavailable, and dependency installation attempts failed. A 35-page inventory check found an existing duplicate title for Variant Test Cake IDs 36 and 37 in the local snapshot. Live production validation and real-user performance remain NOT VERIFIED. See the implementation log and generated inventories for exact files and checks.

## Expanded discovery and strategy

The phase 1–3 review is recorded in [BUSINESS-PROFILE.md](BUSINESS-PROFILE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [BASELINE.md](BASELINE.md), [COMPETITOR-GAPS.md](COMPETITOR-GAPS.md) and [KEYWORD-MAP.md](KEYWORD-MAP.md). The architecture adds the reachable legacy special-cakes category. The keyword map covers 15 clusters across seven intent tiers, with proposed titles, headings, internal links and measurement. Competitor research is qualitative and does not establish Qatar-local Google rank order.
