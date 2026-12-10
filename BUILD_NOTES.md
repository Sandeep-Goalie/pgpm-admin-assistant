# Build notes: PGPM Admin Assistant

**Updated 10 Dec 2026. Group B-5, PGPM Batch 22. Synthetic student concept, not an official institutional system.**

Built: React 18, TypeScript, Vite, Tailwind, HashRouter, Fuse.js and date-fns. All requested routes, plus a leave-status route and separate mobile prototype entry, work locally. Desktop uses a navigation rail and two-column My Day; mobile has bottom navigation, a Now / Next session and stacked attendance. Includes three personas, six courses, reproducible seeded JSON, freshness/completeness, configurable example attendance rules, period filters, session details, query preview/copy/download/demo status, leave drafts and demo submission/status, local search, 14 source articles, directory, updates, settings, About and Before vs after. Helper is optional, local and source-based, with no LLM or service calls.

Validation: production TypeScript/Vite build passes. Vitest: 12 tests pass, including attendance arithmetic and guardrails. The helper test set returns the expected source for 20/20 in-scope questions and correct handoff for 10/10 unsupported questions. Playwright: 30 desktop/mobile tests pass, including no external runtime requests or write-back, query persistence, pilot CSV, keyboard session dismissal, continuous search and overflow at 360, 390 and 412 pixels. Lighthouse mobile production-build scores: Performance 99, Accessibility 100, Best Practices 96. These are engineering checks on a local build, not pilot or real-world impact results. They do not establish full WCAG conformance.

Report assets: 24 PNG screenshots in `screenshots/`, captured at 1440×900 or 390×844 with the demo banner; full-page captures retain long content. A WebM recording demonstrates the gap-to-query flow. Caption: “Prototype screen (synthetic demo data)”. Lighthouse HTML and JSON are in `audits/`.

Pilot instruments: six facilitator-confirmed tasks, local time on task, ten SUS items, two repeat ease ratings, biggest-problem question and CSV export. No personal details, external transmission or measured improvement claims. Participant codes are validated as P01-style codes. Completion is not automatically inferred; times include navigation and pauses. No actual pilot has been run.

Simplifications: default local retrieval only; no optional LLM adapter or PWA. Future query stages have explicitly illustrative timestamps and remain unactioned. Leave requests are local drafts or demo submissions with illustrative approval steps; no real submission or approval occurs. File contents are never read; only the attachment filename is retained. All counting rules, leave types and service expectations are synthetic placeholders. Marked-record percentages can be incomplete when held sessions are unrecorded, so the gap is displayed separately. No staff modules are built.

Portal assumptions: the report and prompt are the sources for the observed journeys. No live portal was visited during this build. Salesforce platform identity and current leave types were not independently verified. The prototype is an independent visual concept and does not copy portal branding. Programme Office ownership, approved policy content and actual service expectations must be validated before a real pilot.

Deployment: public source repository is https://github.com/Sandeep-Goalie/pgpm-admin-assistant. The included workflow builds, tests and publishes static `dist/` to https://sandeep-goalie.github.io/pgpm-admin-assistant/. The GitHub Actions deployment status is the source of truth for publication. An alternative private Sites project was reserved but remains unpublished; automatic review rejected making that separate Site public, so delivery uses the selected GitHub destination.

Design update: purple-and-orange screenshot reference, attendance doughnut charts, persistent header theme toggle, disabled query controls for Present records, and explained review statuses. Mobile prototype: https://sandeep-goalie.github.io/pgpm-admin-assistant/mobile.html. The mobile entry shows a phone frame on desktop and fills the screen on phones; it is a web prototype, not a native application.

WiseNet access update: explicit user-initiated external sign-in link added to My Day and the directory. Destination: https://wisenet.spjimr.org/login/index.php. New tab, no referrer, no credential handling or automated integration.

Classroom update: all synthetic sessions now use C2-11, C3-10, C3-07, Dome-1 or Dome-2, as requested. Timetable, session details, search and screenshots derive from the same seeded dataset.

Chat usability update: removed the redundant mode selector and fixed the composer inside a bounded chat layout. Conversation scrolling is independent of the page. Verified input visibility before sending, after long conversations, at a 600-pixel-high desktop viewport and above mobile bottom navigation.
