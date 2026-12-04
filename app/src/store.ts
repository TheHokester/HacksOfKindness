// All data lives in this browser only (localStorage). Nothing is sent anywhere.

export type Mood = 1 | 2 | 3 | 4 | 5

export interface Entry {
  id: string
  date: string // ISO timestamp
  mood: Mood | null // null = "not today" quick check-in
  symptoms: string[]
  note: string
}

export interface Settings {
  name: string
  textSize: 'normal' | 'large' | 'larger'
}

export const MOODS: { value: Mood; label: string; face: string }[] = [
  { value: 1, label: 'Rough', face: '😣' },
  { value: 2, label: 'Low', face: '😕' },
  { value: 3, label: 'Okay', face: '😐' },
  { value: 4, label: 'Good', face: '🙂' },
  { value: 5, label: 'Great', face: '😄' },
]

export const SYMPTOMS = [
  'Tired',
  'Sore or achy',
  'Poor sleep',
  'Low mood',
  'Hot or cold',
  'Not hungry',
  'Headache',
  'Upset stomach',
  'Cough',
  'Something else',
]

export const WEEKLY_GOAL = 4

const ENTRIES_KEY = 'stw.entries'
const SETTINGS_KEY = 'stw.settings'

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
    return { name: '', textSize: 'normal', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') }
  } catch {
    return { name: '', textSize: 'normal' }
  }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}

// ---------- date helpers ----------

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

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Date(iso).toLocaleDateString('en-AU', opts)
}

export function checkedInDays(entries: Entry[]) {
  return new Set(entries.map((e) => dayKey(e.date)))
}

export function daysThisWeek(entries: Entry[]) {
  const set = checkedInDays(entries)
  return lastNDays(7).filter((d) => set.has(dayKey(d))).length
}

// ---------- safety ----------

// Words that suggest something may need urgent attention. We never interpret
// them — we only show a fixed, pre-written message pointing to real help.
const URGENT = [
  "can't breathe", 'cant breathe', 'cannot breathe', 'chest pain', 'struggling to breathe',
  'fainted', 'passed out', 'suicid', 'kill myself', 'end my life', 'very high fever',
]

export function needsUrgentNotice(text: string) {
  const t = text.toLowerCase()
  return URGENT.some((w) => t.includes(w))
}

// ---------- doctor summary (deterministic, no AI) ----------

export function buildSummary(entries: Entry[], days: number, name: string) {
  const cutoff = lastNDays(days)[0]
  cutoff.setHours(0, 0, 0, 0)
  const inRange = entries
    .filter((e) => new Date(e.date) >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date))

  const lines: string[] = []
  const who = name.trim() || 'Me'
  lines.push(`Wellbeing record — ${who}`)
  lines.push(`Last ${days} days (${fmtDate(cutoff.toISOString(), { day: 'numeric', month: 'short' })} to ${fmtDate(new Date().toISOString(), { day: 'numeric', month: 'short', year: 'numeric' })})`)
  lines.push('')

  if (inRange.length === 0) {
    lines.push('No check-ins in this period.')
    return lines.join('\n')
  }

  const daysChecked = new Set(inRange.map((e) => dayKey(e.date))).size
  lines.push(`Checked in on ${daysChecked} of ${days} days.`)
  lines.push('')

  lines.push('How I felt:')
  for (const m of [...MOODS].reverse()) {
    const c = inRange.filter((e) => e.mood === m.value).length
    if (c) lines.push(`  • ${m.label}: ${c} ${c === 1 ? 'day' : 'days'}`)
  }
  const quick = inRange.filter((e) => e.mood === null).length
  if (quick) lines.push(`  • Rough day, no details: ${quick} ${quick === 1 ? 'day' : 'days'}`)
  lines.push('')

  const counts = new Map<string, number>()
  inRange.forEach((e) => e.symptoms.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1)))
  if (counts.size) {
    lines.push('Things I noticed:')
    ;[...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .forEach(([s, c]) => lines.push(`  • ${s} — ${c} of ${inRange.length} check-ins`))
    lines.push('')
  }

  const withNotes = inRange.filter((e) => e.note.trim())
  if (withNotes.length) {
    lines.push('My notes:')
    withNotes.forEach((e) => lines.push(`  ${fmtDate(e.date)}: ${e.note.trim()}`))
    lines.push('')
  }

  lines.push('Things I’d like to ask about:')
  lines.push('  • ')
  lines.push('')
  lines.push('This is my own record of how I felt. It is not a medical assessment.')
  return lines.join('\n')
}

// ---------- demo data: fictional persona ----------

export function demoEntries(): Entry[] {
  // Maya, 38 — fictional kidney transplant recipient. 14 days, a few gaps.
  const plan: (null | { mood: Mood | null; s: string[]; n: string })[] = [
    { mood: 4, s: [], n: '' },
    { mood: 3, s: ['Tired'], n: 'Long day at work, early night.' },
    null,
    { mood: 2, s: ['Tired', 'Poor sleep'], n: 'Woke up a few times. Felt flat all day.' },
    { mood: 3, s: ['Tired'], n: '' },
    { mood: 4, s: [], n: 'Walked to the park with Sam.' },
    { mood: 4, s: [], n: '' },
    null,
    { mood: 3, s: ['Headache'], n: 'Headache in the afternoon, eased after water and rest.' },
    { mood: null, s: [], n: '' },
    null,
    { mood: 2, s: ['Tired', 'Sore or achy', 'Not hungry'], n: 'Achy legs and skipped lunch. Want to mention this at my appointment.' },
    null,
    null, // today left empty so the demo can do a live check-in
  ]
  const days = lastNDays(plan.length)
  const out: Entry[] = []
  plan.forEach((p, i) => {
    if (!p) return
    const d = new Date(days[i])
    d.setHours(9 + (i % 4), 15, 0, 0)
    out.push({ id: newId(), date: d.toISOString(), mood: p.mood, symptoms: p.s, note: p.n })
  })
  return out
}
