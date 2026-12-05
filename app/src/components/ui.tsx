import { Activity, Check, CloudRain, Flower2, ThermometerSun, Wind, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { LEVELS, type Kind, type Level } from '../data/feed'
import { WEEKLY_GOAL, checkedInDays, dayKey, daysThisWeek, lastNDays, type Entry, type Mood } from '../store'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="32" viewBox="0 0 30 34" aria-hidden="true" className="shrink-0">
        <path d="M15 1.5 28 6.3v9.9c0 8.3-5.5 14.1-13 16.8C7.5 30.3 2 24.5 2 16.2V6.3l13-4.8Z" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="M15 8.2a6.4 6.4 0 0 0-6.4 6.4c0 4.6 6.4 10.8 6.4 10.8s6.4-6.2 6.4-10.8A6.4 6.4 0 0 0 15 8.2Z" fill="var(--app-accent)" />
        <circle cx="15" cy="14.6" r="2.4" fill="var(--app-bg)" />
      </svg>
      {!compact && (
        <span className="text-[1.15rem] font-bold tracking-tight">
          Safe<span className="text-accent">Trase</span>
        </span>
      )}
    </span>
  )
}

export function PrototypeBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-lg border border-accent/50 px-2.5 py-1 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-accent ${className}`}>
      Illustrative prototype · not live data
    </span>
  )
}

/** Hand-drawn mood face; works in either appearance via currentColor. */
export function Face({ mood, size = 44 }: { mood: Mood | null; size?: number }) {
  if (mood === null) return <CloudRain size={size * 0.8} strokeWidth={1.8} aria-hidden="true" />
  const mouth: Record<Mood, string> = {
    5: 'M14 27 Q24 37 34 27',
    4: 'M15 28 Q24 34 33 28',
    3: 'M16 30 H32',
    2: 'M16 32 Q24 26 32 32',
    1: 'M15 34 Q24 25 33 34',
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <circle cx="24" cy="24" r="21" />
      <circle cx="17.5" cy="20.5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="30.5" cy="20.5" r="1.6" fill="currentColor" stroke="none" />
      <path d={mouth[mood]} />
    </svg>
  )
}

export const KIND_ICON: Record<Kind, LucideIcon> = {
  resp: Activity,
  heat: ThermometerSun,
  air: Wind,
  pollen: Flower2,
}

export function LevelBadge({ kind, level, size = 44 }: { kind: Kind; level: Level; size?: number }) {
  const Icon = KIND_ICON[kind]
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-white"
      style={{ width: size, height: size, background: `var(--lv${level})`, boxShadow: `0 0 18px -4px var(--lv${level})` }}
      aria-hidden="true"
    >
      <Icon size={size * 0.48} strokeWidth={2.2} />
    </span>
  )
}

export function LevelPill({ level }: { level: Level }) {
  return (
    <span
      className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[0.8125rem] font-semibold"
      style={{ color: `var(--lv${level})`, borderColor: `color-mix(in srgb, var(--lv${level}) 55%, transparent)` }}
    >
      {LEVELS[level].label}
    </span>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
      <h2 className="label-caps">{children}</h2>
      {action}
    </div>
  )
}

/** A plant that gains a leaf per check-in and never shrinks. Blooms at the weekly goal. */
export function Garden({ total, bloom, growLast = false, size = 160 }: { total: number; bloom: boolean; growLast?: boolean; size?: number }) {
  const leaves = Math.min(total, 14)
  const stemTop = 150 - Math.max(20, leaves * 8.5)
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label={`Your plant has ${total} leaves${bloom ? ' and is in flower' : ''}`}>
      <defs>
        <radialGradient id="g-glow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="var(--app-accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--app-accent)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-leaf" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#5fd39a" />
          <stop offset="100%" stopColor="#23885a" />
        </linearGradient>
        <linearGradient id="g-pot" x1="0" x2="1">
          <stop offset="0%" stopColor="var(--app-raised)" />
          <stop offset="100%" stopColor="var(--app-surface-2)" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="105" r="98" fill="url(#g-glow)" />
      <path d={`M100 160 C 100 ${stemTop + 40}, 97 ${stemTop + 18}, 100 ${stemTop}`} stroke="#2a9a63" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      {Array.from({ length: leaves }).map((_, i) => {
        const y = 152 - i * 8.5 - 6
        const left = i % 2 === 0
        const len = 30 - Math.min(i, 10) * 0.9
        const tip = left ? 100 - len : 100 + len
        const d = `M100 ${y} C ${(100 + tip) / 2} ${y + 2}, ${tip} ${y - 8}, ${tip} ${y - 18} C ${(100 + tip) / 2} ${y - 18}, ${left ? 97 : 103} ${y - 10}, 100 ${y}`
        return (
          <path key={i} d={d} fill="url(#g-leaf)" className={growLast && i === leaves - 1 ? 'animate-grow' : ''} style={{ transformOrigin: `100px ${y}px` }} />
        )
      })}
      {bloom && (
        <g className={growLast ? 'animate-grow' : ''} style={{ transformOrigin: `100px ${stemTop}px` }}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="100" cy={stemTop - 10} rx="6.5" ry="11" fill="#ff8a7a" transform={`rotate(${a} 100 ${stemTop})`} />
          ))}
          <circle cx="100" cy={stemTop} r="5.5" fill="#ffd166" />
        </g>
      )}
      <path d="M64 164 h72 l-8 42 a6 6 0 0 1 -6 5 h-44 a6 6 0 0 1 -6 -5 Z" fill="url(#g-pot)" stroke="var(--app-line)" strokeWidth="1.5" />
      <rect x="58" y="156" width="84" height="13" rx="6" fill="var(--app-accent)" />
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
              aria-hidden="true"
              className={`grid aspect-square w-full max-w-11 place-items-center rounded-full ${
                has ? 'bg-accent text-on-accent shadow-[0_0_16px_-4px_var(--app-glow)]' : 'bg-surface-2 text-faint'
              } ${isToday && !has ? 'border-2 border-dashed border-accent' : ''}`}
            >
              {has && <Check size={18} strokeWidth={3} />}
            </span>
            <span aria-hidden="true" className={`text-[0.8125rem] ${isToday ? 'font-bold text-text' : 'text-muted'}`}>
              {isToday ? 'Today' : label.slice(0, 2)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function weekStatus(entries: Entry[]) {
  const n = daysThisWeek(entries)
  return {
    n,
    bloom: n >= WEEKLY_GOAL,
    text: n >= WEEKLY_GOAL ? `${n} days this week. Your plant is in flower.` : `${n} of ${WEEKLY_GOAL} days this week. Rest days are part of it.`,
  }
}
