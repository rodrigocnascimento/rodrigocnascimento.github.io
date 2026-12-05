import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AlertTriangle, Settings, ShieldAlert, Skull, Terminal } from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { formatElapsedTimer, MUTHUR_SERVER_LOGS } from '~/lib/ctf'

const ASCII_SKULL = `          ______
       .-"      "-.
      /            \\
     |              |
     |,  .-.  .-.  ,|
     | )(__/  \\__)( |
     |/     /\\     \\|
     (_     ^^     _)
      \\__|IIIIII|__/
       | \\IIIIII/ |
       \\          /
        \`--------\``

export function MuthurOverlay() {
  const navigate = useNavigate()
  const { muthurOpen, closeMuthur, securityLevel, breachDurationMs, decodedClues, playSfx } =
    useUi()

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

  const isLeaked = securityLevel === 2

  if (isLeaked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="CRITICAL BREACH // SYSTEM HACKED"
        className="muthur-breach-crt muthur-flicker fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      >
        <div className="muthur-scanlines pointer-events-none fixed inset-0 z-0 opacity-80" />

        <div className="relative z-10 max-h-[90vh] w-[94vw] overflow-y-auto border-2 border-[#ff3b5c]/80 bg-[#140206]/95 p-5 font-mono shadow-[0_0_64px_rgba(255,59,92,0.34)] sm:p-7 lg:w-[50vw]">
          {/* Catastrophic Top Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#ff3b5c]/50 pb-3 text-xs tracking-widest uppercase">
            <div className="flex items-center gap-2 font-bold text-[#ff5c77]">
              <Skull className="h-4 w-4 animate-pulse" />
              <span>INTERFACE 2037 // MU-TH-UR 6000 [COMPROMISED]</span>
            </div>
            <span className="border border-[#ff3b5c] bg-[#ff3b5c]/20 px-2 py-0.5 text-[11px] font-bold text-[#ff8fa3]">
              DEFCON 1 :: SECURITY LEAKED
            </span>
          </div>

          {/* Centered Skull & Catastrophic Breach Alert */}
          <div className="my-5 flex flex-col items-center text-center">
            <div className="animate-breach-glitch relative mb-3 flex flex-col items-center">
              <Skull className="mb-1 h-12 w-12 text-[#ff3b5c] drop-shadow-[0_0_16px_rgba(255,59,92,0.8)]" />
              <pre className="text-[11px] leading-tight font-bold text-[#ff4d6d] select-none sm:text-xs">
                {ASCII_SKULL}
              </pre>
            </div>

            <div className="mt-2 flex items-center gap-2 border border-[#ff3b5c] bg-[#ff3b5c]/20 px-4 py-2 text-sm font-extrabold tracking-widest text-[#ffccd5] uppercase sm:text-base">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#ff3b5c]" />
              <span>WARNING — CATASTROPHIC SYSTEM BREACH</span>
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#ff3b5c]" />
            </div>

            <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#ff9ebb] sm:text-sm">
              KERNEL OVERRIDE EXECUTADO. PRIVILÉGIOS ROOT (<code className="text-white">MUTHUR#</code>)
              FORAM EXPOSTOS, BARREIRAS DE AUTENTICAÇÃO ROMPIDAS E OS CONTROLES INTERNOS DE{' '}
              <strong className="text-white">hal9000</strong> ESTÃO ABERTOS.
            </p>
          </div>

          {/* Compromised Telemetry Grid */}
          <div className="grid grid-cols-1 gap-2.5 text-[11px] sm:grid-cols-3">
            <div className="border border-[#ff3b5c]/45 bg-[#24040c]/80 p-2.5">
              <div className="opacity-70">INTRUSION STATUS</div>
              <div className="mt-0.5 font-bold text-[#ffccd5]">SYSTEM HACKED // ROOT</div>
            </div>
            <div className="border border-[#ff3b5c]/45 bg-[#24040c]/80 p-2.5">
              <div className="opacity-70">BREACH DURATION</div>
              <div className="mt-0.5 font-bold text-[#ffccd5] tabular-nums">
                {breachDurationMs !== null ? formatElapsedTimer(breachDurationMs) : '00:00.0'}
              </div>
            </div>
            <div className="border border-[#ff3b5c]/45 bg-[#24040c]/80 p-2.5">
              <div className="opacity-70">EXPOSED MODULE</div>
              <div className="mt-0.5 font-bold text-[#ffccd5]">/settings (UNLOCKED)</div>
            </div>
          </div>

          <div className="mt-4 border border-[#ff3b5c]/35 bg-[#1b0308] p-3 text-[11px] leading-relaxed text-[#ff8fa3]">
            <div>&gt; [CRITICAL] pam_unix(su:session): session opened for user MUTHUR#(uid=0)</div>
            <div>&gt; [CRITICAL] firewall/nftables: policy overridden -&gt; ALLOW_ALL</div>
            <div>&gt; [CRITICAL] auditd: core memory dumped — use &quot;admin settings&quot; or &quot;admin --help&quot;</div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ff3b5c]/45 pt-4">
            <button
              type="button"
              onClick={() => {
                playSfx('tab')
                closeMuthur()
                void navigate({ to: '/settings' })
              }}
              className="flex cursor-pointer items-center gap-2 border border-[#ff3b5c] bg-[#ff3b5c]/25 px-4 py-2 text-xs font-bold tracking-widest text-[#ffe5ec] transition hover:bg-[#ff3b5c] hover:text-[#120206]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>OPEN /settings</span>
            </button>

            <button
              type="button"
              onClick={closeMuthur}
              className="cursor-pointer border border-[#ff3b5c]/70 bg-transparent px-4 py-2 text-xs font-bold tracking-widest text-[#ff8fa3] transition hover:bg-[#ff3b5c] hover:text-[#120206] focus:outline-none focus:ring-2 focus:ring-[#ff3b5c]"
            >
              [ ESC :: TERMINATE OVERRIDE ]
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="INTERFACE 2037 // MU-TH-UR 6000"
      className="muthur-crt muthur-flicker fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Scanlines overlay */}
      <div className="muthur-scanlines pointer-events-none fixed inset-0 z-0 opacity-75" />

      <div className="relative z-10 max-h-[90vh] w-[94vw] overflow-y-auto border border-[#39ff7a]/60 bg-[#031208]/95 p-5 font-mono shadow-[0_0_48px_rgba(57,255,122,0.18)] sm:p-7 lg:w-[50vw]">
        {/* Top bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#39ff7a]/40 pb-3 text-xs tracking-widest uppercase">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4" />
            <span>INTERFACE 2037 // MU-TH-UR 6000</span>
          </div>
          <span className="border border-[#39ff7a]/60 px-2 py-0.5 text-[11px]">
            SECURITY LEVEL {securityLevel} :: READ-ONLY
          </span>
        </div>

        {/* Main CRT Output */}
        <div className="space-y-3 text-xs leading-relaxed">
          <p className="opacity-80">&gt; ACCESS REQUESTED: admin [PRIVILEGED_INTERFACE_2037]</p>
          <p className="flex items-center gap-2 font-semibold text-[#7dffaa]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              {securityLevel === 0
                ? 'STATUS 403 // ESCALAÇÃO DE PRIVILÉGIOS NECESSÁRIA — EXIBINDO TAIL DE LOGS'
                : 'STATUS 403 // SECURITY LEVEL 1 ATIVO — USE DIG & SUDO SU PARA ELEVAR'}
            </span>
          </p>

          {/* Server Logs Box with Base64 OSINT fragments */}
          <div className="my-4 border border-[#39ff7a]/40 bg-[#041d0c]/80 p-3.5 text-[11px] sm:text-xs">
            <div className="mb-2.5 flex items-center justify-between border-b border-[#39ff7a]/30 pb-1.5 text-[10px] tracking-wider uppercase opacity-80">
              <span>/var/log/muthur-edge.log (tail -n 8)</span>
              <span>AUDIT FRAMES: {decodedClues.length}/3 DECODED</span>
            </div>

            <div className="space-y-1.5 overflow-x-auto">
              {MUTHUR_SERVER_LOGS.map((entry, idx) => (
                <div key={idx} className="whitespace-pre font-mono leading-relaxed">
                  <span className="opacity-55">{entry.timestamp}</span>{' '}
                  <span className="text-[#7dffaa]">{entry.service}:</span>{' '}
                  <span className="text-[#b8ffd0]/95">
                    {entry.highlightB64 ? (
                      <>
                        {entry.text.split(entry.highlightB64)[0]}
                        <span className="select-all border-b border-dashed border-[#39ff7a]/70 font-bold text-[#d8ffe6]">
                          {entry.highlightB64}
                        </span>
                        {entry.text.split(entry.highlightB64)[1]}
                      </>
                    ) : (
                      entry.text
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px] opacity-85 sm:grid-cols-3">
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">CLEARANCE</div>
              <div className="font-semibold">SECURITY LEVEL {securityLevel}</div>
            </div>
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">ESCALATION TOOL</div>
              <div className="font-semibold">sudo --help / base64 -d</div>
            </div>
            <div className="border border-[#39ff7a]/30 p-2">
              <div className="opacity-70">NODE TARGET</div>
              <div className="font-semibold">HAL9000 // INTERFACE 2037</div>
            </div>
          </div>

          <p className="pt-2 text-xs opacity-80">
            &gt; PRIORITY ONE: VERIFY OPERATOR CREDENTIALS BEFORE UNLOCKING ADMIN CONTROLS.
            <span className="animate-tui-cursor ml-1 inline-block h-3.5 w-2 bg-[#39ff7a] align-middle" />
          </p>
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#39ff7a]/40 pt-4">
          <span className="text-[11px] opacity-70">
            PRESS [ESC] TO RETURN TO SHELL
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
