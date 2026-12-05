import { useMemo, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  Activity,
  AlertTriangle,
  Award,
  Cat,
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Instagram,
  KeyRound,
  Lock,
  Monitor,
  Palette,
  RotateCcw,
  Share2,
  ShieldAlert,
  Skull,
  Timer,
  Volume2,
} from 'lucide-react'
import { useUi, type ThemePalette } from '~/context/ui-context'
import {
  buildBreachShareText,
  buildFacebookShareUrl,
  buildHackerCertificateSvg,
  buildInstagramCaption,
  buildTwitterShareUrl,
  svgStringToPngBlob,
} from '~/lib/certificate'
import {
  formatElapsedTimer,
  getBreachRank,
  type AuditStage,
  type AuditTrailEvent,
} from '~/lib/ctf'
import type { CatVoice } from '~/lib/sfx'

export const Route = createFileRoute('/admin')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [5:admin] MUTHUR#' }],
  }),
  component: AdminRootConsolePage,
})

const PALETTE_OPTIONS: Array<{
  id: ThemePalette
  name: string
  desc: string
  swatches: [string, string, string, string]
}> = [
  {
    id: 'mocha',
    name: 'Catppuccin Mocha',
    desc: 'Padrão OLED âmbar + fósforo',
    swatches: ['#11111b', '#fab387', '#a6e3a1', '#89b4fa'],
  },
  {
    id: 'phosphor',
    name: 'MU-TH-UR Phosphor',
    desc: 'Terminal CRT monocromático verde',
    swatches: ['#030b05', '#39ff7a', '#7dffaa', '#57e389'],
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox Amber',
    desc: 'Contraste retrô quente',
    swatches: ['#1d2021', '#fe8019', '#b8bb26', '#83a598'],
  },
  {
    id: 'tokyo',
    name: 'Tokyo Night',
    desc: 'Índigo profundo e ciano elétrico',
    swatches: ['#0f111a', '#ff9e64', '#9ece6a', '#7aa2f7'],
  },
]

const CAT_SOUNDBOARD: Array<{ voice: CatVoice; name: string; label: string; accent: string }> = [
  { voice: 'loro', name: 'Lôro', label: 'mrrrow~ (barítono)', accent: 'border-amber/60 text-amber' },
  { voice: 'loki', name: 'Loki', label: 'prrp-miau! (trinado)', accent: 'border-cyan/60 text-cyan' },
  {
    voice: 'efigenia',
    name: 'Efigênia',
    label: 'miaaau~ (contralto)',
    accent: 'border-phosphor/60 text-phosphor',
  },
  { voice: 'margo', name: 'Margô', label: 'mew! ♪ (agudo)', accent: 'border-mauve/60 text-mauve' },
]

const AUDIT_STAGE_STYLE: Record<AuditStage, string> = {
  RECON: 'border-cyan/50 bg-cyan/10 text-cyan',
  DECODE: 'border-phosphor/50 bg-phosphor/10 text-phosphor',
  LEVEL: 'border-amber/60 bg-amber/15 text-amber',
  DNS: 'border-mauve/50 bg-mauve/10 text-mauve',
  AUTH: 'border-red/50 bg-red/10 text-red',
  BREACH: 'border-red bg-red/20 text-red font-bold',
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function AdminRootConsolePage() {
  const navigate = useNavigate()
  const {
    securityLevel,
    breachDurationMs,
    challengeHash,
    level1StartedAt,
    auditTrail,
    openMuthur,
    resetCtf,
    playSfx,
    playCatMeow,
    catsActive,
    setCatsActive,
    adminPrefs,
    updateAdminPrefs,
    resetAdminPrefs,
  } = useUi()

  const [shareStatus, setShareStatus] = useState<string | null>(null)
  const [copiedShareText, setCopiedShareText] = useState(false)

  const rank = useMemo(() => getBreachRank(breachDurationMs), [breachDurationMs])

  const certificateSvg = useMemo(
    () =>
      buildHackerCertificateSvg({
        hackerName: adminPrefs.hackerName,
        breachDurationMs,
        challengeHash,
      }),
    [adminPrefs.hackerName, breachDurationMs, challengeHash],
  )

  const certificateDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(certificateSvg)}`,
    [certificateSvg],
  )

  const shareText = useMemo(
    () => buildBreachShareText(adminPrefs.hackerName, breachDurationMs),
    [adminPrefs.hackerName, breachDurationMs],
  )

  const twitterShareUrl = useMemo(
    () => buildTwitterShareUrl(adminPrefs.hackerName, breachDurationMs),
    [adminPrefs.hackerName, breachDurationMs],
  )

  const facebookShareUrl = useMemo(
    () => buildFacebookShareUrl(adminPrefs.hackerName, breachDurationMs),
    [adminPrefs.hackerName, breachDurationMs],
  )

  const instagramCaption = useMemo(
    () => buildInstagramCaption(adminPrefs.hackerName, breachDurationMs),
    [adminPrefs.hackerName, breachDurationMs],
  )

  const displayTrail: AuditTrailEvent[] = useMemo(() => {
    if (auditTrail.length > 0) return auditTrail
    const baseTime = level1StartedAt ?? Date.now()
    return [
      {
        id: 'fallback-1',
        timestamp: baseTime,
        stage: 'LEVEL',
        command: 'echo "<b64>" | base64 -d (3/3)',
        detail: 'Security Level 1 desbloqueado — cronômetro iniciado',
      },
      {
        id: 'fallback-2',
        timestamp: baseTime + Math.floor((breachDurationMs ?? 0) * 0.6),
        stage: 'DNS',
        command: 'dig _cf.rodrigo.is-a.dev',
        detail: `x-token-hint capturado (sha256=${(challengeHash ?? 'verified').slice(0, 12)}...)`,
      },
      {
        id: 'fallback-3',
        timestamp: baseTime + (breachDurationMs ?? 0),
        stage: 'BREACH',
        command: 'sudo su -> MUTHUR#',
        detail: 'Autenticação SHA-256 confirmada — privilégios ROOT liberados',
      },
    ]
  }, [auditTrail, level1StartedAt, breachDurationMs, challengeHash])

  const trailAnchorTs = displayTrail[0]?.timestamp ?? level1StartedAt ?? 0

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
          Acesso restrito ao console /admin (MU-TH-UR 6000)
        </h1>
        <p className="mt-2 font-sans text-xs leading-relaxed text-subtext0 sm:text-sm">
          Esta página exige privilégios root <code className="text-amber">MUTHUR#</code>. Abra os
          logs do sistema digitando <code className="text-phosphor">admin</code> no terminal abaixo,
          decodifique as pistas e conclua a escalação de privilégios.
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

  const showTempStatus = (msg: string) => {
    setShareStatus(msg)
    window.setTimeout(() => {
      setShareStatus((prev) => (prev === msg ? null : prev))
    }, 4200)
  }

  const getCertificateSlug = () =>
    (adminPrefs.hackerName.trim() || 'operator').toLowerCase().replace(/[^a-z0-9-_]+/g, '-')

  const handleDownloadSvg = () => {
    playSfx('success')
    const blob = new Blob([certificateSvg], { type: 'image/svg+xml;charset=utf-8' })
    triggerBlobDownload(blob, `muthur-breach-certificate-${getCertificateSlug()}.svg`)
    showTempStatus('Certificado SVG baixado!')
  }

  const handleDownloadPng = async () => {
    playSfx('command')
    const pngBlob = await svgStringToPngBlob(certificateSvg, 2)
    if (!pngBlob) {
      playSfx('error')
      showTempStatus('Falha ao renderizar PNG — tente baixar o SVG.')
      return
    }
    playSfx('success')
    triggerBlobDownload(pngBlob, `muthur-breach-certificate-${getCertificateSlug()}.png`)
    showTempStatus('Certificado PNG (1760x1000) baixado!')
  }

  const handleCopyShareText = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      playSfx('success')
      setCopiedShareText(true)
      window.setTimeout(() => setCopiedShareText(false), 2000)
    } catch {
      playSfx('error')
    }
  }

  const handleInstagramShare = async () => {
    playSfx('command')
    const pngBlob = await svgStringToPngBlob(certificateSvg, 2)
    const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean }

    // Mobile: invoke native share sheet with PNG image so user can pick Instagram Stories/Feed directly
    if (pngBlob && typeof nav.share === 'function') {
      const certFile = new File([pngBlob], `muthur-certificate-${getCertificateSlug()}.png`, {
        type: 'image/png',
      })
      const payload: ShareData = {
        title: 'Certificado de Invasão — MU-TH-UR 6000',
        text: instagramCaption,
        files: [certFile],
      }
      if (typeof nav.canShare === 'function' && nav.canShare(payload)) {
        try {
          await nav.share(payload)
          playSfx('success')
          showTempStatus('PNG enviado para o compartilhamento nativo (escolha Instagram)!')
          return
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return
        }
      }
    }

    // Desktop fallback: download PNG + copy Instagram caption with hashtags
    if (pngBlob) {
      triggerBlobDownload(pngBlob, `muthur-instagram-${getCertificateSlug()}.png`)
    }
    try {
      await navigator.clipboard.writeText(instagramCaption)
    } catch {
      // ignore clipboard restriction
    }
    playSfx('success')
    showTempStatus(
      'Instagram: PNG baixado + legenda com hashtags copiada! Publique no Feed ou Stories.',
    )
  }

  const handleNativeShare = async () => {
    playSfx('command')
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean
    }

    if (typeof nav.share === 'function') {
      try {
        const pngBlob = await svgStringToPngBlob(certificateSvg, 2)
        if (pngBlob) {
          const certFile = new File([pngBlob], 'muthur-hacker-certificate.png', {
            type: 'image/png',
          })
          const filePayload: ShareData = {
            title: 'Certificado de Invasão — MU-TH-UR 6000 (rodrigo.is-a.dev)',
            text: shareText,
            files: [certFile],
          }
          if (typeof nav.canShare === 'function' && nav.canShare(filePayload)) {
            await nav.share(filePayload)
            playSfx('success')
            showTempStatus('Certificado compartilhado via Web Share API!')
            return
          }
        }

        await nav.share({
          title: 'Certificado de Invasão — MU-TH-UR 6000 (rodrigo.is-a.dev)',
          text: shareText,
          url: 'https://rodrigo.is-a.dev',
        })
        playSfx('success')
        showTempStatus('Placar compartilhado via Web Share API!')
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
      }
    }

    await handleCopyShareText()
    showTempStatus(
      'Web Share API indisponível neste browser — texto copiado (use X, Facebook ou Instagram acima)!',
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 border-red/50 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest text-red uppercase">
            <Skull className="h-4 w-4" />
            <span>[5:admin] // MU-TH-UR 6000 ROOT OVERRIDE CONSOLE</span>
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            Console Root — Certificado de Invasão &amp; Controles do Sistema
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Privilégios <code className="text-red">MUTHUR#</code> liberados. Personalize seu
            certificado hacker, compartilhe nas redes sociais, audite cada etapa da invasão e
            controle temas, CRT e a patrulha felina.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={openMuthur}
            className="flex cursor-pointer items-center gap-1.5 border border-red/70 bg-red/15 px-3 py-2 text-red transition hover:bg-red hover:text-crust"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>BREACH OVERLAY</span>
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

      {/* Breach Scoreboard Strip */}
      <section aria-label="Placar de invasão" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <Timer className="h-4 w-4 text-amber" />
            <span>TEMPO DE INVASÃO</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-amber tabular-nums">
            {breachDurationMs !== null ? formatElapsedTimer(breachDurationMs) : '00:00.0'}
          </div>
          <div className="mt-1 text-[11px] text-subtext0">Security Level 1 &rarr; MUTHUR# Root</div>
        </div>

        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <Award className="h-4 w-4 text-phosphor" />
            <span>RANK DE OPERADOR</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold" style={{ color: rank.color }}>
              {rank.grade}
            </span>
            <span className="text-xs font-semibold text-text">{rank.title}</span>
          </div>
          <div className="mt-1 text-[11px] text-subtext0">Baseado na velocidade de escalação</div>
        </div>

        <div className="tmux-pane p-4 font-mono">
          <div className="flex items-center gap-2 text-[11px] text-overlay1">
            <KeyRound className="h-4 w-4 text-cyan" />
            <span>PROVA SHA-256 SALTED</span>
          </div>
          <div className="mt-2 truncate text-xs font-semibold text-phosphor">
            {challengeHash ?? 'verified-session'}
          </div>
          <div className="mt-1 text-[11px] text-subtext0">Zero plaintext salvo no cliente</div>
        </div>
      </section>

      {/* Hacker Certificate SVG + Social Sharing */}
      <section aria-label="Certificado Hacker SVG" className="tmux-pane overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 bg-mantle px-4 py-3 font-mono text-xs">
          <span className="flex items-center gap-2 font-bold text-amber">
            <Award className="h-4 w-4" />
            HACKER_CERTIFICATE.SVG // COMPARTILHAR INVASÃO
          </span>
          <span className="text-[11px] text-overlay1">VECTOR 880x500 + PNG 2X</span>
        </div>

        <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-12">
          {/* Live SVG Preview */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden border border-surface0 bg-crust p-2">
              <img
                src={certificateDataUri}
                alt={`Certificado de invasão de ${adminPrefs.hackerName || 'Anonymous Operator'}`}
                className="h-auto w-full"
              />
            </div>
          </div>

          {/* Operator Name + Social Share Buttons */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="hacker-name-input"
                  className="mb-1.5 block font-mono text-xs text-subtext0"
                >
                  SEU NOME OU HANDLE NO CERTIFICADO
                </label>
                <input
                  id="hacker-name-input"
                  type="text"
                  maxLength={32}
                  value={adminPrefs.hackerName}
                  onChange={(e) => updateAdminPrefs({ hackerName: e.target.value })}
                  placeholder="Ex: @seu_handle ou Seu Nome"
                  className="w-full border border-surface0 bg-crust px-3 py-2 font-mono text-sm text-phosphor placeholder:text-overlay0 focus:border-amber focus:outline-none"
                />
              </div>

              <div className="border border-surface0 bg-crust p-3 font-mono text-[11px] leading-relaxed text-subtext1">
                <div className="mb-1.5 text-[10px] tracking-wider text-overlay1 uppercase">
                  PREVIEW DO TEXTO DE COMPARTILHAMENTO
                </div>
                <pre className="whitespace-pre-wrap break-words font-sans text-xs text-text">
                  {shareText}
                </pre>
              </div>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              {/* Direct Social Network Share Row: X / Twitter, Facebook, Instagram */}
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={twitterShareUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() => playSfx('command')}
                  className="flex items-center justify-center gap-1.5 border border-cyan/60 bg-cyan/10 px-2.5 py-2 text-[11px] font-bold text-cyan transition hover:bg-cyan hover:text-crust"
                >
                  <span>X / Twitter</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <a
                  href={facebookShareUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() => playSfx('command')}
                  className="flex items-center justify-center gap-1.5 border border-cyan/60 bg-panel px-2.5 py-2 text-[11px] font-bold text-text transition hover:border-cyan hover:bg-cyan hover:text-crust"
                >
                  <span>Facebook</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={() => void handleInstagramShare()}
                  title="Compartilha o PNG no mobile ou baixa PNG + copia legenda com hashtags no desktop"
                  className="flex cursor-pointer items-center justify-center gap-1.5 border border-mauve/70 bg-mauve/12 px-2.5 py-2 text-[11px] font-bold text-mauve transition hover:bg-mauve hover:text-crust"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>Instagram</span>
                </button>
              </div>

              {/* Native Web Share API */}
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="flex w-full cursor-pointer items-center justify-center gap-2 border border-phosphor bg-phosphor/15 px-4 py-2 font-bold text-phosphor transition hover:bg-phosphor hover:text-crust"
              >
                <Share2 className="h-4 w-4" />
                <span>COMPARTILHAR NATIVO (SHARE API)</span>
              </button>

              {/* Export Assets Row */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => void handleDownloadPng()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 border border-amber/60 bg-amber/10 px-2.5 py-1.5 text-[11px] text-amber transition hover:bg-amber hover:text-crust"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>PNG 2x</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="flex cursor-pointer items-center justify-center gap-1.5 border border-surface0 bg-panel px-2.5 py-1.5 text-[11px] text-subtext1 transition hover:border-cyan hover:text-cyan"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>SVG</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyShareText()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 border border-surface0 bg-panel px-2.5 py-1.5 text-[11px] text-subtext1 transition hover:border-text hover:text-text"
                >
                  {copiedShareText ? (
                    <Check className="h-3.5 w-3.5 text-phosphor" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedShareText ? 'OK' : 'TEXTO'}</span>
                </button>
              </div>

              {shareStatus && (
                <div className="border border-phosphor/40 bg-phosphor/10 px-3 py-1.5 text-[11px] text-phosphor">
                  [OK] {shareStatus}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Forensic Audit Trail / Intrusion Timeline */}
      <section aria-label="Audit Trail da Invasão" className="tmux-pane overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 bg-mantle px-4 py-3 font-mono text-xs">
          <span className="flex items-center gap-2 font-bold text-red">
            <Activity className="h-4 w-4" />
            FORENSIC_AUDIT_TRAIL // TIMELINE DA INVASÃO ({displayTrail.length} EVENTOS)
          </span>
          <span className="text-[11px] text-overlay1">/var/log/muthur-breach.audit</span>
        </div>

        <div className="divide-y divide-surface0 font-mono text-xs">
          {displayTrail.map((ev, idx) => {
            const deltaMs = Math.max(0, ev.timestamp - trailAnchorTs)
            const clockStr = new Date(ev.timestamp).toLocaleTimeString('pt-BR', {
              hour12: false,
            })
            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-2 px-4 py-2.5 transition hover:bg-mantle/60 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <span className="w-6 text-[10px] text-overlay1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`border px-1.5 py-0.5 text-[10px] tracking-wider ${AUDIT_STAGE_STYLE[ev.stage]}`}
                  >
                    {ev.stage}
                  </span>
                  <code className="text-amber">{ev.command}</code>
                  <span className="font-sans text-xs text-subtext1">— {ev.detail}</span>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-[11px] tabular-nums">
                  <span className="text-cyan">+{formatElapsedTimer(deltaMs)}</span>
                  <span className="text-overlay1">{clockStr}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Theme, Visual Overrides & Feline Patrol Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Theme Palette + Visual Mode Controls */}
        <section aria-label="Paleta e efeitos visuais" className="tmux-pane p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between border-b border-surface0 pb-2.5 font-mono text-xs">
            <span className="flex items-center gap-2 text-cyan">
              <Palette className="h-4 w-4" />
              VISUAL_OVERRIDES // TEMA &amp; CRT
            </span>
            <button
              type="button"
              onClick={resetAdminPrefs}
              className="cursor-pointer text-[10px] text-overlay1 transition hover:text-amber"
            >
              [restaurar padrão]
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PALETTE_OPTIONS.map((opt) => {
              const active = adminPrefs.themePalette === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playSfx('tab')
                    updateAdminPrefs({ themePalette: opt.id })
                  }}
                  className={`cursor-pointer border p-3 text-left font-mono transition ${
                    active
                      ? 'border-amber bg-amber/12'
                      : 'border-surface0 bg-crust hover:border-surface1'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-text">{opt.name}</span>
                    <span className="flex gap-1">
                      {opt.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 border border-surface1/60"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </div>
                  <div className="mt-1 font-sans text-[11px] text-subtext0">{opt.desc}</div>
                </button>
              )
            })}
          </div>

          <div className="mt-4 space-y-2.5 border-t border-surface0 pt-4 font-mono text-xs">
            <label className="flex cursor-pointer items-center justify-between border border-surface0 bg-crust px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-text">
                <Monitor className="h-4 w-4 text-phosphor" />
                <span>Scanlines CRT Globais</span>
              </span>
              <input
                type="checkbox"
                checked={adminPrefs.crtScanlines}
                onChange={(e) => {
                  playSfx('click')
                  updateAdminPrefs({ crtScanlines: e.target.checked })
                }}
                className="h-4 w-4 accent-[#a6e3a1]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between border border-surface0 bg-crust px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-text">
                <ShieldAlert className="h-4 w-4 text-red" />
                <span>Atmosfera Visual &quot;System Hacked&quot;</span>
              </span>
              <input
                type="checkbox"
                checked={adminPrefs.showBreachedAtmosphere}
                onChange={(e) => {
                  playSfx('click')
                  updateAdminPrefs({ showBreachedAtmosphere: e.target.checked })
                }}
                className="h-4 w-4 accent-[#f38ba8]"
              />
            </label>
          </div>
        </section>

        {/* Feline Patrol & Meow Soundboard */}
        <section aria-label="Controle da patrulha felina" className="tmux-pane p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between border-b border-surface0 pb-2.5 font-mono text-xs">
            <span className="flex items-center gap-2 text-mauve">
              <Cat className="h-4 w-4" />
              FELINE_PATROL_DAEMON // GATOS &amp; MIADOS
            </span>
            <button
              type="button"
              onClick={() => {
                playSfx('tab')
                setCatsActive(!catsActive)
              }}
              className={`cursor-pointer border px-2.5 py-0.5 text-[11px] font-bold transition ${
                catsActive
                  ? 'border-phosphor bg-phosphor/15 text-phosphor'
                  : 'border-surface0 bg-panel text-subtext0 hover:border-amber hover:text-amber'
              }`}
            >
              {catsActive ? 'PATROL: ON' : 'PATROL: OFF'}
            </button>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* Speed Slider */}
            <div className="border border-surface0 bg-crust p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-subtext0">VELOCIDADE DA PATRULHA</span>
                <span className="font-bold text-amber">{adminPrefs.catSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={adminPrefs.catSpeed}
                onChange={(e) => updateAdminPrefs({ catSpeed: Number(e.target.value) })}
                className="w-full accent-[#fab387]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-overlay1">
                <span>0.5x soneca</span>
                <span>1.0x normal</span>
                <span>2.5x zoomies</span>
              </div>
            </div>

            {/* Clone Multiplier */}
            <div className="border border-surface0 bg-crust p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-subtext0">QUANTIDADE DE GATOS</span>
                <span className="font-bold text-cyan">{adminPrefs.catMultiplier * 4} agentes</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => {
                      playSfx('click')
                      updateAdminPrefs({ catMultiplier: mult })
                      if (!catsActive) setCatsActive(true)
                    }}
                    className={`cursor-pointer border py-1.5 text-center transition ${
                      adminPrefs.catMultiplier === mult
                        ? 'border-cyan bg-cyan/15 font-bold text-cyan'
                        : 'border-surface0 bg-panel text-subtext0 hover:border-surface1 hover:text-text'
                    }`}
                  >
                    {mult * 4} gatos ({mult}x)
                  </button>
                ))}
              </div>
            </div>

            {/* Meow Soundboard */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] text-overlay1">
                <Volume2 className="h-3.5 w-3.5 text-amber" />
                <span>SOUNDBOARD DE MIADOS (WEB AUDIO API)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CAT_SOUNDBOARD.map((cat) => (
                  <button
                    key={cat.voice}
                    type="button"
                    onClick={() => playCatMeow(cat.voice)}
                    className={`cursor-pointer border bg-crust px-3 py-2 text-left transition hover:bg-panel ${cat.accent}`}
                  >
                    <div className="font-bold">{cat.name}</div>
                    <div className="text-[10px] text-subtext0">{cat.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
