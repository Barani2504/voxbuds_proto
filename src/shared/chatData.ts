import { Palette } from './data'

/* ───────────────────────── Chats ───────────────────────── */

export type Tick = 'sending' | 'sent' | 'delivered' | 'read'
export type PreviewKind = 'text' | 'voice' | 'photo' | 'song' | 'playlist' | 'poll' | 'event' | 'sticker'
export type ChatKind = 'dm' | 'group' | 'community'

export interface Chat {
  id: string
  kind: ChatKind
  title: string
  color: string
  friendId?: string
  memberIds?: string[]
  admins?: string[]
  communityId?: string
  description?: string
  preview: { kind: PreviewKind; text: string; from?: string; tick?: Tick }
  time: string
  unread: number
  pinned?: boolean
  muted?: boolean
  archived?: boolean
  locked?: boolean
  favorite?: boolean
  live?: boolean
  typing?: boolean
  mention?: boolean
  disappearing?: '24h' | '7d' | '90d'
}

export const chats: Chat[] = [
  { id: 'c1', kind: 'dm', title: 'Maya Chen', color: '#F472B6', friendId: 'f1', preview: { kind: 'song', text: 'Corazón Neón', from: 'f1' }, time: '9:41 PM', unread: 3, pinned: true, favorite: true },
  { id: 'c2', kind: 'group', title: 'Road Trip Crew', color: '#FBBF24', memberIds: ['me', 'f1', 'f2', 'f4', 'f9', 'f5', 'f7', 'f3', 'f6', 'f8', 'f10'], admins: ['me', 'f2'], description: 'Lisbon → Porto, 14–18 July. Everyone adds two songs a day. No skipping Leo’s picks (we tried).', preview: { kind: 'poll', text: 'Poll: Next song?', from: 'f2' }, time: '9:30 PM', unread: 12, pinned: true, live: true, mention: true },
  { id: 'c3', kind: 'dm', title: 'Leo Okafor', color: '#22D3EE', friendId: 'f2', preview: { kind: 'voice', text: 'Voice note · 0:24', from: 'f2' }, time: '8:12 PM', unread: 1, typing: true },
  { id: 'c4', kind: 'dm', title: 'Priya Nair', color: '#FBBF24', friendId: 'f3', preview: { kind: 'text', text: 'that ambient album is unreal for studying', tick: 'read' }, time: '7:55 PM', unread: 0, favorite: true },
  { id: 'c5', kind: 'community', title: 'Synthwave Society', color: '#A78BFA', communityId: 'cm1', preview: { kind: 'text', text: 'Nova Lux AMA starts Friday 8 PM', from: 'f5' }, time: '7:02 PM', unread: 4, muted: true },
  { id: 'c6', kind: 'dm', title: 'Noor Haddad', color: '#A78BFA', friendId: 'f5', preview: { kind: 'playlist', text: 'Party Starter', tick: 'delivered' }, time: '6:40 PM', unread: 0 },
  { id: 'c7', kind: 'dm', title: 'Jas Patel', color: '#FB923C', friendId: 'f7', preview: { kind: 'photo', text: 'Photo', from: 'f7' }, time: '4:18 PM', unread: 2 },
  { id: 'c8', kind: 'group', title: 'Lo-fi Study Hall', color: '#93C5FD', memberIds: ['me', 'f3', 'f6', 'f10'], admins: ['f3'], description: 'Quiet hours. Cameras off, beats on.', preview: { kind: 'event', text: 'Listening party · Sun 7 PM', from: 'f3' }, time: 'Yesterday', unread: 0, muted: true },
  { id: 'c9', kind: 'dm', title: 'Kofi Mensah', color: '#38BDF8', friendId: 'f9', preview: { kind: 'text', text: 'You: send me the Orbit Theory b-sides', tick: 'sent' }, time: 'Yesterday', unread: 0 },
  { id: 'c10', kind: 'dm', title: 'Sam Rivera', color: '#F59E0B', friendId: 'f4', preview: { kind: 'sticker', text: 'Sticker', from: 'f4' }, time: 'Mon', unread: 0 },
  { id: 'c11', kind: 'dm', title: 'Theo Lindqvist', color: '#60A5FA', friendId: 'f6', preview: { kind: 'text', text: 'Locked chat', from: 'f6' }, time: 'Mon', unread: 1, locked: true },
  { id: 'c12', kind: 'dm', title: 'Ines Duarte', color: '#F87171', friendId: 'f8', preview: { kind: 'text', text: 'obrigada for the porch playlist!', from: 'f8' }, time: 'Sun', unread: 0, archived: true },
  { id: 'c13', kind: 'dm', title: 'Bea Laurent', color: '#E879F9', friendId: 'f10', preview: { kind: 'song', text: 'Smoke & Honey', tick: 'read' }, time: 'Sat', unread: 0, archived: true },
]

export const chatById = (id: string) => chats.find((c) => c.id === id) ?? chats[0]

/* ───────────────────────── Messages ───────────────────────── */

export type MessageType = 'text' | 'song' | 'playlist' | 'voice' | 'photo' | 'link' | 'poll' | 'event' | 'viewOnce' | 'track' | 'sticker' | 'gif'

export interface Message {
  id: string
  from: string // 'me' or a friend id
  type: MessageType
  day: string
  time: string
  text?: string
  songId?: string
  playlistId?: string
  at?: number
  duration?: number
  transcript?: string
  replyTo?: string
  forwarded?: boolean
  starred?: boolean
  pinned?: boolean
  edited?: boolean
  reactions?: string[]
  tick?: Tick
  played?: boolean
  echo?: { at: number; emoji: string }
  link?: { host: string; title: string; desc: string; palette: Palette }
  poll?: { q: string; options: { label: string; votes: string[] }[] }
  event?: { title: string; when: string; where: string; going: string[]; maybe: string[] }
  caption?: string
  palette?: Palette
  sticker?: string
  deleted?: boolean
  readAt?: string
  deliveredAt?: string
}

const dm1: Message[] = [
  { id: 'm1', from: 'f1', type: 'text', day: 'Yesterday', time: '11:02 PM', text: 'ok I need a song for the drive to Brighton tomorrow. go' },
  { id: 'm2', from: 'me', type: 'song', day: 'Yesterday', time: '11:04 PM', songId: 's1', tick: 'read', text: 'trust me on the bridge', reactions: ['🔥'] },
  { id: 'm3', from: 'me', type: 'text', day: 'Yesterday', time: '11:04 PM', text: 'it gets good at 2:10', tick: 'read' },
  { id: 'm4', from: 'f1', type: 'voice', day: 'Yesterday', time: '11:20 PM', duration: 19, played: true, transcript: 'Okay you were right about the bridge. I played it three times on loop and Leo is already sick of it.' },
  { id: 'm5', from: 'f1', type: 'link', day: 'Today', time: '6:15 PM', text: 'they announced the tour!!', link: { host: 'novalux.live', title: 'Nova Lux — Afterglow City Tour 2026', desc: '24 dates across Europe. Presale opens Thursday 10 AM.', palette: ['#7C3AED', '#EC4899', '#1E1B4B'] } },
  { id: 'm6', from: 'me', type: 'text', day: 'Today', time: '6:20 PM', text: 'London night 2? I’ll set a presale alarm', tick: 'read', pinned: true, deliveredAt: 'Today, 6:20 PM', readAt: 'Today, 6:21 PM' },
  { id: 'm7', from: 'f1', type: 'text', day: 'Today', time: '6:21 PM', text: 'DEAL', replyTo: 'm6', reactions: ['💜', '💜'] },
  { id: 'm8', from: 'f1', type: 'viewOnce', day: 'Today', time: '9:38 PM' },
  { id: 'm9', from: 'f1', type: 'song', day: 'Today', time: '9:40 PM', songId: 's11', text: 'this is the one from the taxi in Medellín', echo: { at: 74, emoji: '😭' } },
  { id: 'm10', from: 'f1', type: 'text', day: 'Today', time: '9:41 PM', text: 'listen at 1:14 and tell me you didn’t cry' },
]

const group1: Message[] = [
  { id: 'g1', from: 'f2', type: 'text', day: 'Today', time: '6:02 PM', text: 'reminder: van leaves 7 AM sharp. the aux rota is in the pinned message' },
  { id: 'g2', from: 'f4', type: 'playlist', day: 'Today', time: '6:10 PM', playlistId: 'p2', text: 'added my two for today', forwarded: true },
  { id: 'g3', from: 'f9', type: 'text', day: 'Today', time: '6:12 PM', text: '@Ari can you bring the aux cable, mine died' },
  { id: 'g4', from: 'me', type: 'text', day: 'Today', time: '6:14 PM', text: 'on it 🫡', tick: 'read', replyTo: 'g3' },
  { id: 'g5', from: 'f1', type: 'event', day: 'Today', time: '7:30 PM', event: { title: 'Pre-trip listening party', when: 'Sun 13 Jul · 8:00 PM', where: 'Sync Room · online', going: ['f1', 'f2', 'f9', 'me'], maybe: ['f4'] } },
  { id: 'g6', from: 'f2', type: 'poll', day: 'Today', time: '9:30 PM', poll: { q: 'Next song for the first hour?', options: [{ label: 'Sol de Noche', votes: ['f1', 'f5', 'f7'] }, { label: 'Escape Velocity', votes: ['f9', 'f4'] }, { label: 'Gravel Roads', votes: ['f3'] }] } },
  { id: 'g7', from: 'f5', type: 'track', day: 'Today', time: '9:31 PM', songId: 's25', at: 62, text: 'this drop. 1:02.' },
]

export function messagesFor(chatId: string): Message[] {
  if (chatId === 'c1') return dm1
  if (chatId === 'c2') return group1
  const c = chatById(chatId)
  const other = c.friendId ?? c.memberIds?.find((m) => m !== 'me') ?? 'f1'
  return [
    { id: chatId + 'a', from: other, type: 'text', day: 'Today', time: '5:50 PM', text: 'you up for a session later?' },
    { id: chatId + 'b', from: 'me', type: 'text', day: 'Today', time: '5:52 PM', text: 'always. bring the good stuff', tick: 'read' },
    { id: chatId + 'c', from: other, type: c.preview.kind === 'song' ? 'song' : c.preview.kind === 'voice' ? 'voice' : 'text', day: 'Today', time: c.time, text: c.preview.text, songId: 's4', duration: 24, transcript: 'Found the version with the live horns, sending it over after dinner.' },
  ]
}

/* ───────────────────────── Bridge: songs sent to you ───────────────────────── */

export const fromChats = [
  { chatId: 'c1', from: 'f1', songId: 's11', note: 'listen at 1:14 and tell me you didn’t cry', time: '9:40 PM' },
  { chatId: 'c2', from: 'f5', songId: 's25', note: 'this drop. 1:02.', time: '9:31 PM' },
  { chatId: 'c6', from: 'f5', playlistId: 'p6', note: 'for Saturday, obviously', time: '6:40 PM' },
  { chatId: 'c3', from: 'f2', songId: 's15', note: 'the live horns version', time: '8:12 PM' },
  { chatId: 'c7', from: 'f7', songId: 's29', note: 'Rhea live at Ronnie’s', time: '4:18 PM' },
]

/* ───────────────────────── Vibe Status ───────────────────────── */

export type StatusKind = 'song' | 'mood' | 'photo' | 'text' | 'voice'
export interface StatusItem {
  kind: StatusKind
  time: string
  songId?: string
  text?: string
  mood?: string
  palette?: Palette
  views?: string[]
}
export const statuses: { friendId: string; seen: boolean; items: StatusItem[] }[] = [
  { friendId: 'f1', seen: false, items: [{ kind: 'song', songId: 's10', text: 'golden hour on repeat', time: '42m' }, { kind: 'mood', mood: 'Euphoric', palette: ['#F472B6', '#FBBF24', '#7C3AED'], time: '20m' }] },
  { friendId: 'f5', seen: false, items: [{ kind: 'text', text: 'hosting Silent Disco at 11. bring headphones and zero shame', palette: ['#7C3AED', '#22D3EE', '#1E1B4B'], time: '1h' }] },
  { friendId: 'f3', seen: false, items: [{ kind: 'photo', text: 'study desk, 3rd coffee', palette: ['#93C5FD', '#C4B5FD', '#0C0A24'], songId: 's18', time: '2h' }] },
  { friendId: 'f2', seen: true, items: [{ kind: 'voice', text: '10s voice note', songId: 's13', time: '3h' }] },
  { friendId: 'f9', seen: true, items: [{ kind: 'song', songId: 's27', text: 'Orbit Theory never miss', time: '5h' }] },
  { friendId: 'f7', seen: true, items: [{ kind: 'mood', mood: 'Mellow', palette: ['#0EA5E9', '#F97316', '#1E3A8A'], time: '8h' }] },
]
export const myStatus: StatusItem[] = [{ kind: 'song', songId: 's1', text: 'Now playing', time: '35m', views: ['f1', 'f2', 'f5', 'f9', 'f3', 'f7', 'f10'] }]

/* ───────────────────────── Communities ───────────────────────── */

export const communities = [
  {
    id: 'cm1',
    name: 'Synthwave Society',
    color: '#A78BFA',
    palette: ['#7C3AED', '#EC4899', '#22D3EE'] as Palette,
    members: 1240,
    about: 'Neon, analog synths and night drives. Run by fans of Nova Lux, Neon Saints and Aster & Vale.',
    announcement: { text: 'Nova Lux AMA starts Friday 8 PM in #nova-lux. Drop questions in the thread.', from: 'f5', time: '7:02 PM' },
    groups: [
      { id: 'cg1', name: 'Nova Lux fans', members: 412, unread: 3, color: '#EC4899', last: 'Maya: the Glass Hearts remix leaked??', joined: true },
      { id: 'cg2', name: 'Modular & gear', members: 188, unread: 0, color: '#22D3EE', last: 'Kofi: anyone tried the new Eurorack clock?', joined: true },
      { id: 'cg3', name: 'Outrun art', members: 254, unread: 1, color: '#FBBF24', last: 'Noor: cover art contest winners!', joined: true },
      { id: 'cg4', name: 'Retro dance floor', members: 301, unread: 0, color: '#F472B6', last: 'Join to see messages', joined: false },
      { id: 'cg5', name: 'Producers corner', members: 97, unread: 0, color: '#7C3AED', last: 'Join to see messages', joined: false },
    ],
  },
  {
    id: 'cm2',
    name: 'Bedroom Pop Club',
    color: '#FDBA74',
    palette: ['#FDBA74', '#A78BFA', '#1C1209'] as Palette,
    members: 680,
    about: 'Lo-fi, tape hiss and DIY records.',
    announcement: { text: 'Monthly tape swap is open.', from: 'f3', time: 'Tue' },
    groups: [],
  },
]

/* ───────────────────────── Sessions ───────────────────────── */

export const sessionModes = [
  { id: 'sync', name: 'Sync Room', blurb: 'Same song, same second, everyone' },
  { id: 'aux', name: 'Pass the Aux', blurb: 'Take turns choosing the next track' },
  { id: 'blind', name: 'Blind Taste', blurb: 'Guess who picked it before it’s revealed' },
  { id: 'disco', name: 'Silent Disco', blurb: 'Two channels, pick your floor' },
] as const

export const sessions = {
  live: [
    { id: 'sl1', host: 'f5', title: 'Silent Disco warm-up', mode: 'Silent Disco', songId: 's25', listeners: ['f5', 'f1', 'f7', 'f9'], chatId: 'c6' },
    { id: 'sl2', host: 'f3', title: 'Deep focus hour', mode: 'Sync Room', songId: 's18', listeners: ['f3', 'f6'], chatId: 'c8' },
    { id: 'sl3', host: 'f2', title: 'Road trip auditions', mode: 'Pass the Aux', songId: 's13', listeners: ['f2', 'f4', 'f9'], chatId: 'c2' },
  ],
  upcoming: [
    { id: 'su1', title: 'Pre-trip listening party', mode: 'Sync Room', when: 'Sun 13 Jul', time: '8:00 PM', invitees: ['f1', 'f2', 'f9', 'f4'], reminder: true, chatId: 'c2' },
    { id: 'su2', title: 'Blind Taste: 2010s edition', mode: 'Blind Taste', when: 'Wed 16 Jul', time: '9:30 PM', invitees: ['f5', 'f7', 'f10'], reminder: false, chatId: 'c6' },
  ],
  history: [
    { id: 'sh1', title: 'Friday night Pass the Aux', mode: 'Pass the Aux', when: 'Fri', duration: '2h 14m', participants: ['f1', 'f2', 'f5', 'f9'], tracks: 38, top: 's26', mvp: 'f5', palette: ['#F472B6', '#22D3EE', '#2E1065'] as Palette },
    { id: 'sh2', title: 'Study hall', mode: 'Sync Room', when: 'Tue', duration: '1h 30m', participants: ['f3', 'f6'], tracks: 21, top: 's19', mvp: 'f3', palette: ['#93C5FD', '#C4B5FD', '#0C0A24'] as Palette },
    { id: 'sh3', title: 'Blind Taste with Maya', mode: 'Blind Taste', when: '28 Jun', duration: '48m', participants: ['f1'], tracks: 12, top: 's11', mvp: 'f1', palette: ['#FB7185', '#FBBF24', '#431407'] as Palette },
  ],
}

/* ───────────────────────── Channels (Explore) ───────────────────────── */

export const channels = [
  {
    id: 'ch1',
    name: 'Nova Lux',
    kind: 'Artist' as const,
    artistId: 'a1',
    followers: '1.2M',
    posts: [
      { kind: 'voice' as const, text: 'Voice update · 0:42', body: 'Mixing the last track of the record tonight. It has a key change. Sorry in advance.', time: '2h' },
      { kind: 'poll' as const, text: 'Which song opens the London show?', options: ['Midnight Frequencies', 'Glass Hearts', 'Night Bus Romance'], votes: [54, 31, 15], time: '1d' },
    ],
  },
  {
    id: 'ch2',
    name: 'Crate Diggers Weekly',
    kind: 'Curator' as const,
    followers: '84K',
    posts: [{ kind: 'text' as const, text: 'Five records from Lagos you haven’t heard yet. Thread below, playlist in bio.', time: '5h' }],
  },
  {
    id: 'ch3',
    name: 'Mira Sol',
    kind: 'Artist' as const,
    artistId: 'a4',
    followers: '2.8M',
    posts: [{ kind: 'text' as const, text: 'Sol de Noche (acoustic) drops Friday. Human-made, recorded on my porch.', time: '3d' }],
  },
]

export const blocked = [
  { id: 'b1', name: 'Spam Radio 24/7', color: '#64748B', since: 'Blocked 3 May' },
  { id: 'b2', name: 'Rex Holloway', color: '#F87171', since: 'Blocked 12 Feb' },
]

export const contactsOnVox = [
  { name: 'Zara Quinn', username: 'zq.sound', color: '#38BDF8', phone: '+44 7700 900121' },
  { name: 'Dev Malhotra', username: 'devm', color: '#F59E0B', phone: '+44 7700 900342' },
  { name: 'Hugo Brandt', username: 'hugob', color: '#F0ABFC', phone: '+49 151 2345 6789' },
]
export const contactsToInvite = [
  { name: 'Mum', color: '#FDA4AF', phone: '+44 7700 900001' },
  { name: 'Oscar Webb', color: '#93C5FD', phone: '+44 7700 900777' },
  { name: 'Rosa Alvarez', color: '#FDE68A', phone: '+34 612 345 678' },
]

export const REACTIONS = ['💜', '🔥', '😭', '😂', '🎧', '👏']
