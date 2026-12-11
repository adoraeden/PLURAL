# Architecture

PLURAL is a two-service web application with an offline experiment folder. The
frontend presents the journey; the backend owns content, marking, mastery, and
recommendations. There is no third runtime service, no queue, and no LLM in the
request path.

```text
Browser (React + Vite)
    │  JSON over HTTPS
    ▼
FastAPI (Render)  ──►  Postgres (Supabase)
    │                    production
    └──► SQLite          local development
                         
experiments/  ── offline only: BKT simulation, Adaption dataset
```

## Services

| Part | Stack | Responsibility |
| --- | --- | --- |
| `frontend/` | React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router 7 | Onboarding, lessons, assessment, next step, progress. Preferences applied via CSS custom properties. |
| `backend/` | FastAPI, Pydantic, SQLAlchemy 2 | Seeded curriculum, pseudonymous learners, server-side marking, BKT, rule engine, persistence. |
| `experiments/` | Plain Python | Reproducible BKT simulation and the reviewed Adaption dataset. Not imported by the app. |
| `docs/` | Markdown | Spec, architecture, accessibility, evaluation, Adaption evidence. |

## Data model

| Table | Key idea |
| --- | --- |
| `learners` | Pseudonymous UUID, optional display name. No email, no password, no diagnosis. |
| `accessibility_profiles` | Voluntary presentation preferences: text scale, contrast, motion, read-aloud, explanation format, response mode. |
| `concepts` | Five electricity concepts with ordering and optional per-concept BKT parameters. |
| `concept_prerequisites` | Directed edges: current → voltage, current → resistance, {voltage, resistance} → Ohm's law, {Ohm's law, current} → simple circuits. |
| `lessons` | Structured, simplified, and step-by-step text, key points, and optional diagram description. |
| `questions` | Assessment and follow-up questions, options, correct option, explanation, difficulty, purpose. |
| `attempts` | One row per answer with `is_correct` decided by the server. |
| `mastery_estimates` | Current BKT estimate per learner and concept. |
| `mastery_events` | Append-only history: mastery after each answer, used for the timeline. |
| `interventions` | Seeded support activities: simplified, steps, prerequisite, enrichment. |
| `intervention_assignments` | Which activity was assigned to which learner, with the reason, rule, and completion time. |

SQLite is used locally through `DATABASE_URL`. Production uses the Supabase
Postgres URL because Render's free filesystem is ephemeral; storing learner
progress on it would be silently lossy.

## API surface

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Process and database check. |
| `POST /api/learners` | Create a pseudonymous learner and default profile. |
| `GET /api/learners/{id}` | Load learner and profile. |
| `PATCH /api/learners/{id}/profile` | Update voluntary preferences. |
| `GET /api/concepts` | Concept list with prerequisites. |
| `GET /api/lessons` | Lesson summaries. |
| `GET /api/lessons/{concept_id}` | Full lesson with all three formats. |
| `GET /api/assessments/electricity` | Ten assessment questions without the answer key. |
| `POST /api/assessments/electricity/submit` | Batch answers; marks, updates BKT, returns feedback and mastery. |
| `POST /api/attempts` | One follow-up answer; marks and updates BKT. |
| `GET /api/learners/{id}/mastery` | Current mastery estimates. |
| `POST /api/learners/{id}/recommendation` | Run the rule engine; reuse an open assignment instead of duplicating it. |
| `GET /api/learners/{id}/interventions/{assignment_id}` | Load an assigned activity, scoped to the learner. |
| `PATCH /api/learners/{id}/interventions/{assignment_id}/complete` | Mark complete; idempotent. |
| `GET /api/learners/{id}/interventions/{assignment_id}/follow-up` | One follow-up question, locked until completion. |
| `GET /api/learners/{id}/progress` | Mastery, mastery events, and support activities. |

## Trust boundaries

- The client sends a selected option, never a correctness flag. Marking happens
  on the server against the seeded answer key.
- The assessment response schema omits `correct_option_id` and `explanation`,
  so the answer key never reaches the browser before submission.
- Learner IDs are UUIDs and every learner-scoped query filters by that ID.
  Intervention access is scoped, so another learner's assignment returns 404.
- There is **no authentication** in this MVP. A UUID is a bearer identifier, not
  a security boundary. This is acceptable only for a demonstration with
  pseudonymous, non-sensitive data; it is listed as a known limitation.
- No medical data, diagnosis, or disability inference exists in the schema or
  the rules. Preferences are presentation choices, not labels.

## Mastery and adaptation

BKT is implemented in `backend/app/services/` as a dependency-free module and
tested independently. The four parameters are demonstration priors:
`P(L0)=0.25`, `P(T)=0.15`, `P(G)=0.25`, `P(S)=0.10`. Each answer updates only the
concept that question belongs to, then mastery is persisted and an event is
appended.

Recommendations are a short, ordered rule list over mastery and the prerequisite
graph. Thresholds are explicit constants:

| Rule | Condition |
| --- | --- |
| `start_assessment` | No concept has evidence yet. |
| `missing_prerequisite` | The weakest assessed concept has a prerequisite below 60%. |
| `repeated_errors` | Weakest concept below 50% and at least two incorrect answers on it. |
| `low_mastery` | Weakest concept below 50%. |
| `consolidate` | Weakest concept below 75%. |
| `enrichment` | Every assessed concept is at least 75%; pick the lowest. |

Every response carries the rule ID, the mastery numbers, and a sentence
explaining the choice. The UI shows that reason under "Why this step" and again
in the progress page. A recommendation is persisted as an assignment so the
student returns to the same activity rather than receiving a new one on each
request.

## Failure behaviour

- The API returns a typed error message; the frontend shows it in a `role="alert"`
  region and keeps the page usable.
- The completeness guard on the assessment moves focus to the first unanswered
  question instead of submitting silently.
- Follow-up access returns 409 until the activity is completed, and duplicate
  completion is a no-op.
- If speech recognition is unavailable, voice controls disappear and the written
  options remain; nothing depends on microphone permission.

## Deliberate omissions

No authentication provider, teacher dashboard, analytics pipeline, file upload,
vision model, LLM tutor, background worker, Docker image, or gamification. The
journey is the product; these would add surface area without strengthening the
evidence.

## Deployment target

- Frontend: Vercel, built with `VITE_API_BASE_URL` pointing at the API.
- Backend: Render web service, running `uvicorn app.main:app` with the Supabase
  `DATABASE_URL` and the deployed frontend origin in `ALLOWED_ORIGINS`.
- Database: Supabase Postgres.
- Fallback if three services become a time risk: serve the built frontend from
  the backend origin and keep one Render service, still with Supabase for
  persistence.

Deployment is not yet done; the exact steps and checks live in the deployment
milestone.
