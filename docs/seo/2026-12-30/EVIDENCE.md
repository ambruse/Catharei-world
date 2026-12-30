# Evidence ledger · 30 December 2026

## Search data

Parsed every CSV as UTF-8 with a header. Daily dates are unique and continuous. Older Web export in catharei/ spans Aug 16–Nov 13. It contains 90 chart rows, 140 countries, 3 devices, 2 filters, 79 pages, 1,000 queries and 1 appearance. It overlaps the newer report. Do not treat the two totals as equivalent change windows.

The supplied catharei-2 Web (text-based), Last 3 months export has 91 chart rows, 148 countries, 3 devices, 2 filters, 117 pages, 1,000 queries and 2 appearances. From Chart.csv, CTR is total clicks divided by total impressions. Position is the sum of daily position times impressions divided by total impressions. Daily rounding limits precision.

| Inclusive period in 2026 | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| Aug 16–Nov 13, older reference | 1,176 | 32,110 | 3.66% | 6.63 |
| Sep 29–Dec 28 | 1,405 | 47,309 | 2.97% | 7.95 |
| Nov 3–30 | 397 | 13,161 | 3.02% | 6.68 |
| Dec 1–28 | 514 | 21,371 | 2.41% | 9.59 |

Search clicks rose 29.5% and impressions 62.4%. CTR fell 0.61 percentage points and weighted position deteriorated 2.91 places. The earlier window straddles the November commit. Unknown release date. Neither period measures these new edits.

Qatar accounts for 1,271/35,927 clicks/impressions. Global mobile delivered 1,096/36,089. Product snippets delivered 22/1,274. They overlap. Top query rows sum to 651/17,943, leaving 754 clicks and 29,366 impressions outside the visible rows. Both 1,000-row tables appear capped. The split between omitted, anonymized and other aggregation effects cannot be recovered. Treat Catherine, Catheri and كتري as ambiguous until query × page review. Keep an uncertain bucket.

**Diagnostic test still needed.** No authorized connected GSC, GBP or GA4 data was available. Request Web results for Nov 3–30 and Dec 1–28 on the same domain property by date × query × page × country × device with clicks, impressions, CTR and position, plus unfiltered daily totals and separate appearance exports. Include Qatar mobile and retain low-volume suppression flags. Compare new versus recurring terms, impression shares by geography/device, within-page CTR at matched position bands and overlapping URLs per query. Reweight December segment CTR by November shares to distinguish mix change from within-segment losses. Do not join the separate aggregate tables as if they were paired rows.

## Indexing reconciliation

catharei-3 metadata contains one row for all known pages. Its 86-day chart spans Oct 1–Dec 25 with initial blank coverage values. Six critical rows and zero non-critical rows. On Dec 25 there were 102 indexed and 125 excluded. The chart's impressions are not added to Web totals.

| Exclusion | Count | URL examples | Review rule |
|---|---:|---|---|
| Redirect | 85 | Unknown | Check final equivalents, remove chains and links to retired destinations where observed |
| Proper alternate | 27 | Unknown | Retain real duplicates. Look for distinct pages pointing at a different language or product |
| Soft 404 | 2 | Unknown | Inspect first. Restore content, redirect only to an equivalent or return 404/410 on permanent removal |
| Noindex | 2 | Unknown | Retain utility, private and preview rules. Repair only unintended public exclusions |
| Discovered | 9 | Unknown | Check active inventory, unique value, 200, crawlable inbound links and sitemap |
| Crawled | 0 | None reported | Monitor |

The five nonzero counts sum to 125. Request the per-reason example CSVs and URL Inspection records with last crawl, rendered content, referring page, sitemap, fetch status, robots, declared and Google-selected canonical. No observed URL is assigned to a GSC bucket without this evidence. Append results to [responses.csv](responses.csv). Empty directive fields mean none captured or inapplicable, blank inbound fields mean none found in the sample. A redirect target was checked separately except where campaign parameters differ.

## Live versus November

Read-only checks against [the public site](https://www.catharei.com/) and [sitemap](https://www.catharei.com/sitemap.xml) on Dec 30. [HTTP audit](LIVE-HTTP-RESULTS.json) completed without findings for 96 unique self-canonical destinations including 72 product URLs. Results describe the response at capture. They cannot prove Google selection, actual stock, profile accuracy or a particular deployment SHA. [Sitemap table](sitemap.csv) derives status and matching canonical from the successful audit and unique XML list. Inbound samples use anchor destinations in the 34-request matrix, excluding fragments.

| Feature | Observed state | Evidence |
|---|---|---|
| Product links | Live, Arabic navigation inconsistent | [Menu](https://www.catharei.com/menu.html) contains 72 unique direct product URLs. [Arabic menu](https://www.catharei.com/menu.html?lang=ar) paired plain title links with Arabic action links |
| Localized menu | Live | 200 Arabic source, RTL, self canonical, language alternates. Other inspected Arabic preferences use base canonicals |
| Collections | Live | [Baklava](https://www.catharei.com/baklava-qatar.html) and [luqaimat](https://www.catharei.com/luqaimat-qatar.html) both returned 200 and appear in XML despite no matching collection row in Pages.csv |
| Product markup | Live, content differs from local | [Baklava #9](https://www.catharei.com/menu/baklava-9) had QAR 95, Offer and “T” in markup and body. JPEG HEAD returned 200, 1,601,215 bytes. No independent stock or pack confirmation |
| Tracking | Live source, receipt unknown | Public script.js and menu.js matched November files byte for byte. Page includes GA4 config and GTM loader. Published GTM resource returned zero tags and zero firing rules. Account receipt unknown |
| December changes | Local only | See QA and file list. External deployment history unknown |

[Robots](https://www.catharei.com/robots.txt) allowed the site, excluded /api/ and pointed to the sitemap. No blanket production noindex observed. Preview flags themselves require hosting configuration evidence. Legacy blog, customized cakes, special, /MENU.HTML/ and tracked /index.html variants returned permanent redirects. The bare HTTP apex takes two hops via HTTPS apex. The other host variants route directly or already serve 200. The three older variants in Pages.csv account for 227 clicks and 13,624 impressions. Existing production Express normalization already combines host/path for GET and HEAD. Ask the hosting owner to confirm the first redirect layer and preserve the query string. No API, order, proxy or robots logic was changed. No unsupported lastmod dates added. All llms.txt destinations match sitemap URLs.

## Prioritized decisions

Effort estimates in staff days assume access and a single reviewer. Confidence refers to the observation.

| ID / priority | Evidence and impact | Owner / effort | Dependency, action and acceptance |
|---|---|---|---|
| A1 high | Local AUDIT-RESULTS.json duplicate #36/#37 blocks acceptance, high | Engineering + catalogue / 1 | Resolved for the release via complete public snapshot and matching sitemap. Development-only duplicate preserved |
| A2 high | Critical issues.csv two soft 404s and nine discovered pages, impact unknown | Search lead / 1 | Obtain examples and inspection. Document expected state and recheck every affected commercial URL |
| A3 high | #9 placeholder and large image, high purchase relevance | Product owner / 1 | Verify pack and photo. Publish accurate English and Arabic fields, optimize real derivatives, compare visible price and Offer |
| A4 high | Arabic links, live menu, high | Engineering + translator / 1 | Local fix. Recheck menu to product to cart in both languages on staging including untranslated SKU fallback |
| A5 medium | HTTP apex two-hop route, high | Hosting / 0.5 | Confirm edge control. One 301 to www HTTPS including campaign query, no loops |
| A6 medium | Branch pins differ, exact entrance unknown | Managers / 1 | Check entrances, address, Arabic spelling, hours and official share links against CONTENT.md |
| A7 medium | Two tag loaders, no duplicate found in published container | Analytics / 0.5 | Consent-aware preview, network and DebugView evidence. One event per eligible action |
| A8 medium | Lab shifts with stored Arabic preference, high in test | Frontend / 2 | Production assets and fonts, repeated RTL performance traces and mobile field data. Confirm stable layout and no ordering regression |
| A9 medium | 7,005 guide impressions, 44 clicks, high | Editor / 1 | Local opening refreshed. Compare Qatar query cohorts and qualified product visits after crawl |
| A10 medium | Full-period tables lack matched segments | Analyst / 1 | Matched exports above and release log. Attribute changes only at supported granularity |
