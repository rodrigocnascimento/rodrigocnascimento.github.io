import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  AlertTriangle,
  KeyRound,
  Lock,
  RotateCcw,
  Settings,
  ShieldAlert,
  Skull,
  Terminal,
  Timer,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { formatElapsedTimer } from '~/lib/ctf'

export const Route = createFileRoute('/settings')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [5:settings] MUTHUR#' }],
  }),
  component: SettingsPage,
})

function SettingsPage() {
  const navigate = useNavigate()
  const {
    securityLevel,
    breachDurationMs,
    challengeHash,
    openMuthur,
    resetCtf,
    playSfx,
  } = useUi()

  if (securityLevel < 2) {
    return (
      <div className="mx-auto my-8 max-w-2xl tmux-pane p-6 font-mono">
        <div className="mb-4 flex items-center justify-between border-b border-surface0 pb-3 text-xs text-red">
          <span className="flex items-center gap-2 font-bold">
            <Lock className="h-4 w-4" />
            HTTP 403 // CLEARANCE DENIED
          </span>
          <span>SECURITY LEVEL {securityLevel}</span>
        </div>

        <h1 className="text-lg font-bold text-text">
          Acesso restrito ao painel /settings (MU-TH-UR 6000)
        </h1>
        <p className="mt-2 font-sans text-xs leading-relaxed text-subtext0 sm:text-sm">
          Esta área exige escalação de privilégios para o shell <code className="text-amber">MUTHUR#</code>.
          Inspecione os logs do sistema via terminal inferior, decodifique as pistas e escale
          privilégios com <code className="text-phosphor">sudo su</code>.
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <Link
            to="/"
            onClick={() => playSfx('tab')}
            className="border border-amber/70 bg-amber/12 px-3 py-1.5 text-amber transition hover:bg-amber hover:text-crust"
          >
            cd ~ (boot)
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Compromised Settings Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 border-red/50 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest text-red uppercase">
            <Skull className="h-4 w-4" />
            <span>[5:settings] // MU-TH-UR 6000 ROOT OVERRIDE CONSOLE</span>
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            Sistema Comprometido — Painel de Configurações Root
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Você completou a trilha OSINT e obteve acesso <code className="text-red">MUTHUR#</code>.
            Este console está pronto para receber módulos de controle e customização do sistema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={openMuthur}
            className="flex cursor-pointer items-center gap-1.5 border border-red/70 bg-red/15 px-3 py-2 text-red transition hover:bg-red hover:text-crust"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>OPEN BREACH OVERLAY</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetCtf()
              void navigate({ to: '/' })
            }}
            className="flex cursor-pointer items-center gap-1.5 border border-surface0 bg-panel px-3 py-2 text-subtext1 transition hover:border-amber hover:text-amber"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>RESET CTF</span>
          </button>
        </div>
      </header>

      {/* Breach Audit Metrics */}
      <section aria-label="Auditoria de invasão" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <ShieldAlert className="h-4 w-4 text-red" />
            <span>SECURITY STATE</span>
          </div>
          <div className="mt-2 text-lg font-bold text-red">SECURITY LEAKED</div>
          <div className="mt-1 text-[11px] text-subtext0">UID 0 // MUTHUR# root shell</div>
        </div>

        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <Timer className="h-4 w-4 text-amber" />
            <span>BREACH TIME (LVL 1 &rarr; ROOT)</span>
          </div>
          <div className="mt-2 text-lg font-bold text-amber tabular-nums">
            {breachDurationMs !== null ? formatElapsedTimer(breachDurationMs) : '00:00.0'}
          </div>
          <div className="mt-1 text-[11px] text-subtext0">Persistido localmente em localStorage</div>
        </div>

        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <KeyRound className="h-4 w-4 text-phosphor" />
            <span>TOKEN SHA-256 DIGEST</span>
          </div>
          <div className="mt-2 truncate text-xs font-semibold text-phosphor">
            {challengeHash ?? 'verified-session'}
          </div>
          <div className="mt-1 text-[11px] text-subtext0">Salted via DiG headerId (zero plaintext)</div>
        </div>
      </section>

      {/* Modular Settings Scaffold */}
      <section aria-label="Módulos de configuração root" className="tmux-pane p-5">
        <div className="mb-3 flex items-center justify-between border-b border-surface0 pb-2.5 font-mono text-xs">
          <span className="flex items-center gap-2 text-red">
            <Settings className="h-4 w-4" />
            ROOT_SETTINGS_MODULES // STANDBY
          </span>
          <span className="text-[11px] text-overlay1">READY FOR EXTENSION</span>
        </div>

        <div className="flex items-start gap-3 border border-surface0 bg-crust p-4 font-mono text-xs text-subtext1">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
          <div className="space-y-1.5">
            <p className="text-text">
              Painel <span className="text-red">/settings</span> desbloqueado com sucesso pelo comando{' '}
              <span className="text-amber">admin settings</span>.
            </p>
            <p className="text-subtext0">
              Aguardando definição dos controles e experimentos avançados deste módulo (ex: temas
              CRT, overrides de áudio, editor de bandeira/CTF ou controles de telemetria).
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
