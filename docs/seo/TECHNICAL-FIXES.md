# Technical implementation and verification

Current acceptance: [FINAL-REPORT.md](FINAL-REPORT.md). The final available suite has 54 passing tests; the source gate remains blocked by duplicate local fixture titles. Production/browser validation remains outstanding. Repeatable checks: [MAINTENANCE.md](MAINTENANCE.md).

Earlier phase 4–6 and 7–10 implementation details are retained in their dated reports. Counts and dependency errors below are historical snapshots, superseded by FINAL-REPORT.md and CHECK-RESULTS.json.

Implemented on 16 November 2026 in the existing Express/SQLite website. Production deployment has not occurred. Existing CSS, animation code and checkout handling were retained. These changes use the current storefront components.

| Evidence | Implemented change | Files | Verification |
| --- | --- | --- | --- |
| Arabic menu output used the English canonical and had no alternates | Arabic self-canonical, reciprocal en-QA/ar-QA/x-default references, crawlable language switch, Arabic sitemap entry and correctly localized CollectionPage identity | catalogue-seo.js, menu.html | Handler tests verify both languages and sitemap |
| 340 impressions / zero clicks for baklava near me in supplied query export | One useful baklava collection with active products, actual prices, branch links and ordering | templates/baklava-main.html, catalogue-seo.js | Tests verify filtering, direct product CTA, sitemap inclusion and noindex when empty; database errors return 503 |
| Product source CTA returned customers to general menu | Link to matching product detail page | catalogue-seo.js | Route tests assert destination; existing browser add-to-cart controls retained |
| Browser code erased server-rendered catalogue before requesting API | Retain initial product HTML while loading and on failed API response; skeleton only when no cards exist | script.js | JavaScript syntax checked; browser simulation outstanding |
| Article had weak alignment with origin/meaning query intent | Clear meaning and origin headings, factual title/description, actual modification date, conditional availability wording | posts.json | JSON parsed, generated article JSON-LD parsed by inventory; integration assertion updated |
| About copy repeated Baklava and included unsupported product claims | Specific metadata, useful category and branch links, accurate menu-led content | about.html | Static title/H1/canonical, local targets and JSON syntax checked |
| Branch/contact snippets had weak differentiation | Branch-specific metadata and Arabic headings; contact metadata targets phone/directions tasks | contact.html, locations/*.html | Static metadata and structured-data parsing |
| Contact and delivery hours conflicted with branch confirmation wording | Remove unverified hour schedules and ask customers to confirm current hours | contact.html, delivery.html | Source checks and corresponding test expectations updated |
| Delivery FAQ schema did not match visible questions, with unsupported dietary statements | Remove mismatched FAQ block and replace dietary promises with ingredient/allergen confirmation instructions | delivery.html | JSON syntax and visible-source review |
| Contact branch identifiers differed from corresponding branch pages | Use the same branch @ids across pages | contact.html | Source review; address conflicts remain an owner action |
| Product JSON-LD lacked stable identity | Add product @id; add baklava breadcrumbs and correct menu CollectionPage-to-ItemList relationship | catalogue-seo.js | Parsed generated JSON-LD |
| Upload media used default zero max-age | One-day cache headers on product/showcase media mounts | server.js | Source/syntax checked; response-header verification outstanding |
| No standalone dependency-light SEO check | Add route-handler tests and generated metadata/schema inventory | tests/seo-routes.test.js, scripts/audit-seo.cjs, package.json | Six SEO tests pass; inventory checks 35 URLs |

## Historical initial commands and outcomes (superseded)

- `npm run test:seo` passes six route-handler tests with representative catalogue fixtures.
- Existing commerce analytics, delivery-location and Qatar area-data suites pass eleven tests. Together with the new suite, seventeen tests pass.
- `npm test` cannot load two integration/protection suites because sqlite3 is unavailable. Existing expectations for the changed canonical, article modification date and unverified opening hours were updated. Exact approved source snapshots record the authorized SEO changes.
- `npm run audit:seo` generates metadata and schema inventories using local SQLite read-only via Python and actual catalogue route handlers. It exits nonzero for one pre-existing issue: two active development records named Variant Test Cake produce duplicate titles at IDs 36 and 37. Resolve their real product identities or deactivate fixture records through normal administration after checking production inventory. Product records were not edited.
- `git diff --check` and changed JavaScript syntax checks pass.
- Dependency installation was attempted offline and online. Offline npm lacked cached packages; the online attempt ended with npm's Exit handler never called error. Full Express startup, browser commerce regression, production response headers and rendered mobile QA remain blocked.
- This application has no separate production build script. `npm start` runs the Express server; it requires installed runtime dependencies.

## Performance and external validation

Caching and preserving source cards are implemented optimizations. No before/after speed numbers are claimed. Mobile lab scores, real-user LCP/INP/CLS, Google Rich Results Test, URL Inspection, live sitemap fetch and current Google-selected canonicals are NOT VERIFIED. Historical four-host GSC impressions are evidence to investigate, without establishing a current redirect defect.

## Localization scope

The existing translated menu is the supported language pair. Other pages retain their existing bilingual sections and client language behavior. Additional full Arabic route equivalents need reviewed page translations before publishing hreflang pairs. No translation-only mass page generation was introduced.

## Additional verified fixes

The source audit found copied menu CollectionPage schema on Privacy and Terms. Each now uses a WebPage entity identifying the policy itself. Corporate gifting, Ramadan/Eid and FAQ source contained structured questions absent from their visible content; those mismatched blocks were removed. A primary-page schema-to-canonical comparison over root, category and location HTML passes.

The runtime sitemap now derives article URLs from posts.json, preserving the blog router as the published article source. Tests demonstrate additions, removals, duplicate suppression and graceful 503 handling for corrupt data. This extends source-level discovery validation without claiming a production sitemap fetch.

Latest check totals are 17 passed tests, including six SEO route/source tests. Full application validation still requires installed runtime dependencies.
