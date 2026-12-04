import { useEffect, useState } from 'react'
import {
  MOODS, WEEKLY_GOAL, dayKey, daysThisWeek, demoEntries, fmtDate, loadEntries, loadSettings, newId,
  saveEntries, saveSettings, type Entry, type Mood, type Settings,
} from './store'
import { Garden, LockNote, Logo, Pill, WeekStrip, weekMessage } from './components/bits'
import { CheckIn } from './components/CheckIn'
import { Record } from './components/Record'
import { Privacy } from './components/Privacy'

type View = 'home' | 'checkin' | 'done' | 'record' | 'privacy'

export default function App() {
  // Visiting with ?demo loads the fictional persona "Maya" (handy for presenting).
  const demo = new URLSearchParams(location.search).has('demo')
  const [entries, setEntries] = useState<Entry[]>(() => (demo ? demoEntries() : loadEntries()))
  const [settings, setSettings] = useState<Settings>(() => (demo ? { ...loadSettings(), name: 'Maya' } : loadSettings()))
  useEffect(() => {
    if (demo) history.replaceState(null, '', location.pathname)
  }, [demo])
  const [view, setView] = useState<View>('home')
  const [last, setLast] = useState<Entry | null>(null)

  useEffect(() => {
    saveEntries(entries)
  }, [entries])
  useEffect(() => {
    saveSettings(settings)
    document.documentElement.dataset.text = settings.textSize
  }, [settings])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  const save = (mood: Mood | null, symptoms: string[], note: string) => {
    const e: Entry = { id: newId(), date: new Date().toISOString(), mood, symptoms, note }
    setEntries((cur) => [...cur, e])
    setLast(e)
    setView('done')
  }

  const nav: { id: View; label: string }[] = [
    { id: 'home', label: 'Today' },
    { id: 'record', label: 'My record' },
    { id: 'privacy', label: 'Privacy' },
  ]

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-ink-line bg-ink/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between px-5 py-3">
          <button onClick={() => setView('home')} aria-label="SafeTrase Wellbeing, home" className="rounded-lg">
            <Logo />
          </button>
        </div>
        {view !== 'checkin' && (
          <nav className="mx-auto max-w-xl px-3 pb-2" aria-label="Main">
            <ul className="grid grid-cols-3 gap-1">
              {nav.map((n) => {
                const active = view === n.id || (n.id === 'home' && view === 'done')
                return (
                  <li key={n.id}>
                    <button
                      onClick={() => setView(n.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`min-h-12 w-full rounded-xl text-base font-semibold transition ${
                        active ? 'bg-white/10 text-sky' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {n.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {view === 'home' && <Home entries={entries} name={settings.name} go={setView} onQuick={() => save(null, [], '')} />}
        {view === 'checkin' && <CheckIn onSave={save} onCancel={() => setView('home')} />}
        {view === 'done' && last && <Done entry={last} entries={entries} go={setView} />}
        {view === 'record' && (
          <Record entries={entries} name={settings.name} onDelete={(id) => setEntries((cur) => cur.filter((e) => e.id !== id))} />
        )}
        {view === 'privacy' && (
          <Privacy
            settings={settings}
            onSettings={setSettings}
            count={entries.length}
            onLoadDemo={() => {
              setEntries(demoEntries())
              setSettings((s) => ({ ...s, name: 'Maya' }))
              setView('home')
            }}
            onClear={() => setEntries([])}
          />
        )}
      </main>

      <footer className="border-t border-ink/10 bg-white px-5 py-5 text-center text-base text-ink/70 print:hidden">
        Not for emergencies. If you feel very unwell, call <strong className="text-ink">000</strong> or contact your care team.
      </footer>
    </div>
  )
}

function Home({ entries, name, go, onQuick }: { entries: Entry[]; name: string; go: (v: View) => void; onQuick: () => void }) {
  const todays = entries.filter((e) => dayKey(e.date) === dayKey(new Date()))
  const doneToday = todays.length > 0
  const week = weekMessage(entries)
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <section className="bg-ink bg-[radial-gradient(ellipse_at_top_right,rgba(90,180,236,0.18),transparent_60%)] text-white">
        <div className="mx-auto max-w-xl px-5 pb-12 pt-10">
          <Pill>Your daily check-in</Pill>
          <h1 className="headline mt-5 text-5xl">
            {greet}{name ? `, ${name}` : ''}.
            <br />
            <span className="text-sky">{doneToday ? 'You’re checked in.' : 'How are you?'}</span>
          </h1>
          <p className="mt-5 text-xl text-white/80">
            {doneToday
              ? 'Thanks for checking in today. Come back whenever you like.'
              : 'It takes about 30 seconds. Only you can see it.'}
          </p>
          <div className="mt-8 grid gap-3">
            <button className="btn-primary" onClick={() => go('checkin')}>
              {doneToday ? 'Add another check-in' : 'Check in now →'}
            </button>
            {!doneToday && (
              <button className="btn-ghost-dark" onClick={onQuick}>
                Not today. Just log a rough day.
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-xl space-y-5 px-5 py-8">
        <section className="card" aria-labelledby="garden-h">
          <div className="flex items-center gap-4">
            <Garden total={entries.length} bloom={daysThisWeek(entries) >= WEEKLY_GOAL} size={110} />
            <div>
              <h2 id="garden-h" className="text-2xl font-bold">Your garden</h2>
              <p className="mt-1 text-lg text-ink/80">
                {entries.length === 0 ? 'Check in to plant your first leaf.' : `${entries.length} leaves so far. It never shrinks, even if you miss a day.`}
              </p>
            </div>
          </div>
          <div className="mt-6 border-t border-ink/10 pt-5">
            <WeekStrip entries={entries} />
            <p className="mt-4 text-lg font-medium">{week.text}</p>
          </div>
        </section>

        {recent.length > 0 && (
          <section className="card" aria-labelledby="recent-h">
            <h2 id="recent-h" className="text-2xl font-bold">Recently</h2>
            <ul className="mt-3 divide-y divide-ink/10">
              {recent.map((e) => {
                const m = MOODS.find((x) => x.value === e.mood)
                return (
                  <li key={e.id} className="flex items-center gap-4 py-3">
                    <span className="text-3xl" aria-hidden="true">{m ? m.face : '🌧️'}</span>
                    <div>
                      <p className="text-lg font-semibold">{m ? m.label : 'Rough day'}</p>
                      <p className="text-base text-ink/65">
                        {fmtDate(e.date)}{e.symptoms.length ? ` · ${e.symptoms.join(', ')}` : ''}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
            <button className="btn-ghost mt-4 w-full" onClick={() => go('record')}>See my record</button>
          </section>
        )}

        <LockNote>Everything you log stays on this device. You choose if and when to share a summary.</LockNote>
      </div>
    </>
  )
}

function Done({ entry, entries, go }: { entry: Entry; entries: Entry[]; go: (v: View) => void }) {
  const m = MOODS.find((x) => x.value === entry.mood)
  const week = weekMessage(entries)
  const bloom = week.n >= WEEKLY_GOAL
  const rough = entry.mood !== null && entry.mood <= 2
  const message = entry.mood === null ? 'Logged. Be gentle with yourself today.' : rough ? 'Thanks for checking in on a hard day.' : 'Checked in. Nice one.'

  return (
    <section className="min-h-[calc(100dvh-8rem)] bg-ink text-white">
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 pb-12 pt-10 text-center">
        <div className="rounded-full bg-white/5 p-6">
          <Garden total={entries.length} bloom={bloom} growLast size={170} />
        </div>
        <h1 className="headline mt-6 text-4xl" tabIndex={-1} ref={(el) => {
            el?.focus()
          }}>
          {message}
        </h1>
        <p className="mt-3 text-xl text-sky-soft">A new leaf for your garden. {week.text}</p>

        <div className="mt-8 w-full rounded-2xl border border-ink-line bg-ink-2 p-5 text-left">
          <p className="eyebrow text-sky-soft">What you saved</p>
          <p className="mt-2 text-xl font-semibold">
            {m ? `${m.face} ${m.label}` : '🌧️ Rough day, no details'}
          </p>
          {entry.symptoms.length > 0 && <p className="mt-1 text-lg text-white/80">{entry.symptoms.join(', ')}</p>}
          {entry.note && <p className="mt-1 text-lg text-white/80">“{entry.note}”</p>}
          <p className="mt-4 flex gap-2 text-base text-white/70">
            <span aria-hidden="true">🔒</span> Private. Saved only on this device.
          </p>
        </div>

        <div className="mt-8 grid w-full gap-3">
          <button className="btn-primary" onClick={() => go('home')}>Done</button>
          <button className="btn-ghost-dark" onClick={() => go('record')}>See my record</button>
        </div>
      </div>
    </section>
  )
}
