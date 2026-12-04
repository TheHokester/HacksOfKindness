import { useState } from 'react'
import type { Settings } from '../store'
import { Pill } from './bits'

interface Props {
  settings: Settings
  onSettings: (s: Settings) => void
  onLoadDemo: () => void
  onClear: () => void
  count: number
}

const TIERS = [
  {
    icon: '🔒',
    title: 'Stays on this device',
    body: 'Everything you log: how you feel, what you noticed, your notes. It isn’t uploaded and there’s no account.',
    tag: 'Always',
  },
  {
    icon: '📄',
    title: 'Shared only when you choose',
    body: 'A summary for your doctor. You read and edit it first, then you decide whether to copy, print or download it.',
    tag: 'You decide',
  },
  {
    icon: '👋',
    title: 'Trusted people (coming later)',
    body: 'Optionally let someone know you’ve checked in. They would see “✓ checked in”, never your entries.',
    tag: 'Off',
  },
]

export function Privacy({ settings, onSettings, onLoadDemo, onClear, count }: Props) {
  const [confirmClear, setConfirmClear] = useState(false)
  return (
    <div className="mx-auto max-w-xl px-5 pb-16 pt-8">
      <Pill dark={false}>Your data, your choice</Pill>
      <h1 className="headline mt-4 text-4xl">
        Privacy & <span className="text-sky-deep">settings</span>
      </h1>

      <ul className="mt-6 space-y-3">
        {TIERS.map((t) => (
          <li key={t.title} className="card flex gap-4 p-5">
            <span className="text-3xl" aria-hidden="true">{t.icon}</span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">{t.title}</h2>
                <span className="rounded-full bg-mist px-3 py-1 text-sm font-semibold text-sky-deep">{t.tag}</span>
              </div>
              <p className="mt-1 text-lg text-ink/80">{t.body}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="card mt-8 space-y-6">
        <div>
          <label htmlFor="name" className="text-lg font-semibold">What should we call you?</label>
          <input
            id="name"
            value={settings.name}
            onChange={(e) => onSettings({ ...settings, name: e.target.value })}
            placeholder="Your first name"
            className="mt-2 min-h-14 w-full rounded-xl border-2 border-ink/15 px-4 text-lg outline-none focus:border-sky-deep"
          />
        </div>

        <fieldset>
          <legend className="text-lg font-semibold">Text size</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(['normal', 'large', 'larger'] as const).map((s, i) => (
              <button
                key={s}
                aria-pressed={settings.textSize === s}
                onClick={() => onSettings({ ...settings, textSize: s })}
                className={`btn min-h-14 px-2 ${settings.textSize === s ? 'bg-ink text-white' : 'border-2 border-ink/15 bg-white text-ink'}`}
                style={{ fontSize: `${1 + i * 0.15}rem` }}
              >
                A{i > 0 && '+'.repeat(i)}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="card mt-6 space-y-3">
        <h2 className="text-xl font-bold">Your data</h2>
        <p className="text-lg text-ink/80">{count} check-ins stored on this device.</p>
        <button className="btn-ghost w-full" onClick={onLoadDemo}>Load demo data (fictional: “Maya”)</button>
        {confirmClear ? (
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost" onClick={() => setConfirmClear(false)}>Keep it</button>
            <button className="btn bg-bloom text-white" onClick={() => { onClear(); setConfirmClear(false) }}>Delete all</button>
          </div>
        ) : (
          <button className="btn w-full border-2 border-bloom/40 text-[#b0322a]" onClick={() => setConfirmClear(true)}>
            Delete all my data
          </button>
        )}
      </section>
    </div>
  )
}
