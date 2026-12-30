# Catalogue release validation · 30 December 2026

**The release renderer passed the audit against the public catalogue.** The 10-row development database still fails its own quality check. Keep it separate from the deployed store. The public inventory can be validated without sending a database, exporting customer information or altering records.

| Evidence | Active products | Pages rendered | Indexable / in sitemap | Orphans / broken internal destinations | Findings |
|---|---:|---:|---:|---:|---|
| [Public snapshot, local code](catalogue-public.json) | 72 | 97 | 96 / 96 | 0 / 0 | Zero failures. One description warning for Baklava #9 |
| [Local SQLite fixtures](catalogue-local.json) | 10 | 35 | 32 / 32 | 0 / 0 | Duplicate title for #36 and #37, ten source data warnings |

All 72 public product IDs resolved to the exact published product URLs. No placeholder image references, missing product photos or missing enabled prices were detected in the public listing. Six products use size-specific prices without a base price. The source description of [Baklava #9](https://www.catharei.com/menu/baklava-9) remains “T”. The local renderer suppresses that text. Obtain the confirmed portion, packaging and customer-facing description from the kitchen before adding those facts.

The seven placeholder image references, the missing photo on #37, missing copy on #36 and zero base price without options on #37 belong to the local fixture snapshot. Image fallbacks preserve the warnings. Do not delete, promote, merge or sync local rows. Local #39 and public #39 identify different products.

## Repeat the release audit

Obtain both read-only files together in a fresh private temporary directory. No authentication or external write is involved. Run from the project root with project dependencies, Node and Python 3 installed.

```sh
snapshot="$(mktemp -d)"
curl --fail --silent --show-error --max-time 30 https://www.catharei.com/api/products --output "$snapshot/products.json"
curl --fail --silent --show-error --max-time 30 https://www.catharei.com/sitemap.xml --output "$snapshot/sitemap.xml"
npm run check:seo -- --catalogue "$snapshot/products.json" --sitemap "$snapshot/sitemap.xml" --output-dir "$snapshot/release"
```

Once captured, the audit itself runs offline. Use the same two input flags with `npm run audit:seo` for rendering alone. Each command requires an empty output directory or creates one in temporary storage when omitted. Keep the raw files and generated inventories outside the repository. The compact reports include snapshot fingerprints for matching runs. The checks reject partial, mismatched or duplicate product sets. If the catalogue changed during capture, fetch both files again and review discrepancies.

The plain `npm run check:seo` continues to use the local SQLite database and report the duplicate title. The snapshot option changes only the catalogue input to the rendering audit. Existing regression tests still check local fixture integrity. Inspect `CHECK-RESULTS.json` for command exits and `AUDIT-RESULTS.json` for data warnings.

These checks exercise local route handlers using public product fields. They cannot verify production storage configuration, physical stock, visual accuracy, indexing or the currently deployed code SHA. A code-only release should keep the existing production database, sessions and uploaded image storage intact. Confirm the target data directory before release.
