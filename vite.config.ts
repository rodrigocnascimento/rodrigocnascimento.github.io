import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { nitro } from 'nitro/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/',
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoSubfolderIndex: true,
        autoStaticPathsDiscovery: true,
        failOnError: true,
      },
      pages: [
        { path: '/' },
        { path: '/systems' },
        { path: '/articles' },
        { path: '/homelab' },
        { path: '/ping' },
        { path: '/settings' },
      ],
    }),
    viteReact(),
    nitro({
      preset: 'static',
      prerender: {
        crawlLinks: true,
        routes: ['/', '/systems', '/articles', '/homelab', '/ping', '/settings'],
      },
    }),
  ],
})
