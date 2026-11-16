# Phases 4–6 implementation and verification

16 November 2026. Scope is the CATHAREi Express/SQLite application at https://www.catharei.com. These changes are in the working tree and have not been deployed. This report supersedes earlier dependency-related validation limitations: dependencies now load, but this environment denies local server listening with `EPERM`.

## Implemented findings

| ID / priority | Verified source issue | Repair and files | Validation |
| --- | --- | --- | --- |
| T01 / P1 | Express accepts trailing-slash dynamic pages; public path casing and aliases were not consistently normalized | `technical-seo.js`, registered in `server.js`, canonicalizes known public paths and blog trailing slashes. Host, protocol and known aliases share one redirect. Query parameters survive. Unknown URLs are not redirected to the homepage | Redirect tests cover GET/HEAD, case, slash, query preservation and loop prevention; unrelated POST paths are unchanged |
| T02 / P1 | No explicit staging indexing control existed | `SEO_NOINDEX=true` or `NODE_ENV=staging` adds a response noindex header, retains the preview host and omits the production sitemap declaration from preview robots. Production defaults remain indexable | Middleware tests verify opt-in behavior. No deployment environment was changed |
| T03 / P1 | Empty category grids remained indexable/in the base sitemap, while the reachable special-cakes category had no inventory-based discovery rule | `catalogue-seo.js` excludes empty categories from the runtime sitemap and emits matching meta/header noindex. Categories return to the sitemap when active records exist. Special cakes follows the same rule | Empty/full fixtures, real read-only local inventory and sitemap destination checks |
| T04 / P1 | Menu search responses could carry an index meta tag together with a noindex header; empty `q=` was untreated | Search states now consistently use noindex/follow in both locations, preserving the clean English/Arabic canonical | Tests cover empty and populated searches in both language contexts |
| T05 / P1 | Dynamic metadata used replacement strings that could interpret literal `$&` in product or article names | Callback replacements in `seo.js` and `catalogue-seo.js` preserve literal text and HTML escaping | Product/article tests include literal replacement tokens and quoted names |
| T06 / P2 | Branch breadcrumbs linked to nonexistent `/locations/`; Service nodes used the WebPage-only breadcrumb property | Breadcrumb destinations now use `/contact.html`. Breadcrumbs attach to page entities, while service entities remain separate | Source graph tests verify supported relationship and destination paths |
| T07 / P2 | Branch/contact markup repeated conflicting addresses and multiple organization representations | One stable organization identity, website identity and page IDs. Contact references branch IDs; the branch pages retain their published records. Product, collection, service and article entities connect to their pages | Schema graph and product price tests; branch legal/address accuracy remains an owner confirmation task |
| T08 / P1 | Metadata/content included unsupported certification, dietary, customer-count and year-round availability claims | Corrected FAQ metadata and help answers; removed unsupported branch availability promises, certification/customer-count statements in corporate/seasonal content and unconditional same-day wording in affected copy | Tests guard against the specific unsupported assertions. No ratings or review totals were added |
| T09 / P2 | Social images lacked descriptions across public templates | Added image descriptions to 20 source templates; product and article metadata use their own image context. Sharing URLs follow canonicals | 35-URL metadata inventory validates required OG/Twitter fields and sharing/canonical equality |
| T10 / P2 | FAQ questions skipped from H1 to H3; blog fallback links used legacy relative URLs | FAQ questions now use H2 with the previous visual size. Blog links point directly to canonical articles | Source checks and protected-content expectations; no layout/CSS redesign |

## Indexing decisions

- The website is small. The locally generated sitemap has 32 unique canonical URLs and is 2,345 bytes; a sitemap index adds no useful benefit now.
- The audit covers 35 content URLs. The local catalogue has no oriental-sweets, special-cakes or luqaimat items, so those three collection URLs are deliberately noindex and omitted from the sitemap. This does not establish production availability.
- Empty categories retain their useful contact/navigation content and return 200 with noindex. No speculative retirement redirect was added for special cakes.
- Active products remain server-rendered and indexable. Renamed product slugs use 301. Missing or inactive products use 404 and are absent from the active-product sitemap. No record establishes permanent retirement requiring a new 410 policy.
- Catalogue/database failure remains 503 with Retry-After. Sitemap read/parse errors remain 503 rather than a fabricated empty successful sitemap.
- Menu search parameters are noindex. Tracking parameters use clean canonicals. English/Arabic menu equivalents retain self-canonicals and reciprocal hreflang. No new language pages were published.
- No paginated listing or separately crawlable variant URLs exist. Variant prices remain visible, but the implementation does not fabricate a single offer for an unselected size.
- Existing private-page noindex rules, API restrictions and source-file allowlisting remain. CSS, scripts and public imagery remain crawlable. Product content is in initial HTML even though API routes are disallowed in robots.
- Some renamed-product requests on a noncanonical host can still require the host redirect followed by the data-dependent slug redirect. Removing that residual chain would require moving product lookup ahead of global host handling; it is not claimed fixed.

## Page presentation and schema inventory

[METADATA-INVENTORY.md](METADATA-INVENTORY.md) lists the 35 audited titles, descriptions, canonicals, H1s and robots state. [SOCIAL-METADATA.md](SOCIAL-METADATA.md) records images, image descriptions and card types. [STRUCTURED-DATA.md](STRUCTURED-DATA.md) lists actual parsed types, including nested nodes.

The graph uses `/#organization`, `/#website`, `/#logo`, page URL + `#webpage`, branch URL + `#branch`, product URL + `#product`, service URL + `#service`, article URL + `#article` and page-specific breadcrumb/catalogue IDs. Prices are derived from the active catalogue. No availability, reviews, ratings, certification, opening hours or revenue figures were invented.

| Validation layer | Result and boundary |
| --- | --- |
| JSON syntax and basic numeric validation | Independent offline helper parsed 47 JSON-LD blocks from 35 source/handler outputs with no findings |
| Schema.org relationships | Reviewed page/entity references and moved breadcrumb off Service, following the published vocabulary. Tests cover the repaired relationships; this is not a complete external vocabulary-validator pass |
| Visible/source fact agreement | Tests check product identity, offer price, seller identity, page identity, language and unsupported-claim removal. Full operational fact verification is unavailable |
| Google rich-result eligibility | NOT VERIFIED. Google Rich Results Test has not run against the undeployed changes. Variant products without offers/reviews/ratings are not claimed eligible for Product snippets |
| Google display/index choice | NOT VERIFIED. Markup does not guarantee indexing, rich results or rankings |

## Verification results

- **29 available tests passed.** They cover SEO route handlers, URL policy, schema, original analytics, protected links, unchanged product records, commerce event behavior, delivery-location validation and Qatar area data.
- Full `npm test` reports 47 tests: 29 passed, 17 blocked by the setup error `listen EPERM: operation not permitted 127.0.0.1`, and one optional browser test skipped. The startup probe now rejects promptly rather than hanging. These are not claimed as integration passes.
- `npm run audit:seo` checks 35 URLs, metadata, H1 coverage, social fields and JSON syntax. Its only failure is the pre-existing duplicate title on local Variant Test Cake records 36 and 37. The database was not edited or filtered by product name to hide this finding.
- Independent sitemap validation confirms the namespace, 32 entries, canonical host, uniqueness and URL syntax with no findings.
- Source link resolution checked 1,303 internal anchor occurrences with no unresolved destinations or legacy redirect links in the inspected content. This is source resolution against known routes/files, not an HTTP crawl or link-fragment audit.
- Changed JavaScript syntax checks and `git diff --check` pass.
- There is no separate build command. The Express application uses `npm start`. Production HTTP responses, proxy behavior, browser rendering and commerce regression remain NOT VERIFIED here.

Machine-readable evidence is in [VALIDATION.json](VALIDATION.json). The public browsing tool could not retrieve live robots.txt or sitemap.xml; that failure does not establish a production HTTP error.

## Search Console diagnostic status

No URL Inspection or index-coverage records were supplied, and no callable Search Console MCP was available. Each requested category remains NOT VERIFIED: crawled currently not indexed, discovered currently not indexed, duplicate without user canonical, different Google-selected canonical, page with redirect, redirect error, blocked by robots, excluded by noindex, not found, soft 404 and server error. Source behavior is tested independently; none is presented as a confirmed Google exclusion.

## Release and owner actions

1. Resolve the two local fixture-like product identities against the real catalogue through normal administration. Confirm actual branch addresses, hours, ingredient/certification facts and delivery terms.
2. Run `npm test` and the existing optional browser checks in a permitted local/CI environment. Verify mobile ordering and server-rendered HTML with the intended production configuration and a disposable test database.
3. Set `SEO_NOINDEX=true` only on a preview/staging deployment that should be excluded. Noindex is an indexing instruction, not access control. Keep it unset on the public production site.
4. Deploy only with authorization, then fetch robots, sitemap, menu language variants, branches, product redirects, missing products and error responses. Check the real proxy and header behavior.
5. Run Google Rich Results Test and Schema.org Validator on representative deployed product, branch, service and article URLs. Use Search Console URL Inspection to record selected canonicals and indexing reasons before requesting any specific corrective action.

## Primary references checked

- [Google canonical consolidation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google noindex behavior](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google Product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet)
- [Google Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [Schema.org breadcrumb](https://schema.org/breadcrumb)
- [Schema.org mainEntity](https://schema.org/mainEntity)
