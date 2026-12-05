import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ChevronDown, CornerDownLeft, GripHorizontal, Skull, Terminal as TerminalIcon } from 'lucide-react'
import { useUi } from '~/context/ui-context'
import {
  fetchDevToArticles,
  fetchGitHubGists,
  fetchGitHubRepos,
  getCachedArticlesSync,
  getCachedGistsSync,
  getCachedReposSync,
} from '~/lib/api-cache'
import {
  ADMIN_HELP_TEXT,
  BASE64_HELP_TEXT,
  decodeBase64String,
  runFakeDig,
  SUDO_HELP_TEXT,
} from '~/lib/ctf'
import { CURATED_PROJECTS, PROFILE } from '~/lib/data'

export type TerminalLineType =
  | 'cmd'
  | 'system'
  | 'info'
  | 'output'
  | 'success'
  | 'amber'
  | 'error'

export interface TerminalEntry {
  id: number
  type: TerminalLineType
  text: string
  preserveLayout?: boolean
}

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 1,
    type: 'system',
    text: 'rodrigo.is-a.dev :: interactive zsh dock v2.2 (100% client-side) — digite "help", "top" ou clique nos chips.',
  },
  {
    id: 2,
    type: 'amber',
    text: '[AUDIT] 1 pending notice in "admin" — execute "admin" para inspecionar logs do sistema.',
  },
]

const LINE_STYLE_MAP: Record<TerminalLineType, string> = {
  cmd: 'text-text font-semibold',
  system: 'text-overlay1',
  info: 'text-cyan',
  output: 'text-subtext1',
  success: 'text-phosphor',
  amber: 'text-amber',
  error: 'text-red',
}

function buildAsciiCard(rows: string[]): string {
  const innerWidth = rows.reduce((max, row) => Math.max(max, row.length), 0)
  const border = `+${'-'.repeat(innerWidth + 4)}+`
  const body = rows.map((row) => `|  ${row.padEnd(innerWidth, ' ')}  |`)
  return [border, ...body, border].join('\n')
}

function stripOuterQuotes(value: string): string {
  const s = value.trim()
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number
  userAgentData?: {
    brands?: Array<{ brand: string; version: string }>
    platform?: string
    mobile?: boolean
  }
  connection?: {
    effectiveType?: string
    downlink?: number
    rtt?: number
    saveData?: boolean
  }
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number
    totalJSHeapSize: number
    jsHeapSizeLimit: number
  }
}

function detectBrowserSummary(nav: NavigatorExtended): { browser: string; os: string } {
  const ua = nav.userAgent || ''

  let browser = 'Unknown Browser'
  const brands = nav.userAgentData?.brands?.filter(
    (b) => !/not.?a.?brand/i.test(b.brand) && b.brand !== 'Chromium',
  )
  if (brands && brands.length > 0) {
    browser = `${brands[0].brand} ${brands[0].version}`
  } else if (/Edg\/([\d.]+)/.test(ua)) {
    browser = `Edge ${ua.match(/Edg\/([\d.]+)/)?.[1] ?? ''}`
  } else if (/Firefox\/([\d.]+)/.test(ua)) {
    browser = `Firefox ${ua.match(/Firefox\/([\d.]+)/)?.[1] ?? ''}`
  } else if (/Chrome\/([\d.]+)/.test(ua)) {
    browser = `Chrome ${ua.match(/Chrome\/([\d.]+)/)?.[1] ?? ''}`
  } else if (/Version\/([\d.]+).*Safari/.test(ua)) {
    browser = `Safari ${ua.match(/Version\/([\d.]+)/)?.[1] ?? ''}`
  }

  let os = nav.userAgentData?.platform || ''
  if (!os) {
    if (/Windows NT/i.test(ua)) os = 'Windows'
    else if (/Mac OS X/i.test(ua)) os = 'macOS'
    else if (/Android/i.test(ua)) os = 'Android'
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS'
    else if (/Linux/i.test(ua)) os = 'Linux'
    else os = nav.platform || 'Unknown OS'
  }
  if (nav.userAgentData?.mobile) {
    os += ' (Mobile)'
  }

  return { browser: browser.trim(), os: os.trim() }
}

function buildTopSnapshot(): string {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'top: ambiente do navegador indisponivel.'
  }

  const nav = navigator as NavigatorExtended
  const perf = performance as PerformanceWithMemory
  const { browser, os } = detectBrowserSummary(nav)

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'
  const nowStr = new Date().toLocaleTimeString('pt-BR', { hour12: false })
  const uptimeSec = Math.floor(perf.now() / 1000)
  const uptimeFmt = `${Math.floor(uptimeSec / 60)}m ${uptimeSec % 60}s`

  const viewport = `${window.innerWidth}x${window.innerHeight}`
  const screenRes = `${window.screen.width}x${window.screen.height}`
  const dpr = `${window.devicePixelRatio || 1}x`
  const colorDepth = `${window.screen.colorDepth || 24}-bit`
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ? 'reduce'
    : 'no-preference'

  const cpuCores = nav.hardwareConcurrency ? `${nav.hardwareConcurrency} threads` : 'N/A'
  const approxRam = nav.deviceMemory ? `~${nav.deviceMemory} GB (coarse)` : 'N/A (privado)'
  const touchPoints = `${nav.maxTouchPoints ?? 0} pts`

  const conn = nav.connection
  const netState = nav.onLine ? 'ONLINE' : 'OFFLINE'
  const netExtra = conn
    ? ` (${[
        conn.effectiveType?.toUpperCase(),
        typeof conn.downlink === 'number' ? `${conn.downlink} Mbps` : null,
        typeof conn.rtt === 'number' ? `RTT ${conn.rtt}ms` : null,
        conn.saveData ? 'save-data' : null,
      ]
        .filter(Boolean)
        .join(' | ')})`
    : ''

  let heapLine = 'N/A (browser nao expoe performance.memory)'
  if (perf.memory) {
    const usedMb = (perf.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1)
    const totalMb = (perf.memory.totalJSHeapSize / (1024 * 1024)).toFixed(1)
    heapLine = `${usedMb} MB used / ${totalMb} MB allocated`
  }

  let cacheKeysCount = 0
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (k?.startsWith('rodrigo.')) cacheKeysCount++
    }
  } catch {
    cacheKeysCount = 0
  }

  const langs = nav.languages?.slice(0, 3).join(', ') || nav.language || 'N/A'

  return [
    `top - ${nowStr} up ${uptimeFmt}, 1 tab, runtime: browser-sandbox (zero server)`,
    '------------------------------------------------------------------------------',
    `  BROWSER     : ${browser}  |  OS: ${os}`,
    `  DISPLAY     : viewport ${viewport}  |  screen ${screenRes} @ ${dpr} (${colorDepth})`,
    `  PREFERENCES : color-scheme=${prefersDark}  |  motion=${reducedMotion}`,
    `  HARDWARE    : CPU ${cpuCores}  |  RAM ${approxRam}  |  touch ${touchPoints}`,
    `  LOCALE      : ${langs}  |  TZ ${tz}`,
    `  NETWORK     : ${netState}${netExtra}`,
    `  JS HEAP     : ${heapLine}`,
    `  STORAGE     : cookies=${nav.cookieEnabled ? 'on' : 'off'}  |  local cache keys (rodrigo.*)=${cacheKeysCount}`,
    '------------------------------------------------------------------------------',
    '  [PRIVACY] Dados lidos 100% localmente no browser; zero envio externo ou permissao invasiva.',
  ].join('\n')
}

function renderTextWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s|]+|mailto:[^\s|]+)/g
  const parts = text.split(urlRegex)
  return parts.map((part, idx) => {
    if (part.startsWith('http://') || part.startsWith('https://') || part.startsWith('mailto:')) {
      return (
        <a
          key={idx}
          href={part}
          target={part.startsWith('mailto:') ? undefined : '_blank'}
          rel={part.startsWith('mailto:') ? undefined : 'noreferrer noopener'}
          onClick={(e) => e.stopPropagation()}
          className="underline decoration-cyan/50 underline-offset-2 transition hover:text-amber hover:decoration-amber"
        >
          {part}
        </a>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

export function InteractiveShell() {
  const navigate = useNavigate()
  const {
    playSfx,
    summonCats,
    openMuthur,
    shellMinimized,
    toggleShellMinimized,
    setShellHeightPx,
    securityLevel,
    challengeHash,
    recordAuditEvent,
    recordDecodedText,
    registerDigChallenge,
    verifyEscalationPassword,
    resetCtf,
    adminPrefs,
  } = useUi()

  const isLeaked = securityLevel === 2
  const showBreachUi = isLeaked && adminPrefs.showBreachedAtmosphere

  const [history, setHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY)
  const [input, setInput] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number>(-1)
  const [isBusy, setIsBusy] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [sudoPasswordMode, setSudoPasswordMode] = useState(false)
  const [sudoAttempts, setSudoAttempts] = useState(0)

  const nextIdRef = useRef(INITIAL_HISTORY.length + 1)
  const shellRef = useRef<HTMLElement | null>(null)
  const outputRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const promptPrefix = isLeaked ? 'MUTHUR#' : 'rodrigo@hal9000 ~ %'

  const quickChips = isLeaked
    ? ['help', 'top', 'admin --help', 'admin console', 'npx rodrigocnascimento', 'summon cats']
    : ['help', 'top', 'repos', 'gists', 'articles', 'npx rodrigocnascimento', 'sudo summon cats']

  const appendLines = useCallback(
    (entries: Array<{ type: TerminalLineType; text: string; preserveLayout?: boolean }>) => {
      setHistory((prev) => [
        ...prev,
        ...entries.map((entry) => ({
          id: nextIdRef.current++,
          type: entry.type,
          text: entry.text,
          preserveLayout: entry.preserveLayout,
        })),
      ])
    },
    [],
  )

  useEffect(() => {
    void fetchGitHubRepos(false)
    void fetchGitHubGists(false)
    void fetchDevToArticles(false)
  }, [])

  useEffect(() => {
    const el = outputRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [history])

  const mountRoute = useCallback(
    (target: '/' | '/systems' | '/articles' | '/homelab' | '/ping' | '/admin', label: string) => {
      playSfx('tab')
      appendLines([
        { type: 'amber', text: `Montando painel ${label} (${target})...` },
        { type: 'success', text: '[OK] Tmux pane ready. Redirecionando em 300ms.' },
      ])
      window.setTimeout(() => {
        void navigate({ to: target })
      }, 300)
    },
    [appendLines, navigate, playSfx],
  )

  const handleDecodedOutput = useCallback(
    (b64Payload: string) => {
      const result = decodeBase64String(b64Payload)
      if (!result.ok) {
        playSfx('error')
        appendLines([{ type: 'error', text: result.error }])
        return
      }

      playSfx('command')
      const outcome = recordDecodedText(result.text)
      const lines: Array<{ type: TerminalLineType; text: string }> = [
        { type: 'success', text: result.text },
      ]

      if (outcome.promotedToLevel1) {
        playSfx('success')
        lines.push({
          type: 'amber',
          text: '[SECURITY LEVEL 1 UNLOCKED] Todas as pistas decodificadas ("dig into _cf.rodrigo.is-a.dev") — cronômetro de invasão iniciado.',
        })
      } else if (outcome.matchedClue && outcome.newlyDecoded) {
        lines.push({
          type: 'info',
          text: `[OSINT] Fragmento capturado (${outcome.decodedCount}/3).`,
        })
      }

      appendLines(lines)
    },
    [appendLines, playSfx, recordDecodedText],
  )

  const executeCommand = useCallback(
    async (rawInput: string) => {
      // Handle interactive [sudo] password prompt mode
      if (sudoPasswordMode) {
        const candidate = rawInput
        setInput('')

        if (!challengeHash) {
          playSfx('error')
          appendLines([
            {
              type: 'error',
              text: 'Sorry, try again. (nenhum token DNS ativo — execute reconhecimento com dig primeiro)',
            },
          ])
          setSudoPasswordMode(false)
          setSudoAttempts(0)
          return
        }

        const matched = await verifyEscalationPassword(candidate)
        if (matched) {
          setSudoPasswordMode(false)
          setSudoAttempts(0)
          appendLines([
            {
              type: 'success',
              text: 'Uplink com INTERFACE 2037 // MU-TH-UR 6000 estabelecido, comando admin com privilégios liberado. Digite admin --help para mais instruções.',
            },
            {
              type: 'error',
              text: '[!] SECURITY LEAKED :: Prompt elevado para MUTHUR# (UID 0).',
            },
          ])
          return
        }

        const nextAttempts = sudoAttempts + 1
        playSfx('error')
        if (nextAttempts >= 3) {
          setSudoPasswordMode(false)
          setSudoAttempts(0)
          appendLines([
            { type: 'error', text: 'Sorry, try again.' },
            { type: 'error', text: 'sudo: 3 incorrect password attempts' },
          ])
        } else {
          setSudoAttempts(nextAttempts)
          appendLines([
            { type: 'error', text: 'Sorry, try again.' },
            { type: 'amber', text: '[sudo] password for admin:' },
          ])
        }
        return
      }

      const trimmed = rawInput.trim()
      if (!trimmed) return

      const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ')

      setCommandHistory((prev) => {
        if (prev[prev.length - 1] === trimmed) return prev
        return [...prev, trimmed]
      })
      setHistoryCursor(-1)
      setInput('')

      if (normalized === 'clear' || normalized === 'cls') {
        playSfx('click')
        setHistory([])
        return
      }

      // Special echo formatting for `sudo su` per requirement 10
      if (normalized === 'sudo su') {
        if (isLeaked) {
          playSfx('command')
          appendLines([
            { type: 'cmd', text: `${promptPrefix} ${trimmed}` },
            {
              type: 'amber',
              text: 'MUTHUR# já possui privilégios máximos. Digite "admin --help" para mais instruções.',
            },
          ])
          return
        }

        playSfx('command')
        appendLines([
          { type: 'cmd', text: `❯ sudo su` },
          { type: 'amber', text: '[sudo] password for admin:' },
        ])
        setSudoPasswordMode(true)
        setSudoAttempts(0)
        return
      }

      appendLines([{ type: 'cmd', text: `${promptPrefix} ${trimmed}` }])

      // Pipe handling FIRST so typos like `echo "..." | bas64 -d` return command not found!
      if (trimmed.includes('|')) {
        const pipeIndex = trimmed.indexOf('|')
        const lhs = trimmed.slice(0, pipeIndex).trim()
        const rhs = trimmed.slice(pipeIndex + 1).trim()

        if (!rhs) {
          playSfx('error')
          appendLines([{ type: 'error', text: 'zsh: parse error near `|`' }])
          return
        }

        const lhsTokens = lhs.split(/\s+/)
        const lhsCmd = (lhsTokens[0] ?? '').toLowerCase()
        const rhsTokens = rhs.split(/\s+/)
        const rhsCmd = rhsTokens[0] ?? ''
        const rhsCmdLower = rhsCmd.toLowerCase()

        if (lhsCmd !== 'echo') {
          playSfx('error')
          appendLines([
            {
              type: 'error',
              text: `zsh: command not found ou pipe não suportado em '${lhsTokens[0]}'. Use: echo "<base64>" | base64 -d`,
            },
          ])
          return
        }

        if (rhsCmdLower !== 'base64') {
          playSfx('error')
          appendLines([
            {
              type: 'error',
              text: `zsh: command not found: ${rhsCmd}`,
            },
          ])
          return
        }

        const rhsArgs = rhsTokens.slice(1)
        if (rhsArgs.length === 1 && (rhsArgs[0] === '-d' || rhsArgs[0] === '--decode')) {
          const rawArg = lhs.replace(/^echo\s*(?:-n\s+)?/i, '')
          handleDecodedOutput(stripOuterQuotes(rawArg))
          return
        }

        playSfx('error')
        appendLines([
          {
            type: 'error',
            text: `base64: opção inválida '${rhsArgs.join(' ')}'. Execute 'base64 --help' para ver o uso.`,
          },
        ])
        return
      }

      // Standalone `echo <value>` (no pipe)
      if (/^echo(\s|$)/i.test(trimmed)) {
        playSfx('command')
        const rawArg = trimmed.replace(/^echo\s*(?:-n\s+)?/i, '')
        appendLines([{ type: 'output', text: stripOuterQuotes(rawArg) }])
        return
      }

      // `base64` command (`--help`, `-h`, or `base64 -d <string>`)
      if (/^base64(\s|$)/i.test(trimmed)) {
        const rest = trimmed.slice(6).trim()
        if (!rest || /^(-h|--help)$/i.test(rest)) {
          playSfx('command')
          appendLines([{ type: 'output', preserveLayout: true, text: BASE64_HELP_TEXT }])
          return
        }
        const directDecode = rest.match(/^(?:-d|--decode)\s+(.+)$/i)
        if (directDecode) {
          handleDecodedOutput(stripOuterQuotes(directDecode[1]))
          return
        }
        playSfx('error')
        appendLines([
          {
            type: 'error',
            text: `base64: uso inválido. Tente 'base64 --help' ou 'echo "<string>" | base64 -d'.`,
          },
        ])
        return
      }

      // `dig` command (preserve original argument tokens)
      if (/^dig(\s|$)/i.test(trimmed)) {
        playSfx('command')
        const rawArgs = trimmed.split(/\s+/).slice(1)
        const digResult = runFakeDig(rawArgs)
        const outLines: Array<{
          type: TerminalLineType
          text: string
          preserveLayout?: boolean
        }> = [{ type: 'output', preserveLayout: true, text: digResult.output }]

        if (digResult.unlockedClue && digResult.tokenPlain) {
          const { promotedToLevel1 } = await registerDigChallenge(
            digResult.tokenPlain,
            digResult.headerId,
          )
          if (promotedToLevel1) {
            playSfx('success')
            outLines.push({
              type: 'amber',
              text: '[SECURITY LEVEL 1 UNLOCKED] Reconhecimento DNS detectado — cronômetro de invasão iniciado.',
            })
          }
        }

        appendLines(outLines)
        return
      }

      // `sudo` commands (`sudo --help`, `sudo summon cats`, etc.)
      if (normalized === 'sudo' || normalized === 'sudo --help' || normalized === 'sudo -h') {
        playSfx('command')
        appendLines([{ type: 'output', preserveLayout: true, text: SUDO_HELP_TEXT }])
        return
      }

      if (normalized === 'sudo summon cats' || normalized === 'summon cats') {
        const activeNow = summonCats()
        appendLines(
          activeNow
            ? [
                {
                  type: 'success',
                  text: isLeaked
                    ? '[MUTHUR#] Invocando 4 agentes felinos sobre o shell...'
                    : '[SUDO] Invocando 4 agentes felinos sobre o shell...',
                },
                {
                  type: 'amber',
                  text: '  /\\_/\\  Lôro · Loki · Efigênia · Margô patrulhando! Clique em cada gato para ouvir seu miado.',
                },
              ]
            : [
                {
                  type: 'info',
                  text: 'Lôro, Loki, Efigênia e Margô retornaram para a soneca.',
                },
              ],
        )
        return
      }

      if (normalized.startsWith('sudo ')) {
        playSfx('error')
        const sub = trimmed.slice(5).trim()
        appendLines([
          {
            type: 'error',
            text: `sudo: comando não permitido ou desconhecido: ${sub}. Digite "sudo --help".`,
          },
        ])
        return
      }

      // `admin` commands (`admin`, `admin --help`, `admin console`, `admin reset`)
      if (normalized === 'admin') {
        if (securityLevel === 0) {
          recordAuditEvent(
            'RECON',
            'admin',
            'Abriu overlay MU-TH-UR 6000 e inspecionou /var/log/muthur-edge.log',
          )
          appendLines([
            {
              type: 'amber',
              text: 'Estabelecendo uplink com INTERFACE 2037 // MU-TH-UR 6000 precisa escalar privilégios',
            },
          ])
        } else if (securityLevel === 1) {
          appendLines([
            {
              type: 'amber',
              text: 'Estabelecendo uplink com INTERFACE 2037 // MU-TH-UR 6000... (Security Level 1 — use sudo su para elevar)',
            },
          ])
        } else {
          appendLines([
            {
              type: 'error',
              text: 'CRITICAL BREACH // INTERFACE 2037 // MU-TH-UR 6000 COMPROMETIDA — OVERRIDE ATIVO.',
            },
          ])
        }
        openMuthur()
        return
      }

      if (normalized === 'admin --help' || normalized === 'admin -h') {
        if (!isLeaked) {
          playSfx('error')
          appendLines([
            {
              type: 'error',
              text: `admin: acesso restrito (Security Level ${securityLevel}). Escale privilégios com "sudo su" primeiro.`,
            },
          ])
          return
        }
        playSfx('command')
        appendLines([{ type: 'error', preserveLayout: true, text: ADMIN_HELP_TEXT }])
        return
      }

      if (
        normalized === 'admin console' ||
        normalized === 'admin panel' ||
        normalized === 'admin open' ||
        normalized === 'admin settings' ||
        normalized === 'cd admin' ||
        normalized === 'cd /admin'
      ) {
        if (!isLeaked) {
          playSfx('error')
          appendLines([
            {
              type: 'error',
              text: `${trimmed}: permissão negada (Security Level ${securityLevel}). Requer privilégios MUTHUR#.`,
            },
          ])
          return
        }
        mountRoute('/admin', 'ROOT CONSOLE // MUTHUR#')
        return
      }

      if (normalized === 'admin reset') {
        resetCtf()
        appendLines([
          {
            type: 'info',
            text: '[CTF RESET] Estado restaurado para Security Level 0. Boa caçada!',
          },
        ])
        return
      }

      if (normalized === 'help' || normalized === '?') {
        playSfx('command')
        appendLines([
          {
            type: isLeaked ? 'error' : 'amber',
            text: isLeaked
              ? 'COMANDOS DISPONIVEIS // MUTHUR# [ROOT OVERRIDE]'
              : 'COMANDOS DISPONIVEIS // RODRIGO.IS-A.DEV',
          },
          {
            type: 'output',
            preserveLayout: true,
            text: [
              '  Comando                  Descricao',
              '  -----------------------  -------------------------------------------------------',
              '  help                     Exibe esta tabela de comandos suportados',
              '  top                      Telemetria nao-invasiva do navegador e viewport atual',
              '  whoami                   Resumo profissional e areas de especialidade',
              '  stack                    Linguagens, bancos de dados e infraestrutura',
              '  repos                    Top repositorios publicos (API GitHub + cache 20m)',
              '  gists                    Ultimos Gists publicos do GitHub',
              '  articles                 Artigos recentes no DEV.to (leitura & reacoes)',
              '  npx rodrigocnascimento   Cartao CLI em ASCII com links diretos',
              '  projects | homelab |     Monta e navega para /systems, /homelab ou /ping',
              '  contact | cd articles    (tambem aceita: systems, ping, open articles)',
              '  cat /etc/esaon | esaon   Exibe o lema operacional ESAON',
              `  ${(isLeaked ? 'summon cats' : 'sudo summon cats').padEnd(23)}  Invoca Loro, Loki, Efigenia e Margo sobre o shell`,
              '  admin                    Abre interface MU-TH-UR 6000 (use admin --help se root)',
              '  sudo --help | sudo su    Utilitario de escalacao de privilegios',
              '  echo / base64 / dig      Utilitarios Unix (ex: echo "..." | base64 -d)',
              '  clear                    Limpa o buffer do terminal',
            ].join('\n'),
          },
        ])
        return
      }

      if (normalized === 'top' || normalized === 'htop') {
        playSfx('command')
        appendLines([{ type: 'success', preserveLayout: true, text: buildTopSnapshot() }])
        return
      }

      if (normalized === 'whoami') {
        playSfx('command')
        appendLines([
          {
            type: isLeaked ? 'error' : 'success',
            text: isLeaked
              ? `MUTHUR# (uid=0/root) — hijacked session of ${PROFILE.displayName}`
              : `${PROFILE.displayName} (@${PROFILE.handle})`,
          },
          {
            type: 'output',
            text: [
              'Senior Backend & Systems Engineer com 20+ anos de experiencia construindo',
              'sistemas distribuidos criticos, ferramentas de analise estatica (AST/CLI),',
              'APIs de alta confiabilidade e infraestrutura soberana em Linux.',
              '',
              `Base: ${PROFILE.location}  |  Combustivel: ${PROFILE.fuel}  |  Input: ${PROFILE.inputDevice}`,
            ].join('\n'),
          },
        ])
        return
      }

      if (normalized === 'stack') {
        playSfx('command')
        appendLines([
          {
            type: 'amber',
            text: '[LANGUAGES]  Go · TypeScript · Node.js · Python · Shell (Zsh/Bash)',
          },
          { type: 'info', text: '[DATABASES]  PostgreSQL · Redis · MongoDB' },
          {
            type: 'success',
            text: '[INFRA/OPS]  Debian · Podman rootless · K3s · Cloudflare Tunnels · Tailscale · Ansible',
          },
        ])
        return
      }

      if (normalized === 'repos') {
        playSfx('command')
        setIsBusy(true)
        try {
          const cached = getCachedReposSync()
          const result =
            cached && cached.length > 0
              ? { data: cached, source: 'cache' as const }
              : await fetchGitHubRepos(false)

          const repos = result.data.filter((r) => !r.fork).slice(0, 7)

          if (repos.length === 0) {
            appendLines([
              {
                type: 'amber',
                text: '[OFFLINE/RATE-LIMIT] Exibindo indices curados locais (use /systems para refresh):',
              },
              {
                type: 'output',
                preserveLayout: true,
                text: CURATED_PROJECTS.map(
                  (p) => `* --  ${p.name.padEnd(21)} [${p.language.padEnd(10)}] ${p.tagline}`,
                ).join('\n'),
              },
            ])
          } else {
            appendLines([
              {
                type: 'info',
                text: `GitHub Public Repos (${result.source.toUpperCase()} // top ${repos.length} por estrelas & atividade):`,
              },
              {
                type: 'output',
                preserveLayout: true,
                text: repos
                  .map((r) => {
                    const stars = `* ${String(r.stargazers_count).padStart(2)}`
                    const lang = (r.language ?? 'Text').padEnd(11)
                    const desc = (r.description ?? 'Sem descricao publica').slice(0, 62)
                    return `  ${stars}  ${r.name.padEnd(23)} [${lang}] ${desc}`
                  })
                  .join('\n'),
              },
              {
                type: 'system',
                text: 'Dica: digite "projects" ou pressione [2] para abrir o painel paginado /systems.',
              },
            ])
          }
        } finally {
          setIsBusy(false)
        }
        return
      }

      if (normalized === 'gists') {
        playSfx('command')
        setIsBusy(true)
        try {
          const cached = getCachedGistsSync()
          const result =
            cached && cached.length > 0
              ? { data: cached, source: 'cache' as const }
              : await fetchGitHubGists(false)

          const gists = result.data.slice(0, 6)
          if (gists.length === 0) {
            appendLines([
              {
                type: 'amber',
                text: 'Nenhum Gist publico encontrado ou API do GitHub temporariamente indisponivel.',
              },
              { type: 'info', text: `Perfil completo: ${PROFILE.links.github}` },
            ])
          } else {
            appendLines([
              {
                type: 'info',
                text: `Ultimos Gists publicos (${result.source.toUpperCase()} // ${gists.length} itens):`,
              },
              {
                type: 'output',
                text: gists
                  .map((g) => {
                    const firstFile = Object.values(g.files)[0]?.filename ?? g.id
                    const desc = g.description ? ` -- ${g.description.slice(0, 44)}` : ''
                    return `  - ${firstFile}${desc}\n    ${g.html_url}`
                  })
                  .join('\n'),
              },
            ])
          }
        } finally {
          setIsBusy(false)
        }
        return
      }

      if (normalized === 'articles') {
        playSfx('command')
        setIsBusy(true)
        try {
          const cached = getCachedArticlesSync()
          const result =
            cached && cached.length > 0
              ? { data: cached, source: 'cache' as const }
              : await fetchDevToArticles(false)

          const list = result.data.slice(0, 6)
          appendLines([
            {
              type: 'info',
              text: `DEV.to Artigos Recentes (${result.source.toUpperCase()} // ${list.length} de ${result.data.length}):`,
            },
            {
              type: 'output',
              text: list
                .map(
                  (a, idx) =>
                    `  [${String(idx + 1).padStart(2, '0')}] ${a.title}\n       ${a.reading_time_minutes} min read | ${a.positive_reactions_count} reactions | ${a.url}`,
                )
                .join('\n'),
            },
            {
              type: 'system',
              text: 'Dica: digite "cd articles" ou pressione [3] para montar o painel completo /articles.',
            },
          ])
        } finally {
          setIsBusy(false)
        }
        return
      }

      if (normalized === 'npx rodrigocnascimento' || normalized === 'npx rodrigo') {
        playSfx('success')
        const card = buildAsciiCard([
          '',
          'Rodrigo Nascimento  /  @rodrigocnascimento',
          'Senior Backend & Systems Engineer - Belem, PA // BR',
          '',
          'while (true) { build(); ship(); learn(); repeat(); }',
          '',
          'Web:       https://rodrigo.is-a.dev',
          'Email:     mailto:hello@rodrigo.is-a.dev',
          'GitHub:    https://github.com/rodrigocnascimento',
          'Forgejo:   https://git.homelaberson.space/neosoro',
          'Codeberg:  https://codeberg.org/rodrigocnascimento',
          'DEV.to:    https://dev.to/rodrigocnascimento',
          'X:         https://x.com/_whiletruedo',
          'Card Repo: https://github.com/rodrigocnascimento/signature',
          '',
        ])
        appendLines([{ type: 'amber', preserveLayout: true, text: card }])
        return
      }

      // Navigation commands with 300ms mount transition
      if (
        normalized === 'projects' ||
        normalized === 'systems' ||
        normalized === 'cd systems' ||
        normalized === 'goto /systems'
      ) {
        mountRoute('/systems', 'ENGENHARIA & OPEN SOURCE')
        return
      }

      if (
        normalized === 'cd articles' ||
        normalized === 'open articles' ||
        normalized === 'goto /articles' ||
        normalized === 'blog'
      ) {
        mountRoute('/articles', 'ARTIGOS TECNICOS')
        return
      }

      if (normalized === 'homelab' || normalized === 'cd homelab' || normalized === 'goto /homelab') {
        mountRoute('/homelab', 'INFRAESTRUTURA & TOPOLOGIA')
        return
      }

      if (
        normalized === 'contact' ||
        normalized === 'ping' ||
        normalized === 'cd ping' ||
        normalized === 'goto /ping'
      ) {
        mountRoute('/ping', 'CONTATO // HTTP PING')
        return
      }

      if (
        normalized === 'boot' ||
        normalized === 'home' ||
        normalized === 'cd ~' ||
        normalized === 'cd /'
      ) {
        mountRoute('/', 'BOOT & IDENTIDADE')
        return
      }

      if (normalized === 'cat /etc/esaon' || normalized === 'esaon') {
        playSfx('success')
        appendLines([{ type: 'success', text: PROFILE.esaon }])
        return
      }

      // Unknown command fallback
      playSfx('error')
      appendLines([
        {
          type: 'error',
          text: `zsh: command not found: ${trimmed}. Digite "help" para ver os comandos válidos.`,
        },
      ])
    },
    [
      appendLines,
      challengeHash,
      handleDecodedOutput,
      isLeaked,
      mountRoute,
      openMuthur,
      playSfx,
      promptPrefix,
      recordAuditEvent,
      registerDigChallenge,
      resetCtf,
      securityLevel,
      sudoAttempts,
      sudoPasswordMode,
      summonCats,
      verifyEscalationPassword,
    ],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void executeCommand(input)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (sudoPasswordMode) {
      if (e.key === 'Escape' || (e.key === 'c' && e.ctrlKey)) {
        e.preventDefault()
        setSudoPasswordMode(false)
        setSudoAttempts(0)
        setInput('')
        appendLines([{ type: 'system', text: '^C (sudo cancelado)' }])
      }
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length === 0) return
      const nextCursor =
        historyCursor === -1 ? commandHistory.length - 1 : Math.max(0, historyCursor - 1)
      setHistoryCursor(nextCursor)
      setInput(commandHistory[nextCursor] ?? '')
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (commandHistory.length === 0 || historyCursor === -1) return
      if (historyCursor >= commandHistory.length - 1) {
        setHistoryCursor(-1)
        setInput('')
      } else {
        const nextCursor = historyCursor + 1
        setHistoryCursor(nextCursor)
        setInput(commandHistory[nextCursor] ?? '')
      }
      return
    }

    if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setHistory([])
      playSfx('click')
    }
  }

  const handleResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()

    const startY = e.clientY
    const startHeight =
      shellRef.current?.getBoundingClientRect().height ?? Math.max(window.innerHeight * 0.2, 180)
    setIsResizing(true)

    const prevCursor = document.body.style.cursor
    const prevUserSelect = document.body.style.userSelect
    document.body.style.cursor = 'ns-resize'
    document.body.style.userSelect = 'none'

    const handleMove = (moveEvent: PointerEvent) => {
      const delta = startY - moveEvent.clientY
      const minHeight = 130
      const maxHeight = Math.max(260, Math.floor(window.innerHeight * 0.82))
      const clamped = Math.min(maxHeight, Math.max(minHeight, startHeight + delta))
      setShellHeightPx(clamped)
    }

    const handleUp = () => {
      setIsResizing(false)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevUserSelect
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
  }

  const handleContainerClick = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().length > 0) return
    inputRef.current?.focus()
  }

  if (shellMinimized) {
    return null
  }

  return (
    <section
      ref={shellRef}
      aria-label="Interactive Zsh Shell"
      onClick={handleContainerClick}
      style={{ height: 'var(--shell-dock-height)' }}
      className={`fixed inset-x-0 bottom-9 z-[35] flex w-full cursor-text flex-col overflow-hidden border-t bg-crust/98 backdrop-blur-md ${
        showBreachUi
          ? 'border-red/65 shadow-[0_-10px_36px_rgba(243,139,168,0.22)]'
          : 'border-surface0 shadow-[0_-10px_32px_rgba(0,0,0,0.58)]'
      }`}
    >
      {/* Interactive Top Drag-to-Resize Handle */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Arraste para redimensionar a altura do terminal"
        title="Arraste para cima/baixo para redimensionar (duplo clique restaura 20%)"
        onPointerDown={handleResizePointerDown}
        onDoubleClick={(e) => {
          e.stopPropagation()
          playSfx('click')
          setShellHeightPx(null)
        }}
        onClick={(e) => e.stopPropagation()}
        className={`group flex h-2.5 w-full shrink-0 cursor-ns-resize items-center justify-center transition ${
          isResizing
            ? isLeaked
              ? 'bg-red/30'
              : 'bg-amber/25'
            : isLeaked
              ? 'bg-mantle/90 hover:bg-red/20'
              : 'bg-mantle/90 hover:bg-amber/15'
        }`}
      >
        <GripHorizontal
          className={`h-3 w-4 transition ${
            isResizing
              ? isLeaked
                ? 'text-red'
                : 'text-amber'
              : isLeaked
                ? 'text-red/60 group-hover:text-red'
                : 'text-surface2 group-hover:text-amber'
          }`}
        />
      </div>

      {/* Pane Title Bar + Quick Chips + Minimize Button */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-between gap-2 border-b border-surface0 bg-mantle px-3 py-1 font-mono text-[11px] sm:px-4"
      >
        <div className="flex shrink-0 items-center gap-2 text-text">
          {isLeaked ? (
            <Skull className="h-3.5 w-3.5 text-red" />
          ) : (
            <TerminalIcon className="h-3.5 w-3.5 text-amber" />
          )}
          <span className={`font-semibold ${isLeaked ? 'text-red' : ''}`}>
            {isLeaked ? 'MUTHUR#' : 'zsh'}
          </span>
          <span
            className={
              isBusy
                ? 'text-[10px] text-amber'
                : isLeaked
                  ? 'text-[10px] font-bold text-red'
                  : 'text-[10px] text-phosphor'
            }
          >
            {isBusy ? 'FETCHING' : isLeaked ? 'ROOT::LEAKED' : 'READY'}
          </span>
        </div>

        {/* Quick-Access Command Chips */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 overflow-x-auto">
          <span className="hidden text-[10px] tracking-wider text-overlay1 uppercase md:inline">
            quick:
          </span>
          {quickChips.map((cmd) => (
            <button
              key={cmd}
              type="button"
              disabled={sudoPasswordMode}
              onClick={() => {
                void executeCommand(cmd)
                inputRef.current?.focus()
              }}
              className="shrink-0 cursor-pointer border border-surface0 bg-panel px-2 py-0.5 font-mono text-[10px] text-subtext1 transition hover:border-amber/70 hover:bg-amber/12 hover:text-amber disabled:opacity-40"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Minimize Shell Button */}
        <button
          type="button"
          onClick={toggleShellMinimized}
          title="Minimizar shell"
          aria-label="Minimizar shell"
          className="flex shrink-0 cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-0.5 font-mono text-[10px] text-subtext0 transition hover:border-amber hover:text-amber"
        >
          <ChevronDown className="h-3 w-3" />
          <span className="hidden sm:inline">MIN</span>
        </button>
      </div>

      {/* Terminal Output Scrollback */}
      <div
        ref={outputRef}
        className="min-h-0 flex-1 overflow-y-auto bg-crust/95 px-3 py-2 font-mono text-xs leading-relaxed sm:px-4"
      >
        {history.length === 0 ? (
          <div className="text-overlay0">
            Terminal limpo. Digite <span className="text-amber">help</span> ou{' '}
            <span className="text-phosphor">top</span>.
          </div>
        ) : (
          <div className="space-y-1.5">
            {history.map((entry) => (
              <pre
                key={entry.id}
                className={`${
                  entry.preserveLayout
                    ? 'overflow-x-auto whitespace-pre'
                    : 'whitespace-pre-wrap break-words'
                } font-mono ${LINE_STYLE_MAP[entry.type]}`}
              >
                {renderTextWithLinks(entry.text)}
              </pre>
            ))}
          </div>
        )}
      </div>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-surface0 bg-mantle/95 px-3 py-1.5 font-mono text-xs sm:px-4"
      >
        {sudoPasswordMode ? (
          <span className="shrink-0 select-none font-semibold text-amber">
            [sudo] password for admin:
          </span>
        ) : isLeaked ? (
          <span className="shrink-0 select-none font-bold text-red">MUTHUR#</span>
        ) : (
          <span className="shrink-0 select-none text-phosphor">
            rodrigo@hal9000 <span className="text-cyan">~</span>{' '}
            <span className="text-amber">%</span>
          </span>
        )}
        <input
          ref={inputRef}
          type={sudoPasswordMode ? 'password' : 'text'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            sudoPasswordMode
              ? 'Digite a senha do x-token-hint (ESC para cancelar)...'
              : isLeaked
                ? 'Digite "admin --help", "admin console" ou qualquer comando...'
                : 'Digite um comando (ex: help, top, admin, sudo --help, base64 --help)...'
          }
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={
            sudoPasswordMode ? 'Senha do sudo para admin' : 'Entrada de comando do terminal'
          }
          className="min-w-0 flex-1 bg-transparent text-text placeholder:text-overlay0 focus:outline-none"
        />
        <button
          type="submit"
          aria-label={sudoPasswordMode ? 'Autenticar sudo' : 'Executar comando'}
          className="flex shrink-0 cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-0.5 text-[10px] text-subtext0 transition hover:border-phosphor/60 hover:text-phosphor"
        >
          <span>{sudoPasswordMode ? 'AUTH' : 'RUN'}</span>
          <CornerDownLeft className="h-3 w-3" />
        </button>
      </form>
    </section>
  )
}
