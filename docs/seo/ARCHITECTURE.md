# Phase 1 complete source route architecture

Reviewed 16 November 2026. This inventory combines explicit Express handlers, the static-file allowlist, real files in `navigation/` and `locations/`, `posts.json`, the sitemap and the local SQLite catalogue. It describes current source behavior. Production route counts, response headers and Google indexing are NOT VERIFIED. The generated inventory now covers 35 content URLs, including the separately reachable legacy `/navigation/special_cakes.html` route discovered during this review.

## Framework and rendering boundaries

Express serves HTML templates and browser JavaScript. SQLite supplies active products. `catalogue-seo.js:158` replaces product grids in the homepage, menu, category and two collection templates before sending HTML. `catalogue-seo.js:248` creates individual product pages. `server.js:135` and `server.js:174` render the blog and articles from `posts.json`. Static files are gated by `server.js:225` and `server.js:246`. There is no Next.js metadata API, React hydration or separate production build here.

## Core public content routes

All routes below are intended indexable in source unless a condition is stated. Sitemap presence describes generated sitemap logic, not Google processing. Phase 4–6 now conditionally excludes every empty category and includes special cakes when it has active products; see PHASES-4-6.md for the current policy.

| Route | Family and purpose | Rendering/source | Sitemap and condition |
| --- | --- | --- | --- |
| `/` | Official brand homepage and featured items | `index.html` + catalogue renderer | Included |
| `/menu.html` | Complete commercial catalogue | `menu.html` + active products | Included |
| `/menu.html?lang=ar` | Arabic catalogue equivalent | Arabic fields + renderer localization | Included; own canonical and reciprocal en-QA/ar-QA/x-default |
| `/navigation/Arabic_sweets.html` | Arabic sweets category | Category grid | Included |
| `/navigation/cakes.html` | Cakes category | Category grid | Included |
| `/navigation/oriental_sweets.html` | Oriental sweets category | Category grid | Excluded with noindex while empty; zero local active products in this category |
| `/navigation/savories.html` | Savouries category | Category grid | Included |
| `/baklava-qatar.html` | Product selection focused on baklava | `templates/baklava-main.html` + matching active rows | Included only with matching active stock; otherwise 200 useful empty page with noindex |
| `/luqaimat-qatar.html` | Product selection focused on luqaimat | `templates/luqaimat-main.html` + matching active rows | Included only with matching active stock; otherwise 200 useful empty page with noindex |
| `/locations/al-aziziya.html` | Salwa Road branch, contact and directions | Branch HTML | Included |
| `/locations/al-wakrah.html` | Al Wakrah branch, contact and directions | Branch HTML | Included |
| `/locations/al-kharaitiyat.html` | Al Kharaitiyat branch, contact and directions | Branch HTML | Included |
| `/about.html` | Business identity | Static HTML | Included |
| `/contact.html` | All branches and contact paths | Static HTML | Included |
| `/delivery.html` | Delivery and ordering information | Static HTML | Included |
| `/catering.html` | Dessert catering enquiries | Static HTML | Included |
| `/corporate-gifting.html` | Business gifting enquiries | Static HTML | Included |
| `/ramadan-eid.html` | Seasonal gifting information | Static HTML | Included |
| `/faq.html` | Ordering questions | Static HTML | Included |
| `/blog` | Article directory | `server.js:135`, `blog.html`, posts | Included |
| `/blog/history-of-luqaimat` | Meaning and cultural context | First record in `posts.json` | Included from current published records |
| `/blog/best-arabic-sweets-gifting` | Planning gift orders | Second record in `posts.json` | Included from current published records |
| `/privacy.html` | Privacy information | Static HTML | Included |
| `/terms.html` | Ordering terms | Static HTML | Included |

`/navigation/special_cakes.html` is also reachable through the category route and static allowlist. Phase 4–6 applies the same inventory policy as other categories: active matching records enable indexability and sitemap inclusion; no active records produce a useful 200 page with noindex and sitemap exclusion. No special-cakes rows exist in the local snapshot. Production inventory and any intended permanent retirement are NOT VERIFIED. No speculative retirement redirect was added.

## Dynamic products and local inventory

`productPath()` at `catalogue-seo.js:47` builds `/menu/<name-slug>-<id>`. The numeric ID locates the product. An old or different slug for an active ID redirects with 301 to the current name-derived URL, retaining the query string. Inactive or nonexistent IDs fall through to the standard 404 response. Database failure produces 503, Retry-After and noindex. Every active row is appended to the runtime sitemap.

The read-only local database has the following ten active records. It is a development snapshot and may differ materially from production. Live product count and availability are NOT VERIFIED.

| ID | Local product URL | Category | Observation |
| --- | --- | --- | --- |
| 17 | `/menu/cake-crunchy-choclate-17` | cakes | Existing spelling preserved |
| 20 | `/menu/mini-sandwich-20` | savories | Item detail |
| 36 | `/menu/variant-test-cake-36` | cakes | Test-like record; owner review required |
| 37 | `/menu/variant-test-cake-37` | cakes | Same visible name/title as ID36; distinct ID |
| 38 | `/menu/hot-cheese-kunafa-38` | arabic_sweets | Item detail |
| 39 | `/menu/pistachio-baklava-1kg-box-39` | arabic_sweets | Only matching active baklava row locally |
| 40 | `/menu/date-maamoul-12-pcs-40` | arabic_sweets | Item detail |
| 41 | `/menu/basbousa-slice-41` | arabic_sweets | Local ID41 differs from a previously retrieved production luqaimat item |
| 42 | `/menu/zaatar-manakeesh-42` | savories | Item detail |
| 43 | `/menu/spinach-fatayer-dozen-43` | savories | Item detail |

Expected runtime sitemap against this snapshot contains 32 unique content destinations — 18 base non-article URLs, two article URLs, Arabic menu, baklava collection and ten products. Luqaimat is absent from the sitemap with this inventory. This is a source-derived expected count, not a fresh network fetch or live index count. The 35-route content inventory includes the empty noindex luqaimat destination and the separately reachable special-cakes page.

## Legacy aliases and host handling

| Source | Intended response/destination | Source locator |
| --- | --- | --- |
| `/index.html` | 301 → `/` | `server.js:72` |
| `/blog.html` | 301 → `/blog` | Same alias map |
| `/blog/history-of-luqaimat.html` | 301 → `/blog/history-of-luqaimat` | Same alias map |
| `/blog/best-arabic-sweets-gifting.html` | 301 → `/blog/best-arabic-sweets-gifting` | Same alias map |
| `/navigation/customized_cakes.html` | 301 → `/navigation/cakes.html` | Same alias map |
| `/navigation/special.html` | 301 → `/menu.html` | Same alias map |
| Production HTTP or non-www host | 301 → HTTPS www plus resolved alias in one step | `server.js:68`; active only for Render or NODE_ENV=production |
| Unknown blog slug | Explicit 404 | `server.js:174` |
| Unknown route/file | Express final-handler 404 after allowlist fallthrough | End of middleware chain |

Alias redirects preserve query strings. Static legacy files still exist, but handlers run before static serving. Protocol handling considers X-Forwarded-Proto; real proxy configuration and production redirect chains need verification. No explicit 410 lifecycle is implemented. Current temporary versus permanent product removal policy is NOT VERIFIED.

## Language, search and faceted URL behavior

The English and Arabic menu URLs are the only distinct language equivalents implemented with reciprocal alternates. `?lang=en` on the menu canonicalizes to `/menu.html`. Other pages can change browser UI language using `script.js` and localStorage, but do not have complete separately indexable Arabic equivalents. Product `?lang=ar` preserves UI preference while its canonical remains the language-neutral product URL. Do not describe that as a fully localized product page.

Menu `?q=<search>` is a browser search state and receives noindex/follow from `catalogue-seo.js:243`, with canonical pointing to the appropriate menu language. Tracking parameters retain the clean page canonical. `#product-<id>` fragments point to catalogue elements and do not represent independent HTTP pages. Category filtering and size choices are client interactions. No paginated catalogue or independently crawlable variant offer URLs are implemented. Consequently no pagination, next/prev or variant URL indexing claims should be made.

## Public utility routes with intentional noindex

| Route | Purpose/access | Index directive |
| --- | --- | --- |
| `/login.html` | Login and registration UI | X-Robots-Tag noindex/follow |
| `/account.html` | Account UI | X-Robots-Tag noindex/follow |
| `/checkout.html` | Delivery/order submission | X-Robots-Tag noindex/follow |
| `/thankyou.html` | Order acknowledgement | X-Robots-Tag noindex/follow |
| `/navigation/cart.html` | Customer cart | X-Robots-Tag noindex/follow |
| `/admin.html` | Admin session required; otherwise login redirect | X-Robots-Tag noindex/follow |

These directives come from `server.js:97`. Their exclusion is intentional. They do not belong in the content sitemap. The match also adds noindex to `/admin`, but no separate successful `/admin` page handler is declared.

## API, assets and private-file boundaries

All `/api/` URLs receive noindex/follow and are disallowed by `robots.txt:3`. They support functionality rather than search landing pages.

- Auth endpoints at `server.js:467` onward cover register/login/logout/me, identity verification, reset, profile and password update.
- Catalogue endpoints at `server.js:617` onward cover public products, protected admin products and product mutations.
- Order endpoints at `server.js:794` onward cover submission, status, account history and protected administration.
- Showcase endpoints at `server.js:903` onward cover public content and protected management/uploads.
- `/api/maps/config` and `/data/qatar-areas.json` support delivery maps. `/vendor/maplibre/:file` only exposes the four named browser distribution assets in `server.js:239`.
- Public image, audio and video paths are limited by the static allowlist. Uploaded `/images/products` and `/images/showcase` have separate mounts. CSS and browser JS are explicitly listed at `server.js:225`.
- `/robots.txt`, `/sitemap.xml` and `/llms.txt` are discovery resources. `/sitemap.xml` is generated before static serving and returns 503 on database or article-record failure.
- Server code, SQLite files, exports under `catharei/`, docs, test artifacts and dependency files are outside the public allowlist. They are not SEO pages and must stay private.

## Missing or incomplete user intents

| Intent/evidence | Current coverage | Decision |
| --- | --- | --- |
| Baklava purchase, 340 impressions for “baklava near me” | New inventory-driven collection plus product details and branch links | Improve verified product facts and monitor query-to-page evidence; no location clones |
| Luqaimat ordering versus explanation | Dedicated collection and separate article | Preserve distinct intents; validate live availability before interpreting the local empty state |
| Arabic branded local searches, including كتري الخريطيات | Branch pages have some Arabic content; full Arabic equivalents absent | Professionally review complete branch translations before publishing alternate URLs |
| Ingredients, allergens, servings and timing | Incomplete item descriptions | Enrich actual products using kitchen records; no generic page can substitute for item accuracy |
| Reviews/photos queries | Product imagery and external profiles exist | Obtain authentic reviews and usage permission before adding testimonials or review schema |
| Special/custom cakes | General cake category and a legacy special-cakes destination | Confirm real customization offer, inventory and customer task before publishing another category |
| Branch access, pickup and accurate hours | Branch pages and directions exist | Confirm facts within existing pages rather than create another branch directory |

Page-to-query assignments require query-by-page data. The supplied export cannot prove cannibalization, crawl depth, orphan status or a declining page. Navigation/link checking and Google index inspection remain separate validation tasks.
