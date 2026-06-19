// ═══════════════════════════════════════════════════════════════
//  REVERIE — ACT III: THE CONSTELLATION OF YOU
// ═══════════════════════════════════════════════════════════════

const PALETTE = {
    NAVY: '#10182E',
    WHITE: '#FDFBFF',
    GOLD: '#FFD36E',
    VIOLET: '#7A64F2',
    CYAN: '#74E9FF',
    PINK: '#FF9EB5'
}

interface Star {
    id: string
    x: number
    y: number
    z: number
    size: number
    brightness: number
    color: string
    label?: string
    clusterId?: number
    isHeart?: boolean
}

interface Connection {
    from: string
    to: string
    clusterId: number
    progress: number
}

interface Nebula {
    x: number
    y: number
    vx: number
    vy: number
    baseR: number
    hueStart: number
    hueEnd: number
    colorPhase: number
    colorSpeed: number
}

interface ConstellationSceneOptions {
    container: HTMLElement
    onComplete: () => void
}

const FOV = 400
const AUTO_SPEED = 10
const SCROLL_MULTIPLIER = 15

export class ConstellationScene {
    private container: HTMLElement
    private onComplete: () => void

    private root!: HTMLDivElement
    private canvas!: HTMLCanvasElement
    private ctx!: CanvasRenderingContext2D

    private bgCanvas!: HTMLCanvasElement
    private bgCtx!: CanvasRenderingContext2D

    private labelsContainer!: HTMLDivElement
    private labelElements: Map<string, HTMLDivElement> = new Map()

    private stars: Star[] = []
    private bgStars: Star[] = []
    private connections: Connection[] = []
    private nebulae: Nebula[] = []

    private isJourneyStarted = false
    private journeyOpacity = 0

    private cameraZ = 0
    private targetCameraZ = 0
    private isAutoPiloting = true
    private autoResumeTimer: number = 0

    private isFinished = false
    private hasReachedHeart = false
    private isSecretRevealed = false
    private heartTimer = 0
    private rafId = 0
    private time = 0
    
    public isSpinning = false
    public spinSpeed = 0
    public currentRotation = 0
    public isFadingForeground = false

    private finalFocusZ = 14000
    private lastConstZ = 12000

    private heartEdges: [string, string][] = []
    private drawnConnections: Set<string> = new Set()
    private activeDrawStart: Star | null = null
    private activeMousePos: {x: number, y: number} | null = null
    private secretOpacity = 0

    constructor(opts: ConstellationSceneOptions) {
        this.container = opts.container
        this.onComplete = opts.onComplete
    }

    private endScene() {
        this.isFinished = true
        this.isFadingForeground = true
        this.spinSky() // Start spinning smoothly right away!
        setTimeout(() => {
            this.onComplete()
        }, 3000) // Give it 3s of beautiful dissolving/spinning before dropping the letter!
    }

    private showSecretText() {
        if (this.isSecretRevealed || this.isFinished) return
        this.isSecretRevealed = true

        if (this.heartTimer) clearTimeout(this.heartTimer)
        
        this.heartTimer = window.setTimeout(() => {
            if (!this.isFinished) this.endScene()
        }, 3000) // Hold for 3 seconds then start transition
    }

    private checkHeartCompletion() {
        if (this.drawnConnections.size >= this.heartEdges.length) {
            this.showSecretText()
        }
    }

    public spinSky() {
        this.isSpinning = true
    }

    startBackgroundOnly() {
        this.buildDOM()
        this.generateUniverse()

        requestAnimationFrame(() => {
            this.root.style.opacity = '1'
        })

        this.isJourneyStarted = false
        this.isAutoPiloting = false
        this.journeyOpacity = 0

        this.loop()
    }

    startJourney() {
        this.isJourneyStarted = true
        // Wait a moment before starting auto-pilot
        setTimeout(() => {
            this.isAutoPiloting = true
        }, 1000)

        this.setupInteractions()
    }

    private projectPos = (s: Star) => {
        const dz = s.z - this.cameraZ
        if (dz < -FOV + 50) return null
        const scale = FOV / (FOV + dz)
        const cx = window.innerWidth / 2
        const cy = window.innerHeight / 2
        return {
            x: cx + s.x * scale,
            y: cy + s.y * scale,
            scale,
            alpha: Math.min(1, Math.max(0, 1 - (dz - 5000) / 4000))
        }
    }

    private setupInteractions() {
        const handleInteraction = (deltaY: number) => {
            if (this.isFinished) return
            
            this.isAutoPiloting = false
            clearTimeout(this.autoResumeTimer)

            this.targetCameraZ += deltaY * SCROLL_MULTIPLIER
            this.targetCameraZ = Math.max(0, Math.min(this.targetCameraZ, this.finalFocusZ - 300))

            this.autoResumeTimer = window.setTimeout(() => {
                this.isAutoPiloting = true
            }, 3000)
        }

        window.addEventListener('wheel', (e) => {
            handleInteraction(e.deltaY)
        }, { passive: true })

        let touchY = 0
        window.addEventListener('touchstart', (e) => {
            touchY = e.touches[0].clientY
            handleTouchDrawStart(e.touches[0].clientX, e.touches[0].clientY)
        }, { passive: false })

        window.addEventListener('touchmove', (e) => {
            const dy = touchY - e.touches[0].clientY
            touchY = e.touches[0].clientY
            
            if (this.activeDrawStart) {
                // If drawing, don't scroll
                e.preventDefault()
                handleDrawMove(e.touches[0].clientX, e.touches[0].clientY)
            } else {
                handleInteraction(dy)
            }
        }, { passive: false })

        window.addEventListener('touchend', (_e) => {
            if (this.activeDrawStart) {
                // Approximate end location using last known pos
                if (this.activeMousePos) {
                    handleDrawEnd(this.activeMousePos.x, this.activeMousePos.y)
                } else {
                    this.activeDrawStart = null
                }
            }
        })

        const getStarAtPos = (x: number, y: number) => {
            if (this.cameraZ < this.lastConstZ) return null
            let closestStar = null
            let minDist = 100000

            for (const s of this.stars) {
                if (s.isHeart && s.id !== 'heart-center') {
                    const p = this.projectPos(s)
                    if (p) {
                        const dist = Math.hypot(x - p.x, y - p.y)
                        if (dist < 40 * p.scale && dist < minDist) { // forgiving hit radius
                            minDist = dist
                            closestStar = s
                        }
                    }
                }
            }
            return closestStar
        }

        const handleDrawStart = (x: number, y: number) => {
            if (this.isFinished || this.isSecretRevealed) return
            const s = getStarAtPos(x, y)
            if (s) {
                if (this.heartTimer) clearTimeout(this.heartTimer)
                this.activeDrawStart = s
                this.activeMousePos = { x, y }
                this.isAutoPiloting = false
            }
        }

        const handleTouchDrawStart = (x: number, y: number) => {
            if (this.isFinished || this.isSecretRevealed) return
            const s = getStarAtPos(x, y)
            if (s) {
                this.activeDrawStart = s
                this.activeMousePos = { x, y }
                this.isAutoPiloting = false
            }
        }

        const handleDrawMove = (x: number, y: number) => {
            if (this.activeDrawStart && !this.isSecretRevealed) {
                this.activeMousePos = { x, y }
                const hoveredStar = getStarAtPos(x, y)
                if (hoveredStar && hoveredStar.id !== this.activeDrawStart.id) {
                    const validEdge = this.heartEdges.find(edge => 
                        (edge[0] === this.activeDrawStart!.id && edge[1] === hoveredStar.id) ||
                        (edge[1] === this.activeDrawStart!.id && edge[0] === hoveredStar.id)
                    )
                    if (validEdge) {
                        if (this.heartTimer) clearTimeout(this.heartTimer)
                        this.drawnConnections.add(`${validEdge[0]}-${validEdge[1]}`)
                        this.activeDrawStart = hoveredStar
                        this.checkHeartCompletion()
                    }
                }
            }
        }

        const handleDrawEnd = (_x: number, _y: number) => {
            this.activeDrawStart = null
            this.activeMousePos = null
            if (!this.isSecretRevealed && !this.isFinished) {
                if (this.heartTimer) clearTimeout(this.heartTimer)
                if (this.cameraZ >= this.finalFocusZ - 350) {
                    this.heartTimer = window.setTimeout(() => {
                        if (!this.isSecretRevealed && !this.isFinished) this.endScene()
                    }, 4000)
                }
            }
        }

        this.root.addEventListener('mousedown', (e) => {
            handleDrawStart(e.clientX, e.clientY)
        })

        this.root.addEventListener('mousemove', (e) => {
            handleDrawMove(e.clientX, e.clientY)
        })

        this.root.addEventListener('mouseup', (e) => {
            handleDrawEnd(e.clientX, e.clientY)
        })
    }

    start() {
        this.buildDOM()
        this.generateUniverse()
        this.setupInteractions()

        requestAnimationFrame(() => {
            this.root.style.opacity = '1'
        })

        this.rafId = requestAnimationFrame(this.loop)
    }

    private buildDOM() {
        const style = document.createElement('style')
        style.textContent = `
            .constellation-root {
                position: fixed; inset: 0;
                background: #05070a;
                overflow: hidden; opacity: 0; transition: opacity 2s ease;
                z-index: 0; /* Keep it securely behind the book */
            }
            .constellation-canvas {
                position: absolute; inset: 0;
                width: 100%; height: 100%;
                z-index: 1; pointer-events: none;
            }
            .constellation-labels {
                position: absolute; inset: 0;
                z-index: 2; pointer-events: none;
            }
            .star-label {
                position: absolute;
                transform: translate(-50%, -150%);
                font-family: 'Cormorant Infant', serif;
                font-size: 1.2rem;
                font-weight: 400;
                letter-spacing: 1px;
                color: ${PALETTE.WHITE};
                text-shadow: 0 2px 4px rgba(0,0,0,0.9), 0 0 12px rgba(122,100,242,0.9);
                white-space: nowrap;
                opacity: 0;
                transition: opacity 0.5s ease;
                will-change: transform, opacity;
            }
            .star-label.visible { opacity: 0.95; }
        `
        document.head.appendChild(style)

        this.root = document.createElement('div')
        this.root.className = 'constellation-root'

        this.canvas = document.createElement('canvas')
        this.canvas.className = 'constellation-canvas'
        this.root.appendChild(this.canvas)

        this.bgCanvas = document.createElement('canvas')

        this.labelsContainer = document.createElement('div')
        this.labelsContainer.className = 'constellation-labels'
        this.root.appendChild(this.labelsContainer)

        this.container.appendChild(this.root)

        this.resize()
        this.renderStaticBackground()
        window.addEventListener('resize', this.resize)
    }

    private resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)

        this.canvas.width = window.innerWidth * dpr
        this.canvas.height = window.innerHeight * dpr
        this.ctx = this.canvas.getContext('2d', { alpha: false })!
        this.ctx.scale(dpr, dpr)

        const maxDim = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))
        this.bgCanvas.width = maxDim * dpr
        this.bgCanvas.height = maxDim * dpr
        this.bgCtx = this.bgCanvas.getContext('2d')!
        this.bgCtx.scale(dpr, dpr)
        this.renderStaticBackground()
    }

    private renderStaticBackground() {
        const maxDim = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))
        this.bgCtx.clearRect(0, 0, maxDim, maxDim)

        this.bgCtx.fillStyle = '#ffffff'
        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * maxDim
            const y = Math.random() * maxDim
            const size = Math.random() * 0.9
            const alpha = Math.random() * 0.5

            this.bgCtx.globalAlpha = alpha
            this.bgCtx.beginPath()
            this.bgCtx.arc(x, y, size, 0, Math.PI * 2)
            this.bgCtx.fill()
        }
        this.bgCtx.globalAlpha = 1
    }

    private generateUniverse() {
        // 1. Moving Background Twinkling Stars
        for (let i = 0; i < 450; i++) {
            this.bgStars.push({
                id: `bg-${i}`,
                x: (Math.random() - 0.5) * 8000,
                y: (Math.random() - 0.5) * 8000,
                z: Math.random() * 40000,
                size: Math.random() * 1.8 + 0.5,
                brightness: Math.random(),
                color: Math.random() > 0.7 ? PALETTE.CYAN : (Math.random() > 0.7 ? PALETTE.VIOLET : PALETTE.WHITE)
            })
        }

        const isMobile = window.innerWidth < 768
        const maxDim = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))
        const offsetX = (maxDim - window.innerWidth) / 2
        const offsetY = (maxDim - window.innerHeight) / 2
        
        for (let i = 0; i < (isMobile ? 10 : 25); i++) {
            this.nebulae.push({
                x: (Math.random() * maxDim) - offsetX,
                y: (Math.random() * maxDim) - offsetY,
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                baseR: 350 + Math.random() * 500,
                colorPhase: Math.random() * Math.PI * 2,
                colorSpeed: 0.001 + Math.random() * 0.003,
                hueStart: Math.random() > 0.5 ? 260 : 180,
                hueEnd: Math.random() > 0.5 ? 300 : 220
            })
        }

        // 2. Trait Clusters dynamically generated from user phrases
        const allPhrases = [
            "The way you smile.", "The way you say my name.", "The way you look at me.",
            "The way you hold my hand.", "The way you care.", "The way you blush.",
            "The way you comfort me.", "The way you believe in me.", "Your sleepy voice.",
            "Your cute reactions.", "Your late-night talks.", "Your gentle soul.",
            "Your caring nature.", "Your imperfect perfection.", "The love you give.",
            "The memories we make.", "The way you love."
        ];

        for (let i = allPhrases.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allPhrases[i], allPhrases[j]] = [allPhrases[j], allPhrases[i]];
        }

        const clusters = [];
        let phraseIdx = 0;
        let currentZ = 2000;
        
        while (phraseIdx < allPhrases.length) {
            const stars = [];
            stars.push(allPhrases[phraseIdx++]);
            if (phraseIdx < allPhrases.length) stars.push(allPhrases[phraseIdx++]);
            if (phraseIdx < allPhrases.length) stars.push(allPhrases[phraseIdx++]);
            
            clusters.push({ z: currentZ, stars });
            currentZ += 2000;
        }

        this.lastConstZ = currentZ - 2000;
        this.finalFocusZ = currentZ;

        clusters.forEach((cluster, idx) => {
            const clusterZ = cluster.z
            const starIds: string[] = []

            const positions: { x: number, y: number }[] = []
            const scale = isMobile ? window.innerWidth * 0.35 : window.innerWidth * 0.22

            let angles = [Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2]
            angles.sort((a, b) => a - b)

            for (let i = 0; i < cluster.stars.length; i++) {
                const r = scale * (0.3 + Math.random() * 1.2)
                positions.push({
                    x: Math.cos(angles[i]) * r,
                    y: Math.sin(angles[i]) * r
                })
            }

            cluster.stars.forEach((label, sIdx) => {
                const id = `trait-${idx}-${sIdx}`
                starIds.push(id)

                const pos = positions[sIdx]

                const star: Star = {
                    id,
                    x: pos.x,
                    y: pos.y,
                    z: clusterZ + (Math.random() - 0.5) * 300,
                    size: 3 + Math.random() * 2,
                    brightness: 1,
                    color: PALETTE.GOLD,
                    label: label,
                    clusterId: idx
                }
                this.stars.push(star)

                const el = document.createElement('div')
                el.className = 'star-label'
                el.innerText = label
                this.labelsContainer.appendChild(el)
                this.labelElements.set(id, el)
            })

            for (let i = 0; i < cluster.stars.length; i++) {
                this.connections.push({
                    from: starIds[i],
                    to: starIds[(i + 1) % cluster.stars.length],
                    clusterId: idx,
                    progress: 0
                })
            }
        })

        // 3. Final Heart Constellation
        const heartStars: Star[] = []
        const heartPoints = 14
        const heartScale = isMobile ? 12 : 22

        for (let i = 0; i < heartPoints; i++) {
            const t = (i / heartPoints) * Math.PI * 2

            const hx = 16 * Math.pow(Math.sin(t), 3)
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))

            const jitterX = (Math.random() - 0.5) * 20
            const jitterY = (Math.random() - 0.5) * 20

            const sx = hx * heartScale + jitterX
            const sy = hy * heartScale - (isMobile ? 30 : 60) + jitterY

            const id = `heart-${i}`
            heartStars.push({
                id,
                x: sx,
                y: sy,
                z: this.finalFocusZ,
                size: 2.5 + Math.random() * 1.5,
                brightness: 1,
                color: PALETTE.GOLD,
                isHeart: true
            })
        }

        heartStars.push({
            id: 'heart-center',
            x: 0,
            y: isMobile ? -15 : -30,
            z: this.finalFocusZ,
            size: 0.1,
            brightness: 0,
            color: 'transparent',
            isHeart: true,
            label: "Simply, You. ❤️"
        })

        const el = document.createElement('div')
        el.className = 'star-label'
        el.innerText = "Simply, You. ❤️"
        this.labelsContainer.appendChild(el)
        this.labelElements.set('heart-center', el)

        // Add heart edges to interactive list, NOT to automatic connections
        for (let i = 0; i < heartPoints; i++) {
            this.heartEdges.push([heartStars[i].id, heartStars[(i + 1) % heartPoints].id])
        }

        this.stars.push(...heartStars)
    }

    private update() {
        this.time += 0.01

        const maxDim = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight))
        const offsetX = (maxDim - window.innerWidth) / 2
        const offsetY = (maxDim - window.innerHeight) / 2

        if (this.isSpinning) {
            this.spinSpeed += (0.0005 - this.spinSpeed) * 0.01
        }
        this.currentRotation += this.spinSpeed

        this.nebulae.forEach(n => {
            n.x += n.vx
            n.y += n.vy
            n.colorPhase += n.colorSpeed

            if (Math.random() < 0.02) {
                n.vx += (Math.random() - 0.5) * 0.1
                n.vy += (Math.random() - 0.5) * 0.1
            }

            const speed = Math.hypot(n.vx, n.vy)
            if (speed > 1.5) {
                n.vx = (n.vx / speed) * 1.5
                n.vy = (n.vy / speed) * 1.5
            }

            if (n.x < -offsetX - n.baseR * 2) n.x = window.innerWidth + offsetX + n.baseR * 2
            if (n.x > window.innerWidth + offsetX + n.baseR * 2) n.x = -offsetX - n.baseR * 2
            if (n.y < -offsetY - n.baseR * 2) n.y = window.innerHeight + offsetY + n.baseR * 2
            if (n.y > window.innerHeight + offsetY + n.baseR * 2) n.y = -offsetY - n.baseR * 2
        })

        if (this.isFadingForeground) {
            if (this.connections.length > 0) this.connections = []
            this.journeyOpacity -= 0.01
            if (this.journeyOpacity <= 0) {
                this.journeyOpacity = 0
                this.stars = []
            }
        } else if (this.isJourneyStarted) {
            this.journeyOpacity += (1 - this.journeyOpacity) * 0.02
        }

        if (this.isAutoPiloting) {
            const targetZ = this.finalFocusZ - 300
            if (this.targetCameraZ < targetZ) {
                const distToEnd = targetZ - this.cameraZ
                let speed = AUTO_SPEED

                if (distToEnd < 2000) {
                    speed = AUTO_SPEED * Math.max(0.01, distToEnd / 2000)
                }

                this.targetCameraZ += speed
                this.targetCameraZ = Math.min(this.targetCameraZ, targetZ)
            }
        }

        if (this.isSecretRevealed) {
            this.secretOpacity += (1 - this.secretOpacity) * 0.015 // Very slow, graceful fade in
        }

        if (!this.hasReachedHeart && this.cameraZ >= this.finalFocusZ - 350) {
            this.hasReachedHeart = true
            this.heartTimer = window.setTimeout(() => {
                if (!this.isSecretRevealed && !this.activeDrawStart) this.endScene()
            }, 3000)
        } else if (this.hasReachedHeart && this.cameraZ < this.finalFocusZ - 400) {
            // User scrolled backwards! Cancel the auto-transition.
            this.hasReachedHeart = false
            if (this.heartTimer && !this.isSecretRevealed) {
                clearTimeout(this.heartTimer)
            }
        }

        this.cameraZ += (this.targetCameraZ - this.cameraZ) * 0.05

        this.connections.forEach(conn => {
            let thresholdZ = (conn.clusterId * 2000) + 1000
            if (this.cameraZ > thresholdZ) {
                conn.progress += (1 - conn.progress) * 0.05
            } else {
                conn.progress += (0 - conn.progress) * 0.15
            }
        })
    }

    private draw() {
        this.ctx.fillStyle = '#0a0a0f'
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

        this.ctx.save()
        if (this.isSpinning) {
            this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2)
            this.ctx.rotate(this.currentRotation)
            this.ctx.translate(-this.canvas.width / 2, -this.canvas.height / 2)
        }

        const w = window.innerWidth
        const h = window.innerHeight

        this.ctx.globalCompositeOperation = 'screen'
        this.nebulae.forEach(n => {
            const blend = (Math.sin(n.colorPhase) + 1) / 2
            let h1 = n.hueStart, h2 = n.hueEnd
            if (Math.abs(h1 - h2) > 180) {
                if (h1 < h2) h1 += 360; else h2 += 360;
            }
            const hue = (h1 + (h2 - h1) * blend) % 360

            const r = n.baseR + Math.sin(this.time * 2 + n.colorPhase) * 50
            const grad = this.ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r)

            const alphaPulse = (Math.sin(this.time * 0.5 + n.colorPhase * 3) + 1) / 2
            const coreAlpha = 0.12 + (alphaPulse * 0.06)
            const edgeAlpha = 0.04 + (alphaPulse * 0.04)

            grad.addColorStop(0, `hsla(${hue}, 80%, 65%, ${coreAlpha})`)
            grad.addColorStop(0.4, `hsla(${hue}, 80%, 65%, ${edgeAlpha})`)
            grad.addColorStop(1, 'rgba(0,0,0,0)')

            this.ctx.fillStyle = grad
            this.ctx.fillRect(n.x - r, n.y - r, r * 2, r * 2)
        })
        this.ctx.globalCompositeOperation = 'source-over'

        const maxDim = Math.ceil(Math.hypot(w, h))
        this.ctx.drawImage(this.bgCanvas, (w - maxDim) / 2, (h - maxDim) / 2, maxDim, maxDim)

        for (const s of this.bgStars) {
            const p = this.projectPos(s)
            if (!p) continue

            const twinkle = 0.5 + 0.5 * Math.sin(this.time * 4 + s.x)
            this.ctx.fillStyle = s.color
            this.ctx.globalAlpha = p.alpha * s.brightness * twinkle * 0.7

            this.ctx.beginPath()
            this.ctx.arc(p.x, p.y, s.size * p.scale, 0, Math.PI * 2)
            this.ctx.fill()
        }

        const starProj = new Map<string, ReturnType<typeof this.projectPos>>()

        for (const s of this.stars) {
            const p = this.projectPos(s)
            if (!p) {
                if (s.label && this.labelElements.has(s.id)) {
                    const el = this.labelElements.get(s.id)!
                    el.style.opacity = '0'
                    el.classList.remove('visible')
                }
                continue
            }

            starProj.set(s.id, p)

            const twinkle = s.isHeart ? (0.8 + 0.2 * Math.sin(this.time * 2 + s.x)) : (0.8 + 0.2 * Math.sin(this.time * 3 + s.x))

            let finalAlpha = p.alpha
            if (s.isHeart) {
                if (this.cameraZ < this.lastConstZ) {
                    finalAlpha = 0
                } else {
                    const progress = Math.min(1, (this.cameraZ - this.lastConstZ) / 1000)
                    finalAlpha = p.alpha * progress
                }
            }

            if (s.id !== 'heart-center') {
                this.ctx.globalAlpha = finalAlpha * s.brightness * twinkle * this.journeyOpacity
                this.ctx.fillStyle = s.color
                this.ctx.beginPath()
                this.ctx.arc(p.x, p.y, s.size * p.scale * 1.5, 0, Math.PI * 2)
                this.ctx.fill()

                this.ctx.globalAlpha = finalAlpha * 0.25 * twinkle * this.journeyOpacity
                this.ctx.beginPath()
                this.ctx.arc(p.x, p.y, s.size * p.scale * 5, 0, Math.PI * 2)
                this.ctx.fill()
            }

            if (s.label && this.labelElements.has(s.id)) {
                const el = this.labelElements.get(s.id)!
                const dz = s.z - this.cameraZ
                // Only show text when it's the closest constellation (dz < 1800)
                if (this.isJourneyStarted && dz > -FOV + 50 && dz < 1800) {
                    if (s.id === 'heart-center' && this.isSecretRevealed) {
                        el.style.transition = 'opacity 1.5s ease'
                        el.style.opacity = '0'
                    } else {
                        el.style.transition = 'opacity 0.5s ease'
                        if (s.id === 'heart-center') {
                            el.style.transform = `translate(-50%, -50%) translate(${p.x}px, ${p.y}px)`
                        } else {
                            el.style.transform = `translate(-50%, -150%) translate(${p.x}px, ${p.y}px)`
                        }
                        const isMobile = window.innerWidth < 768
                        const mobileMult = isMobile ? 0.6 : 1.0
                        const scaleFactor = Math.max(0.6, Math.min(1.3, p.scale * 4.5)) * mobileMult
                        el.style.fontSize = `${scaleFactor * 1.1}rem`
                        el.style.opacity = String(Math.min(1, this.journeyOpacity * finalAlpha))
                        el.classList.add('visible')
                    }
                } else {
                    el.style.opacity = '0'
                    el.classList.remove('visible')
                }
            }
        }

        // Draw Interactive User Heart Connections
        this.ctx.lineWidth = 2.0
        this.ctx.strokeStyle = PALETTE.GOLD
        for (const edge of this.heartEdges) {
            if (this.drawnConnections.has(`${edge[0]}-${edge[1]}`) || this.drawnConnections.has(`${edge[1]}-${edge[0]}`)) {
                const p1 = starProj.get(edge[0])
                const p2 = starProj.get(edge[1])
                if (p1 && p2) {
                    const progress = Math.min(1, (this.cameraZ - this.lastConstZ) / 1000)
                    this.ctx.globalAlpha = 0.8 * progress * this.journeyOpacity
                    this.ctx.beginPath()
                    this.ctx.moveTo(p1.x, p1.y)
                    this.ctx.lineTo(p2.x, p2.y)
                    this.ctx.stroke()
                }
            }
        }

        // Draw Active Drawing Line
        if (this.activeDrawStart && this.activeMousePos) {
            const p1 = starProj.get(this.activeDrawStart.id)
            if (p1) {
                const progress = Math.min(1, (this.cameraZ - this.lastConstZ) / 1000)
                this.ctx.globalAlpha = 0.5 * progress * this.journeyOpacity
                this.ctx.beginPath()
                this.ctx.moveTo(p1.x, p1.y)
                this.ctx.lineTo(this.activeMousePos.x, this.activeMousePos.y)
                this.ctx.stroke()
            }
        }

        // Draw Automatic Background Connections
        this.ctx.lineWidth = 1.5
        for (const conn of this.connections) {
            const p1 = starProj.get(conn.from)
            const p2 = starProj.get(conn.to)

            if (p1 && p2 && conn.progress > 0) {
                let alpha = Math.min(p1.alpha, p2.alpha) * conn.progress * 0.6 * this.journeyOpacity
                if (alpha < 0.01) continue

                const dx = p2.x - p1.x
                const dy = p2.y - p1.y
                const endX = p1.x + dx * conn.progress
                const endY = p1.y + dy * conn.progress

                this.ctx.globalAlpha = alpha
                this.ctx.lineWidth = 1.2
                this.ctx.strokeStyle = PALETTE.GOLD
                this.ctx.beginPath()
                this.ctx.moveTo(p1.x, p1.y)
                this.ctx.lineTo(endX, endY)
                this.ctx.stroke()
            }
        }

        // Draw Secret Text directly on canvas perfectly synced with 3D projection
        if (this.isSecretRevealed && this.secretOpacity > 0) {
            const centerProj = starProj.get('heart-center')
            if (centerProj) {
                this.ctx.globalAlpha = this.secretOpacity * centerProj.alpha * this.journeyOpacity
                this.ctx.fillStyle = PALETTE.GOLD
                this.ctx.textAlign = 'center'
                this.ctx.textBaseline = 'middle'
                
                // Scale font based exactly on the star projection scale
                const isMobile = window.innerWidth < 768
                const mobileMult = isMobile ? 0.55 : 1.0
                const fontSize = centerProj.scale * 45 * mobileMult
                this.ctx.font = `${fontSize}px "Cormorant Infant", serif`
                this.ctx.shadowColor = 'rgba(255, 211, 110, 0.6)'
                this.ctx.shadowBlur = 20 * centerProj.scale
                
                const lines = ["You Locked In My Heart", "Secured Forever"]
                const lineHeight = fontSize * 1.2 // slightly tighter spacing for big text
                const startY = centerProj.y - (lineHeight * (lines.length - 1)) / 2

                lines.forEach((line, i) => {
                    this.ctx.fillText(line, centerProj.x, startY + i * lineHeight)
                })
                
                this.ctx.shadowBlur = 0 // reset shadow
            }
        }

        this.ctx.globalAlpha = 1
        this.ctx.restore()
    }

    private loop = () => {
        this.update()
        this.draw()
        this.rafId = requestAnimationFrame(this.loop)
    }

    destroy() {
        cancelAnimationFrame(this.rafId)
        window.removeEventListener('resize', this.resize)
        this.root.remove()
    }
}
