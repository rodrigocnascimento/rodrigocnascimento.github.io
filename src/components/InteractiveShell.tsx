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
import { ChevronDown, CornerDownLeft, GripHorizontal, Terminal as TerminalIcon } from 'lucide-react'
import { useUi } from '~/context/ui-context'
import {
  fetchDevToArticles,
  fetchGitHubGists,
  fetchGitHubRepos,
  getCachedArticlesSync,
  getCachedGistsSync,
  getCachedReposSync,
} from '~/lib/api-cache'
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

const QUICK_CHIPS = [
  'help',
  'top',
  'repos',
  'gists',
  'articles',
  'npx rodrigocnascimento',
  'sudo summon cats',
] as const

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 1,
    type: 'system',
    text: 'rodrigo.is-a.dev :: interactive zsh dock v2.1 (100% client-side) — digite "help", "top" ou clique nos chips.',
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

/**
 * Uses pure ASCII (+ - |) so every glyph stays inside JetBrains Mono's native Latin
 * subset and aligns column-for-column on Windows, macOS, and Linux.
 */
function buildAsciiCard(rows: string[]): string {
  const innerWidth = rows.reduce((max, row) => Math.max(max, row.length), 0)
  const border = `+${'-'.repeat(innerWidth + 4)}+`
  const body = rows.map((row) => `|  ${row.padEnd(innerWidth, ' ')}  |`)
  return [border, ...body, border].join('\n')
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

  const langs = (nav.languages?.slice(0, 3).join(', ') || nav.language || 'N/A')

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
  } = useUi()

  const [history, setHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY)
  const [input, setInput] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number>(-1)
  const [isBusy, setIsBusy] = useState(false)
  const [isResizing, setIsResizing] = useState(false)

  const nextIdRef = useRef(INITIAL_HISTORY.length + 1)
  const shellRef = useRef<HTMLElement | null>(null)
  const outputRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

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

  // Warm public API caches in background so shell queries feel instantaneous
  useEffect(() => {
    void fetchGitHubRepos(false)
    void fetchGitHubGists(false)
    void fetchDevToArticles(false)
  }, [])

  // Smooth auto-scroll to latest line whenever history grows
  useEffect(() => {
    const el = outputRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [history])

  const mountRoute = useCallback(
    (target: '/' | '/systems' | '/articles' | '/homelab' | '/ping', label: string) => {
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

  const executeCommand = useCallback(
    async (rawInput: string) => {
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

      appendLines([{ type: 'cmd', text: `rodrigo@hal9000 ~ % ${trimmed}` }])

      if (normalized === 'help' || normalized === '?') {
        playSfx('command')
        appendLines([
          { type: 'amber', text: 'COMANDOS DISPONIVEIS // RODRIGO.IS-A.DEV' },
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
              '  sudo summon cats         Invoca Loro, Loki, Efigenia e Margo sobre o shell',
              '  goto /admin | /admin     Abre terminal MU-TH-UR 6000 (verificacao de runtime)',
              '  clear                    Limpa o buffer do terminal',
            ].join('\n'),
          },
        ])
        return
      }

      if (normalized === 'top' || normalized === 'htop') {
        playSfx('command')
        appendLines([
          {
            type: 'success',
            preserveLayout: true,
            text: buildTopSnapshot(),
          },
        ])
        return
      }

      if (normalized === 'whoami') {
        playSfx('command')
        appendLines([
          { type: 'success', text: `${PROFILE.displayName} (@${PROFILE.handle})` },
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
          { type: 'amber', text: '[LANGUAGES]  Go · TypeScript · Node.js · Python · Shell (Zsh/Bash)' },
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
        appendLines([
          {
            type: 'amber',
            preserveLayout: true,
            text: card,
          },
        ])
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

      if (normalized === 'boot' || normalized === 'home' || normalized === 'cd ~' || normalized === 'cd /') {
        mountRoute('/', 'BOOT & IDENTIDADE')
        return
      }

      if (normalized === 'cat /etc/esaon' || normalized === 'esaon') {
        playSfx('success')
        appendLines([{ type: 'success', text: PROFILE.esaon }])
        return
      }

      if (normalized === 'sudo summon cats' || normalized === 'summon cats') {
        const activeNow = summonCats()
        appendLines(
          activeNow
            ? [
                {
                  type: 'success',
                  text: '[SUDO] Invocando 4 agentes felinos sobre o shell...',
                },
                {
                  type: 'amber',
                  text: '  /\\_/\\  Lôro · Loki · Efigênia · Margô estão patrulhando por cima do terminal!',
                },
              ]
            : [
                {
                  type: 'info',
                  text: '[SUDO] Lôro, Loki, Efigênia e Margô retornaram para a soneca.',
                },
              ],
        )
        return
      }

      if (normalized === 'goto /admin' || normalized === '/admin' || normalized === 'admin') {
        appendLines([
          { type: 'amber', text: 'Estabelecendo uplink com INTERFACE 2037 // MU-TH-UR 6000...' },
        ])
        openMuthur()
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
    [appendLines, mountRoute, openMuthur, playSfx, summonCats],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void executeCommand(input)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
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
      className="fixed inset-x-0 bottom-9 z-[35] flex w-full cursor-text flex-col overflow-hidden border-t border-surface0 bg-crust/98 shadow-[0_-10px_32px_rgba(0,0,0,0.58)] backdrop-blur-md"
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
            ? 'bg-amber/25'
            : 'bg-mantle/90 hover:bg-amber/15'
        }`}
      >
        <GripHorizontal
          className={`h-3 w-4 transition ${
            isResizing ? 'text-amber' : 'text-surface2 group-hover:text-amber'
          }`}
        />
      </div>

      {/* Pane Title Bar + Quick Chips + Minimize Button */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-between gap-2 border-b border-surface0 bg-mantle px-3 py-1 font-mono text-[11px] sm:px-4"
      >
        <div className="flex shrink-0 items-center gap-2 text-text">
          <TerminalIcon className="h-3.5 w-3.5 text-amber" />
          <span className="font-semibold">zsh</span>
          <span className={isBusy ? 'text-[10px] text-amber' : 'text-[10px] text-phosphor'}>
            {isBusy ? 'FETCHING' : 'READY'}
          </span>
        </div>

        {/* Quick-Access Command Chips */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 overflow-x-auto">
          <span className="hidden text-[10px] tracking-wider text-overlay1 uppercase md:inline">
            quick:
          </span>
          {QUICK_CHIPS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                void executeCommand(cmd)
                inputRef.current?.focus()
              }}
              className="shrink-0 cursor-pointer border border-surface0 bg-panel px-2 py-0.5 font-mono text-[10px] text-subtext1 transition hover:border-amber/70 hover:bg-amber/12 hover:text-amber"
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
        <span className="shrink-0 select-none text-phosphor">
          rodrigo@hal9000 <span className="text-cyan">~</span>{' '}
          <span className="text-amber">%</span>
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Digite um comando (ex: help, top, stack, repos, npx rodrigocnascimento, goto /admin)...'
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Entrada de comando do terminal"
          className="min-w-0 flex-1 bg-transparent text-text placeholder:text-overlay0 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Executar comando"
          className="flex shrink-0 cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-0.5 text-[10px] text-subtext0 transition hover:border-phosphor/60 hover:text-phosphor"
        >
          <span>RUN</span>
          <CornerDownLeft className="h-3 w-3" />
        </button>
      </form>
    </section>
  )
}
