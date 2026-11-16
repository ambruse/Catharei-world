# SEO quality control and maintenance

Last reviewed: 16 November 2026. This is an on-demand repository workflow. **No recurring job, external monitoring or scheduled account action has been activated.** No approved CI/scheduler configuration was found in the inspected project. Add a schedule only after the owner selects the environment, credentials and notification destination.

## Commands

Run from the repository root with installed project dependencies and Python 3 (the source audit reads SQLite in read-only mode and validates XML with its standard library).

```sh
npm run test:seo
npm run audit:seo
npm run check:seo
```

- `test:seo`: discovers the repository's offline `*.test.js` suites, excluding only `tests/seo.test.js`, which requires a listening server. Includes business-flow protections rather than checking metadata alone.
- `audit:seo`: inspects active local catalogue output, public templates and article metadata/body projection. Rewrites metadata, schema, social and internal-link inventories plus `AUDIT-RESULTS.json`. Exits 1 for actual findings; no fixture-name exclusions or arbitrary score.
- `check:seo`: syntax checks runtime/audit JavaScript, runs offline tests, then runs the source audit even if a prior check fails. Writes `CHECK-RESULTS.json`. A nonzero exit is intentional while a blocking finding exists.
- `npm test`: full test suite including server integration. Run in a permitted environment before release. Do not equate the offline gate with this full suite.

For HTTP availability and actual response-header validation against an already running deployment:

```sh
npm run audit:seo:http -- --base-url http://127.0.0.1:3000
npm run audit:seo:http -- --base-url https://www.catharei.com
```

The HTTP command is read-only and opt-in. A transport failure is an incomplete observation; it must not be described as a defect in remote robots or sitemap content. It checks robots, generated sitemap destinations, response status, canonical/metadata, JSON-LD, image alt attributes, indexing directives, and a missing-page 404. It never follows redirects, never crawls foreign sitemap destinations, rejects URL credentials, and has a ten-second timeout per request and a 1,000-URL ceiling. It emits JSON to stdout and exits nonzero for failures. Capture output in the release evidence directory if needed. Local HTTP checks expect production canonical tags but must run without the production host-redirect setting; use an actual HTTPS production-like hostname to test host enforcement. Preview noindex is expected to fail the production indexability gate and is tested separately by unit tests.

`npm start` runs Express; there is no compiler/build, lint or TypeScript task configured. Use syntax checks plus tests and HTTP/browser release checks, not invented successful build results. Do not start a second production process or change environment secrets to run an audit.

## Coverage and boundaries

| Risk | Automated evidence |
| --- | --- |
| Missing/duplicate titles and descriptions, canonical/H1 errors | Source inspector, mutation tests, handler metadata tests |
| Incorrect production host or canonical target | Canonical/social/schema/reference checks; alias/production redirect unit tests |
| Index/noindex conflicts | Header + robots/googlebot meta inspection; search/empty/error handler tests |
| Invalid internal links or orphaned content | Source anchor graph and route/public-asset inventory; malformed URI checks |
| Sitemap failures | Real handler status/output, strict XML parser, unique destinations, expected host, indexability and self-canonical agreement; HTTP command |
| Image descriptions | Missing `alt` attribute check; explicit empty decorative alt allowed; description accuracy requires human review |
| Invalid JSON-LD | JSON parse and type inventory; schema/visible-content tests. Not a full Schema.org or Google Rich Results validator |
| Redirect/404 regressions | Known alias tests, renamed/missing product tests, HTTP manual redirect and missing-page checks |
| Ordering and UI regressions | Existing commerce, cart-related protections, responsive-media and language tests; actual browser flow still required |

Source checks use this repository's HTML conventions rather than a complete browser DOM parser. Fragment IDs and external availability are not validated by the source graph. Articles use actual metadata plus a source projection of title/body; complete Express assembly belongs to integration tests. Existing third-party image CDNs are permitted; detected placeholder social assets produce explicit warnings. Google index status is never inferred from a 200 response.

## Current gate result

54 offline tests pass; 12 JavaScript syntax checks pass. The source audit inspects 35 pages and 32 sitemap destinations, with no unreachable indexable source page or unresolved source anchor destination. Gate **fails** for duplicate product titles at IDs 36 and 37. Seven local product records create visible-placeholder warnings on 16 pages, including category and related cards. Placeholder images are omitted from Product image markup; social metadata uses the real logo when no genuine product image is available. These records are not evidence of production inventory; verify with the owner before changing records. No title was padded with an ID to hide the issue.

Full suite: 72 tests, 54 passes, 17 failures caused by the environment's `listen EPERM` setup restriction, one optional browser skip. Production-like integration and browser checks are unresolved.

## Cadence and evidence to retain

| Cadence | Work | Saved evidence / decision |
| --- | --- | --- |
| Every SEO/content release | `check:seo`, full tests, HTTP audit, representative mobile/desktop menu/product/cart/checkout and language switching; Rich Results check where applicable | Commit identifier, runtime version, reports with timestamps, tested host and browser; block release on unexplained critical failures |
| Weekly | Source gate, important live page availability, GSC indexing/sitemap review, search performance | Date/window/filter, findings with URLs, owner and priority; annotate deploys and outages |
| Monthly | Query-page CTR at comparable positions/devices, keyword/content review, link graph, field/lab performance, qualitative competitor gaps | Matched period exports and calculations; separate technical, visibility and business measures |
| Quarterly | Full crawl/architecture/content review, intent remapping, structured data, approved business facts and local profiles | Consolidation decisions, accuracy sign-off, roadmap changes and retired assumptions |

Use [MEASUREMENT.md](MEASUREMENT.md) for GSC/GA4 exports and event checks. Weekly indexing review and monthly performance analysis need account evidence, not just repository access. When scheduling is eventually approved, run on a controlled checkout and read-only catalogue snapshot, protect credentials, preserve failed artifacts, and define who receives findings. Do not auto-edit content, delete products, submit indexing requests or deploy from a monitoring job.
