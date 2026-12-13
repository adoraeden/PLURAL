import { useEffect, useRef, useState } from 'react';
import { pluralApi, ApiAssessment, ApiAttemptFeedback, ApiRecommendation, ApiFollowUp, ApiProgress, ApiLesson } from '../lib/api';
import { AccessibilitySettings, LearnerProgress, PipState, SubjectId } from '../types';
import { PRACTICE_QUESTIONS, SUBJECT_COLOR_CLASSES, SUBJECT_WORLDS } from '../data/subjects';
import { playPipSound, speakText } from '../utils/speech';
import { PipCompanionCard, PipMascot } from './PipMascot';

type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = { 0: SpeechRecognitionAlternativeLike };
type SpeechRecognitionEventLike = { results: ArrayLike<SpeechRecognitionResultLike> };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

interface PracticeViewProps {
  initialSubjectFilter?: SubjectId | 'all';
  progress: LearnerProgress;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onAnswerQuestion: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
  apiLearnerId: string | null;
  learnerStatus: 'loading' | 'ready' | 'error';
  learnerError: string | null;
}


function ElectricityJourney({ learnerId, learnerStatus, learnerError, accessibility }: {
  learnerId: string | null;
  learnerStatus: 'loading' | 'ready' | 'error';
  learnerError: string | null;
  accessibility: AccessibilitySettings;
}) {
  const [assessment, setAssessment] = useState<ApiAssessment | null>(null);
  const [lessons, setLessons] = useState<ApiLesson[]>([]);
  const [activeLessonId, setActiveLessonId] = useState('current');
  const [lessonFormat, setLessonFormat] = useState<'structured' | 'simplified' | 'steps'>('structured');
  const [modelVoltage, setModelVoltage] = useState(6);
  const [modelResistance, setModelResistance] = useState(3);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, ApiAttemptFeedback>>({});
  const [recommendation, setRecommendation] = useState<ApiRecommendation | null>(null);
  const [followUp, setFollowUp] = useState<ApiFollowUp | null>(null);
  const [followUpAnswer, setFollowUpAnswer] = useState('');
  const [followUpFeedback, setFollowUpFeedback] = useState<ApiAttemptFeedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceDrafts, setVoiceDrafts] = useState<Record<string, string>>({});
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [listeningQuestion, setListeningQuestion] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    let cancelled = false;
    pluralApi.getElectricityAssessment()
      .then((data) => {
        if (!cancelled) {
          setAssessment(data);
          setActiveLessonId(data.concepts[0]?.id ?? 'current');
          void Promise.all(data.concepts.map((concept) => pluralApi.getLesson(concept.id)))
            .then((items) => { if (!cancelled) setLessons(items); })
            .catch((reason) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load lesson content.'); });
        }
      })
      .catch((reason) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load electricity assessment.'); });
    return () => { cancelled = true; };
  }, []);

  const captureVoiceAnswer = (questionId: string) => {
    const SpeechRecognition = (window as SpeechRecognitionWindow).SpeechRecognition
      ?? (window as SpeechRecognitionWindow).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNotice('Voice answers are not supported in this browser. You can still choose an answer using the buttons.');
      return;
    }
    recognitionRef.current?.stop();
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    setVoiceDrafts((previous) => ({ ...previous, [questionId]: '' }));
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setVoiceNotice('Listening. Say the answer option aloud; you will review it before submission.');
    setListeningQuestion(questionId);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) setVoiceDrafts((previous) => ({ ...previous, [questionId]: transcript }));
    };
    recognition.onerror = () => setVoiceNotice('Voice input could not be captured. Check microphone permission or choose an answer instead.');
    recognition.onend = () => {
      setListeningQuestion((current) => current === questionId ? null : current);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
    try { recognition.start(); }
    catch {
      recognitionRef.current = null;
      setListeningQuestion(null);
      setVoiceNotice('Voice input could not start. Choose an answer using the buttons instead.');
    }
  };

  const stopVoiceCapture = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListeningQuestion(null);
    setVoiceNotice('Voice input stopped. You can review any captured text or choose an answer.');
  };

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const submit = async (questionId: string, selectedOptionId?: string) => {
    if (!learnerId) return;
    const selected = selectedOptionId ?? answers[questionId];
    if (!selected) return;
    setBusy(true); setError(null);
    try {
      const spokenText = voiceDrafts[questionId]?.trim().toLocaleLowerCase();
      const selectedText = assessment?.questions.find((question) => question.id === questionId)?.options
        .find((option) => option.id === selected)?.text.trim().toLocaleLowerCase();
      const confirmedVoice = !!spokenText && !!selectedText && spokenText === selectedText;
      const result = await pluralApi.submitAttempt(learnerId, questionId, selected, confirmedVoice ? 'voice' : 'select');
      const updatedFeedback = { ...feedback, [questionId]: result };
      setFeedback(updatedFeedback);
      const allQuestionsAnswered = !!assessment && assessment.questions.every((question) => updatedFeedback[question.id]);
      if (!result.is_correct || allQuestionsAnswered) {
        const nextRecommendation = await pluralApi.getRecommendation(learnerId);
        setRecommendation(nextRecommendation);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit answer.');
    } finally { setBusy(false); }
  };

  const nextStep = async () => {
    if (!learnerId) return;
    setBusy(true); setError(null);
    try { setRecommendation(await pluralApi.getRecommendation(learnerId)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not get next step.'); }
    finally { setBusy(false); }
  };

  const completeIntervention = async () => {
    if (!learnerId || !recommendation?.assignment) return;
    setBusy(true); setError(null);
    try {
      const assignment = await pluralApi.completeIntervention(learnerId, recommendation.assignment.id);
      setRecommendation({ ...recommendation, assignment });
      const nextQuestion = await pluralApi.getFollowUp(learnerId, assignment.id);
      setError(null);
      setFollowUp(nextQuestion);
      setRecommendation({ ...recommendation, assignment });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not complete intervention.');
    } finally { setBusy(false); }
  };

  const submitFollowUp = async (selectedOptionId?: string) => {
    const selected = selectedOptionId ?? followUpAnswer;
    if (!learnerId || !followUp || !selected) return;
    setBusy(true); setError(null);
    try {
      const spokenText = voiceDrafts[followUp.question.id]?.trim().toLocaleLowerCase();
      const selectedText = followUp.question.options.find((option) => option.id === selected)?.text.trim().toLocaleLowerCase();
      const confirmedVoice = !!spokenText && !!selectedText && spokenText === selectedText;
      setFollowUpFeedback(await pluralApi.submitAttempt(learnerId, followUp.question.id, selected, confirmedVoice ? 'voice' : 'select'));
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not submit follow-up answer.'); }
    finally { setBusy(false); }
  };

  return (
    <section className="flex flex-col gap-5">
      <header>
        <h1 className="font-headline text-headline-lg">Electricity: learn, practise, adapt</h1>
        <p className="text-body-md">Your answers are checked by PLURAL's learning engine. Mastery and progress are saved to your learner record.</p>
      </header>
      {learnerStatus === 'loading' && <p role="status">Connecting your learner profile…</p>}
      {learnerStatus === 'error' && <p role="alert">{learnerError}</p>}
      {error && <p role="alert" className="rounded-lg bg-error-container p-3">{error}</p>}
      {!assessment && !error && <p role="status">Loading electricity questions…</p>}
      {assessment && lessons.length > 0 && (() => {
        const activeLesson = lessons.find((item) => item.concept.id === activeLessonId) ?? lessons[0];
        const content = activeLesson.lesson.content;
        const lessonText = lessonFormat === 'steps'
          ? (content.steps ?? []).map((step, index) => `Step ${index + 1}. ${step}`).join(' ')
          : content[lessonFormat] ?? content.structured ?? '';
        return (
          <section className="rounded-2xl border-2 border-primary/30 p-5 flex flex-col gap-4" aria-labelledby="lesson-library-title">
            <div>
              <p className="text-label-md text-primary font-semibold">UNDERSTAND · LESSON SPACE</p>
              <h2 id="lesson-library-title" className="font-headline text-headline-md">Learn the idea before you practise</h2>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Choose a concept, then switch how it is explained. These are different representations of the same lesson.</p>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Choose a concept">
              {lessons.map((item) => (
                <button key={item.concept.id} type="button" aria-pressed={activeLesson.concept.id === item.concept.id}
                  onClick={() => setActiveLessonId(item.concept.id)}
                  className={`rounded-full border-2 px-4 py-2 text-sm ${activeLesson.concept.id === item.concept.id ? 'border-primary bg-primary text-on-primary' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}>
                  {item.concept.title}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Choose lesson format">
              {([
                ['structured', 'Full explanation'],
                ['simplified', 'Simpler explanation'],
                ['steps', 'Step by step'],
              ] as const).map(([format, label]) => (
                <button key={format} type="button" aria-pressed={lessonFormat === format}
                  onClick={() => setLessonFormat(format)}
                  className={`rounded-lg border px-3 py-2 text-sm ${lessonFormat === format ? 'border-primary bg-turquoise-soft' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}>
                  {label}
                </button>
              ))}
            </div>
            <article className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg">{activeLesson.lesson.title}</h3>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => speakText(lessonText, { rate: accessibility.speechRate, muted: accessibility.voiceMuted, preferredVoiceURI: accessibility.preferredVoiceURI })}
                    disabled={accessibility.voiceMuted} className="rounded-full border border-primary px-3 py-2 text-sm disabled:opacity-50">
                    Read this explanation aloud
                  </button>
                  <button type="button" onClick={() => window.speechSynthesis?.cancel()}
                    className="rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm">
                    Stop audio
                  </button>
                </div>
              </div>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{activeLesson.concept.summary}</p>
              {activeLesson.concept.prerequisites.length > 0 && (
                <p className="text-sm"><span className="font-semibold">Builds on:</span> {activeLesson.concept.prerequisites.map((id) => lessons.find((item) => item.concept.id === id)?.concept.title ?? id).join(', ')}</p>
              )}
              {lessonFormat === 'steps' ? (
                <ol className="list-decimal pl-6 flex flex-col gap-2">{(content.steps ?? []).map((step, index) => <li key={index}>{step}</li>)}</ol>
              ) : <p className="text-body-md leading-relaxed">{lessonText}</p>}
              {!!content.key_points?.length && (
                <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
                  <h4 className="font-semibold mb-2">Remember these points</h4>
                  <ul className="list-disc pl-5 flex flex-col gap-1">{content.key_points.map((point, index) => <li key={index}>{point}</li>)}</ul>
                </div>
              )}
              {content.diagram && (
                <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3">
                  <h4 className="font-semibold">{content.diagram.title}</h4>
                  <p className="text-body-sm mt-1">{content.diagram.description}</p>
                </div>
              )}
              {(activeLessonId === 'ohms_law' || activeLessonId === 'resistance') && (
                <section className="rounded-xl border border-primary/30 p-4 flex flex-col gap-3" aria-labelledby="ohms-model-title">
                  <div>
                    <p className="text-label-md text-primary font-semibold">INTERACTIVE MODEL</p>
                    <h4 id="ohms-model-title" className="font-headline text-title-lg">Explore the relationship between voltage, resistance and current</h4>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">This simplified Ohm’s law model assumes a component with constant resistance. Change one value and observe the calculated current.</p>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Voltage: {modelVoltage} V</span>
                    <input aria-label="Voltage in volts" type="range" min="1" max="12" step="1" value={modelVoltage} onChange={(event) => setModelVoltage(Number(event.target.value))} aria-valuetext={`${modelVoltage} volts`} className="w-full accent-primary" />
                    <span className="flex justify-between text-xs"><span>1 V</span><span>12 V</span></span>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Resistance: {modelResistance} Ω</span>
                    <input aria-label="Resistance in ohms" type="range" min="1" max="12" step="1" value={modelResistance} onChange={(event) => setModelResistance(Number(event.target.value))} aria-valuetext={`${modelResistance} ohms`} className="w-full accent-primary" />
                    <span className="flex justify-between text-xs"><span>1 Ω</span><span>12 Ω</span></span>
                  </label>
                  <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                    <div><p className="text-xs uppercase tracking-wide">Voltage</p><p className="text-title-lg font-bold tabular-nums">{modelVoltage} V</p></div>
                    <div><p className="text-xs uppercase tracking-wide">Resistance</p><p className="text-title-lg font-bold tabular-nums">{modelResistance} Ω</p></div>
                    <div><p className="text-xs uppercase tracking-wide">Current</p><p className="text-title-lg font-bold tabular-nums">{(modelVoltage / modelResistance).toFixed(2)} A</p></div>
                  </div>
                  <p className="text-body-sm" aria-live="polite">Using I = V ÷ R: {modelVoltage} ÷ {modelResistance} = {(modelVoltage / modelResistance).toFixed(2)} amperes. {modelVoltage === 6 && modelResistance === 3 ? 'Try moving either slider to see what changes.' : modelVoltage / modelResistance > 2 ? 'The current is relatively high in this model.' : modelVoltage / modelResistance < 0.5 ? 'The current is relatively low in this model.' : 'The current changes with the voltage-to-resistance ratio.'}</p>
                  <button type="button" onClick={() => { setModelVoltage(6); setModelResistance(3); }} className="self-start rounded-full border border-primary px-3 py-2 text-sm">Reset model</button>
                </section>
              )}

            </article>
          </section>
        );
      })()}
      {assessment && assessment.questions.map((question, index) => {
        const result = feedback[question.id];
        return (
          <article key={question.id} className="rounded-xl border-2 border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <p className="text-label-md text-primary">Question {index + 1} · {assessment.concepts.find((concept) => concept.id === question.concept_id)?.title}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-title-lg">{question.prompt}</h2>
              <button
                type="button"
                disabled={accessibility.voiceMuted}
                onClick={() => speakText(question.prompt, {
                  rate: accessibility.speechRate,
                  muted: accessibility.voiceMuted,
                  preferredVoiceURI: accessibility.preferredVoiceURI,
                })}
                className="min-h-10 px-3 rounded-full border border-primary text-sm disabled:opacity-50"
              >
                Read question aloud
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {question.options.map((option) => (
                <button key={option.id} type="button" disabled={!!result || learnerStatus !== 'ready' || busy}
                  aria-pressed={answers[question.id] === option.id}
                  onClick={() => {
                    setAnswers((previous) => ({ ...previous, [question.id]: option.id }));
                    void submit(question.id, option.id);
                  }}
                  className={`rounded-lg border-2 p-3 text-left min-h-12 ${answers[question.id] === option.id ? 'border-primary bg-turquoise-soft' : 'border-light-outline-variant'}`}>
                  {option.text}
                </button>
              ))}
            </div>
                        {!result && (
              <div className="flex flex-col gap-2">
                <button type="button" disabled={busy || learnerStatus !== 'ready' || listeningQuestion === question.id}
                  onClick={() => captureVoiceAnswer(question.id)}
                  className="self-start rounded-full border border-primary px-4 py-2 text-sm disabled:opacity-50">
                  {listeningQuestion === question.id ? 'Listening…' : 'Answer by voice'}
                </button>
                {listeningQuestion === question.id && (
                  <button type="button" onClick={stopVoiceCapture} className="self-start rounded-full border px-4 py-2 text-sm">
                    Stop listening
                  </button>
                )}
                {voiceDrafts[question.id] && (
                  <div className="rounded-lg border border-primary/40 p-3 flex flex-col gap-2">
                    <p><span className="font-semibold">Heard:</span> “{voiceDrafts[question.id]}”</p>
                    <p className="text-sm">Choose the matching option below to confirm and submit your spoken answer.</p>
                  </div>
                )}
                {voiceNotice && <p role="status" className="text-sm">{voiceNotice}</p>}
              </div>
            )}
            {!result ? (
              <p className="text-sm text-light-on-surface-variant" role="status">
                {answers[question.id] ? 'Saving your answer…' : 'Choose an answer. It will be checked and saved automatically.'}
              </p>
            ) : (
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3">
                <p className="font-bold">{result.is_correct ? 'Correct — well done!' : 'Not quite. Let’s work through it.'}</p>
                <p>{result.explanation}</p>
                {!result.is_correct && (
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">Correct answer:</span>{' '}
                    {question.options.find((option) => option.id === result.correct_option_id)?.text ?? 'Review the explanation above.'}
                  </p>
                )}
                <p className="text-sm mt-1">Estimated mastery: {Math.round(result.p_mastery * 100)}%</p>
              </div>
            )}
          </article>
        );
      })}
      {assessment && (
        <div className="rounded-xl border-2 border-primary p-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Your next learning step</h2>
          <p>PLURAL saves each submitted answer automatically. Once you have answered a question, request a recommendation to receive a targeted activity. Completing that activity unlocks a follow-up question so we can check whether it helped.</p>
          <button type="button" onClick={() => void nextStep()} disabled={!learnerId || busy || Object.keys(feedback).length === 0}
            className="self-start rounded-full bg-primary text-on-primary px-5 py-2 disabled:opacity-50">{recommendation ? 'Refresh recommendation' : 'Get my next learning step'}</button>
          {recommendation && (
            <div className="flex flex-col gap-2">
              <p className="font-semibold">{recommendation.kind === 'assessment' ? 'Keep practising' : recommendation.assignment?.intervention.title}</p>
              <p>{recommendation.reason}</p>
              {recommendation.assignment && (
                <>
                  <p>{String(recommendation.assignment.intervention.content.description ?? recommendation.assignment.intervention.content.text ?? '')}</p>
                  <button
                    type="button"
                    disabled={accessibility.voiceMuted}
                    onClick={() => {
                      const content = recommendation.assignment?.intervention.content;
                      const narration = [
                        recommendation.assignment?.intervention.title,
                        content?.description,
                        content?.text,
                        ...(Array.isArray(content?.steps) ? content.steps : []),
                      ].filter((part): part is string => typeof part === 'string' && part.trim().length > 0).join('. ');
                      if (narration) speakText(narration, {
                        rate: accessibility.speechRate,
                        muted: accessibility.voiceMuted,
                        preferredVoiceURI: accessibility.preferredVoiceURI,
                      });
                    }}
                    className="self-start rounded-full border border-primary px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Read activity aloud
                  </button>
                  <p className="text-sm text-light-on-surface-variant">This activity is assigned to your learner record. It is not marked complete until you finish it below.</p>
                  <button type="button" onClick={() => void completeIntervention()} disabled={busy || !!recommendation.assignment.completed_at}
                    className="self-start rounded-full border-2 border-primary px-5 py-2 disabled:opacity-50">
                    {recommendation.assignment.completed_at ? 'Intervention completed' : 'Complete this learning activity'}
                  </button>
                </>
              )}
            </div>
          )}
          {followUp && (
            <div className="mt-3 rounded-lg border border-primary p-4 flex flex-col gap-3">
              <h3 className="font-semibold">Check what changed</h3>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p>{followUp.question.prompt}</p>
                <button
                  type="button"
                  disabled={accessibility.voiceMuted}
                  onClick={() => speakText(followUp.question.prompt, {
                    rate: accessibility.speechRate,
                    muted: accessibility.voiceMuted,
                    preferredVoiceURI: accessibility.preferredVoiceURI,
                  })}
                  className="min-h-10 px-3 rounded-full border border-primary text-sm disabled:opacity-50"
                >
                  Read question aloud
                </button>
              </div>
              {!followUpFeedback && (
                <div className="flex flex-col gap-2">
                  <button type="button" disabled={busy || listeningQuestion === followUp.question.id}
                    onClick={() => captureVoiceAnswer(followUp.question.id)}
                    className="self-start rounded-full border border-primary px-4 py-2 text-sm disabled:opacity-50">
                    {listeningQuestion === followUp.question.id ? 'Listening…' : 'Answer by voice'}
                  </button>
                  {listeningQuestion === followUp.question.id && (
                    <button type="button" onClick={stopVoiceCapture} className="self-start rounded-full border px-4 py-2 text-sm">
                      Stop listening
                    </button>
                  )}
                  {voiceDrafts[followUp.question.id] && (
                    <p className="text-sm"><span className="font-semibold">Heard:</span> “{voiceDrafts[followUp.question.id]}”. Choose the matching option to confirm.</p>
                  )}
                  {voiceNotice && <p role="status" className="text-sm">{voiceNotice}</p>}
                </div>
              )}
              {followUp.question.options.map((option) => (
                <button key={option.id} type="button" disabled={!!followUpFeedback || busy}
                  aria-pressed={followUpAnswer === option.id}
                  onClick={() => {
                    setFollowUpAnswer(option.id);
                    void submitFollowUp(option.id);
                  }}
                  className={`rounded-lg border p-3 text-left ${followUpAnswer === option.id ? 'border-primary bg-turquoise-soft' : 'border-light-outline-variant'}`}>
                  {option.text}
                </button>
              ))}
              {!followUpFeedback ? (
                <p className="text-sm text-light-on-surface-variant" role="status">
                  {followUpAnswer ? 'Saving your follow-up answer…' : 'Choose an answer. It will be checked and saved automatically.'}
                </p>
              ) : (
                <div role="status" className="rounded-lg bg-light-surface-container-low p-3">
                  <p className="font-semibold">{followUpFeedback.is_correct ? 'Correct — your answer shows progress.' : 'There is still room to practise this concept.'}</p>
                  <p>{followUpFeedback.explanation}</p>
                  {!followUpFeedback.is_correct && (
                    <p className="mt-2 text-sm">
                      <span className="font-semibold">Correct answer:</span>{' '}
                      {followUp.question.options.find((option) => option.id === followUpFeedback.correct_option_id)?.text ?? 'Review the explanation above.'}
                    </p>
                  )}
                  <p>Updated mastery: {Math.round(followUpFeedback.p_mastery * 100)}%</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function PracticeView({
  initialSubjectFilter = 'all',
  progress,
  accessibility,
  onUpdateAccessibility,
  onAnswerQuestion,
  onEnterSubject,
  apiLearnerId,
  learnerStatus,
  learnerError,
}: PracticeViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubjectFilter);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [lastOutcome, setLastOutcome] = useState<'none' | 'correct' | 'incorrect' | 'hint'>('none');

  if (subjectFilter === 'physics') {
    return <ElectricityJourney learnerId={apiLearnerId} learnerStatus={learnerStatus} learnerError={learnerError} accessibility={accessibility} />;
  }

  const filteredQuestions =
    subjectFilter === 'all'
      ? PRACTICE_QUESTIONS
      : PRACTICE_QUESTIONS.filter((q) => q.subjectId === subjectFilter);

  const totalAnswered = Object.keys(progress.answeredQuestions).length;
  const totalCorrect = Object.values(progress.answeredQuestions).filter((a) => a.isCorrect).length;

  const pipPracticeState: PipState =
    totalCorrect === PRACTICE_QUESTIONS.length || lastOutcome === 'correct'
      ? 'celebrating'
      : lastOutcome === 'incorrect'
      ? 'encouraging'
      : lastOutcome === 'hint'
      ? 'explaining'
      : 'thinking';

  const pipPracticeTitle =
    pipPracticeState === 'celebrating'
      ? 'Awesome reasoning!'
      : pipPracticeState === 'encouraging'
      ? 'Let’s unpack that together'
      : pipPracticeState === 'explaining'
      ? 'Here is a step-by-step clue'
      : 'Take your time—Pip is thinking alongside you';

  const pipPracticeMsg =
    pipPracticeState === 'celebrating'
      ? 'You connected the concept cleanly. Try another subject challenge or explore a live lab to push the idea even further.'
      : pipPracticeState === 'encouraging'
      ? 'Missing a first try is part of experimenting. Reveal a step-by-step hint below or jump right into the matching interactive lab to test it hands-on.'
      : pipPracticeState === 'explaining'
      ? 'Read one hint line at a time, then test which option matches the visual cue.'
      : 'Use Read Aloud on any question, reveal hints one step at a time, or open the matching lab whenever you want to see it in action.';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Guided Practice & Challenges
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Explore questions at your own pace with step-by-step hints and audio read-aloud.
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 text-label-lg tabular-nums">
          Mastered: <span className="font-mono text-primary">{totalCorrect}</span> /{' '}
          <span className="font-mono">{PRACTICE_QUESTIONS.length}</span>
          {totalAnswered > 0 && (
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant ml-2">
              ({Math.round((totalCorrect / totalAnswered) * 100)}% accuracy)
            </span>
          )}
        </div>
      </header>

      {/* Pip Practice & Adaptive Coaching Banner */}
      <PipCompanionCard
        compact
        state={pipPracticeState}
        title={pipPracticeTitle}
        message={pipPracticeMsg}
        accessibility={accessibility}
        onToggleMute={() => onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted })}
        onToggleSoundEffects={() =>
          onUpdateAccessibility({ soundEffectsEnabled: !accessibility.soundEffectsEnabled })
        }
        onToggleCaptions={() =>
          onUpdateAccessibility({ captionsEnabled: !accessibility.captionsEnabled })
        }
      />

      <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filter practice by subject">
        <button
          type="button"
          onClick={() => setSubjectFilter('all')}
          className={`min-h-[36px] px-gutter-md rounded-full border-2 text-label-md cursor-pointer ${
            subjectFilter === 'all'
              ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          All Subjects
        </button>
        {SUBJECT_WORLDS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => setSubjectFilter(w.id)}
            className={`min-h-[36px] px-gutter-md rounded-full border-2 text-label-md cursor-pointer ${
              subjectFilter === w.id
                ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            {w.badgeLabel.replace(' Space', '').replace(' Discovery', '')}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-gutter-md">
        {filteredQuestions.map((q) => {
          const world = SUBJECT_WORLDS.find((w) => w.id === q.subjectId)!;
          const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
          const answerState = progress.answeredQuestions[q.id];
          const hintCount = revealedHints[q.id] ?? 0;

          return (
            <article
              key={q.id}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${colors.badgeBg} text-label-md`}>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {world.badgeIcon}
                  </span>
                  <span>{world.badgeLabel}</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPipSound(
                        'listen',
                        accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                      );
                      speakText(`${q.prompt}. Hint: ${q.visualHint}`, {
                        rate: accessibility.speechRate,
                        muted: accessibility.voiceMuted,
                        preferredVoiceURI: accessibility.preferredVoiceURI,
                      });
                    }}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      volume_up
                    </span>
                    <span>Read Aloud</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterSubject(world.id)}
                    className="text-label-md text-primary dark:text-primary-container underline cursor-pointer"
                  >
                    Open Lab
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {q.prompt}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Visual Cue: {q.visualHint}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt, idx) => {
                  const isPicked = answerState?.selectedIndex === idx;
                  const isRightChoice = idx === q.correctIndex;

                  let stateStyle =
                    'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-primary';
                  if (answerState) {
                    if (isRightChoice) {
                      stateStyle =
                        'bg-success-container text-on-success-container border-success';
                    } else if (isPicked && !isRightChoice) {
                      stateStyle =
                        'bg-error-container text-on-error-container border-error';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const correct = idx === q.correctIndex;
                        setLastOutcome(correct ? 'correct' : 'incorrect');
                        playPipSound(
                          correct ? 'celebrate' : 'hint',
                          accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                        );
                        onAnswerQuestion(q.id, idx, correct);
                      }}
                      className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left text-body-md font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                    >
                      <span>{opt}</span>
                      {answerState && isRightChoice && (
                        <span className="material-symbols-outlined text-[20px] shrink-0" aria-label="Correct option">
                          check_circle
                        </span>
                      )}
                      {answerState && isPicked && !isRightChoice && (
                        <span className="material-symbols-outlined text-[20px] shrink-0" aria-label="Try again">
                          info
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Progressive Step-by-Step Hint Drawer */}
              <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLastOutcome('hint');
                      playPipSound(
                        'hint',
                        accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                      );
                      setRevealedHints((prev) => ({
                        ...prev,
                        [q.id]: Math.min(q.stepByStepHint.length, (prev[q.id] ?? 0) + 1),
                      }));
                    }}
                    disabled={hintCount >= q.stepByStepHint.length}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-sunshine-soft text-on-sunshine-soft border border-sunshine text-label-md disabled:opacity-50 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      lightbulb
                    </span>
                    <span>
                      {hintCount === 0
                        ? 'Show Step 1 Hint'
                        : hintCount < q.stepByStepHint.length
                        ? `Show Step ${hintCount + 1} Hint`
                        : 'All Hint Steps Shown'}
                    </span>
                  </button>
                </div>

                {hintCount > 0 && (
                  <ol className="flex flex-col gap-1.5">
                    {q.stepByStepHint.slice(0, hintCount).map((hint, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-lg bg-sunshine-soft/60 dark:bg-sunshine/15 text-body-sm text-on-sunshine-soft dark:text-sunshine-soft"
                      >
                        {hint}
                      </li>
                    ))}
                  </ol>
                )}

                {answerState && (
                  <div
                    className={`p-4 rounded-xl border-2 text-body-md flex flex-col sm:flex-row items-start sm:items-center gap-3 ${
                      answerState.isCorrect
                        ? 'bg-success-container text-on-success-container border-success'
                        : 'bg-warning-container text-on-warning-container border-warning'
                    }`}
                  >
                    <PipMascot
                      state={answerState.isCorrect ? 'celebrating' : 'encouraging'}
                      size="sm"
                    />
                    <div className="flex-1">
                      <p className="font-bold">
                        {answerState.isCorrect
                          ? 'Pip celebrates: Spot on! You connected the concept.'
                          : 'Pip encourages: Good hypothesis—here is why the highlighted answer works:'}
                      </p>
                      <p>{q.explanation}</p>
                      {!answerState.isCorrect && (
                        <button
                          type="button"
                          onClick={() => onEnterSubject(world.id)}
                          className="mt-2 inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-primary text-on-primary text-label-md cursor-pointer"
                        >
                          <span>Adaptive Step: Test this in {world.badgeLabel}</span>
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

interface ProgressViewProps {
  progress: LearnerProgress;
  onEnterSubject: (subjectId: SubjectId) => void;
  onResetProgress: () => void;
  apiLearnerId: string | null;
  learnerStatus: 'loading' | 'ready' | 'error';
}

export function ProgressView({
  progress,
  onEnterSubject,
  onResetProgress,
  apiLearnerId,
  learnerStatus,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [serverProgress, setServerProgress] = useState<ApiProgress | null>(null);
  const [serverProgressError, setServerProgressError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiLearnerId || learnerStatus !== 'ready') return;
    let cancelled = false;
    pluralApi.getProgress(apiLearnerId)
      .then((data) => {
        if (!cancelled) {
          setServerProgress(data);
          setServerProgressError(null);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setServerProgressError(reason instanceof Error ? reason.message : 'Could not load saved learning evidence.');
        }
      });
    return () => { cancelled = true; };
  }, [apiLearnerId, learnerStatus]);

  const totalTopics = SUBJECT_WORLDS.reduce((sum, w) => sum + w.topics.length, 0);
  const completedTopicCount = progress.completedTopics.length;
  const completedLabCount = progress.completedLabs.length;
  const overallPercent = Math.round(
    ((completedLabCount * 2 + completedTopicCount) /
      (SUBJECT_WORLDS.length * 2 + totalTopics)) *
      100
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Learning Progress & Milestones
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Track interactive labs, guided topics, and practice mastery across all five worlds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[38px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-label-md hover:opacity-90 cursor-pointer"
            >
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[38px] px-4 rounded-full bg-error text-on-error text-label-md cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-label-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="rounded-xl border-2 border-primary p-gutter-lg flex flex-col gap-3">
        <h2 className="font-headline text-title-lg">Server-backed learning evidence · Electricity</h2>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">This section shows answers, mastery estimates, and adaptive activities recorded by the learning server. The subject completion and bookmark summaries below are saved locally in this browser.</p>
        {learnerStatus === 'loading' && <p role="status">Connecting to your learner record…</p>}
        {serverProgressError && <p role="alert">{serverProgressError}</p>}
        {serverProgress && (
          <>
            <p>{serverProgress.events.length} recorded answer events · {serverProgress.interventions.length} adaptive activities assigned</p>
            {serverProgress.mastery.length === 0 ? <p>Answer an electricity question to begin building your mastery record.</p> : (
              <ul className="flex flex-col gap-2">
                {serverProgress.mastery.map((item) => (
                  <li key={item.concept_id} className="flex flex-wrap justify-between gap-2">
                    <span>{item.title}</span>
                    <span>{item.assessed ? `${Math.round(item.p_mastery * 100)}% estimated mastery · ${item.attempts_count} attempts` : 'Not assessed yet'}</span>
                  </li>
                ))}
              </ul>
            )}
            {serverProgress.events.length > 0 && (
              <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
                <h3 className="font-semibold mb-2">Recent learning evidence</h3>
                <ol className="flex flex-col gap-2">
                  {serverProgress.events.slice(0, 8).map((event) => (
                    <li key={event.id} className="flex flex-wrap items-start justify-between gap-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-3">
                      <div>
                        <p className="font-medium">{event.concept_title}</p>
                        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {event.is_correct ? 'Answer correct' : 'Answer needs more practice'} · {new Date(event.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">{Math.round(event.p_mastery * 100)}% estimated mastery</span>
                    </li>
                  ))}
                </ol>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">Mastery is an estimate from recorded answers, not a diagnosis or a guarantee of understanding.</p>
              </div>
            )}
            {serverProgress.interventions.length > 0 && (
              <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
                <h3 className="font-semibold mb-2">Adaptive activities</h3>
                <ul className="flex flex-col gap-2">{serverProgress.interventions.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-2">
                    <span>{item.intervention.title}</span>
                    <span>{item.completed_at ? 'Completed' : 'In progress'}</span>
                  </li>
                ))}</ul>
              </div>
            )}
          </>
        )}
        {!serverProgress && !serverProgressError && learnerStatus === 'ready' && <p role="status">Loading saved progress…</p>}
      </section>

      {/* Overall Mastery Bar */}
      <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg">Overall Journey Completion</h2>
          <span className="font-mono text-headline-md text-primary tabular-nums">
            {overallPercent}%
          </span>
        </div>
        <div className="w-full h-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
          <div
            style={{ width: `${Math.max(4, overallPercent)}%` }}
            className="h-full bg-primary rounded-full transition-all duration-300"
          />
        </div>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {completedLabCount} of {SUBJECT_WORLDS.length} Interactive Labs completed ·{' '}
          {completedTopicCount} of {totalTopics} Guided Topics read
        </p>
      </section>

      {/* Per-Subject Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {SUBJECT_WORLDS.map((world) => {
          const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
          const labDone = progress.completedLabs.includes(world.id);
          const topicsDone = world.topics.filter((t) =>
            progress.completedTopics.includes(t.id)
          ).length;
          const pct = Math.round(
            (((labDone ? 2 : 0) + topicsDone) / (2 + world.topics.length)) * 100
          );

          return (
            <article
              key={world.id}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${colors.badgeBg} text-label-md`}>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {world.badgeIcon}
                    </span>
                    <span>{world.badgeLabel}</span>
                  </span>
                  <span className="font-mono text-title-md tabular-nums">{pct}%</span>
                </div>
                <h3 className="font-headline text-title-lg">{world.title}</h3>
                <div className="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    style={{
                      width: `${Math.max(5, pct)}%`,
                      backgroundColor: colors.accentHex,
                    }}
                    className="h-full rounded-full"
                  />
                </div>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Lab: {labDone ? 'Completed' : 'In Progress'} · Topics: {topicsDone}/
                  {world.topics.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterSubject(world.id)}
                className={`self-start min-h-[38px] px-4 rounded-full ${colors.button} font-label text-label-md cursor-pointer`}
              >
                {labDone ? 'Revisit Space' : world.ctaLabel}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
