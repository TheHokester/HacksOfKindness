// All personal data lives in this browser only (localStorage). Nothing is uploaded.
import { KINDS, KIND_ORDER, LEVELS, conditionsFor, regionById, type Conditions } from './data/feed'

export type Mood = 1 | 2 | 3 | 4 | 5

export interface Entry {
  id: string
  date: string // ISO timestamp
  mood: Mood | null // null = "rough day, no details"
  symptoms: string[]
  note: string
  conditions?: Conditions // snapshot of local SafeTrase conditions, kept on-device
}

export interface Person {
  id: string
  name: string
  phone: string
}

export interface Settings {
  name: string
  trusted: Person[]
  region: string
  textSize: 'normal' | 'large' | 'larger'
  appearance: 'dark' | 'light'
}

export const MOODS: { value: Mood; label: string }[] = [
  { value: 5, label: 'Great' },
  { value: 4, label: 'Good' },
  { value: 3, label: 'Okay' },
  { value: 2, label: 'Low' },
  { value: 1, label: 'Rough' },
]
export const moodLabel = (m: Mood | null) => (m === null ? 'Rough day' : MOODS.find((x) => x.value === m)!.label)

export const SYMPTOMS = [
  'Tired',
  'Poor sleep',
  'Sore or achy',
  'Headache',
  'Low mood',
  'Hot or cold',
  'Not hungry',
  'Upset stomach',
  'Cough',
  'Short of breath',
  'Something else',
]

export const WEEKLY_GOAL = 4

const ENTRIES_KEY = 'stw.entries.v2'
const SETTINGS_KEY = 'stw.settings.v2'
const DEFAULT_SETTINGS: Settings = { name: '', trusted: [], region: 'syd', textSize: 'normal', appearance: 'dark' }

export function loadEntries(): Entry[] {
  try {
    return JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]')
  } catch {
    return []
  }
}
export function saveEntries(entries: Entry[]) {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}
export function loadSettings(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') }
  } catch {
    return DEFAULT_SETTINGS
  }
}
export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}

// ---------- dates ----------

export function dayKey(d: Date | string) {
  const x = typeof d === 'string' ? new Date(d) : d
  return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`
}

export function lastNDays(n: number): Date[] {
  const out: Date[] = []
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    out.push(d)
  }
  return out
}

export function fmtDate(d: string | Date, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Date(d).toLocaleDateString('en-AU', opts)
}
export function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })
}

export function checkedInDays(entries: Entry[]) {
  return new Set(entries.map((e) => dayKey(e.date)))
}
export function daysThisWeek(entries: Entry[]) {
  const set = checkedInDays(entries)
  return lastNDays(7).filter((d) => set.has(dayKey(d))).length
}

/** Latest entry per day, keyed by dayKey. */
export function byDay(entries: Entry[]) {
  const m = new Map<string, Entry>()
  ;[...entries].sort((a, b) => a.date.localeCompare(b.date)).forEach((e) => m.set(dayKey(e.date), e))
  return m
}

// ---------- safety ----------

// We never interpret these; we only show a fixed message pointing to real help.
const URGENT = [
  "can't breathe", 'cant breathe', 'cannot breathe', 'struggling to breathe', 'chest pain',
  'fainted', 'passed out', 'suicid', 'kill myself', 'end my life', 'very high fever',
]
export function needsUrgentNotice(text: string) {
  const t = text.toLowerCase()
  return URGENT.some((w) => t.includes(w))
}

// ---------- doctor summary (deterministic, no AI) ----------

export function buildSummary(entries: Entry[], days: number, s: Settings, includeConditions: boolean) {
  const range = lastNDays(days)
  const cutoff = new Date(range[0])
  cutoff.setHours(0, 0, 0, 0)
  const inRange = entries.filter((e) => new Date(e.date) >= cutoff).sort((a, b) => a.date.localeCompare(b.date))

  const L: string[] = []
  L.push(`Wellbeing record: ${s.name.trim() || 'Me'}`)
  L.push(`${fmtDate(cutoff, { day: 'numeric', month: 'long' })} to ${fmtDate(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })} (${days} days)`)
  L.push('')

  if (!inRange.length) {
    L.push('No check-ins in this period.')
    return L.join('\n')
  }

  const daysChecked = new Set(inRange.map((e) => dayKey(e.date))).size
  L.push(`Checked in on ${daysChecked} of ${days} days.`)
  L.push('')
  L.push('How I felt')
  for (const m of MOODS) {
    const c = inRange.filter((e) => e.mood === m.value).length
    if (c) L.push(`  • ${m.label}: ${c} ${c === 1 ? 'day' : 'days'}`)
  }
  const quick = inRange.filter((e) => e.mood === null).length
  if (quick) L.push(`  • Rough day, no details: ${quick} ${quick === 1 ? 'day' : 'days'}`)
  L.push('')

  const counts = new Map<string, number>()
  inRange.forEach((e) => e.symptoms.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1)))
  if (counts.size) {
    L.push('Things I noticed')
    ;[...counts.entries()].sort((a, b) => b[1] - a[1]).forEach(([x, c]) => L.push(`  • ${x}: ${c} of ${inRange.length} check-ins`))
    L.push('')
  }

  const notes = inRange.filter((e) => e.note.trim())
  if (notes.length) {
    L.push('My notes')
    notes.forEach((e) => L.push(`  ${fmtDate(e.date)}: ${e.note.trim()}`))
    L.push('')
  }

  if (includeConditions) {
    const withC = inRange.filter((e) => e.conditions)
    if (withC.length) {
      L.push(`Local conditions on the days I checked in (${regionById(s.region).name}, public sources)`)
      for (const k of KIND_ORDER) {
        const high = withC.filter((e) => e.conditions![k] >= 4).length
        if (high) L.push(`  • ${KINDS[k].title} ${LEVELS[4].label.toLowerCase()} or above: ${high} of ${withC.length} days`)
      }
      L.push('')
    }
  }

  L.push('Questions I’d like to ask')
  L.push('  • ')
  L.push('')
  L.push('This is my own record of how I felt. It is not a medical assessment.')
  return L.join('\n')
}

// ---------- demo: fictional persona ----------

export function demoEntries(region = 'syd'): Entry[] {
  // "Maya", 38, fictional kidney-transplant recipient. 14 days; today left open for a live check-in.
  const plan: (null | { mood: Mood | null; s: string[]; n: string })[] = [
    { mood: 4, s: [], n: '' },
    { mood: 3, s: ['Tired'], n: 'Long day at work, early night.' },
    null,
    { mood: 2, s: ['Tired', 'Poor sleep'], n: 'Hot night, woke up a few times. Felt flat all day.' },
    { mood: 3, s: ['Tired'], n: '' },
    { mood: 4, s: [], n: 'Walked to the park with Sam in the morning.' },
    { mood: 4, s: [], n: '' },
    null,
    { mood: 3, s: ['Headache'], n: 'Headache in the afternoon, eased after water and rest.' },
    { mood: null, s: [], n: '' },
    null,
    { mood: 2, s: ['Tired', 'Sore or achy', 'Not hungry'], n: 'Achy legs and skipped lunch. Want to mention this at my appointment.' },
    null,
    null,
  ]
  const days = lastNDays(plan.length)
  const out: Entry[] = []
  plan.forEach((p, i) => {
    if (!p) return
    const d = new Date(days[i])
    d.setHours(8 + (i % 5), 10 + i * 3, 0, 0)
    out.push({ id: newId(), date: d.toISOString(), mood: p.mood, symptoms: p.s, note: p.n, conditions: conditionsFor(region, d) })
  })
  return out
}

// ---------- status share (trusted people) ----------

export type StatusKind = 'ok' | 'rough' | 'call'

export const STATUSES: { kind: StatusKind; label: string }[] = [
  { kind: 'ok', label: 'Checked in, I’m okay' },
  { kind: 'rough', label: 'Rough day, no need to reply' },
  { kind: 'call', label: 'Could you give me a call?' },
]

/** The exact words sent. Never includes mood details, symptoms or notes. */
export function statusMessage(kind: StatusKind, to?: string) {
  const hi = to ? `Hi ${to}, ` : 'Hi, '
  if (kind === 'ok') return `${hi}just checked in on my wellbeing today. I’m okay.`
  if (kind === 'rough') return `${hi}having a rough day today. No need to reply, just letting you know.`
  return `${hi}could you give me a call when you get a chance?`
}

export function smsHref(phone: string, body: string) {
  const sep = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? '&' : '?'
  return `sms:${phone.replace(/[^+\d]/g, '')}${sep}body=${encodeURIComponent(body)}`
}

// Fictional contact for the demo (0491 570 xxx is reserved by ACMA for fiction).
export const DEMO_TRUSTED: Person[] = [{ id: 'sam', name: 'Sam', phone: '0491 570 156' }]
