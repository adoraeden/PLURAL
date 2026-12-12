# Phase 0 — Foundation audit

**Branch:** `redesign/student-experience`  
**Status:** In progress; CI is green, browser-level verification remains outstanding.

## Verified foundation

- The imported React/Vite/TypeScript frontend passes the repository's frontend lint/type-check and production build in GitHub Actions.
- The FastAPI backend test suite passes in GitHub Actions.
- The frontend API types for learners, lessons, assessments, attempts, mastery, recommendations, intervention assignments, follow-ups, and saved progress match the corresponding Pydantic response shapes inspected in this branch.
- Backend ownership boundaries are preserved: the browser submits selected answers; the server marks them and updates BKT mastery.
- The documented core MVP remains the Physics/Electricity learning journey. Biology is an extension/demo; Mathematics and Chemistry are not complete end-to-end subjects; Teacher Workspace is illustrative.
- Learner identity bootstrap now reuses a saved learner, creates a replacement only when the saved record returns HTTP 404, preserves the saved ID on transient failures, and shares an in-flight creation request across React StrictMode effect replay.

## Current CI evidence

The latest run for the learner identity fix completed successfully:
- Frontend checks: lint/type-check and build passed.
- Backend tests: passed.

CI validates static checks and automated tests; it does not prove the complete experience works in a real browser with a running API and database.

## Integration and product gaps

1. **Runtime journey not yet verified on the imported frontend.** Verify learner bootstrap, opening the Electricity content, assessment submission, server feedback/BKT update, recommendation, intervention completion, follow-up submission, and saved progress after refresh.
2. **Subject imagery depends on external URLs.** The five subject-world illustrations and the default learner avatar use Google-hosted image URLs rather than repository-managed assets. Their availability is outside this repository's control. Replace them with committed, licensed assets or reliable first-party assets, and retain meaningful alt text.
3. **Pip is currently an inline SVG character.** The new frontend implements state-specific expressions/motion, speech, captions and controls in React; it does not yet use the original Stitch mascot artwork. Confirm whether this is the intended final character before investing in further mascot polish.
4. **Accessibility settings have different scopes.** The UI includes more preferences than the backend profile schema. Only supported settings should be synchronized to the backend; local presentation-only preferences must remain clearly local and functional.
5. **Environment setup documentation needs frontend API variables.** The Vite development proxy defaults to `http://127.0.0.1:8000`; production API origin is supplied through `VITE_API_BASE_URL`. The current `.env.example` still describes the earlier AI Studio Gemini/APP_URL setup and does not explain these API settings.
6. **Teacher view and non-core subjects must remain clearly labelled.** Do not present illustrative teacher data or preview curriculum as persisted, assessed learning.

## Phase 1 entry criteria

Do not start Phase 1 until:
- The local browser journey listed above has been exercised against the backend and persisted database.
- Image sources and the Pip artwork decision are resolved.
- Frontend environment setup is documented for local development and production.
- Remaining integration gaps are recorded with an explicit MVP decision.

## Out of scope for this audit

No production deployment has been performed. Vercel deployment is intentionally deferred until the final release. This audit does not claim formal WCAG conformance, screen-reader validation, learner outcomes, or production security.
