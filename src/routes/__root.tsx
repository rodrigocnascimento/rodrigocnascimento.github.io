import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { UiProvider } from '~/context/ui-context'
import { TuiShellLayout } from '~/components/TuiShellLayout'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'rodrigo.is-a.dev // Senior Backend & Systems Engineer' },
      {
        name: 'description',
        content:
          'Portfólio técnico e hub de engenharia de Rodrigo Nascimento (rodrigo.is-a.dev) — sistemas distribuídos, AST/CLI, open source e homelab soberano.',
      },
      { name: 'theme-color', content: '#11111B' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <UiProvider>
        <TuiShellLayout>
          <Outlet />
        </TuiShellLayout>
      </UiProvider>
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="bg-crust text-text antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
