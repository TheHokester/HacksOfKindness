import { useState } from 'react'
import { MOODS, buildSummary, fmtDate, type Entry } from '../store'
import { Pill } from './bits'

interface Props {
  entries: Entry[]
  name: string
  onDelete: (id: string) => void
}

export function Record({ entries, name, onDelete }: Props) {
  const [mode, setMode] = useState<'list' | 'summary'>('list')
  if (mode === 'summary') return <Summary entries={entries} name={name} onDone={() => setMode('list')} />

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="mx-auto max-w-xl px-5 pb-16 pt-8">
      <Pill dark={false}>🔒 Private · only on this device</Pill>
      <h1 className="headline mt-4 text-4xl">
        My <span className="text-sky-deep">record</span>
      </h1>

      <div className="card mt-6 bg-ink text-white">
        <h2 className="text-2xl font-bold">Seeing your doctor soon?</h2>
        <p className="mt-2 text-lg text-white/80">
          Turn your check-ins into a short summary. You can read and change it before you share it with anyone.
        </p>
        <button className="btn-primary mt-5 w-full" onClick={() => setMode('summary')} disabled={!entries.length}>
          Prepare a summary →
        </button>
      </div>

      <h2 className="mt-10 text-xl font-bold">All check-ins ({entries.length})</h2>
      {sorted.length === 0 && <p className="mt-3 text-lg text-ink/75">Nothing here yet. Your check-ins will appear here.</p>}
      <ul className="mt-4 space-y-3">
        {sorted.map((e) => (
          <EntryRow key={e.id} e={e} onDelete={() => onDelete(e.id)} />
        ))}
      </ul>
    </div>
  )
}

function EntryRow({ e, onDelete }: { e: Entry; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const m = MOODS.find((x) => x.value === e.mood)
  return (
    <li className="card p-5">
      <div className="flex items-start gap-4">
        <span className="text-4xl" aria-hidden="true">{m ? m.face : '🌧️'}</span>
        <div className="min-w-0 flex-1">
          <p className="text-base text-ink/65">{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <p className="text-xl font-bold">{m ? m.label : 'Rough day, no details'}</p>
          {e.symptoms.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Noticed">
              {e.symptoms.map((s) => (
                <li key={s} className="rounded-full bg-mist px-3 py-1 text-base">{s}</li>
              ))}
            </ul>
          )}
          {e.note && <p className="mt-2 text-lg text-ink/85">“{e.note}”</p>}
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        {confirming ? (
          <>
            <button className="btn min-h-12 px-4 text-base text-ink/75" onClick={() => setConfirming(false)}>Keep</button>
            <button className="btn min-h-12 bg-bloom px-4 text-base text-white" onClick={onDelete}>Yes, delete</button>
          </>
        ) : (
          <button className="btn min-h-12 px-4 text-base text-ink/65 hover:text-ink" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
    </li>
  )
}

function Summary({ entries, name, onDone }: { entries: Entry[]; name: string; onDone: () => void }) {
  const [days, setDays] = useState(14)
  const [text, setText] = useState(() => buildSummary(entries, 14, name))
  const [edited, setEdited] = useState(false)
  const [stage, setStage] = useState<'edit' | 'review'>('edit')
  const [copied, setCopied] = useState(false)

  const pickRange = (d: number) => {
    if (edited && !confirm('Changing the time period will replace your edits. Continue?')) return
    setDays(d)
    setText(buildSummary(entries, d, name))
    setEdited(false)
  }

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const download = () => {
    const blob = new Blob([text], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `wellbeing-summary-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="mx-auto max-w-xl px-5 pb-16 pt-6">
      <button className="btn min-h-12 px-3 text-base text-ink/75 hover:text-ink print:hidden" onClick={stage === 'edit' ? onDone : () => setStage('edit')}>
        ← {stage === 'edit' ? 'Back to my record' : 'Back to editing'}
      </button>

      {stage === 'edit' ? (
        <>
          <h1 className="headline mt-4 text-4xl">
            Prepare a <span className="text-sky-deep">summary</span>
          </h1>
          <p className="mt-3 text-lg text-ink/75">Change anything you like. Remove what you’d rather keep private.</p>

          <fieldset className="mt-6">
            <legend className="text-lg font-semibold">Time period</legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  aria-pressed={days === d}
                  onClick={() => pickRange(d)}
                  className={`btn min-h-14 px-2 text-lg ${days === d ? 'bg-ink text-white' : 'border-2 border-ink/15 bg-white text-ink'}`}
                >
                  {d} days
                </button>
              ))}
            </div>
          </fieldset>

          <label htmlFor="summary" className="mt-6 block text-lg font-semibold">Your summary</label>
          <textarea
            id="summary"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setEdited(true)
            }}
            rows={18}
            className="mt-3 w-full rounded-2xl border-2 border-ink/15 bg-white p-4 font-mono text-base leading-relaxed outline-none focus:border-sky-deep"
          />
          <button className="btn-primary mt-6 w-full" onClick={() => setStage('review')}>
            Review before sharing →
          </button>
        </>
      ) : (
        <>
          <h1 className="headline mt-4 text-4xl print:hidden">
            Check it <span className="text-sky-deep">looks right</span>
          </h1>
          <div className="mt-4 rounded-2xl bg-sky/15 p-4 text-lg print:hidden">
            <strong>This is exactly what will be shared.</strong> Nothing leaves this device unless you copy, download or print it.
          </div>
          <pre className="card mt-6 whitespace-pre-wrap font-sans text-lg leading-relaxed print:shadow-none">{text}</pre>
          <div className="mt-6 grid gap-3 print:hidden">
            <button className="btn-primary" onClick={copy}>{copied ? '✓ Copied' : 'Copy text'}</button>
            <div className="grid grid-cols-2 gap-3">
              <button className="btn-ghost" onClick={download}>Download</button>
              <button className="btn-ghost" onClick={() => window.print()}>Print</button>
            </div>
          </div>
          <p className="mt-6 text-base text-ink/65 print:hidden">
            This summary is your own record. It doesn’t diagnose anything or suggest treatment.
          </p>
        </>
      )}
    </div>
  )
}
