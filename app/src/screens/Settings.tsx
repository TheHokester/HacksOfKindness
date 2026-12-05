import { ArrowDown, ArrowRight, Ban, Building2, Smartphone, Stethoscope, Trash2, UserPlus, Users } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { REGIONS } from '../data/feed'
import { newId, type Settings as S } from '../store'
import { SectionTitle } from '../components/ui'

interface Props {
  settings: S
  onSettings: (s: S) => void
  onLoadDemo: () => void
  onClear: () => void
  count: number
}

export const Settings = forwardRef<HTMLElement, Props>(function Settings({ settings, onSettings, onLoadDemo, onClear, count }, areaRef) {
  const [confirmClear, setConfirmClear] = useState(false)
  const set = (patch: Partial<S>) => onSettings({ ...settings, ...patch })

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pt-10">
      <h1 className="text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.02em]">Privacy & settings</h1>
      <p className="mt-2 max-w-2xl text-[1.0625rem] text-muted">Your check-ins belong to you. Here’s exactly what moves, and what never does.</p>

      {/* data-flow picture */}
      <section className="panel mt-6 overflow-hidden" aria-labelledby="flow-h">
        <SectionTitle><span id="flow-h">How your information moves</span></SectionTitle>
        <div className="grid items-stretch gap-3 p-5 md:grid-cols-[1fr_auto_1.15fr_auto_1fr]">
          <Node icon={<Building2 size={22} />} title="SafeTrase" body="Official health information for your area" />
          <Arrow label={`Area alerts for ${REGIONS.find((r) => r.id === settings.region)?.name}`} />
          <Node icon={<Smartphone size={22} />} title="Your phone" body="Check-ins, notes and your plant. Stored here only." highlight />
          <Arrow label="Only a summary you chose to share" dashed />
          <Node icon={<Stethoscope size={22} />} title="Your doctor" body="Sees what you copy, print or hand over" />
        </div>
        <div className="grid gap-3 border-t border-line p-5 sm:grid-cols-3">
          <p className="flex items-start gap-3">
            <Ban size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
            <span><strong>Never uploaded:</strong> <span className="text-muted">your mood, symptoms or notes. There’s no account and no server copy.</span></span>
          </p>
          <p className="flex items-start gap-3">
            <Users size={20} className="mt-0.5 shrink-0 text-faint" aria-hidden="true" />
            <span><strong>Community (optional):</strong> <span className="text-muted">only what you post, under a pseudonym. Each post is checked on your device first.</span></span>
          </p>
          <p className="flex items-start gap-3">
            <Users size={20} className="mt-0.5 shrink-0 text-faint" aria-hidden="true" />
            <span><strong>Trusted people:</strong> <span className="text-muted">only get a short status when you choose to send one. Never your entries.</span></span>
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section ref={areaRef} className="panel overflow-hidden scroll-mt-6" aria-labelledby="area-h">
          <SectionTitle><span id="area-h">Your area</span></SectionTitle>
          <div className="p-5">
            <p className="text-muted">Pick a city, not an exact location. It’s only used to download area alerts.</p>
            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  aria-pressed={settings.region === r.id}
                  onClick={() => set({ region: r.id })}
                  className={`min-h-14 rounded-xl border px-2 text-left transition ${
                    settings.region === r.id ? 'border-accent bg-accent/15' : 'border-line bg-surface-2 hover:border-accent'
                  }`}
                >
                  <span className="block pl-1.5 font-semibold">{r.name}</span>
                  <span className="block pl-1.5 text-[0.8125rem] text-muted">{r.area}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="panel overflow-hidden" aria-labelledby="look-h">
          <SectionTitle><span id="look-h">Reading & display</span></SectionTitle>
          <div className="space-y-5 p-5">
            <div>
              <label htmlFor="name" className="font-semibold">What should we call you?</label>
              <input
                id="name"
                value={settings.name}
                onChange={(e) => set({ name: e.target.value })}
                placeholder="First name"
                className="mt-2 min-h-14 w-full rounded-xl border border-line bg-surface-2 px-4 text-[1.0625rem] text-text outline-none placeholder:text-faint focus:border-accent"
              />
            </div>
            <Segmented
              label="Text size"
              value={settings.textSize}
              options={[
                { v: 'normal', l: 'Aa', size: '1rem' },
                { v: 'large', l: 'Aa', size: '1.2rem' },
                { v: 'larger', l: 'Aa', size: '1.4rem' },
              ]}
              ariaLabels={['Normal', 'Large', 'Larger']}
              onChange={(v) => set({ textSize: v as S['textSize'] })}
            />
            <Segmented
              label="Appearance"
              value={settings.appearance}
              options={[
                { v: 'dark', l: 'Dark' },
                { v: 'light', l: 'Light' },
              ]}
              onChange={(v) => set({ appearance: v as S['appearance'] })}
            />
          </div>
        </section>
      </div>

      <TrustedPeople settings={settings} onSettings={onSettings} />

      <section className="panel mt-5 overflow-hidden" aria-labelledby="data-h">
        <SectionTitle><span id="data-h">Your data</span></SectionTitle>
        <div className="flex flex-wrap items-center gap-3 p-5">
          <p className="mr-auto text-muted">{count} check-ins stored on this device.</p>
          <button className="btn-secondary" onClick={onLoadDemo}>Load demo (fictional “Maya”)</button>
          {confirmClear ? (
            <>
              <button className="btn-secondary" onClick={() => setConfirmClear(false)}>Keep</button>
              <button className="btn bg-danger text-white" onClick={() => { onClear(); setConfirmClear(false) }}>Yes, delete all</button>
            </>
          ) : (
            <button className="btn border border-danger/50 text-danger hover:bg-danger/10" onClick={() => setConfirmClear(true)}>Delete all my data</button>
          )}
        </div>
      </section>

      <p className="mt-8 text-center text-[0.875rem] text-faint">
        SafeTrase Wellbeing isn’t emergency support and doesn’t give medical advice. In an emergency call <strong className="text-muted">000</strong>.
      </p>
    </div>
  )
})

function Node({ icon, title, body, highlight = false }: { icon: React.ReactNode; title: string; body: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${highlight ? 'border-accent bg-accent/10 shadow-[0_0_30px_-12px_var(--app-glow)]' : 'border-line bg-surface-2'}`}>
      <span className={`grid size-10 place-items-center rounded-xl ${highlight ? 'bg-accent text-on-accent' : 'bg-raised text-accent'}`} aria-hidden="true">{icon}</span>
      <p className="mt-3 font-bold">{title}</p>
      <p className="mt-0.5 text-[0.9375rem] text-muted">{body}</p>
    </div>
  )
}

function Arrow({ label, dashed = false }: { label: string; dashed?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-2 text-center text-[0.8125rem] font-medium text-muted md:w-28 md:flex-col">
      <ArrowDown size={20} className={`md:hidden ${dashed ? 'text-faint' : 'text-accent'}`} aria-hidden="true" />
      <ArrowRight size={22} className={`hidden md:block ${dashed ? 'text-faint' : 'text-accent'}`} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

function Segmented({
  label, value, options, onChange, ariaLabels,
}: { label: string; value: string; options: { v: string; l: string; size?: string }[]; onChange: (v: string) => void; ariaLabels?: string[] }) {
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-2 grid gap-1 rounded-xl bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
        {options.map((o, i) => (
          <button
            key={o.v}
            aria-pressed={value === o.v}
            aria-label={ariaLabels?.[i]}
            onClick={() => onChange(o.v)}
            style={o.size ? { fontSize: o.size } : undefined}
            className={`min-h-12 rounded-lg font-semibold transition ${value === o.v ? 'bg-accent text-on-accent' : 'text-muted hover:text-text'}`}
          >
            {o.l}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function TrustedPeople({ settings, onSettings }: { settings: S; onSettings: (s: S) => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const full = settings.trusted.length >= 3
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || full) return
    onSettings({ ...settings, trusted: [...settings.trusted, { id: newId(), name: name.trim(), phone: phone.trim() }] })
    setName('')
    setPhone('')
  }
  return (
    <section className="panel mt-5 overflow-hidden" aria-labelledby="people-h">
      <SectionTitle><span id="people-h">Trusted people</span></SectionTitle>
      <div className="grid gap-5 p-5 lg:grid-cols-2">
        <div>
          <p className="text-muted">
            Up to three people you might want to let know how you’re going. They’re saved only on this phone. Nothing is sent unless you send it, and they never see your check-ins.
          </p>
          <ul className="mt-4 space-y-2">
            {settings.trusted.length === 0 && <li className="rounded-xl border border-dashed border-line px-4 py-3 text-muted">No one added yet.</li>}
            {settings.trusted.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 py-2 pl-2 pr-1">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-raised font-bold text-accent" aria-hidden="true">{p.name.slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="block text-[0.875rem] text-muted">{p.phone || 'No number, share another way'}</span>
                </span>
                <button
                  className="grid size-11 place-items-center rounded-full text-faint hover:bg-raised hover:text-text"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => onSettings({ ...settings, trusted: settings.trusted.filter((x) => x.id !== p.id) })}
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={add} className="space-y-3">
          <div>
            <label htmlFor="tp-name" className="font-semibold">Name</label>
            <input id="tp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sam" disabled={full}
              className="mt-1.5 min-h-14 w-full rounded-xl border border-line bg-surface-2 px-4 text-[1.0625rem] text-text outline-none placeholder:text-faint focus:border-accent" />
          </div>
          <div>
            <label htmlFor="tp-phone" className="font-semibold">Mobile <span className="font-normal text-muted">Optional</span></label>
            <input id="tp-phone" type="tel" inputMode="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="04xx xxx xxx" disabled={full}
              className="mt-1.5 min-h-14 w-full rounded-xl border border-line bg-surface-2 px-4 text-[1.0625rem] text-text outline-none placeholder:text-faint focus:border-accent" />
          </div>
          <button type="submit" className="btn-secondary w-full" disabled={full || !name.trim()}>
            <UserPlus size={20} aria-hidden="true" /> {full ? 'Three people added' : 'Add person'}
          </button>
        </form>
      </div>
    </section>
  )
}
