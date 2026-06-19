// ═══════════════════════════════════════════════════════════════
//  REVERIE — AudioSystem.ts
//  All audio for Act I: heartbeat, creak, big bang
//  Web Audio API only — no external dependencies
// ═══════════════════════════════════════════════════════════════

export class AudioSystem {
    private ctx: AudioContext | null = null
    private beatInterval: ReturnType<typeof setInterval> | null = null

    init() {
        if (this.ctx) return
        const AC = window.AudioContext || (window as any).webkitAudioContext
        this.ctx = new AC()
    }

    // ─── HEARTBEAT ─────────────────────────────────────────────
    startHeartbeat(bpm = 52) {
        this.init()
        this.stopHeartbeat()
        this.playHeartbeat(0.7)
        this.beatInterval = setInterval(() => {
            this.playHeartbeat(0.7)
        }, 60000 / bpm)
    }

    setHeartbeatBPM(bpm: number) {
        this.stopHeartbeat()
        this.startHeartbeat(bpm)
    }

    stopHeartbeat() {
        if (this.beatInterval) {
            clearInterval(this.beatInterval)
            this.beatInterval = null
        }
    }

    playHeartbeat(intensity = 1.0) {
        if (!this.ctx) return
        const ac = this.ctx
        const now = ac.currentTime

        // LUB
        const lub = ac.createOscillator()
        const lubGain = ac.createGain()
        const lubFilter = ac.createBiquadFilter()
        lubFilter.type = 'lowpass'
        lubFilter.frequency.value = 80 + intensity * 60
        lub.type = 'sine'
        lub.frequency.setValueAtTime(55 + intensity * 10, now)
        lub.frequency.exponentialRampToValueAtTime(30, now + 0.18)
        lubGain.gain.setValueAtTime(0, now)
        lubGain.gain.linearRampToValueAtTime(0.5 * intensity, now + 0.01)
        lubGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
        lub.connect(lubFilter); lubFilter.connect(lubGain); lubGain.connect(ac.destination)
        lub.start(now); lub.stop(now + 0.25)

        // DUB
        const dub = ac.createOscillator()
        const dubGain = ac.createGain()
        const dubFilter = ac.createBiquadFilter()
        dubFilter.type = 'lowpass'
        dubFilter.frequency.value = 100 + intensity * 40
        dub.type = 'sine'
        dub.frequency.setValueAtTime(75 + intensity * 15, now + 0.2)
        dub.frequency.exponentialRampToValueAtTime(40, now + 0.38)
        dubGain.gain.setValueAtTime(0, now + 0.2)
        dubGain.gain.linearRampToValueAtTime(0.35 * intensity, now + 0.21)
        dubGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
        dub.connect(dubFilter); dubFilter.connect(dubGain); dubGain.connect(ac.destination)
        dub.start(now + 0.2); dub.stop(now + 0.45)

        // Chest rumble
        const rumble = ac.createOscillator()
        const rumbleGain = ac.createGain()
        const rumbleFilter = ac.createBiquadFilter()
        rumbleFilter.type = 'lowpass'
        rumbleFilter.frequency.value = 40 + intensity * 20
        rumble.type = 'sawtooth'
        rumble.frequency.value = 22 + intensity * 5
        rumbleGain.gain.setValueAtTime(0, now)
        rumbleGain.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.05)
        rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
        rumble.connect(rumbleFilter); rumbleFilter.connect(rumbleGain); rumbleGain.connect(ac.destination)
        rumble.start(now); rumble.stop(now + 0.65)
    }

    // ─── CREAK ───────────────────────────────────────────────
    playCreak() {
        if (!this.ctx) return
        const ac = this.ctx
        const now = ac.currentTime

        for (let i = 0; i < 3; i++) {
            const osc = ac.createOscillator()
            const gain = ac.createGain()
            const filter = ac.createBiquadFilter()
            filter.type = 'bandpass'
            filter.frequency.value = 300 + i * 200
            filter.Q.value = 8
            osc.type = 'sawtooth'
            const t0 = now + i * 0.18
            osc.frequency.setValueAtTime(180 + i * 60, t0)
            osc.frequency.exponentialRampToValueAtTime(90 + i * 30, t0 + 0.35)
            gain.gain.setValueAtTime(0, t0)
            gain.gain.linearRampToValueAtTime(0.12 - i * 0.02, t0 + 0.04)
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4)
            osc.connect(filter); filter.connect(gain); gain.connect(ac.destination)
            osc.start(t0); osc.stop(t0 + 0.45)
        }
    }

    // ─── BIG BANG ────────────────────────────────────────────
    playBigBang() {
        if (!this.ctx) return
        const ac = this.ctx
        const now = ac.currentTime

        // Deep bass bloom
        const bass = ac.createOscillator()
        const bassGain = ac.createGain()
        bass.type = 'sine'
        bass.frequency.setValueAtTime(30, now)
        bass.frequency.exponentialRampToValueAtTime(15, now + 2.0)
        bassGain.gain.setValueAtTime(0, now)
        bassGain.gain.linearRampToValueAtTime(0.7, now + 0.1)
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5)
        bass.connect(bassGain); bassGain.connect(ac.destination)
        bass.start(now); bass.stop(now + 2.5)

        // Harmonics
        for (let h = 1; h <= 5; h++) {
            const harm = ac.createOscillator()
            const hGain = ac.createGain()
            harm.type = 'sine'
            harm.frequency.value = 60 * h
            hGain.gain.setValueAtTime(0, now)
            hGain.gain.linearRampToValueAtTime(0.15 / h, now + 0.05 * h)
            hGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5 + h * 0.2)
            harm.connect(hGain); hGain.connect(ac.destination)
            harm.start(now); harm.stop(now + 2.0)
        }

        // Noise rush
        const bufSize = ac.sampleRate * 1.2
        const buf = ac.createBuffer(1, bufSize, ac.sampleRate)
        const data = buf.getChannelData(0)
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1
        const noise = ac.createBufferSource()
        noise.buffer = buf
        const noiseFilter = ac.createBiquadFilter()
        noiseFilter.type = 'highpass'
        noiseFilter.frequency.value = 3000
        const noiseGain = ac.createGain()
        noiseGain.gain.setValueAtTime(0.4, now)
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2)
        noise.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(ac.destination)
        noise.start(now)
    }
}