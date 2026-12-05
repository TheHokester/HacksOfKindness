import { BookOpen, CloudRain, House, MessagesSquare, Plus, ShieldCheck, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { conditionsFor } from './data/feed'
import {
  DEMO_TRUSTED, demoEntries, loadEntries, loadSettings, newId, saveEntries, saveSettings,
  type Entry, type Mood, type Settings as SettingsT,
} from './store'
import { Logo, PrototypeBadge } from './components/ui'
import { Today } from './screens/Today'
import { CheckIn } from './screens/CheckIn'
import { Done } from './screens/Done'
import { Record } from './screens/Record'
import { Settings } from './screens/Settings'
import { Community } from './screens/Community'

type Tab = 'today' | 'community' | 'record' | 'settings'
type Flow = null | { kind: 'checkin'; mood?: Mood } | { kind: 'done'; entry: Entry }

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Today', icon: House },
  { id: 'community', label: 'Community', icon: MessagesSquare },
  { id: 'record', label: 'My record', icon: BookOpen },
  { id: 'settings', label: 'Privacy', icon: ShieldCheck },
]

export default function App() {
  // Visiting with ?demo loads the fictional persona "Maya" (handy for presenting).
  const demo = new URLSearchParams(location.search).has('demo')
  const [settings, setSettings] = useState<SettingsT>(() => (demo ? { ...loadSettings(), name: 'Maya', region: 'syd', trusted: DEMO_TRUSTED } : loadSettings()))
  const [entries, setEntries] = useState<Entry[]>(() => (demo ? demoEntries('syd') : loadEntries()))
  const [tab, setTab] = useState<Tab>('today')
  const [flow, setFlow] = useState<Flow>(null)
  const scroller = useRef<HTMLElement>(null)
  const areaRef = useRef<HTMLElement>(null)
  const [focusArea, setFocusArea] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (demo) {
      history.replaceState(null, '', location.pathname)
      localStorage.removeItem('stw.events.v1') // fresh badge events for each demo run
    }
  }, [demo])
  useEffect(() => {
    saveEntries(entries)
  }, [entries])
  useEffect(() => {
    saveSettings(settings)
    const root = document.documentElement
    root.dataset.text = settings.textSize
    root.dataset.appearance = settings.appearance
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.appearance === 'light' ? '#eef3f9' : '#070f1d')
  }, [settings])
  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [tab, flow])
  useEffect(() => {
    if (tab === 'settings' && focusArea) {
      areaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setFocusArea(false)
    }
  }, [tab, focusArea])

  const save = (mood: Mood | null, symptoms: string[], note: string) => {
    const now = new Date()
    const e: Entry = { id: newId(), date: now.toISOString(), mood, symptoms, note, conditions: conditionsFor(settings.region, now) }
    setEntries((cur) => [...cur, e])
    if (mood === null) {
      // A rough day shouldn't ask for anything more: straight back home, gently confirmed.
      setFlow(null)
      setTab('today')
      setToast('Logged. Go gently today.')
    } else {
      setFlow({ kind: 'done', entry: e })
    }
  }
  const go = (t: Tab) => {
    setFlow(null)
    setTab(t)
  }

  // Full-screen flows hide the navigation, like a native modal.
  if (flow?.kind === 'checkin')
    return <CheckIn initialMood={flow.mood} regionId={settings.region} onSave={save} onCancel={() => setFlow(null)} />
  if (flow?.kind === 'done')
    return (
      <div className="h-full overflow-y-auto" style={{ background: 'radial-gradient(80% 50% at 50% 0%, color-mix(in srgb, var(--app-accent) 14%, transparent), transparent 70%), var(--app-bg)' }}>
        <Done entry={flow.entry} entries={entries} trusted={settings.trusted} onHome={() => go('today')} onRecord={() => go('record')} onAddPeople={() => go('settings')} />
      </div>
    )

  return (
    <div className="flex h-full">
      {/* tablet / desktop rail */}
      <nav className="hidden w-20 shrink-0 flex-col border-r border-line bg-surface md:flex lg:w-64 print:hidden" aria-label="Main">
        <div className="flex h-20 items-center justify-center px-5 lg:justify-start">
          <span className="lg:hidden"><Logo compact /></span>
          <span className="hidden lg:block"><Logo /></span>
        </div>
        <div className="px-3 pb-4 lg:px-4">
          <button className="btn-primary w-full px-0 lg:px-5" onClick={() => setFlow({ kind: 'checkin' })} aria-label="New check-in">
            <Plus size={22} aria-hidden="true" />
            <span className="hidden lg:inline">Check in</span>
          </button>
        </div>
        <ul className="flex-1 space-y-1 px-3 lg:px-4">
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <li key={t.id}>
                <button
                  onClick={() => go(t.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-13 w-full items-center justify-center gap-3 rounded-xl px-3 text-[1rem] font-semibold transition lg:justify-start ${
                    active ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'
                  }`}
                >
                  <t.icon size={22} aria-hidden="true" />
                  <span className="sr-only lg:not-sr-only">{t.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="hidden p-4 lg:block">
          <PrototypeBadge className="w-full justify-center" />
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* phone top bar */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur-md md:hidden print:hidden" style={{ paddingTop: 'max(env(safe-area-inset-top), 0.75rem)' }}>
          <Logo />
          <span className="rounded-md border border-accent/50 px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-accent">Prototype</span>
        </header>
        <div className="hidden justify-end px-10 pt-6 md:flex lg:hidden"><PrototypeBadge /></div>

        <main ref={scroller} className={`relative flex-1 overflow-y-auto pb-28 md:pb-0 ${tab === 'community' ? 'md:overflow-hidden' : ''}`}>
          {tab === 'today' && (
            <Today
              entries={entries}
              settings={settings}
              onStart={(mood) => setFlow({ kind: 'checkin', mood })}
              onQuick={() => save(null, [], '')}
              onOpenRecord={() => go('record')}
              onAddPeople={() => go('settings')}
              onChangeArea={() => {
                setTab('settings')
                setFocusArea(true)
              }}
            />
          )}
          {tab === 'community' && <Community entries={entries} regionId={settings.region} />}
          {tab === 'record' && <Record entries={entries} settings={settings} onDelete={(id) => setEntries((cur) => cur.filter((e) => e.id !== id))} />}
          {tab === 'settings' && (
            <Settings
              ref={areaRef}
              settings={settings}
              onSettings={setSettings}
              count={entries.length}
              onLoadDemo={() => {
                setEntries(demoEntries(settings.region))
                setSettings((s) => ({ ...s, name: 'Maya', trusted: s.trusted.length ? s.trusted : DEMO_TRUSTED }))
                go('today')
              }}
              onClear={() => setEntries([])}
            />
          )}
        </main>

        {toast && (
          <div
            role="status"
            className="animate-rise fixed inset-x-4 bottom-28 z-30 mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-raised px-5 py-4 font-semibold shadow-[0_16px_40px_-12px_rgba(0,0,0,0.6)] md:bottom-8"
          >
            <CloudRain size={22} className="shrink-0 text-accent" aria-hidden="true" />
            {toast}
          </div>
        )}

        {/* phone tab bar */}
        <nav
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur-md md:hidden print:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          aria-label="Main"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-5 items-end px-2">
            {TABS.slice(0, 2).map((t) => <TabButton key={t.id} t={t} active={tab === t.id} onClick={() => go(t.id)} />)}
            <li className="col-span-1 flex justify-center">
              <button
                onClick={() => setFlow({ kind: 'checkin' })}
                className="-mt-5 mb-1.5 flex flex-col items-center gap-1 text-[0.75rem] font-semibold text-accent"
              >
                <span className="grid size-14 place-items-center rounded-full bg-accent text-on-accent shadow-[0_8px_24px_-6px_var(--app-glow)] ring-4 ring-bg">
                  <Plus size={28} strokeWidth={2.5} aria-hidden="true" />
                </span>
                Check in
              </button>
            </li>
            {TABS.slice(2).map((t) => <TabButton key={t.id} t={t} active={tab === t.id} onClick={() => go(t.id)} />)}
          </ul>
        </nav>
      </div>
    </div>
  )
}

function TabButton({ t, active, onClick }: { t: (typeof TABS)[number]; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[0.75rem] font-semibold ${active ? 'text-accent' : 'text-muted'}`}
      >
        <t.icon size={24} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
        {t.label}
      </button>
    </li>
  )
}
