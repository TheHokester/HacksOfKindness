import {
  ArrowLeft, Check, ChevronRight, Hash, HeartHandshake, HeartPulse, ImagePlus, Lightbulb, LogOut, MapPin, MessagesSquare,
  Phone, Plus, SendHorizontal, ShieldCheck, Sparkles, UserRound, Users, X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Sheet } from '../components/Sheet'
import { Medal } from '../components/Badges'
import { BADGES, badgeStates } from '../badges'
import type { Entry } from '../store'
import {
  ALIAS_IDEAS, AVATAR_COLORS, DEFAULT_JOINED, REACTIONS, SEED_CHANNELS, loadCommunity, newMsgId, relTime, saveCommunity, seedMessages,
  type Attachment, type Channel, type CommunityState, type Message, type ReactionKey,
} from '../community/data'
import { moderate, type ModResult } from '../community/moderation'
import { AttachmentView, Avatar, CheckinForm, CreateChannelForm, MediaForm, PlaceForm } from '../community/parts'

function useWide() {
  const q = '(min-width: 768px)'
  const [wide, setWide] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

export function Community({ entries, regionId }: { entries: Entry[]; regionId: string }) {
  const [st, setSt] = useState<CommunityState>(loadCommunity)
  const seeds = useMemo(seedMessages, [])
  const wide = useWide()
  const [sel, setSel] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    saveCommunity(st)
  }, [st])

  if (!st.joined) return <Join onJoin={(alias, color) => setSt((s) => ({ ...s, joined: true, alias, color }))} />

  const all = [...SEED_CHANNELS, ...st.channels]
  const joined = all.filter((c) => st.joinedIds.includes(c.id))
  const browse = all.filter((c) => !st.joinedIds.includes(c.id) && !c.inviteOnly)
  const activeId = sel ?? (wide ? joined[0]?.id ?? null : null)
  const active = all.find((c) => c.id === activeId) ?? null

  const join = (id: string) => setSt((s) => ({ ...s, joinedIds: [...s.joinedIds, id] }))
  const leaveChannel = (id: string) => {
    setSt((s) => ({ ...s, joinedIds: s.joinedIds.filter((x) => x !== id) }))
    setSel(null)
  }

  return (
    <div className="md:absolute md:inset-0 md:grid md:grid-cols-[19rem_minmax(0,1fr)] lg:grid-cols-[21rem_minmax(0,1fr)]">
      {/* channel list */}
      <aside className="flex flex-col md:h-full md:overflow-y-auto md:border-r md:border-line" aria-label="Channels">
        <div className="px-4 pb-2 pt-5 sm:px-5">
          <h1 className="text-[1.9rem] font-bold leading-tight tracking-[-0.02em]">Community</h1>
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <button onClick={() => setPicking(true)} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left" aria-label="Choose a badge for your picture">
              <Avatar name={st.alias} color={st.color} size={42} badge={st.badge} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{st.alias}</span>
                <span className="block truncate text-[0.8125rem] text-accent">{st.badge ? 'Change badge' : 'Add a badge to your picture'}</span>
              </span>
            </button>
            <button onClick={() => setLeaving(true)} className="grid size-11 place-items-center rounded-full text-faint hover:bg-surface-2 hover:text-text" aria-label="Leave community">
              <LogOut size={19} />
            </button>
          </div>
        </div>

        <ChannelGroup title="Your channels">
          {joined.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setSel(c.id)}
                aria-current={active?.id === c.id ? 'page' : undefined}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-left transition ${active?.id === c.id ? 'bg-accent/15' : 'hover:bg-surface-2'}`}
              >
                <ChannelIcon c={c} active={active?.id === c.id} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-semibold ${active?.id === c.id ? 'text-accent' : ''}`}>{c.name}</span>
                  <span className="block truncate text-[0.8125rem] text-muted">{c.description}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-faint md:hidden" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ChannelGroup>

        <div className="px-4 pt-2 sm:px-5">
          <button className="btn-secondary w-full" onClick={() => setCreating(true)}>
            <Plus size={20} aria-hidden="true" /> Create a channel
          </button>
        </div>

        {browse.length > 0 && (
          <ChannelGroup title="Browse">
            {browse.map((c) => (
              <li key={c.id} className="flex min-h-14 items-center gap-3 rounded-xl px-3">
                <ChannelIcon c={c} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.name}</span>
                  <span className="block text-[0.8125rem] text-muted">{c.members.toLocaleString()} members</span>
                </span>
                <button onClick={() => { join(c.id); setSel(c.id) }} className="min-h-10 rounded-full border border-accent px-4 text-[0.9375rem] font-semibold text-accent hover:bg-accent/10">
                  Join
                </button>
              </li>
            ))}
          </ChannelGroup>
        )}
        <p className="px-5 pb-8 pt-4 text-[0.8125rem] text-faint">Sample community: all people, posts and places are fictional.</p>
      </aside>

      {/* channel view: full-screen on phones, right pane on tablets */}
      {active ? (
        <ChannelView
          key={active.id}
          channel={active}
          st={st}
          setSt={setSt}
          seeds={seeds}
          entries={entries}
          regionId={regionId}
          onBack={() => setSel(null)}
          onLeave={() => leaveChannel(active.id)}
          showBack={!wide}
        />
      ) : (
        wide && (
          <div className="hidden h-full place-items-center text-muted md:grid">
            <p>Pick a channel to start.</p>
          </div>
        )
      )}

      {creating && (
        <Sheet title="Create a channel" onClose={() => setCreating(false)}>
          <CreateChannelForm
            onCreate={(c) => {
              setSt((s) => ({
                ...s,
                channels: [...s.channels, c],
                joinedIds: [...s.joinedIds, c.id],
                messages: [...s.messages, { id: newMsgId(), channelId: c.id, author: 'SafeTrase', color: '#5ab4ec', at: new Date().toISOString(), text: `You created #${c.name}. You’re its moderator. The no-medical-advice rule always applies.`, reactions: { strength: 0, same: 0, helpful: 0 }, system: true }],
              }))
              setCreating(false)
              setSel(c.id)
            }}
          />
        </Sheet>
      )}

      {picking && (
        <Sheet title="Badge on your picture" onClose={() => setPicking(false)}>
          <BadgePicker
            entries={entries}
            alias={st.alias}
            color={st.color}
            value={st.badge}
            onPick={(id) => {
              setSt((s) => ({ ...s, badge: id }))
              setPicking(false)
            }}
          />
        </Sheet>
      )}

      {leaving && (
        <Sheet title="Leave the community?" onClose={() => setLeaving(false)}>
          <p className="text-[1.0625rem] text-muted">Your pseudonym, your posts and any channels you created will be deleted. Your private check-ins aren’t affected.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button className="btn-secondary" onClick={() => setLeaving(false)}>Stay</button>
            <button
              className="btn bg-danger text-white"
              onClick={() => {
                setSt({ joined: false, alias: '', color: AVATAR_COLORS[0], joinedIds: DEFAULT_JOINED, channels: [], messages: [], myReactions: {} })
                setLeaving(false)
                setSel(null)
              }}
            >
              Leave and delete
            </button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

function ChannelGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-2 pt-4 sm:px-3">
      <h2 className="label-caps px-3 pb-1.5">{title}</h2>
      <ul className="space-y-0.5">{children}</ul>
    </section>
  )
}

function ChannelIcon({ c, active }: { c: Channel; active?: boolean }) {
  const Icon = c.official ? ShieldCheck : c.kind === 'places' ? MapPin : Hash
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted'}`} aria-hidden="true">
      <Icon size={19} />
    </span>
  )
}

// ---------- joining (opt-in) ----------

function Join({ onJoin }: { onJoin: (alias: string, color: string) => void }) {
  const [alias, setAlias] = useState(() => ALIAS_IDEAS[Math.floor(Math.random() * ALIAS_IDEAS.length)])
  const [color, setColor] = useState(AVATAR_COLORS[0])
  const [agree, setAgree] = useState(false)
  const points = [
    { icon: UserRound, t: 'A pseudonym, not your name', b: 'No one sees your real name, photo or account.' },
    { icon: Check, t: 'You choose what to share', b: 'Nothing from your check-ins appears unless you post it.' },
    { icon: ShieldCheck, t: 'Checked before posting', b: 'Every post is checked on your device, and moderators review anything flagged.' },
    { icon: LogOut, t: 'Leave anytime', b: 'Leaving deletes your pseudonym and posts.' },
  ]
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pt-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <span className="grid size-14 place-items-center rounded-2xl bg-accent text-on-accent" aria-hidden="true">
            <MessagesSquare size={28} />
          </span>
          <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.02em]">Talk with people who get it</h1>
          <p className="mt-3 text-[1.0625rem] text-muted">Channels for sharing experiences, small wins and places that worked for you. Completely optional, and off until you join.</p>
          <ul className="mt-6 space-y-4">
            {points.map((p) => (
              <li key={p.t} className="flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent" aria-hidden="true"><p.icon size={20} /></span>
                <span>
                  <span className="block font-semibold">{p.t}</span>
                  <span className="block text-muted">{p.b}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <form
          className="panel space-y-5 self-start p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (alias.trim().length >= 3 && agree) onJoin(alias.trim(), color)
          }}
        >
          <div className="flex items-center gap-4">
            <Avatar name={alias || '?'} color={color} size={56} />
            <div className="min-w-0">
              <p className="text-[0.875rem] text-muted">You’ll appear as</p>
              <p className="truncate text-xl font-bold">{alias || 'Choose a name'}</p>
            </div>
          </div>
          <div>
            <label htmlFor="alias" className="font-semibold">Pseudonym</label>
            <input id="alias" value={alias} maxLength={20} onChange={(e) => setAlias(e.target.value.replace(/\s/g, ''))} className="mt-1.5 min-h-13 w-full rounded-xl border border-line bg-surface-2 px-4 text-[1.0625rem] text-text outline-none focus:border-accent" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ALIAS_IDEAS.slice(0, 4).map((a) => (
                <button type="button" key={a} onClick={() => setAlias(a)} className="min-h-9 rounded-full border border-line px-3 text-[0.875rem] text-muted hover:border-accent hover:text-text">{a}</button>
              ))}
            </div>
            <p className="mt-2 text-[0.875rem] text-muted">Don’t use your real name or anything that identifies you.</p>
          </div>
          <fieldset>
            <legend className="font-semibold">Colour</legend>
            <div className="mt-2 flex gap-2.5">
              {AVATAR_COLORS.map((c) => (
                <button type="button" key={c} onClick={() => setColor(c)} aria-label={`Colour ${c}`} aria-pressed={color === c} className={`size-11 rounded-full ${color === c ? 'ring-3 ring-text ring-offset-2 ring-offset-surface' : ''}`} style={{ background: c }} />
              ))}
            </div>
          </fieldset>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-4">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--app-accent)]" />
            <span>
              <span className="block font-semibold">I’ll share experiences, not medical advice, and I’ll be kind.</span>
              <span className="block text-[0.9375rem] text-muted">Moderators can remove posts that break these rules.</span>
            </span>
          </label>
          <button type="submit" className="btn-primary w-full" disabled={alias.trim().length < 3 || !agree}>Join the community</button>
          <p className="text-center text-[0.8125rem] text-faint">Sample community: all people, posts and places are fictional.</p>
        </form>
      </div>
    </div>
  )
}

// ---------- a channel ----------

interface ViewProps {
  channel: Channel
  st: CommunityState
  setSt: React.Dispatch<React.SetStateAction<CommunityState>>
  seeds: Message[]
  entries: Entry[]
  regionId: string
  onBack: () => void
  onLeave: () => void
  showBack: boolean
}

type SheetKind = null | 'media' | 'place' | 'checkin' | 'about'

function ChannelView({ channel, st, setSt, seeds, entries, regionId, onBack, onLeave, showBack }: ViewProps) {
  const [text, setText] = useState('')
  const [att, setAtt] = useState<Attachment | null>(null)
  const [sheet, setSheet] = useState<SheetKind>(null)
  const [check, setCheck] = useState<ModResult | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const readOnly = !!channel.official

  const msgs = [...seeds, ...st.messages].filter((m) => m.channelId === channel.id).sort((a, b) => a.at.localeCompare(b.at))

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [msgs.length])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(t)
  }, [notice])

  const fullText = [text, att && 'caption' in att ? att.caption : '', att?.type === 'place' ? att.name : '', att?.type === 'checkin' ? att.note ?? '' : ''].join('\n')

  const post = (held: 'mod' | 'new' | null) => {
    const m: Message = {
      id: newMsgId(), channelId: channel.id, author: st.alias, color: st.color, at: new Date().toISOString(), text: text.trim(),
      attachment: att ?? undefined, reactions: { strength: 0, same: 0, helpful: 0 }, mine: true, status: held ? 'held' : undefined,
    }
    setSt((s) => ({ ...s, messages: [...s.messages, m] }))
    setText('')
    setAtt(null)
    setCheck(null)
    if (held === 'new') {
      // Simulates a moderator approving a new member's first post.
      setTimeout(() => {
        setSt((s) => ({ ...s, messages: s.messages.map((x) => (x.id === m.id ? { ...x, status: undefined } : x)) }))
        setNotice('A moderator approved your first post in this channel.')
      }, 5000)
    }
    if (held === 'mod') setNotice('Sent to a moderator. Only you can see it until it’s reviewed.')
  }

  const send = () => {
    if (!text.trim() && !att) return
    const r = moderate(fullText)
    if (r.verdict !== 'ok' || r.crisis) {
      setCheck(r)
      return
    }
    const first = channel.holdNew && !channel.mine && !st.messages.some((m) => m.channelId === channel.id && m.mine)
    post(first ? 'new' : null)
  }

  const react = (m: Message, k: ReactionKey) =>
    setSt((s) => {
      const cur = s.myReactions[m.id] ?? []
      return { ...s, myReactions: { ...s.myReactions, [m.id]: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k] } }
    })

  return (
    <section className="fixed inset-0 z-30 flex flex-col bg-bg md:static md:z-auto md:h-full md:min-h-0" aria-label={`#${channel.name}`}>
      <header className="flex shrink-0 items-center gap-2 border-b border-line bg-bg/95 px-2 py-2 backdrop-blur-md sm:px-4" style={{ paddingTop: showBack ? 'max(env(safe-area-inset-top), 0.5rem)' : undefined }}>
        {showBack && (
          <button onClick={onBack} className="grid size-12 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Back to channels">
            <ArrowLeft size={22} />
          </button>
        )}
        <button onClick={() => setSheet('about')} className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 text-left hover:bg-surface-2">
          <ChannelIcon c={channel} />
          <span className="min-w-0">
            <span className="block truncate text-[1.0625rem] font-bold">{channel.name}</span>
            <span className="flex items-center gap-1 text-[0.8125rem] text-muted">
              <Users size={13} aria-hidden="true" /> {channel.members.toLocaleString()} members · About & rules
            </span>
          </span>
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto" role="log" aria-live="polite" aria-label="Messages">
        <ul className="mx-auto max-w-3xl space-y-1 px-2 py-4 sm:px-4">
          {msgs.map((m) => {
            const mine = st.myReactions[m.id] ?? []
            const timeLabel = m.attachment?.type === 'place' && m.attachment.delayed ? (Date.now() - new Date(m.at).getTime() < 7 * 864e5 ? 'This week' : relTime(m.at)) : relTime(m.at)
            if (m.system)
              return (
                <li key={m.id} className="mx-2 my-3 flex gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-[0.9375rem] text-muted">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  {m.text}
                </li>
              )
            return (
              <li key={m.id} className={`flex gap-3 rounded-2xl px-2 py-3 ${m.status ? 'opacity-70' : ''}`}>
                <Avatar name={m.author} color={m.color} badge={m.mine ? st.badge : m.badge} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-bold">{m.author}</span>
                    {(m.mine ? st.badge : m.badge) && <span className="sr-only">, badge: {BADGES.find((b) => b.id === (m.mine ? st.badge : m.badge))?.name}</span>}
                    {m.moderator && <span className="rounded bg-accent/15 px-1.5 text-[0.75rem] font-bold text-accent">MOD</span>}
                    {m.mine && <span className="text-[0.8125rem] text-muted">(you)</span>}
                    <span className="text-[0.8125rem] text-faint">{timeLabel}</span>
                  </p>
                  {m.text && <p className="mt-0.5 whitespace-pre-wrap text-[1.0625rem] leading-relaxed">{m.text}</p>}
                  {m.attachment && <AttachmentView a={m.attachment} regionId={regionId} />}
                  {m.status === 'held' ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-[0.8125rem] font-semibold text-muted">
                      <ShieldCheck size={14} aria-hidden="true" /> Waiting for a moderator · only you can see this
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {REACTIONS.map((r) => {
                        const on = mine.includes(r.key)
                        const n = m.reactions[r.key] + (on ? 1 : 0)
                        const Icon = r.key === 'strength' ? HeartHandshake : r.key === 'same' ? Users : Lightbulb
                        return (
                          <button
                            key={r.key}
                            onClick={() => react(m, r.key)}
                            aria-pressed={on}
                            aria-label={`${r.label}${n ? `, ${n}` : ''}`}
                            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.8125rem] font-semibold transition ${on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:border-accent'}`}
                          >
                            <Icon size={15} aria-hidden="true" />
                            <span className="hidden sm:inline">{r.label}</span>
                            {n > 0 && <span>{n}</span>}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        <div ref={endRef} />
      </div>

      {notice && (
        <div role="status" className="animate-rise mx-auto mb-2 flex max-w-md items-center gap-2 rounded-xl border border-line bg-raised px-4 py-3 text-[0.9375rem] font-semibold">
          <ShieldCheck size={18} className="shrink-0 text-accent" aria-hidden="true" /> {notice}
        </div>
      )}

      {/* composer */}
      <div className="shrink-0 border-t border-line bg-surface" style={{ paddingBottom: showBack ? 'max(env(safe-area-inset-bottom), 0.5rem)' : undefined }}>
        {readOnly ? (
          <p className="flex items-center justify-center gap-2 px-4 py-4 text-[0.9375rem] text-muted">
            <ShieldCheck size={16} aria-hidden="true" /> Only moderators post here. Say hi in another channel.
          </p>
        ) : (
          <div className="mx-auto max-w-3xl px-3 py-2.5 sm:px-4">
            {att && (
              <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface-2 py-1.5 pl-3 pr-1.5 text-[0.9375rem]">
                {att.type === 'place' ? <MapPin size={16} className="text-accent" /> : att.type === 'checkin' ? <HeartPulse size={16} className="text-accent" /> : <ImagePlus size={16} className="text-accent" />}
                <span className="min-w-0 flex-1 truncate font-semibold">
                  {att.type === 'place' ? att.name : att.type === 'checkin' ? 'Your check-in' : att.type === 'video' ? 'Video' : 'Photo'} attached
                </span>
                <button onClick={() => setAtt(null)} className="grid size-9 place-items-center rounded-full text-muted hover:bg-raised" aria-label="Remove attachment">
                  <X size={17} />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <label htmlFor="composer" className="sr-only">Message #{channel.name}</label>
              <textarea
                id="composer"
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
                placeholder={channel.kind === 'places' ? 'Share a place that worked for you…' : `Message #${channel.name}`}
                className="max-h-36 min-h-12 flex-1 resize-none rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[1.0625rem] text-text outline-none [field-sizing:content] placeholder:text-faint focus:border-accent"
              />
              <button onClick={send} disabled={!text.trim() && !att} className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40" aria-label="Send">
                <SendHorizontal size={21} />
              </button>
            </div>
            <div className="mt-1 flex items-center gap-1">
              <ComposerBtn label="Add a video or photo" onClick={() => setSheet('media')}><ImagePlus size={21} /></ComposerBtn>
              <ComposerBtn label="Add a place note" onClick={() => setSheet('place')}><MapPin size={21} /></ComposerBtn>
              <ComposerBtn label="Share a check-in" onClick={() => setSheet('checkin')}><HeartPulse size={21} /></ComposerBtn>
              <p className="ml-auto flex min-w-0 items-center gap-1.5 pl-2 text-right text-[0.8125rem] text-faint">
                <Sparkles size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Checked on your device · as {st.alias}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {sheet === 'media' && <Sheet title="Add a video or photo" onClose={() => setSheet(null)} wide><MediaForm channel={channel} onDone={(a) => { setAtt(a); setSheet(null) }} /></Sheet>}
      {sheet === 'place' && <Sheet title="Add a place note" onClose={() => setSheet(null)} wide><PlaceForm onDone={(a) => { setAtt(a); setSheet(null) }} /></Sheet>}
      {sheet === 'checkin' && <Sheet title="Share a check-in" onClose={() => setSheet(null)}><CheckinForm entries={entries} onDone={(a) => { setAtt(a); setSheet(null) }} /></Sheet>}
      {sheet === 'about' && (
        <Sheet title={`#${channel.name}`} onClose={() => setSheet(null)}>
          <p className="text-[1.0625rem]">{channel.description}</p>
          <h3 className="label-caps mt-5">Rules</h3>
          <ul className="mt-2 space-y-2">
            {['Share experiences, not medical advice.', 'Protect your privacy and other people’s.', 'Be kind. Report anything that worries you.', ...(channel.holdNew ? ['New members’ first posts are reviewed by a moderator.'] : []), ...(channel.allowVideo ? [] : ['No videos in this channel.'])].map((r) => (
              <li key={r} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />{r}</li>
            ))}
          </ul>
          <h3 className="label-caps mt-5">How moderation works</h3>
          <ol className="mt-2 space-y-1.5 text-muted">
            <li>1. Your device checks each post before it’s sent, and tells you why if something looks risky.</li>
            <li>2. SafeTrase checks again before anyone else sees it.</li>
            <li>3. People moderate: they review anything flagged or reported.</li>
          </ol>
          <p className="mt-2 text-[0.875rem] text-faint">In this prototype, step 1 uses simple rules standing in for an on-device AI model.</p>
          {!channel.official && (
            <button className="btn-secondary mt-6 w-full" onClick={() => { setSheet(null); onLeave() }}>
              <LogOut size={19} aria-hidden="true" /> Leave #{channel.name}
            </button>
          )}
        </Sheet>
      )}
      {check && (
        <ModerationSheet
          r={check}
          onClose={() => setCheck(null)}
          onPostAnyway={() => post(null)}
          onSendToMod={() => post('mod')}
        />
      )}
    </section>
  )
}

function ComposerBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-accent">
      {children}
    </button>
  )
}

function ModerationSheet({ r, onClose, onPostAnyway, onSendToMod }: { r: ModResult; onClose: () => void; onPostAnyway: () => void; onSendToMod: () => void }) {
  const title = r.verdict === 'block' ? 'Let’s rephrase that' : r.verdict === 'hold' ? 'Before this is shared' : r.verdict === 'warn' ? 'Quick privacy check' : 'You’re not alone'
  return (
    <Sheet title={title} onClose={onClose}>
      {r.crisis && (
        <div className="mb-4 rounded-2xl border-2 border-accent bg-accent/10 p-4">
          <p className="font-bold">It sounds like things are really hard right now.</p>
          <p className="mt-1 text-muted">You can talk to someone now, any time of day.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a href="tel:131114" className="btn-primary"><Phone size={19} aria-hidden="true" /> Lifeline 13 11 14</a>
            <a href="tel:000" className="btn-secondary">Emergency 000</a>
          </div>
          <p className="mt-3 text-[0.875rem] text-muted">If you post, a moderator will be let know so someone can check in on you.</p>
        </div>
      )}
      <ul className="space-y-3">
        {r.reasons.map((x) => (
          <li key={x.kind} className="rounded-2xl border border-line bg-surface-2 p-4">
            <p className="font-bold">{x.title}</p>
            <p className="mt-1 text-muted">{x.body}</p>
            <p className="mt-2 flex flex-wrap gap-1.5">
              {x.matches.map((m) => (
                <mark key={m} className="rounded-md bg-lv3/25 px-1.5 py-0.5 text-text">{m}</mark>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid gap-2">
        <button className="btn-primary" onClick={onClose}>Edit my post</button>
        {r.verdict === 'warn' && <button className="btn-secondary" onClick={onPostAnyway}>Post anyway</button>}
        {r.verdict === 'hold' && <button className="btn-secondary" onClick={onSendToMod}>Send to a moderator to review</button>}
        {r.verdict === 'ok' && r.crisis && <button className="btn-secondary" onClick={onPostAnyway}>Post to the channel</button>}
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-[0.8125rem] text-faint">
        <Sparkles size={13} aria-hidden="true" /> Checked on your device. Nothing was sent.
      </p>
    </Sheet>
  )
}

function BadgePicker({ entries, alias, color, value, onPick }: { entries: Entry[]; alias: string; color: string; value?: string; onPick: (id?: string) => void }) {
  const earned = badgeStates(entries).filter((b) => b.earned)
  const [sel, setSel] = useState<string | undefined>(value && earned.some((b) => b.badge.id === value) ? value : undefined)
  return (
    <div>
      <div className="flex items-center gap-4 rounded-2xl bg-surface-2 p-4">
        <Avatar name={alias} color={color} size={64} badge={sel} />
        <div className="min-w-0">
          <p className="text-lg font-bold">{alias}</p>
          <p className="text-[0.9375rem] text-muted">{sel ? BADGES.find((b) => b.id === sel)?.name : 'No badge shown'}</p>
        </div>
      </div>
      <p className="mt-4 text-muted">Optional. Others in the community will see it next to your posts. Your check-ins stay private either way.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Badge to show">
        <button
          role="radio"
          aria-checked={!sel}
          onClick={() => setSel(undefined)}
          className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border p-3 ${!sel ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}
        >
          <span className="grid size-11 place-items-center rounded-full border-2 border-dashed border-line text-faint" aria-hidden="true"><X size={18} /></span>
          <span className="font-semibold">None</span>
        </button>
        {earned.map((b) => (
          <button
            key={b.badge.id}
            role="radio"
            aria-checked={sel === b.badge.id}
            onClick={() => setSel(b.badge.id)}
            className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-center ${sel === b.badge.id ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}
          >
            <Medal b={b} size={44} />
            <span className="text-[0.9375rem] font-semibold leading-tight">{b.badge.name}</span>
          </button>
        ))}
      </div>
      {earned.length === 0 && <p className="mt-3 text-muted">Check in to earn your first badge.</p>}
      <button className="btn-primary mt-5 w-full" onClick={() => onPick(sel)}>Save</button>
    </div>
  )
}
