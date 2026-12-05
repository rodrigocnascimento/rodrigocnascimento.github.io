import { formatElapsedTimer, getBreachRank } from './ctf'

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export interface CertificateOptions {
  hackerName: string
  breachDurationMs: number | null
  challengeHash: string | null
  issuedDate?: string
}

export function buildHackerCertificateSvg(opts: CertificateOptions): string {
  const safeName = escapeXml((opts.hackerName.trim() || 'ANONYMOUS OPERATOR').slice(0, 32))
  const timeFormatted = formatElapsedTimer(opts.breachDurationMs ?? 0)
  const rank = getBreachRank(opts.breachDurationMs)
  const shortHash = escapeXml((opts.challengeHash ?? '0000000000000000').slice(0, 24))
  const issuedDate = escapeXml(
    opts.issuedDate ??
      new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
  )

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 500" width="880" height="500" role="img" aria-label="Certificado de Invasão MU-TH-UR 6000">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#11111b"/>
      <stop offset="55%" stop-color="#181825"/>
      <stop offset="100%" stop-color="#1f1119"/>
    </linearGradient>
    <linearGradient id="crimsonBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f38ba8"/>
      <stop offset="50%" stop-color="#fab387"/>
      <stop offset="100%" stop-color="#a6e3a1"/>
    </linearGradient>
    <pattern id="tuiGrid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#313244" stroke-width="0.7" opacity="0.45"/>
    </pattern>
  </defs>

  <!-- Base Canvas -->
  <rect width="880" height="500" fill="url(#bgGrad)"/>
  <rect width="880" height="500" fill="url(#tuiGrid)"/>

  <!-- Outer Frame -->
  <rect x="20" y="20" width="840" height="460" fill="#11111b" fill-opacity="0.78" stroke="#f38ba8" stroke-opacity="0.55" stroke-width="1.5"/>
  <rect x="28" y="28" width="824" height="444" fill="none" stroke="#313244" stroke-width="1"/>

  <!-- Top Accent Gradient Strip -->
  <rect x="20" y="20" width="840" height="4" fill="url(#crimsonBar)"/>

  <!-- Corner Brackets -->
  <path d="M20 48 L20 20 L48 20" fill="none" stroke="#f38ba8" stroke-width="3"/>
  <path d="M832 20 L860 20 L860 48" fill="none" stroke="#a6e3a1" stroke-width="3"/>
  <path d="M20 452 L20 480 L48 480" fill="none" stroke="#89b4fa" stroke-width="3"/>
  <path d="M832 480 L860 480 L860 452" fill="none" stroke="#fab387" stroke-width="3"/>

  <!-- Header Strip -->
  <rect x="29" y="29" width="822" height="42" fill="#181825"/>
  <line x1="29" y1="71" x2="851" y2="71" stroke="#313244" stroke-width="1"/>
  <text x="48" y="55" fill="#f38ba8" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="13" font-weight="700" letter-spacing="2">INTERFACE 2037 // MU-TH-UR 6000</text>
  <text x="832" y="55" text-anchor="end" fill="#a6e3a1" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1.5">SECURITY LEAKED :: UID 0</text>

  <!-- Minimalist Skull Seal Emblem (Right) -->
  <g transform="translate(712, 102)">
    <rect x="0" y="0" width="112" height="112" fill="#181825" stroke="#f38ba8" stroke-opacity="0.65" stroke-width="1.5"/>
    <rect x="8" y="8" width="96" height="96" fill="none" stroke="#313244" stroke-dasharray="4 3" stroke-width="1"/>
    <!-- Geometric Skull -->
    <path d="M32 52 C32 32 80 32 80 52 C80 62 74 68 70 72 L70 84 L42 84 L42 72 C38 68 32 62 32 52 Z" fill="none" stroke="#f38ba8" stroke-width="2.5"/>
    <circle cx="46" cy="54" r="5" fill="#f38ba8"/>
    <circle cx="66" cy="54" r="5" fill="#f38ba8"/>
    <path d="M56 62 L52 69 L60 69 Z" fill="#fab387"/>
    <line x1="49" y1="77" x2="49" y2="84" stroke="#f38ba8" stroke-width="2"/>
    <line x1="56" y1="77" x2="56" y2="84" stroke="#f38ba8" stroke-width="2"/>
    <line x1="63" y1="77" x2="63" y2="84" stroke="#f38ba8" stroke-width="2"/>
    <text x="56" y="101" text-anchor="middle" fill="#fab387" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="9" font-weight="700" letter-spacing="1.5">MUTHUR#</text>
  </g>

  <!-- Title -->
  <text x="48" y="114" fill="#fab387" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="12" font-weight="700" letter-spacing="3">OSINT CAPTURE THE FLAG // OFFICIAL BREACH CERTIFICATE</text>
  <text x="48" y="152" fill="#cdd6f4" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="28" font-weight="700">CERTIFICADO DE INVASAO</text>
  <text x="48" y="177" fill="#a6adc8" font-family="Inter, system-ui, sans-serif" font-size="13">Concedido ao operador que decodificou os logs, realizou reconhecimento DNS e elevou privilegios em hal9000.</text>

  <!-- Operator Name Box -->
  <rect x="48" y="200" width="640" height="86" fill="#181825" stroke="#fab387" stroke-opacity="0.55" stroke-width="1"/>
  <text x="66" y="224" fill="#7f849c" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10" letter-spacing="2">OPERATOR / HACKER HANDLE</text>
  <text x="66" y="266" fill="#a6e3a1" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="30" font-weight="700">${safeName}</text>

  <!-- Rank Badge -->
  <rect x="712" y="228" width="112" height="58" fill="#181825" stroke="${rank.color}" stroke-width="1.5"/>
  <text x="768" y="250" text-anchor="middle" fill="#7f849c" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="9" letter-spacing="1.5">BREACH RANK</text>
  <text x="768" y="274" text-anchor="middle" fill="${rank.color}" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="22" font-weight="700">${escapeXml(rank.grade)}</text>

  <!-- Telemetry Metric Strip -->
  <g transform="translate(48, 308)">
    <rect x="0" y="0" width="246" height="74" fill="#181825" stroke="#313244" stroke-width="1"/>
    <text x="16" y="24" fill="#7f849c" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10" letter-spacing="1.5">INTRUSION TIME</text>
    <text x="16" y="54" fill="#fab387" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="24" font-weight="700">${escapeXml(timeFormatted)}</text>

    <rect x="264" y="0" width="246" height="74" fill="#181825" stroke="#313244" stroke-width="1"/>
    <text x="280" y="24" fill="#7f849c" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10" letter-spacing="1.5">CLASSIFICATION</text>
    <text x="280" y="52" fill="${rank.color}" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="16" font-weight="700">${escapeXml(rank.title)}</text>

    <rect x="528" y="0" width="248" height="74" fill="#181825" stroke="#313244" stroke-width="1"/>
    <text x="544" y="24" fill="#7f849c" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10" letter-spacing="1.5">TARGET HOST</text>
    <text x="544" y="52" fill="#89b4fa" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="16" font-weight="700">rodrigo.is-a.dev</text>
  </g>

  <!-- Verification Footer -->
  <line x1="48" y1="408" x2="824" y2="408" stroke="#313244" stroke-width="1"/>
  <text x="48" y="432" fill="#6c7086" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10">SHA-256 PROOF: ${shortHash}...</text>
  <text x="48" y="452" fill="#a6adc8" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="10">ISSUED: ${issuedDate}  //  PROTOCOL: BASE64 -&gt; DIG -&gt; SUDO SU -&gt; MUTHUR#</text>
  <text x="824" y="446" text-anchor="end" fill="#fab387" font-family="JetBrains Mono, ui-monospace, Consolas, monospace" font-size="11" font-weight="700">ESAON // rodrigo.is-a.dev</text>
</svg>`
}

export function buildBreachShareText(hackerName: string, breachDurationMs: number | null): string {
  const displayName = hackerName.trim() || 'Um operador anônimo'
  const timeStr = formatElapsedTimer(breachDurationMs ?? 0)
  const rank = getBreachRank(breachDurationMs)

  return [
    `💀 SYSTEM BREACHED! ${displayName} acabou de invadir o terminal MU-TH-UR 6000 de rodrigo.is-a.dev!`,
    `⏱️ Tempo de invasão: ${timeStr} | Rank: ${rank.grade} (${rank.title})`,
    `🔓 Logs decodificados, DNS mapeado e privilégios MUTHUR# conquistados — desafio OSINT concluído com estilo.`,
    `Tente bater esse tempo em: https://rodrigo.is-a.dev`,
  ].join('\n')
}

export function buildTwitterShareUrl(hackerName: string, breachDurationMs: number | null): string {
  const displayName = hackerName.trim() || 'Um operador anônimo'
  const timeStr = formatElapsedTimer(breachDurationMs ?? 0)
  const rank = getBreachRank(breachDurationMs)
  const text = `💀 SYSTEM BREACHED! ${displayName} invadiu o terminal MU-TH-UR 6000 de @rodrigocnascimento em ${timeStr} (Rank ${rank.grade} — ${rank.title})!\n\nLogs Base64 -> DNS OSINT -> sudo su -> MUTHUR# 🔓\n\nTente bater esse tempo:`
  const params = new URLSearchParams({
    text,
    url: 'https://rodrigo.is-a.dev',
  })
  return `https://twitter.com/intent/tweet?${params.toString()}`
}

export function buildFacebookShareUrl(hackerName: string, breachDurationMs: number | null): string {
  const text = buildBreachShareText(hackerName, breachDurationMs)
  const params = new URLSearchParams({
    u: 'https://rodrigo.is-a.dev',
    quote: text,
  })
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`
}

export function buildInstagramCaption(hackerName: string, breachDurationMs: number | null): string {
  const base = buildBreachShareText(hackerName, breachDurationMs)
  return `${base}\n\n#OSINT #CTF #CyberSecurity #Linux #Terminal #Dev`
}

export async function svgStringToPngBlob(svgString: string, scale = 2): Promise<Blob | null> {
  if (typeof window === 'undefined') return null
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Failed to load SVG into Image'))
      el.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = 880 * scale
    canvas.height = 500 * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.scale(scale, scale)
    ctx.drawImage(img, 0, 0, 880, 500)

    return await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0)
    })
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}
