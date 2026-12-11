import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

type Preferences = { font: 'standard' | 'rounded' | 'dyslexia'; spacing: 'standard' | 'relaxed' | 'wide'; focusLine: boolean; quiet: boolean; pace: 'self' | 'guided'; reduceMotion: boolean }
const defaults: Preferences = { font: 'standard', spacing: 'standard', focusLine: false, quiet: false, pace: 'self', reduceMotion: false }

export function AccessibilityPage() {
  usePageTitle('Accessibility and learning preferences')
  const [prefs, setPrefs] = useState<Preferences>(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem('plural-accessibility') ?? '{}') } } catch { return defaults }
  })
  useEffect(() => {
    const root = document.documentElement
    root.dataset.readerFont = prefs.font
    root.dataset.readerSpacing = prefs.spacing
    root.dataset.focusLine = String(prefs.focusLine)
    root.dataset.quiet = String(prefs.quiet)
    root.dataset.learningPace = prefs.pace
    root.dataset.motion = prefs.reduceMotion ? 'reduced' : 'normal'
    try { localStorage.setItem('plural-accessibility', JSON.stringify(prefs)) } catch { /* Current session still updates. */ }
  }, [prefs])
  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) { setPrefs((current) => ({ ...current, [key]: value })) }
  return <main className="access-page">
    <header className="access-heading"><span className="section-kicker">YOUR LEARNING SPACE</span><h1>Make PLURAL work for you.</h1><p>Try these settings and see how the reading and learning environment changes. You can combine them, change them whenever you like, and there is no required profile.</p></header>
    <section className="access-group"><h2>📖 Reading and text</h2><div className="access-setting"><div><h3>Reading typeface</h3><p>Choose a type style that feels comfortable. Typeface preferences are personal; no font works for everyone.</p></div><select value={prefs.font} onChange={(e) => update('font', e.target.value as Preferences['font'])}><option value="standard">Standard</option><option value="rounded">Rounded</option><option value="dyslexia">Atkinson Hyperlegible</option></select></div><div className="access-setting"><div><h3>Text and paragraph spacing</h3><p>Increase space between lines and paragraphs to make the page easier to track.</p></div><select value={prefs.spacing} onChange={(e) => update('spacing', e.target.value as Preferences['spacing'])}><option value="standard">Standard</option><option value="relaxed">Relaxed</option><option value="wide">Extra spacing</option></select></div><div className="access-preview"><strong>Reading preview</strong><p>Photosynthesis is the process plants use to turn light energy into chemical energy. You can change the presentation of this text without changing the science.</p></div></section>
    <section className="access-group"><h2>👁 Visual comfort</h2><label className="access-toggle"><span><strong>Reading guide</strong><small>Add a calm horizontal guide across the page to help keep your place while reading.</small></span><input type="checkbox" checked={prefs.focusLine} onChange={(e) => update('focusLine', e.target.checked)} /></label><label className="access-toggle"><span><strong>Reduce visual distractions</strong><small>Use a calmer reading surface and reduce decorative page effects.</small></span><input type="checkbox" checked={prefs.quiet} onChange={(e) => update('quiet', e.target.checked)} /></label><label className="access-toggle"><span><strong>Reduce motion</strong><small>Minimise interface transitions and animated movement.</small></span><input type="checkbox" checked={prefs.reduceMotion} onChange={(e) => update('reduceMotion', e.target.checked)} /></label></section>
    <section className="access-group"><h2>🧭 Learning pace</h2><fieldset><legend>How would you like activities to be paced?</legend><div className="access-choice-row"><label><input type="radio" name="pace" checked={prefs.pace === 'self'} onChange={() => update('pace', 'self')} /><span><strong>My own pace</strong><small>Move through content when you are ready.</small></span></label><label><input type="radio" name="pace" checked={prefs.pace === 'guided'} onChange={() => update('pace', 'guided')} /><span><strong>Guided steps</strong><small>Keep the focus on one activity at a time.</small></span></label></div></fieldset><p className="access-note">These controls currently adjust the frontend presentation. Lesson content and assessment timing are not yet automatically rewritten by every preference.</p></section>
    <div className="access-footer"><button type="button" onClick={() => setPrefs(defaults)}>Reset these preferences</button><Link to="/settings">More support options →</Link><Link to="/home">Back to learning →</Link></div>
  </main>
}
