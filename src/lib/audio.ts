type FanNodes = {
  source: AudioBufferSourceNode
  gain: GainNode
}

class AudioEngine {
  private ctx: AudioContext | null = null
  private muted = false
  private fan: FanNodes | null = null

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      this.ctx = new Ctor()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  get isMuted(): boolean {
    return this.muted
  }

  setMuted(value: boolean): void {
    this.muted = value
    if (value) {
      this.fanStop()
    }
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
  ): void {
    if (this.muted) return
    const ctx = this.ensure()
    if (!ctx) return
    const start = ctx.currentTime + delay
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.02)
  }

  click(): void {
    this.tone(1500, 0.035, 'square', 0.035)
  }

  success(): void {
    this.tone(880, 0.12, 'sine', 0.08)
    this.tone(1320, 0.16, 'sine', 0.07, 0.12)
  }

  postOk(): void {
    this.tone(660, 0.1, 'sine', 0.08)
    this.tone(990, 0.18, 'sine', 0.07, 0.1)
  }

  error(): void {
    this.tone(170, 0.22, 'sawtooth', 0.06)
  }

  ramBeep(): void {
    for (let i = 0; i < 3; i += 1) {
      this.tone(660, 0.09, 'square', 0.06, i * 0.16)
    }
  }

  gpuBeep(): void {
    this.tone(440, 0.4, 'square', 0.06)
    this.tone(660, 0.09, 'square', 0.06, 0.55)
    this.tone(660, 0.09, 'square', 0.06, 0.72)
  }

  cpuBeep(): void {
    this.tone(300, 0.45, 'square', 0.06)
  }

  fanStart(): void {
    if (this.muted) return
    const ctx = this.ensure()
    if (!ctx || this.fan) return
    const seconds = 2
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.8)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start()
    this.fan = { source, gain }
  }

  fanStop(): void {
    if (!this.fan) return
    const ctx = this.ctx
    const { source, gain } = this.fan
    this.fan = null
    if (!ctx) return
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)
    source.stop(now + 0.5)
  }
}

export const audio = new AudioEngine()
