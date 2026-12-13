# Phase 0 — Foundation audit

**Branch:** `redesign/student-experience`  
**Status:** Foundation handover accepted; Phase 1 is active. The outstanding browser, asset, and accessibility checks remain explicit follow-up work and are not represented as completed.

## Verified foundation

- The imported React/Vite/TypeScript frontend passes the repository's frontend lint/type-check and production build in GitHub Actions.
- The FastAPI backend test suite passes in GitHub Actions.
- The frontend API types for learners, lessons, assessments, attempts, mastery, recommendations, intervention assignments, follow-ups, and saved progress match the corresponding Pydantic response shapes inspected in this branch.
- Backend ownership boundaries are preserved: the browser submits selected answers; the server marks them and updates BKT mastery.
- The documented core MVP is the Physics/Electricity adaptive learning journey. Biology is a demo extension; Science, Mathematics, and Chemistry are preview experiences; Teacher Workspace is illustrative.
- Learner identity bootstrap reuses a saved learner, creates a replacement only when the saved record returns HTTP 404, preserves the saved ID on transient failures, and shares an in-flight creation request across React StrictMode effect replay.
- The frontend API configuration is documented in `frontend/.env.example`: local development uses the Vite `/api` proxy, while production `VITE_API_BASE_URL` includes the `/api` prefix.

## Current CI evidence

Latest verified commit: `475b44e` — Phase 0 subject preview status clarified.

- Frontend checks: passed.
- Backend tests: passed.
- Vercel preview feedback check: passed with no unresolved feedback.

CI validates static checks, build output, and automated tests. It does not prove the complete experience works in a real browser with a running API and database. No manual production deployment has been performed.

## Integration boundaries confirmed

### Server-backed learning

The Electricity journey in Practice uses the FastAPI service for assessment questions, individual answer marking, BKT mastery updates, adaptive recommendations, intervention completion, follow-up questions, and progress retrieval. The server owns the answer key and correctness decision.

The learner UUID is stored in browser local storage and reused to reconnect to the pseudonymous backend learner record. A failed connection does not silently replace an existing learner except when the backend explicitly returns 404.

### Browser-local experience data

The imported subject labs, bookmarks, topic/lab completion, notes, and general journey-completion indicators are stored in browser local storage. These are useful interactive demo experiences, but they are not yet part of the backend learner record and do not contribute to server-side BKT mastery.

The Progress view intentionally shows two different kinds of information:
- Server-backed Electricity evidence: mastery estimates, answer events, and adaptive activities.
- Browser-local exploration state: visited worlds, completed sample labs/topics, bookmarks, and notes.

The demo learner presets and Teacher Workspace snapshots are illustrative UI state, not separate authenticated learner accounts or live teacher analytics.

### Accessibility preferences

The imported frontend persists its full accessibility preference object in browser local storage and applies global document classes for theme, text scale, dyslexia spacing, high-contrast outlines, reduced motion, and keyboard-first focus. Audio voice, captions, and transcript behaviours are applied by the components that consume those settings. The Short Learning Segments preference is currently only stored and displayed; no corresponding learning-segment behaviour was found in the imported components, so it must be treated as inactive until implemented. These preferences are not synchronized to the backend learner profile.

The backend learner profile supports only `text_scale`, `high_contrast`, `reduced_motion`, `read_aloud`, `preferred_explanation`, and `response_mode`. The imported frontend does not yet synchronize its accessibility settings with that backend profile. Several UI preferences are frontend-only; each must be tested for actual effect before being described as universally supported. This synchronization and full accessibility verification belong to the planned implementation work, not to an assumed existing capability.

## Browser feedback and remediation in progress

The first local walkthrough exposed three usability gaps in the Electricity journey: question audio required a manual read-aloud action, the learner was not clearly guided from an intervention to its follow-up, and selecting an answer did not itself submit evidence because a separate check button was required.

The current remediation batch:
- Submits an Electricity answer immediately when an option is selected; the backend remains responsible for correctness and BKT updates.
- Attempts automatic speech for the first Electricity question, subsequent unanswered questions, and assigned intervention narration when read-aloud is enabled. Browser autoplay restrictions may still require an initial user gesture; a notice explains that limitation.
- Starts subject overview narration when entering a subject and starts a topic narration when its topic is expanded, when read-aloud is enabled.
- Clarifies that answer submissions are saved automatically, while an intervention is only complete after the learner completes it and its follow-up becomes available.

The learner's report that the Progress view appeared empty is not yet fully explained. The Progress view reads server-side evidence; local demo interactions do not populate that server record. Retest it after submitting an Electricity answer with this automatic-submit flow. Do not treat opening a topic, playing audio, bookmarking, or visiting a lab as proof of concept mastery.

## Remaining Phase 0 gaps

1. **Runtime journey not yet verified on the imported frontend.** Verify learner bootstrap, loading the Electricity assessment, submitting answers, server feedback/BKT update, recommendation, intervention completion, follow-up submission, and saved progress after refresh.
2. **Subject imagery depends on external URLs.** Subject-world illustrations and the default learner avatar use Google-hosted URLs rather than repository-managed assets. A resilient image component provides labelled fallbacks, but this does not guarantee the intended artwork appears. Replace with committed, licensed assets or approved first-party assets once the source artwork is confirmed.
3. **Pip artwork decision remains open.** The imported frontend uses an inline SVG character with state-specific expressions/motion, speech, captions, and controls. It does not use the original Stitch mascot artwork. Confirm the intended final character before further mascot polish.
4. **Accessibility behaviour needs browser verification.** Global class application is present for theme, text scaling, spacing, contrast, motion, and keyboard focus. Voice and transcript options are consumed in relevant components. The Short Learning Segments option currently has no observed effect and should be removed or implemented in Phase 1. The full set of active behaviours still needs browser verification.
5. **Subject learning scope must remain explicit.** Only the Electricity assessment and adaptive learning record are currently backend-powered. Other subject labs are local interactions and the additional subject catalogues are previews or demo extensions.
6. **Learner identity is pseudonymous, not authenticated.** The UUID is a bearer identifier; there is no login or account recovery. Keep the demo data non-sensitive and do not describe this as production-grade account security.

## Phase 1 entry criteria

Do not start Phase 1 until:
- The local browser journey listed above has been exercised against the backend and persisted database.
- Image sources and the Pip artwork decision are resolved or explicitly accepted as MVP limitations.
- Accessibility controls have been checked in the running imported frontend, with inactive/partial settings identified honestly.
- The frontend/backend integration boundaries and remaining work are accepted as the Phase 1 starting point.

## Out of scope for this audit

No production deployment has been performed. Deployment remains deferred to the final release phase. This audit does not claim formal WCAG conformance, screen-reader validation, learner outcomes, or production security.


## Phase 0 exit decision — 12 December 2026

Phase 0 is closed as an implementation and architecture handover so the team can proceed into the learner-facing foundation work. This is **not** a claim that every runtime or accessibility check is complete.

Accepted constraints carried into Phase 1:
- Local browser retesting of the current imported frontend against the backend remains required.
- Subject imagery still includes externally hosted sources; Pip remains an inline SVG pending an approved final artwork decision.
- Accessibility controls require browser-level verification; any setting without a demonstrated effect must remain labelled inactive or be implemented before claiming support.
- Pseudonymous browser identity is not account authentication or recovery.
- Subject labs, topics, notes, and bookmarks remain browser-local; they do not update backend BKT mastery.
- Physics/Electricity remains the only complete server-backed adaptive learning journey. Other subject experiences are local demonstrations/previews.

The latest branch CI run for commit `d873da9` passed frontend checks and backend tests. This validates type-check/build and automated backend tests, not the full browser journey.

## Phase 1 — Foundation, Onboarding and Learner Identity

**First implementation milestone:** a first-run learner setup that collects a display name and an optional presentation preference, applies the selected supported accessibility settings, and persists the onboarding-complete state in this browser. Preferences remain editable later. This is a pseudonymous demo identity, not a secure login system.
