import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { CornerDownLeft, Terminal as TerminalIcon } from 'lucide-react'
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
}

const QUICK_CHIPS = [
  'help',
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
    text: 'rodrigo.is-a.dev :: interactive zsh emulator v2.0 (static client-side runtime)',
  },
  {
    id: 2,
    type: 'info',
    text: 'Digite "help" ou clique em um comando rápido abaixo. Use ↑/↓ para histórico.',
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

function renderTextWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s│]+|mailto:[^\s│]+)/g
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
  const { playSfx, summonCats, openMuthur } = useUi()

  const [history, setHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY)
  const [input, setInput] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number>(-1)
  const [isBusy, setIsBusy] = useState(false)

  const nextIdRef = useRef(INITIAL_HISTORY.length + 1)
  const outputRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const appendLines = useCallback(
    (entries: Array<{ type: TerminalLineType; text: string }>) => {
      setHistory((prev) => [
        ...prev,
        ...entries.map((entry) => ({
          id: nextIdRef.current++,
          type: entry.type,
          text: entry.text,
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
          { type: 'amber', text: 'COMANDOS DISPONÍVEIS // RODRIGO.IS-A.DEV' },
          {
            type: 'output',
            text: [
              '  Comando                  Descrição',
              '  ───────────────────────  ──────────────────────────────────────────────────────',
              '  help                     Exibe esta tabela de comandos suportados',
              '  whoami                   Resumo profissional e áreas de especialidade',
              '  stack                    Linguagens, bancos de dados e infraestrutura',
              '  repos                    Top repositórios públicos (API GitHub + cache 20m)',
              '  gists                    Últimos Gists públicos do GitHub',
              '  articles                 Artigos recentes no DEV.to (leitura & reações)',
              '  npx rodrigocnascimento   Cartão CLI em ASCII com links diretos',
              '  projects | homelab |     Monta e navega para /systems, /homelab ou /ping',
              '  contact | cd articles    (também aceita: systems, ping, open articles)',
              '  cat /etc/esaon | esaon   Exibe o lema operacional ESAON',
              '  sudo summon cats         Invoca Lôro, Loki, Efigênia e Margô na barra Tmux',
              '  goto /admin | /admin     Abre terminal MU-TH-UR 6000 (verificação de runtime)',
              '  clear                    Limpa o buffer do terminal',
            ].join('\n'),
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
              'Senior Backend & Systems Engineer com 20+ anos de experiência construindo',
              'sistemas distribuídos críticos, ferramentas de análise estática (AST/CLI),',
              'APIs de alta confiabilidade e infraestrutura soberana em Linux.',
              '',
              `Base: ${PROFILE.location}  |  Combustível: ${PROFILE.fuel}  |  Input: ${PROFILE.inputDevice}`,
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
          const result = cached && cached.length > 0
            ? { data: cached, source: 'cache' as const }
            : await fetchGitHubRepos(false)

          const repos = result.data.filter((r) => !r.fork).slice(0, 7)

          if (repos.length === 0) {
            appendLines([
              {
                type: 'amber',
                text: '[OFFLINE/RATE-LIMIT] Exibindo índices curados locais (use /systems para refresh):',
              },
              {
                type: 'output',
                text: CURATED_PROJECTS.slice(0, 6)
                  .map(
                    (p) =>
                      `  ★ --  ${p.name.padEnd(23)} [${p.language.padEnd(10)}] ${p.tagline}`,
                  )
                  .join('\n'),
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
                text: repos
                  .map((r) => {
                    const stars = `★ ${String(r.stargazers_count).padStart(2)}`
                    const lang = (r.language ?? 'Text').padEnd(11)
                    const desc = (r.description ?? 'Sem descrição pública').slice(0, 62)
                    return `  ${stars}  ${r.name.padEnd(23)} [${lang}] ${desc}`
                  })
                  .join('\n'),
              },
              {
                type: 'system',
                text: 'Dica: digite "projects" ou pressione [2] para abrir o painel /systems.',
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
          const result = cached && cached.length > 0
            ? { data: cached, source: 'cache' as const }
            : await fetchGitHubGists(false)

          const gists = result.data.slice(0, 6)
          if (gists.length === 0) {
            appendLines([
              {
                type: 'amber',
                text: 'Nenhum Gist público encontrado ou API do GitHub temporariamente indisponível.',
              },
              { type: 'info', text: `Perfil completo: ${PROFILE.links.github}` },
            ])
          } else {
            appendLines([
              {
                type: 'info',
                text: `Últimos Gists públicos (${result.source.toUpperCase()} // ${gists.length} itens):`,
              },
              {
                type: 'output',
                text: gists
                  .map((g) => {
                    const firstFile = Object.values(g.files)[0]?.filename ?? g.id
                    const desc = g.description ? ` — ${g.description.slice(0, 44)}` : ''
                    return `  • ${firstFile}${desc}\n    ${g.html_url}`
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
          const result = cached && cached.length > 0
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
                    `  [${String(idx + 1).padStart(2, '0')}] ${a.title}\n       ${a.reading_time_minutes} min read · ♥ ${a.positive_reactions_count} reactions · ${a.url}`,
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
        appendLines([
          {
            type: 'amber',
            text: [
              '╭────────────────────────────────────────────────────────────────╮',
              '│                                                                │',
              '│   Rodrigo Nascimento  /  @rodrigocnascimento                   │',
              '│   Senior Backend & Systems Engineer · Belém, PA // BR          │',
              '│                                                                │',
              '│   while (true) { build(); ship(); learn(); repeat(); }         │',
              '│                                                                │',
              '│   Web:       https://rodrigo.is-a.dev                          │',
              '│   GitHub:    https://github.com/rodrigocnascimento             │',
              '│   Codeberg:  https://codeberg.org/rodrigocnascimento           │',
              '│   DEV.to:    https://dev.to/rodrigocnascimento                 │',
              '│   X:         https://x.com/_whiletruedo                        │',
              '│   Card:      npx rodrigocnascimento                            │',
              '│                                                                │',
              '╰────────────────────────────────────────────────────────────────╯',
            ].join('\n'),
          },
        ])
        return
      }

      // Navigation commands with 300ms mount transition
      if (normalized === 'projects' || normalized === 'systems' || normalized === 'cd systems' || normalized === 'goto /systems') {
        mountRoute('/systems', 'ENGENHARIA & OPEN SOURCE')
        return
      }

      if (
        normalized === 'cd articles' ||
        normalized === 'open articles' ||
        normalized === 'goto /articles' ||
        normalized === 'blog'
      ) {
        mountRoute('/articles', 'ARTIGOS TÉCNICOS')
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
                  text: '[SUDO] Invocando 4 agentes felinos sobre a barra Tmux...',
                },
                {
                  type: 'amber',
                  text: '  /\\_/\\  Lôro · Loki · Efigênia · Margô estão patrulhando o status bar!',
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

  const handleContainerClick = () => {
    // Allow users to highlight/copy output text without stealing focus mid-selection
    const selection = window.getSelection()
    if (selection && selection.toString().length > 0) return
    inputRef.current?.focus()
  }

  return (
    <section
      aria-label="Interactive Zsh Shell"
      onClick={handleContainerClick}
      className="tmux-pane flex cursor-text flex-col overflow-hidden"
    >
      {/* Pane Title Bar */}
      <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-2 text-text">
          <TerminalIcon className="h-3.5 w-3.5 text-amber" />
          <span className="font-semibold">zsh :: interactive-shell</span>
          <span className="hidden text-overlay1 sm:inline">— client-side</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-overlay1">
          <span className={isBusy ? 'text-amber' : 'text-phosphor'}>
            {isBusy ? 'FETCHING...' : 'READY'}
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">CTRL+L clear</span>
        </div>
      </div>

      {/* Terminal Output Scrollback */}
      <div
        ref={outputRef}
        className="h-72 overflow-y-auto bg-crust/85 px-4 py-3 font-mono text-xs leading-relaxed sm:h-80"
      >
        {history.length === 0 ? (
          <div className="text-overlay0">
            Terminal limpo. Digite <span className="text-amber">help</span> para listar os comandos.
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((entry) => (
              <pre
                key={entry.id}
                className={`whitespace-pre-wrap break-words font-mono ${LINE_STYLE_MAP[entry.type]}`}
              >
                {renderTextWithLinks(entry.text)}
              </pre>
            ))}
          </div>
        )}
      </div>

      {/* Quick-Access Command Chips */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-1.5 border-t border-surface0 bg-mantle/90 px-3 py-2"
      >
        <span className="mr-1 font-mono text-[10px] tracking-wider text-overlay1 uppercase">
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
            className="cursor-pointer border border-surface0 bg-base px-2 py-0.5 font-mono text-[11px] text-subtext1 transition hover:border-amber/70 hover:bg-amber/12 hover:text-amber"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-surface0 bg-crust px-4 py-2.5 font-mono text-xs"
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
          placeholder='Digite um comando (ex: help, stack, repos, goto /admin)...'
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
          className="flex shrink-0 cursor-pointer items-center gap-1 border border-surface0 bg-base px-2 py-1 text-[10px] text-subtext0 transition hover:border-phosphor/60 hover:text-phosphor"
        >
          <span>RUN</span>
          <CornerDownLeft className="h-3 w-3" />
        </button>
      </form>
    </section>
  )
}
