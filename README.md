# PLURAL

**Every mind deserves a way to learn.**

PLURAL is a disability-centred adaptive STEM learning platform built for **Rack It Up 2026**
(Student Life & Learning, solo entry). It treats accessibility as architecture rather than a settings
page added at the end.

> Status: active development. This repository grows in visible phases; each milestone is tested and
> committed separately. It is a demonstration build, not a clinical or diagnostic tool. The full
> journey runs locally; deployment configs are committed, but the live deployment was not completed
> because hosting accounts were unavailable.

## The three pillars

| Pillar | What it does in PLURAL |
| --- | --- |
| **UNDERSTAND** | Concepts in structured, simplified, and step-by-step forms; meaningful diagram descriptions; screen-reader-friendly markup; browser read-aloud. |
| **ADAPT** | Per-concept Bayesian Knowledge Tracing, a prerequisite graph, and transparent rule-based interventions with a stated reason. |
| **EXPRESS** | Keyboard-first assessment with optional spoken answers that are transcribed and confirmed before they count. |

The first complete journey is **basic electricity**: current, voltage, resistance, Ohm's law, and
simple circuits.

## What is deliberately out of scope

No diagnosis, no disability inference, no medical data, no teacher dashboard, no LLM tutor, no
microservices, and no full AAC system. Support preferences and pseudonymous learners only.

## Repository layout

```text
frontend/      React + Vite + TypeScript + Tailwind CSS
backend/       FastAPI + Pydantic (+ SQLAlchemy from M2)
experiments/   Reproducible BKT evaluation and Adaption dataset work
docs/          Specification, architecture, accessibility, evaluation, Adaption evidence
```

## Documentation

| Document | Contents |
| --- | --- |
| `docs/spec.md` | Source-of-truth specification and hackathon constraints. |
| `docs/architecture.md` | Services, data model, API surface, trust boundaries, rule thresholds. |
| `docs/accessibility.md` | What is implemented, audit evidence, and what is not verified. |
| `docs/phase-8-accessibility-reliability-audit.md` | Phase 8 code-level findings, CI evidence and required manual checks. |
| `docs/evaluation.md` | Test coverage, browser journey checks, synthetic BKT results, limitations. |
| `docs/adaption-experiment.md` | Dataset, estimate workflow, run record, and credit accounting. |
| `docs/deployment.md` | Vercel, Render, and Supabase setup, verification checklist, fallback. |
| `docs/demo-script.md` | Timed walkthrough, failure fallbacks, and claims to avoid. |
| `docs/submission-checklist.md` | Definition-of-done mapping and remaining work. |
| `PROGRESS.md` | Phase tracker with commit hashes. |

## Local development

Requirements: Node.js 24+, Python 3.12+ (3.14 verified), Git.

### Backend

The virtual environment lives in the repository root. The uvicorn command must run from the `backend/` directory so that the `app` package imports.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Health check: <http://localhost:8000/api/health>

Tests (run from the `backend/` directory):

```powershell
..\.venv\Scripts\python.exe -m pytest
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Production build: `npm run build`

Copy `.env.example` to `.env` where a local file is needed. Never commit real keys.

## Screenshots

Local build, demonstration learner: [landing](docs/screenshots/01-landing.jpeg) ·
[home](docs/screenshots/02-home.jpeg) · [lesson](docs/screenshots/03-lesson.jpeg) ·
[assessment](docs/screenshots/04-assessment.jpeg) ·
[next step](docs/screenshots/05-next-step.jpeg) ·
[progress](docs/screenshots/06-progress.jpeg).

All six are also embedded in [`docs/screenshots/README.md`](docs/screenshots/README.md).

## Evidence and honesty

- BKT parameters are **demonstration priors**, not values learned from disabled students.
- Any synthetic experiment data is labelled as synthetic and is not evidence of real-world learning
  gains.
- Adaption usage, credit estimates, and results are documented in `docs/adaption-experiment.md` as
  they happen. Nothing is fabricated.
- Accessibility claims are limited to what has been tested. No WCAG conformance is claimed.

## The build roadmap

PLURAL is being developed as a complete learning experience, not a collection of disconnected
accessibility demos. The roadmap follows one learner journey: establish identity, understand a
concept, demonstrate understanding, receive an evidence-based next step, and review progress.

| Phase | Focus | Status |
| --- | --- | --- |
| **0** | Project foundation and architecture handover | ✅ Closed |
| **1** | Learner foundation, onboarding and persistent pseudonymous identity | ✅ Implemented |
| **2** | **UNDERSTAND** — multimodal lessons and interactive learning spaces | ✅ Implemented |
| **3** | Assessment and learning records | ✅ Implemented |
| **4** | **ADAPT** — mastery estimation, prerequisites and transparent interventions | ✅ Implemented |
| **5** | **EXPRESS** — accessible ways to demonstrate understanding | ✅ Implemented |
| **6** | Adaptive-learning experimentation and evaluation | ✅ Prepared; evidence review remains |
| **7** | Unified learner experience and Pip companion | ✅ Implemented |
| **8** | Testing, accessibility and reliability | 🟡 In progress |
| **9** | Deployment and production verification | ⏳ Upcoming |
| **10** | Documentation and competition submission | ⏳ Upcoming |

### The learning loop

```text
UNDERSTAND
  Learn a concept through structured, simplified or step-by-step explanations
       ↓
EXPRESS
  Answer using keyboard selection or confirmed speech input
       ↓
ADAPT
  Estimate concept mastery and inspect prerequisite knowledge
       ↓
INTERVENE
  Receive a transparent, reasoned next activity and a follow-up
       ↓
REVIEW
  See recorded learning evidence and decide what to learn next
       ↺
```

### What the phases are building toward

- **A real learner path:** the public-facing showcase introduces the experience before optional learner onboarding.
- **Accessible teaching:** multiple explanation formats, meaningful descriptions, read-aloud controls and interactive subject spaces.
- **Evidence-aware adaptation:** Bayesian Knowledge Tracing (BKT), prerequisite relationships and explicit intervention reasons. A single incorrect answer is not treated as a diagnosis.
- **Learner agency:** speech is optional, user-initiated and confirmed before submission; lab completion is explicitly marked by the learner.
- **Honest evaluation:** synthetic experiments are labelled synthetic, and prepared third-party experiments are not presented as completed model training.

### Current engineering checkpoint

Phase 8 is the active phase. Recent reliability work includes learner-profile boundary tests, assessment response-mode validation, clearer completed-lab visibility in My Learning, and improved expanded/collapsed state semantics for keyboard and assistive-technology users.

The latest GitHub Actions checks for these changes passed: backend tests and frontend TypeScript/lint plus production build. Browser and assistive-technology verification still requires a real local or deployed browser session; automated CI success is not a substitute for that check. Recent Phase 8 additions include a skip-to-main-content link, corrected Pip toggle accessible names, Enter-to-advance in onboarding, and the Phase 8 accessibility audit with local browser evidence.

**Next:** finish the Phase 8 audit and evidence, then move to Phase 9 deployment and production verification. Phase 10 submission documentation comes last.
