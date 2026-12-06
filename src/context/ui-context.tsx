import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  CTF_CLUES,
  sha256Hex,
  type AuditStage,
  type AuditTrailEvent,
  type SecurityLevel,
} from '~/lib/ctf'
import { sfx, type CatVoice, type SfxKind } from '~/lib/sfx'

export type VimMode = 'NORMAL' | 'INSERT'
export type ThemePalette = 'mocha' | 'phosphor' | 'gruvbox' | 'tokyo'

const CTF_STORAGE_KEY = 'rodrigo.ctf.state.v1'
const ADMIN_PREFS_STORAGE_KEY = 'rodrigo.admin.prefs.v1'

interface PersistedCtfState {
  securityLevel: SecurityLevel
  decodedClues: string[]
  challengeHash: string | null
  level1StartedAt: number | null
  breachDurationMs: number | null
  auditTrail: AuditTrailEvent[]
}

export interface AdminPreferences {
  themePalette: ThemePalette
  crtScanlines: boolean
  showBreachedAtmosphere: boolean
  catSpeed: number
  catMultiplier: 1 | 2 | 3
  hackerName: string
}

const DEFAULT_CTF_STATE: PersistedCtfState = {
  securityLevel: 0,
  decodedClues: [],
  challengeHash: null,
  level1StartedAt: null,
  breachDurationMs: null,
  auditTrail: [],
}

export const DEFAULT_ADMIN_PREFS: AdminPreferences = {
  themePalette: 'mocha',
  crtScanlines: false,
  showBreachedAtmosphere: true,
  catSpeed: 1,
  catMultiplier: 1,
  hackerName: '',
}

export interface ClueDecodeOutcome {
  matchedClue?: string
  newlyDecoded: boolean
  promotedToLevel1: boolean
  decodedCount: number
}

interface UiContextValue {
  sfxEnabled: boolean
  toggleSfx: () => void
  playSfx: (kind?: SfxKind) => void
  playCatMeow: (voice: CatVoice) => void
  catsActive: boolean
  setCatsActive: (active: boolean) => void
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
  // OSINT CTF State
  securityLevel: SecurityLevel
  decodedClues: string[]
  challengeHash: string | null
  level1StartedAt: number | null
  breachDurationMs: number | null
  auditTrail: AuditTrailEvent[]
  recordAuditEvent: (stage: AuditStage, command: string, detail: string) => void
  recordDecodedText: (decodedText: string) => ClueDecodeOutcome
  registerDigChallenge: (
    tokenPlain: string,
    headerId?: number,
  ) => Promise<{ promotedToLevel1: boolean }>
  verifyEscalationPassword: (candidate: string) => Promise<boolean>
  resetCtf: () => void
  // Root Admin Preferences
  adminPrefs: AdminPreferences
  updateAdminPrefs: (patch: Partial<AdminPreferences>) => void
  resetAdminPrefs: () => void
}

const UiContext = createContext<UiContextValue | null>(null)

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return el.isContentEditable
}

function readPersistedCtf(): PersistedCtfState {
  if (typeof window === 'undefined') return DEFAULT_CTF_STATE
  try {
    const raw = window.localStorage.getItem(CTF_STORAGE_KEY)
    if (!raw) return DEFAULT_CTF_STATE
    const parsed = JSON.parse(raw) as Partial<PersistedCtfState>
    const lvl = parsed.securityLevel === 2 ? 2 : parsed.securityLevel === 1 ? 1 : 0
    return {
      securityLevel: lvl,
      decodedClues: Array.isArray(parsed.decodedClues)
        ? parsed.decodedClues.filter((x): x is string => typeof x === 'string')
        : [],
      challengeHash: typeof parsed.challengeHash === 'string' ? parsed.challengeHash : null,
      level1StartedAt: typeof parsed.level1StartedAt === 'number' ? parsed.level1StartedAt : null,
      breachDurationMs:
        typeof parsed.breachDurationMs === 'number' ? parsed.breachDurationMs : null,
      auditTrail: Array.isArray(parsed.auditTrail)
        ? parsed.auditTrail.filter(
            (ev): ev is AuditTrailEvent =>
              Boolean(ev) &&
              typeof ev.id === 'string' &&
              typeof ev.timestamp === 'number' &&
              typeof ev.stage === 'string' &&
              typeof ev.command === 'string' &&
              typeof ev.detail === 'string',
          )
        : [],
    }
  } catch {
    return DEFAULT_CTF_STATE
  }
}

function readPersistedAdminPrefs(): AdminPreferences {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_PREFS
  try {
    const raw = window.localStorage.getItem(ADMIN_PREFS_STORAGE_KEY)
    if (!raw) return DEFAULT_ADMIN_PREFS
    const parsed = JSON.parse(raw) as Partial<AdminPreferences>
    const palette: ThemePalette =
      parsed.themePalette === 'phosphor' ||
      parsed.themePalette === 'gruvbox' ||
      parsed.themePalette === 'tokyo'
        ? parsed.themePalette
        : 'mocha'
    const mult = parsed.catMultiplier === 2 || parsed.catMultiplier === 3 ? parsed.catMultiplier : 1
    const speed =
      typeof parsed.catSpeed === 'number' && parsed.catSpeed >= 0.5 && parsed.catSpeed <= 2.5
        ? parsed.catSpeed
        : 1
    return {
      themePalette: palette,
      crtScanlines: Boolean(parsed.crtScanlines),
      showBreachedAtmosphere:
        typeof parsed.showBreachedAtmosphere === 'boolean' ? parsed.showBreachedAtmosphere : true,
      catSpeed: speed,
      catMultiplier: mult,
      hackerName: typeof parsed.hackerName === 'string' ? parsed.hackerName : '',
    }
  } catch {
    return DEFAULT_ADMIN_PREFS
  }
}

function persistJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage errors
  }
}

export function UiProvider({ children }: { children: ReactNode }) {
  // Deterministic SSR initial state to guarantee zero hydration mismatch
  const [sfxEnabled, setSfxEnabled] = useState(false)
  const [catsActive, setCatsActive] = useState(false)
  const [muthurOpen, setMuthurOpen] = useState(false)
  const [vimMode, setVimMode] = useState<VimMode>('NORMAL')
  const [shellMinimized, setShellMinimized] = useState(false)
  const [shellHeightPx, setShellHeightPx] = useState<number | null>(null)
  const [ctf, setCtf] = useState<PersistedCtfState>(DEFAULT_CTF_STATE)
  const [adminPrefs, setAdminPrefs] = useState<AdminPreferences>(DEFAULT_ADMIN_PREFS)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setSfxEnabled(sfx.isEnabled())
    setCtf(readPersistedCtf())
    setAdminPrefs(readPersistedAdminPrefs())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    persistJson(CTF_STORAGE_KEY, ctf)
  }, [ctf, hydrated])

  useEffect(() => {
    if (!hydrated) return
    persistJson(ADMIN_PREFS_STORAGE_KEY, adminPrefs)
  }, [adminPrefs, hydrated])

  // Sync breached visual attribute & root theme palette on <html>
  useEffect(() => {
    const root = document.documentElement
    if (ctf.securityLevel === 2 && adminPrefs.showBreachedAtmosphere) {
      root.setAttribute('data-breached', 'true')
    } else {
      root.removeAttribute('data-breached')
    }

    if (adminPrefs.themePalette === 'mocha') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', adminPrefs.themePalette)
    }
  }, [ctf.securityLevel, adminPrefs.showBreachedAtmosphere, adminPrefs.themePalette])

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

  const createAuditEntry = (
    stage: AuditStage,
    command: string,
    detail: string,
    timestamp = Date.now(),
  ): AuditTrailEvent => ({
    id: `${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    stage,
    command,
    detail,
  })

  const recordAuditEvent = useCallback((stage: AuditStage, command: string, detail: string) => {
    setCtf((prev) => ({
      ...prev,
      auditTrail: [...prev.auditTrail.slice(-29), createAuditEntry(stage, command, detail)],
    }))
  }, [])

  const recordDecodedText = useCallback(
    (decodedText: string): ClueDecodeOutcome => {
      const clean = decodedText.trim()

      // Record when the player decodes the salted x-token-hint password!
      if (/^glittering-prizes-\d+$/.test(clean)) {
        setCtf((prev) => ({
          ...prev,
          auditTrail: [
            ...prev.auditTrail.slice(-29),
            createAuditEntry(
              'DECODE',
              'echo "<x-token-hint>" | base64 -d',
              'Token salted de escalação decodificado via base64 -d',
            ),
          ],
        }))
        return {
          newlyDecoded: false,
          promotedToLevel1: false,
          decodedCount: ctf.decodedClues.length,
        }
      }

      const matched = CTF_CLUES.find((c) => c.plain === clean)
      if (!matched) {
        return {
          newlyDecoded: false,
          promotedToLevel1: false,
          decodedCount: ctf.decodedClues.length,
        }
      }

      const alreadyHas = ctf.decodedClues.includes(matched.id)
      const nextClues = alreadyHas ? ctf.decodedClues : [...ctf.decodedClues, matched.id]
      const allDiscovered = CTF_CLUES.every((c) => nextClues.includes(c.id))
      const promotedToLevel1 = allDiscovered && ctf.securityLevel === 0

      if (!alreadyHas || promotedToLevel1) {
        const now = Date.now()
        setCtf((prev) => {
          const merged = prev.decodedClues.includes(matched.id)
            ? prev.decodedClues
            : [...prev.decodedClues, matched.id]
          const ready = CTF_CLUES.every((c) => merged.includes(c.id))
          const nextLevel: SecurityLevel = ready && prev.securityLevel === 0 ? 1 : prev.securityLevel
          const additions: AuditTrailEvent[] = []
          if (!prev.decodedClues.includes(matched.id)) {
            additions.push(
              createAuditEntry(
                'DECODE',
                `echo "${matched.b64}" | base64 -d`,
                `Fragmento decodificado (${merged.length}/3): "${matched.plain}"`,
                now,
              ),
            )
          }
          if (ready && prev.securityLevel === 0) {
            additions.push(
              createAuditEntry(
                'LEVEL',
                'SECURITY LEVEL 0 -> 1',
                'Pista completa montada ("dig into _cf.rodrigo.is-a.dev") — cronômetro iniciado',
                now + 1,
              ),
            )
          }
          return {
            ...prev,
            decodedClues: merged,
            securityLevel: nextLevel,
            level1StartedAt:
              nextLevel >= 1 && prev.level1StartedAt === null ? now : prev.level1StartedAt,
            auditTrail: [...prev.auditTrail, ...additions].slice(-30),
          }
        })
      }

      return {
        matchedClue: matched.plain,
        newlyDecoded: !alreadyHas,
        promotedToLevel1,
        decodedCount: nextClues.length,
      }
    },
    [ctf.decodedClues, ctf.securityLevel],
  )

  const registerDigChallenge = useCallback(
    async (
      tokenPlain: string,
      headerId?: number,
    ): Promise<{ promotedToLevel1: boolean }> => {
      const hash = await sha256Hex(tokenPlain)
      let promotedToLevel1 = false
      const now = Date.now()

      setCtf((prev) => {
        const shouldPromote = prev.securityLevel === 0
        if (shouldPromote) promotedToLevel1 = true
        const additions: AuditTrailEvent[] = []
        if (shouldPromote) {
          additions.push(
            createAuditEntry(
              'LEVEL',
              'SECURITY LEVEL 0 -> 1',
              'Reconhecimento DNS direto detectado — cronômetro iniciado',
              now,
            ),
          )
        }
        additions.push(
          createAuditEntry(
            'DNS',
            'dig _cf.rodrigo.is-a.dev',
            `x-token-hint capturado (salt headerId=${headerId ?? 'random'}, sha256=${hash.slice(0, 12)}...)`,
            now + 1,
          ),
        )
        return {
          ...prev,
          challengeHash: hash,
          securityLevel: shouldPromote ? 1 : prev.securityLevel,
          level1StartedAt: prev.level1StartedAt ?? now,
          auditTrail: [...prev.auditTrail, ...additions].slice(-30),
        }
      })

      return { promotedToLevel1 }
    },
    [],
  )

  const verifyEscalationPassword = useCallback(
    async (candidate: string): Promise<boolean> => {
      if (!ctf.challengeHash) return false
      const candidateHash = await sha256Hex(candidate.trim())
      if (candidateHash !== ctf.challengeHash) {
        setCtf((prev) => ({
          ...prev,
          auditTrail: [
            ...prev.auditTrail.slice(-29),
            createAuditEntry('AUTH', 'sudo su', 'Falha de autenticação — hash SHA-256 divergente'),
          ],
        }))
        return false
      }

      const now = Date.now()
      setCtf((prev) => {
        const duration = prev.breachDurationMs ?? Math.max(0, now - (prev.level1StartedAt ?? now))
        return {
          ...prev,
          securityLevel: 2,
          level1StartedAt: prev.level1StartedAt ?? now,
          breachDurationMs: duration,
          auditTrail: [
            ...prev.auditTrail.slice(-29),
            createAuditEntry(
              'BREACH',
              'sudo su -> MUTHUR#',
              'Autenticação SHA-256 confirmada — privilégios ROOT liberados (Security Leaked)',
              now,
            ),
          ],
        }
      })
      sfx.play('alert')
      return true
    },
    [ctf.challengeHash],
  )

  const updateAdminPrefs = useCallback((patch: Partial<AdminPreferences>) => {
    setAdminPrefs((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetAdminPrefs = useCallback(() => {
    setAdminPrefs(DEFAULT_ADMIN_PREFS)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(ADMIN_PREFS_STORAGE_KEY)
      } catch {
        // ignore
      }
    }
    sfx.play('click')
  }, [])

  const resetCtf = useCallback(() => {
    setCtf(DEFAULT_CTF_STATE)
    setAdminPrefs(DEFAULT_ADMIN_PREFS)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CTF_STORAGE_KEY)
        window.localStorage.removeItem(ADMIN_PREFS_STORAGE_KEY)
      } catch {
        // ignore
      }
    }
    sfx.play('click')
  }, [])

  return (
    <UiContext.Provider
      value={{
        sfxEnabled,
        toggleSfx,
        playSfx,
        playCatMeow,
        catsActive,
        setCatsActive,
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
        securityLevel: ctf.securityLevel,
        decodedClues: ctf.decodedClues,
        challengeHash: ctf.challengeHash,
        level1StartedAt: ctf.level1StartedAt,
        breachDurationMs: ctf.breachDurationMs,
        auditTrail: ctf.auditTrail,
        recordAuditEvent,
        recordDecodedText,
        registerDigChallenge,
        verifyEscalationPassword,
        resetCtf,
        adminPrefs,
        updateAdminPrefs,
        resetAdminPrefs,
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
