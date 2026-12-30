# CATHAREi pre-deployment confirmation

## What I need for a code-only release

- **Target and data safety.** Confirm the intended service and branch, the persistent volume and a recent restorable backup. The application defaults to /opt/render/project/src/data on Render unless DATA_DIR overrides it. Verify that this is the existing store with the live products, sessions, orders and uploads. Do not send a database, secrets or credentials.
- **Approval or corrections for the text below.** If pack specifics are unavailable, the current version safely points customers to the branch for details. If the branch name, number or pickup wording is wrong, supply the corrected public facts before release.
- **Deployment authorization.** Nothing has been deployed. The patch is already reflected in the working tree. It is intended only for applying to a separate clean 37b1992 checkout. Avoid applying it twice.

## Customer-facing copy to review

The draft uses **كاثاري** for CATHAREi. Confirm the official spelling. The following are the current posted numbers and location descriptions.

| Branch | Arabic label | Contact | Check |
|---|---|---|---|
| Salwa Road / Al Aziziya | العزيزية، طريق سلوى | +974 5094 2255 | Building 384, Street 340. Verify the entrance |
| Al Wakrah | الوكرة | +974 4007 5555 | What does 720 refer to? The page asks visitors to call about pickup |
| Al Kharaitiyat | الخريطيات | +974 5539 2255 | Confirm street and building if available, and the correct public entrance |

[Baklava #9](https://www.catharei.com/menu/baklava-9) currently lists QAR 95. The local update preserves the price and suppresses the one-letter description. The English detail page says “Ask your branch about pack weight, number of pieces and allergens before ordering.” The Arabic wording is “اسأل الفرع عن وزن العبوة وعدد القطع ومسببات الحساسية قبل الطلب.”

For a specific description, send the confirmed pack weight, piece count if fixed, packaging, ingredients and verified allergen guidance. Until then the text makes no claims about those facts. The price and availability remain controlled by the store.

## Helpful for follow-up, independent of this release

1. In Search Console, open the Page indexing report, select each issue and export the example URLs separately. Prioritize both soft 404s and the nine discovered pages. Include the two noindex examples and any unexpected canonical or redirect cases. For key URLs include the last crawl and Google-selected canonical from URL Inspection.
2. Send manager-approved normal and holiday hours, exact map pins and genuine profile or review links to update [the branch sheet](CONTENT.md). No listing was edited.
3. For measurement, provide a redacted GA4 DebugView or Tag Assistant trace after release and matched GSC comparison exports as specified in [the evidence file](EVIDENCE.md). No personal details or login codes are needed.
4. If you control the hosting layer, check whether HTTP apex traffic can go directly to the HTTPS www host while retaining paths and parameters. The Express code already handles combinations it receives.
