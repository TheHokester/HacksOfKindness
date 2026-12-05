import { ArrowLeft, Check, Copy, Download, FileText, Lock, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { KINDS, LEVELS, conditionsFor, regionById, type Kind } from '../data/feed'
import { buildSummary, byDay, dayKey, fmtDate, fmtTime, lastNDays, moodLabel, type Entry, type Settings } from '../store'
import { Face, LevelBadge, SectionTitle } from '../components/ui'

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

      <Fortnight entries={entries} regionId={settings.region} />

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

// ---------- 14-day picture: mood line over local conditions ----------

const CHART_KINDS: { k: Kind; short: string }[] = [
  { k: 'heat', short: 'Heat' },
  { k: 'resp', short: 'Illness' },
  { k: 'air', short: 'Air' },
]

function Fortnight({ entries, regionId }: { entries: Entry[]; regionId: string }) {
  const days = lastNDays(14)
  const map = byDay(entries)
  const cols = days.map((d) => {
    const e = map.get(dayKey(d))
    return { d, e, c: e?.conditions ?? conditionsFor(regionId, d) }
  })

  // Line segments between consecutive days that both have a mood.
  const pts = cols.map((c, i) => (c.e && c.e.mood !== null ? { x: i + 0.5, y: 5 - c.e.mood } : null))
  const segs: string[] = []
  let cur: string[] = []
  pts.forEach((p) => {
    if (p) cur.push(`${p.x},${p.y}`)
    else {
      if (cur.length > 1) segs.push(cur.join(' '))
      cur = []
    }
  })
  if (cur.length > 1) segs.push(cur.join(' '))

  const harder = cols.filter((c) => c.e && (c.e.mood === null || c.e.mood <= 2))
  const harderHot = harder.filter((c) => c.c.heat >= 4).length
  const region = regionById(regionId)

  return (
    <section className="panel overflow-hidden" aria-labelledby="fort-h">
      <SectionTitle>
        <span id="fort-h">Last 14 days · {region.name}</span>
      </SectionTitle>
      <div className="px-4 pb-5 pt-4 sm:px-5">
        {harder.length >= 2 && harderHot >= 2 && (
          <p className="mb-4 text-[1.0625rem] font-semibold">
            {harderHot} of your {harder.length} harder days were also high-heat days.
            <span className="block text-[0.9375rem] font-normal text-muted">Something you might mention to your doctor. It isn’t a diagnosis.</span>
          </p>
        )}
        <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-2 sm:grid-cols-[7rem_minmax(0,1fr)]">
          {/* mood scale */}
          <div className="flex h-36 flex-col justify-between py-1 text-[0.8125rem] text-muted" aria-hidden="true">
            <span>Great</span>
            <span>Okay</span>
            <span>Rough</span>
          </div>
          <div className="relative h-36" role="img" aria-label="Mood over the last 14 days">
            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
            <svg className="absolute inset-x-0 inset-y-3 h-[calc(100%-1.5rem)] w-full overflow-visible" viewBox="0 0 14 4" preserveAspectRatio="none" aria-hidden="true">
              {segs.map((s) => (
                <polyline key={s} points={s} fill="none" stroke="var(--app-accent)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
              ))}
            </svg>
            {cols.map((c, i) =>
              c.e ? (
                <span
                  key={i}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${((i + 0.5) / 14) * 100}%`, top: c.e.mood === null ? 'calc(100% - 0.75rem)' : `calc(0.75rem + ${((5 - c.e.mood) / 4) * 100}% - ${((5 - c.e.mood) / 4) * 1.5}rem)` }}
                  title={`${fmtDate(c.d)}: ${moodLabel(c.e.mood)}`}
                >
                  {c.e.mood === null ? (
                    <span className="block size-3 rotate-45 bg-muted" />
                  ) : (
                    <span className="block size-3.5 rounded-full border-[3px] border-accent bg-surface shadow-[0_0_10px_var(--app-glow)]" />
                  )}
                </span>
              ) : null,
            )}
          </div>

          {/* condition rows */}
          {CHART_KINDS.map(({ k, short }) => (
            <Row key={k} label={short}>
              {cols.map((c, i) => (
                <span
                  key={i}
                  className="h-5 rounded-[5px]"
                  style={{ background: c.c[k] >= 4 ? `var(--lv${c.c[k]})` : 'var(--app-raised)' }}
                  title={`${fmtDate(c.d)}: ${KINDS[k].title} ${LEVELS[c.c[k]].label.toLowerCase()}`}
                />
              ))}
            </Row>
          ))}

          {/* day labels */}
          <span />
          <div className="mt-1.5 grid grid-cols-14 gap-[3px] text-center text-[0.75rem] text-faint" aria-hidden="true">
            {cols.map((c, i) => (
              <span key={i} className={i === 13 ? 'font-bold text-text' : ''}>
                {i === 13 ? 'Now' : c.d.toLocaleDateString('en-AU', { weekday: 'narrow' })}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
          <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full border-[3px] border-accent" /> Your check-in</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rotate-45 bg-muted" /> Rough day, no details</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded-[3px] bg-lv4" /> High or above</span>
        </p>
      </div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span className="mt-2 self-center truncate text-[0.8125rem] text-muted">{label}</span>
      <div className="mt-2 grid grid-cols-14 gap-[3px]">{children}</div>
    </>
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
          <button className="btn-primary mt-5 w-full" onClick={() => setStage('review')}>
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
