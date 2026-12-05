/*
  SafeTrase Community: Discord-style channels (PROTOTYPE).
  Every person, post and place below is fictional sample content.
  In production, channels/messages live on a server; here they live in this
  browser so the demo works offline.
*/
import type { Mood } from '../store'

export type ChannelKind = 'chat' | 'places'
export type ReactionKey = 'strength' | 'same' | 'helpful'

export const REACTIONS: { key: ReactionKey; label: string }[] = [
  { key: 'strength', label: 'Sending strength' },
  { key: 'same', label: 'Same here' },
  { key: 'helpful', label: 'Helpful' },
]

export interface Channel {
  id: string
  name: string
  description: string
  kind: ChannelKind
  members: number
  official?: boolean
  mine?: boolean
  inviteOnly?: boolean
  allowVideo: boolean
  holdNew: boolean
}

export type Attachment =
  | { type: 'video' | 'photo'; url?: string; duration?: string; caption: string; blurred: boolean; expires: string }
  | { type: 'place'; name: string; placeType: string; area: string; when: string; tags: string[]; delayed: boolean }
  | { type: 'checkin'; mood: Mood | null; symptoms: string[]; note?: string }

export interface Message {
  id: string
  channelId: string
  author: string
  color: string
  at: string
  text: string
  attachment?: Attachment
  reactions: Record<ReactionKey, number>
  mine?: boolean
  badge?: string
  moderator?: boolean
  status?: 'held'
  system?: boolean
}

export interface CommunityState {
  joined: boolean
  alias: string
  badge?: string // featured badge shown on the profile picture (opt-in)
  color: string
  joinedIds: string[]
  channels: Channel[] // created by this user
  messages: Message[] // posted by this user
  myReactions: Record<string, ReactionKey[]>
}

export const AVATAR_COLORS = ['#5ab4ec', '#a78bfa', '#4fd18b', '#ff9a3c', '#ff7aa8']
export const ALIAS_IDEAS = ['QuietHeron', 'SlowSunrise', 'PaperCrane', 'MossyStone', 'BlueWren', 'LateBloom', 'StillWater']

export const PLACE_TYPES = ['Café', 'Park', 'Cinema', 'Pool', 'Shop', 'Library', 'Clinic waiting room', 'Other']
export const VISIT_TIMES = ['Weekday morning', 'Weekday afternoon', 'Evening', 'Weekend morning', 'Weekend afternoon']
export const PLACE_TAGS = ['Quiet', 'Outdoor seating', 'Good airflow', 'Spaced seating', 'Staff OK with masks', 'Hand sanitiser', 'Shade', 'Accessible toilet']

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString()
const r = (strength = 0, same = 0, helpful = 0) => ({ strength, same, helpful })

export const SEED_CHANNELS: Channel[] = [
  { id: 'welcome', name: 'welcome', description: 'Start here. How this community works.', kind: 'chat', members: 1240, official: true, allowVideo: false, holdNew: true },
  { id: 'transplant-life', name: 'transplant-life', description: 'Everyday life after a transplant: wins, worries, tips.', kind: 'chat', members: 214, allowVideo: true, holdNew: true },
  { id: 'quiet-places-syd', name: 'quiet-places-sydney', description: 'Places that felt comfortable, and when to go.', kind: 'places', members: 342, allowVideo: true, holdNew: true },
  { id: 'good-days', name: 'good-days', description: 'Small wins only. Share a good moment.', kind: 'chat', members: 508, allowVideo: true, holdNew: false },
  { id: 'chemo', name: 'chemo-and-beyond', description: 'During and after chemotherapy.', kind: 'chat', members: 156, allowVideo: true, holdNew: true },
  { id: 'carers', name: 'carers-corner', description: 'For partners, parents and friends who help.', kind: 'chat', members: 98, allowVideo: true, holdNew: true },
  { id: 'quiet-places-mel', name: 'quiet-places-melbourne', description: 'Comfortable places around Melbourne.', kind: 'places', members: 187, allowVideo: true, holdNew: true },
  { id: 'parents', name: 'parents-of-little-ones', description: 'Raising kids with weakened immune systems.', kind: 'chat', members: 73, allowVideo: true, holdNew: true },
]

export const DEFAULT_JOINED = ['welcome', 'transplant-life', 'quiet-places-syd', 'good-days']

export function seedMessages(): Message[] {
  return [
    {
      id: 's1', channelId: 'welcome', author: 'SafeTrase Team', color: '#5ab4ec', moderator: true, at: ago(60 * 24 * 6),
      text: 'Welcome. Three rules here: share experiences, not medical advice. Protect your privacy and other people’s. Be kind. Every post is checked on your device before it’s shared, and our moderators review anything that gets flagged.',
      reactions: r(41, 0, 63),
    },
    {
      id: 's2', channelId: 'welcome', author: 'SafeTrase Team', color: '#5ab4ec', moderator: true, at: ago(60 * 24 * 6 - 2),
      text: 'If you’re ever in crisis, please call 000 or Lifeline on 13 11 14. This community can’t provide emergency support.',
      reactions: r(18, 0, 30),
    },
    {
      id: 't1', channelId: 'transplant-life', author: 'Kestrel', badge: 'steady', color: '#a78bfa', at: ago(60 * 26),
      text: 'Made a quick video of what’s in my hospital bag now. Took me three admissions to get this right.',
      attachment: { type: 'video', duration: '0:48', caption: 'Phone charger with a long cable, my own pillowcase, hand sanitiser, a notebook for questions, and snacks I can actually eat.', blurred: true, expires: '30 days' },
      reactions: r(9, 6, 22),
    },
    {
      id: 't2', channelId: 'transplant-life', author: 'MorningOwl', badge: 'ten-leaves', color: '#4fd18b', at: ago(60 * 3),
      text: 'Six months post-transplant today. The slow walks are getting a bit longer. Small wins!',
      reactions: r(24, 3, 0),
    },
    {
      id: 't3', channelId: 'transplant-life', author: 'TeaAndToast', badge: 'honest-day', color: '#ff9a3c', at: ago(95),
      text: 'Does anyone else find the hot weather knocks them flat? Today’s been rough.',
      reactions: r(7, 11, 0),
    },
    {
      id: 't4', channelId: 'transplant-life', author: 'BlueWren', badge: 'reached-out', color: '#ff7aa8', at: ago(70),
      text: 'Same here. On heatwave days I do errands before 9 and keep the afternoon free. Makes a real difference for me.',
      reactions: r(2, 5, 14),
    },
    {
      id: 'p0', channelId: 'quiet-places-syd', author: 'SafeTrase Team', color: '#5ab4ec', moderator: true, system: true, at: ago(60 * 24 * 12),
      text: 'Notes here are personal experiences, not safety ratings. Conditions change, so check the date and today’s official alerts. Sample posts: all places shown are fictional.',
      reactions: r(),
    },
    {
      id: 'p1', channelId: 'quiet-places-syd', author: 'BlueWren', badge: 'reached-out', color: '#ff7aa8', at: ago(60 * 24 * 2),
      text: 'Back courtyard was almost empty at 9. Staff were happy to bring orders outside.',
      attachment: { type: 'place', name: 'Fig & Fern Café', placeType: 'Café', area: 'Glebe', when: 'Weekday morning', tags: ['Quiet', 'Outdoor seating', 'Spaced seating'], delayed: true },
      reactions: r(3, 0, 19),
    },
    {
      id: 'p2', channelId: 'quiet-places-syd', author: 'Kestrel', badge: 'steady', color: '#a78bfa', at: ago(60 * 24 * 5),
      text: 'Tuesday 11am session had maybe eight people. Sat at the end of a row with lots of room.',
      attachment: { type: 'place', name: 'Lumen Cinema', placeType: 'Cinema', area: 'Inner West', when: 'Weekday morning', tags: ['Quiet', 'Good airflow', 'Accessible toilet'], delayed: true },
      reactions: r(1, 2, 27),
    },
    {
      id: 'p3', channelId: 'quiet-places-syd', author: 'TeaAndToast', badge: 'honest-day', color: '#ff9a3c', at: ago(60 * 24 * 9),
      text: 'Big shady lawn, plenty of space between groups before 8.',
      attachment: { type: 'place', name: 'Harbour Lawn Reserve', placeType: 'Park', area: 'North Shore', when: 'Weekend morning', tags: ['Quiet', 'Shade'], delayed: true },
      reactions: r(0, 1, 12),
    },
    {
      id: 'g1', channelId: 'good-days', author: 'MossyStone', badge: 'first-bloom', color: '#4fd18b', at: ago(60 * 5),
      text: 'Sat in the sun with a coffee for twenty minutes. Felt like a person again.',
      attachment: { type: 'checkin', mood: 4, symptoms: [] },
      reactions: r(16, 4, 0),
    },
    {
      id: 'c1', channelId: 'chemo', author: 'LateBloom', badge: 'thirty', color: '#a78bfa', at: ago(60 * 7),
      text: 'Cycle 4 of 6 done. Bringing my own blanket to the infusion chair has been a game changer.',
      reactions: r(12, 2, 8),
    },
    {
      id: 'k1', channelId: 'carers', author: 'StillWater', badge: 'noticer', color: '#5ab4ec', at: ago(60 * 30),
      text: 'Anyone else keep a “visitors checklist” by the door? Ours: hands washed, no cold symptoms, masks in flu season.',
      reactions: r(3, 9, 15),
    },
  ]
}

const KEY = 'stw.community.v1'

export function loadCommunity(): CommunityState {
  const base: CommunityState = { joined: false, alias: '', color: AVATAR_COLORS[0], joinedIds: DEFAULT_JOINED, channels: [], messages: [], myReactions: {} }
  try {
    const s = { ...base, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as CommunityState
    // Locally picked media can't survive a reload in the browser demo.
    s.messages = s.messages.map((m) => (m.attachment && 'url' in m.attachment && m.attachment.url?.startsWith('blob:') ? { ...m, attachment: { ...m.attachment, url: undefined } } : m))
    return s
  } catch {
    return base
  }
}

export function saveCommunity(s: CommunityState) {
  localStorage.setItem(KEY, JSON.stringify(s))
}

export function slugify(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)
}

export function relTime(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h`
  if (mins < 60 * 48) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
}

export function newMsgId() {
  return 'm' + Math.random().toString(36).slice(2, 10)
}
