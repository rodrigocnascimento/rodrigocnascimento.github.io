import { useEffect } from 'react'
import { ShieldAlert, Terminal } from 'lucide-react'
import { useUi } from '~/context/ui-context'

export function MuthurOverlay() {
  const { muthurOpen, closeMuthur } = useUi()

  useEffect(() => {
    if (!muthurOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMuthur()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [muthurOpen, closeMuthur])

  if (!muthurOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="INTERFACE 2037 // MU-TH-UR 6000"
      className="muthur-crt muthur-flicker fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
    >
      {/* Scanlines overlay */}
      <div className="muthur-scanlines pointer-events-none fixed inset-0 z-0 opacity-75" />

      <div className="relative z-10 w-full max-w-3xl border border-[#39ff7a]/60 bg-[#031208]/90 p-5 font-mono shadow-[0_0_48px_rgba(57,255,122,0.18)] sm:p-8">
        {/* Top bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#39ff7a]/40 pb-3 text-xs tracking-widest uppercase">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4" />
            <span>INTERFACE 2037 // MU-TH-UR 6000</span>
          </div>
          <span className="border border-[#39ff7a]/60 px-2 py-0.5 text-[11px]">
            SPECIAL ORDER 937 :: READ-ONLY
          </span>
        </div>

        {/* Main CRT Output */}
        <div className="space-y-3 text-xs leading-relaxed sm:text-sm">
          <p className="opacity-80">&gt; ACCESS REQUESTED: /admin [PRIVILEGED_NODE_RUNTIME]</p>
          <p className="opacity-80">&gt; SCANNING HOST ENVIRONMENT... GITHUB PAGES STATIC EDGE</p>
          <p className="flex items-center gap-2 font-semibold text-[#7dffaa]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>STATUS 418 // NO SERVER RUNTIME DETECTED</span>
          </p>

          <div className="my-4 border border-[#39ff7a]/40 bg-[#041d0c]/70 p-4 text-xs sm:text-sm">
            <p className="mb-2 font-bold tracking-wider uppercase">
              [ MU-TH-UR 6000 DIAGNOSTIC REPORT ]
            </p>
            <p className="leading-relaxed text-[#7dffaa]/95">
              Acesso administrativo negado — não há runtime Node.js, banco de dados exposto,
              nem <code className="border border-[#39ff7a]/40 px-1">createServerFn</code> ativo
              neste domínio. <strong className="text-[#b8ffd0]">rodrigo.is-a.dev</strong> é
              compilado com TanStack Start + Nitro (<code className="border border-[#39ff7a]/40 px-1">preset: &apos;static&apos;</code>)
              e servido 100% como HTML/CSS/JS puros no GitHub Pages.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px] opacity-85 sm:grid-cols-3">
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">SURFACE AREA</div>
              <div className="font-semibold">ZERO SERVER PROCESS</div>
            </div>
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">ADMIN PLANE</div>
              <div className="font-semibold">TAILSCALE + HAL9000</div>
            </div>
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">SECRETS IN CLIENT</div>
              <div className="font-semibold">0 TOKENS FOUND</div>
            </div>
          </div>

          <p className="pt-2 text-xs opacity-80">
            &gt; PRIORITY ONE: INSURE RETURN OF STATIC ARTIFACTS. ALL OTHER CONSIDERATIONS SECONDARY.
            <span className="animate-tui-cursor ml-1 inline-block h-3.5 w-2 bg-[#39ff7a] align-middle" />
          </p>
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#39ff7a]/40 pt-4">
          <span className="text-[11px] opacity-70">
            PRESS [ESC] OR TRIGGER OVERRIDE TERMINATION
          </span>
          <button
            type="button"
            onClick={closeMuthur}
            className="cursor-pointer border border-[#39ff7a] bg-[#39ff7a]/15 px-4 py-2 text-xs font-bold tracking-widest text-[#9dffbe] transition hover:bg-[#39ff7a] hover:text-[#020a04] focus:outline-none focus:ring-2 focus:ring-[#39ff7a]"
          >
            [ ESC :: TERMINATE OVERRIDE ]
          </button>
        </div>
      </div>
    </div>
  )
}
