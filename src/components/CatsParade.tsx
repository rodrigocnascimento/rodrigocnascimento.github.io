import { useUi } from '~/context/ui-context'

interface CatAgent {
  name: string
  colorClass: string
  durationSec: number
  delaySec: number
  eyes: string
}

const CATS: CatAgent[] = [
  { name: 'Lôro', colorClass: 'text-amber', durationSec: 22, delaySec: 0, eyes: 'o.o' },
  { name: 'Loki', colorClass: 'text-cyan', durationSec: 26, delaySec: -5.5, eyes: '>.<' },
  { name: 'Efigênia', colorClass: 'text-phosphor', durationSec: 24, delaySec: -11, eyes: '^.^' },
  { name: 'Margô', colorClass: 'text-mauve', durationSec: 28, delaySec: -17, eyes: 'o.o' },
]

export function CatsParade() {
  const { catsActive } = useUi()

  if (!catsActive) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-[45]">
      {CATS.map((cat) => (
        <div
          key={cat.name}
          className="cat-walker"
          style={{
            animationDuration: `${cat.durationSec}s`,
            animationDelay: `${cat.delaySec}s`,
          }}
        >
          <div className="cat-sprite font-mono leading-none select-none">
            <span className="mb-0.5 rounded-xs border border-surface0 bg-crust/95 px-1.5 py-0.5 text-[10px] tracking-wider text-subtext1">
              {cat.name}
            </span>
            <pre className={`text-[11px] font-semibold tracking-tight ${cat.colorClass} drop-shadow-[0_0_6px_rgba(17,17,27,0.9)]`}>
{` /\\_/\\
(${cat.eyes})~
 /   \\`}
            </pre>
          </div>
        </div>
      ))}
    </div>
  )
}
