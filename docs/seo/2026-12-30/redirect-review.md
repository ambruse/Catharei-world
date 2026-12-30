# Historical URLs and indexing · 30 December 2026

**The supplied performance rows show no broken destination that warrants a speculative redirect.** The indexing report still needs URL examples. The release candidate corrects two independently reproducible URL handling issues.

## Evidence

Compared 117 full-period Web performance URLs with the [96 live sitemap URLs](sitemap.csv) in the December audit. Of those performance URLs, 85 exactly matched the sitemap. The number 85 is coincidental and does not identify the reported redirects in Search Console. Read-only GET requests for the other 32 returned 10 permanent redirects and 22 successful responses. Nineteen successful responses used base canonicals with an index directive. The two cart states and one special cake category variant were noindex. The base special cake category was also noindex and outside the sitemap. Preserve noindex on utility pages and on categories without active products. Inspect actual inventory before treating a missing category as a defect.

The supplied page indexing data lists counts only. It does not map any URL to the two soft 404s, two noindex exclusions, nine discovered URLs, 85 redirects or 27 alternate pages. HTTP 200 alone cannot rule out a soft 404. A visible canonical tag is a publisher declaration. Google’s selected canonical is unknown here.

## Local changes

- Known published article slugs now use the same case and slash normalization as the existing legacy HTML aliases. The direct public probes `/BLOG/HISTORY-OF-LUQAIMAT/` and `/blog/HISTORY-OF-LUQAIMAT` returned 404 before deployment. These probes were separate from the 117 performance rows. Both point at the live `/blog/history-of-luqaimat` in the local code. No redirect was added for unknown article slugs.
- The obsolete Al Wakrah `?lang=x-default` variant had 178 impressions and one click. It returned 200 with the base canonical. The site's language selector only recognizes English and Arabic. On known public routes the local code drops this unused choice in a single permanent redirect. It leaves the menu’s x-default hreflang declaration intact, preserves valid language selections, leaves ambiguous repeated language values alone and preserves the original bytes of other query parameters.
- Both changes apply to GET and HEAD. They do not add query redirects to the API, private pages or order submissions. No inventory, robots, hosting or index submission changes were made.

## Release checks and owner input

1. After deployment, verify the two mixed-case URLs and the Al Wakrah variant redirect directly to their 200 base URLs. Test `?lang=ar&utm_source=review` on an article variant. Confirm the query survives. Locally, `node --test tests/seo-redirects.test.js tests/technical-seo.test.js` passed seven tests including preview behavior and avoiding loops.
2. The public HTTP apex first redirects to HTTPS apex and then HTTPS www. A production-mode request that reaches technical-seo.js already targets HTTPS www directly. The public response carried a Cloudflare server header, which does not establish who controls the redirect. Ask the person managing hosting to identify the first HTTP redirect rule. If configurable, combine scheme and host there while keeping paths and queries. This is a hosting follow-up, not a reason to add a second Express redirect. No credentials required.
3. For precise indexing diagnosis, export Search Console → Indexing → Pages → each reason → Examples, starting with Soft 404 and Discovered – currently not indexed. Include the URLs, last crawl and inspection results for affected business pages. A separate export of the redirects, alternate pages and noindex examples will let us confirm their intended status. These exports can follow the code release unless an affected commercial URL is already known to be broken.

## Public response sample outside the sitemap

The table records first responses for the 32 historical URLs. Paths without a host use HTTPS www. Final status for an indirect URL must be verified by checking its target. The separate [public checks](responses.csv) and [sitemap inventory](sitemap.csv) cover canonical destinations.

| Historical URL | HTTP | Location or declared canonical | Robots on 200 |
|---|---|---|---|
| `http://catharei.com/` | 301 | `https://catharei.com/` | — |
| `http://www.catharei.com/` | 301 | `https://www.catharei.com/` | — |
| `https://catharei.com/` | 301 | `https://www.catharei.com/` | — |
| `https://catharei.com/delivery.html` | 301 | `https://www.catharei.com/delivery.html` | — |
| `https://catharei.com/delivery.html?lang=en` | 301 | `https://www.catharei.com/delivery.html?lang=en` | — |
| `https://catharei.com/navigation/oriental_sweets.html` | 301 | `https://www.catharei.com/navigation/oriental_sweets.html` | — |
| `https://catharei.com/ramadan-eid.html` | 301 | `https://www.catharei.com/ramadan-eid.html` | — |
| `/?lang=ar` | 200 | `/` | index |
| `/about.html?lang=ar` | 200 | `/about.html` | index |
| `/blog.html` | 301 | `/blog` | — |
| `/blog/best-arabic-sweets-gifting?lang=ar` | 200 | `/blog/best-arabic-sweets-gifting` | index |
| `/blog/history-of-luqaimat?lang=ar` | 200 | `/blog/history-of-luqaimat` | index |
| `/blog?lang=ar` | 200 | `/blog` | index |
| `/catering.html?lang=ar` | 200 | `/catering.html` | index |
| `/faq.html?lang=ar` | 200 | `/faq.html` | index |
| `/locations/al-aziziya.html?lang=ar` | 200 | `/locations/al-aziziya.html` | index |
| `/locations/al-kharaitiyat.html?lang=ar` | 200 | `/locations/al-kharaitiyat.html` | index |
| `/locations/al-kharaitiyat.html?lang=en` | 200 | `/locations/al-kharaitiyat.html` | index |
| `/locations/al-wakrah.html?lang=ar` | 200 | `/locations/al-wakrah.html` | index |
| `/locations/al-wakrah.html?lang=x-default` | 200 | `/locations/al-wakrah.html` | index |
| `/menu.html?lang=en` | 200 | `/menu.html` | index |
| `/navigation/Arabic_sweets.html?lang=ar` | 200 | `/navigation/Arabic_sweets.html` | index |
| `/navigation/Arabic_sweets.html?lang=en` | 200 | `/navigation/Arabic_sweets.html` | index |
| `/navigation/cakes.html?lang=ar` | 200 | `/navigation/cakes.html` | index |
| `/navigation/cakes.html?lang=en` | 200 | `/navigation/cakes.html` | index |
| `/navigation/cart.html` | 200 | `/navigation/cart.html` | noindex |
| `/navigation/cart.html?lang=ar` | 200 | `/navigation/cart.html` | noindex |
| `/navigation/customized_cakes.html` | 301 | `/navigation/cakes.html` | — |
| `/navigation/oriental_sweets.html?lang=en` | 200 | `/navigation/oriental_sweets.html` | index |
| `/navigation/savories.html?lang=ar` | 200 | `/navigation/savories.html` | index |
| `/navigation/special.html?lang=en` | 301 | `/menu.html?lang=en` | — |
| `/navigation/special_cakes.html?lang=en` | 200 | `/navigation/special_cakes.html` | noindex |
