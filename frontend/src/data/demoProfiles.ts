import { DemoLearnerPreset } from '../types';
import { MAYA_AVATAR_URL } from './subjects';

export const AARAV_AVATAR_URL = '/src/assets/images/avatar_aarav_1797076335199.jpg';
export const SAM_AVATAR_URL = '/src/assets/images/avatar_sam_1797076336424.jpg';

export const PHYSICS_CIRCUIT_ILLUSTRATION_URL =
  '/src/assets/images/physics_electricity_circuit_1797076334035.jpg';
export const PHYSICS_SERIES_PARALLEL_URL =
  '/src/assets/images/physics_series_parallel_1797076336056.jpg';

export const DEMO_LEARNER_PRESETS: DemoLearnerPreset[] = [
  {
    id: 'maya',
    name: 'Maya Lin',
    shortName: 'Maya',
    avatarUrl: MAYA_AVATAR_URL,
    avatarAlt: 'Illustrated portrait of fictional learner Maya Lin',
    accentColor: 'primary',
    modalityLabel: 'Reading + Audio Support',
    headline: 'Dyslexia-Friendly Presentation & Reading Support',
    summary:
      'Demonstrates wider letter and line spacing, larger warm-paper typography, chunked line-by-line highlights, and friendly read-aloud captions.',
    keySupports: [
      'Generous letter & line spacing with large text scale',
      'Line-by-line reading chunks paired with visual diagrams',
      'On-demand friendly voice read-aloud with always-visible captions',
      'Calm warm-paper contrast without dense walls of text',
    ],
    pipGreeting:
      'Hi Maya! I opened extra reading spacing and live captions so we can take each science idea one clear line at a time.',
    pipState: 'welcoming',
    accessibilityPatch: {
      theme: 'light',
      textScale: 'large',
      dyslexiaSpacing: true,
      highContrast: false,
      reduceMotion: false,
      autoTranscript: true,
      captionsEnabled: true,
      speechRate: 0.9,
      focusSegmentsMode: false,
      keyboardFirstMode: false,
    },
    teacherSnapshot: {
      overallMasteryPct: 82,
      sessionsCompleted: 9,
      avgSegmentMinutes: 11,
      currentFocusTopic: 'Physics: Simple & Parallel Electric Circuits',
      conceptMastery: [
        {
          subjectId: 'physics',
          subjectName: 'Physics',
          concept: 'Ohm’s Law & Simple Circuits',
          masteryPct: 86,
          status: 'Strong',
        },
        {
          subjectId: 'biology',
          subjectName: 'Biology',
          concept: 'Photosynthesis Inputs & Plant Cells',
          masteryPct: 91,
          status: 'Strong',
        },
        {
          subjectId: 'chemistry',
          subjectName: 'Chemistry',
          concept: 'pH Indicators & Neutralization',
          masteryPct: 79,
          status: 'Developing',
        },
        {
          subjectId: 'math',
          subjectName: 'Mathematics',
          concept: 'Multi-Step Ratio Word Problems',
          masteryPct: 68,
          status: 'Needs Check-In',
        },
      ],
      progressTimeline: [
        {
          dateLabel: 'Session 7',
          activity: 'Biology — Virtual Plant Growth Lab',
          outcome: 'Completed with audio walk-through; 3/3 check questions accurate.',
        },
        {
          dateLabel: 'Session 8',
          activity: 'Physics — Electricity & Series vs. Parallel Lab',
          outcome: 'Tested switch & resistor changes; saved 2 field notes.',
        },
        {
          dateLabel: 'Session 9',
          activity: 'Mathematics — Colour-Coded Ratio Blocks',
          outcome: 'Solved visual ratio builder quickly; requested step-by-step text reading on word problems.',
        },
      ],
      supportAreas: [
        {
          area: 'Multi-sentence word problems in Mathematics',
          observation:
            'Maya solves visual ratio blocks accurately, but slows down when numerical clues are embedded inside dense paragraphs.',
          suggestedIntervention:
            'Keep wide spacing enabled, read each sentence aloud with Pip captions, and pair word problems with colour-coded block representations.',
        },
        {
          area: 'Unfamiliar scientific vocabulary (e.g., “resistance”, “chloroplast”)',
          observation:
            'Pauses when encountering new multi-syllable technical terms without pronunciation cues.',
          suggestedIntervention:
            'Use Pip’s audio read-aloud button on topic headers and introduce 1–2 vocabulary analogies before labs.',
        },
      ],
      pipInterventions: [
        {
          pipState: 'explaining',
          moment: 'During Physics Electricity & Circuits Lab',
          howPipHelped:
            'Broke Ohm’s Law (V = I × R) into a plain-language caption and read the voltage readout aloud when Maya clicked Hear Pip.',
        },
        {
          pipState: 'encouraging',
          moment: 'After first missed Mathematics ratio question',
          howPipHelped:
            'Offered Step 1 Hint visually without penalizing score, guiding Maya to compare 2 blue blocks against 6 blue blocks.',
        },
        {
          pipState: 'celebrating',
          moment: 'Upon completing the Biology Cell Layer Inspector',
          howPipHelped:
            'Celebrated discovery with a gentle chime and prompted Maya to save a quick field note to My Learning.',
        },
      ],
    },
  },
  {
    id: 'aarav',
    name: 'Aarav Patel',
    shortName: 'Aarav',
    avatarUrl: AARAV_AVATAR_URL,
    avatarAlt: 'Illustrated portrait of fictional learner Aarav Patel',
    accentColor: 'coral',
    modalityLabel: 'Short Segments + Checkpoints',
    headline: 'Short Learning Segments, Checkpoints & Reduced Distractions',
    summary:
      'Demonstrates bite-sized 1-step micro-segments, clear checkpoint progress markers, reduced motion, and calm low-clutter pacing.',
    keySupports: [
      'Breaks lessons into short, finishable 2-minute checkpoints',
      'Reduced motion and calmer visual surfaces to minimize distraction',
      'Clear “1 of 3” micro-progress steps with immediate encouragement',
      'Pip nudges gently at checkpoints instead of overwhelming walls of content',
    ],
    pipGreeting:
      'Hey Aarav! Let’s take this in three quick checkpoints—just one small step at a time, with zero clutter.',
    pipState: 'encouraging',
    accessibilityPatch: {
      theme: 'light',
      textScale: 'normal',
      dyslexiaSpacing: false,
      highContrast: false,
      reduceMotion: true,
      autoTranscript: false,
      captionsEnabled: true,
      speechRate: 1.05,
      focusSegmentsMode: true,
      keyboardFirstMode: false,
    },
    teacherSnapshot: {
      overallMasteryPct: 78,
      sessionsCompleted: 11,
      avgSegmentMinutes: 6,
      currentFocusTopic: 'Physics: Series vs. Parallel Bulbs & Forces',
      conceptMastery: [
        {
          subjectId: 'physics',
          subjectName: 'Physics',
          concept: 'Series & Parallel Circuit Checkpoints',
          masteryPct: 88,
          status: 'Strong',
        },
        {
          subjectId: 'science',
          subjectName: 'Science',
          concept: 'Water Cycle & Ecosystem Balance',
          masteryPct: 84,
          status: 'Strong',
        },
        {
          subjectId: 'math',
          subjectName: 'Mathematics',
          concept: 'Polygon Angles & Ratio Scaling',
          masteryPct: 76,
          status: 'Developing',
        },
        {
          subjectId: 'chemistry',
          subjectName: 'Chemistry',
          concept: 'Multi-Step Neutralization Reactions',
          masteryPct: 64,
          status: 'Needs Check-In',
        },
      ],
      progressTimeline: [
        {
          dateLabel: 'Session 9',
          activity: 'Science — Ecosystem Energy Simulator (3 micro-checkpoints)',
          outcome: 'Balanced valley biome in 5 minutes; completed all 3 checkpoints.',
        },
        {
          dateLabel: 'Session 10',
          activity: 'Physics — Electricity Switch & Current Lab',
          outcome: 'High engagement with interactive switch toggle; mastered circuit loop concept.',
        },
        {
          dateLabel: 'Session 11',
          activity: 'Chemistry — Safe Beaker pH Mixer',
          outcome: 'Completed 2 of 4 steps before losing momentum during longer transcript readouts.',
        },
      ],
      supportAreas: [
        {
          area: 'Sustaining attention across long multi-reagent labs',
          observation:
            'Aarav excels in interactive 3–5 minute checkpoints, but disengages when more than 4 simultaneous controls appear on screen.',
          suggestedIntervention:
            'Keep Short Segments mode active so labs reveal one clear goal and checkpoint button at a time.',
        },
        {
          area: 'Checking reasoning before clicking an answer option',
          observation:
            'Occasionally selects the first plausible practice answer quickly without testing the simulation.',
          suggestedIntervention:
            'Encourage using Pip’s “Step 1 Hint” pause cue before submitting answers.',
        },
      ],
      pipInterventions: [
        {
          pipState: 'thinking',
          moment: 'Before submitting a quick guess in Practice',
          howPipHelped:
            'Prompted a quick 1-line visual cue check, helping Aarav spot the parallel circuit branch.',
        },
        {
          pipState: 'celebrating',
          moment: 'Finishing Checkpoint 2 of 3 in Physics Circuits',
          howPipHelped:
            'Delivered an instant milestone check-in so momentum stayed high without needing a long session.',
        },
        {
          pipState: 'encouraging',
          moment: 'Returning after pausing mid-session in Chemistry',
          howPipHelped:
            'Welcomed Aarav right back to the exact beaker step rather than restarting from scratch.',
        },
      ],
    },
  },
  {
    id: 'sam',
    name: 'Sam Rivera',
    shortName: 'Sam',
    avatarUrl: SAM_AVATAR_URL,
    avatarAlt: 'Illustrated portrait of fictional learner Sam Rivera',
    accentColor: 'violet',
    modalityLabel: 'Keyboard-First + Alt Responses',
    headline: 'Keyboard-First Navigation, Screen-Reader Structure & Alternative Responses',
    summary:
      'Demonstrates high-contrast focus outlines, full keyboard shortcuts (Tab, Arrow keys, 1–4 answer selection), screen-reader live regions, and alternative response modes.',
    keySupports: [
      'High-contrast borders & bold yellow focus rings on every interactive control',
      'Direct keyboard shortcuts (keys 1–4 to answer, H for hint, R to read aloud)',
      'Structured ARIA live regions, descriptive alt text, and full transcripts',
      'Alternative response modes: multiple-choice keys, structured sentence builder, or brief typed answer',
    ],
    pipGreeting:
      'Welcome Sam! Keyboard shortcuts and high-contrast focus rings are ready—press 1 to 4 to choose options, or switch to a structured sentence response anytime.',
    pipState: 'listening',
    accessibilityPatch: {
      theme: 'light',
      textScale: 'normal',
      dyslexiaSpacing: false,
      highContrast: true,
      reduceMotion: false,
      autoTranscript: true,
      captionsEnabled: true,
      speechRate: 1.1,
      focusSegmentsMode: false,
      keyboardFirstMode: true,
    },
    teacherSnapshot: {
      overallMasteryPct: 89,
      sessionsCompleted: 10,
      avgSegmentMinutes: 13,
      currentFocusTopic: 'Physics: Ohm’s Law Calculations & Circuit Comparisons',
      conceptMastery: [
        {
          subjectId: 'math',
          subjectName: 'Mathematics',
          concept: 'Equivalent Ratios & Interior Angles',
          masteryPct: 94,
          status: 'Strong',
        },
        {
          subjectId: 'physics',
          subjectName: 'Physics',
          concept: 'Circuit Current & Prism Refraction',
          masteryPct: 90,
          status: 'Strong',
        },
        {
          subjectId: 'chemistry',
          subjectName: 'Chemistry',
          concept: 'pH Scale & Acid-Base Equations',
          masteryPct: 86,
          status: 'Strong',
        },
        {
          subjectId: 'biology',
          subjectName: 'Biology',
          concept: 'Visual Plant Cell Spatial Identification',
          masteryPct: 74,
          status: 'Developing',
        },
      ],
      progressTimeline: [
        {
          dateLabel: 'Session 8',
          activity: 'Physics — Keyboard Slider Prism & Circuit Lab',
          outcome: 'Navigated all sliders with Left/Right arrows; calculated exact current using V = I × R.',
        },
        {
          dateLabel: 'Session 9',
          activity: 'Practice Arena — Alternative Sentence Builder Response',
          outcome: 'Demonstrated strong conceptual mastery using structured explanation prompts.',
        },
        {
          dateLabel: 'Session 10',
          activity: 'Biology — Plant Cell Layer Inspector',
          outcome: 'Used button tabs + audio descriptions to identify organelles accurately.',
        },
      ],
      supportAreas: [
        {
          area: 'Diagram-heavy spatial inspection without button equivalents',
          observation:
            'Sam navigates keyboard-labeled tabs effortlessly, but pure pointer-only SVG hotspots create unnecessary friction.',
          suggestedIntervention:
            'Always pair visual diagrams with focusable keyboard buttons, semantic alt text, and structured text summaries.',
        },
        {
          area: 'Showing deeper explanation beyond multiple choice',
          observation:
            'Frequently understands the underlying principle even when preferring typed or structured sentence responses.',
          suggestedIntervention:
            'Keep alternative response methods (structured sentence builder & keyboard shortcuts) enabled during practice.',
        },
      ],
      pipInterventions: [
        {
          pipState: 'listening',
          moment: 'Switching to Alternative Sentence Response in Practice',
          howPipHelped:
            'Announced the active response mode via ARIA live captions and confirmed Sam’s constructed explanation.',
        },
        {
          pipState: 'explaining',
          moment: 'Exploring the Physics Electricity & Circuit diagram',
          howPipHelped:
            'Delivered a clear spoken + captioned description of battery, switch, resistor, and bulb state changes.',
        },
        {
          pipState: 'celebrating',
          moment: 'Completing 4 consecutive keyboard-navigated circuit checks',
          howPipHelped:
            'Provided concise, screen-reader-friendly milestone confirmation without intrusive popups.',
        },
      ],
    },
  },
];
