# Phases 7–10 implementation report

16 November 2026. This work improves the existing CATHAREi website in the local repository. No deployment or external account changes occurred. The previously established Express/SQLite architecture, styling and business flows remain in place.

## On-page content

| Area | Implemented change | Evidence / boundary |
| --- | --- | --- |
| Homepage | Hero copy identifies CATHAREi and its offer; the cake section explains cake ordering; FAQs explain selection, delivery confirmation and custom enquiries. The unsupported seven-days-of-luqaimat statistic is replaced by the supported two menu languages. Existing text links now surface catering, gifting and the Arabic menu | `index.html` and matching English/Arabic strings in `script.js`. No new claims about awards, reviews, certifications or sales |
| Catering | Existing introduction/cards explain guest count, product selection, event date, preparation, packaging and quotation enquiries. Cards link to real seasonal, cake, savoury and corporate pages | `catering.html`; no promised setup service, hot delivery or invented lead time |
| Corporate gifting | Existing cards now guide selection, quantities, packaging requests, dietary questions and collection/delivery. Replaced unsupported corporate/government-client proof and generic promotional copy | `corporate-gifting.html`; service schema updated to match the actual enquiry offer |
| Ramadan/Eid | Existing sections explain Iftar planning and recipient-based gifting. Removed unsupported preservative-free claims and fixed coverage language; unrelated National Day copy is replaced by seasonal order confirmation guidance | `ramadan-eid.html`; no fabricated seasonal products or deadlines |
| Delivery | Product cards link to current categories/collections. Existing area cards now link the three actual branches and ask customers to confirm coverage, fees and timing | `delivery.html`; no invented coverage neighborhoods or delivery speed guarantees |
| Categories | Added useful selection/order guidance for savouries and oriental desserts; Arabic sweets link to the gifting guide and service page; Arabic menu links use the supported language URL | `navigation/*.html`; empty-category noindex/sitemap rules remain |
| Products | Baklava and luqaimat product pages link to their relevant collection and supporting article. Actual names, descriptions, images and prices continue to come from the catalogue | `catalogue-seo.js`; no product database records, ingredient facts, portions or prices changed |
| Supporting article | Replaced the generic gifting introduction with practical planning context and retained the useful ordering guide | `posts.json`; actual update date recorded |

No new landing pages were created. Existing components, cards, buttons, visual classes and styles are reused. `styles.css`, `homepage.css` and `menu.css` have no changes. Copy edits can change line wrapping; visual browser confirmation remains outstanding.

## Local relevance and customer actions

The contact page now places all three branch telephone links and detail-page links in its main contact list. Branch pages explain what to check before a visit or larger order and link to catering and business gifting. Published Kharaitiyat and Wakrah address wording is consistent across repeated source footers and browser translations. Conflicting unverified street/zone details were removed rather than replaced with a new claim. Kharaitiyat direction links use the existing primary map reference consistently.

Hours and operational details still need manager confirmation. No new location pages, fictional branch photography, synthetic reviews or additional Google profiles were created. [LOCAL-SEO.md](LOCAL-SEO.md) contains the branch matrix, profile audit status, category candidates, draft description, legitimate review approach and owner actions.

## Internal link architecture

`scripts/audit-seo.cjs` now derives an HTML-anchor graph from source templates and actual catalogue handlers. The graph covers the local active-product snapshot and source article content.

- 32 indexable content destinations, all reachable from the homepage.
- Maximum source link depth is two clicks.
- Zero unresolved internal source destinations and zero orphaned indexable pages.
- Product breadcrumbs remain intact. Product-to-collection/guide links supplement category/product and service/branch links.
- Arabic menu links resolve to the supported language equivalent. No unsupported page-level hreflang was added.

These findings concern source routes and files, not live HTTP availability, external links or fragment targets. See [INTERNAL-LINKS.md](INTERNAL-LINKS.md) for every route and outgoing content destination.

## Performance changes

| Verified implementation issue | Change | Expected effect / limitation |
| --- | --- | --- |
| Five homepage photographs were only supplied at original dimensions, up to 4,096 pixels wide | Built 640- and 960-pixel WebP candidates using existing Sharp; added srcset, sizes, actual image dimensions and asynchronous decoding. Original assets remain available | Smaller selected image candidates without changing composition. Browser selection depends on viewport and device pixel ratio |
| Slideshow changed images on an interval even below the viewport or in a hidden tab | Visibility-controlled scheduling; cancellation of pending fades when hidden; reduced-motion and Save-Data respected | Avoids unneeded offscreen image work. Visible 4,200 ms cadence and 500 ms fade retained |
| Catalogue cards and category-image enhancement requested the same homepage catalogue separately | Pass the loaded product array to category-image enhancement | Avoids the redundant request after a successful catalogue load; preserves fallback retrieval when needed |
| CMS category-image replacement could become mismatched with newly added responsive candidates | Remove stale srcset/sizes when the CMS switches the displayed photograph | Prevents candidates for one image being shown for another |
| Showcase videos requested metadata before playback | Use preload="none", retaining the existing visibility/play controls and posters | Defers video fetching until playback is requested; browser behavior still needs network verification |
| Root static imagery/media had no explicit freshness window | One-day public-media caching, matching the existing uploaded-media policy | Allows repeat media reuse. HTML, scripts and styles retain revalidation; no immutable policy or new API cache |

`npm run build:images` rebuilds the ten variants from the five named source photographs. Rebuild when those source images change. The manifest records dimensions and byte sizes. It is not exposed as a public endpoint.

### Measured asset sizes

Bytes are on-disk file sizes, not transferred-page totals. The 640-pixel column represents one possible candidate set; browsers can select 960-pixel or original files.

| Source image suffix | Original bytes | 640 px bytes | 960 px bytes |
| --- | ---: | ---: | ---: |
| 1775115029250-903191392 | 158,642 | 25,908 | 44,550 |
| 1775125327728-831885018 | 201,598 | 18,744 | 31,538 |
| 1775125336887-558730937 | 201,598 | 18,744 | 31,538 |
| 1775138850586-203824645 | 85,494 | 29,890 | 50,876 |
| 1775146563418-538236780 | 295,714 | 27,512 | 47,424 |
| Total | 943,046 | 120,798 | 205,926 |

The total 640-pixel candidate bytes are 87.19% smaller than the originals. This does not mean the page is 87.19% faster or that Core Web Vitals improved by that amount.

### Core Web Vitals status

| Measure | Target | Before this phase | After this phase |
| --- | --- | --- | --- |
| Field LCP, mobile/desktop p75 | ≤2.5 seconds | NOT VERIFIED | NOT VERIFIED |
| Field INP, mobile/desktop p75 | ≤200 ms | NOT VERIFIED | NOT VERIFIED |
| Field CLS, mobile/desktop p75 | ≤0.1 | NOT VERIFIED | NOT VERIFIED |
| Comparable Lighthouse measurements | Lab diagnostics only | NOT VERIFIED | NOT VERIFIED |

No current CrUX, RUM or authenticated analytics dataset was supplied. Server/browser startup remains blocked by local socket permissions. Existing responsive hero preloads, font display=swap, lazy image behavior, reduced-motion handling and below-fold animation activation were retained. The 240-frame animation, typography, tracking configuration and rendering architecture were not broadly rewritten without measurements.

## Verification

35 available tests pass, including six new tests for real slideshow scheduling/cancellation in a JavaScript harness, category-data reuse, changed-image candidate safety, actual generated-image dimensions, media cache boundaries and useful commercial content. Original analytics, link protections, product records, catalogue semantics and ordering-related unit tests also pass.

`npm run audit:seo` validates 35 metadata/structured-data outputs and the source link graph. Its remaining failure is the pre-existing duplicate title on local Variant Test Cake records 36 and 37. Product data was not altered to hide the finding. Changed JavaScript syntax checks and `git diff --check` pass.

Production response headers, full checkout integration, mobile/browser layout, Google indexing, Google Business Profile status and real-user performance remain NOT VERIFIED. The final full suite reports 53 tests: 35 passed, 17 blocked by the shared setup error `listen EPERM`, and one optional browser test skipped. These blocked tests are not claimed as integration passes. No recurring monitoring is activated.

## Next work requiring evidence or access

1. Catalogue owner confirms real serving sizes, ingredients/allergens, preparation times, packaging options and representative products. Add these to actual product records through normal administration.
2. Branch managers confirm addresses, pins, normal/holiday hours and delivery terms, and supply genuine storefront photography.
3. Profile owner reviews verification, duplicate profiles, categories, branch URLs, photos and actual reviews using LOCAL-SEO.md.
4. In a permitted environment, run the full suite and browser checks, then compare representative mobile and desktop pages under the same lab conditions. Verify image selection, offscreen video traffic, slideshow behavior and checkout.
5. After authorized deployment, inspect live headers and sitemap/indexing, then measure field LCP, INP and CLS at p75. Review qualified enquiries and orders separately from impressions or audit results.

Primary references: [Google Web Vitals](https://web.dev/articles/vitals), [Business Profile representation](https://support.google.com/business/answer/3038177), [Google local ranking guidance](https://support.google.com/business/answer/7091).
