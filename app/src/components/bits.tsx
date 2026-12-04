import { dayKey, lastNDays, type Entry, checkedInDays, WEEKLY_GOAL, daysThisWeek } from '../store'

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true">
        <path d="M15 1 28 6v10c0 8.5-5.6 14.4-13 17C7.6 30.4 2 24.5 2 16V6l13-5Z" fill="none" stroke="white" strokeWidth="2.4" />
        <circle cx="15" cy="15" r="6.5" fill="#5ab4ec" />
        <circle cx="15" cy="15" r="2.6" fill="#0a1628" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-white">
        Safe<span className="text-sky">Trase</span>
        <span className="ml-2 align-middle text-sm font-medium text-white/60">Wellbeing</span>
      </span>
    </div>
  )
}

export function Pill({ children, dark = true }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`eyebrow inline-flex items-center gap-2 rounded-full border px-4 py-2 ${
        dark ? 'border-sky/30 bg-sky/10 text-sky-soft' : 'border-sky-deep/20 bg-white text-sky-deep'
      }`}
    >
      {children}
    </span>
  )
}

export function LockNote({ children = 'Saved only on this device. Only you can see it.' }: { children?: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-base text-ink/75">
      <span aria-hidden="true">🔒</span>
      <span>{children}</span>
    </p>
  )
}

/** A plant that gains a leaf per check-in and never shrinks. Blooms when the weekly goal is met. */
export function Garden({ total, bloom, growLast = false, size = 180 }: { total: number; bloom: boolean; growLast?: boolean; size?: number }) {
  const leaves = Math.min(total, 12)
  const stemTop = 150 - Math.max(18, leaves * 9)
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label={`Your garden has ${total} leaves${bloom ? ' and a flower' : ''}`}>
      <ellipse cx="100" cy="206" rx="70" ry="8" fill="#0a1628" opacity="0.08" />
      <path d={`M100 160 C 100 ${stemTop + 40}, 98 ${stemTop + 20}, 100 ${stemTop}`} stroke="#2f8f5b" strokeWidth="5" fill="none" strokeLinecap="round" />
      {Array.from({ length: leaves }).map((_, i) => {
        const y = 150 - i * 9 - 6
        const left = i % 2 === 0
        const isLast = growLast && i === leaves - 1
        return (
          <g key={i} className={isLast ? 'animate-grow' : ''} style={{ transformOrigin: `100px ${y}px` }}>
            <path
              d={left ? `M100 ${y} C 82 ${y - 2}, 70 ${y - 14}, 66 ${y - 22} C 82 ${y - 22}, 96 ${y - 14}, 100 ${y}` : `M100 ${y} C 118 ${y - 2}, 130 ${y - 14}, 134 ${y - 22} C 118 ${y - 22}, 104 ${y - 14}, 100 ${y}`}
              fill={i % 3 === 0 ? '#3fae70' : '#2f8f5b'}
            />
          </g>
        )
      })}
      {bloom && (
        <g className="animate-grow" style={{ transformOrigin: `100px ${stemTop}px` }}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="100" cy={stemTop - 11} rx="7" ry="12" fill="#e2574c" transform={`rotate(${a} 100 ${stemTop})`} />
          ))}
          <circle cx="100" cy={stemTop} r="6" fill="#ffd166" />
        </g>
      )}
      <path d="M62 160 h76 l-9 46 h-58 Z" fill="#13233d" />
      <rect x="56" y="154" width="88" height="14" rx="5" fill="#5ab4ec" />
    </svg>
  )
}

export function WeekStrip({ entries }: { entries: Entry[] }) {
  const done = checkedInDays(entries)
  const todayKey = dayKey(new Date())
  return (
    <ol className="grid grid-cols-7 gap-1.5" aria-label="Your last 7 days">
      {lastNDays(7).map((d) => {
        const k = dayKey(d)
        const has = done.has(k)
        const isToday = k === todayKey
        const label = d.toLocaleDateString('en-AU', { weekday: 'short' })
        return (
          <li key={k} className="flex flex-col items-center gap-1.5" aria-label={`${isToday ? 'Today' : label}: ${has ? 'checked in' : 'no check-in'}`}>
            <span
              className={`grid size-10 place-items-center rounded-full text-base font-bold ${
                has ? 'bg-sky text-ink' : 'bg-mist-2 text-ink/30'
              } ${isToday ? 'ring-2 ring-offset-2 ring-sky-deep' : ''}`}
              aria-hidden="true"
            >
              {has ? '✓' : ''}
            </span>
            <span className={`text-sm ${isToday ? 'font-bold text-ink' : 'text-ink/65'}`} aria-hidden="true">
              {isToday ? 'Today' : label.slice(0, 2)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function weekMessage(entries: Entry[]) {
  const n = daysThisWeek(entries)
  if (n >= WEEKLY_GOAL) return { n, text: `${n} days this week. Your garden is in bloom.` }
  return { n, text: `${n} of ${WEEKLY_GOAL} days this week. Rest days are part of it.` }
}
