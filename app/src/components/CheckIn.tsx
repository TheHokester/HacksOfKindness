import { useEffect, useRef, useState } from 'react'
import { MOODS, SYMPTOMS, needsUrgentNotice, type Mood } from '../store'
import { LockNote } from './bits'

interface Props {
  onSave: (mood: Mood | null, symptoms: string[], note: string) => void
  onCancel: () => void
}

export function CheckIn({ onSave, onCancel }: Props) {
  const [step, setStep] = useState<1 | 2>(1)
  const [mood, setMood] = useState<Mood | null>(null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [note, setNote] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  const toggle = (s: string) => setSymptoms((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
  const nothingAdded = symptoms.length === 0 && !note.trim()

  return (
    <div className="mx-auto max-w-xl px-5 pb-16 pt-6">
      <div className="mb-6 flex items-center justify-between">
        <button className="btn min-h-12 px-3 text-base text-ink/75 hover:text-ink" onClick={step === 1 ? onCancel : () => setStep(1)}>
          ← {step === 1 ? 'Cancel' : 'Back'}
        </button>
        <span className="text-base font-medium text-ink/65">Step {step} of 2</span>
      </div>
      <div className="mb-8 h-2 overflow-hidden rounded-full bg-mist-2" aria-hidden="true">
        <div className="h-full rounded-full bg-sky transition-all duration-500" style={{ width: step === 1 ? '50%' : '100%' }} />
      </div>

      {step === 1 && (
        <section>
          <h1 ref={headingRef} tabIndex={-1} className="headline text-4xl outline-none">
            How are you feeling <span className="text-sky-deep">today?</span>
          </h1>
          <p className="mt-3 text-lg text-ink/75">Pick the one that fits best. There’s no wrong answer.</p>

          <div className="mt-8 grid gap-3" role="radiogroup" aria-label="How you're feeling">
            {[...MOODS].reverse().map((m) => (
              <button
                key={m.value}
                role="radio"
                aria-checked={mood === m.value}
                onClick={() => {
                  setMood(m.value)
                  setStep(2)
                }}
                className={`flex min-h-18 items-center gap-4 rounded-2xl border-2 bg-white px-5 text-left text-2xl font-semibold transition hover:border-sky ${
                  mood === m.value ? 'border-sky-deep' : 'border-transparent'
                } shadow-sm`}
              >
                <span className="text-4xl" aria-hidden="true">{m.face}</span>
                {m.label}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border-2 border-dashed border-ink/15 p-5">
            <p className="text-lg font-semibold">Having a really hard day?</p>
            <p className="mt-1 text-base text-ink/75">One tap to log it, with no details. It still counts.</p>
            <button className="btn-ghost mt-4 w-full" onClick={() => onSave(null, [], '')}>
              Not today. Just log a rough day.
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h1 ref={headingRef} tabIndex={-1} className="headline text-4xl outline-none">
            Anything you’ve <span className="text-sky-deep">noticed?</span>
          </h1>
          <p className="mt-3 text-lg text-ink/75">Optional. Tap any that apply, or skip straight to save.</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {SYMPTOMS.map((s) => {
              const on = symptoms.includes(s)
              return (
                <button
                  key={s}
                  aria-pressed={on}
                  onClick={() => toggle(s)}
                  className={`inline-flex min-h-14 items-center gap-2 rounded-full border-2 px-5 text-lg font-medium transition ${
                    on ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink hover:border-sky-deep'
                  }`}
                >
                  <span aria-hidden="true">{on ? '✓' : '+'}</span>
                  {s}
                </button>
              )
            })}
          </div>

          <NoteField value={note} onChange={setNote} />

          {needsUrgentNotice(note) && <UrgentNotice />}

          <div className="mt-8 space-y-4">
            <button className="btn-primary w-full" onClick={() => onSave(mood, symptoms, note.trim())}>
              {nothingAdded ? 'Save, nothing to add' : 'Save check-in'}
            </button>
            <LockNote />
          </div>
        </section>
      )}
    </div>
  )
}

// ---- note field with optional voice typing (browser Web Speech API) ----

type SR = {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> & { length: number } }) => void
  onend: () => void
  onerror: () => void
}

function getRecognizer(): SR | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  if (!Ctor) return null
  const r = new Ctor()
  r.lang = 'en-AU'
  r.interimResults = false
  r.continuous = true
  return r
}

function NoteField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [listening, setListening] = useState(false)
  const recRef = useRef<SR | null>(null)
  const supported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  const valueRef = useRef(value)
  valueRef.current = value

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop()
      return
    }
    const r = getRecognizer()
    if (!r) return
    let base = valueRef.current
    r.onresult = (e) => {
      let text = ''
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript
      onChange((base ? base.trimEnd() + ' ' : '') + text.trim())
    }
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    recRef.current = r
    base = valueRef.current
    r.start()
    setListening(true)
  }

  return (
    <div className="mt-8">
      <label htmlFor="note" className="text-lg font-semibold">
        Anything else? <span className="font-normal text-ink/65">(optional)</span>
      </label>
      <p id="note-hint" className="mt-1 text-base text-ink/65">A few words is plenty, e.g. “slept badly, sore knees”.</p>
      <textarea
        id="note"
        aria-describedby="note-hint"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="mt-3 w-full rounded-2xl border-2 border-ink/15 bg-white p-4 text-lg outline-none focus:border-sky-deep"
      />
      {supported && (
        <div className="mt-3">
          <button
            onClick={toggleMic}
            aria-pressed={listening}
            className={`btn min-h-14 w-full border-2 ${listening ? 'border-bloom bg-bloom/10 text-ink' : 'border-ink/15 bg-white text-ink hover:border-sky-deep'}`}
          >
            <span aria-hidden="true">{listening ? '⏹' : '🎙️'}</span>
            {listening ? 'Stop voice typing' : 'Speak instead of typing'}
          </button>
          <p className="mt-2 text-sm text-ink/60">Voice typing uses your browser’s speech service.</p>
        </div>
      )}
    </div>
  )
}

export function UrgentNotice() {
  return (
    <div role="alert" className="mt-6 rounded-2xl border-2 border-bloom bg-[#fdeeed] p-5">
      <p className="text-lg font-bold">If this feels urgent, please get help now.</p>
      <p className="mt-1 text-base">
        Call <strong>000</strong> in an emergency, or contact your doctor or care team. This app can’t give medical advice or emergency support.
      </p>
    </div>
  )
}
