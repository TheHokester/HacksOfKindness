import { ArrowLeft, Check, Copy, Download, FileText, Lock, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { recordEvent } from '../badges'
import { KINDS, KIND_ORDER, LEVELS, conditionsFor, regionById, type Conditions, type Kind } from '../data/feed'
import { buildSummary, byDay, dayKey, fmtDate, fmtTime, moodLabel, type Entry, type Settings } from '../store'
import { Face, LevelBadge, LevelPill, SectionTitle } from '../components/ui'

interface Props {
  entries: Entry[]
  settings: Settings
  onDelete: (id: string) => void
}

export function Record({ entries, settings, onDelete }: Props) {
  const [mode, setMode] = useState<'list' | 'summary'>('list')
  if (mode === 'summary') return <Summary entries={entries} settings={settings} onBack={() => setMode('list')} />

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pt-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-muted">
            <Lock size={15} aria-hidden="true" /> Private · only on this device
          </p>
          <h1 className="mt-1 text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.02em]">My record</h1>
        </div>
      </header>

      <MoodCalendar entries={entries} regionId={settings.region} />

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="panel overflow-hidden lg:order-1" aria-labelledby="all-h">
          <SectionTitle>
            <span id="all-h">All check-ins · {entries.length}</span>
          </SectionTitle>
          {sorted.length === 0 && <p className="px-5 py-6 text-muted">Nothing here yet. Your check-ins will appear here.</p>}
          <ul className="divide-y divide-line">
            {sorted.map((e) => (
              <EntryRow key={e.id} e={e} onDelete={() => onDelete(e.id)} />
            ))}
          </ul>
        </section>

        <aside className="lg:order-2">
          <div
            className="panel p-6 lg:sticky lg:top-6"
            style={{ background: 'radial-gradient(120% 100% at 0% 0%, color-mix(in srgb, var(--app-accent) 18%, transparent), transparent 65%), var(--app-surface)' }}
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-accent text-on-accent">
              <FileText size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-[1.5rem] font-bold leading-tight">Seeing your doctor soon?</h2>
            <p className="mt-2 text-[1.0625rem] text-muted">
              Turn your check-ins into a short summary. You read it and change anything before you decide to share.
            </p>
            <button className="btn-primary mt-5 w-full" onClick={() => setMode('summary')} disabled={!entries.length}>
              Prepare a summary
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

// ---------- mood calendar: one tile per day, marker on high-heat / high-illness days ----------

const WEEKS = 4
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function calendarDays() {
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (WEEKS - 1) * 7)
  return Array.from({ length: WEEKS * 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

function MoodCalendar({ entries, regionId }: { entries: Entry[]; regionId: string }) {
  const map = byDay(entries)
  const todayKey = dayKey(new Date())
  const now = new Date()
  const cells = calendarDays().map((d) => {
    const k = dayKey(d)
    const e = map.get(k)
    const future = d > now && k !== todayKey
    const c = e?.conditions ?? conditionsFor(regionId, d)
    const flagged = !future && (c.heat >= 4 || c.air >= 4)
    return { d, k, e, c, future, flagged, isToday: k === todayKey }
  })
  const latest = [...cells].reverse().find((c) => c.e)
  const [sel, setSel] = useState<string>(latest?.k ?? todayKey)
  const selected = cells.find((c) => c.k === sel) ?? cells[cells.length - 1]

  const harder = cells.filter((c) => c.e && (c.e.mood === null || c.e.mood <= 2))
  const harderHot = harder.filter((c) => c.c.heat >= 4).length
  const region = regionById(regionId)
  const first = cells[0].d
  const last = cells[cells.length - 1].d

  return (
    <section className="panel overflow-hidden" aria-labelledby="cal-h">
      <SectionTitle>
        <span id="cal-h">
          {fmtDate(first, { day: 'numeric', month: 'short' })} to {fmtDate(last, { day: 'numeric', month: 'short' })} · {region.name}
        </span>
      </SectionTitle>
      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          {harder.length >= 2 && harderHot >= 2 && (
            <p className="mb-4 text-[1.0625rem] font-semibold">
              {harderHot} of your {harder.length} harder days were also high-heat days.
              <span className="block text-[0.9375rem] font-normal text-muted">Something you might mention to your doctor. It isn’t a diagnosis.</span>
            </p>
          )}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="group" aria-label="Mood calendar">
            {WEEKDAYS.map((w) => (
              <span key={w} className="pb-1 text-center text-[0.8125rem] font-semibold text-muted" aria-hidden="true">
                {w.slice(0, 1)}
              </span>
            ))}
            {cells.map((c) => {
              const isSel = c.k === selected.k
              const label = `${fmtDate(c.d, { weekday: 'long', day: 'numeric', month: 'long' })}: ${
                c.e ? moodLabel(c.e.mood) : c.future ? 'upcoming' : 'no check-in'
              }${c.flagged ? '. Heatwave or poor air nearby' : ''}`
              return (
                <button
                  key={c.k}
                  disabled={c.future}
                  aria-label={label}
                  aria-pressed={isSel}
                  onClick={() => setSel(c.k)}
                  className={`relative grid aspect-square place-items-center rounded-xl transition ${
                    c.e
                      ? 'bg-surface-2 text-accent hover:bg-raised'
                      : c.future
                        ? 'opacity-30'
                        : 'border border-dashed border-line text-faint hover:border-accent'
                  } ${c.isToday && !c.e ? 'border-accent' : ''} ${isSel ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''}`}
                >
                  <span className={`absolute left-1.5 top-0.5 text-[0.625rem] sm:top-1 sm:text-[0.6875rem] font-semibold ${c.isToday ? 'text-accent' : 'text-faint'}`} aria-hidden="true">
                    {c.d.getDate()}
                  </span>
                  {c.flagged && (
                    <span
                      className="absolute right-1.5 top-1.5 size-2 rounded-full"
                      style={{ background: `var(--lv${Math.max(c.c.heat, c.c.air)})`, boxShadow: `0 0 6px var(--lv${Math.max(c.c.heat, c.c.air)})` }}
                      aria-hidden="true"
                    />
                  )}
                  {c.e && (
                    <span className="mt-3 grid w-[50%] place-items-center sm:mt-2 sm:w-[58%] [&>svg]:h-auto [&>svg]:w-full" aria-hidden="true">
                      <Face mood={c.e.mood} size={40} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.8125rem] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-lv4" /> Heatwave or poor air nearby
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3.5 rounded border border-dashed border-line" /> No check-in
            </span>
          </p>
        </div>

        <DayDetail cell={selected} />
      </div>
    </section>
  )
}

function DayDetail({ cell }: { cell: { d: Date; e?: Entry; c: Conditions; future: boolean } }) {
  const { d, e, c } = cell
  return (
    <div className="rounded-2xl bg-surface-2 p-5" aria-live="polite">
      <p className="text-[0.9375rem] font-medium text-muted">{fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      {e ? (
        <>
          <div className="mt-3 flex items-center gap-3.5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-on-accent">
              <Face mood={e.mood} size={34} />
            </span>
            <div>
              <p className="text-xl font-bold">{e.mood === null ? 'Rough day, no details' : moodLabel(e.mood)}</p>
              <p className="text-[0.9375rem] text-muted">Checked in at {fmtTime(e.date)}</p>
            </div>
          </div>
          {e.symptoms.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Noticed">
              {e.symptoms.map((s) => (
                <li key={s} className="rounded-full border border-line bg-surface px-3 py-1 text-[0.9375rem]">{s}</li>
              ))}
            </ul>
          )}
          {e.note && <p className="mt-3 text-[1.0625rem]">{e.note}</p>}
        </>
      ) : (
        <p className="mt-3 text-xl font-bold text-muted">No check-in</p>
      )}
      <p className="mt-5 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-muted">Conditions nearby</p>
      <ul className="mt-2 space-y-2">
        {KIND_ORDER.map((k) => (
          <li key={k} className="flex items-center gap-3">
            <LevelBadge kind={k} level={c[k]} size={30} />
            <span className="flex-1 text-[0.9375rem]">{KINDS[k].title}</span>
            <LevelPill level={c[k]} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function EntryRow({ e, onDelete }: { e: Entry; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <li className="px-5 py-4">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 text-accent"><Face mood={e.mood} size={38} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <p className="text-[1.125rem] font-bold">{e.mood === null ? 'Rough day, no details' : moodLabel(e.mood)}</p>
            <p className="text-[0.875rem] text-faint">{fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {fmtTime(e.date)}</p>
          </div>
          {e.symptoms.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Noticed">
              {e.symptoms.map((s) => (
                <li key={s} className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-[0.875rem]">{s}</li>
              ))}
            </ul>
          )}
          {e.note && <p className="mt-2 text-[1rem] text-muted">{e.note}</p>}
          <div className="mt-2 flex items-center justify-between gap-2">
            {e.conditions ? (
              <span className="flex gap-1.5" aria-label="Local conditions that day">
                {(['resp', 'heat', 'air', 'pollen'] as Kind[]).map((k) => (
                  <span key={k} title={`${KINDS[k].title}: ${LEVELS[e.conditions![k]].label}`}>
                    <LevelBadge kind={k} level={e.conditions![k]} size={22} />
                  </span>
                ))}
              </span>
            ) : <span />}
            {confirming ? (
              <span className="flex gap-1">
                <button className="btn-quiet min-h-10 text-[0.9375rem]" onClick={() => setConfirming(false)}>Keep</button>
                <button className="btn min-h-10 bg-danger px-3 text-[0.9375rem] text-white" onClick={onDelete}>Delete</button>
              </span>
            ) : (
              <button className="grid size-10 place-items-center rounded-full text-faint hover:bg-surface-2 hover:text-text" onClick={() => setConfirming(true)} aria-label="Delete this check-in">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

// ---------- summary: edit → review → share ----------

function Summary({ entries, settings, onBack }: { entries: Entry[]; settings: Settings; onBack: () => void }) {
  const [days, setDays] = useState(14)
  const [withConditions, setWithConditions] = useState(false)
  const [text, setText] = useState(() => buildSummary(entries, 14, settings, false))
  const [edited, setEdited] = useState(false)
  const [stage, setStage] = useState<'edit' | 'review'>('edit')
  const [copied, setCopied] = useState(false)

  const regenerate = (d: number, c: boolean) => {
    if (edited && !confirm('This will replace your edits. Continue?')) return
    setDays(d)
    setWithConditions(c)
    setText(buildSummary(entries, d, settings, c))
    setEdited(false)
  }
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    a.download = `wellbeing-summary-${dayKey(new Date())}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-4 sm:px-6 lg:pt-8">
      <button className="btn-quiet -ml-2 print:hidden" onClick={stage === 'edit' ? onBack : () => setStage('edit')}>
        <ArrowLeft size={20} aria-hidden="true" /> {stage === 'edit' ? 'My record' : 'Back to editing'}
      </button>

      <ol className="mt-3 flex gap-2 text-[0.875rem] font-semibold print:hidden" aria-label="Steps">
        {['Edit', 'Review', 'Share'].map((s, i) => {
          const active = (stage === 'edit' && i === 0) || (stage === 'review' && i >= 1)
          return (
            <li key={s} className={`flex items-center gap-2 rounded-full px-3 py-1 ${active ? 'bg-accent/15 text-accent' : 'text-faint'}`}>
              <span className="grid size-5 place-items-center rounded-full border border-current text-[0.75rem]">{i + 1}</span>
              {s}
            </li>
          )
        })}
      </ol>

      {stage === 'edit' ? (
        <div className="animate-rise">
          <h1 className="mt-4 text-[2rem] font-bold leading-tight tracking-[-0.02em]">Prepare a summary</h1>
          <p className="mt-2 text-[1.0625rem] text-muted">Change anything. Remove what you’d rather keep private.</p>

          <div className="panel mt-5 divide-y divide-line">
            <fieldset className="p-4">
              <legend className="sr-only">Time period</legend>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    aria-pressed={days === d}
                    onClick={() => regenerate(d, withConditions)}
                    className={`min-h-12 rounded-lg text-[1rem] font-semibold transition ${days === d ? 'bg-accent text-on-accent' : 'text-muted hover:text-text'}`}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
              <span>
                <span className="block font-semibold">Include local conditions</span>
                <span className="block text-[0.9375rem] text-muted">Heat, air quality and illness levels from public sources</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={withConditions}
                onChange={(e) => regenerate(days, e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative h-8 w-14 shrink-0 rounded-full bg-raised transition peer-checked:bg-accent peer-focus-visible:outline-3 peer-focus-visible:outline-accent after:absolute after:left-1 after:top-1 after:size-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-6" aria-hidden="true" />
            </label>
          </div>

          <label htmlFor="summary" className="mt-6 block font-semibold">Your summary</label>
          <textarea
            id="summary"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setEdited(true)
            }}
            rows={18}
            className="mt-2.5 w-full rounded-2xl border border-line bg-surface p-4 font-mono text-[0.9375rem] leading-relaxed text-text outline-none focus:border-accent"
          />
          <button className="btn-primary mt-5 w-full" onClick={() => {
            recordEvent('summary')
            setStage('review')
          }}>
            Review before sharing
          </button>
        </div>
      ) : (
        <div className="animate-rise">
          <h1 className="mt-4 text-[2rem] font-bold leading-tight tracking-[-0.02em] print:hidden">Check it looks right</h1>
          <div className="mt-4 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 print:hidden">
            <Lock size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <p><strong>This is exactly what will be shared.</strong> Nothing leaves this device unless you copy, download or print it.</p>
          </div>
          <article className="mt-5 rounded-2xl bg-white p-6 text-[#0a1628] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)] sm:p-8">
            <pre className="whitespace-pre-wrap font-sans text-[1.0625rem] leading-relaxed">{text}</pre>
          </article>
          <div className="mt-5 grid gap-3 sm:grid-cols-3 print:hidden">
            <button className="btn-primary" onClick={copy}>
              {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />} {copied ? 'Copied' : 'Copy text'}
            </button>
            <button className="btn-secondary" onClick={download}><Download size={20} aria-hidden="true" /> Download</button>
            <button className="btn-secondary" onClick={() => window.print()}><Printer size={20} aria-hidden="true" /> Print</button>
          </div>
          <p className="mt-5 text-[0.9375rem] text-muted print:hidden">This summary is your own record. It doesn’t diagnose anything or suggest treatment.</p>
        </div>
      )}
    </div>
  )
}
