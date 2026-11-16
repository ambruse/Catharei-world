# Next actions and growth roadmap

Start date 16 November 2026. Repository implementation is described separately in `CHANGELOG.md` and `TECHNICAL-FIXES.md`. This roadmap records business and external-system work, with no activated scheduler or implied deployment.

## Days 1–30

| Priority | Owner | Action | Dependency | Success check |
| --- | --- | --- | --- | --- |
| P1 | Developer | Review the implementation diff, run local acceptance checks, deploy only when authorized, then repeat production URL checks | Authorized deployment | Intended public routes return correct status, canonical, metadata and useful content |
| P1 | Search Console owner | Inspect homepage, menu, Arabic menu, all three branches, luqaimat article and representative products | Property access | Record Google-selected canonical, index eligibility, last crawl and sitemap association |
| P1 | Search Console owner | Retrieve 18 May–15 August 2026 and 16 August–13 November 2026 with identical scope; obtain page/query exports for both | GSC export or callable MCP | Equal 90-day comparison, confirmed declining pages, query-to-page opportunities |
| P1 | Branch managers | Confirm current hours, address spellings, directions pins and pickup details | Authoritative operational records | Website and Business Profiles agree |
| P1 | Catalogue owner | Confirm serving sizes, ingredients/allergens, preparation times and packaging for best sellers | Kitchen and fulfillment review | Useful product facts on the actual corresponding pages |
| P2 | Analytics owner | Verify existing view_item, add_to_cart, begin_checkout and order_submitted events in DebugView and reports | GA4 access | Events fire once per intended action and contain no customer PII |
| P2 | Performance engineer | Measure representative mobile pages with lab tools and obtain field data where available | Runnable deployment and field traffic | Record LCP, INP and CLS scope and device, without substituting lab results for field data |

## Days 31–60

Use the first complete post-deployment window to compare the same pages and query classes. Review impressions, clicks, CTR and position together. Keep branded and non-branded observations separate and acknowledge missing queries. Prioritize Arabic menu quality, baklava selection information, branch details and cake product facts according to actual commercial response.

Measure contact, directions, cart and order events before deciding whether additional landing pages help. Publish a new page only if it serves a distinct real need with enough original information. Complete professional Arabic editorial review of supported pages and keep facts synchronized.

## Days 61–90

Compare stable post-launch periods with the baseline, accounting for Ramadan/Eid and other seasonal effects when applicable. Review query overlap before consolidation, revisit competitor product-information gaps, and commission real product photos or catering examples where the owner can supply evidence. Expand only the content that supports qualified orders or enquiries.

## Maintenance ownership

Weekly, the developer checks important routes, sitemap and robots responses after releases, while the Search Console owner reviews new coverage issues and significant changes. Monthly, the marketing lead reviews query/page performance, internal links and product freshness. Quarterly, the team reviews architecture, local facts and schema against actual business changes. These are manual operating recommendations until a scheduler and credentials are explicitly approved.

## Measurement rules

Technical acceptance concerns route behavior, rendering, structured-data syntax and accurate facts. Visibility outcomes concern observed impressions, clicks, CTR and query positions. Business outcomes concern qualified enquiries and accepted/completed orders where measurable. Order submission alone is not evidence of paid revenue. No ranking, growth percentage or return is guaranteed.

## Phases 11–14 follow-up

Use PHASES-11-14.md for the updated 30/60/90-day plan, MEASUREMENT.md for exact events and GA4/GSC release checks, LOCALIZATION.md for the existing menu pair and native-review publishing sequence, and AUTHORITY-PLAN.md for researched opportunities requiring owner evidence and outreach authorization. Prioritize resolving the known catalogue fixtures and production-like validation before deployment. Live event receipt, page-level losses, previous-period comparisons, indexing inspections and AI citation outcomes remain unverified.

## Final acceptance — phases 15–18

Latest result: FINAL-REPORT.md. Run `npm run check:seo` for source, syntax and offline tests; gate currently fails intentionally for duplicate local product titles (36/37). Confirm these records and seven placeholder-image records against production before normal catalogue changes. Complete `npm test`, the opt-in HTTP audit and representative real browser flows in an environment that permits server sockets. The current environment cannot complete those release checks. MAINTENANCE.md documents weekly/monthly/quarterly work; no recurring monitoring is active. See AUDIT-RESULTS.json and CHECK-RESULTS.json for fresh machine-readable results.

## Final recheck follow-up

The public menu retrieved on 16 November still contains the old general-menu order links and a Baklava item with the description “T”. Prepare verified portion/ingredient/ordering details through the normal catalogue workflow; do not copy local fixtures into production. The latest code prevents placeholder photos from being advertised as real Product images. Current validation: 54 offline tests pass; source gate still fails the local duplicate title; HTTP fetches and server integration remain blocked/unverified. FINAL-REPORT.md and LIVE-HTTP-RESULTS.json distinguish actual observations from missing evidence.
