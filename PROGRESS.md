# Build progress

Visible phase tracking for PLURAL. Each entry is a tested, committed increment.

## Status

| Phase | Deliverable | State | Commit |
| --- | --- | --- | --- |
| M0a | Foundation: repo, accessible shell, FastAPI health check | ✅ Done | `29f7a4a` |
| M1 | Bayesian Knowledge Tracing + tests + synthetic evaluation | ✅ Done | `69e1718` |
| M2 | Database schema, seeded electricity content, read APIs | ✅ Done | `3affcaa` |
| M3 | Onboarding, lesson views, circuit description, read-aloud | ✅ Done | `61fbea6` |
| M4 | Assessment, attempts, BKT integration | ⏳ Next | — |
| M5 | Recommendation, intervention, follow-up, progress | Planned | — |
| M6 | EXPRESS voice enhancement and accessibility pass | Planned | — |
| M7 | Adaption dataset, estimate, run, written evidence | Planned | — |
| M8 | Evaluation write-up, architecture and accessibility docs | Planned | — |
| M9 | Deployment hardening and cross-browser checks | Planned | — |
| M10 | Demo assets and final submission checks | Planned | — |

## Verified so far

- `backend`: 26 tests passing (`pytest`), including BKT formulas, prerequisite graph,
  lesson formats, and an assessment that never exposes the answer key.
- `frontend`: production build and lint pass; semantic shell with skip link, landmarks, visible
  focus, and reduced-motion handling. Browser-checked: onboarding creates a learner, preferences
  persist through the API, lessons switch between all three formats, the circuit diagram has a full
  text description, and read-aloud controls appear only when enabled.
- Synthetic BKT evaluation: 32,000 predictions, labelled synthetic, results committed.

## Phase rule

The core journey must work by **Saturday 17:30 IST**. Feature freeze at **Saturday 23:30 IST**.
After the freeze: bug fixes, evidence, documentation, and submission assets only.
