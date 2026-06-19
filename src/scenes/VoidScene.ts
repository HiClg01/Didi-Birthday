// ═══════════════════════════════════════════════════════════════
//  REVERIE — ACT I: THE VOID
//  VoidScene.ts — Star convergence intro with big bang transition
// ═══════════════════════════════════════════════════════════════

import { lerp, easeInOutCubic, easeOutQuart, easeInCubic, easeOutCubic } from '../utils/easing'

// ─── TYPES ────────────────────────────────────────────────────
type VoidPhase =
    | 'idle'
    | 'text1'
    | 'text1-out'
    | 'text2'
    | 'text2-out'
    | 'stars-converging'
    | 'bigbang'
    | 'done'

interface VoidSceneOptions {
    container: HTMLElement
    particleCanvas: HTMLCanvasElement
    onComplete: () => void
}

// ─── STAR TYPE ───────────────────────────────────────────────
interface Star {
    angle: number
    radius: number
    targetRadius: number
    size: number
    baseAlpha: number
    twinklePhase: number
    twinkleSpeed: number
    color: { r: number; g: number; b: number }
    orbitSpeed: number
    spiralSpeed: number
    convergeDelay: number
}

interface ExplosionParticle {
    x: number; y: number;
    lastX: number; lastY: number;
    vx: number; vy: number;
    size: number;
    alpha: number;
    r: number; g: number; b: number;
}

interface ShockwaveRing {
    radius: number;
    alpha: number;
    speed: number;
    width: number;
}

// ─── VOID SCENE ───────────────────────────────────────────────
export class VoidScene {
    private container: HTMLElement
    private canvas: HTMLCanvasElement
    private ctx: CanvasRenderingContext2D
    private onComplete: () => void

    private phase: VoidPhase = 'idle'

    // DOM elements
    private textEl!: HTMLElement
    private bgCanvas!: HTMLCanvasElement
    private bgCtx!: CanvasRenderingContext2D
    private cursorEl!: HTMLElement

    // Stars & Particles
    private stars: Star[] = []
    private explosionParticles: ExplosionParticle[] = []
    private rings: ShockwaveRing[] = []
    private readonly STAR_COUNT = 1000

    // Animation state
    private bgPhase = 0
    private convergeStartTime = 0
    private bigBangStartTime = 0
    private readonly CONVERGE_DURATION = 6000
    private frameCount = 0
    private screenShake = { x: 0, y: 0 }
    
    // Big Bang visual state
    private bigBangCoreRadius = 0
    private bigBangCoreBright = 0
    private screenAlpha = 0

    // Timers
    private rafIds: Set<number> = new Set()

    constructor(opts: VoidSceneOptions) {
        this.container = opts.container
        this.canvas = opts.particleCanvas
        this.ctx = this.canvas.getContext('2d')!
        this.onComplete = opts.onComplete

        this.buildDOM()
        this.spawnStars()
    }

    // ─── DOM CONSTRUCTION ────────────────────────────────────────
    private buildDOM() {
        // Background canvas
        this.bgCanvas = document.createElement('canvas')
        Object.assign(this.bgCanvas.style, {
            position: 'fixed', inset: '0',
            width: '100%', height: '100%',
            zIndex: '0', pointerEvents: 'none',
        })
        document.body.insertBefore(this.bgCanvas, document.body.firstChild)
        this.bgCtx = this.bgCanvas.getContext('2d')!

        // Text element
        this.textEl = document.createElement('p')
        this.textEl.id = 'opening-text'
        Object.assign(this.textEl.style, {
            position: 'fixed', top: '50vh', left: '50vw',
            fontWeight: '300', fontStyle: 'italic',
            fontSize: 'clamp(2.5rem, 8vw, 4rem)',
            color: '#FFD79A', letterSpacing: '0.1em',
            textShadow: '0 0 25px rgba(255, 215, 154, 0.3), 0 0 70px rgba(255, 215, 154, 0.1)',
            opacity: '0', filter: 'blur(8px)', transform: 'translate(-50%, calc(-50% + 10px))',
            pointerEvents: 'none', zIndex: '10', textAlign: 'center', width: '100%', padding: '0 24px',
            fontFamily: "'Cormorant Infant', serif",
            willChange: 'opacity, filter, transform'
        })
        document.body.appendChild(this.textEl)

        // Custom cursor
        const isMobile = window.innerWidth < 768
        this.cursorEl = document.createElement('div')
        if (!isMobile) {
            Object.assign(this.cursorEl.style, {
                position: 'fixed', width: '10px', height: '10px',
                borderRadius: '50%',
                background: 'rgba(255,215,154,0.6)',
                pointerEvents: 'none', zIndex: '999',
                transform: 'translate(-50%,-50%)',
                transition: 'transform 0.15s ease, background 0.3s ease, box-shadow 0.3s ease',
                boxShadow: '0 0 8px rgba(255,215,154,0.4)',
            })
            document.body.appendChild(this.cursorEl)
            document.addEventListener('mousemove', e => {
                this.cursorEl.style.left = e.clientX + 'px'
                this.cursorEl.style.top = e.clientY + 'px'
            })
            document.body.style.cursor = 'none'
        }
    }

    // ─── STARS ───────────────────────────────────────────────────
    private spawnStars() {
        for (let i = 0; i < this.STAR_COUNT; i++) {
            this.stars.push(this.newStar(i))
        }
    }

    private newStar(index: number): Star {
        const angle = Math.random() * Math.PI * 2
        const maxRadius = Math.max(window.innerWidth, window.innerHeight) * 1.2
        const radius = Math.sqrt(Math.random()) * maxRadius

        const colorChoice = Math.random()
        let color: { r: number; g: number; b: number }
        if (colorChoice < 0.35) {
            color = { r: 200 + Math.random() * 55, g: 210 + Math.random() * 45, b: 240 + Math.random() * 15 }
        } else if (colorChoice < 0.6) {
            color = { r: 240 + Math.random() * 15, g: 240 + Math.random() * 15, b: 240 + Math.random() * 15 }
        } else if (colorChoice < 0.82) {
            color = { r: 255, g: 220 + Math.random() * 30, b: 170 + Math.random() * 40 }
        } else {
            color = { r: 180 + Math.random() * 40, g: 200 + Math.random() * 30, b: 255 }
        }

        return {
            angle, radius, targetRadius: radius,
            size: 0.8 + Math.random() * 3.0,
            baseAlpha: 0.5 + Math.random() * 0.5,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.02 + Math.random() * 0.06,
            color,
            orbitSpeed: (0.001 + Math.random() * 0.003) * (Math.random() > 0.5 ? 1 : -1),
            spiralSpeed: 0.1 + Math.random() * 0.4,
            convergeDelay: Math.random() * 2000,
        }
    }

    // ─── MAIN LOOP ───────────────────────────────────────────────
    start(fastForward = false) {
        this.resizeAll()
        window.addEventListener('resize', () => this.resizeAll())
        
        this.mainLoop()
        if (fastForward) {
            this.textEl.style.opacity = '0'
            this.triggerBigBang()
        } else {
            this.runIntroSequence()
        }
    }

    private resizeAll() {
        this.canvas.width = window.innerWidth
        this.canvas.height = window.innerHeight
        this.bgCanvas.width = window.innerWidth
        this.bgCanvas.height = window.innerHeight
    }

    private mainLoop() {
        this.frameCount++
        this.drawBackground()
        this.updateAndDrawStars()

        const id = requestAnimationFrame(() => this.mainLoop())
        this.rafIds.add(id)
    }

    // ─── BACKGROUND ──────────────────────────────────────────────
    private drawBackground() {
        const w = this.bgCanvas.width
        const h = this.bgCanvas.height
        const cx = w / 2, cy = h / 2

        this.bgPhase += 0.004
        this.bgCtx.fillStyle = '#050507'
        this.bgCtx.fillRect(0, 0, w, h)

        const pulse = Math.sin(this.bgPhase) * 0.5 + 0.5
        const rg = this.bgCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.65)
        rg.addColorStop(0, `rgba(13,16,32,${0.4 + pulse * 0.15})`)
        rg.addColorStop(0.4, 'rgba(8,10,22,0.3)')
        rg.addColorStop(1, 'rgba(5,5,7,0)')
        this.bgCtx.fillStyle = rg
        this.bgCtx.fillRect(0, 0, w, h)
    }

    // ─── STAR UPDATE & DRAW ─────────────────────────────────────
    private updateAndDrawStars() {
        const w = this.canvas.width
        const h = this.canvas.height
        const cx = w / 2 + this.screenShake.x
        const cy = h / 2 + this.screenShake.y

        this.ctx.clearRect(0, 0, w, h)

        // BIG BANG PHASE
        if (this.phase === 'bigbang') {
            const dt = 1 / 60
            const elapsed = (Date.now() - this.bigBangStartTime) / 1000

            this.ctx.globalCompositeOperation = 'lighter'
            for (const p of this.explosionParticles) {
                p.lastX = p.x; p.lastY = p.y
                p.x += p.vx * dt
                p.y += p.vy * dt
                p.alpha *= 0.98
                p.vx *= 0.985
                p.vy *= 0.985

                if (p.alpha > 0.01) {
                    this.ctx.beginPath()
                    this.ctx.moveTo(p.lastX, p.lastY)
                    this.ctx.lineTo(p.x, p.y)
                    this.ctx.strokeStyle = `rgba(${p.r},${p.g},${p.b},${Math.min(p.alpha, 1)})`
                    this.ctx.lineWidth = p.size
                    this.ctx.lineCap = 'round'
                    this.ctx.stroke()
                }
            }
            this.ctx.globalCompositeOperation = 'source-over'

            for (const ring of this.rings) {
                ring.radius += ring.speed * dt
                ring.alpha *= 0.98
                if (ring.alpha > 0.01) {
                    this.ctx.beginPath()
                    this.ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2)
                    this.ctx.strokeStyle = `rgba(255,238,210,${ring.alpha})`
                    this.ctx.lineWidth = ring.width + ring.radius * 0.005
                    this.ctx.stroke()
                }
            }

            this.bigBangCoreRadius = 10 + Math.pow(elapsed, 2) * 500
            this.bigBangCoreBright = Math.max(0, 3 - elapsed * 2.0)

            if (this.bigBangCoreBright > 0.01) {
                const r = Math.max(this.bigBangCoreRadius, 3)
                const grad = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
                const a = Math.min(this.bigBangCoreBright, 1)
                grad.addColorStop(0, `rgba(255,255,255,${a})`)
                grad.addColorStop(0.3, `rgba(255,240,200,${a * 0.8})`)
                grad.addColorStop(0.7, `rgba(255,215,154,${a * 0.4})`)
                grad.addColorStop(1, 'rgba(255,215,154,0)')
                this.ctx.fillStyle = grad
                this.ctx.beginPath()
                this.ctx.arc(cx, cy, r, 0, Math.PI * 2)
                this.ctx.fill()

                if (r > 10) {
                    const grad2 = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.5)
                    grad2.addColorStop(0, `rgba(255,235,190,${a * 0.3})`)
                    grad2.addColorStop(1, 'rgba(255,215,154,0)')
                    this.ctx.fillStyle = grad2
                    this.ctx.beginPath()
                    this.ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2)
                    this.ctx.fill()
                }
            }

            this.screenAlpha = Math.min(elapsed / 2.5, 1)
            if (this.screenAlpha > 0) {
                this.ctx.fillStyle = `rgba(255,250,238,${this.screenAlpha})`
                this.ctx.fillRect(0, 0, w, h)
            }

            if (elapsed > 3.0 && this.screenAlpha >= 1) {
                this.phase = 'done'
                this.destroy()
                this.onComplete()
            }
            return
        }

        // REGULAR STAR PHASE
        const isConverging = this.phase === 'stars-converging'
        const elapsed = isConverging ? Date.now() - this.convergeStartTime : 0

        if (isConverging) {
            const convergeProg = Math.min(elapsed / this.CONVERGE_DURATION, 1)
            const shakeAmp = Math.pow(convergeProg, 3) * 8
            this.screenShake.x = (Math.random() - 0.5) * shakeAmp * 2
            this.screenShake.y = (Math.random() - 0.5) * shakeAmp
        }

        let allConverged = true
        let centerGlow = 0

        for (const star of this.stars) {
            star.twinklePhase += star.twinkleSpeed
            const twinkle = 0.5 + 0.5 * Math.sin(star.twinklePhase)

            if (isConverging) {
                const starElapsed = Math.max(0, elapsed - star.convergeDelay)
                const starProg = Math.min(starElapsed / (this.CONVERGE_DURATION - star.convergeDelay), 1)

                const easedProg = Math.pow(starProg, 3)
                star.radius = lerp(star.targetRadius, 0, easedProg)

                const speedMultiplier = 1 + Math.pow(starProg, 3) * 80
                star.angle += star.orbitSpeed * speedMultiplier

                if (star.radius > 3) allConverged = false
                if (star.radius < 50) centerGlow += (1 - star.radius / 50) * 0.003
            } else {
                star.angle += star.orbitSpeed * 0.3
            }

            const x = cx + Math.cos(star.angle) * star.radius
            const y = cy + Math.sin(star.angle) * star.radius

            if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue

            const alpha = star.baseAlpha * twinkle * (isConverging ? Math.max(0.3, 1 - (star.radius < 5 ? 1 : 0)) : 1)
            const { r, g, b } = star.color
            const sz = star.size * (isConverging ? (1 + (1 - star.radius / star.targetRadius) * 1.5) : 1)

            if (sz > 1.5 && alpha > 0.3) {
                const glowR = sz * 3.5
                const grd = this.ctx.createRadialGradient(x, y, 0, x, y, glowR)
                grd.addColorStop(0, `rgba(${Math.floor(r)},${Math.floor(g)},${Math.floor(b)},${alpha * 0.1})`)
                grd.addColorStop(0.5, `rgba(${Math.floor(r)},${Math.floor(g)},${Math.floor(b)},${alpha * 0.02})`)
                grd.addColorStop(1, `rgba(${Math.floor(r)},${Math.floor(g)},${Math.floor(b)},0)`)
                this.ctx.beginPath()
                this.ctx.arc(x, y, glowR, 0, Math.PI * 2)
                this.ctx.fillStyle = grd
                this.ctx.fill()
            }

            const starSz = Math.max(1.0, sz * 2.0)
            const innerSz = starSz * 0.15
            this.ctx.beginPath()
            this.ctx.moveTo(x, y - starSz)
            this.ctx.lineTo(x + innerSz, y - innerSz)
            this.ctx.lineTo(x + starSz, y)
            this.ctx.lineTo(x + innerSz, y + innerSz)
            this.ctx.lineTo(x, y + starSz)
            this.ctx.lineTo(x - innerSz, y + innerSz)
            this.ctx.lineTo(x - starSz, y)
            this.ctx.lineTo(x - innerSz, y - innerSz)
            this.ctx.closePath()
            this.ctx.fillStyle = `rgba(${Math.floor(r)},${Math.floor(g)},${Math.floor(b)},${alpha * 0.9})`
            this.ctx.fill()

            const centerSz = Math.max(0.5, starSz * 0.3)
            const centerInnerSz = centerSz * 0.15
            this.ctx.beginPath()
            this.ctx.moveTo(x, y - centerSz)
            this.ctx.lineTo(x + centerInnerSz, y - centerInnerSz)
            this.ctx.lineTo(x + centerSz, y)
            this.ctx.lineTo(x + centerInnerSz, y + centerInnerSz)
            this.ctx.lineTo(x, y + centerSz)
            this.ctx.lineTo(x - centerInnerSz, y + centerInnerSz)
            this.ctx.lineTo(x - centerSz, y)
            this.ctx.lineTo(x - centerInnerSz, y - centerInnerSz)
            this.ctx.closePath()
            this.ctx.fillStyle = `rgba(${Math.min(255, Math.floor(r + 60))},${Math.min(255, Math.floor(g + 50))},${Math.min(255, Math.floor(b + 40))},${Math.min(1, alpha * 1.5)})`
            this.ctx.fill()
        }

        if (isConverging && centerGlow > 0.01) {
            const glowRadius = 30 + centerGlow * 200
            const grad = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius)
            grad.addColorStop(0, `rgba(255,240,220,${Math.min(centerGlow * 2, 0.9)})`)
            grad.addColorStop(0.3, `rgba(255,200,120,${Math.min(centerGlow, 0.5)})`)
            grad.addColorStop(0.6, `rgba(255,160,60,${Math.min(centerGlow * 0.5, 0.2)})`)
            grad.addColorStop(1, 'rgba(255,120,30,0)')
            this.ctx.fillStyle = grad
            this.ctx.fillRect(0, 0, w, h)
        }

        if (isConverging && allConverged && elapsed > this.CONVERGE_DURATION * 0.8) {
            this.triggerBigBang()
        }
    }

    // ─── INTRO SEQUENCE ──────────────────────────────────────────
    private runIntroSequence() {
        this.phase = 'text1'
        setTimeout(() => this.showText1(), 1500)
    }

    private showText1() {
        this.textEl.textContent = 'Before you, there was nothing.'
        this.tween(3000, easeOutCubic, t => {
            this.textEl.style.opacity = String(t)
            this.textEl.style.filter = `blur(${8 - t * 8}px)`
            this.textEl.style.transform = `translate(-50%, calc(-50% + ${10 - t * 10}px))`
        }, () => {
            setTimeout(() => this.fadeOutText1(), 3000)
        })
    }

    private fadeOutText1() {
        this.phase = 'text1-out'
        this.tween(2500, easeInCubic, t => {
            this.textEl.style.opacity = String(1 - t)
            this.textEl.style.filter = `blur(${t * 8}px)`
            this.textEl.style.transform = `translate(-50%, calc(-50% - ${t * 10}px))`
        }, () => {
            setTimeout(() => this.showText2(), 800)
        })
    }

    private showText2() {
        this.phase = 'text2'
        this.textEl.textContent = "You're about to enter somewhere only I've ever been."
        this.tween(3000, easeOutCubic, t => {
            this.textEl.style.opacity = String(t)
            this.textEl.style.filter = `blur(${8 - t * 8}px)`
            this.textEl.style.transform = `translate(-50%, calc(-50% + ${10 - t * 10}px))`
        }, () => {
            setTimeout(() => this.fadeOutText2(), 3000)
        })
    }

    private fadeOutText2() {
        this.phase = 'text2-out'
        this.tween(2500, easeInCubic, t => {
            this.textEl.style.opacity = String(1 - t)
            this.textEl.style.filter = `blur(${t * 8}px)`
            this.textEl.style.transform = `translate(-50%, calc(-50% - ${t * 10}px))`
        }, () => {
            this.startConvergence()
        })
    }

    private startConvergence() {
        this.phase = 'stars-converging'
        this.convergeStartTime = Date.now()
    }

    // ─── BIG BANG ────────────────────────────────────────────────
    private triggerBigBang() {
        if (this.phase === 'bigbang') return
        this.phase = 'bigbang'
        this.bigBangStartTime = Date.now()
        this.screenShake = { x: 0, y: 0 }

        // Original stars shoot outward
        for (const star of this.stars) {
            const angle = Math.random() * Math.PI * 2
            const speed = 400 + Math.random() * 1800
            this.explosionParticles.push({
                x: window.innerWidth / 2, y: window.innerHeight / 2,
                lastX: window.innerWidth / 2, lastY: window.innerHeight / 2,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 4, alpha: 1,
                r: star.color.r, g: star.color.g, b: star.color.b
            })
        }
        
        // Spawn hundreds of extra explosion particles
        for (let i = 0; i < 600; i++) {
            const angle = Math.random() * Math.PI * 2
            const speed = 200 + Math.random() * 2200
            this.explosionParticles.push({
                x: window.innerWidth / 2, y: window.innerHeight / 2,
                lastX: window.innerWidth / 2, lastY: window.innerHeight / 2,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 1 + Math.random() * 6, alpha: 1,
                r: 255, g: 220 + Math.floor(Math.random() * 35), b: 150 + Math.floor(Math.random() * 105)
            })
        }

        // Dramatic shockwave rings
        this.rings.push({ radius: 0, alpha: 1.0, speed: 1200, width: 6 })
        setTimeout(() => this.rings.push({ radius: 0, alpha: 0.7, speed: 850, width: 4 }), 120)
        setTimeout(() => this.rings.push({ radius: 0, alpha: 0.4, speed: 550, width: 2 }), 300)
    }

    // ─── UTILITIES ───────────────────────────────────────────────
    private tween(
        duration: number,
        ease: (t: number) => number,
        onTick: (t: number) => void,
        onDone?: () => void,
    ) {
        let lastTime = performance.now()
        let accumulated = 0
        const tick = (now: number) => {
            const dt = Math.min(now - lastTime, 100)
            lastTime = now
            accumulated += dt
            const raw = Math.min(accumulated / duration, 1)
            onTick(ease(raw))
            if (raw < 1) {
                const id = requestAnimationFrame(tick)
                this.rafIds.add(id)
            } else {
                onDone?.()
            }
        }
        const id = requestAnimationFrame((now) => tick(now))
        this.rafIds.add(id)
    }

    destroy() {
        this.rafIds.forEach(id => cancelAnimationFrame(id))
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
        this.bgCanvas?.remove()
        this.textEl?.remove()
    }
}