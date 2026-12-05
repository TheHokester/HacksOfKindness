import { ChevronDown, Lock, MessageCircleHeart } from 'lucide-react'
import { useState } from 'react'
import { ShareStatus } from '../components/ShareStatus'
import { KINDS, KIND_ORDER } from '../data/feed'
import { moodLabel, type Entry, type Person } from '../store'
import { Face, Garden, LevelBadge, weekStatus } from '../components/ui'
import { Medal, TIER_COLOR } from '../components/Badges'
import { newlyEarned } from '../badges'

interface Props {
  entry: Entry
  entries: Entry[]
  trusted: Person[]
  onHome: () => void
  onRecord: () => void
  onAddPeople: () => void
}

export function Done({ entry, entries, trusted, onHome, onRecord, onAddPeople }: Props) {
  const [sharing, setSharing] = useState(false)
  const [fresh] = useState(() => newlyEarned(entries, entry))
  const week = weekStatus(entries)
  const hard = entry.mood === null || entry.mood <= 2
  const title = entry.mood === null ? 'Logged. Go gently today.' : hard ? 'Thanks for checking in on a hard day.' : 'Checked in. Nice one.'
  const justBloomed = week.bloom && week.n === 4

  return (
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-col items-center px-5 pb-10 pt-[max(env(safe-area-inset-top),2.5rem)] text-center">
      <Garden total={entries.length} bloom={week.bloom} growLast size={190} />
      <h1
        tabIndex={-1}
        ref={(el) => {
          el?.focus()
        }}
        className="mt-4 text-[2rem] font-bold leading-tight tracking-[-0.02em] outline-none"
      >
        {title}
      </h1>
      <p className="mt-2 text-[1.0625rem] text-accent">
        {justBloomed ? 'That’s 4 days this week. Your plant just flowered.' : `A new leaf for your plant. ${week.text}`}
      </p>

      {fresh.length > 0 && (
        <section className="mt-6 w-full space-y-2" aria-label="New badges">
          {fresh.map((b, i) => (
            <div
              key={b.badge.id}
              className="animate-rise flex items-center gap-4 rounded-2xl border p-4 text-left"
              style={{ animationDelay: `${400 + i * 250}ms`, borderColor: `color-mix(in srgb, ${TIER_COLOR[b.badge.tier]} 55%, transparent)`, background: `color-mix(in srgb, ${TIER_COLOR[b.badge.tier]} 10%, var(--app-surface))` }}
            >
              <Medal b={b} size={60} animate />
              <div className="min-w-0">
                <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em]" style={{ color: TIER_COLOR[b.badge.tier] }}>New badge</p>
                <p className="text-[1.15rem] font-bold">{b.badge.name}</p>
                <p className="text-[0.9375rem] text-muted">{b.badge.desc}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="panel mt-7 w-full p-5 text-left" aria-label="What you saved">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-on-accent">
            <Face mood={entry.mood} size={34} />
          </span>
          <div className="min-w-0">
            <p className="text-xl font-bold">{entry.mood === null ? 'Rough day, no details' : moodLabel(entry.mood)}</p>
            {entry.symptoms.length > 0 && <p className="text-muted">{entry.symptoms.join(', ')}</p>}
          </div>
        </div>
        {entry.note && <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3">{entry.note}</p>}
        {entry.conditions && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <span className="mr-1 text-[0.875rem] text-muted">Conditions saved:</span>
            {KIND_ORDER.map((k) => (
              <span key={k} title={KINDS[k].title}>
                <LevelBadge kind={k} level={entry.conditions![k]} size={28} />
              </span>
            ))}
          </div>
        )}
        <p className="mt-4 flex items-center gap-2 text-[0.9375rem] text-muted">
          <Lock size={15} aria-hidden="true" /> Private. Saved only on this device.
        </p>
      </section>

      <section className="panel mt-4 w-full overflow-hidden">
        <button
          className="flex min-h-16 w-full items-center gap-3.5 px-5 text-left"
          aria-expanded={sharing}
          onClick={() => setSharing((v) => !v)}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-raised text-accent" aria-hidden="true">
            <MessageCircleHeart size={22} />
          </span>
          <span className="flex-1">
            <span className="block font-semibold">Let someone know?</span>
            <span className="block text-[0.9375rem] text-muted">Optional. Send a short status, not your entry.</span>
          </span>
          <ChevronDown size={20} className={`shrink-0 text-faint transition ${sharing ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {sharing && (
          <div className="animate-rise border-t border-line p-5">
            <ShareStatus trusted={trusted} initial={hard ? 'rough' : 'ok'} onAddPeople={onAddPeople} />
          </div>
        )}
      </section>

      <div className="mt-7 grid w-full gap-3">
        <button className="btn-primary" onClick={onHome}>Done</button>
        <button className="btn-secondary" onClick={onRecord}>See my record</button>
      </div>
    </div>
  )
}
