import { Check, MessageCircle, Share2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { recordEvent } from '../badges'
import { STATUSES, smsHref, statusMessage, type Person, type StatusKind } from '../store'

interface Props {
  trusted: Person[]
  initial: StatusKind
  onAddPeople: () => void
}

/**
 * Opt-in status share. The app never sends anything itself: the message is
 * handed to the phone's own Messages app or share sheet, and it never contains
 * mood details, symptoms or notes.
 */
export function ShareStatus({ trusted, initial, onAddPeople }: Props) {
  const [kind, setKind] = useState<StatusKind>(initial)
  const [toId, setToId] = useState<string | null>(trusted[0]?.id ?? null)
  const [sent, setSent] = useState(false)
  const to = trusted.find((p) => p.id === toId)
  const msg = statusMessage(kind, to?.name)
  const markSent = () => {
    setSent(true)
    recordEvent('share')
  }
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  const share = async () => {
    try {
      await navigator.share({ text: msg })
      markSent()
    } catch {
      /* user cancelled */
    }
  }

  return (
    <div className="text-left">
      {trusted.length > 0 && (
        <fieldset>
          <legend className="text-[0.9375rem] font-semibold text-muted">To</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {trusted.map((p) => (
              <button
                key={p.id}
                aria-pressed={toId === p.id}
                onClick={() => setToId(p.id)}
                className={`inline-flex min-h-12 items-center gap-2 rounded-full border py-1 pl-1.5 pr-4 font-semibold transition ${
                  toId === p.id ? 'border-accent bg-accent/15' : 'border-line bg-surface-2 hover:border-accent'
                }`}
              >
                <span className="grid size-9 place-items-center rounded-full bg-raised text-[0.9375rem] font-bold text-accent" aria-hidden="true">
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                {p.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-4">
        <legend className="text-[0.9375rem] font-semibold text-muted">Message</legend>
        <div className="mt-2 grid gap-2" role="radiogroup" aria-label="Message">
          {STATUSES.map((s) => (
            <button
              key={s.kind}
              role="radio"
              aria-checked={kind === s.kind}
              onClick={() => {
                setKind(s.kind)
                setSent(false)
              }}
              className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 text-left font-medium transition ${
                kind === s.kind ? 'border-accent bg-accent/10' : 'border-line bg-surface-2 hover:border-accent'
              }`}
            >
              <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${kind === s.kind ? 'border-accent bg-accent' : 'border-faint'}`} aria-hidden="true">
                {kind === s.kind && <span className="size-2 rounded-full bg-on-accent" />}
              </span>
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4">
        <p className="text-[0.9375rem] font-semibold text-muted">{to ? `${to.name} will see exactly this` : 'They will see exactly this'}</p>
        <p className="mt-2 max-w-[85%] rounded-2xl rounded-bl-md bg-accent px-4 py-3 text-[1.0625rem] text-on-accent">{msg}</p>
        <p className="mt-2 text-[0.875rem] text-muted">Your mood details, symptoms and notes are never included.</p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {to?.phone && (
          <a href={smsHref(to.phone, msg)} onClick={() => markSent()} className="btn-primary">
            <MessageCircle size={20} aria-hidden="true" /> Send as text
          </a>
        )}
        {canShare && (
          <button onClick={share} className={to?.phone ? 'btn-secondary' : 'btn-primary'}>
            <Share2 size={20} aria-hidden="true" /> Share another way
          </button>
        )}
        {!to?.phone && !canShare && (
          <button
            className="btn-primary"
            onClick={async () => {
              await navigator.clipboard.writeText(msg)
              markSent()
            }}
          >
            Copy message
          </button>
        )}
      </div>
      {sent && (
        <p role="status" className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold text-accent">
          <Check size={18} aria-hidden="true" /> Handed to your phone to send. SafeTrase doesn’t send or keep it.
        </p>
      )}
      {trusted.length === 0 && (
        <button onClick={onAddPeople} className="btn-quiet mt-2 -ml-2 text-accent">
          <UserPlus size={18} aria-hidden="true" /> Add a trusted person
        </button>
      )}
    </div>
  )
}
