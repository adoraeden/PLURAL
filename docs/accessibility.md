# Accessibility

Accessibility is treated as part of the architecture, not a settings page bolted
on at the end. This document states what is implemented, how it was checked, and
what has **not** been verified. No WCAG conformance is claimed.

## Implemented

### Structure and navigation

- Semantic landmarks: `header`, `nav` with an accessible name, `main` with an
  id, and `footer`. A skip link is the first focusable element and moves focus to
  `main`.
- One `h1` per page and ordered headings below it. Route changes set the document
  title and move the viewport to the top.
- Every interactive control is a native link, button, input, or summary. No
  click-only `div` controls.
- Navigation is a list of links; the current page uses `aria-current` through
  React Router's `NavLink`.

### Keyboard and focus

- All flows are usable without a pointer. Assessment and follow-up questions
  accept number keys `1`–`4` as well as arrow keys and Space on native radio
  groups.
- `:focus-visible` uses a 3 px outline with a 3 px offset, so focus stays visible
  on light and dark surfaces.
- After the follow-up loads, focus moves to its heading. After a follow-up answer
  is recorded, the page scrolls to the top and focuses the result heading. Both
  headings use `tabindex="-1"` so they are focusable without joining the tab
  order.
- Submitting an incomplete assessment does not silently fail: focus moves to the
  first unanswered question and an error is announced.

### Forms and feedback

- Questions are grouped in `fieldset`/`legend`; every option is a labelled radio
  input with a visible text label.
- Selection state uses a border, background, and the checked radio itself. The
  option number is visible text.
- Errors are text, not colour alone: incorrect answers pair a red panel with a
  "✗ Not yet" label; correct answers pair a green label with "✓ Correct".
- The assessment status ("Answered 8 of 10") is visible text and updates in a
  polite live region. Voice feedback uses `role="status"` with `aria-live="polite"`.
- Mastery bars are `role="progressbar"` with an accessible name and
  `aria-valuenow`; the same percentage is also written as text, so the bar is
  never the only source of the value.
- No timer exists, and no state is lost when an answer is changed.

### Reading and perception

- Base text is 18 px (112.5%), with a saved preference for 100%, 115%, or 130% of
  that base, so line length and spacing scale together.
- Default palette contrast, measured from the CSS tokens:
  - body text on paper: **17.2:1**
  - secondary text on paper: **7.5:1**
  - white text on the primary button: **6.7:1**
  - danger text on the danger panel: **6.9:1**
  - ink on the selected-option tint: **15.5:1**
- A saved high-contrast preference switches to black on white and strengthens
  borders independently of the operating-system setting.
- A saved reduced-motion preference and `prefers-reduced-motion` both disable
  smooth scrolling and shorten animations and transitions.
- Explanations are available in structured, simplified, and step-by-step forms,
  and the choice can be changed while reading.
- Read-aloud is opt-in. When enabled, a button reads lesson text, the diagram
  description, and support activities with the browser voice. Nothing plays
  automatically, and stopping or navigating away cancels speech.
- Each diagram is an `aria-hidden` SVG with a full text description in the
  `figcaption`, under the heading "What this diagram shows". The description
  names components, connections, and direction rather than relying on colour or
  shape alone.

### Expression

- The assessment supports pointer selection, keyboard selection, and an optional
  voice path.
- Voice answers only start after a button press. The transcript is shown, matched
  to one option, and recorded **only after the learner confirms**. An unmatched
  transcript offers a retry and never changes the answer.
- If speech recognition is unavailable or permission is denied, the voice controls
  are hidden or explained and every written option still works. The learner is
  never blocked by a microphone.
- PLURAL does not store audio, and the interface states that voice answers are
  not an AAC system or a communication aid replacement.

### Privacy

- Learners are pseudonymous UUIDs with an optional display name. There is no
  email, password, diagnosis, disability category, or medical field.
- Preferences describe presentation and response format, not the person.
- No analytics or third-party tracking scripts are included.

## Evidence

| Check | Result |
| --- | --- |
| Lighthouse accessibility, `/` | 100 |
| Lighthouse accessibility, `/home` | 100 |
| Lighthouse accessibility, `/assessment` | 100 |
| Lighthouse accessibility, `/next-step` | 100 |
| Lighthouse accessibility, `/progress` | 100 |
| Best-practices score on the same pages | 100 |
| Browser keyboard and focus check | Number-key answering, incomplete-answer focus, result-heading focus, and follow-up heading focus verified |
| Browser voice check with a simulated recognition API | Match → confirmation → selected answer; unmatched → retry; no auto-submit |
| Browser fallback check with speech APIs removed | Written options remain, voice buttons are absent, no console errors |
| Production build and lint | Pass (lint reports React style warnings only) |

The audits were run against the local Vite build in Chromium. They are not a
substitute for manual testing with assistive technology.

## Not verified

- No manual screen-reader session with NVDA, JAWS, VoiceOver, or TalkBack.
- No testing at 400% zoom or 320 px width as a formal reflow check.
- No testing with disabled students, and no co-design sessions.
- No formal WCAG 2.2 A/AA audit; the Lighthouse score is a useful signal, not a
  conformance claim.
- Browser speech recognition quality varies by browser, accent, and environment;
  only the interaction design was verified, with a simulated API.
- The SVG diagram is exposed as text only. A learner cannot explore the shapes
  directly, though the description is complete enough to answer the questions.

These gaps are listed rather than hidden. The next accessibility step would be a
moderated session with disabled learners and manual assistive-technology testing,
not another automated score.
