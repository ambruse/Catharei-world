# Release candidate QA · 30 December 2026

**Local release checks passed using the public catalogue.** The code changes are in the working tree. [Changed files](changes.txt) lists 31 changed and new source and test files and this dated folder contains new reports. No release date recorded. No database migration, customer data edit, deployment, index request, external account change or scheduler.

## Execution record

Used a temporary copy from 37b1992, active project dependencies, a products-only SQLite dump, separate session storage and a loopback-only server binding in the test copy. Copied current HTML from the working tree to preserve exact mixed line endings. Local integration tests created separate temporary database fixtures with external order notification calls stubbed. Public requests were read only. Artifact-generating commands ran away from historical docs.

| Command | Final result |
|---|---|
| npm run test:seo | 75 passed, zero failures |
| npm run audit:seo | Exit 1. 35 source and handler pages, 32 sitemap entries, zero unresolved links or orphans in this model. One duplicate-title failure |
| npm run check:seo | Default local fixtures exit 1 with the same duplicate. The public snapshot option exits 0 with 15 syntax checks, 75 offline tests and the rendering audit passing |
| npm test with CATHAREI_PLAYWRIGHT pointing to the installed Playwright package | 93 passed, zero failed, zero skipped. Includes Chrome, temporary server, auth, variants, cart, checkout, redirects, 404 and outage cases |
| npm run audit:seo:http -- --base-url https://www.catharei.com | Exit 0. 96 public destinations, no findings. Missing-page check passed. This is the deployed version before local changes |
| git diff --check | Clean. Git warns of LF conversion for three mixed-ending templates |

The exact article modification date and the two approved renderer/content hashes reflect the intentional December updates. The unused legacy menu initializer was removed, including a template literal previously counted as a heading. Visible heading checks remain. The analytics comparison converts CRLF to LF on both sides before comparing the entire ordered array of inline scripts. The code-only patch applied cleanly against a fresh 37b1992 export and passed the snapshot check there. Audit scripts write new temporary reports by default.

Regression coverage includes Arabic titles and actions, stable product canonical and schema language, related links, placeholder replacement, current numeric price, meaningful new descriptions, active special cake conditions, category media footprint and direction, background preload, sourced guide, baklava copy and scoped service events. Existing tests cover disabled variants, empty collections, query noindex, temporary 503 with retry, inventory changes, renamed products, private areas and checkout behavior.

## Catalogue acceptance

The [release data check](catalogue-public.json) matched 72 products against their exact public paths. It exercised 97 routes, including the excluded special cake category. All 96 indexable URLs were reachable with no unresolved internal destinations. The only warning is raw Baklava #9 copy. The [development data check](catalogue-local.json) still flags the duplicate #36 and #37 plus ten raw field warnings. Development photo references now use a neutral local logo where missing or placeholders. The source audit still detects each original data defect. Earlier AUDIT-RESULTS.json and CHECK-RESULTS.json record the initial local-only run. Use release-check.json for the current release decision.

| Local ID | Listing | Evidence required before use |
|---|---|---|
| 17 | Cake Crunchy Choclate | Confirm published spelling, serving sizes and photo match |
| 20 | Mini Sandwich | Confirm pack count, variants and image |
| 36 | Variant Test Cake | Confirm fixture status. Placeholder and empty description |
| 37 | Variant Test Cake | Duplicate title with #36, missing image, zero base price. Confirm fixture status and active size pricing |
| 38 | Hot Cheese Kunafa | Authentic photo and portion confirmation |
| 39 | Pistachio Baklava (1kg Box) | Authentic photo and weight confirmation |
| 40 | Date Maamoul (12 pcs) | Authentic photo and count confirmation |
| 41 | Basbousa Slice | Authentic photo and slice size |
| 42 | Zaatar Manakeesh | Authentic photo and size |
| 43 | Spinach Fatayer (Dozen) | Authentic photo and count |

Verify Arabic equivalents, ingredients and allergens with the kitchen before publication. Keep missing facts blank. Keep preview data separate and never hide duplicates with artificial SEO suffixes. Live #9 requires approved text and portion facts. Its displayed price and image endpoint were checked, not the contents of the box.

## Browser and performance

**Latest run.** A separate loopback Express preview with a disposable SQLite database containing only the 72 public products passed all 96 sitemap destinations and the missing-page check. All 72 Arabic product responses exposed the expected Arabic title and menu return URL. The London Cake translation now matches the actual UTF-8 source. All 72 names and descriptions resolved through the Arabic dictionary, including neutral guidance for Baklava. This is translation coverage rather than native editorial approval.

[Latest browser matrix](release-browser.csv) includes 12 pages in English and Arabic at 390 and 1440 pixels. All 48 returned 200 with no page errors or horizontal overflow. The preview checked the two menu languages, variant pricing, Arabic product links, London Cake copy, and adding Baklava at QAR 95 through the category control. It used local image stand-ins to keep traffic offline, so it does not certify product photo contents.

A separate read-only HEAD check of all 72 published image paths returned 72 HTTP 200 JPEG responses. The Content-Length values totalled 85,220,645 bytes across distinct files. 52 exceeded 1,000,000 bytes. This is the inventory size, not a page transfer measurement. New image markup offers 480 and 960 pixel candidates on uploaded JPEGs. The handler retains the original, uses the existing Sharp package, limits processing concurrency and in-memory cache, and falls back to static originals on failures. Original social and product image URLs remain unchanged for real photos. Browser requests selected responsive candidates in both languages. A generated JPEG test verified smaller outputs and original byte preservation. Check actual cold and warm timings, CDN query handling, visual quality and resource usage on staging. No server-side image cache writes to the product store.

Additional delayed-script Arabic branch traces measured early desktop shift sums of 0.036, 0.043 and 0.041 for Al Wakrah, Al Aziziya and Al Kharaitiyat, down from 0.259, 0.208 and 0.299 in the same isolated diagnostic. Category desktop observations were 0.006 and 0.004. These short traces use blocked external fonts. They do not establish field Core Web Vitals.

### Earlier baseline and initial implementation


[Before and after](browser.csv) covers 18 routes in Chromium at 390×844 and 1440×844 with JavaScript, then 390×844 without it. Same route order, fresh page per route, one context per width, external traffic blocked, no throttling. All 54 initial candidate responses were 200 with zero recorded uncaught page errors or horizontal overflow. The Arabic menu sets a saved preference, so subsequent unqualified URLs exercise a returning Arabic visitor. Additional clean sessions tested category rendering, a settled Arabic menu and event actions. Inspected mobile screenshots including the English and Arabic homepage and menu, product, categories, article, branch, delivery and checkout. Broken local placeholder images were visible when their external host was blocked.

The menu now preloads the image used by menu.css instead of the social preview. Mobile resource transfer fell from 1,215,966 to 1,007,260 bytes, a 208,706-byte reduction in this run. The observed early mobile shift sum moved from 0.319 to 0.145 on cakes and 0.333 to 0.067 on Arabic sweets. Remaining shifts include Al Wakrah desktop at 0.257. Recheck language-specific text wrapping, fonts and reserved heights with real production assets.

The timing probe sampled about 1.05 seconds after load. Resource bytes exclude the main document. LCP is the last candidate at sampling. Shift sums exclude recent input but do not implement full CLS session windows. These single runs are not field CWV. No real-user INP, LCP or CLS evidence. Obtain 28-day mobile and desktop CrUX or consented RUM by template, with p75 metrics and interaction traces. Test slow font loading, image decode, mobile menu filters, size selection and address picker interaction on staging. Google fonts, live map tiles, external image bytes and GTM container execution were outside the isolated test. Existing slideshow, video metadata deferral, cache headers and homepage catalogue reuse retained.

The full menu has self-canonical reciprocal en-QA and ar-QA links. The Arabic menu and product preference exposed Arabic source without JS. Products share a base canonical. Source on home, branch and article Arabic preference URLs remained English-led. JS changes document direction and selected labels. Their content and switcher do not provide complete independent Arabic editions. Check missing translations and native review before promoting more alternates.

## Structured data review

Parsed rendered scripts and compared [source inventory](STRUCTURED-DATA.md) with representative [browser output](browser.csv). Checks were manual and programmatic, with no external validation submission.

- [Product and Offer](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) — stable product URL and SKU, name, image when genuine and single QAR price. Variant-only rows omit fabricated offers. Without an offer, rating or review, do not assume product snippet eligibility.
- [Breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) — inspected ordered home, category and product ListItems. Collection ItemList links point at canonical product paths. Empty categories stay excluded.
- [Articles](https://developers.google.com/search/docs/appearance/structured-data/article) — headline, publisher, image, publication and modification fields. Luqaimat retains June 28 publication and Dec 30 update in body and markup.
- [Local business](https://developers.google.com/search/docs/appearance/structured-data/local-business) — Bakery identity, address, phone and coordinates checked against public contacts and map redirects. Validate incomplete addresses and pins with managers. No invented ratings or hours.

## Measurement and handoff

Read-only inspection of the [published GTM script](https://www.googletagmanager.com/gtm.js?id=GTM-NQ5NWZC4) on Dec 30 found zero configured tags and zero firing rules in the returned resource. The inline Google tag supplies the GA4 config on the reviewed indexable templates. No duplicate was identified in this snapshot. Consent behavior, other container versions and actual GA4 reception require account evidence. No tag settings were changed.


Local interception mapped the public-looking origin to loopback, blocked other hosts and mocked orders. A temporary adaptation of the existing measurement harness exercised both language URLs without depending on the missing October screenshot archive. Confirmed one view_item, add_to_cart and remove_from_cart on the tested item flow. Variant double action produced one add. Both languages produced one begin_checkout and one order_submitted after success, none for a failed submission, no purchase and no tested customer fields. Branch actions produced click_to_call and get_directions. Talabat produced delivery_partner_click. Fixed destination tests cover partner allowlists. Calls on each service page retain click_to_call and add service=catering or corporate_gifting. Mail actions produce inquiry_email_click with the same labels. Service clicks are interest, not qualified leads. An order submission is pending, not paid revenue.

1. Review the code diff, public snapshot results, native copy and branch facts. Preserve deployed code SHA, rollback artifact, production environment configuration and media. No SQLite files or raw reports in public assets.
2. On staging, keep preview noindex. Repeat commands in a disposable copy, check status and headers, real photos, schema, RTL, cart, authentication and test checkout. Investigate any remaining failures. Verify one consented event per action using Tag Assistant, browser network and GA4 DebugView. Check whether GTM duplicates the inline config before changing either. Validate custom service dimensions. Do not send personal information.
3. With separate release authorization deploy code only. Confirm production preview mode is off, record timestamp and SHA. Repeat public HTTP checks, verify Arabic navigation, product actions, business links, canonical tags, robots, genuine 404s and sitemap. Obtain Search Console inspection evidence independently.
4. Roll back the affected code release if orders, authentication, navigation or public indexing break. Redeploy the previous known-good artifact, retain the live database and uploads, invalidate affected cached assets and repeat smoke tests. For an isolated copy or analytics issue revert that change alone and retest.
5. Use [measurement.csv](measurement.csv) after confirmed deployment. D1 is the first complete day following release. D7 covers technical regressions. D28 compares the prior 28 full days. D56 and D90 compare adjacent 28-day windows and retain the pre-release reference. Duplicate rows for matched query and URL cohorts. Compute CTR from sums, weight positions by impressions and keep independent cuts separate. Match device, market, observed rank, stock, Ramadan/Eid timing and campaign changes. Use aggregated, deduplicated paid order records and sales-qualified inquiries. Keep gains when matched traffic and business outcomes hold without regressions. Revise snippets when same-intent CTR repeatedly falls at comparable ranks. Check mix shifts before reverting copy. Investigate missing or duplicate events immediately.
