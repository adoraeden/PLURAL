# Submission checklist

Status against the specification's definition of done. Update the two pending
lines as soon as the live services exist.

## Definition of done

| Requirement | Status | Evidence |
| --- | --- | --- |
| Application is deployed | ❌ Not verified | Configs in `render.yaml`, `frontend/vercel.json`; runbook in `docs/deployment.md`. The public alias `plural.vercel.app` serves an older build and the PR preview is Vercel-login-protected, so a live demo of this branch cannot be confirmed. |
| A new learner can enter | ✅ | `POST /api/learners`, onboarding page, browser-checked. |
| Electricity lesson is accessible | ✅ | `/lessons/:conceptId`, three formats, five concepts. |
| Accessible explanations available | ✅ | Structured, simplified, step-by-step, key points, read-aloud. |
| Meaningful diagram description | ✅ | Current and simple-circuits diagrams with full text descriptions. |
| Student can complete an assessment | ✅ | 10 questions, keyboard numbers, no timer, completeness guard. |
| Backend stores attempts | ✅ | `attempts` table; batch and single-attempt endpoints. |
| BKT updates concept mastery | ✅ | Per-concept upsert, mastery events, 50 backend tests. |
| Weak concept identified | ✅ | Lowest assessed concept, with the percentage shown. |
| Suitable intervention recommended | ✅ | Six visible rules, reason text, prerequisite priority. |
| Student can complete intervention | ✅ | Assignment page, idempotent completion, progress record. |
| Follow-up updates mastery | ✅ | One follow-up per assignment, locked until completion. |
| Progress is visible | ✅ | Mastery bars, timeline, support activities. |
| Alternative communication works | ✅ | Keyboard-first answers and confirmed browser voice answers with written fallback. |
| Core journey has automated tests | ✅ | 50 backend tests; frontend build/lint; browser journey checks. |
| Works on the deployed URL | ❌ Not verified | Local production build is verified at 1440px and 390px; the public alias is an older build and the PR preview is login-protected, so the deployed check cannot be claimed. |
| Repository with useful README | ✅ | <https://github.com/adoraeden/PLURAL> (repository is private as of 11 Dec 2026) |
| Adaption experiment documented honestly | 🟡 Prepared | Dataset reviewed; estimate pending; no credits spent. |

## Event rules

| Rule | Status |
| --- | --- |
| GitHub repository (private, renamed to all caps) | ✅ `adoraeden/PLURAL` |
| First commit after 18:00 IST on 11 Dec 2026 | ✅ `29f7a4a` at 18:25:08 +0530 |
| Commits pushed visibly in phases | ✅ Focused commits, one per tested increment |
| Core journey works by Sat 17:30 IST | ✅ Locally; deployment still pending |
| Feature freeze Sat 23:30 IST | Not reached |
| No fabricated model, data, or results | ✅ Synthetic BKT is labelled; Adaption results are pending, not invented |

## Honesty checks

- [x] BKT parameters are described as demonstration priors.
- [x] The synthetic simulation is labelled synthetic and not presented as
      evidence about disabled students.
- [x] Accessibility claims stop at what was tested; gaps are listed.
- [x] Adaption credits are recorded as 0 so far, with the 150-credit cap stated.
- [x] No diagnosis, disability inference, medical data, or sensitive fields.
- [x] No API keys, tokens, or real learner data in the repository.

## Before the final push

- [ ] If hosting accounts become available: deploy the backend with the Supabase
      URL and confirm `/api/health`.
- [ ] If hosting accounts become available: deploy the frontend with
      `VITE_API_BASE_URL` and confirm CORS.
- [ ] If deployed: complete the journey on the live origin and re-run Lighthouse.
- [x] Record the deployment decision honestly (`docs/deployment.md`).
- [ ] Record the Adaption quote and run, or record why it was skipped.
- [ ] Capture 3–5 screenshots for the submission page.
- [ ] Freeze features and stop merging non-demo changes.
