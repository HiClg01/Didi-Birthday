// ═══════════════════════════════════════════════════════════════
//  REVERIE — Door.ts
//  Self-contained door component: SVG + glow + shake + breathing
// ═══════════════════════════════════════════════════════════════

import { easeInOutCubic } from '../utils/easing'

interface DoorOptions {
    container: HTMLElement
    onPress: () => void
    onRelease: () => void
}

export class Door {
    private wrapper!: HTMLElement
    private svg!: SVGSVGElement
    private glowLayer!: HTMLElement
    private floorGlow!: HTMLElement
    private subtitle!: HTMLElement

    // SVG crack refs
    private crackLeft!: SVGLineElement
    private crackRight!: SVGLineElement
    private crackTop!: SVGLineElement
    private crackBottom!: SVGLineElement
    private bottomGap!: SVGRectElement
    private rayLeft!: SVGRectElement
    private rayRight!: SVGRectElement
    private rayTop!: SVGRectElement
    private rayBottom!: SVGRectElement
    private ll0!: SVGStopElement; private ll1!: SVGStopElement
    private rl0!: SVGStopElement; private rl1!: SVGStopElement
    private tl0!: SVGStopElement; private tl1!: SVGStopElement
    private bl0!: SVGStopElement; private bl1!: SVGStopElement
    private pc1!: SVGLineElement; private pc2!: SVGLineElement

    private onPress: () => void
    private onRelease: () => void

    constructor(opts: DoorOptions) {
        this.onPress = opts.onPress
        this.onRelease = opts.onRelease
        this.build(opts.container)
        this.bindEvents()
    }

    // ─── BUILD ─────────────────────────────────────────────────
    private build(container: HTMLElement) {
        this.wrapper = document.createElement('div')
        this.wrapper.id = 'door-wrapper'
        Object.assign(this.wrapper.style, {
            position: 'relative',
            width: 'clamp(180px,22vw,320px)',
            height: 'clamp(320px,55vh,580px)',
            opacity: '0',
            userSelect: 'none',
            cursor: 'none',
        })

        this.glowLayer = document.createElement('div')
        this.glowLayer.id = 'door-glow-layer'
        Object.assign(this.glowLayer.style, {
            position: 'absolute', inset: '-60%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center,rgba(255,200,100,0) 0%,transparent 70%)',
            pointerEvents: 'none', zIndex: '-1',
        })

        this.floorGlow = document.createElement('div')
        Object.assign(this.floorGlow.style, {
            position: 'absolute', bottom: '-30%', left: '50%',
            transform: 'translateX(-50%)',
            width: '200%', height: '60%',
            background: 'radial-gradient(ellipse at 50% 0%,rgba(255,180,80,0) 0%,transparent 70%)',
            pointerEvents: 'none', zIndex: '-1',
        })

        this.subtitle = document.createElement('p')
        Object.assign(this.subtitle.style, {
            position: 'absolute', bottom: '-48px', left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: "'Cormorant Infant', serif",
            fontStyle: 'italic', fontWeight: '300',
            fontSize: 'clamp(0.65rem,1.5vw,0.85rem)',
            color: 'rgba(250,240,220,0)',
            letterSpacing: '0.22em', whiteSpace: 'nowrap',
            textAlign: 'center', pointerEvents: 'none',
            transition: 'color 1s ease',
        })
        this.subtitle.textContent = "You're about to enter somewhere only I've ever been."

        this.svg = this.buildSVG()

        this.wrapper.appendChild(this.glowLayer)
        this.wrapper.appendChild(this.floorGlow)
        this.wrapper.appendChild(this.svg)
        this.wrapper.appendChild(this.subtitle)

        // Center the door absolutely in container
        Object.assign(container.style, {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'fixed',
            inset: '0',
        })
        container.appendChild(this.wrapper)
    }

    private buildSVG(): SVGSVGElement {
        const NS = 'http://www.w3.org/2000/svg'
        const svg = document.createElementNS(NS, 'svg') as SVGSVGElement
        svg.setAttribute('viewBox', '0 0 320 580')
        svg.style.width = '100%'
        svg.style.height = '100%'
        svg.style.filter = 'drop-shadow(0 0 0px rgba(255,215,154,0))'

        svg.innerHTML = `
    <defs>
      <filter id="wood-grain" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.015 0.35" numOctaves="4" seed="8" result="noise"/>
        <feColorMatrix type="saturate" values="0" in="noise" result="grey"/>
        <feComposite in="SourceGraphic" in2="grey" operator="in" result="masked"/>
        <feBlend in="SourceGraphic" in2="masked" mode="multiply" result="blended"/>
        <feComposite in="blended" in2="SourceGraphic" operator="in"/>
      </filter>
      <filter id="crack-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="light-ray-blur"><feGaussianBlur stdDeviation="8 2"/></filter>
      <linearGradient id="wood-base" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%"   stop-color="#1a0e06"/>
        <stop offset="8%"   stop-color="#2a1a0c"/>
        <stop offset="30%"  stop-color="#231408"/>
        <stop offset="50%"  stop-color="#2e1b0e"/>
        <stop offset="70%"  stop-color="#231408"/>
        <stop offset="92%"  stop-color="#2a1a0c"/>
        <stop offset="100%" stop-color="#1a0e06"/>
      </linearGradient>
      <linearGradient id="panel-shadow-v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stop-color="rgba(0,0,0,0.6)"/>
        <stop offset="15%"  stop-color="rgba(0,0,0,0.1)"/>
        <stop offset="85%"  stop-color="rgba(0,0,0,0.1)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.55)"/>
      </linearGradient>
      <linearGradient id="panel-shadow-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%"   stop-color="rgba(0,0,0,0.5)"/>
        <stop offset="12%"  stop-color="rgba(0,0,0,0.05)"/>
        <stop offset="88%"  stop-color="rgba(0,0,0,0.05)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.45)"/>
      </linearGradient>
      <linearGradient id="frame-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%"   stop-color="#0f0805"/>
        <stop offset="40%"  stop-color="#1c1008"/>
        <stop offset="60%"  stop-color="#1c1008"/>
        <stop offset="100%" stop-color="#0f0805"/>
      </linearGradient>
      <linearGradient id="ll" x1="0" y1="0" x2="1" y2="0">
        <stop id="ll-0" offset="0%"   stop-color="rgba(255,210,120,0)"/>
        <stop id="ll-1" offset="100%" stop-color="rgba(255,210,120,0)"/>
      </linearGradient>
      <linearGradient id="rl" x1="1" y1="0" x2="0" y2="0">
        <stop id="rl-0" offset="0%"   stop-color="rgba(255,210,120,0)"/>
        <stop id="rl-1" offset="100%" stop-color="rgba(255,210,120,0)"/>
      </linearGradient>
      <linearGradient id="tl" x1="0" y1="0" x2="0" y2="1">
        <stop id="tl-0" offset="0%"   stop-color="rgba(255,210,120,0)"/>
        <stop id="tl-1" offset="100%" stop-color="rgba(255,210,120,0)"/>
      </linearGradient>
      <linearGradient id="bl" x1="0" y1="1" x2="0" y2="0">
        <stop id="bl-0" offset="0%"   stop-color="rgba(255,210,120,0)"/>
        <stop id="bl-1" offset="100%" stop-color="rgba(255,210,120,0)"/>
      </linearGradient>
      <clipPath id="door-clip"><rect x="18" y="8" width="284" height="564"/></clipPath>
    </defs>

    <!-- Frame -->
    <rect x="2" y="2" width="316" height="576" rx="3" fill="#050507" opacity="0.95"/>
    <rect x="6" y="4" width="308" height="572" rx="2" fill="url(#frame-grad)" filter="url(#wood-grain)"/>
    <rect x="6" y="4" width="308" height="572" rx="2" fill="none" stroke="rgba(255,180,80,0.06)" stroke-width="1"/>
    <rect x="16" y="6" width="288" height="567" rx="1" fill="none" stroke="rgba(0,0,0,0.8)" stroke-width="2"/>

    <!-- Door slab -->
    <rect x="18" y="8" width="284" height="564" fill="url(#wood-base)" filter="url(#wood-grain)"/>
    <rect x="18" y="8" width="60"  height="564" fill="url(#panel-shadow-h)" opacity="0.4"/>
    <rect x="242" y="8" width="60" height="564" fill="url(#panel-shadow-h)" opacity="0.4" transform="scale(-1,1) translate(-320,0)"/>

    <!-- Panels -->
    <rect x="38"  y="28"  width="108" height="160" rx="2" fill="#1e1208" opacity="0.9"/>
    <rect x="38"  y="28"  width="108" height="160" rx="2" fill="url(#panel-shadow-v)" opacity="0.7"/>
    <rect x="38"  y="28"  width="108" height="160" rx="2" fill="url(#panel-shadow-h)" opacity="0.5"/>
    <rect x="40"  y="30"  width="104" height="156" rx="1" fill="none" stroke="rgba(255,180,80,0.07)" stroke-width="1"/>

    <rect x="174" y="28"  width="108" height="160" rx="2" fill="#1e1208" opacity="0.9"/>
    <rect x="174" y="28"  width="108" height="160" rx="2" fill="url(#panel-shadow-v)" opacity="0.7"/>
    <rect x="174" y="28"  width="108" height="160" rx="2" fill="url(#panel-shadow-h)" opacity="0.5"/>
    <rect x="176" y="30"  width="104" height="156" rx="1" fill="none" stroke="rgba(255,180,80,0.07)" stroke-width="1"/>

    <rect x="38"  y="218" width="108" height="334" rx="2" fill="#1e1208" opacity="0.9"/>
    <rect x="38"  y="218" width="108" height="334" rx="2" fill="url(#panel-shadow-v)" opacity="0.7"/>
    <rect x="38"  y="218" width="108" height="334" rx="2" fill="url(#panel-shadow-h)" opacity="0.5"/>
    <rect x="40"  y="220" width="104" height="330" rx="1" fill="none" stroke="rgba(255,180,80,0.07)" stroke-width="1"/>

    <rect x="174" y="218" width="108" height="334" rx="2" fill="#1e1208" opacity="0.9"/>
    <rect x="174" y="218" width="108" height="334" rx="2" fill="url(#panel-shadow-v)" opacity="0.7"/>
    <rect x="174" y="218" width="108" height="334" rx="2" fill="url(#panel-shadow-h)" opacity="0.5"/>
    <rect x="176" y="220" width="104" height="330" rx="1" fill="none" stroke="rgba(255,180,80,0.07)" stroke-width="1"/>

    <!-- Rails & stile -->
    <rect x="18"  y="194" width="284" height="28" fill="url(#wood-base)" opacity="0.9"/>
    <rect x="18"  y="194" width="284" height="28" fill="url(#panel-shadow-v)" opacity="0.4"/>
    <line x1="18" y1="194" x2="302" y2="194" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/>
    <line x1="18" y1="222" x2="302" y2="222" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/>
    <rect x="147" y="8"   width="26"  height="564" fill="url(#wood-base)" opacity="0.85"/>
    <line x1="147" y1="8" x2="147" y2="572" stroke="rgba(0,0,0,0.4)" stroke-width="1"/>
    <line x1="173" y1="8" x2="173" y2="572" stroke="rgba(0,0,0,0.4)" stroke-width="1"/>

    <!-- Knob -->
    <rect x="122" y="284" width="16" height="30" rx="3" fill="#2a1a08" stroke="rgba(0,0,0,0.6)" stroke-width="0.5"/>
    <circle cx="130" cy="308" r="10" fill="#1c1005"/>
    <ellipse cx="127" cy="304" rx="4" ry="3" fill="rgba(255,200,100,0.18)" transform="rotate(-20,127,304)"/>
    <circle cx="130" cy="308" r="10" fill="none" stroke="rgba(255,160,50,0.15)" stroke-width="1"/>
    <circle cx="130" cy="326" r="2.5" fill="rgba(0,0,0,0.8)"/>
    <rect x="129" y="326" width="2" height="5" rx="1" fill="rgba(0,0,0,0.8)"/>

    <!-- Grain lines -->
    <g opacity="0.06" clip-path="url(#door-clip)">
      <line x1="45"  y1="8" x2="43"  y2="572" stroke="#fff" stroke-width="0.3"/>
      <line x1="72"  y1="8" x2="75"  y2="572" stroke="#fff" stroke-width="0.2"/>
      <line x1="98"  y1="8" x2="95"  y2="572" stroke="#fff" stroke-width="0.3"/>
      <line x1="128" y1="8" x2="130" y2="572" stroke="#fff" stroke-width="0.2"/>
      <line x1="195" y1="8" x2="192" y2="572" stroke="#fff" stroke-width="0.3"/>
      <line x1="225" y1="8" x2="228" y2="572" stroke="#fff" stroke-width="0.2"/>
      <line x1="255" y1="8" x2="252" y2="572" stroke="#fff" stroke-width="0.3"/>
      <line x1="280" y1="8" x2="282" y2="572" stroke="#fff" stroke-width="0.2"/>
    </g>

    <!-- Light cracks -->
    <line id="d-crack-left"   x1="18"  y1="8"   x2="18"  y2="572" stroke="rgba(255,210,100,0)" stroke-width="2.5" filter="url(#crack-glow)"/>
    <line id="d-crack-right"  x1="302" y1="8"   x2="302" y2="572" stroke="rgba(255,210,100,0)" stroke-width="2.5" filter="url(#crack-glow)"/>
    <line id="d-crack-top"    x1="18"  y1="8"   x2="302" y2="8"   stroke="rgba(255,210,100,0)" stroke-width="2"   filter="url(#crack-glow)"/>
    <line id="d-crack-bottom" x1="18"  y1="572" x2="302" y2="572" stroke="rgba(255,210,100,0)" stroke-width="3"   filter="url(#crack-glow)"/>
    <line id="d-pc1" x1="38"  y1="28" x2="146" y2="28" stroke="rgba(255,180,80,0)" stroke-width="0.5"/>
    <line id="d-pc2" x1="174" y1="28" x2="282" y2="28" stroke="rgba(255,180,80,0)" stroke-width="0.5"/>
    <rect id="d-bottom-gap" x="18" y="569" width="284" height="3" fill="rgba(255,200,100,0)" filter="url(#crack-glow)"/>

    <!-- Light rays -->
    <rect id="d-ray-left"   x="-60" y="8"   width="78"  height="564" fill="url(#ll)" opacity="0" filter="url(#light-ray-blur)"/>
    <rect id="d-ray-right"  x="302" y="8"   width="78"  height="564" fill="url(#rl)" opacity="0" filter="url(#light-ray-blur)"/>
    <rect id="d-ray-top"    x="18"  y="-50" width="284" height="62"  fill="url(#tl)" opacity="0" filter="url(#light-ray-blur)"/>
    <rect id="d-ray-bottom" x="18"  y="567" width="284" height="60"  fill="url(#bl)" opacity="0" filter="url(#light-ray-blur)"/>
    `

        return svg
    }

    // ─── BIND EVENTS ───────────────────────────────────────────
    private bindEvents() {
        this.wrapper.addEventListener('mousedown', e => { e.preventDefault(); this.onPress() })
        this.wrapper.addEventListener('touchstart', e => { e.preventDefault(); this.onPress() }, { passive: false })
        document.addEventListener('mouseup', () => this.onRelease())
        document.addEventListener('touchend', () => this.onRelease())
        document.addEventListener('mouseleave', () => this.onRelease())
    }

    // ─── PUBLIC API ────────────────────────────────────────────
    show() { /* opacity animated via setOpacity */ }

    setOpacity(v: number) {
        this.wrapper.style.opacity = String(v)
        if (v > 0.4) {
            this.subtitle.style.color = `rgba(250,240,220,${Math.max(0, (v - 0.4) / 0.6 * 0.38)})`
        }
    }

    setBreath(scale: number) {
        this.wrapper.style.transform = `scale(${scale})`
    }

    setShake(x: number, y: number) {
        this.wrapper.style.transform = `translate(${x}px,${y}px)`
    }

    setGlow(intensity: number) {
        const i = easeInOutCubic(intensity)
        const ca = i * 0.92

        // Cracks
        const c = `rgba(255,210,100,${ca})`
        const cd = `rgba(255,180,60,${ca * 0.7})`
        this.getSVGEl('d-crack-left')?.setAttribute('stroke', c)
        this.getSVGEl('d-crack-right')?.setAttribute('stroke', c)
        this.getSVGEl('d-crack-top')?.setAttribute('stroke', cd)
        this.getSVGEl('d-crack-bottom')?.setAttribute('stroke', c)
        this.getSVGEl('d-bottom-gap')?.setAttribute('fill', `rgba(255,210,100,${i * 0.8})`)
        this.getSVGEl('d-pc1')?.setAttribute('stroke', `rgba(255,200,80,${i * 0.4})`)
        this.getSVGEl('d-pc2')?.setAttribute('stroke', `rgba(255,200,80,${i * 0.4})`)

        // Ray gradients
        const ra = i * 0.35
        const stops = [
            ['ll-0', 'll-1', 'rgba(255,200,100,'],
            ['rl-0', 'rl-1', 'rgba(255,200,100,'],
            ['tl-0', 'tl-1', 'rgba(255,200,100,'],
            ['bl-0', 'bl-1', 'rgba(255,200,100,'],
        ]
        stops.forEach(([a, b, c]) => {
            this.getSVGEl(a)?.setAttribute('stop-color', `${c}${ra})`)
            this.getSVGEl(b)?.setAttribute('stop-color', `${c}0)`)
        })

        // Ray opacity
        const ro = i * 0.9
            ;['d-ray-left', 'd-ray-right'].forEach(id => this.getSVGEl(id)?.setAttribute('opacity', String(ro)))
        this.getSVGEl('d-ray-top')?.setAttribute('opacity', String(ro * 0.5))
        this.getSVGEl('d-ray-bottom')?.setAttribute('opacity', String(ro))

        // SVG drop shadow
        const gp = i * 28, gp2 = i * 60
        this.svg.style.filter = `drop-shadow(0 0 ${gp}px rgba(255,200,100,${i * 0.5})) drop-shadow(0 0 ${gp2}px rgba(255,160,50,${i * 0.25}))`

        // Background layers
        this.glowLayer.style.background = `radial-gradient(ellipse at center,rgba(255,180,80,${i * 0.18}) 0%,rgba(255,120,30,${i * 0.08}) 40%,transparent 70%)`
        this.floorGlow.style.background = `radial-gradient(ellipse at 50% 0%,rgba(255,160,60,${i * 0.22}) 0%,transparent 65%)`
    }

    getRect(): DOMRect | null {
        return this.wrapper.offsetParent ? this.wrapper.getBoundingClientRect() : null
    }

    private getSVGEl(id: string): Element | null {
        return this.svg.querySelector(`#${id}`) ?? document.getElementById(id)
    }
}