import { CloudRain, FileText, Flower, Flower2, Leaf, Lock, MessageCircleHeart, NotebookPen, Sprout, TreeDeciduous, Trees, type LucideIcon } from 'lucide-react'
import { BADGES, type BadgeIcon, type BadgeState, type Tier } from '../badges'
import { fmtDate } from '../store'

const ICONS: Record<BadgeIcon, LucideIcon> = {
  sprout: Sprout, cloud: CloudRain, flower: Flower2, leaf: Leaf, note: NotebookPen,
  file: FileText, heart: MessageCircleHeart, flowers: Flower, tree: TreeDeciduous, trees: Trees,
}

export const TIER_COLOR: Record<Tier, string> = { seed: '#4fd18b', leaf: '#5ab4ec', bloom: '#ff8a7a', grove: '#ffd166' }

/** A scalloped rosette, coloured by tier when earned, quiet grey when not. */
export function Medal({ b, size = 64, animate = false }: { b: BadgeState; size?: number; animate?: boolean }) {
  const Icon = ICONS[b.badge.icon]
  const color = TIER_COLOR[b.badge.tier]
  const bumps = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return { x: 32 + Math.cos(a) * 25, y: 32 + Math.sin(a) * 25 }
  })
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${animate ? 'animate-grow' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size} className="absolute inset-0">
        <g fill={b.earned ? color : 'var(--app-raised)'}>
          <circle cx="32" cy="32" r="25" />
          {bumps.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="6.5" />
          ))}
        </g>
        <circle cx="32" cy="32" r="21" fill={b.earned ? 'var(--app-surface)' : 'var(--app-surface-2)'} stroke={b.earned ? color : 'var(--app-line)'} strokeWidth="1.5" />
        {!b.earned && b.badge.goal > 1 && (
          <circle
            cx="32" cy="32" r="21" fill="none" stroke="var(--app-accent)" strokeWidth="3" strokeLinecap="round"
            strokeDasharray={`${(b.value / b.badge.goal) * 132} 132`} transform="rotate(-90 32 32)"
          />
        )}
      </svg>
      <Icon size={size * 0.36} strokeWidth={2} className="relative" style={{ color: b.earned ? color : 'var(--app-faint)' }} />
      {!b.earned && (
        <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full border border-line bg-surface text-faint" style={{ width: size * 0.3, height: size * 0.3 }}>
          <Lock size={size * 0.15} />
        </span>
      )}
    </span>
  )
}

export function BadgeGrid({ states }: { states: BadgeState[] }) {
  const earned = states.filter((s) => s.earned)
  const next = states.filter((s) => !s.earned)
  return (
    <div>
      <p className="text-muted">Badges are yours to keep. Missing a day never takes one away.</p>
      <h3 className="label-caps mt-5">Earned · {earned.length}</h3>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {earned.map((s) => (
          <li key={s.badge.id} className="flex flex-col items-center rounded-2xl border border-line bg-surface-2 p-4 text-center">
            <Medal b={s} />
            <p className="mt-2 font-bold leading-tight">{s.badge.name}</p>
            <p className="mt-1 text-[0.875rem] text-muted">{s.badge.desc}</p>
            {s.earnedAt && <p className="mt-1.5 text-[0.8125rem] font-semibold" style={{ color: TIER_COLOR[s.badge.tier] }}>Earned {fmtDate(s.earnedAt, { day: 'numeric', month: 'short' })}</p>}
          </li>
        ))}
        {earned.length === 0 && <li className="col-span-full text-muted">Check in once to earn your first.</li>}
      </ul>
      {next.length > 0 && (
        <>
          <h3 className="label-caps mt-6">Still growing</h3>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {next.map((s) => (
              <li key={s.badge.id} className="flex flex-col items-center rounded-2xl border border-dashed border-line p-4 text-center">
                <Medal b={s} />
                <p className="mt-2 font-bold leading-tight text-muted">{s.badge.name}</p>
                <p className="mt-1 text-[0.875rem] text-muted">{s.badge.desc}</p>
                {s.badge.goal > 1 && <p className="mt-1.5 text-[0.8125rem] font-semibold text-accent">{s.value} of {s.badge.goal}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-6 text-[0.875rem] text-faint">Badges are private and stay on this device.</p>
    </div>
  )
}

/** Compact row for the Today screen: earned first, then the next one to aim for. */
export function BadgeStrip({ states, onOpen }: { states: BadgeState[]; onOpen: () => void }) {
  const earned = states.filter((s) => s.earned)
  const nextUp = states.find((s) => !s.earned)
  const shown = [...earned.slice(-4), ...(nextUp ? [nextUp] : [])]
  return (
    <button onClick={onOpen} className="w-full rounded-2xl border border-line bg-surface-2 p-3.5 text-left hover:border-accent">
      <span className="flex items-center justify-between gap-2">
        <span className="flex gap-1.5">
          {shown.map((s) => (
            <Medal key={s.badge.id} b={s} size={42} />
          ))}
        </span>
        <span className="shrink-0 text-[0.9375rem] font-semibold text-accent">See all</span>
      </span>
      <span className="mt-2.5 block text-[0.9375rem]">
        <span className="font-semibold">{earned.length} {earned.length === 1 ? 'badge' : 'badges'}</span>
        <span className="text-muted">
          {nextUp ? ` · Next: ${nextUp.badge.name}${nextUp.badge.goal > 1 ? ` (${nextUp.value} of ${nextUp.badge.goal})` : ''}` : ' · All earned'}
        </span>
      </span>
    </button>
  )
}

/** Small earned-badge marker for the bottom-right of a profile picture. */
export function BadgePip({ id, avatar }: { id?: string; avatar: number }) {
  const badge = BADGES.find((b) => b.id === id)
  if (!badge) return null
  const size = Math.max(18, Math.round(avatar * 0.42))
  return (
    <span className="absolute -bottom-1 -right-1.5 rounded-full bg-bg p-[2px]" title={badge.name}>
      <Medal b={{ badge, value: badge.goal, earned: true }} size={size} />
    </span>
  )
}
