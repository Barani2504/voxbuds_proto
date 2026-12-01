export type Palette = [string, string, string]

export interface Artist {
  id: string
  name: string
  genre: string
  listeners: number
  palette: Palette
  photo?: string
  bio: string
}
export interface Album {
  id: string
  title: string
  artistId: string
  year: number
  type: 'Album' | 'Single' | 'EP'
  palette: Palette
  shape: number
}
export interface Song {
  id: string
  title: string
  artistId: string
  albumId: string
  duration: number
  plays: number
  explicit?: boolean
  quality: 'Normal' | 'High' | 'Lossless'
  bpm: number
}
export interface Friend {
  id: string
  name: string
  username: string
  color: string
  online: boolean
  listening?: string
  lastSeen?: string
  streak: number
  match: number
  commonArtists: string[]
}
export interface Playlist {
  id: string
  title: string
  description: string
  palette: Palette
  shape: number
  songIds: string[]
  owner: string
  collaborators: string[]
  privacy: 'Private' | 'Friends only' | 'Invite-only' | 'Public'
  pinned?: boolean
  folder?: string
  updated: string
  downloaded?: boolean
}

const IMG = 'https://cdn.magicpatterns.com/patterns/generated-images/'

export const artists: Artist[] = [
  { id: 'a1', name: 'Nova Lux', genre: 'Synth-pop', listeners: 18_420_331, palette: ['#7C3AED', '#EC4899', '#1E1B4B'], photo: IMG + '53ee2b89-1df5-4e0e-ae89-327cccdc7884.jpg', bio: 'London-born synth-pop artist writing neon love letters to the night bus.' },
  { id: 'a2', name: 'Kairo Blue', genre: 'R&B', listeners: 12_905_118, palette: ['#0EA5E9', '#22D3EE', '#0F172A'], photo: IMG + '9906459d-b34b-44ba-b01b-5651179f354c.jpg', bio: 'Velvet-voiced R&B from Atlanta. Records everything in one take.' },
  { id: 'a3', name: 'The Velvet Static', genre: 'Indie rock', listeners: 6_220_740, palette: ['#F59E0B', '#EC4899', '#1C1917'], photo: IMG + 'd812be82-be79-4544-b1de-b1ba5ece9638.jpg', bio: 'Four friends, one van, and far too many fuzz pedals.' },
  { id: 'a4', name: 'Mira Sol', genre: 'Latin pop', listeners: 21_337_902, palette: ['#FB7185', '#FBBF24', '#431407'], photo: IMG + 'a30a8fe0-6c63-4221-b88e-f70684cd341c.jpg', bio: 'Sunset anthems from Medellín, sung in two languages at once.' },
  { id: 'a5', name: 'Juno Reyes', genre: 'Hip-hop', listeners: 15_018_664, palette: ['#22C55E', '#7C3AED', '#052E16'], photo: IMG + '41c0e008-b61a-4ab0-9eca-a67a2a0998a8.jpg', bio: 'Bronx storyteller. Every verse a short film.' },
  { id: 'a6', name: 'Aster & Vale', genre: 'Electronic', listeners: 4_802_215, palette: ['#22D3EE', '#A78BFA', '#083344'], bio: 'Berlin duo building cathedral-sized drops from modular synths.' },
  { id: 'a7', name: 'Lumen Drift', genre: 'Ambient', listeners: 2_140_509, palette: ['#93C5FD', '#C4B5FD', '#0C0A24'], bio: 'Slow music for fast lives.' },
  { id: 'a8', name: 'Sable Kid', genre: 'Lo-fi', listeners: 3_904_118, palette: ['#FDBA74', '#A16207', '#1C1209'], bio: 'Bedroom beats with tape hiss and rain on the window.' },
  { id: 'a9', name: 'Ivy Harlow', genre: 'Singer-songwriter', listeners: 7_660_234, palette: ['#86EFAC', '#FDE68A', '#14271A'], bio: 'Folk songs about small towns and big feelings.' },
  { id: 'a10', name: 'Neon Saints', genre: 'Dance', listeners: 9_871_002, palette: ['#F472B6', '#22D3EE', '#2E1065'], bio: 'Strobe-lit dance floor fillers from Ibiza.' },
  { id: 'a11', name: 'Orbit Theory', genre: 'Alternative', listeners: 5_118_450, palette: ['#E879F9', '#38BDF8', '#170F2E'], bio: 'Alt-rock with orbital mechanics and big choruses.' },
  { id: 'a12', name: 'Rhea Monroe', genre: 'Jazz soul', listeners: 3_320_871, palette: ['#F97316', '#FDE68A', '#2A1206'], bio: 'Smoky-room soul with a brass section that never sleeps.' },
]

export const albums: Album[] = [
  { id: 'al1', title: 'Afterglow City', artistId: 'a1', year: 2025, type: 'Album', palette: ['#7C3AED', '#EC4899', '#22D3EE'], shape: 0 },
  { id: 'al2', title: 'Blue Hours', artistId: 'a2', year: 2024, type: 'Album', palette: ['#0EA5E9', '#1E3A8A', '#22D3EE'], shape: 1 },
  { id: 'al3', title: 'Static Bloom', artistId: 'a3', year: 2024, type: 'Album', palette: ['#F59E0B', '#DC2626', '#EC4899'], shape: 2 },
  { id: 'al4', title: 'Sol de Noche', artistId: 'a4', year: 2025, type: 'Album', palette: ['#FB7185', '#FBBF24', '#F97316'], shape: 3 },
  { id: 'al5', title: 'Concrete Psalms', artistId: 'a5', year: 2025, type: 'Album', palette: ['#22C55E', '#7C3AED', '#0F172A'], shape: 1 },
  { id: 'al6', title: 'Modular Hearts', artistId: 'a6', year: 2024, type: 'EP', palette: ['#22D3EE', '#A78BFA', '#0E7490'], shape: 4 },
  { id: 'al7', title: 'Weightless', artistId: 'a7', year: 2023, type: 'Album', palette: ['#93C5FD', '#C4B5FD', '#6366F1'], shape: 0 },
  { id: 'al8', title: 'Tape Weather', artistId: 'a8', year: 2024, type: 'EP', palette: ['#FDBA74', '#92400E', '#FCD34D'], shape: 2 },
  { id: 'al9', title: 'Porchlight', artistId: 'a9', year: 2025, type: 'Album', palette: ['#86EFAC', '#FDE68A', '#15803D'], shape: 3 },
  { id: 'al10', title: 'Strobe Saints', artistId: 'a10', year: 2025, type: 'Single', palette: ['#F472B6', '#22D3EE', '#7C3AED'], shape: 4 },
  { id: 'al11', title: 'Escape Velocity', artistId: 'a11', year: 2024, type: 'Album', palette: ['#E879F9', '#38BDF8', '#4C1D95'], shape: 0 },
  { id: 'al12', title: 'Smoke & Honey', artistId: 'a12', year: 2023, type: 'Album', palette: ['#F97316', '#FDE68A', '#7C2D12'], shape: 1 },
]

const s = (id: string, title: string, artistId: string, albumId: string, d: string, plays: number, quality: Song['quality'], bpm: number, explicit = false): Song => {
  const [m, sec] = d.split(':').map(Number)
  return { id, title, artistId, albumId, duration: m * 60 + sec, plays, quality, bpm, explicit }
}

export const songs: Song[] = [
  s('s1', 'Midnight Frequencies', 'a1', 'al1', '3:42', 284_110_202, 'Lossless', 118),
  s('s2', 'Glass Hearts', 'a1', 'al1', '3:18', 190_442_018, 'Lossless', 124),
  s('s3', 'Night Bus Romance', 'a1', 'al1', '4:01', 98_230_551, 'High', 112),
  s('s4', 'Velvet Undertow', 'a2', 'al2', '3:55', 160_021_884, 'Lossless', 92),
  s('s5', 'Slow Burn Avenue', 'a2', 'al2', '4:12', 88_440_310, 'High', 86),
  s('s6', 'Indigo Calls', 'a2', 'al2', '3:27', 64_221_090, 'High', 96),
  s('s7', 'Fuzz Cathedral', 'a3', 'al3', '3:49', 41_880_002, 'High', 132),
  s('s8', 'Paper Planets', 'a3', 'al3', '3:11', 37_119_540, 'Normal', 140),
  s('s9', 'Bloom & Static', 'a3', 'al3', '4:28', 22_004_871, 'High', 126),
  s('s10', 'Sol de Noche', 'a4', 'al4', '3:22', 402_771_310, 'Lossless', 100),
  s('s11', 'Corazón Neón', 'a4', 'al4', '2:58', 211_090_448, 'Lossless', 104),
  s('s12', 'Malecón', 'a4', 'al4', '3:35', 120_552_901, 'High', 98),
  s('s13', 'Concrete Psalms', 'a5', 'al5', '3:41', 133_004_119, 'High', 90, true),
  s('s14', 'Block Lights', 'a5', 'al5', '2:49', 98_552_330, 'High', 94, true),
  s('s15', 'Mother Tongue', 'a5', 'al5', '4:05', 70_221_816, 'Lossless', 82),
  s('s16', 'Modular Hearts', 'a6', 'al6', '5:12', 33_440_982, 'Lossless', 126),
  s('s17', 'Patch Cable Love', 'a6', 'al6', '4:44', 21_908_412, 'Lossless', 122),
  s('s18', 'Weightless', 'a7', 'al7', '6:20', 18_220_551, 'Lossless', 64),
  s('s19', 'Satellite Lullaby', 'a7', 'al7', '5:41', 12_004_318, 'Lossless', 60),
  s('s20', 'Tape Weather', 'a8', 'al8', '2:31', 56_330_119, 'Normal', 78),
  s('s21', 'Rain on 4th St', 'a8', 'al8', '2:12', 48_118_027, 'Normal', 74),
  s('s22', 'Study Hall Ghosts', 'a8', 'al8', '2:46', 39_004_552, 'Normal', 80),
  s('s23', 'Porchlight', 'a9', 'al9', '3:58', 77_210_448, 'High', 88),
  s('s24', 'Gravel Roads', 'a9', 'al9', '3:24', 52_441_220, 'High', 92),
  s('s25', 'Strobe Saints', 'a10', 'al10', '3:14', 144_009_337, 'Lossless', 128),
  s('s26', 'Afterparty Gospel', 'a10', 'al10', '3:39', 90_771_408, 'High', 126),
  s('s27', 'Escape Velocity', 'a11', 'al11', '4:07', 61_552_090, 'High', 136),
  s('s28', 'Low Earth Orbit', 'a11', 'al11', '3:51', 44_310_662, 'High', 120),
  s('s29', 'Smoke & Honey', 'a12', 'al12', '4:33', 29_880_415, 'Lossless', 72),
  s('s30', 'Brass in the Rain', 'a12', 'al12', '3:46', 18_221_640, 'Lossless', 76),
  s('s31', 'Neon Psalm (feat. Juno Reyes)', 'a1', 'al1', '3:36', 75_118_004, 'Lossless', 104),
  s('s32', 'Gold Hour Drive', 'a4', 'al4', '3:09', 66_220_118, 'High', 108),
  s('s33', 'Sunday Static', 'a9', 'al9', '3:02', 18_442_001, 'High', 84),
  s('s34', 'Weekday Ritual', 'a8', 'al8', '2:24', 22_311_870, 'Normal', 76),
]

export const me = {
  name: 'Ari Vance',
  username: 'arivox',
  color: '#A78BFA',
  bio: 'Collector of late-night playlists. Will DJ your road trip.',
  followers: 1284,
  following: 312,
  friends: 10,
  inviteCode: 'VX7K2Q',
}

export const friends: Friend[] = [
  { id: 'f1', name: 'Maya Chen', username: 'mayabeats', color: '#F472B6', online: true, listening: 's10', streak: 42, match: 92, commonArtists: ['a4', 'a1', 'a10'] },
  { id: 'f2', name: 'Leo Okafor', username: 'leo.loops', color: '#22D3EE', online: true, listening: 's13', streak: 17, match: 84, commonArtists: ['a5', 'a2'] },
  { id: 'f3', name: 'Priya Nair', username: 'priyaplays', color: '#FBBF24', online: true, listening: 's18', streak: 63, match: 78, commonArtists: ['a7', 'a6', 'a8'] },
  { id: 'f4', name: 'Sam Rivera', username: 'samr', color: '#F59E0B', online: false, lastSeen: '12m', streak: 9, match: 71, commonArtists: ['a3', 'a11'] },
  { id: 'f5', name: 'Noor Haddad', username: 'noorwaves', color: '#A78BFA', online: true, listening: 's25', streak: 28, match: 88, commonArtists: ['a10', 'a1'] },
  { id: 'f6', name: 'Theo Lindqvist', username: 'theol', color: '#60A5FA', online: false, lastSeen: '2h', streak: 0, match: 64, commonArtists: ['a6'] },
  { id: 'f7', name: 'Jas Patel', username: 'jasjams', color: '#FB923C', online: true, listening: 's4', streak: 5, match: 81, commonArtists: ['a2', 'a12'] },
  { id: 'f8', name: 'Ines Duarte', username: 'inesd', color: '#F87171', online: false, lastSeen: '1d', streak: 0, match: 59, commonArtists: ['a9'] },
  { id: 'f9', name: 'Kofi Mensah', username: 'kofi.fm', color: '#38BDF8', online: true, listening: 's27', streak: 11, match: 76, commonArtists: ['a11', 'a3'] },
  { id: 'f10', name: 'Bea Laurent', username: 'beabop', color: '#E879F9', online: false, lastSeen: '4h', streak: 3, match: 69, commonArtists: ['a12', 'a9'] },
]

export const playlists: Playlist[] = [
  { id: 'p1', title: 'Late Night Drive', description: 'Neon, tail-lights and synths for the empty motorway.', palette: ['#7C3AED', '#EC4899', '#0EA5E9'], shape: 0, songIds: ['s1', 's4', 's16', 's2', 's11', 's27', 's31', 's5', 's25', 's28', 's6', 's3'], owner: 'me', collaborators: ['f1', 'f5'], privacy: 'Friends only', pinned: true, updated: '2d', downloaded: true },
  { id: 'p2', title: 'Road Trip ’25', description: 'Collaborative. Everyone adds two, no skipping.', palette: ['#FBBF24', '#FB7185', '#22D3EE'], shape: 3, songIds: ['s10', 's24', 's7', 's14', 's32', 's26', 's23', 's8', 's12'], owner: 'me', collaborators: ['f1', 'f2', 'f4', 'f9'], privacy: 'Invite-only', pinned: true, updated: '5h' },
  { id: 'p3', title: 'Deep Focus', description: 'Ambient and lo-fi with no vocals to pull you out.', palette: ['#93C5FD', '#6366F1', '#22D3EE'], shape: 4, songIds: ['s18', 's19', 's20', 's21', 's22', 's34', 's17'], owner: 'me', collaborators: [], privacy: 'Public', updated: '1w', folder: 'Moods', downloaded: true },
  { id: 'p4', title: 'Gym Mode', description: 'Heavy BPM, zero ballads.', palette: ['#22C55E', '#7C3AED', '#F43F5E'], shape: 1, songIds: ['s13', 's25', 's14', 's27', 's7', 's26', 's16'], owner: 'me', collaborators: [], privacy: 'Public', updated: '3d', folder: 'Moods' },
  { id: 'p5', title: 'Sunday Slow', description: 'Coffee, porch, nowhere to be.', palette: ['#86EFAC', '#FDE68A', '#F97316'], shape: 2, songIds: ['s23', 's33', 's29', 's30', 's24', 's20', 's19'], owner: 'f3', collaborators: ['me'], privacy: 'Friends only', updated: '6d' },
  { id: 'p6', title: 'Party Starter', description: 'From pre-drinks to last call.', palette: ['#F472B6', '#22D3EE', '#FBBF24'], shape: 4, songIds: ['s25', 's26', 's11', 's10', 's2', 's14', 's32'], owner: 'f5', collaborators: ['me', 'f1'], privacy: 'Public', updated: '1d' },
  { id: 'p7', title: 'Rainy Window', description: 'For when the sky is doing the crying.', palette: ['#64748B', '#A78BFA', '#0EA5E9'], shape: 0, songIds: ['s21', 's5', 's29', 's18', 's9', 's33'], owner: 'me', collaborators: [], privacy: 'Private', updated: '2w', folder: 'Moods' },
  { id: 'p8', title: 'Throwbacks Vol. 3', description: 'Songs we will not stop playing.', palette: ['#F97316', '#E879F9', '#FDE68A'], shape: 2, songIds: ['s8', 's3', 's12', 's24', 's6', 's30'], owner: 'f2', collaborators: [], privacy: 'Public', updated: '1mo' },
]

export const dailyMixes = [
  { id: 'm1', title: 'Daily Mix 1', blurb: 'Nova Lux, Neon Saints, Orbit Theory', palette: ['#7C3AED', '#F472B6', '#22D3EE'] as Palette, songIds: ['s1', 's25', 's27', 's2', 's26'] },
  { id: 'm2', title: 'Daily Mix 2', blurb: 'Kairo Blue, Rhea Monroe, Juno Reyes', palette: ['#0EA5E9', '#F97316', '#1E3A8A'] as Palette, songIds: ['s4', 's29', 's15', 's5', 's30'] },
  { id: 'm3', title: 'Discover Weekly', blurb: '30 fresh picks from your last 20 plays', palette: ['#22C55E', '#22D3EE', '#7C3AED'] as Palette, songIds: ['s16', 's9', 's33', 's28', 's17'] },
  { id: 'm4', title: 'Release Radar', blurb: 'New from artists you follow', palette: ['#FB7185', '#FBBF24', '#7C3AED'] as Palette, songIds: ['s32', 's31', 's13', 's23'] },
]

export const genres = [
  { name: 'Pop', color: '#EC4899' },
  { name: 'Hip-hop', color: '#22C55E' },
  { name: 'R&B', color: '#0EA5E9' },
  { name: 'Electronic', color: '#7C3AED' },
  { name: 'Latin', color: '#F97316' },
  { name: 'Indie', color: '#EAB308' },
  { name: 'Lo-fi', color: '#A16207' },
  { name: 'Ambient', color: '#6366F1' },
  { name: 'Jazz', color: '#B45309' },
  { name: 'Dance', color: '#DB2777' },
  { name: 'Folk', color: '#15803D' },
  { name: 'Rock', color: '#DC2626' },
]

export const moods = ['Chill', 'Gym', 'Focus', 'Party', 'Sleep', 'Commute', 'Romance']

export const podcasts = [
  { id: 'pc1', title: 'Liner Notes', host: 'Dana Ruiz', palette: ['#F97316', '#7C3AED', '#1C1917'] as Palette, category: 'Music' },
  { id: 'pc2', title: 'The Sample Room', host: 'Marcus Lee', palette: ['#22D3EE', '#22C55E', '#0F172A'] as Palette, category: 'Music history' },
  { id: 'pc3', title: 'Slow Mornings', host: 'Hana Ito', palette: ['#FDE68A', '#86EFAC', '#14271A'] as Palette, category: 'Wellness' },
  { id: 'pc4', title: 'Signal & Noise', host: 'Ben Ashford', palette: ['#E879F9', '#38BDF8', '#170F2E'] as Palette, category: 'Tech' },
  { id: 'pc5', title: 'Backstage Pass', host: 'Mira Sol', palette: ['#FB7185', '#FBBF24', '#431407'] as Palette, category: 'Interviews' },
]

export const episodes = [
  { id: 'e1', podcastId: 'pc1', title: 'How “Midnight Frequencies” was built in a bedroom', length: 52, progress: 0.62, date: 'Mar 4' },
  { id: 'e2', podcastId: 'pc1', title: 'The return of the bridge', length: 41, progress: 0, date: 'Feb 25' },
  { id: 'e3', podcastId: 'pc1', title: 'Why every chorus now drops at 0:45', length: 47, progress: 1, date: 'Feb 18' },
  { id: 'e4', podcastId: 'pc1', title: 'Live: a producer reacts to your demos', length: 63, progress: 0.18, date: 'Feb 11' },
  { id: 'e5', podcastId: 'pc1', title: 'Vinyl is back. Again.', length: 38, progress: 0, date: 'Feb 4' },
]

export const lyrics = [
  { t: 0, text: '♪' },
  { t: 12, text: 'City hums in a minor key' },
  { t: 17, text: 'Streetlights spelling out your name' },
  { t: 22, text: 'Radio static, you and me' },
  { t: 27, text: 'Tuning in to the same old flame' },
  { t: 33, text: 'Midnight frequencies' },
  { t: 37, text: 'Carry me where you are' },
  { t: 41, text: 'Every signal sings' },
  { t: 45, text: 'Closer than the stars' },
  { t: 50, text: 'Turn it up, turn it up' },
  { t: 54, text: 'Till the speakers learn to glow' },
  { t: 59, text: 'We were never out of touch' },
  { t: 63, text: 'Just a station on the radio' },
  { t: 69, text: 'Midnight frequencies' },
  { t: 73, text: 'Carry me where you are' },
]

export const activity = [
  { friendId: 'f1', verb: 'liked', songId: 's11', when: 'now' },
  { friendId: 'f5', verb: 'added to Party Starter', songId: 's26', when: '2m' },
  { friendId: 'f3', verb: 'is looping', songId: 's18', when: '6m' },
  { friendId: 'f2', verb: 'shared with you', songId: 's15', when: '18m' },
  { friendId: 'f9', verb: 'started a Vox Room with', songId: 's27', when: '31m' },
]

export const requests = {
  incoming: [
    { id: 'r1', name: 'Zara Quinn', username: 'zq.sound', color: '#38BDF8', mutual: 4, match: 86 },
    { id: 'r2', name: 'Dev Malhotra', username: 'devm', color: '#F59E0B', mutual: 2, match: 73 },
    { id: 'r3', name: 'Lou Martens', username: 'loumtx', color: '#F472B6', mutual: 1, match: 61 },
  ],
  sent: [
    { id: 'r4', name: 'Hugo Brandt', username: 'hugob', color: '#F0ABFC', mutual: 3, match: 77 },
    { id: 'r5', name: 'Tia Morales', username: 'tiamusic', color: '#A78BFA', mutual: 5, match: 90 },
  ],
}

export const songById = (id: string) => songs.find((x) => x.id === id) ?? songs[0]
export const artistById = (id: string) => artists.find((x) => x.id === id) ?? artists[0]
export const albumById = (id: string) => albums.find((x) => x.id === id) ?? albums[0]
export const friendById = (id: string) => friends.find((x) => x.id === id) ?? friends[0]
export const playlistById = (id: string) => playlists.find((x) => x.id === id) ?? playlists[0]
export const paletteOf = (song: Song) => albumById(song.albumId).palette

export const fmt = (sec: number) => {
  const m = Math.floor(sec / 60)
  const r = Math.floor(sec % 60)
  return `${m}:${r.toString().padStart(2, '0')}`
}
export const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`
export const totalDuration = (ids: string[]) => {
  const sec = ids.reduce((a, id) => a + songById(id).duration, 0)
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  return h ? `${h} hr ${m} min` : `${m} min`
}

/** Smart shuffle: random order, but never the same artist twice in a row. */
export function smartShuffle(list: Song[]): Song[] {
  const pool = [...list].sort(() => Math.random() - 0.5)
  const out: Song[] = []
  while (pool.length) {
    const last = out[out.length - 1]
    const i = pool.findIndex((x) => !last || x.artistId !== last.artistId)
    out.push(pool.splice(i === -1 ? 0 : i, 1)[0])
  }
  return out
}
