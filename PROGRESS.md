# Build progress

Visible phase tracking for PLURAL. Each entry is a tested, committed increment.

## Status

| Phase | Deliverable | State | Commit |
| --- | --- | --- | --- |
| M0a | Foundation: repo, accessible shell, FastAPI health check | ✅ Done | `29f7a4a` |
| M1 | Bayesian Knowledge Tracing + tests + synthetic evaluation | ✅ Done | `69e1718` |
| M2 | Database schema, seeded electricity content, read APIs | ✅ Done | `3affcaa` |
| M3 | Onboarding, lesson views, circuit description, read-aloud | ✅ Done | `61fbea6` |
| M4 | Assessment, attempts, BKT integration | ✅ Done | `7d933fb` |
| M5 | Recommendation, intervention, follow-up, progress | ✅ Done | `640140b` |
| M6 | EXPRESS voice enhancement and accessibility pass | ✅ Done | `aaef133` |
| M7 | Adaption dataset, estimate, run, written evidence | 🟡 Prepared; estimate pending | — |
| M8 | Evaluation write-up, architecture and accessibility docs | ✅ Done | `0e2eee2` |
| M9 | Deployment hardening and cross-browser checks | ➖ Skipped by decision; configs ready | `e011930` |
| M10 | Demo assets and final submission checks | 🟡 Demo script and checklist ready | — |

## Verified so far

- `backend`: 47 tests passing (`pytest`), including BKT formulas, prerequisite graph,
  lesson formats, server-side marking, rule selection, assignment reuse, follow-up gating,
  and progress. The assessment never exposes the answer key.
- `frontend`: production build and lint pass; semantic shell with skip link, landmarks, visible
  focus, and reduced-motion handling. Browser-checked: onboarding creates a learner, preferences
  persist through the API, lessons switch between all three formats, the circuit diagram has a full
  text description, and read-aloud controls appear only when enabled.
- Assessment browser check: 10 questions, keyboard selection, incomplete-answer alert with focus,
  server marking, 8/10 result, voltage 18% and the other concepts 87%.
- Adaptive loop browser check: recommendation reason ("2 of your 2 answers on it were incorrect"),
  step-by-step intervention, completion gating, follow-up question, correct answer moving voltage
  from 18% to 52%, and a progress timeline that records the change.
- EXPRESS browser check: voice answers stay behind an explicit start button, show what was heard,
  match it to an option, and record only after confirmation. Matched, unmatched, retry, and
  confirmation paths checked; removing the speech APIs shows the written fallback and keeps all
  selection and keyboard answers.
- Accessibility audit: Lighthouse accessibility score **100** on `/`, `/home`, `/assessment`,
  `/next-step`, and `/progress`, with best-practice score 100 and valid `robots.txt`.
- Adaption preparation: a deterministic generator builds 10 reviewed examples across 5 concepts
  (CSV + JSONL + manifest with SHA-256), and `docs/adaption-experiment.md` records the honest
  pending state. No estimate requested and no credits spent yet.
- Docs: architecture, accessibility evidence and gaps, evaluation, and a deployment runbook are
  committed. Deployment configs (`render.yaml`, `vercel.json`) and the psycopg 3 URL handling are
  tested locally. The live deployment was skipped because hosting accounts were not available;
  that is recorded as a limitation rather than presented as done.
- Demo preparation: timed walkthrough with failure fallbacks and a definition-of-done checklist.
  Screenshots and the live deployment URL remain.
- Synthetic BKT evaluation: 32,000 predictions, labelled synthetic, results committed.

## Phase rule

The core journey must work by **Saturday 17:30 IST**. Feature freeze at **Saturday 23:30 IST**.
After the freeze: bug fixes, evidence, documentation, and submission assets only.
