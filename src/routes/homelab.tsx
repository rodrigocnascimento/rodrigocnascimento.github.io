import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Cpu,
  Layers,
  Lock,
  Network,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { HOMELAB_LAYERS } from '~/lib/data'

export const Route = createFileRoute('/homelab')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [3:homelab]' }],
  }),
  component: HomelabPage,
})

const LAYER_ICONS = [Cloud, Network, Layers, Server, Cpu] as const

function HomelabPage() {
  const { playSfx } = useUi()
  const [selectedId, setSelectedId] = useState<string>(HOMELAB_LAYERS[0].id)

  const selectedIndex = Math.max(
    0,
    HOMELAB_LAYERS.findIndex((l) => l.id === selectedId),
  )
  const selectedLayer = HOMELAB_LAYERS[selectedIndex]

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="font-mono text-[11px] tracking-widest text-phosphor uppercase">
            [3:homelab] // INFRAESTRUTURA &amp; TOPOLOGIA SOBERANA
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            Pipeline de Tráfego &amp; Hardening em Bare-Metal (hal9000)
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Selecione qualquer camada da arquitetura abaixo para inspecionar função operacional,
            stack ativa e práticas de defesa em profundidade sem portas WAN expostas.
          </p>
        </div>

        <div className="flex items-center gap-2 border border-phosphor/40 bg-phosphor/10 px-3 py-2 font-mono text-xs text-phosphor">
          <Lock className="h-4 w-4 shrink-0" />
          <span>ZERO INBOUND PORTS</span>
        </div>
      </header>

      {/* Interactive 5-Layer Clickable Pipeline */}
      <section aria-label="Pipeline de topologia clicável" className="tmux-pane p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-overlay1">
          <span>PACKET FLOW :: INTERNET &rarr; EDGE &rarr; MESH &rarr; INGRESS &rarr; HOST &rarr; WORKLOADS</span>
          <span className="text-amber">
            SELECTED: {selectedLayer.step}. {selectedLayer.name}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          {HOMELAB_LAYERS.map((layer, idx) => {
            const Icon = LAYER_ICONS[idx] ?? Server
            const isSelected = layer.id === selectedLayer.id
            const isUpstream = idx < selectedIndex

            return (
              <div key={layer.id} className="relative flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tab')
                    setSelectedId(layer.id)
                  }}
                  aria-pressed={isSelected}
                  className={`flex w-full cursor-pointer flex-col justify-between border p-3.5 text-left font-mono transition ${
                    isSelected
                      ? 'border-amber bg-amber/12 shadow-[0_0_24px_rgba(250,179,135,0.12)]'
                      : isUpstream
                        ? 'border-phosphor/45 bg-crust/90 hover:border-amber/60'
                        : 'border-surface0 bg-crust/80 hover:border-cyan/60 hover:bg-panel/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 font-bold ${
                          isSelected
                            ? 'bg-amber text-crust'
                            : isUpstream
                              ? 'bg-phosphor/20 text-phosphor'
                              : 'bg-surface0 text-subtext0'
                        }`}
                      >
                        {layer.step}
                      </span>
                      <span className="text-overlay1">{layer.zone}</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected
                            ? 'text-amber'
                            : isUpstream
                              ? 'text-phosphor'
                              : 'text-cyan'
                        }`}
                      />
                      <span className="text-xs font-bold leading-tight text-text">
                        {layer.name}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-surface0/80 pt-2 text-[10px] text-overlay1">
                    <span>{layer.latencyBudget}</span>
                    <span className={isSelected ? 'text-amber' : 'text-cyan'}>
                      {isSelected ? 'INSPECTING' : 'VIEW'}
                    </span>
                  </div>
                </button>

                {idx < HOMELAB_LAYERS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden items-center justify-center lg:flex"
                  >
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 ${
                        idx < selectedIndex ? 'text-phosphor' : 'text-surface2'
                      }`}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Active Layer Detailed Telemetry Inspector */}
      <section
        aria-label={`Detalhes da camada ${selectedLayer.name}`}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Left: Role + Metrics */}
        <div className="tmux-pane flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-surface0 pb-3 font-mono text-xs">
              <span className="font-bold text-amber">
                LAYER {selectedLayer.step} // {selectedLayer.zone}
              </span>
              <span className="text-phosphor">{selectedLayer.latencyBudget}</span>
            </div>

            <h2 className="mt-4 font-mono text-lg font-bold text-text sm:text-xl">
              {selectedLayer.name}
            </h2>
            <p className="mt-2 font-mono text-xs text-cyan">{selectedLayer.summary}</p>

            <div className="mt-4 border-l-2 border-amber/70 bg-crust/75 p-3.5 font-sans text-xs leading-relaxed text-subtext1 sm:text-sm">
              {selectedLayer.role}
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-2 font-mono">
            {selectedLayer.metrics.map((metric) => (
              <div key={metric.label} className="border border-surface0 bg-crust p-2.5">
                <dt className="text-[9px] tracking-wider text-overlay1">{metric.label}</dt>
                <dd className="mt-1 text-xs font-bold text-phosphor">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right: Active Stack & Hardening Practices */}
        <div className="grid grid-cols-1 gap-5 lg:col-span-7">
          <div className="tmux-pane p-5">
            <div className="mb-3 flex items-center gap-2 border-b border-surface0 pb-2.5 font-mono text-xs text-cyan">
              <Cpu className="h-4 w-4" />
              <span>ACTIVE_STACK // COMPONENTES EM OPERAÇÃO</span>
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {selectedLayer.activeStack.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 border border-surface0/80 bg-crust/80 px-3 py-2 font-mono text-xs text-text"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="tmux-pane p-5">
            <div className="mb-3 flex items-center gap-2 border-b border-surface0 pb-2.5 font-mono text-xs text-phosphor">
              <ShieldCheck className="h-4 w-4" />
              <span>HARDENING_CONTROLS // DEFESA EM PROFUNDIDADE</span>
            </div>
            <ul className="space-y-2.5">
              {selectedLayer.hardening.map((practice, idx) => (
                <li
                  key={practice}
                  className="flex items-start gap-3 border-b border-surface0/50 pb-2 font-sans text-xs leading-relaxed text-subtext1 last:border-b-0 last:pb-0 sm:text-sm"
                >
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-amber">
                    [{String(idx + 1).padStart(2, '0')}]
                  </span>
                  <span>{practice}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
