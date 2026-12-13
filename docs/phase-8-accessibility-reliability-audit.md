# Phase 8 — Accessibility and reliability audit

**Status: in progress.** This document records code-level changes and the checks that still require a real browser and assistive technology. Passing CI is not a substitute for learner-facing verification.

## Reviewed and updated

- Practice questions, adaptive interventions and follow-up questions no longer start speech automatically when content loads or changes. Each has an explicit read-aloud action.
- Voice answers are optional. The browser transcript is shown for review and does not submit by itself; the learner selects a matching answer option to confirm it.
- Voice capture now exposes a stop-listening control and stops when the practice journey unmounts. Unsupported browsers, permission errors and startup failures retain the written-answer path.
- Onboarding traps Tab and Shift+Tab within its modal dialog. When the learner advances to preference selection, focus moves to the first radio option.
- Browser storage reads and writes are guarded. If storage is blocked, the app can fall back to defaults/in-memory state rather than throwing during initialization. Persistence cannot be promised in that situation.
- Lab narration remains user-initiated. Opening a lab or expanding a topic does not autoplay speech.
- Lab completion remains an explicit learner-controlled checkbox and can be reversed. It is a browser-local checklist, not server-recorded mastery.

## Automated verification

The latest voice-capture and onboarding changes passed GitHub Actions run **49070082345**:
- Backend tests: passed.
- Frontend TypeScript/lint: passed.
- Frontend production build: passed.

Other recent Phase 8 regression checks cover learner display-name boundaries, assessment response-mode validation, completed-lab visibility, and disclosure expanded state.

## Local browser verification — 13 December 2026

Environment: Windows, Chrome driven through the DevTools protocol, against the local matched pair (`:3000` frontend, `:8000` FastAPI) from this branch, with a fresh server learner. The checks used the browser accessibility tree and real key presses; they are not screen-reader or physical-device testing.

Verified:

- Backend: 56 tests pass using the project `.venv` (Python 3.12.10). Frontend `tsc --noEmit` passes; `vite build` succeeds (476.35 kB JS, 123.92 kB gzipped, 49.96 kB CSS).
- First-run onboarding: the dialog has `aria-modal` and a labelled title, controls are 48px high, and Tab cycles between the name field and Continue. Pressing Enter in the name field advances to step 2 and focus lands on the first preference radio; arrow keys change the selection; Enter on "Create my learning space" completes setup, creates the server learner (`POST /api/learners`) and saves preferences (`PATCH …/profile`). The dialog has no cancel action and ignores Escape, because setup is a required step.
- Electricity journey: Practice loads the assessment and five lessons; an answer posts to `/api/attempts`, returns feedback and a 61% mastery estimate; Progress reads `/api/learners/{id}/progress` and shows the recorded attempt.
- Focus: a 4px `rgb(245, 184, 0)` ring appears on navigation buttons and sliders after their transition. The onboarding name field now shows a 4px `rgb(245, 184, 0)` focus ring for keyboard focus; pointer-driven autofocus shows only the border change, which is intentional `:focus-visible` behaviour.
- Skip link: "Skip to main content" is the first focusable element and first link in the accessibility tree. Pressing Tab from page start focuses it visibly (fixed, 189×50px, 4px ring); Enter moves focus to `<main id="main-content" tabindex="-1">` and sets `#main-content`.
- Accessible names: navigation exposes "Home", "Explore" and so on in the accessibility tree. The icon ligature text is already excluded with `aria-hidden`; raw `textContent` still contains it, but that is not what assistive technology reads.
- Labs: the battery and resistance sliders expose units through `aria-valuetext` ("6.0 volts", "6 ohms per component") and update on ArrowRight ("7.5 volts"); each is named by its wrapping label.
- Reduced motion: the setting adds `reduce-motion` and reduces transition and animation durations to 1e-05s; `prefers-reduced-motion` rules exist in CSS, but OS-level media emulation was not exercised.
- High contrast and text size: high-contrast surfaces measured 16.2:1 (body) and 17.2:1 (card); Text Size "Large" applied `text-scale-large`.
- Dark theme: body and h1 contrast measured 14.97:1; translucent card colours were not measured precisely.
- Layout: no horizontal overflow or clipped content at 320, 390, 768, 1024, 1280, 1440 or 1920 px; top bar below 1024px, 256px rail at and above 1024px; visible navigation targets at least 48px high.
- Lighthouse on Home: accessibility 1.0, best practices 1.0, SEO 1.0, with no failing audits (heading-order, label-content-name-mismatch and robots-txt all pass).
- Assets: `/favicon.svg` and `/robots.txt` return 200; `index.html` links the SVG icon. A post-reload network capture showed no 4xx responses and no console errors.

Fixed in this milestone and re-verified:

- Pip's Voice and Chimes toggles now include their visible text in `aria-label` ("Muted — unmute Pip voice", "Voice On — mute Pip voice", "Chimes Off — turn on Pip sound chimes", "Chimes On — turn off Pip sound chimes"), so Label in Name passes.
- The Pip companion title is a paragraph rather than an `h3`, removing the skipped heading level. Heading order now passes.
- A skip-to-main-content link precedes the navigation rail and moves focus to the main landmark.
- Enter submits the onboarding name step, and the name field shows a keyboard focus ring.
- `public/favicon.svg`, `public/robots.txt` and the favicon link were added.

Open defects, recorded but not fixed:

- Range slider input height is 10px. The thumb and track are usable with the keyboard, but the pointer target is smaller than the 44px guidance.
- The Pip Voice, Chimes and Captions toggles are 34px high, below the 44px target guidance used elsewhere in the app.
- Translucent card colours in the dark theme were not measured precisely; only body and heading contrast (14.97:1) are recorded.

## Manual verification still required

These checks cannot be truthfully marked complete from repository CI alone. Skip link, forward Tab, Enter-to-continue, radio navigation, lab sliders, reduced motion, viewport and contrast checks now have local browser evidence; Shift+Tab containment, screen-reader, microphone and physical-device checks remain outstanding:

- Open onboarding using keyboard only; verify initial focus, Tab/Shift+Tab containment, radio navigation, visible focus, and sensible focus after completion.
- Test speech recognition in supported browsers with microphone permission granted, denied, dismissed, and unavailable. Confirm stop-listening works and no stale transcript is accidentally attributed to another question.
- Confirm a transcript never submits without explicit option selection and that non-matching speech is recorded as ordinary selection rather than falsely labelled as voice.
- Navigate every interactive lab with keyboard; verify range controls, switches, circuit controls, labels, value announcements and focus visibility.
- Verify reduced-motion settings suppress nonessential movement and transitions without hiding state changes.
- Test narrow mobile and tablet viewports, text scaling, high contrast and dyslexia spacing for clipping, horizontal overflow and lost controls.
- Check with at least one screen reader on a supported platform; verify headings, labels, status announcements, dialogs and dynamic feedback.

## Boundaries and limitations

- Browser speech recognition is browser-dependent and requires microphone permission. Written selection remains available.
- Browser-local identity, preferences and lab completion are not secure account authentication or cross-device persistence.
- No WCAG conformance claim is made.
- No disabled-student co-design or real learner outcome claim is made by this audit.
- Automated CI passing means code type-checks/builds and backend tests pass; it does not establish the manual checks above.
