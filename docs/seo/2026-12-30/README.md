# CATHAREi Qatar · Release review · 30 December 2026

**Code-only release candidate validated locally.** The release check passed against all 72 public products. The database bundled with this development checkout has only 10 active records and must stay out of the deployment. No customer data, live settings or external accounts were changed. Nothing has been published. The base version is 37b1992. The unrelated screenshot was left alone.

The [catalogue validation](catalogue-validation.md) compares public and development data. The [redirect review](redirect-review.md) covers the 32 historical performance URLs outside the current sitemap. [Release checks](release-check.json) and [browser results](release-browser.csv) record the latest local run.

## Commercial priorities

1. Make the buying path usable in Arabic. The public Arabic menu linked titles to English product URLs. Local title links, related products, cart controls and menu returns now retain Arabic. English product URLs remain canonical. Missing product translations fall back to the supplied text.
2. Turn discovery into useful visits. Updated the luqaimat guide, blog introduction, branch introductions, cake and sweets guidance and baklava collection. Kept high-performing homepage and menu titles. Removed the “T” placeholder from customer-facing product descriptions and markup without editing the database.
3. Measure service interest. Catering and corporate gift calls retain one click event with service context. Email clicks get a separate event. No tags were published. The menu now preloads the displayed background, and category cards reserve image space before enhancement.

## Before publication

1. Confirm the intended deployment target, its mounted persistent data location and a recent restorable backup. The release must keep the existing database, sessions and uploaded images. No copy of the production database is needed.
2. Check the [owner sheet](OWNER.md) for branch phone numbers, spelling, pickup wording, Arabic names and the Baklava fallback. Send corrections or approve the conservative copy. Pack facts, official hours and pin changes can wait if left unclaimed.
3. Authorize a code-only deployment separately when ready. Confirm staging or target runtime support for the project's existing Sharp installation. Check real product photos and language transitions on the intended host.

Search Console URL examples, matched exports and analytics evidence will help the next review. They are not required to ship these local fixes.

## Evidence and handoff

- [Evidence ledger, technical checks and backlog](EVIDENCE.md) · [HTTP matrix](responses.csv) · [96 sitemap destinations](sitemap.csv)
- [Page copy comparison](copy.csv) · [Keyword mapping](keywords.csv) · [Page opportunities](opportunities.csv) · [Local SEO and calendar](CONTENT.md)
- [Tests and release procedure](QA.md) · [Browser observations](browser.csv) · [Measurement worksheet](measurement.csv)

December 1–28 had 514 clicks from 21,371 impressions versus 397 from 13,161 during November 3–30. Visibility increased faster than clicks. The export cannot isolate causes or establish a November release effect.
