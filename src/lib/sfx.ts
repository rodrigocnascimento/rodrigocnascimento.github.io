// Native Web Audio API synthesizer — zero external MP3/WAV assets.
// Simulates a crisp, low-force tactile mechanical key switch (<40g Silakka54 vibe).

export type SfxKind = 'click' | 'tab' | 'command' | 'success' | 'error' | 'alert'

const STORAGE_KEY = 'rodrigo.tui.sfx'

class MechanicalAudioEngine {
  private ctx: AudioContext | null = null
  private enabled = false

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        this.enabled = saved === '1'
      } catch {
        this.enabled = false
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setEnabled(value: boolean): void {
    this.enabled = value
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
      } catch {
        // Ignore storage errors (private browsing / quota)
      }
    }
    if (value) {
      this.play('tab')
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public play(kind: SfxKind = 'click'): void {
    if (!this.enabled) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime

    try {
      switch (kind) {
        case 'click':
          this.synthKeyClick(ctx, now, 1180, 0.032, 0.055)
          break
        case 'tab':
          this.synthKeyClick(ctx, now, 920, 0.038, 0.065)
          this.synthTone(ctx, now + 0.012, 1480, 1120, 0.045, 0.035, 'triangle')
          break
        case 'command':
          this.synthKeyClick(ctx, now, 1340, 0.028, 0.06)
          this.synthTone(ctx, now + 0.01, 520, 760, 0.05, 0.03, 'sine')
          break
        case 'success':
          this.synthTone(ctx, now, 660, 880, 0.06, 0.04, 'triangle')
          this.synthTone(ctx, now + 0.055, 880, 1175, 0.08, 0.04, 'triangle')
          break
        case 'error':
          this.synthTone(ctx, now, 260, 185, 0.09, 0.05, 'sawtooth')
          break
        case 'alert':
          this.synthTone(ctx, now, 440, 440, 0.06, 0.045, 'square')
          this.synthTone(ctx, now + 0.08, 330, 330, 0.1, 0.045, 'square')
          break
      }
    } catch {
      // Never throw on audio synthesis issues
    }
  }

  private synthKeyClick(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    gainPeak: number,
  ): void {
    // Filtered noise transient simulating tactile bump + bottom-out thock
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration))
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      const decay = Math.exp((-i / bufferSize) * 7.5)
      data[i] = (Math.random() * 2 - 1) * decay
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq, startTime)
    filter.Q.setValueAtTime(2.6, startTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(gainPeak, startTime)
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start(startTime)
    noise.stop(startTime + duration)

    // Subtle low body thock
    this.synthTone(ctx, startTime, 210, 95, 0.025, gainPeak * 0.65, 'sine')
  }

  private synthTone(
    ctx: AudioContext,
    startTime: number,
    fromFreq: number,
    toFreq: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType,
  ): void {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(fromFreq, startTime)
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, toFreq), startTime + duration)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(startTime)
    osc.stop(startTime + duration + 0.005)
  }
}

export const sfx = new MechanicalAudioEngine()
