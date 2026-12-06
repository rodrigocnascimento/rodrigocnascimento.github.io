// Native Web Audio API synthesizer — zero external MP3/WAV assets.
// Simulates tactile mechanical key switches (<40g Silakka54 vibe) and 4 distinct cat meows.

export type SfxKind = 'click' | 'tab' | 'command' | 'success' | 'error' | 'alert'
export type CatVoice = 'loro' | 'loki' | 'efigenia' | 'margo'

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

  /**
   * Direct user click on a cat always synthesizes that cat's unique vocal contour
   * (formant-filtered pitch glide + subtle vibrato), regardless of keyboard SFX toggle.
   */
  public playMeow(voice: CatVoice): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime

    try {
      switch (voice) {
        case 'loro':
          // Deep, warm relaxed baritone meow ("mrrrow~")
          this.synthMeowContour(ctx, now, {
            startFreq: 310,
            peakFreq: 420,
            endFreq: 255,
            peakRatio: 0.38,
            duration: 0.54,
            formantStart: 620,
            formantPeak: 1150,
            formantEnd: 520,
            vibratoRate: 5.5,
            vibratoDepth: 8,
            gain: 0.13,
            wave: 'sawtooth',
          })
          break

        case 'loki':
          // Playful mischievous trill-chirp followed by a snappy meow ("prrp-miau!")
          this.synthMeowContour(ctx, now, {
            startFreq: 520,
            peakFreq: 760,
            endFreq: 690,
            peakRatio: 0.6,
            duration: 0.13,
            formantStart: 950,
            formantPeak: 1850,
            formantEnd: 1400,
            vibratoRate: 24,
            vibratoDepth: 28,
            gain: 0.11,
            wave: 'triangle',
          })
          this.synthMeowContour(ctx, now + 0.15, {
            startFreq: 640,
            peakFreq: 860,
            endFreq: 510,
            peakRatio: 0.32,
            duration: 0.3,
            formantStart: 1050,
            formantPeak: 2100,
            formantEnd: 880,
            vibratoRate: 7,
            vibratoDepth: 12,
            gain: 0.12,
            wave: 'sawtooth',
          })
          break

        case 'efigenia':
          // Regal, expressive melodic alto meow ("miaaau~")
          this.synthMeowContour(ctx, now, {
            startFreq: 450,
            peakFreq: 660,
            endFreq: 410,
            peakRatio: 0.42,
            duration: 0.6,
            formantStart: 850,
            formantPeak: 1750,
            formantEnd: 740,
            vibratoRate: 6.2,
            vibratoDepth: 14,
            gain: 0.12,
            wave: 'sawtooth',
          })
          break

        case 'margo':
          // Sweet, bright high-pitched tiny meow ("mew!")
          this.synthMeowContour(ctx, now, {
            startFreq: 740,
            peakFreq: 1020,
            endFreq: 710,
            peakRatio: 0.36,
            duration: 0.33,
            formantStart: 1350,
            formantPeak: 2550,
            formantEnd: 1200,
            vibratoRate: 8,
            vibratoDepth: 10,
            gain: 0.11,
            wave: 'triangle',
          })
          break
      }
    } catch {
      // Never throw on audio synthesis issues
    }
  }

  private synthMeowContour(
    ctx: AudioContext,
    startTime: number,
    opts: {
      startFreq: number
      peakFreq: number
      endFreq: number
      peakRatio: number
      duration: number
      formantStart: number
      formantPeak: number
      formantEnd: number
      vibratoRate: number
      vibratoDepth: number
      gain: number
      wave: OscillatorType
    },
  ): void {
    const peakTime = startTime + opts.duration * opts.peakRatio
    const endTime = startTime + opts.duration

    const osc = ctx.createOscillator()
    osc.type = opts.wave
    osc.frequency.setValueAtTime(opts.startFreq, startTime)
    osc.frequency.exponentialRampToValueAtTime(opts.peakFreq, peakTime)
    osc.frequency.exponentialRampToValueAtTime(opts.endFreq, endTime)

    // Subtle vocal vibrato
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(opts.vibratoRate, startTime)
    lfoGain.gain.setValueAtTime(opts.vibratoDepth, startTime)
    lfo.connect(lfoGain)
    lfoGain.connect(osc.frequency)

    // Vocal tract formant bandpass + gentle lowpass softener
    const formant = ctx.createBiquadFilter()
    formant.type = 'bandpass'
    formant.Q.setValueAtTime(3.2, startTime)
    formant.frequency.setValueAtTime(opts.formantStart, startTime)
    formant.frequency.exponentialRampToValueAtTime(opts.formantPeak, peakTime)
    formant.frequency.exponentialRampToValueAtTime(opts.formantEnd, endTime)

    const soften = ctx.createBiquadFilter()
    soften.type = 'lowpass'
    soften.frequency.setValueAtTime(3400, startTime)

    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0.0001, startTime)
    amp.gain.linearRampToValueAtTime(opts.gain, startTime + Math.min(0.045, opts.duration * 0.2))
    amp.gain.setValueAtTime(opts.gain * 0.85, peakTime)
    amp.gain.exponentialRampToValueAtTime(0.0008, endTime)

    osc.connect(formant)
    formant.connect(soften)
    soften.connect(amp)
    amp.connect(ctx.destination)

    osc.start(startTime)
    lfo.start(startTime)
    osc.stop(endTime + 0.02)
    lfo.stop(endTime + 0.02)
  }

  private synthKeyClick(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    gainPeak: number,
  ): void {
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
