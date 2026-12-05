import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { sfx, type CatVoice, type SfxKind } from '~/lib/sfx'

export type VimMode = 'NORMAL' | 'INSERT'

interface UiContextValue {
  sfxEnabled: boolean
  toggleSfx: () => void
  playSfx: (kind?: SfxKind) => void
  playCatMeow: (voice: CatVoice) => void
  catsActive: boolean
  summonCats: () => boolean
  dismissCats: () => void
  muthurOpen: boolean
  openMuthur: () => void
  closeMuthur: () => void
  vimMode: VimMode
  shellMinimized: boolean
  setShellMinimized: (minimized: boolean) => void
  toggleShellMinimized: () => void
  shellHeightPx: number | null
  setShellHeightPx: (px: number | null) => void
}

const UiContext = createContext<UiContextValue | null>(null)

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return el.isContentEditable
}

export function UiProvider({ children }: { children: ReactNode }) {
  // Deterministic SSR initial state to guarantee zero hydration mismatch
  const [sfxEnabled, setSfxEnabled] = useState(false)
  const [catsActive, setCatsActive] = useState(false)
  const [muthurOpen, setMuthurOpen] = useState(false)
  const [vimMode, setVimMode] = useState<VimMode>('NORMAL')
  const [shellMinimized, setShellMinimized] = useState(false)
  const [shellHeightPx, setShellHeightPx] = useState<number | null>(null)

  useEffect(() => {
    setSfxEnabled(sfx.isEnabled())
  }, [])

  // Sync CSS custom property --shell-dock-height so cats & shell stay locked in step
  useEffect(() => {
    const root = document.documentElement
    if (shellMinimized) {
      root.style.setProperty('--shell-dock-height', '0px')
    } else if (shellHeightPx !== null) {
      root.style.setProperty('--shell-dock-height', `${Math.round(shellHeightPx)}px`)
    } else {
      root.style.setProperty('--shell-dock-height', 'max(20vh, 180px)')
    }
  }, [shellMinimized, shellHeightPx])

  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableElement(e.target)) {
        setVimMode('INSERT')
      }
    }
    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (!isEditableElement(document.activeElement)) {
          setVimMode('NORMAL')
        }
      }, 0)
    }

    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('focusout', handleFocusOut)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
    }
  }, [])

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev
      sfx.setEnabled(next)
      return next
    })
  }, [])

  const playSfx = useCallback((kind: SfxKind = 'click') => {
    sfx.play(kind)
  }, [])

  const playCatMeow = useCallback((voice: CatVoice) => {
    sfx.playMeow(voice)
  }, [])

  const summonCats = useCallback(() => {
    let nextState = true
    setCatsActive((prev) => {
      nextState = !prev
      return nextState
    })
    sfx.play('success')
    return nextState
  }, [])

  const dismissCats = useCallback(() => {
    setCatsActive(false)
  }, [])

  const openMuthur = useCallback(() => {
    setMuthurOpen(true)
    sfx.play('alert')
  }, [])

  const closeMuthur = useCallback(() => {
    setMuthurOpen(false)
    sfx.play('click')
  }, [])

  const toggleShellMinimized = useCallback(() => {
    setShellMinimized((prev) => !prev)
    sfx.play('tab')
  }, [])

  return (
    <UiContext.Provider
      value={{
        sfxEnabled,
        toggleSfx,
        playSfx,
        playCatMeow,
        catsActive,
        summonCats,
        dismissCats,
        muthurOpen,
        openMuthur,
        closeMuthur,
        vimMode,
        shellMinimized,
        setShellMinimized,
        toggleShellMinimized,
        shellHeightPx,
        setShellHeightPx,
      }}
    >
      {children}
    </UiContext.Provider>
  )
}

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext)
  if (!ctx) {
    throw new Error('useUi must be used inside <UiProvider>')
  }
  return ctx
}
