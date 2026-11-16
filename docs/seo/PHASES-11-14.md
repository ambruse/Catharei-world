# Phases 11–14: AI readability, languages, authority and measurement

Implementation date: 2026-11-16. Domain: https://www.catharei.com. Source: this repository and the supplied `catharei/` exports. These are Catharei observations, not creovomedia.com data. No deployment or external account changes made.

## Implemented in this increment

| Verified issue | Change | Files |
| --- | --- | --- |
| A saved Arabic preference could switch `/menu.html` to Arabic after its English canonical HTML loaded | Menu language now comes from the URL; English, Arabic and invalid-language cases tested against conflicting preferences | `script.js`, `tests/contact-language.test.js` |
| Unsupported values could be passed to the language-switch function | Accept only `en` and `ar`; existing navigation retained | `script.js` |
| Branch phone, map and delivery-partner links lacked dedicated action events | One delegated, idempotent listener recognizes nine exact existing business destinations; emits fixed branch/partner labels | `script.js`, `tests/contact-language.test.js` |
| Existing optional discovery file omitted the Arabic menu and direct branch references | Added links to existing pages and a factual instruction to confirm changeable business details | `llms.txt`, `tests/contact-language.test.js` |

No styles, animation timing, checkout, authentication, catalogue records or account settings changed in this increment. Existing server-rendered product/menu content, factual FAQs and linked entity graph remain the primary discovery foundation. `llms.txt` is optional navigation infrastructure, not a ranking or citation mechanism.

## AI search readiness and evidence limits

The source has crawlable HTML catalogue links, public branch/contact pages, distinct product URLs, visible product information, page-specific metadata and matching JSON-LD. Robots allow public content and disallow `/api/`; no new crawler policy was introduced. CDN/WAF behavior, Google-selected canonicals, current index status, AI mentions/citations and AI referrals are **NOT VERIFIED**.

The high-value next content contribution is original business information: approved ingredient/allergen records, current sizes and counts, real preparation photographs, named staff review of product descriptions, and confirmed branch details. Publish those details only after verification. Do not invent culinary expertise, reviews, awards, prices or availability. Maintain visible answers on existing menu, delivery, FAQ and branch pages rather than creating duplicate AI-targeted pages.

Google's retrieved guidance supports normal SEO, visible factual content and matching schema, and says no special AI schema/text file is needed. Its newer guide also describes generative-AI reporting and controls; this account's availability/settings have not been inspected. The supplied Web CSV must not be presented as AI-specific performance.

Monthly observation protocol, **not scheduled or measured yet**: record platform, model/product, date, Qatar locale, language, exact prompt, answer, cited URL and screenshot/export. Repeat “Where are CATHAREi branches?”, “CATHAREi Arabic menu”, “baklava in Qatar”, and “حلويات كاثاري” under comparable conditions. Separate a brand mention from a source citation and from a referral session. Do not turn this small prompt sample into an overall visibility score.

## Localization acceptance

See [LOCALIZATION.md](LOCALIZATION.md). The existing menu pair is the only verified equivalent server-rendered language set. No new translations were published. Other pages include English content with some Arabic blocks/client-side UI translation; they are not claimed to be complete Arabic versions.

## Measurement baseline

See [BASELINE.md](BASELINE.md) for source files, row counts and calculation caveats. For **16 Aug–13 Nov 2026**, 90 daily rows show **1,176 clicks, 32,110 impressions, 3.66% CTR**, and **approximately 6.63 impression-weighted average position** from rounded daily positions. Last versus first 30-day clicks increased 30.49%; this is not the preceding-90-day comparison.

No callable GSC/GA4/Business Profile reporting tool was available. Preceding period, page-by-date losses, query-page mapping, URL Inspection, current exclusions, GA4 engagement/conversions/revenue and field Core Web Vitals are **NOT VERIFIED**. Do not invent those results. Search query/page totals differ from property totals and cannot be combined.

## Validation and unresolved work

- Forty available unit/source/handler tests pass, including five new contact/language/discovery tests. Language test exercises the real initialization code; event tests exercise real listener code.
- Existing protected-content tests confirm reviewed page content and catalogue records. Event guards cover non-production hosts, opt-out, missing/throwing tags, unknown URLs, cancelled clicks and repeated initialization.
- JavaScript syntax and whitespace checks recorded separately in `VALIDATION.json`.
- No compile/build script exists for this Express/plain-JavaScript project. HTTP/browser production-mode tests require a runtime that permits listening on a local port. This environment rejects it with `EPERM`.
- Existing SEO audit still flags duplicate titles for local catalogue fixture products 36 and 37 (`Variant Test Cake`). No product was removed or silently excluded. Owner must confirm whether these records belong in the actual production catalogue.
- GA4 event receipt, GTM interactions, browser display, live redirects, Google Rich Results/URL Inspection and real-user performance remain release checks. No ranking/traffic improvement is claimed from unshipped changes.

## 30/60/90-day priorities

| Period | Priority and owner action | Success evidence |
| --- | --- | --- |
| First 30 days | Review catalogue fixtures; run production-like HTTP/browser checks; authorize deployment; inspect homepage, both menu languages, one product and all three branches in GSC; verify GA4 events and tag duplication; approve branch facts | Valid live responses, observed indexing/canonical status, one action event per click, factual branch records |
| Days 31–60 | Native Arabic review and complete branch/contact translations before publishing; correct existing directory listing; prepare real product/branch photo and fact pack; improve high-impression baklava pages using actual offer details | Approved content, reciprocal locale tests, query/page CTR by position, qualified inquiries |
| Days 61–90 | Compare matched 90-day windows; assess page-level losses using dated exports; review content outcomes and selective editorial opportunities; add language counterparts only where useful | Comparable export calculations, completed inquiries/orders where verified, real citations/referrals |

No outreach, recurring automation, GBP update, new GA4 key event or production deployment has been activated.

## Sources checked

- Google AI features: https://developers.google.com/search/docs/appearance/ai-features
- Google generative AI guide: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google localized versions: https://developers.google.com/search/docs/specialty/international/localized-versions
- Google Analytics event implementation: https://developers.google.com/analytics/devguides/collection/ga4/events
- Local publication/directory evidence and actions: [AUTHORITY-PLAN.md](AUTHORITY-PLAN.md)
