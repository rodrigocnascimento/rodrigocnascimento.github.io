import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Compass,
  GitBranch,
  Layers,
  Network,
  Radio,
  Terminal,
} from 'lucide-react'
import { TelemetryPanel } from '~/components/TelemetryClock'
import { useUi } from '~/context/ui-context'
import { PROFILE } from '~/lib/data'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [0:boot]' }],
  }),
  component: BootHeroPage,
})

const FASTFETCH_ROWS = [
  { key: 'Role', value: 'Senior Backend & Systems Engineer', color: 'text-amber' },
  {
    key: 'Experience',
    value: '20+ anos · sistemas distribuídos críticos, AST/CLI & infra',
    color: 'text-text',
  },
  { key: 'Languages', value: 'Go · TypeScript · Node.js · Python · Zsh/Bash', color: 'text-cyan' },
  { key: 'Databases', value: 'PostgreSQL · Redis · MongoDB', color: 'text-text' },
  {
    key: 'Infra',
    value: 'Debian · Podman rootless · K3s · CF Tunnels · Tailscale · Ansible',
    color: 'text-phosphor',
  },
  { key: 'Workstation', value: 'Neovim · Tmux · Lualine · Silakka54 (<40g)', color: 'text-subtext1' },
  { key: 'Forgejo', value: 'git.homelaberson.space/neosoro', color: 'text-amber' },
  { key: 'Philosophy', value: PROFILE.esaon, color: 'text-mauve' },
] as const

const PALETTE_SWATCHES = [
  '#11111B',
  '#1E1E2E',
  '#313244',
  '#CDD6F4',
  '#FAB387',
  '#A6E3A1',
  '#89B4FA',
  '#F38BA8',
]

const ENGINEERING_PILLARS = [
  {
    code: '01',
    title: 'Sistemas Distribuídos & Backend',
    detail:
      'APIs tolerantes a falhas, modelagem de dados em PostgreSQL/Redis e serviços de baixa latência em Go e TypeScript.',
    accent: 'text-amber',
  },
  {
    code: '02',
    title: 'Ferramentas AST, Linters & CLIs',
    detail:
      'Parsers estáticos, automação determinística de repositórios e experiências de linha de comando rápidas e previsíveis.',
    accent: 'text-cyan',
  },
  {
    code: '03',
    title: 'Infraestrutura Soberana',
    detail:
      'Bare-metal Debian (hal9000), Podman rootless, K3s, Forgejo self-hosted, Tailscale Mesh e Zero-Trust via Cloudflare Tunnels.',
    accent: 'text-phosphor',
  },
] as const

function BootHeroPage() {
  const { playSfx } = useUi()

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Column: Telemetry Display */}
      <div className="lg:col-span-4">
        <TelemetryPanel />
      </div>

      {/* Right Column: fastfetch Bio + Engineering Pillars */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {/* fastfetch Pane */}
        <section aria-label="fastfetch system overview" className="tmux-pane overflow-hidden">
          <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-2 font-mono text-[11px]">
            <span className="text-phosphor">
              <span className="text-amber">$</span> fastfetch --profile rodrigo
            </span>
            <span className="text-overlay1">[0:boot]</span>
          </div>

          <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 md:grid-cols-12">
            {/* Minimalist Technical Emblem */}
            <div className="flex flex-col items-center justify-center border border-surface0/80 bg-crust/75 p-4 md:col-span-4">
              <svg
                viewBox="0 0 120 120"
                className="h-24 w-24"
                role="img"
                aria-label="Rodrigo Nascimento TUI Emblem"
              >
                <rect
                  x="6"
                  y="6"
                  width="108"
                  height="108"
                  fill="none"
                  stroke="#313244"
                  strokeWidth="1.5"
                />
                <rect
                  x="14"
                  y="14"
                  width="92"
                  height="92"
                  fill="none"
                  stroke="#fab387"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <path
                  d="M34 40 L58 60 L34 80"
                  fill="none"
                  stroke="#a6e3a1"
                  strokeWidth="4.5"
                  strokeLinecap="square"
                />
                <line x1="64" y1="80" x2="90" y2="80" stroke="#89b4fa" strokeWidth="4.5" />
                <circle cx="90" cy="36" r="4" fill="#fab387" />
              </svg>
              <div className="mt-3 text-center font-mono text-[11px]">
                <div className="font-semibold text-amber">rodrigo@hal9000</div>
                <div className="mt-0.5 text-[10px] text-overlay1">
                  while (true) &#123; ship(); &#125;
                </div>
              </div>
              <div
                className="mt-3 flex items-center gap-1"
                aria-label="Catppuccin Mocha + Phosphor swatches"
              >
                {PALETTE_SWATCHES.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="h-2.5 w-3 border border-surface1/50"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Bio & Specs */}
            <div className="flex flex-col justify-between md:col-span-8">
              <div>
                <div className="mb-2.5 border-b border-surface0 pb-2 font-mono text-xs">
                  <span className="font-semibold text-phosphor">rodrigo</span>
                  <span className="text-overlay1">@</span>
                  <span className="font-semibold text-cyan">is-a.dev</span>
                  <span className="ml-2 text-overlay0">— Senior Software Engineer</span>
                </div>

                <dl className="space-y-1.5 font-mono text-xs">
                  {FASTFETCH_ROWS.map((row) => (
                    <div key={row.key} className="grid grid-cols-12 gap-2">
                      <dt className="col-span-4 text-overlay1 sm:col-span-3">{row.key}</dt>
                      <dd className={`col-span-8 sm:col-span-9 ${row.color}`}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="mt-4 border-t border-surface0/80 pt-3 font-sans text-xs leading-relaxed text-subtext0 sm:text-sm">
                Projeto arquiteturas resilientes de backend, ferramentas de linha de comando
                baseadas em AST e infraestrutura bare-metal soberana. Foco em software simples,
                observável e durável — sem complexidade acidental.
              </p>
            </div>
          </div>

          {/* Quick Jump Panels */}
          <div className="grid grid-cols-2 border-t border-surface0 bg-mantle/70 font-mono text-xs sm:grid-cols-4">
            <Link
              to="/systems"
              onClick={() => playSfx('tab')}
              className="group flex items-center justify-between border-r border-b border-surface0 px-3.5 py-2.5 text-subtext1 transition hover:bg-panel hover:text-amber sm:border-b-0"
            >
              <span className="flex items-center gap-1.5">
                <Boxes className="h-3.5 w-3.5 text-amber" />
                /systems
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-overlay1 transition group-hover:text-amber" />
            </Link>
            <Link
              to="/articles"
              onClick={() => playSfx('tab')}
              className="group flex items-center justify-between border-b border-surface0 px-3.5 py-2.5 text-subtext1 transition hover:bg-panel hover:text-cyan sm:border-r sm:border-b-0"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-cyan" />
                /articles
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-overlay1 transition group-hover:text-cyan" />
            </Link>
            <Link
              to="/homelab"
              onClick={() => playSfx('tab')}
              className="group flex items-center justify-between border-r border-surface0 px-3.5 py-2.5 text-subtext1 transition hover:bg-panel hover:text-phosphor"
            >
              <span className="flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-phosphor" />
                /homelab
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-overlay1 transition group-hover:text-phosphor" />
            </Link>
            <Link
              to="/ping"
              onClick={() => playSfx('tab')}
              className="group flex items-center justify-between px-3.5 py-2.5 text-subtext1 transition hover:bg-panel hover:text-mauve"
            >
              <span className="flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-mauve" />
                /ping
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-overlay1 transition group-hover:text-mauve" />
            </Link>
          </div>
        </section>

        {/* Engineering Pillars & Shell Usage Banner */}
        <section aria-label="Pilares de engenharia" className="tmux-pane overflow-hidden">
          <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-2 font-mono text-[11px]">
            <span className="flex items-center gap-2 text-cyan">
              <Layers className="h-3.5 w-3.5" />
              ENGINEERING_FOCUS // CORE DOMAINS
            </span>
            <a
              href={PROFILE.links.forgejo}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => playSfx('click')}
              className="flex items-center gap-1 text-amber transition hover:underline"
            >
              <GitBranch className="h-3 w-3" />
              <span>git.homelaberson.space/neosoro</span>
            </a>
          </div>

          <div className="grid grid-cols-1 divide-y divide-surface0 md:grid-cols-3 md:divide-x md:divide-y-0">
            {ENGINEERING_PILLARS.map((pillar) => (
              <div key={pillar.code} className="p-4">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className={`font-bold ${pillar.accent}`}>[{pillar.code}]</span>
                  <h2 className="font-semibold text-text">{pillar.title}</h2>
                </div>
                <p className="mt-2 font-sans text-xs leading-relaxed text-subtext0">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface0 bg-crust/75 px-4 py-2.5 font-mono text-[11px] text-subtext0">
            <span className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-phosphor" />
              Shell interativo acoplado no rodapé: experimente{' '}
              <span className="text-amber">top</span>,{' '}
              <span className="text-cyan">npx rodrigocnascimento</span> ou{' '}
              <span className="text-phosphor">sudo summon cats</span>.
            </span>
            <span className="flex items-center gap-1 text-overlay1">
              <Compass className="h-3.5 w-3.5" />
              ESAON
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}
