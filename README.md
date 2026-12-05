# SF Tree Removal

Astro site for South Florida tree removal planning: free cost estimates and
permit guidance, followed by an optional project request.

## Run locally

Node.js >=22.23.4 is required. With nvm:

```sh
nvm install
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

`npm ci` and `npm run dev` are also supported. Keep both lockfiles in sync when
changing dependencies. Production output: `pnpm build` → `dist/`.

## Main routes

- `/tree-removal-cost-calculator/`: instant planning range; no contact gate.
- `/permit-checker/`: existing city/property/tree guidance and official sources.
- `/contact-us/`: optional project request.
- `/methodology/`: pricing sources, assumptions, worked example and exclusions.
- `/areas/`: retained city and county guides.
- `/for-pros/`: manually reviewed professional interest, with no paid commitment.

## Cost model and lead flow

`src/lib/tree-cost.ts` owns the budget bands and factors. These are editorial
planning assumptions informed by published regional guides, not a database of
completed jobs or live quotes. Update the methodology page with any model change.
Electrical hazards and urgent unstable trees receive no automated price.

Project context (no contact information) lives in tab session storage for up to
two hours. The calculator reveals an optional request form after the result.
Both tools pass current context to the project form; changing the request city
clears a previous city's budget and permit summary from that submission.

Forms use the existing WebTano lead endpoint and `data-lead-ignore` to avoid
collector duplicates. Tool-only forms are also ignored by the lead collector.
Tool completions emit GA4 events `cost_calculator_complete` and
`permit_checker_complete`. Existing thank-you conversion tracking remains.

Matching coverage is configured in `src/config/coverage.ts`. Tool coverage is
broader than contractor availability; do not imply a professional in every city.

## Verification

```sh
node --experimental-strip-types --test tests/tree-cost.test.mjs
pnpm build
```

Browser QA covers results, project changes, permit handoff, coverage messages,
mobile layout, and mocked failed/successful lead requests. Never send synthetic
leads to production as a test.

## Redirects and deployment

The redirect map in `astro.config.mjs` consolidates the former directory,
service index and checklist capture pages. Indexed local and informational
pages remain at their existing URLs and now point to the planning tools.
The sitemap excludes redirect sources and thank-you pages.

A build writes `dist/_redirects` with HTTP 301 rules for compatible hosts
(Cloudflare Pages and compatible hosts). On Netlify, configure forced redirects
when a source URL also has a generated HTML file, so file shadowing does not
override the HTTP redirect. Astro also generates static HTML redirect
fallbacks. On another host, import these rules into its redirect configuration
before deployment; HTML fallback redirects alone do not return HTTP 301.
Changes in this checkout are local until deployed to the existing host.
