# PLURAL — Build progress

> **Current phase:** Phase 8 — Testing, Accessibility and Reliability  
> **Working branch:** `redesign/student-experience`  
> **Roadmap:** See the phase overview in [README.md](README.md).

PLURAL is developed in focused, reviewable increments. A phase is not considered complete
because a screen exists: its intended behavior, tests, limitations and evidence must be reviewed.

## Roadmap status

| Phase | Focus | State | Notes |
| --- | --- | --- | --- |
| 0 | Project foundation and architecture handover | ✅ Closed | Accepted limitations recorded in `docs/phase-0-foundation-audit.md`. |
| 1 | Foundation, onboarding and learner identity | ✅ Implemented | Pseudonymous learner identity; not secure account authentication. |
| 2 | UNDERSTAND — multimodal learning engine | ✅ Implemented | Complete server-backed electricity lesson journey; other subject content has narrower/demo scope. |
| 3 | Assessment and learning records | ✅ Implemented | Server-recorded attempts, progress evidence and deterministic event ordering. |
| 4 | ADAPT — adaptive learning intelligence | ✅ Implemented | BKT estimates and transparent rule-based interventions; not diagnosis. |
| 5 | EXPRESS — accessible responses | ✅ Implemented | Keyboard selection and optional, confirmed browser speech input. |
| 6 | Adaptive-learning experimentation | 🟡 Prepared | Synthetic BKT evaluation exists. Adaption dataset prepared; no estimate or paid run performed. |
| 7 | Unified learning experience and Pip | ✅ Implemented | Contextual companion, explicit narration controls and accessibility preferences. |
| 8 | Testing, accessibility and reliability | 🟡 In progress | Automated regression coverage and accessibility/reliability audit underway. |
| 9 | Deployment and production verification | ⏳ Upcoming | Requires hosted backend, correct frontend API configuration and live journey checks. |
| 10 | Documentation and competition submission | ⏳ Upcoming | Final evidence, demo assets and submission review. |

## Recent Phase 8 work

- Added learner display-name boundary tests: whitespace is trimmed, blank values normalize to
  `null`, and values over the 80-character limit are rejected.
- Added a regression test that unsupported assessment response modes are rejected without
  creating learning evidence.
- Added an explicitly completed-labs section to **My Learning**. Completion remains a
  learner-controlled, browser-local checklist and is not represented as server-assessed mastery.
- Improved expanded/collapsed state semantics for guided topics and Pip help disclosures.
- Preserved explicit learner action for lab narration; opening a lab does not autoplay narration.
- Removed automatic speech from practice questions, adaptive interventions and follow-up prompts; each now has an explicit read-aloud action.
- Added cancellable voice-answer capture with a visible stop control and cleanup when the practice journey unmounts. Spoken text remains a draft until the learner selects a matching answer.
- Added keyboard focus containment to onboarding and moves focus to the first preference option when entering step two.
- Guarded browser storage reads and writes so unavailable local storage falls back safely instead of throwing during learner setup. Persistence is still unavailable when the browser blocks storage.
- Added a skip-to-main-content link that precedes the navigation rail and moves focus to the main landmark.
- Pip's Voice and Chimes toggle labels now include their visible text ("Voice On", "Chimes On"), fixing Label in Name.
- Replaced the Pip companion `h3` with a paragraph to remove the skipped heading level.
- Pressing Enter in the onboarding name field now advances to step 2, and the name field shows a keyboard focus ring.
- Added `public/favicon.svg` and `public/robots.txt`, and linked the favicon in `index.html`.
- Recorded the 13 December 2026 local browser verification (56 backend tests, lint, build, onboarding, electricity journey, lab sliders, reduced motion, high contrast, responsive layout, Lighthouse Home: accessibility 1.0, best practices 1.0, SEO 1.0). Manual screen-reader, Shift+Tab containment, microphone-permission and physical-device checks remain outstanding.

## Latest automated verification

GitHub Actions CI completed successfully for the recent Phase 8 commits:

| Change | CI run | Result |
| --- | ---: | --- |
| Assessment response-mode validation test | 49068928471 | ✅ Success |
| Completed labs in My Learning | 49068974274 | ✅ Success |
| Guided-topic disclosure state | 49069023900 | ✅ Success |
| Disclosure semantics alignment | 49069043550 | ✅ Success |
| Pip help disclosure state | 49069047471 | ✅ Success |

The repository CI workflow runs backend tests and frontend checks (TypeScript/lint and production
build). These results do **not** establish browser, screen-reader, mobile-device or live-production
verification.

## Evaluation and integrity notes

- BKT parameters are demonstration priors, not values learned from disabled students.
- Synthetic BKT simulation results are synthetic and do not establish real-world learning gains.
- The Adaption dataset contains 10 prepared examples across five electricity concepts. No estimate
  has been requested and no credits have been spent; do not initiate a paid run without explicit
  approval.
- Browser speech recognition depends on browser support and user permission. Written keyboard
  response remains available.
- Pseudonymous browser identity is not secure authentication or account recovery.
- Lab completion, bookmarks and subject/topic summaries are browser-local. They are separate from
  server-recorded assessment evidence and BKT mastery.
- The live frontend deployment does not provide a complete learner journey until a backend is
  hosted and the deployed frontend is configured to use it.
- No WCAG conformance or real learner outcome claim is made without the corresponding verification.

## Phase 8 exit criteria

- [ ] Finish the code-level reliability and accessibility audit.
- [ ] Manually verify onboarding focus behavior, speech-recognition permissions/cancellation, interactive lab controls, reduced motion and responsive layouts in supported browsers and assistive technologies.
- [ ] Ensure meaningful automated regression tests cover critical server behavior.
- [ ] Run and pass the complete backend and frontend CI checks after the final Phase 8 changes.
- [ ] Record browser verification gaps explicitly; do not claim checks that were not performed.

## Remaining phases

- **Phase 9 — Deployment and Production Verification:** provision/verify backend hosting, database,
  frontend environment configuration, CORS, health checks and the complete live learner journey.
- **Phase 10 — Documentation and Competition Submission:** finalize the demo script, screenshots,
  evidence, known limitations and submission checklist after production decisions are settled.
