import { createRouter, Link } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

function TuiNotFound() {
  return (
    <div className="mx-auto my-12 max-w-2xl tmux-pane p-6 font-mono">
      <div className="mb-4 flex items-center justify-between border-b border-surface0 pb-2 text-xs text-red">
        <span>HTTP 404 // ROUTE NOT FOUND</span>
        <span>STATUS: ENOENT</span>
      </div>
      <p className="text-sm text-text">
        A rota solicitada não existe neste build estático de{' '}
        <span className="text-amber">rodrigo.is-a.dev</span>.
      </p>
      <p className="mt-2 text-xs text-subtext0">
        Verifique o caminho ou retorne ao painel inicial <span className="text-cyan">[0:boot]</span>.
      </p>
      <div className="mt-6 flex flex-wrap gap-2 text-xs">
        <Link
          to="/"
          className="border border-amber/70 bg-amber/15 px-3 py-1.5 text-amber transition hover:bg-amber hover:text-crust"
        >
          cd ~ (boot)
        </Link>
        <Link
          to="/systems"
          className="border border-surface0 bg-panel px-3 py-1.5 text-subtext1 transition hover:border-cyan hover:text-cyan"
        >
          /systems
        </Link>
        <Link
          to="/articles"
          className="border border-surface0 bg-panel px-3 py-1.5 text-subtext1 transition hover:border-cyan hover:text-cyan"
        >
          /articles
        </Link>
      </div>
    </div>
  )
}

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultNotFoundComponent: TuiNotFound,
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
