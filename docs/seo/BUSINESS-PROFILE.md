# Phase 1 business knowledge profile

Reviewed 16 November 2026 against the current working tree. “Source verified” means the named source contains the statement. Operational facts require owner or authoritative account confirmation where indicated. This profile describes CATHAREi, the business associated with the current Catharei-world repository and supplied Search Console export.

## Identity, offer and customers

| Requested fact | Finding | Evidence locator | Confidence or limitation |
| --- | --- | --- | --- |
| Public business name | CATHAREi Bakery & Sweets; Arabic كاثاري | `index.html:148`, `locations/al-wakrah.html:37`, `llms.txt:1` | Source verified trading brand |
| Registered company name, registration number, owner and founding date | NOT VERIFIED | No registration document supplied | Do not infer from trading name or copyright year |
| Official domain | `https://www.catharei.com` | `server.js:68`, `catalogue-seo.js:5`, homepage canonical | Source verified intended canonical host; current Google choice NOT VERIFIED |
| Business category | Bakery and sweets retailer with cakes, Arabic sweets, oriental sweets and savouries | `catalogue-seo.js:34`, `menu.html`, `about.html` | Source verified; exact Business Profile categories NOT VERIFIED |
| Core revenue activities offered | Product sales, cakes, dessert catering, corporate sweet gifting and seasonal gifting | `/menu.html`, `/catering.html`, `/corporate-gifting.html`, `/ramadan-eid.html` | Services offered are supported; revenue mix and highest-selling categories NOT VERIFIED |
| Active local catalogue | Ten active rows across cakes, Arabic sweets and savouries | Read-only `database.sqlite`, `products WHERE active = 1` | Development snapshot, not a live-stock or revenue report |
| Likely customer groups | Individual sweets/cake buyers, families and hosts, event organizers, corporate gift buyers | Product/order flow and existing catering/gifting pages | Audience inference supported by service content; demographics and customer counts NOT VERIFIED |
| Country | Qatar | Website copy, branch records and export | Source verified. Qatar generated 1,062 of 1,176 exported search clicks |
| Business languages | English and Arabic UI; translated menu and product fields | `script.js:40`, `menu-ar.js`, `catalogue-seo.js:226` | English and Arabic menu have source-rendered support; other language switching is primarily client-side |
| Main purchase journey | Menu/category → product/variant → cart → checkout with delivery location → order status | `catalogue-seo.js:86`, `navigation/cart.html`, `checkout.html`, `server.js:794` | Source verified functionality; production fulfillment and completion metrics NOT VERIFIED |
| Contact email | `info@catharei.com` | `catering.html:222`, `corporate-gifting.html:243` | Published contact, mailbox deliverability NOT VERIFIED |
| Positioning | Traditional sweets and cakes for sharing, gifting and occasions, with three branch options | Homepage, about, catering and gifting content | Describes the offer. “Best”, “finest” and superiority claims lack comparative evidence |

## Real branch records

| Branch | Published address and conflicts | Phone | Directions source | Current hours |
| --- | --- | --- | --- | --- |
| Salwa Road, Doha | Building 384, Street 340, Salwa Road, Al Waab / Al Aziziya | +974 5094 2255 | `index.html:59`, `index.html:69`; https://maps.app.goo.gl/JrVdhNaCqzmBcGeZ8 | NOT VERIFIED; current branch page asks customer to confirm |
| Al Wakrah | 720, Al Wakrah; phase 7–10 normalizes repeated public footers to this existing branch detail | +974 4007 5555 | `locations/al-wakrah.html:51`, `locations/al-wakrah.html:61`; https://maps.app.goo.gl/ahWNVCNotAK1U8L78 | NOT VERIFIED; current branch page asks customer to confirm |
| Al Kharaitiyat | Al Kharaitiyat; phase 7–10 removes the conflicting unverified street/zone wording from repeated public footers. Formal postal detail still needs confirmation | +974 5539 2255 | `locations/al-kharaitiyat.html:51`, `index.html:136`; https://maps.app.goo.gl/Ecc9mMtrrMRQBNmL8 | NOT VERIFIED; current branch page asks customer to confirm |

Branch names and telephone numbers are consistent across the inspected primary pages. Full address normalization, postal/zone details, pin precision, parking and accessibility require manager confirmation. No additional physical branch is established by this evidence.

Website schema previously listed broader service areas including Lusail, The Pearl, West Bay, Al Sadd, Al Waab and Al Rayyan in `index.html:157`. These references establish website claims. Current delivery coverage, fees, cutoff times and guaranteed arrival windows are NOT VERIFIED. Each order must use the existing branch confirmation process rather than inferred regional coverage.

## Social profiles and external business evidence

| Source | Published association | Verification boundary |
| --- | --- | --- |
| Instagram | https://www.instagram.com/catharei_bakery_sweets/ | Linked from homepage Organization.sameAs and footer, `index.html:204`; account ownership and current activity NOT VERIFIED |
| Talabat | https://www.talabat.com/qatar/catharei-bakery-and-sweets | Homepage partner link, `index.html:562`; current menu/fees NOT VERIFIED |
| Snoonu | https://snoonu.com/restaurants/catharei-bakery-and-sweets | Homepage partner link, `index.html:567`; current operational availability NOT VERIFIED |
| Rafeeq | https://www.gorafeeq.com/en/home/restaurants/catharei-bakery-1170 | Homepage partner link, `index.html:565`; current operational availability NOT VERIFIED |
| Doha Directory | Salwa Road listing displays Catharei, phone +974 5094 2255, a 4.8 rating from 26 entries and 08:00–23:00 hours | Public directory report retrieved 16 November 2026. Rating source, reviewer authenticity, hours accuracy and profile ownership NOT VERIFIED. https://www.doha.directory/catharei/i/1653 |

The directory lists Fatayer, Lotus Basbousa, Hazelnut Cake and Mix Eclair as best sellers. This is attributed third-party copy. It does not verify Catharei sales volumes or current best sellers. Its hours differ from older repository claims, reinforcing the need for an authoritative manager-supplied schedule. Directory ratings have not been promoted into site review schema.

## Trust, differentiation and proof

| Requested area | Evidence-supported conclusion | Missing evidence |
| --- | --- | --- |
| Customer reviews and testimonials | A third-party directory displays an aggregate rating | Actual review texts, dates, rating origin, purchase authenticity and reuse permission NOT VERIFIED |
| Certifications and awards | NOT VERIFIED | The earlier FAQ metadata mentioned halal certification without a supplied certificate; phase 4–6 removes that assertion |
| Case studies and original work | Current product imagery, catalogue and branch content are available | Named customer case studies, customer consent, outcomes and independent proof NOT VERIFIED |
| Scale or customer count | NOT VERIFIED | The earlier corporate-gifting page claimed thousands of families and leading organizations without supporting records; phase 4–6 removes that assertion |
| Potential competitive strengths | Three accessible branch options, an online catalogue with actual item prices, bilingual menu support, product-specific ordering and gifting/catering offerings | Comparative superiority, exclusivity, lowest prices and service guarantees NOT VERIFIED |
| Brand abbreviations and transliterations | Search export includes catharei, catharei bakery, كتري and كثري variants | Search spelling does not establish an official registered alternate name |
| Product ingredients and dietary suitability | Some descriptions mention particular fillings or ingredients | Full recipes, allergen controls, vegan/gluten-free suitability and certification NOT VERIFIED |

## Authoritative facts needed from the owner

Confirm legal/trading entity, branch address records, normal/holiday hours, delivery coverage and charges, product servings and allergens, real customization options and lead times, actual best sellers by sales, and permissions for genuine customer work. These inputs can improve existing pages without inventing authority or creating speculative locations.
