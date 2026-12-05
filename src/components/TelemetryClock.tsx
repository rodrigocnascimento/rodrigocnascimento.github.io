import { useEffect, useState } from 'react'
import { Activity, Coffee, Cpu, Keyboard, MapPin, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { PROFILE } from '~/lib/data'

function formatBelemTime(date: Date): { clock: string; dateStr: string } {
  const clock = new Intl.DateTimeFormat('pt-BR', {
    timeZone: PROFILE.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)

  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: PROFILE.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)

  return { clock, dateStr }
}

export function TelemetryPanel() {
  const { securityLevel, adminPrefs } = useUi()
  const isLeaked = securityLevel === 2 && adminPrefs.showBreachedAtmosphere

  // Deterministic SSR initial state to guarantee zero hydration mismatch
  const [timeDisplay, setTimeDisplay] = useState<{ clock: string; dateStr: string }>({
    clock: '--:--:--',
    dateStr: 'UTC-03:00',
  })

  useEffect(() => {
    const update = () => setTimeDisplay(formatBelemTime(new Date()))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <aside className="flex flex-col gap-4">
      {/* Identity Header Pane */}
      <div className="tmux-pane relative overflow-hidden p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between border-b border-surface0 pb-2.5 font-mono text-[11px]">
          {isLeaked ? (
            <span className="animate-breach-glitch flex items-center gap-2 font-semibold text-red">
              <span className="animate-telemetry-pulse inline-block h-2 w-2 rounded-full bg-red" />
              SYS.TELEMETRY // SECURITY LEAKED
            </span>
          ) : (
            <span className="flex items-center gap-2 text-phosphor">
              <span className="animate-telemetry-pulse inline-block h-2 w-2 rounded-full bg-phosphor" />
              SYS.TELEMETRY // LIVE
            </span>
          )}
          <span className={isLeaked ? 'text-red' : 'text-overlay1'}>
            NODE: {isLeaked ? 'MUTHUR-6000' : PROFILE.host}
          </span>
        </div>

        <div className="mb-4">
          <div className="font-mono text-xs tracking-widest text-amber uppercase">
            {PROFILE.domain}
          </div>
          <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {PROFILE.displayName}
          </h1>
          <p className="mt-1.5 font-mono text-xs text-cyan">
            {PROFILE.role}
          </p>
        </div>

        {/* Minimalist Technical SVG Telemetry Graph */}
        <div className="tmux-pane-deep mb-4 p-3">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-overlay1">
            <span>SIGNAL // ARCHITECTURE THROUGHPUT</span>
            <span className="text-phosphor">STATIC-FIRST 100%</span>
          </div>
          <svg
            viewBox="0 0 320 64"
            className="h-14 w-full"
            role="img"
            aria-label="Waveform telemetry"
          >
            <defs>
              <linearGradient id="phosphorFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a6e3a1" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#a6e3a1" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            <line x1="0" y1="16" x2="320" y2="16" stroke="#313244" strokeWidth="0.7" strokeDasharray="3 3" />
            <line x1="0" y1="32" x2="320" y2="32" stroke="#313244" strokeWidth="0.7" strokeDasharray="3 3" />
            <line x1="0" y1="48" x2="320" y2="48" stroke="#313244" strokeWidth="0.7" strokeDasharray="3 3" />
            {/* Fill area */}
            <path
              d="M0 44 L24 40 L44 46 L68 28 L92 34 L116 18 L142 26 L168 14 L194 30 L218 22 L244 12 L272 24 L296 16 L320 20 L320 64 L0 64 Z"
              fill="url(#phosphorFill)"
            />
            {/* Signal line */}
            <polyline
              fill="none"
              stroke="#a6e3a1"
              strokeWidth="1.6"
              points="0,44 24,40 44,46 68,28 92,34 116,18 142,26 168,14 194,30 218,22 244,12 272,24 296,16 320,20"
            />
            {/* Secondary Amber baseline */}
            <polyline
              fill="none"
              stroke="#fab387"
              strokeWidth="1"
              strokeDasharray="4 3"
              opacity="0.75"
              points="0,50 40,48 80,44 120,42 160,36 200,40 240,32 280,34 320,28"
            />
            {/* Highlight nodes */}
            <circle cx="168" cy="14" r="2.6" fill="#fab387" />
            <circle cx="244" cy="12" r="2.6" fill="#a6e3a1" />
            <circle cx="320" cy="20" r="2.6" fill="#89b4fa" />
          </svg>
        </div>

        {/* Core 4 Telemetry Cards */}
        <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          <div className="tmux-pane-deep flex items-start justify-between gap-3 p-3">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-overlay1 uppercase">
                <Activity className="h-3.5 w-3.5 text-phosphor" />
                UPTIME
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-phosphor phosphor-glow">
                {PROFILE.experience}
              </dd>
            </div>
            <span className="font-mono text-[10px] text-overlay0">SINCE 2006</span>
          </div>

          <div className="tmux-pane-deep flex items-start justify-between gap-3 p-3">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-overlay1 uppercase">
                <MapPin className="h-3.5 w-3.5 text-cyan" />
                COORDENADAS
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-text">
                {PROFILE.location}
              </dd>
              <div className="mt-1 font-mono text-[11px] text-cyan">
                {timeDisplay.dateStr} <span className="text-overlay1">//</span>{' '}
                <span className="font-semibold text-amber">{timeDisplay.clock}</span>{' '}
                <span className="text-[10px] text-overlay1">BRT</span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-overlay0">-03:00</span>
          </div>

          <div className="tmux-pane-deep flex items-start justify-between gap-3 p-3">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-overlay1 uppercase">
                <Coffee className="h-3.5 w-3.5 text-amber" />
                COMBUSTÍVEL
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-amber amber-glow">
                {PROFILE.fuel}
              </dd>
            </div>
            <span className="font-mono text-[10px] text-overlay0">BIALETTI</span>
          </div>

          <div className="tmux-pane-deep flex items-start justify-between gap-3 p-3">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-overlay1 uppercase">
                <Keyboard className="h-3.5 w-3.5 text-mauve" />
                INPUT
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-text">
                {PROFILE.inputDevice}
              </dd>
            </div>
            <span className="font-mono text-[10px] text-overlay0">SPLIT 54</span>
          </div>
        </dl>
      </div>

      {/* Runtime & Sovereign Status Strip */}
      <div className="tmux-pane p-4 font-mono text-xs">
        <div className="mb-2.5 flex items-center gap-2 text-[11px] text-subtext0">
          <Cpu className="h-3.5 w-3.5 text-cyan" />
          <span>BUILD &amp; RUNTIME MANIFEST</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between border-b border-surface0/70 pb-1">
            <span className="text-overlay1">ENGINE</span>
            <span className="text-text">TanStack Start + Nitro Static</span>
          </div>
          <div className="flex items-center justify-between border-b border-surface0/70 pb-1">
            <span className="text-overlay1">HOSTING</span>
            <span className="text-phosphor">GitHub Pages (.output/public)</span>
          </div>
          <div className="flex items-center justify-between border-b border-surface0/70 pb-1">
            <span className="text-overlay1">SERVER FN</span>
            <span className="text-amber">0 (100% Client-Side)</span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-overlay1">SECURITY</span>
            {isLeaked ? (
              <span className="flex items-center gap-1 font-semibold text-red">
                <ShieldAlert className="h-3.5 w-3.5" /> BREACHED // ROOT EXPOSED
              </span>
            ) : (
              <span className="flex items-center gap-1 text-cyan">
                <ShieldCheck className="h-3.5 w-3.5" /> Zero Secrets / Public APIs
              </span>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
