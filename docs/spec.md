# PLURAL — Complete Hackathon Project Specification

> Source of truth for the build. Written before the event; code begins after the official start.

## 1. Project identity

**Project name:** PLURAL
**Tagline:** Every mind deserves a way to learn.
**Hackathon:** Rack It Up 2026
**Theme:** Student Life & Learning
**Team:** Solo
**Primary coding agent:** OpenCode
**Technical/product planning and review:** ChatGPT
**AI sponsor platform:** Adaption
**UI inspiration/library:** React Bits

### What PLURAL means

Plural means more than one. It represents diversity, multiple perspectives and the recognition that
people do not all experience the world or learn in the same way.

This philosophy is central to PLURAL:

- Learning isn't one-size-fits-all.
- Students should have multiple ways to access information.
- Understanding and expressing knowledge can look different for different people.
- Education should accommodate differences rather than exclude people.

PLURAL is a disability-centred adaptive learning platform designed specifically for students with
disabilities. It combines accessible educational content, adaptive learning intelligence and inclusive
communication in one learning environment.

Its purpose is not to make students fit conventional education. It is to create an educational
experience that accommodates different abilities from the beginning.

**Mission:** Give students with disabilities better ways to access, understand, communicate and
demonstrate what they learn.

Do not change this positioning into a generic AI tutor, generic LMS, chatbot or ordinary education
dashboard.

## 2. The problem

Traditional educational systems often assume that students can:

- Read conventional text comfortably.
- Interpret diagrams and visual information.
- Understand explanations delivered in one format.
- Communicate answers through conventional written or spoken methods.
- Learn at a relatively standard pace.
- Demonstrate knowledge through conventional assessments.

These assumptions create barriers for students with different disabilities. Examples:

- A blind or low-vision student may need a meaningful description of a scientific diagram rather than
  an image alone.
- A deaf or hard-of-hearing student may need captions, transcripts and visual explanations.
- A student with dyslexia may benefit from clearer formatting, structured explanations and adjustable
  presentation.
- A student with speech or communication disabilities may need alternative ways to respond.
- A student with overlapping disabilities may need a combination of supports.

These examples are not universal rules. Students within the same disability group can have very
different requirements.

The problem is not that students are incapable of learning. The problem is that educational content,
teaching methods and assessment systems often fail to accommodate different needs.

## 3. Product architecture: three pillars

### PILLAR A — UNDERSTAND

Make educational information accessible in multiple formats. Features:

1. Structured explanations of STEM concepts.
2. Simplified explanations.
3. Step-by-step explanations.
4. Screen-reader-friendly content.
5. Meaningful descriptions of diagrams and visual information.
6. Text-to-speech where practical.
7. Captions or transcripts for audio/video content where available.
8. Clear mathematical notation and explanations.

Do not simply place an image description underneath every image. A useful description must explain
the actual information in the diagram: which components are present, how they are connected, the
direction of current where appropriate, what the circuit demonstrates, and the relationship between
components.

Use OCR or a vision-language API for uploaded images if feasible. If a reliable API is not available,
provide carefully prepared descriptions for the demonstration rather than pretending an unsupported
image-processing pipeline exists.

### PILLAR B — ADAPT

The main intelligence component. The system estimates understanding at the individual concept level,
not simply a percentage of correct answers. Implement a working Bayesian Knowledge Tracing (BKT)
model.

The conventional model has four parameters:

- `P(L0)`: initial probability of knowing a skill.
- `P(T)`: probability of learning the skill after an opportunity.
- `P(G)`: probability of guessing correctly without mastery.
- `P(S)`: probability of making a mistake despite knowing the skill.

A standard BKT update:

1. Calculate the posterior mastery probability after observing the response.
2. Account for the probability of guessing or slipping.
3. Apply the learning transition probability.
4. Store the updated estimate.

For a correct response:

```text
P(L | correct) = P(L)(1 - P(S)) / [P(L)(1 - P(S)) + (1 - P(L))P(G)]
```

For an incorrect response:

```text
P(L | incorrect) = P(L)P(S) / [P(L)P(S) + (1 - P(L))(1 - P(G))]
```

Then:

```text
P(L next) = P(L | observation) + [1 - P(L | observation)]P(T)
```

Use sensible configurable parameters. Do not claim these parameters were learned from real disabled
students.

Features:

1. Track student attempts.
2. Track mastery per concept.
3. Maintain concept prerequisites.
4. Identify weak concepts.
5. Recommend targeted learning activities.
6. Reassess the student.
7. Update the mastery estimate.
8. Show the student how their understanding has changed.

Illustrative demonstration values (not real learner findings): Current 0.82, Voltage 0.38,
Resistance 0.71. The system identifies voltage as a weak area, checks prerequisites and recommends an
explanation or exercise. After the intervention and a follow-up question, BKT updates the estimate.
The student must be able to see why the recommendation was made.

### PILLAR C — EXPRESS

Allow students to interact with learning content and demonstrate knowledge through different
communication methods. Possible features:

- Text-based responses.
- Text-to-speech.
- Speech-to-text.
- Keyboard-friendly interaction.
- Accessible question presentation.
- Clear feedback and alternative ways to navigate lessons.

For the MVP, implement at least one useful communication alternative reliably. Do not build a complete
AAC system or claim PLURAL replaces specialist communication tools.

## 4. The MVP: one complete learning journey

One complete STEM learning journey, not every subject and disability.

**Subject:** basic electricity.

Concepts:

1. Electric current.
2. Voltage.
3. Resistance.
4. Ohm's law.
5. Simple circuit relationships.

Why this subject: diagrams, mathematical relationships, clear prerequisites, easy short assessment,
demonstrates accessible diagram interpretation, and supports adaptive learning.

### The complete user journey

1. Student opens PLURAL.
2. Student creates a demonstration learner profile.
3. Student selects support formats or accessibility settings.
4. Student enters the electricity learning module.
5. Student opens a lesson about a circuit.
6. PLURAL presents the concept in an accessible format.
7. Student can access a structured circuit description.
8. Student studies current, voltage and resistance.
9. Student completes a short assessment.
10. The backend records the attempt.
11. BKT updates concept mastery.
12. The system identifies a learning gap.
13. The system recommends a targeted intervention.
14. The student receives the intervention in an appropriate format.
15. The student completes a follow-up assessment.
16. BKT updates mastery again.
17. The progress screen displays the change.

This journey must work from beginning to end. A polished, reliable vertical slice is more valuable
than ten disconnected features.

## 5. Accessibility and disability-centred design

Accessibility is part of the product architecture, not an optional decoration or a settings page
added at the end.

### Design requirements

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Appropriate heading hierarchy.
- Accessible labels.
- Screen-reader-friendly controls.
- Sufficient contrast.
- Readable font sizes.
- No colour-only indicators.
- No unnecessary animation.
- Respect `prefers-reduced-motion`.
- Adjustable text presentation where practical.
- Clear error messages.
- Accessible assessment interactions.

Do not assume every disabled student needs the same experience. Onboarding allows voluntary, private
selection of support requirements. Do not diagnose disabilities. Do not infer a student's disability
from quiz performance. Do not collect sensitive disability information unless absolutely necessary.
The MVP uses a support profile that stores preferred presentation methods rather than a medical
diagnosis.

### Interface direction

A polished modern education technology platform. Avoid medical or hospital-style design,
charity-style branding, overly childish visuals, generic AI dashboard layouts, excessive cards and
tabs, tiny typography, unnecessary animations, and decorative clutter.

Use a calm, modern, readable visual system. React Bits may be used selectively for polish; it is an
animation/component library, not a complete design system, and does not guarantee accessibility. Only
use effects that do not interfere with keyboard navigation, reduced-motion settings or assistive
technology.

## 6. Technical architecture

### Frontend

React, Vite, TypeScript, Tailwind CSS, React Bits selectively, Recharts for progress visualisations if
useful.

### Backend

Python, FastAPI, Pydantic, SQLAlchemy if a database is needed.

### Intelligence

Python, NumPy, Pandas. BKT implemented and tested independently. Rule-based intervention selection
using mastery and prerequisite relationships. LLM/vision APIs only where they add genuine value.

### Database

Preferred: PostgreSQL or Supabase. For the hackathon, choose the simplest reliable persistence
strategy.

Possible entities: learners, accessibility_profiles, concepts, concept_prerequisites, lessons,
questions, attempts, mastery_estimates, interventions.

Use pseudonymous learner identifiers for analytics.

### Deployment

Preferred: frontend on Vercel, backend on Render, database on Supabase/PostgreSQL. Inspect current
platform availability and deployment constraints before committing. If a simpler deployment gives a
more reliable live application, prefer it. No microservices, message queues or complicated
infrastructure.

## 7. ML and intelligence requirements

### Primary model: Bayesian Knowledge Tracing

The main measurable ML component. Implement:

- Per-concept mastery estimates.
- Response-based updates.
- Configurable BKT parameters.
- Stored attempt history.
- Reproducible calculations.
- Unit tests for correct and incorrect responses.
- A comparison against a simple percentage-correct baseline.

Do not confuse a mastery estimate with a verified measure of actual learning.

### Secondary intelligence: prerequisite graph

Create a small concept graph. The actual graph should reflect accurate subject relationships, not
just a visually convenient chain. Use the graph to identify foundational concepts and recommend
appropriate learning activities.

### Intervention engine

Start with transparent, rule-based recommendations:

- Low mastery → simplified explanation.
- Repeated errors → step-by-step explanation.
- Missing prerequisite → prerequisite lesson.
- Improved mastery → more challenging question.

Every recommendation must have an explanation. Do not claim a recommendation was generated by a
trained neural network when it is rule-based.

### Evaluation

A small reproducible experiment comparing:

1. Percentage-correct baseline.
2. BKT mastery estimates.

Measure suitable metrics such as prediction accuracy and Brier score. Use a synthetic demonstration
dataset only for engineering validation. Do not present synthetic results as real-world evidence that
PLURAL improves disabled students' learning. Clearly label synthetic data and simulated learner
profiles. If using public educational datasets, inspect schema, license and suitability first;
ASSISTments and EdNet are not disability-specific datasets without evidence.

## 8. Adaption integration — sponsor workstream

Adaption is the hackathon's AI partner. The registered dashboard displayed **1,150 available
credits** at planning time. Do not assume a different balance and do not spend credits without
checking the estimate.

Adaption products: Adaptive Data, AutoScientist, Adaption API and hosted models, dataset and training
workflows. Documentation: <https://docs.adaptionlabs.ai/>

### Proposed PLURAL use case

Improve the quality of accessible STEM educational content and, if technically and economically
feasible, adapt a language model for generating accessible educational explanations. This is a genuine
product contribution, not a sponsor logo.

### Dataset design

Suggested fields:

- example_id
- subject
- concept_id
- original_content
- simplified_explanation
- step_by_step_explanation
- screen_reader_description
- visual_relationship_description
- question
- expected_answer
- difficulty
- accessibility_format
- quality_notes

These are dataset examples, not automatically validated accessibility content.

### Adaption workflow

1. Prepare a small, carefully reviewed dataset.
2. Inspect the Adaption dashboard and available Adaptive Data features.
3. Check whether Invent a Dataset, Expanded Dataset and Improved Data Quality are available and what
   they actually do.
4. Create or upload the dataset.
5. Inspect its schema and sample output.
6. Configure the appropriate column mapping.
7. Request a credit estimate.
8. Review the estimated cost.
9. Only proceed if the cost and expected value are acceptable.
10. Inspect the resulting dataset.
11. Compare original and adapted examples.
12. Export the result.
13. Record the dataset version, run information and credit consumption.

The documentation describes an estimate-only step for Adaptive Data. The estimate validates
configuration and returns a quote without starting the run.

Quickstart: <https://docs.adaptionlabs.ai/adaptive-data-quickstart/>

### AutoScientist

Explore after the dataset is ready. Its purpose is to co-optimise data and a model-training recipe.
It is **not** the BKT engine. BKT remains the independently implemented concept-mastery model.

If AutoScientist supports an appropriate model and dataset configuration:

1. Check supported models and minimum dataset requirements.
2. Check the required training data format.
3. Check credit estimates and resource requirements.
4. Run a controlled experiment if feasible.
5. Compare the adapted model against the original model.
6. Evaluate both on held-out examples.
7. Record the result.

If a suitable AutoScientist experiment is not feasible in the time or budget, prioritise Adaptive Data
and document the decision. Do not fabricate a trained model or claim model adaptation if it did not
happen.

### Adaption evidence

Create `docs/adaption-experiment.md` covering: why Adaption was selected, dataset schema, number of
source examples, Adaptive Data configuration, credit estimate, actual credit consumption, output
quality observations, before/after examples, any AutoScientist experiment, baseline comparison, and
limitations.

Adaption must be visible in the product or technical evidence. If a model or dataset is used at
runtime, document the integration.

### Adaption and OpenCode

OpenCode can connect to Adaption's hosted inference models, and its MCP server can expose dataset and
AutoScientist tools. The documented MCP command is:

```text
opencode mcp add adaption --global --url https://api.prod.adaptionlabs.ai/api/v1/mcp
```

Optional. Inspect the actual OpenCode configuration before changing it. Never put API keys in source
control. Use environment variables and a `.env.example` with placeholders only. Do not change
OpenCode's model provider just for integration; use it only if useful to the workflow.

## 9. Application screens

1. **Landing page:** PLURAL branding, short mission explanation, clear call to action. No generic AI
   marketing language.
2. **Learner onboarding:** learner name or demonstration identity, preferred content presentation,
   voluntary support selections, clear privacy explanation.
3. **Learning home:** continue learning, current subject, learning progress, recommended activity,
   accessible navigation.
4. **Lesson:** concept explanation, simplified explanation, step-by-step view, diagram and structured
   description, optional audio support.
5. **Assessment:** accessible question presentation, multiple-choice or text response, keyboard
   support, clear feedback.
6. **Adaptive recommendation:** current concept mastery estimate, identified weak concept, reason for
   recommendation, recommended activity.
7. **Progress:** mastery by concept, attempts, progress over time, interventions completed, and a clear
   explanation that mastery is an estimate.

Keep the interface focused. Avoid seven unrelated dashboard tabs.

## 10. Development rules for OpenCode

1. Do not blindly generate the entire application in one pass.
2. Inspect the current working directory and environment first.
3. Do not overwrite existing files without inspecting them.
4. Propose architecture before implementation.
5. Work in small, verifiable increments.
6. Explain important technical decisions.
7. Run tests after each meaningful implementation.
8. Fix regressions before continuing.
9. Keep frontend and backend contracts consistent.
10. Use typed models and validation.
11. Do not introduce unnecessary dependencies.
12. Do not add features that do not support the core learning journey.
13. Do not fabricate data, ML results or user research.
14. Do not claim accessibility compliance without testing.
15. Never commit API keys, credentials or private learner data.
16. Do not commit before tests and diff review.
17. Use focused Git commits.
18. Push completed commits to the repository (now private as of 11 Dec 2026).
19. Preserve the hackathon's first-commit rule.
20. Keep the live application stable.

### First action

Inspect the directory, Git, Node/npm, Python/pip, environment variables, existing files, Git status
and remotes. Do not assume a repository exists. Before implementation, produce a directory structure,
technical architecture, minimal data model, milestone sequence, and first implementation task.

### Git rules

All project code must be written during the event; the first commit must be after 6 PM IST on
11 December. Ideas, architecture and designs may be prepared beforehand, but code may not.

Suggested commits:

```text
feat: initialize PLURAL application
feat: implement learner onboarding
feat: add accessible STEM lessons
feat: implement Bayesian knowledge tracing
feat: add adaptive intervention engine
feat: integrate Adaption dataset workflow
feat: implement learning progress
test: add end-to-end learning journey tests
docs: add project documentation
```

Review `git diff` before every commit. Push completed commits.

## 11. Definition of done

- The application is deployed.
- A new learner can enter the application.
- A student can access the electricity lesson.
- Accessible explanations are available.
- At least one meaningful diagram description is available.
- The student can complete an assessment.
- The backend stores attempts.
- BKT updates concept mastery.
- A weak concept is identified.
- The system recommends a suitable intervention.
- The student can complete the intervention.
- A follow-up assessment updates mastery.
- Progress is visible.
- At least one alternative communication feature works.
- The core journey has automated tests.
- The application works on the deployed URL.
- The repository (now private, renamed to all caps) has a useful README.
- The Adaption experiment is documented honestly.

If time is limited, preserve the complete learning journey before adding secondary features.

## 12. Explicit non-goals

- A complete school management system.
- A complete LMS.
- A full AAC platform.
- A medical diagnosis tool.
- A disability detection model.
- A custom large language model trained from scratch.
- A universal solution for every disability.
- A complete curriculum for every school subject.
- A complex multi-agent system.
- A large analytics dashboard with meaningless metrics.

The goal is a focused, technically defensible MVP.

## 13. Long-term direction

Additional STEM subjects, more sophisticated diagram understanding, more communication modalities,
personalised intervention policies, better concept prerequisite graphs, improved knowledge tracing,
model evaluation with appropriate educational datasets, teacher and caregiver collaboration with
consent, multilingual accessible learning, user research and co-design with disabled learners, and
more rigorous accessibility evaluation.

Do not implement these prematurely. Build a foundation that can grow without a rewrite.
