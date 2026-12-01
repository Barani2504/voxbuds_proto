import React from 'react'

import Onboarding from '../dDpCTM39kqxgqK982MTffG.frame'
import Home from '../k3YYrFysJT8mgHVaPPGGRa.frame'
import SonicMap from '../fQG3VVRiu1xjVCc9VmDkTw.frame'
import Explore from '../mGYhpAzpwTvz1KXyn6Bv17.frame'
import Search from '../oS9nDyWFDd1QzYBiBiXNSc.frame'
import Artist from '../6Ckbfo5R22Q3tqpsurEi2N.frame'
import Chats from '../7ybCshQ8kceusfCdS6rSDw.frame'
import Conversation from '../gAsiyN6VGcsrraDH9i85Ld.frame'
import GroupInfo from '../cpjMVc4eAx8BjHtykXizgR.frame'
import Community from '../vwrPz1wsbF84Fy35Ee3RVr.frame'
import VibeStatus from '../dcYiow1yT3R7ghSKdgtjSc.frame'
import ChatMedia from '../j1RVsKh3ECkk85WSRipnWm.frame'
import Contacts from '../3gpvg6sh9XtSJoskLUEha9.frame'
import AddFriend from '../acbjghUTuiVcZvNtGyk3yT.frame'
import FriendProfile from '../crTkcZ47HQhCHYGF2eSfT9.frame'
import Sessions from '../o8GoKzZwv6nYPdcLDZ2Rbb.frame'
import VoxRoom from '../doS1CdQ5L673qLPtomtkwe.frame'
import Library from '../1ukpDkX4sTC2iiKNrdrDYs.frame'
import Playlist from '../ouoND6tLMfpJDsGfLECimf.frame'
import CreatePlaylist from '../saMBdA5NSYyc4sVneuvixH.frame'
import SharePlaylist from '../uVC3m5G5Ldo86dUN3ZtP1J.frame'
import Downloads from '../r9f5FYvUM1Ps5VZbgGY2jr.frame'
import Podcasts from '../152XXEUA7zUd7Ckcsh8NkB.frame'
import NowPlaying from '../bi3GkqYFirpdwssG5b9vnJ.frame'
import Lyrics from '../1aayaqktM1p5xWz5j9rBmh.frame'
import Queue from '../gXghLKQ8CjdKDL5iwkzoRP.frame'
import Profile from '../tcX6jK5DwGip8TAoKxuBD7.frame'
import Settings from '../8Woa6DE5zceipEgRtdRnL3.frame'
import SystemStates from '../3CP9KUdfmqki3fxPEXCac3.frame'
import VoxMotionDemo from '../vmDemo.frame'

import { AppProvider, Screen, useApp } from '../shared/store'

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'mobile'

export const args = {
  theme: 'dark',
  playing: true,
  motion: 'full',
}

export const argTypes = {
  theme: { control: 'radio', options: ['dark', 'light'] },
  playing: { control: 'boolean' },
  motion: { control: 'radio', options: ['full', 'gentle', 'still'] },
}

export const folders = [
  { id: 'start', name: 'Home', frames: ['dDpCTM39kqxgqK982MTffG', 'k3YYrFysJT8mgHVaPPGGRa', 'fQG3VVRiu1xjVCc9VmDkTw'] },
  { id: 'explore', name: 'Explore', frames: ['mGYhpAzpwTvz1KXyn6Bv17', 'oS9nDyWFDd1QzYBiBiXNSc', '6Ckbfo5R22Q3tqpsurEi2N'] },
  {
    id: 'social',
    name: 'Chats',
    frames: ['7ybCshQ8kceusfCdS6rSDw', 'gAsiyN6VGcsrraDH9i85Ld', 'cpjMVc4eAx8BjHtykXizgR', 'vwrPz1wsbF84Fy35Ee3RVr', 'dcYiow1yT3R7ghSKdgtjSc', 'j1RVsKh3ECkk85WSRipnWm', '3gpvg6sh9XtSJoskLUEha9', 'acbjghUTuiVcZvNtGyk3yT', 'crTkcZ47HQhCHYGF2eSfT9'],
  },
  { id: 'sessions', name: 'Sessions', frames: ['o8GoKzZwv6nYPdcLDZ2Rbb', 'doS1CdQ5L673qLPtomtkwe'] },
  { id: 'library', name: 'Library', frames: ['1ukpDkX4sTC2iiKNrdrDYs', 'ouoND6tLMfpJDsGfLECimf', 'saMBdA5NSYyc4sVneuvixH', 'uVC3m5G5Ldo86dUN3ZtP1J', 'r9f5FYvUM1Ps5VZbgGY2jr', '152XXEUA7zUd7Ckcsh8NkB'] },
  { id: 'player', name: 'Player', frames: ['bi3GkqYFirpdwssG5b9vnJ', '1aayaqktM1p5xWz5j9rBmh', 'gXghLKQ8CjdKDL5iwkzoRP'] },
  { id: 'you', name: 'Profile sheet', frames: ['tcX6jK5DwGip8TAoKxuBD7', '8Woa6DE5zceipEgRtdRnL3', '3CP9KUdfmqki3fxPEXCac3'] },
  { id: 'voxmotion', name: 'Vox Motion', frames: ['vmDemo'] },
]

const FRAME_TO_SCREEN: Record<string, Screen> = {
  dDpCTM39kqxgqK982MTffG: 'onboarding',
  k3YYrFysJT8mgHVaPPGGRa: 'home',
  fQG3VVRiu1xjVCc9VmDkTw: 'sonicMap',
  mGYhpAzpwTvz1KXyn6Bv17: 'explore',
  oS9nDyWFDd1QzYBiBiXNSc: 'search',
  '6Ckbfo5R22Q3tqpsurEi2N': 'artist',
  '7ybCshQ8kceusfCdS6rSDw': 'chats',
  gAsiyN6VGcsrraDH9i85Ld: 'chat',
  cpjMVc4eAx8BjHtykXizgR: 'groupInfo',
  vwrPz1wsbF84Fy35Ee3RVr: 'community',
  dcYiow1yT3R7ghSKdgtjSc: 'status',
  j1RVsKh3ECkk85WSRipnWm: 'chatMedia',
  '3gpvg6sh9XtSJoskLUEha9': 'contacts',
  acbjghUTuiVcZvNtGyk3yT: 'addFriend',
  crTkcZ47HQhCHYGF2eSfT9: 'friend',
  o8GoKzZwv6nYPdcLDZ2Rbb: 'sessions',
  doS1CdQ5L673qLPtomtkwe: 'room',
  '1ukpDkX4sTC2iiKNrdrDYs': 'library',
  ouoND6tLMfpJDsGfLECimf: 'playlist',
  saMBdA5NSYyc4sVneuvixH: 'createPlaylist',
  uVC3m5G5Ldo86dUN3ZtP1J: 'sharePlaylist',
  r9f5FYvUM1Ps5VZbgGY2jr: 'downloads',
  '152XXEUA7zUd7Ckcsh8NkB': 'podcasts',
  bi3GkqYFirpdwssG5b9vnJ: 'nowPlaying',
  '1aayaqktM1p5xWz5j9rBmh': 'lyrics',
  gXghLKQ8CjdKDL5iwkzoRP: 'queue',
  tcX6jK5DwGip8TAoKxuBD7: 'profile',
  '8Woa6DE5zceipEgRtdRnL3': 'settings',
  '3CP9KUdfmqki3fxPEXCac3': 'states',
  vmDemo: 'vmDemo',
}

type Props = Partial<typeof args> & { start?: string }

export default function VoxBuds(props: Props) {
  const { theme, playing, motion, start } = { ...args, ...props }
  const initial = (start && FRAME_TO_SCREEN[start]) || 'onboarding'
  return (
    <AppProvider initialScreen={initial} theme={theme as 'dark' | 'light'} playing={playing} calm={motion as 'full' | 'gentle' | 'still'}>
      <Router />
    </AppProvider>
  )
}

function Router() {
  const app = useApp()
  const p = app.params
  switch (app.screen) {
    case 'onboarding':
      return <Onboarding onDone={() => app.go('home')} />
    case 'home':
      return <Home />
    case 'sonicMap':
      return <SonicMap />
    case 'explore':
      return <Explore />
    case 'search':
      return <Search />
    case 'artist':
      return <Artist artistId={p.artistId} />
    case 'chats':
      return <Chats />
    case 'chat':
      return <Conversation chatId={p.chatId ?? 'c1'} />
    case 'groupInfo':
      return <GroupInfo chatId={p.chatId ?? 'c2'} />
    case 'community':
      return <Community />
    case 'status':
      return <VibeStatus who={p.friendId ?? 'f1'} />
    case 'chatMedia':
      return <ChatMedia />
    case 'contacts':
      return <Contacts panel={p.panel ?? 'contacts'} />
    case 'addFriend':
      return <AddFriend />
    case 'friend':
      return <FriendProfile friendId={p.friendId} />
    case 'sessions':
      return <Sessions />
    case 'room':
      return <VoxRoom />
    case 'library':
      return <Library />
    case 'playlist':
      return <Playlist playlistId={p.playlistId} />
    case 'createPlaylist':
      return <CreatePlaylist />
    case 'sharePlaylist':
      return <SharePlaylist playlistId={p.playlistId} />
    case 'downloads':
      return <Downloads />
    case 'podcasts':
      return <Podcasts />
    case 'nowPlaying':
      return <NowPlaying />
    case 'lyrics':
      return <Lyrics />
    case 'queue':
      return <Queue />
    case 'profile':
      return <Profile />
    case 'settings':
      return <Settings />
    case 'states':
      return <SystemStates />
    case 'vmDemo':
      return <VoxMotionDemo />
    default:
      return <Home />
  }
}
