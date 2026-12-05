import { ArrowLeft, Check, Lock, Mic, Square, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { KINDS, KIND_ORDER, conditionsFor, regionById } from '../data/feed'
import { MOODS, SYMPTOMS, moodLabel, needsUrgentNotice, type Mood } from '../store'
import { Face, LevelBadge } from '../components/ui'

interface Props {
  initialMood?: Mood
  regionId: string
  onSave: (mood: Mood | null, symptoms: string[], note: string) => void
  onCancel: () => void
}

export function CheckIn({ initialMood, regionId, onSave, onCancel }: Props) {
  const [step, setStep] = useState<1 | 2>(initialMood ? 2 : 1)
  const [mood, setMood] = useState<Mood | null>(initialMood ?? null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [note, setNote] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  const toggle = (s: string) => setSymptoms((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
  const nothingAdded = symptoms.length === 0 && !note.trim()
  const conditions = conditionsFor(regionId)
  const region = regionById(regionId)

  return (
    <div className="flex min-h-full flex-col bg-bg">
      {/* top bar */}
      <div className="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur-md" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-3 py-2.5">
          <button
            className="grid size-12 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
            onClick={step === 2 && !initialMood ? () => setStep(1) : onCancel}
            aria-label={step === 2 && !initialMood ? 'Back' : 'Close check-in'}
          >
            {step === 2 && !initialMood ? <ArrowLeft size={22} /> : <X size={22} />}
          </button>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {[1, 2].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= step ? 'bg-accent' : 'bg-surface-2'}`} />
            ))}
          </div>
          <span className="w-12 text-right text-[0.875rem] font-medium text-muted">{step}/2</span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl flex-1 px-4 pb-36 pt-6 sm:px-6">
        {step === 1 && (
          <section className="animate-rise">
            <h1 ref={headingRef} tabIndex={-1} className="text-[2rem] font-bold leading-tight tracking-[-0.02em] outline-none">
              How are you feeling today?
            </h1>
            <p className="mt-2 text-[1.0625rem] text-muted">Pick the one that fits best. There’s no wrong answer.</p>
            <div className="mt-6 grid gap-2.5" role="radiogroup" aria-label="How you're feeling">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  role="radio"
                  aria-checked={mood === m.value}
                  onClick={() => {
                    setMood(m.value)
                    setStep(2)
                  }}
                  className={`flex min-h-[4.5rem] items-center gap-4 rounded-2xl border px-5 text-left text-[1.3rem] font-semibold transition hover:border-accent ${
                    mood === m.value ? 'border-accent bg-accent/10' : 'border-line bg-surface'
                  }`}
                >
                  <span className="text-accent"><Face mood={m.value} size={40} /></span>
                  {m.label}
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-dashed border-line p-5">
              <p className="text-[1.0625rem] font-semibold">Having a really hard day?</p>
              <p className="mt-1 text-[1rem] text-muted">Log it with no details. It still counts.</p>
              <button className="btn-secondary mt-4 w-full" onClick={() => onSave(null, [], '')}>
                Just log a rough day
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="animate-rise">
            {mood !== null && (
              <button onClick={() => setStep(1)} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-2 pr-4 text-[0.9375rem] font-semibold">
                <span className="text-accent"><Face mood={mood} size={26} /></span>
                Feeling {moodLabel(mood).toLowerCase()}
                <span className="text-accent">· Change</span>
              </button>
            )}
            <h1 ref={headingRef} tabIndex={-1} className="text-[2rem] font-bold leading-tight tracking-[-0.02em] outline-none">
              Anything you’ve noticed?
            </h1>
            <p className="mt-2 text-[1.0625rem] text-muted">Optional. Tap any that apply, or save straight away.</p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {SYMPTOMS.map((s) => {
                const on = symptoms.includes(s)
                return (
                  <button
                    key={s}
                    aria-pressed={on}
                    onClick={() => toggle(s)}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-4 text-[1.0625rem] font-medium transition ${
                      on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'
                    }`}
                  >
                    {on && <Check size={17} strokeWidth={3} aria-hidden="true" />}
                    {s}
                  </button>
                )
              })}
            </div>

            <NoteField value={note} onChange={setNote} />
            {needsUrgentNotice(note) && <UrgentNotice />}

            <div className="panel mt-6 p-4">
              <p className="text-[0.9375rem] font-semibold">Saved with today’s conditions in {region.name}</p>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {KIND_ORDER.map((k) => (
                  <li key={k} className="flex items-center gap-2 text-[0.875rem]">
                    <LevelBadge kind={k} level={conditions[k]} size={28} />
                    <span className="leading-tight text-muted">{KINDS[k].title}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[0.875rem] text-muted">So you can look back for patterns. This stays on your phone too.</p>
            </div>
          </section>
        )}
      </div>

      {step === 2 && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg/95 backdrop-blur-md" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.75rem)' }}>
          <div className="mx-auto max-w-2xl px-4 pt-3 sm:px-6">
            <button className="btn-primary w-full" onClick={() => onSave(mood, symptoms, note.trim())}>
              {nothingAdded ? 'Save, nothing to add' : 'Save check-in'}
            </button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[0.875rem] text-muted">
              <Lock size={14} aria-hidden="true" /> Saved only on this device
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// ---- note with optional voice typing (browser Web Speech API) ----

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

function NoteField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [listening, setListening] = useState(false)
  const recRef = useRef<SR | null>(null)
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop()
      return
    }
    if (!Ctor) return
    const r = new Ctor()
    r.lang = 'en-AU'
    r.interimResults = false
    r.continuous = true
    const base = value
    r.onresult = (e) => {
      let text = ''
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript
      onChange((base ? base.trimEnd() + ' ' : '') + text.trim())
    }
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    recRef.current = r
    r.start()
    setListening(true)
  }

  return (
    <div className="mt-7">
      <label htmlFor="note" className="text-[1.0625rem] font-semibold">
        Anything else? <span className="font-normal text-muted">Optional</span>
      </label>
      <div className="relative mt-2.5">
        <textarea
          id="note"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          placeholder="A few words is plenty, like “slept badly, sore knees”"
          className="w-full resize-none rounded-2xl border border-line bg-surface p-4 pr-16 text-[1.0625rem] text-text outline-none placeholder:text-faint focus:border-accent"
        />
        {Ctor && (
          <button
            onClick={toggleMic}
            aria-pressed={listening}
            aria-label={listening ? 'Stop voice typing' : 'Speak instead of typing'}
            className={`absolute bottom-3 right-3 grid size-12 place-items-center rounded-full transition ${
              listening ? 'bg-danger text-white' : 'bg-surface-2 text-accent hover:bg-raised'
            }`}
          >
            {listening && <span className="absolute inset-0 rounded-full bg-danger animate-pulse-ring" aria-hidden="true" />}
            {listening ? <Square size={18} fill="currentColor" /> : <Mic size={22} />}
          </button>
        )}
      </div>
      {Ctor && <p className="mt-2 text-[0.8125rem] text-faint">Voice typing uses your browser’s speech service.</p>}
    </div>
  )
}

export function UrgentNotice() {
  return (
    <div role="alert" className="mt-5 rounded-2xl border-2 border-danger bg-danger/10 p-5">
      <p className="text-[1.0625rem] font-bold">If this feels urgent, please get help now.</p>
      <p className="mt-1">
        Call <strong>000</strong> in an emergency, or contact your doctor or care team. This app can’t give medical advice or emergency support.
      </p>
    </div>
  )
}
