# Localization implementation and expansion plan

Reviewed 2026-11-16. Existing English and Arabic menu content is used; no automatic translation published.

| Content | English canonical | Arabic canonical | Alternate declarations | Status |
| --- | --- | --- | --- | --- |
| Menu | `https://www.catharei.com/menu.html` | `https://www.catharei.com/menu.html?lang=ar` | Both pages declare en-QA, ar-QA and x-default (English menu) | Implemented, handler tested |
| Home, categories, products, branches, services, articles | Existing English canonical | No complete counterpart verified | Do not invent alternate URLs | Partial UI/inline Arabic only |

Menu HTML declares `lang=en` or `lang=ar dir=rtl`. Both canonical URLs appear in the sitemap. Language switches are actual anchors. Menu query/search results remain noindex with their clean language canonical. The `?lang=en` form consolidates through the English canonical. A saved language preference no longer changes the language represented by the menu URL. Other pages retain their existing UI preference behavior; that behavior is not proof of a fully localized page.

## Next implementation sequence

1. A native Arabic editor reviews the existing menu vocabulary and the catalogue's actual Arabic names/descriptions. Missing translations must not be portrayed as complete coverage.
2. Prioritize contact and the three actual branches, then core categories and ordering information. Start from verified English business records. Confirm Arabic brand spelling with the owner; do not publish guessed transliterations or keywords.
3. Continue the existing `?lang=ar` approach for these specific routes, unless a separate migration is approved. Extend each real route's server render, metadata, WebPage `inLanguage`, visible headings, breadcrumb labels and links together. English must remain its own canonical; Arabic must be self-canonical.
4. Publish reciprocal `en-QA` / `ar-QA` declarations only once both equivalents return 200 with complete primary content. Retain English x-default as fallback. Add Arabic URLs to the sitemap only when indexable. No browser-language or geographic forced redirects.
5. Test both HTML sources and hydrated UI with saved preferences set to the opposite language. Check menus, product names, prices, empty states, ordering controls, mixed-language spans, RTL overflow and mobile layout. Products with no approved Arabic translation remain explicitly incomplete rather than being automatically translated.
6. Preserve existing English URLs and ordering/cart behavior. Do not create cloned location pages for unserved areas. Keep unsupported Arabic URL forms canonicalized to their actual source and exclude them from alternate sets.

Google guidance: https://developers.google.com/search/docs/specialty/international/localized-versions
