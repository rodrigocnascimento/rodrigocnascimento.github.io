import { useCallback, useRef, useState } from 'react'
import { useUi } from '~/context/ui-context'
import type { CatVoice } from '~/lib/sfx'

interface CatAgent {
  voice: CatVoice
  name: string
  meowText: string
  colorClass: string
  durationSec: number
  delaySec: number
  eyes: string
}

const CATS: CatAgent[] = [
  {
    voice: 'loro',
    name: 'Lôro',
    meowText: 'mrrrow~',
    colorClass: 'text-amber',
    durationSec: 22,
    delaySec: 0,
    eyes: 'o.o',
  },
  {
    voice: 'loki',
    name: 'Loki',
    meowText: 'prrp-miau!',
    colorClass: 'text-cyan',
    durationSec: 26,
    delaySec: -5.5,
    eyes: '>.<',
  },
  {
    voice: 'efigenia',
    name: 'Efigênia',
    meowText: 'miaaau~',
    colorClass: 'text-phosphor',
    durationSec: 24,
    delaySec: -11,
    eyes: '^.^',
  },
  {
    voice: 'margo',
    name: 'Margô',
    meowText: 'mew! ♪',
    colorClass: 'text-mauve',
    durationSec: 28,
    delaySec: -17,
    eyes: 'o.o',
  },
]

export function CatsParade() {
  const { catsActive, playCatMeow } = useUi()
  const [meowing, setMeowing] = useState<Partial<Record<CatVoice, boolean>>>({})
  const timersRef = useRef<Partial<Record<CatVoice, number>>>({})

  const handleCatClick = useCallback(
    (cat: CatAgent) => {
      playCatMeow(cat.voice)
      setMeowing((prev) => ({ ...prev, [cat.voice]: true }))

      const existing = timersRef.current[cat.voice]
      if (existing) {
        window.clearTimeout(existing)
      }
      timersRef.current[cat.voice] = window.setTimeout(() => {
        setMeowing((prev) => ({ ...prev, [cat.voice]: false }))
      }, 1100)
    },
    [playCatMeow],
  )

  if (!catsActive) return null

  return (
    <div aria-label="Patrulha de gatos" className="pointer-events-none fixed inset-x-0 bottom-0 z-[45]">
      {CATS.map((cat) => {
        const isMeowing = Boolean(meowing[cat.voice])
        return (
          <div
            key={cat.voice}
            className="cat-walker"
            style={{
              animationDuration: `${cat.durationSec}s`,
              animationDelay: `${cat.delaySec}s`,
            }}
          >
            <button
              type="button"
              onClick={() => handleCatClick(cat)}
              title={`Clique em ${cat.name} para ouvir o miado`}
              aria-label={`${cat.name}: clique para miar`}
              className="cat-sprite pointer-events-auto cursor-pointer border-0 bg-transparent p-0 font-mono leading-none select-none focus:outline-none"
            >
              {isMeowing ? (
                <span
                  className={`mb-1 rounded-xs border border-amber/70 bg-crust px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${cat.colorClass} shadow-[0_0_10px_rgba(250,179,135,0.3)]`}
                >
                  {cat.meowText}
                </span>
              ) : (
                <span className="mb-0.5 rounded-xs border border-surface0 bg-crust/95 px-1.5 py-0.5 text-[10px] tracking-wider text-subtext1">
                  {cat.name}
                </span>
              )}
              <pre
                className={`text-[11px] font-semibold tracking-tight transition-transform duration-150 ${
                  isMeowing ? '-translate-y-1 scale-110' : ''
                } ${cat.colorClass} drop-shadow-[0_0_6px_rgba(17,17,27,0.95)]`}
              >
{` /\\_/\\
(${isMeowing ? '^o^' : cat.eyes})~
 /   \\`}
              </pre>
            </button>
          </div>
        )
      })}
    </div>
  )
}
