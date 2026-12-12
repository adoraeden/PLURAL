# Stitch-to-React implementation map

**Source:** `stitch_plural_adaptive_learning_platform.zip`  
**Reference:** `plural_design_system.md` and 29 exported HTML screens.  
**Target branch:** `redesign/student-experience`  
**Rule:** Stitch HTML is a visual/interaction reference, not production React code. Existing API calls, learner records, BKT updates, accessibility behaviour, and route guards must remain authoritative.

## Product boundaries

- The hackathon MVP's complete learning journey remains the electricity/Physics journey.
- Biology/photosynthesis remains a clearly labelled demonstration/extension, not evidence that every subject is complete.
- Mathematics and Chemistry screens are design concepts until backed by complete content, assessment, persistence, and tests.
- Teacher Workspace is preview-only; no teacher dashboard or class-data backend is in the MVP.
- Fictional demo profiles must remain clearly fictional and must not imply diagnoses determine preferences.
- Do not claim WCAG conformance from a visual design export. Test actual keyboard, screen-reader, contrast, focus, touch-target, and reduced-motion behaviour.

## Design system to carry into React

| Area | Stitch reference |
|---|---|
| Voice | Encouraging, plain-spoken, respectful, neurodiversity-affirming |
| Display/body/mono fonts | Fredoka / Nunito Sans / Fira Code |
| Core surfaces | Warm paper `#FAF8F4`, ink `#181C1B`; dark surface `#121615` |
| Primary | Turquoise `#007A70` with white text |
| Subject accents | Biology lime, Physics sky, Mathematics violet, Chemistry pink |
| Other accents | Coral, sunshine yellow |
| Layout | 256px desktop rail; compact tablet rail/drawer; mobile top bar + bottom dock |
| Interaction | 44px minimum targets; visible 3px focus ring; reduced-motion support |
| Shapes | Squircle cards, pill actions, crisp borders; avoid generic SaaS card grids |

The current React stylesheet already has theme variables, responsive rules, focus styling, high-contrast and reduced-motion hooks. Refine these rather than replacing the stylesheet wholesale. Stitch's specified Fredoka/Nunito Sans/Fira Code typography and turquoise-led colour system are the main design-system gaps to reconcile.

## Screen-by-screen mapping

| Stitch export | Existing React route/component | Status and implementation decision |
|---|---|---|
| `home_dashboard` | `/home`, `HomePage.tsx` | Existing API-backed learner home. Align hierarchy, Pip welcome state, subject worlds and continue-learning presentation without replacing live lesson data. |
| `home_dashboard_mobile` | `/home`, responsive CSS | Reference for mobile composition; implement responsive layout, not a duplicate page. |
| `explore_subjects` | Home subject section | MVP: expose Physics/electricity as ready; label other subject worlds as previews/upcoming unless complete. |
| `my_learning` | `/next-step` and `/progress` | Map active learning and saved preferences to real supported data; don't invent library persistence. |
| `progress` | `/progress`, `ProgressPage.tsx` | Keep API-derived mastery/attempts; don't display fictional streaks or unsupported weekly metrics. |
| `physics_learning_space` | `/home` + electricity lesson routes | Use as subject entry reference; don't add incomplete forces/light modules to MVP. |
| `interactive_physics_circuit_lab_ohm_s_law` | Electricity lesson experience | Priority visual/interaction reference. Current lesson route is API-backed; build circuit controls only if connected to real lesson state and tested. |
| `interactive_physics_circuit_lab_mobile` | Same lesson route | Responsive variant; no separate business logic. |
| `interactive_physics_circuit_lab_dark_mode` | Same lesson route | Theme variant; use shared theme tokens. |
| `circuit_challenge_expression_ohm_s_law` | `/assessment` and `/next-step` | Reference for a practical challenge and alternative expression. Keep marking and BKT server-side; don't fabricate scores. |
| `circuit_challenge_expression_mobile` | Same routes | Responsive variant. |
| `interactive_lesson_tablet` | `/lessons/:conceptId` | Responsive variant for existing lesson content. |
| `interactive_lesson_dark_mode` | `/lessons/:conceptId` | Theme variant. |
| `practice_environment` | `/assessment`, `AssessmentPage.tsx` | Existing assessment is authoritative; adapt presentation while retaining answer submission and feedback. |
| `practice_environment_mobile` | `/assessment` | Responsive variant. |
| `assessment_feedback` | `/assessment` result state | Keep actual correctness/explanations from API; offer supported next-step links. |
| `adaptive_intervention_next_step` | `/next-step`, `NextStepPage.tsx` | Existing BKT/rule-engine recommendation is authoritative; align supportive language and step layout. |
| `learning_preferences_support_profiles` | `/start`, `/accessibility` | Preserve individually editable support preferences; example profiles are optional illustrations, never diagnosis-based rules. |
| `accessibility_customisation_centre` | `/accessibility`, `AccessibilityPage.tsx` | Existing controls already affect frontend settings. Audit each control's actual effect; don't expose nonfunctional controls. |
| `help_keyboard_shortcuts` | Product tour / help | Existing product tour is present. Add shortcut guidance only for shortcuts actually implemented. |
| `about_plural` | `/about`, `AboutPage.tsx` | Existing route; align copy and design system. |
| `onboarding_sign_up_student_teacher` | `/start`, `OnboardingPage.tsx` | Student onboarding is in scope. Educator account flow must not imply a functioning teacher workspace. |
| `fictional_demo_profiles` | `/demo`, `DemoPage.tsx` | Clearly label as fictional demonstrations; keep no-diagnosis disclaimer. |
| `teacher_workspace` | `/teacher-demo`, `TeacherDemoPage.tsx` | Preview-only and out of MVP; label prominently as illustrative/non-functional or keep out of primary navigation. |
| `biology_learning_space` | `/learn/photosynthesis`, `PhotosynthesisPage.tsx` | Existing demo extension; preserve but label as demo, not core end-to-end curriculum. |
| `interactive_lesson_photosynthesis` | Same route | Existing demo extension. |
| `chemistry_learning_space` | No complete route | Design preview only; don't imply functional content. |
| `mathematics_geometry_space` | No complete route | Design preview only; don't imply functional content. |
| `spoken_response_voice_interaction_with_pip` | `VoiceAnswer.tsx` in assessment | Existing speech-to-text capability; transcript must be visible and confirmed before submission. |
| `mascot_expressions_interaction_states` | No dedicated Pip component yet | Create reusable, optional Pip component for a small number of states; support text-first equivalent and reduced motion. |

## Priority implementation sequence

### P0 — Preserve and align the core journey
1. Keep the existing API-backed Home, Lesson, Assessment, Next Step and Progress pages.
2. Align shared typography, colour tokens, borders, spacing and responsive navigation with Stitch.
3. Add a reusable, non-blocking Pip component to Home and selected learner feedback states; Pip must never be the only carrier of information.
4. Keep accessibility settings truthful and testable; preserve keyboard and reduced-motion support.
5. Clearly distinguish implemented Physics/electricity, the Photosynthesis demo, and design-only subject previews.

### P1 — Circuit learning experience
1. Inspect the existing electricity lesson data, assessment contract and diagram component before adding controls.
2. Build a functional Ohm's law exploration only where controls can be mathematically correct and accessible by keyboard and screen reader.
3. Use one source of truth for voltage, resistance and calculated current; current is (I=V/R), with a closed/open switch state.
4. Make the challenge's target current and answer/explanation path explicit. Connect assessment to existing server-side marking/BKT only if the question contract supports it; otherwise keep it as a labelled interactive demonstration.

### P2 — Finish and validate
1. Test desktop, tablet, mobile, light and dark layouts.
2. Test keyboard-only operation, focus order, reduced motion, accessible names, diagram descriptions, contrast and 44px touch targets.
3. Run backend tests, frontend lint/typecheck/build and CI.
4. Review the complete diff before making the PR ready for review.

## Non-goals for this hackathon MVP

- Building full Biology, Chemistry and Mathematics curricula.
- Building a real teacher dashboard or class analytics backend.
- Replacing BKT/rule-based adaptation with an untrained neural network.
- Treating a diagnosis or preset as a deterministic learning style.
- Claiming accessibility certification or learner-outcome evidence without validation.
