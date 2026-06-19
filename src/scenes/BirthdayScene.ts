import { clamp, easeOutCubic } from '../utils/easing'

interface StarParticle {
    x: number; y: number
    startX: number; startY: number
    vx: number; vy: number
    targetNX: number; targetNY: number
    activationTime: number
    gathered: number
    size: number
    pulsePhase: number; pulseSpeed: number
    wanderPhase: number
    isWanderer: boolean
    lineIdx: number
}

interface Meteor {
    x: number; y: number; angle: number; speed: number; length: number; life: number; maxLife: number;
}

const TL = {
    GATHER_START: 0.1, // Start almost immediately!
    GATHER_END: 9.0,
}

export class BirthdayScene {
    private canvas!: HTMLCanvasElement
    private ctx!: CanvasRenderingContext2D
    private container: HTMLElement

    private particles: StarParticle[] = []
    private meteors: Meteor[] = []
    private w = 0
    private h = 0
    private isMobile = false

    private startTime = 0
    private elapsed = 0
    private isFinished = false
    private rafId = 0
    private numLines = 1
    
    private wordSpawnTimer = 0
    private wordsList = ['I LOVE YOU','💕','my babu','forever','💖','Valo','always','💗','darling','jaan','mine','💘','magic','yours','babbu','shonya','golu','guddu','cutchhu','my world','only you','tuch hai','crazy for you']

    constructor(opts: { container: HTMLElement, onComplete: () => void }) {
        this.container = opts.container
        
        try {
            console.log('[BirthdayScene] Starting...')
            this.isMobile = window.innerWidth < 768
            this.canvas = document.createElement('canvas')
            this.ctx = this.canvas.getContext('2d')!
            
            Object.assign(this.canvas.style, {
                position: 'fixed', top: '0', left: '0',
                width: '100%', height: '100%',
                pointerEvents: 'none',
                zIndex: '50'
            })
            
            this.container.appendChild(this.canvas)
            this.resize()
            this.computeTargets()
            this.injectKeyframes()
            
            window.addEventListener('resize', this.onResize)
            this.startTime = Date.now()
            this.loop()
        } catch (e) {
            console.error('[BirthdayScene] Fatal Error:', e)
        }
    }

    private resize() {
        this.w = window.innerWidth
        this.h = window.innerHeight
        this.canvas.width = this.w
        this.canvas.height = this.h
    }

    private onResize = () => {
        this.isMobile = window.innerWidth < 768
        this.resize()
    }

    private computeTargets() {
        const off = document.createElement('canvas')
        const ow = 1400, oh = 1000 
        off.width = ow; off.height = oh
        const offCtx = off.getContext('2d')!

        offCtx.fillStyle = '#fff'
        offCtx.textAlign = 'center'
        offCtx.textBaseline = 'middle'
        
        const pts: { nx: number; ny: number; lineIdx: number }[] = []
        let minX = ow, maxX = 0, minY = oh, maxY = 0

        // Responsive Layout
        if (this.isMobile) {
            this.numLines = 3
            offCtx.font = 'normal 180px "Cormorant Infant", Georgia, serif'
            offCtx.fillText("HAPPY", ow / 2, oh / 2 - 200)
            offCtx.fillText("BIRTHDAY", ow / 2, oh / 2)
            offCtx.fillText("VALO", ow / 2, oh / 2 + 200)
            
            // Extract pixels
            let img: ImageData
            try {
                img = offCtx.getImageData(0, 0, ow, oh)
            } catch (e) {
                console.error('[BirthdayScene] Failed to getImageData (mobile)', e)
                img = offCtx.createImageData(ow, oh)
            }
            
            for (let y = 0; y < oh; y += 5) {
                for (let x = 0; x < ow; x += 5) {
                    if (img.data[(y * ow + x) * 4 + 3] > 128) {
                        if (x < minX) minX = x; if (x > maxX) maxX = x;
                        if (y < minY) minY = y; if (y > maxY) maxY = y;
                        let lineIdx = 0;
                        if (y > oh / 2 - 100 && y < oh / 2 + 100) lineIdx = 1;
                        if (y >= oh / 2 + 100) lineIdx = 2;
                        pts.push({ nx: x, ny: y, lineIdx })
                    }
                }
            }
        } else {
            this.numLines = 2
            offCtx.font = 'normal 130px "Cormorant Infant", Georgia, serif'
            offCtx.fillText("HAPPY BIRTHDAY", ow / 2, oh / 2 - 80)
            offCtx.font = 'normal 160px "Cormorant Infant", Georgia, serif'
            offCtx.fillText("VALO", ow / 2, oh / 2 + 80)
            
            // Extract pixels
            let img: ImageData
            try {
                img = offCtx.getImageData(0, 0, ow, oh)
            } catch (e) {
                console.error('[BirthdayScene] Failed to getImageData (desktop)', e)
                img = offCtx.createImageData(ow, oh)
            }
            
            for (let y = 0; y < oh; y += 4) {
                for (let x = 0; x < ow; x += 4) {
                    if (img.data[(y * ow + x) * 4 + 3] > 128) {
                        if (x < minX) minX = x; if (x > maxX) maxX = x;
                        if (y < minY) minY = y; if (y > maxY) maxY = y;
                        pts.push({ nx: x, ny: y, lineIdx: y < oh / 2 ? 0 : 1 })
                    }
                }
            }
        }

        const textW = Math.max(1, maxX - minX)
        const textH = Math.max(1, maxY - minY)
        
        console.log(`[BirthdayScene] Computed targets. found points: ${pts.length}, WxH: ${textW}x${textH}`)

        let normalizedPts = pts.map(p => ({
            nx: (p.nx - (minX + textW / 2)) / textW,
            ny: (p.ny - (minY + textH / 2)) / textW,
            lineIdx: p.lineIdx
        }))

        if (normalizedPts.length === 0) {
            normalizedPts = [{ nx: 0, ny: 0, lineIdx: 0 }]
        }

        // Sort strictly by line index first, then horizontally
        normalizedPts.sort((a, b) => {
            if (a.lineIdx !== b.lineIdx) return a.lineIdx - b.lineIdx
            return a.nx - b.nx
        })

        const count = this.isMobile ? 1200 : 2500 
        for (let i = 0; i < count; i++) {
            const ptIndex = Math.floor((i / count) * normalizedPts.length)
            const pt = normalizedPts[ptIndex]

            this.particles.push({
                x: -1000, y: -1000, startX: 0, startY: 0,
                vx: 0, vy: 0,
                targetNX: pt.nx, targetNY: pt.ny,
                activationTime: TL.GATHER_START + ((i / count) * (TL.GATHER_END - TL.GATHER_START)),
                gathered: 0,
                size: (this.isMobile ? 0.6 : 1.0) + Math.random() * 1.5,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: 0.005 + Math.random() * 0.015,
                wanderPhase: Math.random() * Math.PI * 2,
                isWanderer: Math.random() < 0.05,
                lineIdx: pt.lineIdx
            })
        }
    }

    private updateMeteors() {
        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i]
            m.life += 0.016
            m.x += Math.cos(m.angle) * m.speed
            m.y += Math.sin(m.angle) * m.speed
            if (m.life >= m.maxLife) this.meteors.splice(i, 1)
        }
        
        if (Math.random() < 0.02) {
            this.meteors.push({
                x: Math.random() * this.w * 1.5,
                y: -50,
                angle: Math.PI * 0.75 + (Math.random() - 0.5) * 0.2, // Shoot down-left
                speed: 4.0 + Math.random() * 6.0,
                length: 100 + Math.random() * 150,
                life: 0, maxLife: 2.0 + Math.random() * 2,
            })
        }
    }

    private updateParticles() {
        const vcx = this.w * 0.5
        const vcy = this.h * 0.5
        const textScale = this.isMobile ? this.w * 0.85 : this.w * 0.5
        
        const gatherProgress = clamp((this.elapsed - TL.GATHER_START) / (TL.GATHER_END - TL.GATHER_START), 0, 1)
        
        // Sweep sequentially across the lines
        const lineProgress = (gatherProgress % (1 / this.numLines)) * this.numLines
        const penNX = -0.5 + lineProgress
        const currentLine = Math.min(this.numLines - 1, Math.floor(gatherProgress * this.numLines))
        
        // Estimate Y position of the wand based on the line
        let wandOffsetY = 0
        if (this.isMobile) {
            if (currentLine === 0) wandOffsetY = -textScale * 0.4
            else if (currentLine === 2) wandOffsetY = textScale * 0.4
        } else {
            wandOffsetY = currentLine === 0 ? -textScale * 0.15 : textScale * 0.15
        }

        const wandX = vcx + penNX * textScale
        const wandY = vcy + wandOffsetY + Math.sin(gatherProgress * Math.PI * 24) * 40
        
        // Draw the invisible wand explicitly as a bright glow so the user sees it moving immediately!
        const wGlow = this.ctx.createRadialGradient(wandX, wandY, 0, wandX, wandY, 50)
        wGlow.addColorStop(0, 'rgba(255, 240, 200, 0.8)')
        wGlow.addColorStop(1, 'rgba(255, 240, 200, 0)')
        this.ctx.beginPath()
        this.ctx.arc(wandX, wandY, 50, 0, Math.PI * 2)
        this.ctx.fillStyle = wGlow
        this.ctx.fill()
        
        this.particles.forEach(p => {
            if (this.elapsed < p.activationTime) return

            if (p.x === -1000) {
                // Just activated: spawn from the magic wand tip
                p.x = wandX + (Math.random() - 0.5) * 30
                p.y = wandY + (Math.random() - 0.5) * 30
                
                // Explode outwards from wand
                p.vx = (Math.random() - 0.5) * 8
                p.vy = (Math.random() - 0.5) * 8
                p.gathered = 0.01 
            } else {
                p.pulsePhase += p.pulseSpeed
                p.wanderPhase += 0.01

                const tx = vcx + p.targetNX * textScale
                const ty = vcy + p.targetNY * textScale

                // Settle over 1.5 seconds
                const actT = clamp((this.elapsed - p.activationTime) / 1.5, 0, 1)
                const easeT = easeOutCubic(actT)
                p.gathered = easeT

                // Physics steering toward target letter pixel
                p.vx += (tx - p.x) * 0.04
                p.vy += (ty - p.y) * 0.04
                p.vx *= 0.85
                p.vy *= 0.85

                const wobX = p.isWanderer ? Math.sin(p.wanderPhase * 3) * 3 : Math.sin(p.wanderPhase) * 0.5
                const wobY = p.isWanderer ? Math.cos(p.wanderPhase * 2) * 2 : Math.cos(p.wanderPhase) * 0.3
                
                p.x += p.vx + wobX
                p.y += p.vy + wobY
            }
        })
    }

    private drawMeteors(ctx: CanvasRenderingContext2D) {
        for (const m of this.meteors) {
            const fi = clamp(m.life / 0.3, 0, 1)
            const fo = clamp((m.maxLife - m.life) / 0.5, 0, 1)
            const a = fi * fo * 0.7

            const hx = m.x, hy = m.y
            const tx = m.x - Math.cos(m.angle) * m.length
            const ty = m.y - Math.sin(m.angle) * m.length

            const lg = ctx.createLinearGradient(hx, hy, tx, ty)
            lg.addColorStop(0, `rgba(255,201,107,${a})`)
            lg.addColorStop(0.3, `rgba(255,180,80,${a * 0.6})`)
            lg.addColorStop(1, 'rgba(255,160,60,0)')
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty)
            ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.stroke()

            ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(255,240,220,${a})`; ctx.fill()
        }
    }

    private drawRealisticFirefly(ctx: CanvasRenderingContext2D, p: StarParticle) {
        const speed = Math.hypot(p.vx, p.vy)
        const tw = 0.5 + 0.5 * Math.sin(p.pulsePhase)
        const a = (0.3 + tw * 0.7) * (p.gathered > 0 ? (0.4 + 0.6 * p.gathered) : 0.4)
        
        if (a < 0.01) return

        ctx.save()
        ctx.translate(p.x, p.y)
        if (speed > 0.5) {
            ctx.rotate(Math.atan2(p.vy, p.vx))
        }
        
        const stretch = 1 + speed * 0.12
        const width = p.size * stretch
        const height = p.size * (1 / stretch)

        // Core
        ctx.beginPath()
        ctx.ellipse(0, 0, width, height, 0, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 245, 230, ${a})`
        ctx.fill()

        // Soft Radial Glow
        if (a > 0.1 && p.gathered > 0.5) {
            const glowR = Math.max(width, height) * 3.5
            const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR)
            grd.addColorStop(0, `rgba(255, 200, 100, ${a * 0.5 * p.gathered})`)
            grd.addColorStop(1, `rgba(255, 200, 100, 0)`)
            ctx.beginPath()
            ctx.arc(0, 0, glowR, 0, Math.PI * 2)
            ctx.fillStyle = grd
            ctx.fill()
        }
        ctx.restore()
    }
    
    private injectKeyframes() {
        if (!document.getElementById('birthday-word-styles')) {
            const s = document.createElement('style')
            s.id = 'birthday-word-styles'
            s.textContent = `
                @keyframes bdayWordPop { 0% { opacity: 0; transform: var(--wr) scale(0); } 60% { opacity: 1; transform: var(--wr) scale(1.1); } 100% { opacity: 1; transform: var(--wr) scale(1); } }
                @keyframes bdayWordFade { 0% { opacity: 1; } 100% { opacity: 0; transform: var(--wr) translateY(-30px); } }
            `
            document.head.appendChild(s)
        }
    }
    
    private spawnFloatingWord() {
        if (this.isFinished) return
        
        const el = document.createElement('div')
        el.textContent = this.wordsList[Math.floor(Math.random() * this.wordsList.length)]
        
        const rot = `rotate(${(Math.random() - 0.5) * 30}deg)`
        
        // Random placement, keeping somewhat away from edges
        const left = 5 + Math.random() * 90
        const top = 5 + Math.random() * 85
        
        const size = this.isMobile ? (14 + Math.random() * 18) : (18 + Math.random() * 28)
        const dur1 = 0.8 + Math.random() * 0.4
        const dur2 = 1.2 + Math.random() * 0.8
        const delay2 = 2.0 + Math.random() * 1.5
        
        el.style.cssText = `
            position: fixed;
            left: ${left}%;
            top: ${top}%;
            font-family: 'Great Vibes', 'Caveat', cursive;
            font-size: ${size}px;
            color: rgba(255, 180, 190, ${0.6 + Math.random() * 0.4});
            pointer-events: none;
            z-index: 60;
            --wr: ${rot};
            animation: bdayWordPop ${dur1}s ease both, bdayWordFade ${dur2}s ease ${delay2}s both;
            text-shadow: 0 2px 12px rgba(255, 120, 150, 0.5);
            white-space: nowrap;
        `
        this.container.appendChild(el)
        
        // Cleanup after animation completes
        window.setTimeout(() => {
            if (el.parentNode) el.parentNode.removeChild(el)
        }, (dur1 + dur2 + delay2) * 1000 + 500)
    }

    private drawFrame() {
        this.ctx.clearRect(0, 0, this.w, this.h)
        
        this.drawMeteors(this.ctx)

        for (const p of this.particles) {
            if (p.x !== -1000) {
                this.drawRealisticFirefly(this.ctx, p)
            }
        }
    }

    private loop = () => {
        try {
            this.elapsed = (Date.now() - this.startTime) / 1000
            
            this.updateMeteors()
            this.updateParticles()
            this.drawFrame()
            
            // Start spawning floating words after the fireflies finish drawing
            if (this.elapsed > TL.GATHER_END && !this.wordSpawnTimer) {
                // Spawn one immediately, then start interval
                this.spawnFloatingWord()
                
                const spawnRate = this.isMobile ? 800 : 300
                const maxCount = this.isMobile ? 2 : 4
                
                this.wordSpawnTimer = window.setInterval(() => {
                    const count = 1 + Math.floor(Math.random() * maxCount)
                    for (let i = 0; i < count; i++) {
                        this.spawnFloatingWord()
                    }
                }, spawnRate)
            }

            this.rafId = requestAnimationFrame(this.loop)
        } catch (e) {
            console.error('[BirthdayScene] Render error:', e)
        }
    }

    start() {
        // Nothing special to do, already started in constructor
    }

    destroy() {
        cancelAnimationFrame(this.rafId)
        window.removeEventListener('resize', this.onResize)
        this.canvas.remove()
    }
}
