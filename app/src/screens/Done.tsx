import { Lock } from 'lucide-react'
import { KINDS, KIND_ORDER } from '../data/feed'
import { moodLabel, type Entry } from '../store'
import { Face, Garden, LevelBadge, weekStatus } from '../components/ui'

export function Done({ entry, entries, onHome, onRecord }: { entry: Entry; entries: Entry[]; onHome: () => void; onRecord: () => void }) {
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

      <div className="mt-7 grid w-full gap-3">
        <button className="btn-primary" onClick={onHome}>Done</button>
        <button className="btn-secondary" onClick={onRecord}>See my record</button>
      </div>
    </div>
  )
}
