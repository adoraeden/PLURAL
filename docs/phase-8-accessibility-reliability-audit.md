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

## Manual verification still required

These checks cannot be truthfully marked complete from repository CI alone:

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
