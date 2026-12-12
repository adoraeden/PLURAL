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
| `docs/evaluation.md` | Test coverage, browser journey checks, synthetic BKT results, limitations. |
| `docs/adaption-experiment.md` | Dataset, estimate workflow, run record, and credit accounting. |
| `docs/deployment.md` | Vercel, Render, and Supabase setup, verification checklist, fallback. |
| `docs/demo-script.md` | Timed walkthrough, failure fallbacks, and claims to avoid. |
| `docs/submission-checklist.md` | Definition-of-done mapping and remaining work. |
| `PROGRESS.md` | Phase tracker with commit hashes. |

## Local development

Requirements: Node.js 24+, Python 3.12+ (3.14 verified), Git.

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Health check: <http://localhost:8000/api/health>

Tests:

```powershell
.\.venv\Scripts\python.exe -m pytest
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

## Build phases

1. Foundation: shell, design tokens, API health check.
2. Knowledge tracing: tested BKT engine and evaluation harness.
3. Electricity journey: lesson, assessment, recommendation, intervention, progress.
4. Adaption evidence: reviewed dataset and documented experiment.
5. Deployment and submission assets.
