import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/voxbuds_proto/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        "add-friend": resolve(root, 'pages/add-friend/index.html'),
        "artist": resolve(root, 'pages/artist/index.html'),
        "chat-media": resolve(root, 'pages/chat-media/index.html'),
        "chats": resolve(root, 'pages/chats/index.html'),
        "community": resolve(root, 'pages/community/index.html'),
        "contacts": resolve(root, 'pages/contacts/index.html'),
        "conversation": resolve(root, 'pages/conversation/index.html'),
        "create-playlist": resolve(root, 'pages/create-playlist/index.html'),
        "downloads": resolve(root, 'pages/downloads/index.html'),
        "explore": resolve(root, 'pages/explore/index.html'),
        "friend-profile": resolve(root, 'pages/friend-profile/index.html'),
        "group-info": resolve(root, 'pages/group-info/index.html'),
        "home": resolve(root, 'pages/home/index.html'),
        "library": resolve(root, 'pages/library/index.html'),
        "lyrics": resolve(root, 'pages/lyrics/index.html'),
        "now-playing": resolve(root, 'pages/now-playing/index.html'),
        "onboarding": resolve(root, 'pages/onboarding/index.html'),
        "playlist": resolve(root, 'pages/playlist/index.html'),
        "podcasts": resolve(root, 'pages/podcasts/index.html'),
        "profile": resolve(root, 'pages/profile/index.html'),
        "queue": resolve(root, 'pages/queue/index.html'),
        "search": resolve(root, 'pages/search/index.html'),
        "sessions": resolve(root, 'pages/sessions/index.html'),
        "settings": resolve(root, 'pages/settings/index.html'),
        "share-playlist": resolve(root, 'pages/share-playlist/index.html'),
        "sonic-map": resolve(root, 'pages/sonic-map/index.html'),
        "system-states": resolve(root, 'pages/system-states/index.html'),
        "vibe-status": resolve(root, 'pages/vibe-status/index.html'),
        "vox-motion-demo": resolve(root, 'pages/vox-motion-demo/index.html'),
        "vox-room": resolve(root, 'pages/vox-room/index.html'),
        "voxbuds": resolve(root, 'pages/voxbuds/index.html'),
      },
    },
  },
})
