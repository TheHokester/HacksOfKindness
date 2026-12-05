import { ChevronRight, Lock, MessageCircleHeart, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ShareStatus } from '../components/ShareStatus'
import { MOODS, dayKey, fmtDate, fmtTime, moodLabel, type Entry, type Mood, type Settings } from '../store'
import { NearYou } from '../components/NearYou'
import { Face, Garden, SectionTitle, WeekStrip, weekStatus } from '../components/ui'

interface Props {
  entries: Entry[]
  settings: Settings
  onStart: (mood?: Mood) => void
  onQuick: () => void
  onOpenRecord: () => void
  onChangeArea: () => void
  onAddPeople: () => void
}

export function Today({ entries, settings, onStart, onQuick, onOpenRecord, onChangeArea, onAddPeople }: Props) {
  const [sheet, setSheet] = useState(false)
  const today = entries.filter((e) => dayKey(e.date) === dayKey(new Date())).sort((a, b) => b.date.localeCompare(a.date))
  const latest = today[0]
  const week = weekStatus(entries)
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  const h = new Date().getHours()
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pt-10">
      <header className="mb-6 animate-rise">
        <p className="text-[0.9375rem] font-medium text-muted">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="mt-1 text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.02em]">
          {greet}
          {settings.name ? `, ${settings.name}` : ''}
        </h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* --- check-in card --- */}
          <section
            className="panel relative overflow-hidden p-5 sm:p-6"
            style={{ background: 'radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--app-accent) 16%, transparent), transparent 60%), var(--app-surface)' }}
            aria-labelledby="checkin-h"
          >
            {latest ? (
              <div className="animate-rise">
                <p className="label-caps">Checked in today</p>
                <div className="mt-4 flex items-center gap-4">
                  <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-accent text-on-accent">
                    <Face mood={latest.mood} size={40} />
                  </span>
                  <div className="min-w-0">
                    <h2 id="checkin-h" className="text-2xl font-bold">{moodLabel(latest.mood)}</h2>
                    <p className="text-[0.9375rem] text-muted">
                      {fmtTime(latest.date)}
                      {latest.symptoms.length ? ` · ${latest.symptoms.join(', ')}` : ''}
                    </p>
                  </div>
                </div>
                {latest.note && <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-[1.0625rem]">{latest.note}</p>}
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <button className="btn-secondary" onClick={() => setSheet(true)}>
                    <MessageCircleHeart size={20} aria-hidden="true" /> Let someone know
                  </button>
                  <button className="btn-secondary" onClick={() => onStart()}>
                    <Plus size={20} aria-hidden="true" /> Add another
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 id="checkin-h" className="text-[1.6rem] font-bold leading-tight tracking-[-0.01em]">
                  How are you feeling today?
                </h2>
                <p className="mt-1.5 flex items-center gap-1.5 text-[0.9375rem] text-muted">
                  <Lock size={15} aria-hidden="true" /> About 30 seconds. Only you can see it.
                </p>
                <div className="mt-5 grid grid-cols-5 gap-2" role="group" aria-label="Pick how you're feeling to start">
                  {MOODS.map((m) => (
                    <button
                      key={m.value}
                      onClick={() => onStart(m.value)}
                      className="group flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface-2 px-1 text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-accent active:scale-95"
                    >
                      <Face mood={m.value} size={38} />
                      <span className="text-[0.9375rem] font-semibold text-text">{m.label}</span>
                    </button>
                  ))}
                </div>
                <button className="btn-secondary mt-3 w-full" onClick={onQuick}>
                  Rough day? Log it with one tap
                </button>
              </>
            )}
          </section>

          {/* --- rhythm --- */}
          <section className="panel overflow-hidden" aria-labelledby="rhythm-h">
            <SectionTitle>
              <span id="rhythm-h">Your rhythm</span>
            </SectionTitle>
            <div className="flex items-center gap-4 px-5 pt-4">
              <Garden total={entries.length} bloom={week.bloom} size={124} />
              <div>
                <p className="text-xl font-bold">{entries.length === 0 ? 'Plant your first leaf' : `${entries.length} leaves`}</p>
                <p className="mt-1 text-[1rem] text-muted">Each check-in adds a leaf. Missed days never take one away.</p>
              </div>
            </div>
            <div className="px-5 pb-5 pt-4">
              <WeekStrip entries={entries} />
              <p className="mt-4 text-[1rem] font-medium">{week.text}</p>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <NearYou regionId={settings.region} onChangeArea={onChangeArea} />

          {recent.length > 0 && (
            <section className="panel overflow-hidden" aria-labelledby="recent-h">
              <SectionTitle
                action={
                  <button onClick={onOpenRecord} className="flex min-h-10 items-center gap-1 rounded-lg px-2 text-[0.9375rem] font-semibold text-accent hover:underline">
                    My record <ChevronRight size={16} aria-hidden="true" />
                  </button>
                }
              >
                <span id="recent-h">Recent check-ins</span>
              </SectionTitle>
              <ul className="divide-y divide-line">
                {recent.map((e) => (
                  <li key={e.id} className="flex items-center gap-3.5 px-5 py-3">
                    <span className="text-accent">
                      <Face mood={e.mood} size={34} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{moodLabel(e.mood)}</p>
                      <p className="truncate text-[0.9375rem] text-muted">{e.symptoms.length ? e.symptoms.join(', ') : 'Nothing noted'}</p>
                    </div>
                    <span className="whitespace-nowrap text-[0.875rem] text-faint">{fmtDate(e.date, { weekday: 'short', day: 'numeric' })}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {sheet && latest && (
        <Sheet title="Let someone know" onClose={() => setSheet(false)}>
          <ShareStatus
            trusted={settings.trusted}
            initial={latest.mood === null || latest.mood <= 2 ? 'rough' : 'ok'}
            onAddPeople={() => {
              setSheet(false)
              onAddPeople()
            }}
          />
        </Sheet>
      )}

      <p className="mt-8 text-center text-[0.875rem] text-faint">
        Not for emergencies. If you feel very unwell, call <strong className="text-muted">000</strong> or contact your care team.
      </p>
    </div>
  )
}

/** Bottom sheet on phones, centred dialog on larger screens. */
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={(el) => {
          el?.focus()
        }}
        onClick={(e) => e.stopPropagation()}
        className="animate-rise max-h-[92dvh] w-full overflow-y-auto rounded-t-[1.75rem] border border-line bg-surface p-5 sm:max-w-lg sm:rounded-[1.75rem] sm:p-6"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.25rem)' }}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[1.4rem] font-bold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted hover:text-text"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
