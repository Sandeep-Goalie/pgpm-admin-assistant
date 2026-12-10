# PGPM Admin Assistant

Independent clickable student consulting prototype, Group B-5, PGPM Batch 22. **Synthetic demo data only. Not an official SPJIMR system.** No institutional system is connected.

Public demo: [PGPM Admin Assistant](https://sandeep-goalie.github.io/pgpm-admin-assistant/). Source: [GitHub repository](https://github.com/Sandeep-Goalie/pgpm-admin-assistant). Deployment status: repository Actions tab.

Mobile prototype: [Open phone interface](https://sandeep-goalie.github.io/pgpm-admin-assistant/mobile.html). This is an interactive web prototype, with a phone frame on desktop and an edge-to-edge interface on phones. It uses the same local demo data and preferences as the main app.

## Run locally

Requires Node.js 22 or later and npm.

```sh
npm ci
npm run generate
npm run dev
```

Open the printed local URL. All routes use hash routing, so static hosting needs no rewrite rules. Scripts explicitly invoke Node entry points to support the ampersand in the original Windows workspace path.

```sh
npm run build
npm test
node node_modules/@playwright/test/cli.js install chromium
npm run test:e2e
npm run screenshots
npm run audit
```

`npm run build` checks TypeScript and generates static `dist/`. The seeded generator (seed 2205) regenerates the committed JSON in `src/data`. The demo date is fixed at 10 Dec 2026; times are IST. Install dependencies once before running commands. No backend or API keys are required.

## What is included

My Day combines all six courses with today's sessions, freshness and completeness. Course details show a full state legend and session query actions. Attendance filters recalculate the counts for the exact displayed range. Timetable supports day, week and month plus session details. Search covers screens, courses, sessions, source articles and directory entries. Queries support preview, copy, text download and a local demo reference. Leave forms save local drafts and support a demo submission with a persistent reference and illustrative review timeline. Nothing is sent or approved. Updates have local read states. Settings switch personas, alerts, optional helper, light/dark theme and text size. The header has a persistent moon/sun theme toggle on desktop and mobile. The purple-and-orange design follows the supplied teammate screenshots. Attendance doughnut charts retain numeric counts and source context. Session query actions are disabled for records marked Present. Provisional and final review labels include explanations.

The optional helper uses local retrieval and deterministic extracts, with citations and staff handoff. It has no external LLM mode. Its personal-record answers summarise synthetic records, never infer causes or decide attendance.

Pilot mode is off by default. The facilitator starts and confirms each of six tasks, then administers the ten standard SUS items and repeat ease questions. Times include navigation and persist in this browser. CSV export is local. Completion is self/facilitator reported, not automatically inferred. No personal details should be entered. Instruments and engineering test rates are not pilot findings.

## Change the example threshold

Edit `src/data/config.json`: `attendanceThresholdPercent`, `warningBandPercent` and `countedStates`. Rebuild. UI labels interpolate this configuration. Change the generator's config if you want this change retained after `npm run generate`. Every displayed threshold is an example, not institutional policy.

Percentage = counted marked records / all marked held-session records. The example counts present, late and sanctioned leave as attended. Unmarked, scheduled and Class Not Conducted sessions are excluded. No held sessions or no marked records yields null, never a misleading zero. The gap flag remains independent of the percentage. Recovery sessions use `ceil((threshold * recorded - attended) / (1 - threshold))`, bounded at zero. This assumes all further sessions are held, attended and marked; it is not an attendance decision.

## Free deployment

Default: create a GitHub repository for this folder, push to `main`, and select **Settings > Pages > Source > GitHub Actions**. The included workflow builds, tests and publishes `dist/` through GitHub Pages. It also uploads screenshots and the Playwright report. Repository creation/account selection is separate from the source build.

Alternative Netlify: import the repository, build command `npm run build`, publish directory `dist`. Alternative Vercel: import as Vite, build command `npm run build`, output directory `dist`. No environment variables. No real portal URLs are needed.

See BUILD_NOTES.md for the actual verified deployment status. No live URL is claimed until publication succeeds.

## Guardrails

1. Synthetic names, courses and attendance only; no scraping or institutional logins.
2. Persistent prototype notice on every route, including screenshots.
3. No external writes. Demo submission sends nothing and changes no attendance.
4. Query drafts end with the exact staff-review disclaimer.
5. Threshold, warning band, counting rules, leave types and turnaround times are examples.
6. Helper answers require local source content; unsupported questions hand off.
7. No API keys, external AI, trackers, analytics or cookies. Static assets load from the host; no runtime service calls.
8. Local storage only for preferences, synthetic drafts and pilot responses. Attachment contents are never read.
9. About maps the concept to Govern, Map, Measure and Manage. This is not certification or a legal compliance assessment.
10. Dates use an unambiguous month name and times are IST. No em dashes in UI copy.

## What is not built

No actual attendance correction, leave submission, staff queue, identity system, institutional approval, integration, external LLM, Reconciliation Copilot or Bottleneck Radar. Current leave policy was not supplied, so no leave type is represented as institutionally verified. Future timeline steps are explicitly illustrative and not presented as completed.

## Tests and report assets

Vitest covers arithmetic, missing sessions, configurable counting and threshold, date filters, source matching and handoffs. `tests/assistant-testset.json` contains 20 in-scope questions and 10 unsupported ones. A separate live-browser check observes network requests and verifies no external calls or write-back across the app screens. Source/built-string scans reject em dashes and application network clients.

Playwright also verifies theme persistence, the Present query rule, local leave submission and the separate mobile prototype. Playwright runs the core flows on 1440×900 and 390×844, plus overflow checks at 360, 390 and 412 pixels and text zoom. Screenshots are stored in `screenshots/`, with the demo banner visible. Caption: **Prototype screen (synthetic demo data)**. Full-page captures preserve longer forms and policy pages. Audit results are stored under `audits/` when `npm run audit` succeeds. See BUILD_NOTES.md for measured results and remaining limitations.

WiseNet access: My Day quick actions and Where things live include an explicit external link to https://ekosh.spjimr.org/login/index.php. The destination opens in a new tab with no referrer. No credentials or course content are collected by this prototype, and no external requests occur until the student chooses the link. SPJIMR identifies eKOSH as WiseNet in its mandatory disclosures. Other directory destinations remain demo placeholders.

Chat helper: one conversation automatically handles navigation, policy answers and attendance-query drafting. There is no mode selector. The message composer remains visible at the bottom of the desktop drawer and mobile page; only the conversation scrolls, and new replies scroll into view.
