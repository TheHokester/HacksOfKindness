/*
  Garden badges. Rules:
  - Earned, never lost. No streaks: missing days never takes anything away.
  - Reward the hard things too (checking in on a bad day), not just frequency.
  - Private by default, like everything else.
*/
import { WEEKLY_GOAL, dayKey, type Entry } from './store'

export type BadgeIcon = 'sprout' | 'cloud' | 'flower' | 'leaf' | 'note' | 'file' | 'heart' | 'flowers' | 'tree' | 'trees'
export type Tier = 'seed' | 'leaf' | 'bloom' | 'grove'

export interface Badge {
  id: string
  name: string
  desc: string
  icon: BadgeIcon
  tier: Tier
  goal: number
  progress: (x: Ctx) => number
  /** Date the badge was earned, if it can be worked out. */
  earnedAt?: (x: Ctx) => string | undefined
}

interface Ctx {
  sorted: Entry[]
  blooms: string[] // dates (ISO) when a new bloom was reached
  events: Events
}

const nth = (n: number) => (x: Ctx) => x.sorted[n - 1]?.date

export const BADGES: Badge[] = [
  { id: 'first-leaf', name: 'First leaf', desc: 'Your first check-in.', icon: 'sprout', tier: 'seed', goal: 1, progress: (x) => x.sorted.length, earnedAt: nth(1) },
  {
    id: 'honest-day', name: 'Honest day', desc: 'Checked in on a hard day. That takes courage.', icon: 'cloud', tier: 'seed', goal: 1,
    progress: (x) => x.sorted.filter((e) => e.mood === null || e.mood <= 2).length,
    earnedAt: (x) => x.sorted.find((e) => e.mood === null || e.mood <= 2)?.date,
  },
  { id: 'first-bloom', name: 'First bloom', desc: `Checked in on ${WEEKLY_GOAL} days in a week.`, icon: 'flower', tier: 'leaf', goal: 1, progress: (x) => x.blooms.length, earnedAt: (x) => x.blooms[0] },
  { id: 'ten-leaves', name: 'Ten leaves', desc: '10 check-ins, whenever suited you.', icon: 'leaf', tier: 'leaf', goal: 10, progress: (x) => x.sorted.length, earnedAt: nth(10) },
  {
    id: 'noticer', name: 'Noticer', desc: 'Added a note to 5 check-ins.', icon: 'note', tier: 'leaf', goal: 5,
    progress: (x) => x.sorted.filter((e) => e.note.trim()).length,
    earnedAt: (x) => x.sorted.filter((e) => e.note.trim())[4]?.date,
  },
  { id: 'ready', name: 'Ready for the doctor', desc: 'Prepared a summary to take to an appointment.', icon: 'file', tier: 'leaf', goal: 1, progress: (x) => x.events.summary?.count ?? 0, earnedAt: (x) => x.events.summary?.first },
  { id: 'reached-out', name: 'Reached out', desc: 'Let a trusted person know how you’re going.', icon: 'heart', tier: 'leaf', goal: 1, progress: (x) => x.events.share?.count ?? 0, earnedAt: (x) => x.events.share?.first },
  { id: 'steady', name: 'Steady gardener', desc: 'Your plant has flowered in 4 different weeks.', icon: 'flowers', tier: 'bloom', goal: 4, progress: (x) => x.blooms.length, earnedAt: (x) => x.blooms[3] },
  { id: 'thirty', name: 'Thirty leaves', desc: '30 check-ins.', icon: 'tree', tier: 'bloom', goal: 30, progress: (x) => x.sorted.length, earnedAt: nth(30) },
  { id: 'evergreen', name: 'Evergreen', desc: '100 check-ins. A real garden.', icon: 'trees', tier: 'grove', goal: 100, progress: (x) => x.sorted.length, earnedAt: nth(100) },
]

/** Each time a rolling 7-day window first reaches the goal, that's a bloom; then wait a week before counting another. */
function bloomDates(sorted: Entry[]) {
  const days = [...new Set(sorted.map((e) => dayKey(e.date)))].map((k) => {
    const [y, m, d] = k.split('-').map(Number)
    return new Date(y, m - 1, d, 12)
  })
  const out: string[] = []
  let nextAllowed = 0
  days.forEach((d, i) => {
    const inWindow = days.filter((x, j) => j <= i && d.getTime() - x.getTime() < 7 * 864e5).length
    if (inWindow >= WEEKLY_GOAL && d.getTime() >= nextAllowed) {
      out.push(d.toISOString())
      nextAllowed = d.getTime() + 7 * 864e5
    }
  })
  return out
}

export interface BadgeState {
  badge: Badge
  value: number
  earned: boolean
  earnedAt?: string
}

export function badgeStates(entries: Entry[], events: Events = loadEvents()): BadgeState[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const ctx: Ctx = { sorted, blooms: bloomDates(sorted), events }
  return BADGES.map((badge) => {
    const value = Math.min(badge.progress(ctx), badge.goal)
    const earned = value >= badge.goal
    return { badge, value, earned, earnedAt: earned ? badge.earnedAt?.(ctx) : undefined }
  })
}

/** Badges that the newest entry just unlocked. */
export function newlyEarned(entries: Entry[], newest: Entry) {
  const before = new Set(badgeStates(entries.filter((e) => e.id !== newest.id)).filter((b) => b.earned).map((b) => b.badge.id))
  return badgeStates(entries).filter((b) => b.earned && !before.has(b.badge.id))
}

// ---------- small on-device event log (for badges that aren't about check-ins) ----------

export type Events = Partial<Record<'summary' | 'share', { count: number; first: string }>>
const EVENTS_KEY = 'stw.events.v1'

export function loadEvents(): Events {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function recordEvent(name: 'summary' | 'share') {
  const ev = loadEvents()
  const cur = ev[name]
  ev[name] = { count: (cur?.count ?? 0) + 1, first: cur?.first ?? new Date().toISOString() }
  localStorage.setItem(EVENTS_KEY, JSON.stringify(ev))
}
