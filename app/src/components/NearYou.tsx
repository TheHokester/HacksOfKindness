import { ChevronDown, CloudDownload } from 'lucide-react'
import { useState } from 'react'
import { KINDS, regionById, todayFeed } from '../data/feed'
import { LevelBadge, LevelPill, SectionTitle } from './ui'

export function NearYou({ regionId, onChangeArea }: { regionId: string; onChangeArea: () => void }) {
  const region = regionById(regionId)
  const items = todayFeed(regionId)
  const [open, setOpen] = useState<string | null>(null)

  return (
    <section className="panel overflow-hidden" aria-labelledby="near-h">
      <SectionTitle
        action={
          <button onClick={onChangeArea} className="min-h-10 rounded-lg px-2 text-[0.9375rem] font-semibold text-accent hover:underline">
            Change
          </button>
        }
      >
        <span id="near-h">
          Near you today · {region.name} {region.area}
        </span>
      </SectionTitle>
      <ul className="divide-y divide-line">
        {items.map(({ kind, level }) => {
          const k = KINDS[kind]
          const isOpen = open === kind
          return (
            <li key={kind}>
              <button
                className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left hover:bg-surface-2"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : kind)}
              >
                <LevelBadge kind={kind} level={level} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.0625rem] font-semibold">{k.title}</span>
                  <span className="block text-[0.9375rem] text-muted">{k.desc[level]}</span>
                </span>
                <LevelPill level={level} />
                <ChevronDown size={18} className={`shrink-0 text-faint transition ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isOpen && (
                <div className="animate-rise space-y-1 bg-surface-2 px-5 py-3 pl-[4.6rem] text-[0.9375rem] text-muted">
                  <p>Source: {k.source} (via SafeTrase).</p>
                  <p>Your care team can tell you what this means for you.</p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="flex items-start gap-2.5 border-t border-line px-5 py-3.5 text-[0.875rem] text-muted">
        <CloudDownload size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        Area information is downloaded to your phone. Nothing you log is sent to SafeTrase.
      </p>
    </section>
  )
}
