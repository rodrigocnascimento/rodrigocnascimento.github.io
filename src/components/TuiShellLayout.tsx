import { useEffect, type ReactNode } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Cat,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Shield,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { CatsParade } from './CatsParade'
import { InteractiveShell } from './InteractiveShell'
import { MuthurOverlay } from './MuthurOverlay'

export interface TmuxTab {
  index: number
  shortcut: string
  label: string
  to: '/' | '/systems' | '/articles' | '/homelab' | '/ping'
}

export const TMUX_TABS: TmuxTab[] = [
  { index: 0, shortcut: '1', label: 'boot', to: '/' },
  { index: 1, shortcut: '2', label: 'systems', to: '/systems' },
  { index: 2, shortcut: '3', label: 'articles', to: '/articles' },
  { index: 3, shortcut: '4', label: 'homelab', to: '/homelab' },
  { index: 4, shortcut: '5', label: 'ping', to: '/ping' },
]

function isInputFocused(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return target.isContentEditable
}

export function TuiShellLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const {
    sfxEnabled,
    toggleSfx,
    playSfx,
    vimMode,
    catsActive,
    dismissCats,
    muthurOpen,
    openMuthur,
    shellMinimized,
    toggleShellMinimized,
  } = useUi()

  // Global keyboard shortcuts: 1-5 to switch routes, j/k for Vim smooth scroll
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (muthurOpen) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isInputFocused(event.target) || isInputFocused(document.activeElement)) return

      const key = event.key

      // Route switch 1..5
      const matchedTab = TMUX_TABS.find((t) => t.shortcut === key)
      if (matchedTab) {
        event.preventDefault()
        if (pathname !== matchedTab.to) {
          playSfx('tab')
          void navigate({ to: matchedTab.to })
        }
        return
      }

      // Vim-style smooth vertical scroll
      if (key === 'j') {
        event.preventDefault()
        window.scrollBy({ top: 140, behavior: 'smooth' })
        return
      }

      if (key === 'k') {
        event.preventDefault()
        window.scrollBy({ top: -140, behavior: 'smooth' })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, pathname, playSfx, muthurOpen])

  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')

  return (
    <div
      className={`flex min-h-screen flex-col ${
        shellMinimized ? 'pb-14' : 'pb-[calc(max(20vh,180px)+3.5rem)]'
      }`}
    >
      {/* Top TUI Header Bar */}
      <header className="sticky top-0 z-20 border-b border-surface0 bg-crust/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Session Prompt */}
          <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs">
            <Link
              to="/"
              onClick={() => playSfx('tab')}
              className="flex items-center gap-2 text-text transition hover:text-amber"
            >
              <span className="flex h-6 w-6 items-center justify-center border border-amber/50 bg-amber/10 text-amber">
                <Terminal className="h-3.5 w-3.5" />
              </span>
              <span className="font-semibold tracking-tight">
                rodrigo<span className="text-overlay1">@</span>
                <span className="text-phosphor">hal9000</span>
              </span>
            </Link>
            <span className="hidden text-overlay0 sm:inline">:</span>
            <span className="hidden truncate text-cyan sm:inline">
              ~{normalizedPath === '/' ? '' : normalizedPath}
            </span>
          </div>

          {/* Center: Compact Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {TMUX_TABS.map((tab) => {
              const active = normalizedPath === tab.to
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  onClick={() => playSfx('tab')}
                  className={`border px-2.5 py-1 font-mono text-xs transition ${
                    active
                      ? 'border-amber/70 bg-amber/12 text-amber'
                      : 'border-transparent text-subtext0 hover:border-surface0 hover:bg-panel hover:text-text'
                  }`}
                >
                  <span className="mr-1 text-overlay1">{tab.shortcut}:</span>
                  {tab.label}
                </Link>
              )
            })}
          </nav>

          {/* Right: Controls (SFX toggle + active cats dismiss + /admin) */}
          <div className="flex items-center gap-2 font-mono text-[11px]">
            {catsActive && (
              <button
                type="button"
                onClick={() => {
                  playSfx('click')
                  dismissCats()
                }}
                title="Dispensar gatos do shell"
                className="flex cursor-pointer items-center gap-1 border border-mauve/50 bg-mauve/10 px-2 py-1 text-mauve transition hover:bg-mauve/20"
              >
                <Cat className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CATS:4</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxEnabled}
              title="Alternar feedback sonoro mecânico (Web Audio API)"
              className={`flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 transition ${
                sfxEnabled
                  ? 'border-phosphor/60 bg-phosphor/10 text-phosphor'
                  : 'border-surface0 bg-panel text-subtext0 hover:border-surface1 hover:text-text'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>SFX:{sfxEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={openMuthur}
              title="Inspecionar /admin (MU-TH-UR 6000)"
              className="hidden cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-1 text-overlay1 transition hover:border-phosphor/50 hover:text-phosphor sm:flex"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>/admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      {/* Docked Full-Width Bottom Interactive Shell (100% width, 20% height) */}
      <InteractiveShell />

      {/* Cats Easter Egg (patrols directly above/over the docked shell) */}
      <CatsParade />

      {/* MU-TH-UR 6000 Fullscreen Overlay */}
      <MuthurOverlay />

      {/* Fixed Bottom Tmux / Lualine Status Bar (full-bleed edge-to-edge) */}
      <footer
        aria-label="Tmux status bar"
        className="fixed inset-x-0 bottom-0 z-40 w-full border-t border-surface0 bg-crust/98 font-mono text-[11px] backdrop-blur-md"
      >
        <div className="flex h-9 w-full items-stretch justify-between overflow-x-auto">
          {/* Far Left: Vim Mode + Git Branch */}
          <div className="flex shrink-0 items-stretch">
            <div
              className={`flex items-center px-3 font-bold tracking-wider ${
                vimMode === 'INSERT'
                  ? 'bg-amber text-crust'
                  : 'bg-phosphor text-crust'
              }`}
            >
              {vimMode}
            </div>
            <div className="flex items-center gap-1.5 border-r border-surface0 bg-panel px-3 text-cyan">
              <GitBranch className="h-3 w-3" />
              <span>main</span>
            </div>
          </div>

          {/* Center: Numbered Tmux Tabs */}
          <nav
            aria-label="Tmux window tabs"
            className="flex flex-1 items-center gap-1 overflow-x-auto px-2 sm:justify-center"
          >
            {TMUX_TABS.map((tab) => {
              const active = normalizedPath === tab.to
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  onClick={() => playSfx('tab')}
                  className={`shrink-0 px-2 py-1 transition ${
                    active
                      ? 'bg-amber/20 font-semibold text-amber'
                      : 'text-subtext0 hover:bg-panel hover:text-text'
                  }`}
                >
                  [{tab.index}:{tab.label}]
                  {active ? '*' : ''}
                </Link>
              )
            })}
          </nav>

          {/* Far Right: Shell Toggle + Vim Keybind Hints */}
          <div className="flex shrink-0 items-stretch border-l border-surface0 bg-mantle">
            <button
              type="button"
              onClick={toggleShellMinimized}
              title={shellMinimized ? 'Restaurar terminal zsh' : 'Minimizar terminal zsh'}
              className={`flex cursor-pointer items-center gap-1 border-r border-surface0 px-2.5 text-[11px] transition ${
                shellMinimized
                  ? 'bg-amber/15 font-semibold text-amber hover:bg-amber hover:text-crust'
                  : 'text-subtext0 hover:bg-panel hover:text-text'
              }`}
            >
              {shellMinimized ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              <span>zsh</span>
            </button>

            <div className="hidden items-center gap-3 px-3 text-overlay1 lg:flex">
              <span>
                <kbd className="text-text">1-5</kbd> tabs
              </span>
              <span>
                <kbd className="text-text">j/k</kbd> scroll
              </span>
              <span className="text-phosphor">rodrigo.is-a.dev</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
