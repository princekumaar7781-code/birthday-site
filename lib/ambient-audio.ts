import { audio } from '@/src/data/memories'

type Listener = () => void

/** Happy Birthday as [midi note, beats]. 0 = rest. */
const MELODY: [number, number][] = [
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
  [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3],
  [0, 3],
]
const BEAT = 0.62
const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

class AmbientAudio {
  private playing = false
  private userTouched = false
  private listeners = new Set<Listener>()

  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private bus: GainNode | null = null
  private padNodes: OscillatorNode[] = []
  private schedulerId: number | null = null
  private nextNoteTime = 0
  private noteIndex = 0
  private element: HTMLAudioElement | null = null
  private fadeTimer: number | null = null

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = () => this.playing
  getServerSnapshot = () => false

  toggle = () => {
    this.userTouched = true
    if (this.playing) this.pause()
    else this.play()
  }

  /** Starts on a meaningful gesture unless the viewer has already chosen mute/unmute. */
  autoStart = () => {
    if (!this.userTouched && !this.playing) this.play()
  }

  private emit() {
    this.listeners.forEach((l) => l())
  }

  private play() {
    this.playing = true
    this.emit()
    if (audio.src) this.playFile()
    else this.playSynth()
  }

  private pause() {
    this.playing = false
    this.emit()
    if (audio.src) this.pauseFile()
    else this.pauseSynth()
  }

  private playFile() {
    if (!this.element) {
      this.element = new Audio(audio.src)
      this.element.loop = true
      this.element.volume = 0
    }
    const el = this.element
    el.play().catch(() => {
      this.playing = false
      this.emit()
    })
    this.fadeFile(audio.volume)
  }

  private pauseFile() {
    this.fadeFile(0, () => this.element?.pause())
  }

  private fadeFile(target: number, done?: () => void) {
    const el = this.element
    if (!el) return
    if (this.fadeTimer) window.clearInterval(this.fadeTimer)
    this.fadeTimer = window.setInterval(() => {
      const next = el.volume + (target - el.volume) * 0.15
      if (Math.abs(next - target) < 0.01) {
        el.volume = target
        if (this.fadeTimer) window.clearInterval(this.fadeTimer)
        this.fadeTimer = null
        done?.()
      } else {
        el.volume = next
      }
    }, 40)
  }

  private ensureGraph() {
    if (this.ctx) return this.ctx
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const bus = ctx.createGain()
    bus.gain.value = 1
    bus.connect(master)

    // Soft echo tail for a dreamy music-box room.
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.34
    const feedback = ctx.createGain()
    feedback.gain.value = 0.38
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 2200
    bus.connect(delay)
    delay.connect(tone)
    tone.connect(feedback)
    feedback.connect(delay)
    tone.connect(master)

    // Warm sustained pad underneath the melody.
    const padGain = ctx.createGain()
    padGain.gain.value = 0.035
    const padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 700
    padGain.connect(padFilter)
    padFilter.connect(master)
    const lfo = ctx.createOscillator()
    const lfoDepth = ctx.createGain()
    lfo.frequency.value = 0.12
    lfoDepth.gain.value = 0.015
    lfo.connect(lfoDepth)
    lfoDepth.connect(padGain.gain)
    lfo.start()
    ;[48, 55, 64, 67].forEach((m, i) => {
      const osc = ctx.createOscillator()
      osc.type = i % 2 ? 'triangle' : 'sine'
      osc.frequency.value = midiToHz(m)
      osc.detune.value = (i - 1.5) * 4
      osc.connect(padGain)
      osc.start()
      this.padNodes.push(osc)
    })
    this.padNodes.push(lfo)

    this.ctx = ctx
    this.master = master
    this.bus = bus
    return ctx
  }

  private playNote(midi: number, time: number) {
    const ctx = this.ctx
    const bus = this.bus
    if (!ctx || !bus || midi === 0) return
    const freq = midiToHz(midi)
    const partials: [number, number][] = [
      [1, 0.22],
      [2.005, 0.07],
      [3.98, 0.025],
    ]
    for (const [mult, amp] of partials) {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq * mult
      env.gain.setValueAtTime(0.0001, time)
      env.gain.exponentialRampToValueAtTime(amp, time + 0.008)
      env.gain.exponentialRampToValueAtTime(0.0001, time + 1.9)
      osc.connect(env)
      env.connect(bus)
      osc.start(time)
      osc.stop(time + 2)
    }
  }

  private schedule = () => {
    const ctx = this.ctx
    if (!ctx) return
    while (this.nextNoteTime < ctx.currentTime + 0.25) {
      const [midi, beats] = MELODY[this.noteIndex]
      this.playNote(midi, this.nextNoteTime)
      this.nextNoteTime += beats * BEAT
      this.noteIndex = (this.noteIndex + 1) % MELODY.length
    }
  }

  private playSynth() {
    const ctx = this.ensureGraph()
    ctx.resume()
    const now = ctx.currentTime
    this.master?.gain.cancelScheduledValues(now)
    this.master?.gain.setValueAtTime(this.master.gain.value, now)
    this.master?.gain.linearRampToValueAtTime(audio.volume, now + 1.6)
    this.nextNoteTime = now + 0.15
    if (this.schedulerId === null) this.schedulerId = window.setInterval(this.schedule, 60)
  }

  private pauseSynth() {
    const ctx = this.ctx
    if (!ctx || !this.master) return
    const now = ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(this.master.gain.value, now)
    this.master.gain.linearRampToValueAtTime(0, now + 0.7)
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId)
      this.schedulerId = null
    }
    window.setTimeout(() => {
      if (!this.playing) ctx.suspend()
    }, 800)
  }
}

export const ambient = new AmbientAudio()
