// ═══════════════════════════════════════════════════════════════
//  REVERIE — ACT II: THE OPENING DREAM
//  Midnight meadow · Aurora borealis · Firefly VALORA reveal
// ═══════════════════════════════════════════════════════════════

import * as THREE from 'three'
import { lerp, easeInOutCubic, easeOutCubic, easeInCubic, clamp } from '../utils/easing'

// ─── SHADERS FROM DIDI ───────────────────────────────────────

const AURORA_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURORA_FRAG = `
  uniform float time;
  uniform vec3  color1, color2, color3, color4;
  uniform float speed, opacity;
  varying vec2  vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.1;
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = time * speed;

    float r1 = sin(uv.x * 5.0  + t * 0.80 + fbm(vec2(uv.x * 2.0, t * 0.15)) * 2.5) * 0.5 + 0.5;
    float r2 = sin(uv.x * 9.0  - t * 0.55 + 1.4 + fbm(vec2(uv.x * 3.2, t * 0.12)) * 1.8) * 0.5 + 0.5;
    float r3 = sin(uv.x * 14.0 + t * 0.38 + 2.9) * 0.5 + 0.5;
    float r4 = sin(uv.x * 3.2  + t * 0.28 + 4.6) * 0.5 + 0.5;
    float rays = r1 * 0.35 + r2 * 0.25 + r3 * 0.20 + r4 * 0.20;

    float flow  = fbm(vec2(uv.x * 2.0  + t * 0.22, uv.y * 1.5));
    float flow2 = fbm(vec2(uv.x * 3.8  - t * 0.18, uv.y * 2.4 + 0.5));
    float flow3 = fbm(vec2(uv.x * 6.0  + t * 0.08, uv.y * 3.6 + 1.2));

    vec3 col = mix(color4, color1, flow);
    col = mix(col, color2, flow2 * 0.60);
    col = mix(col, color3, rays * flow * 0.50);
    col = mix(col, vec3(0.45, 0.15, 0.35), smoothstep(0.6, 0.0, uv.y) * 0.15 * flow3);

    float hemBright = smoothstep(0.22, 0.04, uv.y) * rays * 0.6;
    col += hemBright * color2 * 0.4;

    float vMask  = smoothstep(0.0, 0.15, uv.y) * smoothstep(1.0, 0.22, uv.y);
    float rayInt = pow(max(0.0, 1.0 - uv.y * 0.72), 0.50);
    float hMask  = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x);

    float alpha = vMask * hMask * rayInt * (rays * 0.58 + flow * 0.42) * opacity;
    alpha *= 0.80 + 0.20 * sin(time * 0.045 + uv.x * 1.8);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

// ─── INTERFACES ──────────────────────────────────────────────

interface DreamStar {
    x: number; y: number; size: number
    twinklePhase: number; twinkleSpeed: number
    r: number; g: number; b: number
}

interface Meteor {
    x: number; y: number
    angle: number; speed: number; length: number
    life: number; maxLife: number
}

interface GrassBlade {
    x: number; baseY: number; height: number
    leanOffset: number; width: number
}

interface GrassLayer {
    r: number; g: number; b: number
    blades: GrassBlade[]
}

interface MeadowFlower {
    x: number; y: number
    type: 'tulip' | 'rose'
    r: number; g: number; b: number
    stemHeight: number; size: number
    swayOffset: number
}

interface Firefly {
    x: number; y: number
    vx: number; vy: number
    size: number
    pulsePhase: number; pulseSpeed: number
}

interface ParentFirefly {
    x: number; y: number
    vx: number; vy: number
    tx: number; ty: number
    size: number
    pulsePhase: number
}

interface ValoraFirefly {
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
}

interface SceneOptions {
    container: HTMLElement
    onComplete: () => void
}

// ─── TIMELINE (seconds) ─────────────────────────────────────

const TL = {
    FADE_IN: 2.5,
    TEXT1_START: 3.5, TEXT1_HOLD: 6.5, TEXT1_OUT: 8.5,
    TEXT2_START: 9.5, TEXT2_HOLD: 13.5, TEXT2_OUT: 15.5,
    GATHER_START: 16.5, GATHER_END: 23.0, // Cursive formation time
    TRANSITION_START: 27.0, // Start of fade to black
    TRANSITION_END: 31.0    // End of transition to next scene
}

// ═══════════════════════════════════════════════════════════════
//  SCENE CLASS
// ═══════════════════════════════════════════════════════════════

export class OpeningDreamScene {
    private canvas!: HTMLCanvasElement
    private ctx!: CanvasRenderingContext2D
    
    // THREE.js Sky
    private skyRenderer!: THREE.WebGLRenderer
    private skyScene!: THREE.Scene
    private skyCamera!: THREE.PerspectiveCamera
    private auroraMats: THREE.ShaderMaterial[] = []

    private container: HTMLElement
    private onComplete: () => void

    private fadeOverlay!: HTMLElement
    private fadeOutOverlay: HTMLElement | null = null
    private textEl!: HTMLElement

    // Timing
    private startTime = 0
    private elapsed = 0
    private rafId = 0
    private isCompleted = false

    // Elements
    private stars: DreamStar[] = []
    private meteors: Meteor[] = []
    private grassLayers: GrassLayer[] = [
        { r: 18, g: 50, b: 28, blades: [] }, // Darker back
        { r: 22, g: 65, b: 35, blades: [] }, // Mid
        { r: 30, g: 80, b: 40, blades: [] }, // Highlight
        { r: 15, g: 45, b: 25, blades: [] }, // Deep shadow
    ]
    private flowers: MeadowFlower[] = []
    private ambientFireflies: Firefly[] = []
    private valoraFireflies: ValoraFirefly[] = []

    // Magic Wand
    private wandX = 0
    private wandY = 0
    private wandActive = false

    // Wind
    private windPhase = 0

    // Screen
    private w = 0
    private h = 0

    // Responsive
    private isMobile = false

    // ─── CONSTRUCTOR ─────────────────────────────────────────

    constructor(opts: SceneOptions) {
        this.container = opts.container
        this.onComplete = opts.onComplete
        this.isMobile = window.innerWidth < 768

        this.cleanup()
        this.buildDOM()
        this.buildThreeSky()
        this.resize()

        this.spawnStars()
        this.spawnGrass()
        this.spawnFlowers()
        this.spawnAmbientFireflies()
        this.computeValoraTargets()
    }

    // ─── DOM CLEANUP ─────────────────────────────────────────

    private cleanup() {
        this.container.innerHTML = ''
        document.getElementById('big-bang')?.remove()
        document.getElementById('opening-text')?.remove()
        document.getElementById('dream-text')?.remove()
        document.getElementById('sky-canvas')?.remove()
        document.querySelectorAll('body > canvas').forEach(c => {
            ;(c as HTMLElement).style.display = 'none'
        })
    }

    // ─── BUILD DOM ───────────────────────────────────────────

    private buildDOM() {
        // Main rendering canvas (2D Elements: Meadow, Fireflies, Stars)
        this.canvas = document.createElement('canvas')
        this.canvas.id = 'dream-canvas'
        Object.assign(this.canvas.style, {
            position: 'fixed', inset: '0',
            width: '100%', height: '100%', zIndex: '3',
            display: 'block', pointerEvents: 'auto' // Set to auto to catch clicks
        })
        document.body.appendChild(this.canvas)
        this.ctx = this.canvas.getContext('2d')!

        // Narrative Text Element
        this.textEl = document.createElement('p')
        this.textEl.id = 'dream-text'
        Object.assign(this.textEl.style, {
            position: 'fixed', top: '50vh', left: '50vw',
            fontWeight: '300', fontStyle: 'italic',
            fontSize: 'clamp(2rem, 7vw, 3.5rem)',
            color: '#FFF9F2', letterSpacing: '0.05em',
            textShadow: '0 0 25px rgba(255, 249, 242, 0.4), 0 0 70px rgba(255, 249, 242, 0.2)',
            opacity: '0', transform: 'translate(-50%, -50%)',
            pointerEvents: 'none', zIndex: '10', textAlign: 'center', width: '100%', padding: '0 24px',
            fontFamily: "'Cormorant Infant', serif",
            willChange: 'opacity, filter, transform'
        })
        document.body.appendChild(this.textEl)

        // Fade-in overlay
        this.fadeOverlay = document.createElement('div')
        this.fadeOverlay.id = 'dream-fade'
        Object.assign(this.fadeOverlay.style, {
            position: 'fixed', inset: '0',
            background: '#FFFAEE',
            opacity: '1', zIndex: '50', pointerEvents: 'none',
        })
        document.body.appendChild(this.fadeOverlay)
    }

    private buildThreeSky() {
        this.skyRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        this.skyRenderer.domElement.id = 'sky-canvas'
        Object.assign(this.skyRenderer.domElement.style, {
            position: 'fixed', inset: '0',
            width: '100%', height: '100%', zIndex: '2',
            display: 'block'
        })
        document.body.appendChild(this.skyRenderer.domElement)

        this.skyScene = new THREE.Scene()
        this.skyScene.background = new THREE.Color('#0B1026')
        this.skyScene.fog = new THREE.FogExp2('#0B1026', 0.006)

        this.skyCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 800)
        this.skyCamera.position.set(0, 2.2, 14)
        this.skyCamera.lookAt(0, 4.0, -30)

        // Exact layers from Didi
        const layers = [
            { y: 60, z: -225, w: 580, h: 240, speed: 0.010, op: 0.42 },
            { y: 78, z: -300, w: 680, h: 280, speed: 0.006, op: 0.26 },
            { y: 52, z: -185, w: 400, h: 175, speed: 0.013, op: 0.34 },
            { y: 44, z: -155, w: 320, h: 130, speed: 0.016, op: 0.18 },
        ]

        for (const l of layers) {
            const mat = new THREE.ShaderMaterial({
                uniforms: {
                    time: { value: 0 },
                    color1: { value: new THREE.Color('#14B8A6') },
                    color2: { value: new THREE.Color('#2DD4BF') },
                    color3: { value: new THREE.Color('#57F287') },
                    color4: { value: new THREE.Color('#0B3C49') },
                    speed: { value: l.speed },
                    opacity: { value: l.op },
                },
                vertexShader: AURORA_VERT,
                fragmentShader: AURORA_FRAG,
                transparent: true, depthWrite: false,
                blending: THREE.AdditiveBlending, side: THREE.DoubleSide
            })
            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(l.w, l.h), mat)
            mesh.position.set(0, l.y, l.z)
            this.skyScene.add(mesh)
            this.auroraMats.push(mat)
        }
    }

    // ─── RESIZE ──────────────────────────────────────────────

    private resize() {
        this.w = window.innerWidth
        this.h = window.innerHeight
        this.canvas.width = this.w
        this.canvas.height = this.h
        
        if (this.skyRenderer) {
            this.skyRenderer.setSize(this.w, this.h)
            this.skyCamera.aspect = this.w / this.h
            this.skyCamera.updateProjectionMatrix()
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  SPAWN FUNCTIONS
    // ═══════════════════════════════════════════════════════════

    private spawnStars() {
        const count = this.isMobile ? 500 : 1000
        for (let i = 0; i < count; i++) {
            const c = Math.random()
            let r: number, g: number, b: number
            if (c < 0.4) { r = 255; g = 249; b = 242 }                                   
            else if (c < 0.7) { r = 200 + Math.random() * 55; g = 210 + Math.random() * 45; b = 240 + Math.random() * 15 } 
            else { r = 255; g = 220 + Math.random() * 30; b = 170 + Math.random() * 40 }  

            this.stars.push({
                x: Math.random() * this.w,
                y: -this.h * 0.5 + Math.random() * this.h * 2, // Cover full area for pan
                size: 0.8 + Math.random() * 2.0, // Decreased star size
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.02 + Math.random() * 0.06, // Faster twinkle
                r, g, b,
            })
        }
    }

    private spawnGrass() {
        const count = this.isMobile ? 800 : 1500 
        const horizonY = this.h * 0.45
        for (let i = 0; i < count; i++) {
            const x = Math.random() * this.w
            const y = horizonY - 20 + Math.random() * (this.h - horizonY + 20)
            const dist = (y - horizonY) / (this.h - horizonY)
            const layerIdx = Math.floor(Math.random() * this.grassLayers.length)
            
            this.grassLayers[layerIdx].blades.push({
                x, baseY: y,
                height: 10 + dist * 60 + Math.random() * 30,
                leanOffset: Math.random() * Math.PI * 2,
                width: 0.8 + dist * 2.0
            })
        }
    }

    private spawnFlowers() {
        const count = this.isMobile ? 25 : 50 
        const horizonY = this.h * 0.45
        const cols = 10
        const rows = 5
        const cellW = this.w / cols
        const cellH = (this.h - horizonY) / rows
        
        let spawned = 0
        let attempts = 0
        while (spawned < count && attempts < 500) {
            attempts++;
            const col = Math.floor(Math.random() * cols)
            const row = Math.floor(Math.random() * rows)
            
            const x = col * cellW + Math.random() * cellW
            const y = horizonY + row * cellH + Math.random() * cellH
            
            let overlap = false;
            for (const f of this.flowers) {
                if (Math.hypot(f.x - x, f.y - y) < 40) { overlap = true; break; }
            }
            if (overlap) continue;

            const dist = (y - horizonY) / (this.h - horizonY)
            const type: 'tulip' | 'rose' = Math.random() > 0.5 ? 'tulip' : 'rose'
            let r: number, g: number, b: number
            if (type === 'tulip') {
                const p = Math.random()
                if (p < 0.33) { r = 220; g = 100; b = 150 }
                else if (p < 0.66) { r = 180; g = 80; b = 200 }
                else { r = 230; g = 70; b = 70 }
            } else {
                r = 200 + Math.random() * 30; g = 60 + Math.random() * 30; b = 80 + Math.random() * 20
            }
            this.flowers.push({
                x, y, type, r, g, b,
                stemHeight: 15 + dist * 35 + Math.random() * 15,
                size: 3 + dist * 6 + Math.random() * 3,
                swayOffset: Math.random() * Math.PI * 2,
            })
            spawned++;
        }
    }

    private spawnAmbientFireflies() {
        const count = this.isMobile ? 80 : 150
        const horizonY = this.h * 0.45
        for (let i = 0; i < count; i++) {
            this.ambientFireflies.push({
                x: Math.random() * this.w,
                y: horizonY - 50 + Math.random() * (this.h - horizonY + 50),
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.3,
                size: 1.5 + Math.random() * 3.0,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: 0.005 + Math.random() * 0.015,
            })
        }
    }

    private computeValoraTargets() {
        // 2. Compute VALORA target pixels
        const off = document.createElement('canvas')
        const ow = 1200, oh = 300 
        off.width = ow; off.height = oh
        const offCtx = off.getContext('2d')!

        offCtx.fillStyle = '#fff'
        offCtx.font = 'normal 180px "Cormorant Infant", Georgia, serif'
        offCtx.textAlign = 'center'
        offCtx.textBaseline = 'middle'
        const text = 'VALORA'
        offCtx.fillText(text, ow / 2, oh / 2)

        const img = offCtx.getImageData(0, 0, ow, oh)
        const pts: { nx: number; ny: number }[] = []
        let minX = ow, maxX = 0, minY = oh, maxY = 0

        for (let y = 0; y < oh; y += 3) {
            for (let x = 0; x < ow; x += 3) {
                if (img.data[(y * ow + x) * 4 + 3] > 128) {
                    if (x < minX) minX = x; if (x > maxX) maxX = x;
                    if (y < minY) minY = y; if (y > maxY) maxY = y;
                    pts.push({ nx: x, ny: y })
                }
            }
        }
        
        const textW = maxX - minX
        const textH = maxY - minY
        
        const normalizedPts = pts.map(p => ({
            nx: (p.nx - (minX + textW / 2)) / textW,
            ny: (p.ny - (minY + textH / 2)) / textW 
        }))

        // Sort left-to-right to simulate handwriting/cursive effect
        normalizedPts.sort((a, b) => a.nx - b.nx)

        const count = this.isMobile ? 600 : 1200 
        for (let i = 0; i < count; i++) {
            const ptIndex = Math.floor((i / count) * normalizedPts.length)
            const pt = normalizedPts[ptIndex]

            this.valoraFireflies.push({
                x: 0, y: 0, startX: 0, startY: 0,
                vx: 0, vy: 0,
                targetNX: pt.nx, targetNY: pt.ny,
                // Fireflies activate left-to-right to simulate writing
                activationTime: TL.GATHER_START + ((pt.nx + 0.5) * (TL.GATHER_END - TL.GATHER_START)),
                gathered: 0,
                size: (this.isMobile ? 0.6 : 1.0) + Math.random() * 1.5,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: 0.005 + Math.random() * 0.015,
                wanderPhase: Math.random() * Math.PI * 2,
                isWanderer: Math.random() < 0.05,
            })
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  START · MAIN LOOP · RESIZE · EVENTS
    // ═══════════════════════════════════════════════════════════

    start(fastForward = false) {
        window.addEventListener('resize', this.onResize)
        window.addEventListener('pointerdown', this.onPointerDown)
        this.startTime = Date.now() - (fastForward ? 26500 : 0)
        this.loop()
    }

    private onResize = () => this.resize()

    private onPointerDown = () => {
        // Shoot a meteor on click anywhere
        this.meteors.push({
            x: Math.random() * this.w,
            y: this.h * 0.45 * (0.1 + Math.random() * 0.3),
            angle: -Math.PI / 2 + (Math.random() - 0.5) * 0.7,
            speed: 3.5 + Math.random() * 4.5,
            length: 100 + Math.random() * 100,
            life: 0, maxLife: 1.5 + Math.random() * 2,
        })
    }

    private loop = () => {
        this.elapsed = (Date.now() - this.startTime) / 1000

        // THREE.js Sky Update
        for (const mat of this.auroraMats) {
            mat.uniforms.time.value = this.elapsed
        }
        this.skyRenderer.render(this.skyScene, this.skyCamera)

        // 2D Logic Update
        this.windPhase += 0.01
        this.updateMeteors()
        this.updateFireflies()
        this.drawFrame()
        this.updateText()

        // Fade-in overlay 
        if (this.elapsed < TL.FADE_IN) {
            this.fadeOverlay.style.opacity = String(1 - easeOutCubic(this.elapsed / TL.FADE_IN))
        } else if (this.fadeOverlay.parentNode) {
            this.fadeOverlay.remove()
        }

        // Fade-to-black transition overlay
        if (this.elapsed > TL.TRANSITION_START) {
            const t = clamp((this.elapsed - TL.TRANSITION_START) / (TL.TRANSITION_END - TL.TRANSITION_START), 0, 1)
            if (!this.fadeOutOverlay) {
                this.fadeOutOverlay = document.createElement('div')
                Object.assign(this.fadeOutOverlay.style, {
                    position: 'fixed', inset: '0',
                    background: '#000000',
                    opacity: '0', zIndex: '55', pointerEvents: 'none',
                })
                document.body.appendChild(this.fadeOutOverlay)
            }
            this.fadeOutOverlay.style.opacity = String(easeInOutCubic(t))
        }

        if (this.elapsed > TL.TRANSITION_END) {
            if (!this.isCompleted) {
                this.isCompleted = true
                // Clean up Act II DOM
                this.canvas?.remove()
                this.textEl?.remove()
                this.skyRenderer?.domElement?.remove()
                this.skyRenderer?.dispose()
                this.fadeOutOverlay?.remove()
                cancelAnimationFrame(this.rafId)
                this.onComplete()
            }
            return
        }

        this.rafId = requestAnimationFrame(this.loop)
    }

    // ═══════════════════════════════════════════════════════════
    //  UPDATE FUNCTIONS
    // ═══════════════════════════════════════════════════════════

    private updateText() {
        let textOpacity = 0
        let textScale = 1
        let blur = 0

        if (this.elapsed > TL.TEXT1_START && this.elapsed < TL.TEXT1_OUT) {
            this.textEl.textContent = "The first time I saw you..."
            if (this.elapsed < TL.TEXT1_HOLD) {
                const t = (this.elapsed - TL.TEXT1_START) / (TL.TEXT1_HOLD - TL.TEXT1_START)
                textOpacity = easeOutCubic(t)
                blur = 8 - easeOutCubic(t) * 8
                textScale = 0.95 + easeOutCubic(t) * 0.05
            } else {
                const t = (this.elapsed - TL.TEXT1_HOLD) / (TL.TEXT1_OUT - TL.TEXT1_HOLD)
                textOpacity = 1 - easeInCubic(t)
                blur = easeInCubic(t) * 8
                textScale = 1 + easeInCubic(t) * 0.05
            }
        } else if (this.elapsed > TL.TEXT2_START && this.elapsed < TL.TEXT2_OUT) {
            this.textEl.textContent = "Something in me recognized something in you..."
            if (this.elapsed < TL.TEXT2_HOLD) {
                const t = (this.elapsed - TL.TEXT2_START) / (TL.TEXT2_HOLD - TL.TEXT2_START)
                textOpacity = easeOutCubic(t)
                blur = 8 - easeOutCubic(t) * 8
                textScale = 0.95 + easeOutCubic(t) * 0.05
            } else {
                const t = (this.elapsed - TL.TEXT2_HOLD) / (TL.TEXT2_OUT - TL.TEXT2_HOLD)
                textOpacity = 1 - easeInCubic(t)
                blur = easeInCubic(t) * 8
                textScale = 1 + easeInCubic(t) * 0.05
            }
        } else {
            textOpacity = 0
        }

        // Keep text faded out during transition
        if (this.elapsed > TL.TRANSITION_START) {
            textOpacity = 0
        }

        this.textEl.style.opacity = String(textOpacity)
        this.textEl.style.filter = `blur(${blur}px)`
        this.textEl.style.transform = `translate(-50%, -50%) scale(${textScale})`
    }

    private updateMeteors() {
        if (this.elapsed > 2 && Math.random() < 0.005) {
            this.onPointerDown() // simulate random shooting stars occasionally too
        }
        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i]
            m.life += 0.016
            m.x += Math.cos(m.angle) * m.speed
            m.y += Math.sin(m.angle) * m.speed
            if (m.life >= m.maxLife || m.y < -60) this.meteors.splice(i, 1)
        }
    }

    private updateFireflies() {
        const horizonY = this.h * 0.45

        // Ambient Fireflies wandering in meadow
        for (const f of this.ambientFireflies) {
            f.pulsePhase += f.pulseSpeed
            f.x += f.vx + Math.sin(f.pulsePhase * 0.7) * 0.2
            f.y += f.vy + Math.cos(f.pulsePhase * 0.5) * 0.15
            if (f.x < 0) f.vx = Math.abs(f.vx)
            if (f.x > this.w) f.vx = -Math.abs(f.vx)
            if (f.y < horizonY - 100) f.vy = Math.abs(f.vy)
            if (f.y > this.h) f.vy = -Math.abs(f.vy)
        }

        // Wand Logic
        const showStart = TL.TEXT2_OUT; // Start after second text fades
        if (this.elapsed < showStart) return;

        const gatherProgress = clamp((this.elapsed - TL.GATHER_START) / (TL.GATHER_END - TL.GATHER_START), 0, 1)
        const penNX = -0.5 + gatherProgress
        const vcx = this.w * 0.5
        const vcy = this.h * 0.5
        const vw = Math.min(this.w * 0.85, 800)
        
        // Pen position moves from left to right, waving magically
        this.wandX = vcx + penNX * vw
        this.wandY = vcy + Math.sin(gatherProgress * Math.PI * 8) * 60
        this.wandActive = (this.elapsed >= TL.GATHER_START && this.elapsed <= TL.GATHER_END + 0.5)

        // 2. Child fireflies duplicate and settle into letters
        for (const vf of this.valoraFireflies) {
            if (this.elapsed < vf.activationTime) continue;
            
            if (vf.gathered === 0) {
                // Just activated: spawn from the magic wand tip
                vf.startX = this.wandX + (Math.random() - 0.5) * 30
                vf.startY = this.wandY + (Math.random() - 0.5) * 30
                vf.x = vf.startX
                vf.y = vf.startY
                
                // Explode outwards from wand
                vf.vx = (Math.random() - 0.5) * 8
                vf.vy = (Math.random() - 0.5) * 8
                vf.gathered = 0.01 
            } else {
                vf.pulsePhase += vf.pulseSpeed
                vf.wanderPhase += 0.01

                const tx = vcx + vf.targetNX * vw
                const ty = vcy + vf.targetNY * vw 

                // Settle over 1.5 seconds
                const actT = clamp((this.elapsed - vf.activationTime) / 1.5, 0, 1)
                const easeT = easeOutCubic(actT)
                vf.gathered = easeT

                // Physics steering toward target letter pixel
                vf.vx += (tx - vf.x) * 0.04
                vf.vy += (ty - vf.y) * 0.04
                vf.vx *= 0.85
                vf.vy *= 0.85

                const wobX = vf.isWanderer ? Math.sin(vf.wanderPhase * 3) * 3 : Math.sin(vf.wanderPhase) * 0.5
                const wobY = vf.isWanderer ? Math.cos(vf.wanderPhase * 2) * 2 : Math.cos(vf.wanderPhase) * 0.3
                
                vf.x += vf.vx + wobX
                vf.y += vf.vy + wobY
            }
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  DRAW — MAIN FRAME
    // ═══════════════════════════════════════════════════════════

    private drawFrame() {
        const ctx = this.ctx
        ctx.clearRect(0, 0, this.w, this.h)

        // No panY — scene stays still, we just fade to black via overlay
        this.drawSky(ctx, 0)
        this.drawMeadow(ctx, 0)
        this.drawAmbientFF(ctx, 0, 0)
        this.drawValoraFF(ctx, 0, 0)
    }

    // ═══════════════════════════════════════════════════════════
    //  DRAW — SKY 2D ELEMENTS (Over WebGL)
    // ═══════════════════════════════════════════════════════════

    private drawSky(ctx: CanvasRenderingContext2D, panY: number = 0) {
        const hY = this.h * 0.45 + panY // Update horizon for clouds only

        for (const s of this.stars) {
            s.twinklePhase += s.twinkleSpeed
            const tw = 0.5 + 0.5 * Math.sin(s.twinklePhase)
            // Sky elements remain completely still during transition
            this.drawDiamond(ctx, s.x, s.y, s.size * (0.8 + tw * 0.2), s.r, s.g, s.b, tw * 0.9)
        }

        this.drawMoon(ctx, 0)
        this.drawMeteors(ctx, 0)
        this.drawClouds(ctx, hY)
    }

    private drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, sz: number, r: number, g: number, b: number, a: number) {
        if (a < 0.01 || sz < 0.2) return
        const ri = Math.floor(r), gi = Math.floor(g), bi = Math.floor(b)
        
        const starSz = Math.max(1.0, sz * 2.0)
        const innerSz = starSz * 0.15

        ctx.beginPath()
        ctx.moveTo(x, y - starSz)
        ctx.lineTo(x + innerSz, y - innerSz)
        ctx.lineTo(x + starSz, y)
        ctx.lineTo(x + innerSz, y + innerSz)
        ctx.lineTo(x, y + starSz)
        ctx.lineTo(x - innerSz, y + innerSz)
        ctx.lineTo(x - starSz, y)
        ctx.lineTo(x - innerSz, y - innerSz)
        ctx.closePath()
        ctx.fillStyle = `rgba(${ri},${gi},${bi},${a * 0.9})`
        ctx.fill()

        const centerSz = Math.max(0.5, starSz * 0.3)
        const centerInnerSz = centerSz * 0.15
        ctx.beginPath()
        ctx.moveTo(x, y - centerSz)
        ctx.lineTo(x + centerInnerSz, y - centerInnerSz)
        ctx.lineTo(x + centerSz, y)
        ctx.lineTo(x + centerInnerSz, y + centerInnerSz)
        ctx.lineTo(x, y + centerSz)
        ctx.lineTo(x - centerInnerSz, y + centerInnerSz)
        ctx.lineTo(x - centerSz, y)
        ctx.lineTo(x - centerInnerSz, y - centerInnerSz)
        ctx.closePath()
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`
        ctx.fill()
    }

    private drawMoon(ctx: CanvasRenderingContext2D, offsetY: number = 0) {
        const mx = this.w * 0.82, my = this.h * 0.15 + offsetY
        const mr = this.isMobile ? 25 : 35

        ctx.beginPath()
        ctx.arc(mx, my, mr, 0, Math.PI * 2, false)
        ctx.fillStyle = '#FFF9F2'
        ctx.fill()

        // Added texture (Craters)
        ctx.fillStyle = 'rgba(200, 195, 220, 0.15)'
        const craters = [
            [-0.3, -0.2, 0.2], [0.1, 0.4, 0.15], [-0.4, 0.3, 0.1], [0.2, -0.1, 0.12], [0.5, 0.1, 0.08]
        ]
        for (const [ox, oy, or] of craters) {
            ctx.beginPath()
            ctx.arc(mx + mr * ox, my + mr * oy, mr * or, 0, Math.PI * 2)
            ctx.fill()
        }
    }

    private drawMeteors(ctx: CanvasRenderingContext2D, offsetY: number = 0) {
        for (const m of this.meteors) {
            const fi = clamp(m.life / 0.3, 0, 1)
            const fo = clamp((m.maxLife - m.life) / 0.5, 0, 1)
            const a = fi * fo * 0.7

            const hx = m.x, hy = m.y + offsetY
            const tx = m.x - Math.cos(m.angle) * m.length
            const ty = m.y - Math.sin(m.angle) * m.length + offsetY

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

    private drawClouds(ctx: CanvasRenderingContext2D, hY: number) {
        const ca = 0.025 + Math.sin(this.elapsed * 0.1) * 0.01
        for (let i = 0; i < 4; i++) {
            const cx = ((this.w * (0.15 + i * 0.25) + this.elapsed * (3 + i * 2)) % (this.w + 300)) - 150
            const cy = hY * (0.2 + i * 0.15) + Math.sin(this.elapsed * 0.05 + i) * 10
            const cw = 150 + i * 50
            const ch = 15 + i * 5
            const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cw / 2)
            cg.addColorStop(0, `rgba(200,210,230,${ca})`)
            cg.addColorStop(1, 'rgba(200,210,230,0)')
            ctx.beginPath(); ctx.ellipse(cx, cy, cw / 2, ch, 0, 0, Math.PI * 2)
            ctx.fillStyle = cg; ctx.fill()
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  DRAW — MEADOW
    // ═══════════════════════════════════════════════════════════

    private drawMeadow(ctx: CanvasRenderingContext2D, panY: number = 0) {
        ctx.save()
        ctx.translate(0, panY)
        const w = this.w, h = this.h
        const hY = h * 0.45

        const gg = ctx.createLinearGradient(0, hY - 30, 0, h)
        gg.addColorStop(0, '#0B3C49') 
        gg.addColorStop(0.3, '#082820')
        gg.addColorStop(1, '#040810') 
        ctx.fillStyle = gg; ctx.fillRect(0, hY - 30, w, h - (hY - 30))

        ctx.beginPath()
        ctx.moveTo(0, hY)
        ctx.bezierCurveTo(w * 0.3, hY - 40, w * 0.7, hY + 40, w, hY - 10)
        ctx.lineTo(w, h); ctx.lineTo(0, h)
        ctx.fillStyle = '#08241d'; ctx.fill()

        ctx.beginPath()
        ctx.moveTo(0, hY + 40)
        ctx.bezierCurveTo(w * 0.4, hY + 90, w * 0.6, hY - 20, w, hY + 50)
        ctx.lineTo(w, h); ctx.lineTo(0, h)
        ctx.fillStyle = '#061810'; ctx.fill()

        ctx.beginPath()
        ctx.moveTo(0, hY + 90)
        ctx.bezierCurveTo(w * 0.5, hY + 40, w * 0.8, hY + 110, w, hY + 80)
        ctx.lineTo(w, h); ctx.lineTo(0, h)
        ctx.fillStyle = '#040d09'; ctx.fill()

        const wind = Math.sin(this.windPhase) * 0.3 + Math.sin(this.windPhase * 1.7) * 0.15
        
        for (const layer of this.grassLayers) {
            if (layer.blades.length === 0) continue
            ctx.beginPath()
            for (const bl of layer.blades) {
                const lean = Math.sin(this.windPhase + bl.leanOffset) * bl.height * 0.12 + wind * 5
                ctx.moveTo(bl.x, bl.baseY)
                ctx.quadraticCurveTo(bl.x + lean * 0.5, bl.baseY - bl.height * 0.6, bl.x + lean, bl.baseY - bl.height)
            }
            ctx.strokeStyle = `rgba(${layer.r},${layer.g},${layer.b},0.7)`
            ctx.lineWidth = 1.2
            ctx.stroke()
        }

        // Better realistic flowers
        for (const fl of this.flowers) {
            const sway = Math.sin(this.windPhase + fl.swayOffset) * 3
            const stx = fl.x + sway, sty = fl.y - fl.stemHeight

            ctx.beginPath()
            ctx.moveTo(fl.x, fl.y)
            ctx.quadraticCurveTo(fl.x + sway * 0.5, fl.y - fl.stemHeight * 0.5, stx, sty)
            ctx.strokeStyle = 'rgba(30,80,40,0.8)'; ctx.lineWidth = 2; ctx.stroke()

            const s = fl.size
            if (fl.type === 'tulip') {
                // Realistic Tulip Petals
                ctx.fillStyle = `rgba(${fl.r},${fl.g},${fl.b},0.9)`
                ctx.beginPath(); ctx.ellipse(stx, sty - s*1.5, s*0.8, s*1.8, 0, 0, Math.PI*2); ctx.fill()
                ctx.fillStyle = `rgba(${Math.max(0,fl.r-30)},${Math.max(0,fl.g-20)},${Math.max(0,fl.b-20)},0.9)`
                ctx.beginPath(); ctx.ellipse(stx - s*0.6, sty - s*1.2, s*0.6, s*1.5, -0.3, 0, Math.PI*2); ctx.fill()
                ctx.fillStyle = `rgba(${Math.max(0,fl.r-20)},${Math.max(0,fl.g-10)},${Math.max(0,fl.b-10)},0.9)`
                ctx.beginPath(); ctx.ellipse(stx + s*0.6, sty - s*1.2, s*0.6, s*1.5, 0.3, 0, Math.PI*2); ctx.fill()
            } else {
                // Realistic Rose Layers
                for (let i = 0; i < 5; i++) {
                    ctx.fillStyle = `rgba(${Math.max(0, fl.r - i*15)},${Math.max(0, fl.g - i*10)},${Math.max(0, fl.b - i*10)},0.95)`
                    ctx.beginPath()
                    ctx.arc(stx + Math.sin(i)*s*0.3, sty + Math.cos(i)*s*0.3, s * (1.5 - i*0.2), 0, Math.PI * 2)
                    ctx.fill()
                }
            }
        }
        ctx.restore()
    }

    // ═══════════════════════════════════════════════════════════
    //  DRAW — FIREFLIES
    // ═══════════════════════════════════════════════════════════

    private drawRealisticFirefly(ctx: CanvasRenderingContext2D, f: any, r: number, g: number, b: number, globalAlpha: number) {
        const speed = Math.hypot(f.vx || 0, f.vy || 0)
        const tw = 0.5 + 0.5 * Math.sin(f.pulsePhase || 0)
        const a = (0.3 + tw * 0.7) * globalAlpha
        
        if (a < 0.01) return

        ctx.save()
        ctx.translate(f.x, f.y)
        if (speed > 0.5) {
            ctx.rotate(Math.atan2(f.vy, f.vx))
        }
        
        const stretch = 1 + speed * 0.12
        const width = f.size * stretch
        const height = f.size * (1 / stretch)

        // Core
        ctx.beginPath()
        ctx.ellipse(0, 0, width, height, 0, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 245, 230, ${a})`
        ctx.fill()

        // Glow
        if (a > 0.1) {
            const glowR = Math.max(width, height) * 3.5
            const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR)
            grd.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a * 0.5})`)
            grd.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
            ctx.beginPath()
            ctx.arc(0, 0, glowR, 0, Math.PI * 2)
            ctx.fillStyle = grd
            ctx.fill()
        }
        ctx.restore()
    }

    private drawAmbientFF(ctx: CanvasRenderingContext2D, panY: number = 0, transitionProgress: number = 0) {
        ctx.save()
        ctx.translate(0, panY)
        const alpha = 1.0 - transitionProgress
        for (const f of this.ambientFireflies) {
            this.drawRealisticFirefly(ctx, f, 255, 201, 107, alpha)
        }
        ctx.restore()
    }

    private drawValoraFF(ctx: CanvasRenderingContext2D, panY: number = 0, transitionProgress: number = 0) {
        const showStart = TL.TEXT2_OUT;
        if (this.elapsed < showStart) return;

        ctx.save()
        ctx.translate(0, panY)

        let globalAlpha = clamp((this.elapsed - showStart) / 1.0, 0, 1)
        if (transitionProgress > 0) {
            globalAlpha *= (1.0 - easeInCubic(transitionProgress))
        }

        if (this.wandActive) {
            // Draw a bright glowing wand star
            this.drawDiamond(ctx, this.wandX, this.wandY, 12, 255, 240, 200, 1.0)
            
            // Draw a big soft glow around the wand tip
            const grd = ctx.createRadialGradient(this.wandX, this.wandY, 0, this.wandX, this.wandY, 80)
            grd.addColorStop(0, 'rgba(255, 240, 200, 0.7)')
            grd.addColorStop(1, 'rgba(255, 240, 200, 0)')
            ctx.beginPath()
            ctx.arc(this.wandX, this.wandY, 80, 0, Math.PI * 2)
            ctx.fillStyle = grd
            ctx.fill()
        }

        // Draw spawned letters
        for (const vf of this.valoraFireflies) {
            if (vf.gathered === 0) continue;
            this.drawRealisticFirefly(ctx, vf, 255, 200, 100, globalAlpha)
        }
        
        ctx.restore()
    }

    destroy() {
        cancelAnimationFrame(this.rafId)
        window.removeEventListener('resize', this.onResize)
        window.removeEventListener('pointerdown', this.onPointerDown)
        this.cleanup()
    }
}
