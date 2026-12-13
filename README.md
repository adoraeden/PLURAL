# PLURAL — Disability-Centred Adaptive STEM Learning

**Rack It Up 2026 Hackathon Submission**

> Sometimes the lesson must fit the learner.

PLURAL is a disability-centred adaptive STEM learning platform designed for students with disabilities and neurodivergent learners. It brings together learner-controlled accessibility preferences, interactive STEM learning, concept-based assessments and targeted learning support to make education more accessible and adaptable.

**UNDERSTAND · ADAPT · EXPRESS**

---

## 🔗 Project Links

| Resource | Link |
|---|---|
| **Live Application** | https://plural.vercel.app/ |
| **GitHub Repository** | https://github.com/adoraeden/PLURAL |
| **Demo Video** | https://drive.google.com/file/d/13_apT-5s36Uk7IL3Dbgo_zio007M7ymN/view?usp=sharing |
| **Backend API** | https://plural-api-5lpm.onrender.com/ |

## 🎯 The Problem

Traditional digital learning environments often assume that every student learns, reads, processes information and demonstrates understanding in the same way.

For students with disabilities and neurodivergent learners, this can create barriers:

- Dense content and rigid presentation formats can make learning difficult to access.
- Standard interfaces may not accommodate different reading and interaction preferences.
- Conventional assessments may not adequately support different ways of demonstrating understanding.
- Accessibility tools and learning support are often disconnected from the actual learning journey.

Accessibility should not be an afterthought. It should be part of the learning experience.

## 💡 Our Solution

PLURAL connects accessibility preferences with the learning process itself.

Learners can explore different support preferences, engage with interactive STEM content, complete assessments, receive targeted support and track their progress.

The platform does not require a learner to disclose a diagnosis. Preferences are learner-controlled, and illustrative learner profiles demonstrate different ways the same content can be presented.

## ⚙️ How PLURAL Works

The learning journey follows four connected stages:

1. **UNDERSTAND** — Explore learner-controlled accessibility preferences and structured learning content.
2. **ASSESS** — Evaluate understanding through interactive assessments and identify concept-level knowledge gaps.
3. **ADAPT** — Recommend targeted support activities and alternative explanations based on assessment evidence.
4. **TRACK** — Use follow-up assessments and progress views to monitor learning.

### End-to-End Learning Journey

**Onboarding → Lessons → Assessment → Intervention → Follow-up Assessment → Progress**

The Electricity learning journey in Physics is the fully server-backed demonstration of this workflow.

## ✨ Key Features

### 1. Learner Experience Profiles
- Explore different illustrative learner support profiles.
- See how the same learning content can be presented with different support preferences.
- Understand how presentation and interaction can be adapted without assigning diagnoses.

### 2. Accessibility Settings
- Adjustable text sizes.
- Wider letter and line spacing.
- High-contrast and stronger focus indicators.
- Reduced-motion settings.
- Keyboard-first navigation.
- Read-aloud support, captions and voice controls.

### 3. Interactive STEM Learning
- Structured subject and topic content.
- Physics and Electricity learning experience.
- Guided explanations and practice activities.

### 4. Assessment-Driven Support
- Interactive knowledge assessments.
- Concept-level mastery feedback.
- Identification of areas that may need further practice.
- Recommended next learning activities.
- Explanations of how recommendations are selected.

### 5. Pip — Learning Companion
- Optional learning companion interface.
- Voice and caption support.
- Guidance for navigating the learning experience.

Pip is a learning companion, not a diagnostic system or a general-purpose AI chatbot.

### 6. Progress Tracking
- Concept-level progress views.
- Follow-up assessments.
- Learning activity and progress monitoring.

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| UI Components | Lucide React, Motion |
| Backend | Python, FastAPI |
| Database | Supabase PostgreSQL |
| ORM | SQLAlchemy |
| Database Driver | Psycopg |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |
| Testing | Pytest, HTTPX |
| AI Experimentation | Adaption SDK |

## 🧩 System Architecture

```text
                  LEARNER
                     |
                     v
          REACT + TYPESCRIPT FRONTEND
                  (Vercel)
                     |
                API Requests
                     |
                     v
              PYTHON BACKEND
                  FastAPI
                 (Render)
                     |
                     v
             SQLAlchemy + Psycopg
                     |
                     v
             SUPABASE POSTGRESQL
```

The frontend provides the learner-facing experience. The FastAPI backend handles application data, learning content, learner records, assessment attempts and adaptive-support workflows. PostgreSQL stores the persistent application data.

## 🧪 Adaption Integration

PLURAL incorporated Adaption as part of an experimental Electricity learning-data workflow.

- Integrated the Adaption SDK (v0.21.0).
- Uploaded a dataset containing 10 Electricity examples.
- Successfully tested the Adaption estimation API.

**Scope clarification:** This was an experimental integration. We did not train or deploy an adapted model into the live PLURAL application. Adaption is not represented as powering the live recommendation system.

## ✅ Testing & Reliability

- **61 backend tests passing.**
- Continuous integration pipeline green.
- End-to-end Electricity learning journey tested.
- Backend API and assessment workflows tested.
- Accessibility settings and learner-facing interactions included in the application.

## ♿ Accessibility & Inclusion

PLURAL is designed around the principle that learners should have control over how they access and interact with learning content.

The application includes:
- Skip navigation.
- Visible keyboard focus indicators.
- Labelled controls.
- Live captions.
- Reduced-motion settings.
- High-contrast options.
- Text alternatives for diagrams.
- Adjustable text presentation.

These features are intended to reduce barriers, but they do not establish formal WCAG certification or replace testing with assistive technology users.

## ⚠️ Current Scope & Limitations

We believe in being transparent about what is implemented and what remains to be validated.

- Physics — Electricity is the fully server-backed learning journey.
- Other subject areas and learning worlds are demonstrations and should not be interpreted as equally complete server-backed experiences.
- Initial mastery estimates use demonstration priors. They are estimates for the learning experience, not diagnoses or definitive measurements of ability.
- Adaption was used experimentally and is not currently powering the deployed application.
- Further screen-reader testing and evaluation with disabled learners are needed.

## 🚀 Future Development

Our next priorities include:

1. Expanding fully server-backed learning journeys across more STEM subjects.
2. Conducting deeper screen-reader and assistive-technology testing.
3. Involving disabled and neurodivergent learners in evaluating and shaping the design.
4. Improving the evidence behind mastery estimates and learning recommendations.
5. Expanding alternative ways for learners to interact with and demonstrate understanding.

## 🛠️ Running the Project Locally

### Prerequisites

- Node.js and npm
- Python 3.12+
- PostgreSQL database or Supabase project
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/adoraeden/PLURAL.git
cd PLURAL
```

### 2. Set Up the Backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables using the project configuration. At minimum, provide:

```env
DATABASE_URL=your_postgresql_connection_string
ALLOWED_ORIGINS=http://localhost:3000
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

The API will be available at:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL according to the environment variable used by the project.

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:3000`

Refer to the repository's configuration and environment files for any additional project-specific settings.

## 👤 Team

**Team Size:** 1 — Solo Developer

**Project:** PLURAL

**Hackathon:** Rack It Up 2026

**Theme:** Student Life & Learning

##  Our Vision

We believe accessibility and learning support should work together, not exist as separate features.

A student struggling with the way information is presented should not be mistaken for a student who is incapable of understanding it.

PLURAL aims to create a learning environment where students have more control over how they access information, practise concepts and demonstrate what they know.

**Sometimes the lesson must fit the learner.**

# PLURAL — UNDERSTAND · ADAPT · EXPRESS
