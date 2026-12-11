# Demo script

A three-minute walkthrough of the complete journey. The goal is to show one
learner moving from no evidence to a specific support activity and a changed
mastery estimate, with the reasoning visible at every step.

## Before recording

1. Start the backend and frontend.
2. Use a fresh learner so the assessment and recommendation are not pre-filled.
3. Keep the browser at 100% zoom, with the window at a readable size.
4. If voice answers will be shown, use a browser with speech recognition and a
   working microphone. Otherwise skip that beat and say why; the written fallback
   is part of the design.
5. Have `/progress` open in a second tab only if you want to show it later; do not
   pre-open it on the recorded tab.

## Walkthrough

### 1. Landing and framing (20 seconds)

- Open `/`.
- Say: "PLURAL is a disability-centred adaptive STEM learning platform. The first
  journey is electricity, and accessibility is built into the structure, not
  added as a settings page."
- Point at the three pillars: **UNDERSTAND**, **ADAPT**, **EXPRESS**.

### 2. Onboarding (25 seconds)

- Open **Start learning**.
- Enter a display name, choose **Simplified** explanations and **Larger** text.
- Turn on read-aloud and choose **Offer voice answers**.
- Say: "These are presentation preferences, not a diagnosis. There is no medical
  data and no disability category."
- Save.

### 3. Lesson (35 seconds)

- Open **Electric current**.
- Switch between **Structured**, **Simplified**, and **Step by step**.
- Show the circuit diagram and its text description.
- Press **Read this activity aloud** if read-aloud is on, then stop it.
- Say: "The diagram is described in text, and the same idea is available in three
  formats. Nothing depends on seeing the drawing or hearing the audio."

### 4. Assessment (45 seconds)

- Open the assessment.
- Answer using the number keys for at least one question.
- Deliberately leave one question blank and press submit to show the error and
  focus move, then answer it.
- If voice is available, use **Answer by voice** on one question: show the
  transcript, the matched option, and the explicit **Use this answer** button.
  Say: "Voice never submits by itself, and the written options still work."
- Submit all 10 answers.

### 5. Result and diagnosis-free feedback (20 seconds)

- Show the score and the per-concept mastery bars.
- Point out that one concept is low while the others are high.
- Say: "Marking happens on the server. These are mastery estimates, not grades
  and not a diagnosis."

### 6. Adaptive next step (35 seconds)

- Open **Next step**.
- Read the weak concept and the reason aloud: for example, "Voltage is your
  lowest assessed concept at 18%; 2 of your 2 answers were incorrect."
- Open **How PLURAL chose this** and point at the named rule.
- Say: "This is a transparent rule over BKT mastery and the prerequisite graph.
  There is no hidden model choosing the activity."
- Mark the activity complete.

### 7. Follow-up and updated mastery (25 seconds)

- Answer the follow-up question.
- Show the before and after mastery values.
- Say: "The estimate moves with evidence. One answer changes it, but it does not
  jump to certainty."
- Open **Progress**.

### 8. Progress and close (20 seconds)

- Show the mastery list, the timeline entry that was just created, and the
  completed support activity.
- Close with: "The journey is complete: understand, adapt, express, and see the
  evidence. The limits are documented too: no diagnosis, no claim of real-world
  learning gains, and accessibility tested but not yet with disabled students."

## Optional beats

- Show the high-contrast and reduced-motion preferences in **Support settings**.
- Show a direct refresh on `/progress` to prove the client-side route works on the
  deployed host.
- Show the mobile-width layout if the recording has time.

## Failure fallbacks

| If this fails | Say and do |
| --- | --- |
| Backend is asleep (Render free) | "The free API sleeps when idle; the first request wakes it." Retry once. |
| Voice recognition is unavailable | "This browser has no speech recognition, so the voice control is hidden. The written and keyboard paths are the same assessment." |
| Microphone permission denied | Show the message and continue with selection. |
| A network error appears | Read the visible alert, retry, and do not hide it. |
| Time is short | Skip the lesson format switching and the voice beat; keep onboarding → assessment → next step → follow-up → progress. |

## Do not say

- "This diagnoses dyslexia / ADHD / any disability."
- "This proves disabled students learn better."
- "This is WCAG compliant" or "fully accessible."
- "The AI tutor adapts the lesson" — the runtime adaptation is BKT plus visible
  rules; Adaption is an offline content experiment.
