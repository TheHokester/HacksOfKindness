import { Captions, Check, Clock, EyeOff, ImagePlus, Lock, MapPin, MapPinOff, Play, ShieldCheck, Timer, Users } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { KINDS, KIND_ORDER, conditionsFor } from '../data/feed'
import { moodLabel, type Entry } from '../store'
import { Face, LevelBadge } from '../components/ui'
import { BadgePip } from '../components/Badges'
import { PLACE_TAGS, PLACE_TYPES, VISIT_TIMES, slugify, type Attachment, type Channel, type ChannelKind } from './data'

// ---------- small building blocks ----------

export function Avatar({ name, color, size = 40, badge }: { name: string; color: string; size?: number; badge?: string }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <span className="grid size-full place-items-center rounded-full font-bold text-[#04101f]" style={{ background: color, fontSize: size * 0.42 }}>
        {name.slice(0, 1).toUpperCase()}
      </span>
      <BadgePip id={badge} avatar={size} />
    </span>
  )
}

function Toggle({ checked, onChange, label, hint, icon, locked }: { checked: boolean; onChange?: (v: boolean) => void; label: string; hint?: string; icon?: ReactNode; locked?: boolean }) {
  return (
    <label className={`flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 ${locked ? '' : 'cursor-pointer'}`}>
      {icon && <span className="shrink-0 text-accent" aria-hidden="true">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-[0.875rem] text-muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={locked} onChange={(e) => onChange?.(e.target.checked)} />
      <span
        aria-hidden="true"
        className={`relative h-7 w-12 shrink-0 rounded-full bg-raised transition peer-checked:bg-accent peer-focus-visible:outline-3 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 ${locked ? 'opacity-60' : ''}`}
      />
    </label>
  )
}

function Chips({ options, value, onToggle, multi = true }: { options: string[]; value: string[]; onToggle: (o: string) => void; multi?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const on = value.includes(o)
        return (
          <button
            key={o}
            type="button"
            role={multi ? undefined : 'radio'}
            aria-pressed={multi ? on : undefined}
            aria-checked={multi ? undefined : on}
            onClick={() => onToggle(o)}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[0.9375rem] font-medium transition ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface-2 hover:border-accent'}`}
          >
            {on && multi && <Check size={15} strokeWidth={3} aria-hidden="true" />}
            {o}
          </button>
        )
      })}
    </div>
  )
}

const inputCls = 'mt-1.5 min-h-13 w-full rounded-xl border border-line bg-surface-2 px-4 text-[1.0625rem] text-text outline-none placeholder:text-faint focus:border-accent'

// ---------- attachment renderers ----------

export function AttachmentView({ a, regionId }: { a: Attachment; regionId: string }) {
  if (a.type === 'video' || a.type === 'photo') {
    return (
      <figure className="mt-2.5 max-w-md overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div className="relative aspect-video bg-[radial-gradient(circle_at_30%_30%,#2b4a75,#0d1829_70%)]">
          {a.url ? (
            a.type === 'video' ? (
              <video src={a.url} controls playsInline className="absolute inset-0 size-full object-cover" />
            ) : (
              <img src={a.url} alt={a.caption || 'Shared photo'} className="absolute inset-0 size-full object-cover" />
            )
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="grid size-14 place-items-center rounded-full bg-white/90 text-[#0a1628] shadow-lg">
                <Play size={26} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="absolute bottom-2 left-3 text-[0.75rem] text-white/70">Sample post: no video file in this prototype</span>
            </div>
          )}
          <div className="absolute right-2 top-2 flex gap-1.5">
            {a.blurred && <Badge icon={<EyeOff size={13} />}>Faces blurred</Badge>}
            {a.duration && <Badge>{a.duration}</Badge>}
          </div>
        </div>
        {a.caption && (
          <figcaption className="flex gap-2 px-4 py-3 text-[0.9375rem]">
            <Captions size={18} className="mt-0.5 shrink-0 text-accent" aria-label="Captions" />
            <span>{a.caption}</span>
          </figcaption>
        )}
        <p className="flex items-center gap-1.5 border-t border-line px-4 py-2 text-[0.8125rem] text-muted">
          <Timer size={13} aria-hidden="true" /> {a.expires === 'Never' ? 'Kept in this channel' : `Disappears after ${a.expires}`}
        </p>
      </figure>
    )
  }
  if (a.type === 'place') {
    const c = conditionsFor(regionId)
    return (
      <div className="mt-2.5 max-w-md overflow-hidden rounded-2xl border border-line bg-surface-2">
        <div className="flex items-start gap-3 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent" aria-hidden="true">
            <MapPin size={22} />
          </span>
          <div className="min-w-0">
            <p className="text-[1.0625rem] font-bold">{a.name}</p>
            <p className="text-[0.9375rem] text-muted">
              {a.placeType} · {a.area}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[0.875rem] text-muted">
              <Clock size={14} aria-hidden="true" /> Went: {a.when.toLowerCase()}
            </p>
          </div>
        </div>
        <ul className="flex flex-wrap gap-1.5 px-4 pb-3" aria-label="What it was like">
          {a.tags.map((t) => (
            <li key={t} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[0.8125rem]">{t}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5">
          <span className="text-[0.8125rem] font-semibold text-muted">Official today:</span>
          {KIND_ORDER.map((k) => (
            <span key={k} title={`${KINDS[k].title}`}>
              <LevelBadge kind={k} level={c[k]} size={22} />
            </span>
          ))}
        </div>
      </div>
    )
  }
  if (a.type !== 'checkin') return null
  return (
    <div className="mt-2.5 inline-flex max-w-md items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3 pr-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-on-accent">
        <Face mood={a.mood} size={30} />
      </span>
      <div className="min-w-0">
        <p className="text-[0.8125rem] font-semibold text-muted">Shared a check-in</p>
        <p className="font-bold">Feeling {moodLabel(a.mood).toLowerCase()}</p>
        {a.symptoms.length > 0 && <p className="text-[0.9375rem] text-muted">{a.symptoms.join(', ')}</p>}
        {a.note && <p className="text-[0.9375rem]">{a.note}</p>}
      </div>
    </div>
  )
}

function Badge({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[0.75rem] font-semibold text-white backdrop-blur">
      {icon}
      {children}
    </span>
  )
}

// ---------- composer sheets ----------

export function MediaForm({ channel, onDone }: { channel: Channel; onDone: (a: Attachment) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<{ url: string; kind: 'video' | 'photo'; name: string } | null>(null)
  const [blur, setBlur] = useState(true)
  const [caption, setCaption] = useState('')
  const [expires, setExpires] = useState('30 days')
  const videoBlocked = file?.kind === 'video' && !channel.allowVideo

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) setFile({ url: URL.createObjectURL(f), kind: f.type.startsWith('video') ? 'video' : 'photo', name: f.name })
        }}
      />
      {file ? (
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black">
          {file.kind === 'video' ? <video src={file.url} controls muted playsInline className="size-full object-contain" /> : <img src={file.url} alt="Selected" className="size-full object-contain" />}
          <button onClick={() => fileRef.current?.click()} className="absolute right-2 top-2 rounded-lg bg-black/60 px-3 py-1.5 text-[0.875rem] font-semibold text-white">
            Change
          </button>
        </div>
      ) : (
        <button onClick={() => fileRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-muted hover:border-accent hover:text-accent">
          <ImagePlus size={30} aria-hidden="true" />
          <span className="font-semibold">Choose a video or photo</span>
          <span className="text-[0.875rem]">It stays on your device in this prototype</span>
        </button>
      )}

      {videoBlocked && <p className="rounded-xl bg-danger/10 px-4 py-3 text-danger">#{channel.name} doesn’t allow videos. Try a photo instead.</p>}

      <div>
        <p className="mb-2 font-semibold">Before it’s shared</p>
        <div className="space-y-2">
          <Toggle checked locked icon={<MapPinOff size={20} />} label="Remove location and device data" hint="Always on. GPS and camera details are stripped on your phone." />
          <Toggle checked={blur} onChange={setBlur} icon={<EyeOff size={20} />} label="Blur faces" hint="Detected and blurred on your phone. Simulated in this prototype." />
        </div>
      </div>

      <div>
        <label htmlFor="cap" className="font-semibold">Captions <span className="font-normal text-muted">helps everyone follow along</span></label>
        <textarea id="cap" rows={2} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="What’s this about?" className={`${inputCls} resize-none py-3`} />
      </div>

      <fieldset>
        <legend className="font-semibold">Disappears after</legend>
        <div className="mt-2"><Chips multi={false} options={['7 days', '30 days', 'Never']} value={[expires]} onToggle={setExpires} /></div>
      </fieldset>

      <p className="flex items-center gap-2 text-[0.9375rem] text-muted">
        <Users size={16} aria-hidden="true" /> Only members of #{channel.name} can see it. People can still take screenshots.
      </p>
      <button
        className="btn-primary w-full"
        disabled={!file || videoBlocked}
        onClick={() => file && onDone({ type: file.kind, url: file.url, caption: caption.trim(), blurred: blur, expires })}
      >
        Attach to post
      </button>
    </div>
  )
}

export function PlaceForm({ onDone }: { onDone: (a: Attachment) => void }) {
  const [name, setName] = useState('')
  const [placeType, setPlaceType] = useState('Café')
  const [area, setArea] = useState('')
  const [when, setWhen] = useState('Weekday morning')
  const [tags, setTags] = useState<string[]>([])
  const [delayed, setDelayed] = useState(true)
  const residential = /\b(home|my place|my house|our house|unit|apartment|flat)\b/i.test(name) || /^\s*\d{1,4}\s+\w+/.test(name)

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="pl-name" className="font-semibold">Place</label>
        <input id="pl-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. a café, park or cinema" className={inputCls} />
        {residential && <p className="mt-1.5 text-[0.9375rem] text-danger">Homes and street addresses can’t be tagged, to protect people’s privacy.</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pl-type" className="font-semibold">Type</label>
          <select id="pl-type" value={placeType} onChange={(e) => setPlaceType(e.target.value)} className={inputCls}>
            {PLACE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="pl-area" className="font-semibold">Suburb or area</label>
          <input id="pl-area" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Glebe" className={inputCls} />
        </div>
      </div>
      <fieldset>
        <legend className="font-semibold">When did you go?</legend>
        <div className="mt-2"><Chips multi={false} options={VISIT_TIMES} value={[when]} onToggle={setWhen} /></div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">What was it like?</legend>
        <div className="mt-2"><Chips options={PLACE_TAGS} value={tags} onToggle={(t) => setTags((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]))} /></div>
      </fieldset>
      <Toggle checked={delayed} onChange={setDelayed} icon={<Clock size={20} />} label="Share after I’ve left" hint="Your post appears later, and the time shows only as “this week”." />
      <p className="text-[0.9375rem] text-muted">Describe how it felt for you. Avoid calling anywhere “safe”: conditions change.</p>
      <button className="btn-primary w-full" disabled={!name.trim() || !area.trim() || residential || !tags.length} onClick={() => onDone({ type: 'place', name: name.trim(), placeType, area: area.trim(), when, tags, delayed })}>
        Attach place note
      </button>
    </div>
  )
}

export function CheckinForm({ entries, onDone }: { entries: Entry[]; onDone: (a: Attachment) => void }) {
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const [id, setId] = useState(recent[0]?.id)
  const e = recent.find((x) => x.id === id)
  const [syms, setSyms] = useState<string[]>([])
  const [withNote, setWithNote] = useState(false)
  if (!e) return <p className="text-muted">You haven’t checked in yet. Check in first, then you can choose what to share.</p>
  const a: Attachment = { type: 'checkin', mood: e.mood, symptoms: syms, note: withNote ? e.note : undefined }

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="font-semibold">Which check-in?</legend>
        <div className="mt-2 grid gap-2">
          {recent.map((r) => (
            <button
              key={r.id}
              role="radio"
              aria-checked={r.id === id}
              onClick={() => {
                setId(r.id)
                setSyms([])
                setWithNote(false)
              }}
              className={`flex min-h-13 items-center gap-3 rounded-xl border px-3 text-left ${r.id === id ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}
            >
              <span className="text-accent"><Face mood={r.mood} size={28} /></span>
              <span className="font-semibold">{moodLabel(r.mood)}</span>
              <span className="ml-auto text-[0.875rem] text-muted">{new Date(r.date).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric' })}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="font-semibold">Choose what to include</p>
        <p className="text-[0.9375rem] text-muted">Your mood is shared. Everything else is off unless you turn it on.</p>
        <div className="mt-2 space-y-2">
          <Toggle checked locked label={`Mood: ${moodLabel(e.mood)}`} />
          {e.symptoms.length > 0 && (
            <div className="rounded-xl border border-line bg-surface-2 p-3">
              <p className="mb-2 text-[0.9375rem] font-semibold">Things you noticed</p>
              <Chips options={e.symptoms} value={syms} onToggle={(s) => setSyms((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]))} />
            </div>
          )}
          {e.note && <Toggle checked={withNote} onChange={setWithNote} label="Your note" hint={`“${e.note}”`} />}
        </div>
      </div>
      <div>
        <p className="mb-1 font-semibold">Preview</p>
        <AttachmentView a={a} regionId="syd" />
      </div>
      <button className="btn-primary w-full" onClick={() => onDone(a)}>Attach check-in</button>
    </div>
  )
}

export function CreateChannelForm({ onCreate }: { onCreate: (c: Channel) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [kind, setKind] = useState<ChannelKind>('chat')
  const [inviteOnly, setInviteOnly] = useState(false)
  const [holdNew, setHoldNew] = useState(true)
  const [allowVideo, setAllowVideo] = useState(true)
  const slug = slugify(name)

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="ch-name" className="font-semibold">Channel name</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-[1.0625rem] text-faint">#</span>
          <input id="ch-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. lupus-and-living" className={`${inputCls} pl-8`} />
        </div>
        {slug && slug !== name && <p className="mt-1 text-[0.875rem] text-muted">Will appear as #{slug}</p>}
      </div>
      <div>
        <label htmlFor="ch-desc" className="font-semibold">What’s it for?</label>
        <input id="ch-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="One line about who it’s for" className={inputCls} />
      </div>
      <fieldset>
        <legend className="font-semibold">Type</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {([['chat', 'Conversation', 'Posts, photos and videos'], ['places', 'Places', 'Notes about places and when to go']] as const).map(([k, l, h]) => (
            <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={`rounded-xl border p-3 text-left ${kind === k ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}>
              <span className="block font-semibold">{l}</span>
              <span className="block text-[0.875rem] text-muted">{h}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="space-y-2">
        <p className="font-semibold">Rules and moderation</p>
        <Toggle checked locked icon={<ShieldCheck size={20} />} label="No medical advice" hint="Always on in every channel" />
        <Toggle checked={holdNew} onChange={setHoldNew} icon={<Clock size={20} />} label="Review new members’ first posts" hint="A moderator approves their first 3 posts" />
        <Toggle checked={allowVideo} onChange={setAllowVideo} icon={<Play size={20} />} label="Allow videos" />
        <Toggle checked={inviteOnly} onChange={setInviteOnly} icon={<Lock size={20} />} label="Invite only" hint="Hidden from Browse. Join by link." />
      </div>
      <button
        className="btn-primary w-full"
        disabled={slug.length < 3 || !description.trim()}
        onClick={() => onCreate({ id: `mine-${slug}-${Date.now().toString(36)}`, name: slug, description: description.trim(), kind, members: 1, mine: true, inviteOnly, allowVideo, holdNew })}
      >
        Create channel
      </button>
      <p className="text-[0.875rem] text-muted">You’ll be its moderator. SafeTrase moderators can also step in.</p>
    </div>
  )
}
