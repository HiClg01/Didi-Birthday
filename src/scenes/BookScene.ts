// ═══════════════════════════════════════════════════════════════
//  REVERIE — ACT III: THE BOOK OF US (V9 Mobile Polish)
// ═══════════════════════════════════════════════════════════════

import { clamp } from '../utils/easing'

// ─── CONSTANTS ────────────────────────────────────────────────

const PAGE_WAIT = 5000
const TURN_DURATION = 1500
const PAUSE_AFTER_INTERACT = 7000
const BOOK_ENTER_DELAY = 1500
const BOOK_ENTER_DURATION = 2500

type FontType = 'cormorant' | 'caveat'

interface PageElement {
    type: 'image' | 'text' | 'decoration'
    content?: string
    className?: string
    font?: FontType
    style?: Partial<CSSStyleDeclaration>
}

interface PageData {
    type: 'layout' | 'cover-front' | 'cover-inside' | 'blank'
    elements?: PageElement[]
    layoutClass?: string
}

interface LeafData {
    front: PageData
    back: PageData
}

// ─── CONTENT: Heavily Decorated ───────────────────────────────

const LEAVES: LeafData[] = [
    // LEAF 0
    {
        front: { type: 'cover-front' },
        back: { type: 'blank' }
    },
    // LEAF 1
    {
        front: { // Right page Spread 1 (Image 1)
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '✦', className: 'dec-emoji pos-tl dec-gold rot-n2' },
                { type: 'image', content: '/memories/mem1.jpg', className: 'img-polaroid rot-n2' },
                { type: 'text', content: 'where it all started...', font: 'caveat', className: 'caption-large mt-6 text-dark' },
                { type: 'decoration', content: '✧', className: 'dec-emoji pos-br dec-gold' }
            ]
        },
        back: { // Left page Spread 2 (Text 1)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎂', className: 'dec-emoji-large pos-tc' },
                { type: 'text', content: 'You arrived, and suddenly everything made sense.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '♡', className: 'dec-emoji-large pos-bc text-red' }
            ]
        }
    },
    // LEAF 2
    {
        front: { // Right page Spread 2 (Image 2) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🎈', className: 'dec-emoji pos-tr rot-2' },
                { type: 'image', content: '/memories/mem2.jpg', className: 'img-taped rot-3 mobile-shrink' },
                { type: 'text', content: 'do you remember?', font: 'caveat', className: 'caption-medium mt-6 text-dark' },
                { type: 'decoration', content: '🌸', className: 'dec-emoji pos-bl rot-n1' }
            ]
        },
        back: { // Left page Spread 3 (Text 2)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🌿', className: 'dec-emoji-large pos-tc rot-n3' },
                { type: 'text', content: 'Home was never a place. It was you.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '✧ ✦ ✧', className: 'dec-emoji pos-bc dec-gold' }
            ]
        }
    },
    // LEAF 3
    {
        front: { // Right page Spread 3 (Image 3) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🌹', className: 'dec-emoji pos-tl rot-1' },
                { type: 'image', content: '/memories/mem3.jpg', className: 'img-torn-edge rot-n1 mobile-shrink' },
                { type: 'text', content: 'kept safe', font: 'caveat', className: 'caption-large mt-6 text-dark' }
            ]
        },
        back: { // Left page Spread 4 (Text 3)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '✨', className: 'dec-emoji-large pos-tr rot-2' },
                { type: 'text', content: 'Every good memory leads back to you.', font: 'cormorant', className: 'quote-huge text-dark px-6' },
                { type: 'decoration', content: '♥', className: 'dec-emoji-large pos-bl text-red rot-n2' }
            ]
        }
    },
    // LEAF 4
    {
        front: { // Right page Spread 4 (Image 4) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🎁', className: 'dec-emoji pos-bl rot-n1' },
                { type: 'image', content: '/memories/mem4.jpg', className: 'img-polaroid rot-2 mobile-shrink' },
                { type: 'text', content: 'this light, this moment', font: 'caveat', className: 'caption-medium mt-6 text-dark' },
                { type: 'decoration', content: '✦', className: 'dec-emoji pos-tr dec-gold' }
            ]
        },
        back: { // Left page Spread 5 (Text 4)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎊', className: 'dec-emoji-large pos-tc' },
                { type: 'text', content: 'You are my favorite part of every day.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '🌻', className: 'dec-emoji-large pos-br rot-2' }
            ]
        }
    },
    // LEAF 5
    {
        front: { // Right page Spread 5 (Image 5)
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🎈', className: 'dec-emoji pos-tl rot-n3' },
                { type: 'image', content: '/memories/mem5.jpg', className: 'img-plain rot-n3 shadow-heavy' },
                { type: 'text', content: 'my favorite smile', font: 'caveat', className: 'caption-large mt-6 text-dark' },
                { type: 'decoration', content: '✨', className: 'dec-emoji pos-br rot-2' }
            ]
        },
        back: { // Left page Spread 6 (Text 5)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🌸', className: 'dec-emoji-large pos-tc rot-1' },
                { type: 'text', content: 'I never knew what I was missing until you smiled.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '♡', className: 'dec-emoji-large pos-bc text-red' }
            ]
        }
    },
    // LEAF 6
    {
        front: { // Right page Spread 6 (Image 6)
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🌹', className: 'dec-emoji pos-tr rot-1' },
                { type: 'image', content: '/memories/mem6.jpg', className: 'img-metallic-corners rot-1' },
                { type: 'text', content: 'us.', font: 'caveat', className: 'caption-large mt-6 text-dark' }
            ]
        },
        back: { // Left page Spread 7 (Text 6)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎂', className: 'dec-emoji-large pos-tl' },
                { type: 'text', content: 'In a crowded universe, I found my person.', font: 'cormorant', className: 'quote-huge text-dark px-6' },
                { type: 'decoration', content: '✧', className: 'dec-emoji pos-br dec-gold' }
            ]
        }
    },
    // LEAF 7
    {
        front: { // Right page Spread 7 (Image 7) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🌿', className: 'dec-emoji pos-bl rot-n2' },
                { type: 'image', content: '/memories/mem7.jpg', className: 'img-polaroid rot-n2 mobile-shrink' },
                { type: 'text', content: 'a day I won\'t forget', font: 'caveat', className: 'caption-large mt-6 text-dark' },
                { type: 'decoration', content: '🎈', className: 'dec-emoji pos-tr rot-3' }
            ]
        },
        back: { // Left page Spread 8 (Text 7)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎁', className: 'dec-emoji-large pos-tc rot-n1' },
                { type: 'text', content: 'Some people change your life. You became mine.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '♥', className: 'dec-emoji-large pos-bc text-red' }
            ]
        }
    },
    // LEAF 8
    {
        front: { // Right page Spread 8 (Image 8) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🎊', className: 'dec-emoji pos-tl rot-2' },
                { type: 'image', content: '/memories/mem8.jpg', className: 'img-taped rot-2 mobile-shrink' },
                { type: 'text', content: 'always.', font: 'caveat', className: 'caption-large mt-6 text-dark' }
            ]
        },
        back: { // Left page Spread 9 (Birthday Text)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎂', className: 'dec-emoji-large pos-tr' },
                { type: 'text', content: 'Happy Birthday to my favorite person.', font: 'cormorant', className: 'quote-large text-dark px-6' },
                { type: 'decoration', content: '🎈', className: 'dec-emoji-large pos-bl rot-n2' },
                { type: 'decoration', content: '🎁', className: 'dec-emoji-large pos-br rot-1' }
            ]
        }
    },
    // LEAF 9
    {
        front: { // Right page Spread 9 (Image 9) -> Shrink on mobile!
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🌸', className: 'dec-emoji pos-bl rot-1' },
                { type: 'image', content: '/memories/mem9.jpg', className: 'img-torn-edge rot-n1 mobile-shrink' },
                { type: 'text', content: 'the best part', font: 'caveat', className: 'caption-medium mt-6 text-dark' },
                { type: 'decoration', content: '✨', className: 'dec-emoji pos-tr rot-n2' }
            ]
        },
        back: { // Left page Spread 10 (Romantic Text)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate bg-warm',
            elements: [
                { type: 'decoration', content: '🌹', className: 'dec-emoji-large pos-tc rot-1' },
                { type: 'text', content: 'To many more beautiful memories together...', font: 'cormorant', className: 'quote-medium text-dark px-6' },
                { type: 'decoration', content: '♡ ♥ ♡', className: 'dec-emoji-large pos-bc text-red' }
            ]
        }
    },
    // LEAF 10
    {
        front: { // Right page Spread 10 (Image 10)
            type: 'layout', layoutClass: 'layout-center-flex',
            elements: [
                { type: 'decoration', content: '🎈', className: 'dec-emoji pos-tl rot-2' },
                { type: 'image', content: '/memories/mem10.jpg', className: 'img-plain rot-3 shadow-heavy' },
                { type: 'text', content: 'forever.', font: 'caveat', className: 'caption-huge mt-6 text-dark' },
                { type: 'decoration', content: '🎂', className: 'dec-emoji pos-br rot-n2' }
            ]
        },
        back: { // Left page Spread 11 (Closing Text)
            type: 'layout', layoutClass: 'layout-center-flex border-ornate',
            elements: [
                { type: 'decoration', content: '🎊', className: 'dec-emoji-large pos-tc rot-n1' },
                { type: 'text', content: 'I love you.', font: 'cormorant', className: 'quote-huge text-gold px-6' },
                { type: 'decoration', content: '🎁', className: 'dec-emoji-large pos-bc' }
            ]
        }
    },
    // LEAF 11: Final Closing
    {
        front: { type: 'blank' },
        back: { type: 'cover-inside' }
    }
]

// ─── DUST PARTICLE ────────────────────────────────────────────

interface DustParticle {
    x: number; y: number
    vx: number; vy: number
    size: number; opacity: number
    pulsePhase: number; pulseSpeed: number
    color: string
}

// ═══════════════════════════════════════════════════════════════
//  SCENE CLASS
// ═══════════════════════════════════════════════════════════════

interface BookSceneOptions {
    onComplete: () => void
    onStartClose?: () => void
}

export class BookScene {
    private onComplete: () => void
    private onStartClose?: () => void
    private root!: HTMLDivElement
    private bookWrapper!: HTMLDivElement
    private bookBase!: HTMLDivElement
    private leafEls: HTMLDivElement[] = []
    private dustCanvas!: HTMLCanvasElement
    private dustCtx!: CanvasRenderingContext2D
    private glowEl!: HTMLDivElement

    private currentLeaf = 0
    private isTurning = false
    private isEntered = false
    private isFinished = false
    private autoTimer: number = 0
    private isAutoPaused = false
    private dustParticles: DustParticle[] = []
    private rafId = 0
    private startTime = 0
    private isMobile = false

    constructor(opts: BookSceneOptions) {
        this.onComplete = opts.onComplete
        this.onStartClose = opts.onStartClose
        this.isMobile = window.innerWidth < 768 || 'ontouchstart' in window
    }

    start(fastForward = false) {
        this.buildDOM()
        this.buildDust()
        this.bindEvents()
        this.startTime = performance.now()
        this.rafId = requestAnimationFrame(this.loop)

        requestAnimationFrame(() => {
            this.root.style.opacity = '1'
        })

        if (fastForward) {
            this.currentLeaf = LEAVES.length - 1
            this.leafEls.forEach((leaf, idx) => {
                if (idx < this.currentLeaf) {
                    leaf.classList.add('leaf-flipped')
                    leaf.style.zIndex = String(idx + 1)
                }
            })
            this.bookWrapper.classList.remove('book-closed-center')
            this.bookWrapper.classList.add('book-open-center')
            this.isEntered = true
            this.bookWrapper.classList.add('book-visible')
        } else {
            setTimeout(() => {
                this.bookWrapper.classList.add('book-visible')
                this.isEntered = true
                setTimeout(() => this.nextPage(), BOOK_ENTER_DURATION + 1000)
            }, BOOK_ENTER_DELAY)
        }
    }

    private buildDOM() {
        const style = document.createElement('style')
        style.textContent = this.getCSS()
        document.head.appendChild(style)

        this.root = document.createElement('div')
        this.root.className = 'book-scene-root'
        this.root.style.opacity = '0'

        this.dustCanvas = document.createElement('canvas')
        this.dustCanvas.className = 'book-dust-canvas'
        this.root.appendChild(this.dustCanvas)

        this.bookWrapper = document.createElement('div')
        this.bookWrapper.className = 'book-wrapper book-closed-center'

        this.bookBase = document.createElement('div')
        this.bookBase.className = 'book-base'

        const bookShadow = document.createElement('div')
        bookShadow.className = 'book-shadow'
        this.bookBase.appendChild(bookShadow)

        const leftStack = document.createElement('div')
        leftStack.className = 'book-stack book-stack-left'
        const rightStack = document.createElement('div')
        rightStack.className = 'book-stack book-stack-right'
        this.bookBase.appendChild(leftStack)
        this.bookBase.appendChild(rightStack)

        const spineShade = document.createElement('div')
        spineShade.className = 'book-spine-shade'
        this.bookBase.appendChild(spineShade)

        const backCover = document.createElement('div')
        backCover.className = 'book-static-back-cover'
        this.bookBase.appendChild(backCover)

        for (let i = 0; i < LEAVES.length; i++) {
            const leafData = LEAVES[i]
            const leafEl = document.createElement('div')
            leafEl.className = 'book-leaf'
            leafEl.style.zIndex = String(LEAVES.length - i)

            const frontEl = this.buildPageFace(leafData.front, 'front')
            const backEl = this.buildPageFace(leafData.back, 'back')

            leafEl.appendChild(frontEl)
            leafEl.appendChild(backEl)

            this.bookBase.appendChild(leafEl)
            this.leafEls.push(leafEl)
        }

        this.bookWrapper.appendChild(this.bookBase)
        this.root.appendChild(this.bookWrapper)
        document.body.appendChild(this.root)
    }

    private buildPageFace(data: PageData, side: 'front' | 'back'): HTMLDivElement {
        const face = document.createElement('div')
        face.className = `book-face face-${side}`

        const contentWrapper = document.createElement('div')
        contentWrapper.className = `face-content-wrapper ${data.layoutClass || ''}`
        face.appendChild(contentWrapper)

        if (data.type === 'cover-front') {
            contentWrapper.classList.add('book-cover-front-texture')

            const decoTop = document.createElement('div')
            decoTop.className = 'cover-deco cover-deco-top'
            contentWrapper.appendChild(decoTop)

            const titleEl = document.createElement('div')
            titleEl.className = 'book-title'
            titleEl.innerHTML = `<div class="book-title-ornament">✦ ─── ✦</div>
                <h2>The Story</h2>
                <h3>I Never Want</h3>
                <h3>To End</h3>
                <div class="book-title-ornament">✦ ─── ✦</div>`
            contentWrapper.appendChild(titleEl)

            const decoBot = document.createElement('div')
            decoBot.className = 'cover-deco cover-deco-bot'
            contentWrapper.appendChild(decoBot)

            return face
        }

        if (data.type === 'cover-inside') {
            contentWrapper.classList.add('book-cover-inside-texture')
            return face
        }

        if (data.type === 'blank') {
            contentWrapper.classList.add('page-texture-base')
            return face
        }

        contentWrapper.classList.add('page-texture-base')

        if (data.elements) {
            for (const el of data.elements) {
                const domEl = document.createElement(el.type === 'image' ? 'img' : 'div')

                let classes = `page-elem elem-${el.type}`
                if (el.className) classes += ' ' + el.className
                if (el.font) classes += ` font-${el.font}`
                domEl.className = classes

                if (el.type === 'image') {
                    ; (domEl as HTMLImageElement).src = el.content!
                } else {
                    domEl.innerHTML = el.content || ''
                }

                if (el.style) {
                    Object.assign(domEl.style, el.style)
                }

                contentWrapper.appendChild(domEl)
            }
        }

        return face
    }

    private buildDust() {
        this.dustCanvas.width = window.innerWidth * (window.devicePixelRatio || 1)
        this.dustCanvas.height = window.innerHeight * (window.devicePixelRatio || 1)
        this.dustCtx = this.dustCanvas.getContext('2d')!
        this.dustCtx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1)

        const count = this.isMobile ? 30 : 60
        for (let i = 0; i < count; i++) {
            this.dustParticles.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 0.15,
                vy: -0.1 - Math.random() * 0.25,
                size: 0.5 + Math.random() * 2.5,
                opacity: 0.1 + Math.random() * 0.5,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: 0.005 + Math.random() * 0.015,
                color: Math.random() < 0.6
                    ? `rgba(255, ${180 + Math.random() * 55 | 0}, ${80 + Math.random() * 40 | 0}`
                    : `rgba(247, 236, 216`,
            })
        }
    }

    private bindEvents() {
        if (this.isMobile) {
            this.root.addEventListener('touchstart', (e) => {
                if (!this.isEntered || this.isTurning) return
                const x = e.touches[0].clientX
                const mid = window.innerWidth / 2
                this.pauseAuto()
                x > mid ? this.nextPage() : this.prevPage()
            }, { passive: true })
        } else {
            let scrollAccum = 0
            this.root.addEventListener('wheel', (e) => {
                if (!this.isEntered || this.isTurning) return
                e.preventDefault()
                this.pauseAuto()
                scrollAccum += e.deltaY
                if (scrollAccum > 80) {
                    scrollAccum = 0; this.nextPage()
                } else if (scrollAccum < -80) {
                    scrollAccum = 0; this.prevPage()
                }
            }, { passive: false })
        }

        window.addEventListener('resize', () => {
            this.dustCanvas.width = window.innerWidth * (window.devicePixelRatio || 1)
            this.dustCanvas.height = window.innerHeight * (window.devicePixelRatio || 1)
            this.dustCtx.setTransform(1, 0, 0, 1, 0, 0)
            this.dustCtx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1)
        })
    }

    private nextPage() {
        if (this.isTurning || this.currentLeaf >= LEAVES.length - 1) {
            if (this.currentLeaf >= LEAVES.length - 1 && !this.isFinished) {
                this.isFinished = true
                this.closeBookMagically()
            }
            return
        }

        this.isTurning = true
        if (this.currentLeaf === 0) {
            this.bookWrapper.classList.remove('book-closed-center')
            this.bookWrapper.classList.add('book-open-center')
            this.bookWrapper.classList.add('book-open-thickness')
        }

        const leaf = this.leafEls[this.currentLeaf]
        leaf.style.zIndex = '100'
        leaf.classList.add('leaf-flipped')

        this.currentLeaf++
        setTimeout(() => {
            leaf.style.zIndex = String(this.currentLeaf)
            this.isTurning = false
            this.scheduleAutoAdvance()
        }, TURN_DURATION)
    }

    private prevPage() {
        if (this.isTurning || this.currentLeaf <= 0) return
        this.isTurning = true

        this.currentLeaf--
        const leaf = this.leafEls[this.currentLeaf]

        if (this.currentLeaf === 0) {
            this.bookWrapper.classList.remove('book-open-center')
            this.bookWrapper.classList.remove('book-open-thickness')
            this.bookWrapper.classList.add('book-closed-center')
        }

        leaf.style.zIndex = '100'
        leaf.classList.remove('leaf-flipped')

        setTimeout(() => {
            leaf.style.zIndex = String(LEAVES.length - this.currentLeaf)
            this.isTurning = false
            this.scheduleAutoAdvance()
        }, TURN_DURATION)
    }

    private closeBookMagically() {
        if (this.currentLeaf > 0) {
            this.currentLeaf--
            const leafIdx = this.currentLeaf
            const leaf = this.leafEls[leafIdx]
            
            // Set z-index so that pages flipping later are strictly on top during the fan animation
            leaf.style.zIndex = String(100 - leafIdx)
            leaf.classList.remove('leaf-flipped')
            
            setTimeout(() => {
                leaf.style.zIndex = String(LEAVES.length - leafIdx)
            }, TURN_DURATION)

            setTimeout(() => this.closeBookMagically(), 120) // Ripple effect interval
        } else {
            // Once the cover starts flipping back, move the book to the center
            this.bookWrapper.classList.remove('book-open-center')
            this.bookWrapper.classList.remove('book-open-thickness')
            this.bookWrapper.classList.add('book-closed-center')
            
            setTimeout(() => {
                if (this.onStartClose) {
                    this.onStartClose()
                }
                this.root.style.opacity = '0'
                setTimeout(() => {
                    this.root.remove()
                    this.onComplete()
                }, 2000)
            }, TURN_DURATION + 500)
        }
    }

    private scheduleAutoAdvance() {
        clearTimeout(this.autoTimer)
        if (this.isFinished || this.isAutoPaused) return
        this.autoTimer = window.setTimeout(() => {
            if (!this.isAutoPaused && !this.isFinished) this.nextPage()
        }, PAGE_WAIT)
    }

    private pauseAuto() {
        clearTimeout(this.autoTimer)
        this.isAutoPaused = true
        setTimeout(() => {
            this.isAutoPaused = false
            this.scheduleAutoAdvance()
        }, PAUSE_AFTER_INTERACT)
    }

    private loop = () => {
        const now = performance.now()
        const elapsed = (now - this.startTime) / 1000
        const w = window.innerWidth, h = window.innerHeight

        this.dustCtx.clearRect(0, 0, w, h)
        for (const p of this.dustParticles) {
            p.x += p.vx + Math.sin(elapsed * 0.3 + p.pulsePhase) * 0.08
            p.y += p.vy
            p.pulsePhase += p.pulseSpeed
            if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
            if (p.x < -10) p.x = w + 10
            if (p.x > w + 10) p.x = -10
            const pulse = 0.5 + 0.5 * Math.sin(p.pulsePhase)
            const alpha = p.opacity * (0.6 + pulse * 0.4)
            this.dustCtx.beginPath()
            this.dustCtx.arc(p.x, p.y, p.size * (0.8 + pulse * 0.4), 0, Math.PI * 2)
            this.dustCtx.fillStyle = p.color + `, ${alpha})`
            this.dustCtx.fill()
        }

        this.rafId = requestAnimationFrame(this.loop)
    }

    private getCSS(): string {
        return `
/* ═══ ROOT & LIGHTING ═══ */
.book-scene-root {
    position: fixed; top: 0; left: 0;
    width: 100vw; height: 100vh;
    background: transparent; z-index: 100;
    display: flex; align-items: center; justify-content: center;
    transition: opacity 2s ease; overflow: hidden;
}
.book-dust-canvas { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.book-underglow {
    position: absolute; top: 50%; left: 50%; width: 900px; height: 500px;
    transform: translate(-50%, -50%);
    background: radial-gradient(ellipse at center, rgba(255,180,80,0.18) 0%, rgba(255,170,70,0.06) 40%, transparent 80%);
    border-radius: 50%; pointer-events: none; z-index: 2;
    filter: blur(50px); opacity: 0; transition: opacity ${BOOK_ENTER_DURATION}ms ease;
}
.book-underglow.glow-visible { opacity: 1; }

/* ═══ BOOK WRAPPER & SIZING ═══ */
.book-wrapper {
    position: relative; z-index: 10; opacity: 0;
    transform: translateY(30px);
    transition: opacity ${BOOK_ENTER_DURATION}ms ease, transform ${BOOK_ENTER_DURATION}ms ease;
    perspective: 3000px;
    
    width: 90vw;
    height: 64vw; 
    max-height: 85vh;
    max-width: 120vh; 
}
.book-wrapper.book-visible { opacity: 1; }
.book-wrapper.book-closed-center { transform: translateY(0) translateX(-25%); }
.book-wrapper.book-open-center { transform: translateY(0) translateX(0); }

.book-base {
    position: absolute; width: 100%; height: 100%;
    transform-style: preserve-3d;
}

.book-shadow {
    position: absolute; top: 0; left: 50%; width: 50%; height: 100%;
    box-shadow: 0 40px 100px rgba(0,0,0,0.8);
    border-radius: 6px;
    transition: left 1.5s cubic-bezier(0.4, 0.0, 0.2, 1), width 1.5s cubic-bezier(0.4, 0.0, 0.2, 1);
    pointer-events: none; z-index: -2;
}
.book-open-center .book-shadow {
    left: 0; width: 100%;
}

/* ═══ 3D THICKNESS (Page Stacks) ═══ */
.book-stack {
    position: absolute; top: 2px; bottom: 2px;
    background: repeating-linear-gradient(to right, #F5E8CE 0px, #EBD8B5 1px, #F9F1E2 3px);
    z-index: -1; border: 1px solid rgba(0,0,0,0.1);
    opacity: 0; transition: opacity 1s ease;
}
.book-open-thickness .book-stack { opacity: 1; }
.book-stack-right { right: 0; width: 15px; transform: translateX(14px) translateZ(-8px); border-radius: 0 3px 3px 0; }
.book-stack-left { left: 50%; width: 15px; transform: translateX(-14px) translateZ(-8px); border-radius: 3px 0 0 3px; }

/* ═══ SPINE & BACK COVER ═══ */
.book-static-back-cover {
    position: absolute; top: 0; left: 50%; width: 50%; height: 100%;
    background: linear-gradient(145deg, #3d0707 0%, #520f0f 40%, #3d0707 100%);
    border-radius: 0 6px 6px 0; z-index: 0; transform: translateZ(-10px);
    box-shadow: inset 0 0 40px rgba(0,0,0,0.9);
}
.book-spine-shade {
    position: absolute; top: 0; left: calc(50% - 40px); width: 80px; height: 100%;
    background: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.7) 50%, rgba(0,0,0,0.5) 55%, transparent 100%);
    z-index: 999; pointer-events: none;
}

/* ═══ LEAVES ═══ */
.book-leaf {
    position: absolute; top: 0; left: 50%; width: 50%; height: 100%;
    transform-origin: left center; 
    transform-style: preserve-3d; -webkit-transform-style: preserve-3d;
    transition: transform ${TURN_DURATION}ms cubic-bezier(0.4, 0.0, 0.2, 1);
}
.book-leaf.leaf-flipped { transform: rotateY(-180deg); }

.book-face {
    position: absolute; inset: 0;
    -webkit-backface-visibility: hidden; backface-visibility: hidden;
    box-shadow: inset 0 0 10px rgba(0,0,0,0.1);
}

.face-front { 
    transform: rotateY(0deg) translateZ(0.1px); border-radius: 0 4px 4px 0; z-index: 2; 
}
.face-back { 
    transform: rotateY(180deg) translateZ(0.1px); border-radius: 4px 0 0 4px; z-index: 1; 
}

.face-content-wrapper {
    position: absolute; inset: 0;
    overflow: hidden; border-radius: inherit;
}

/* ═══ COLORS & TEXTURES (Vintage Crimson) ═══ */
.book-cover-front-texture {
    background: linear-gradient(145deg, #7a1f1f 0%, #520f0f 40%, #631414 70%, #3d0707 100%);
    box-shadow: inset 0 0 90px rgba(0,0,0,0.9), inset 0 0 0 2px rgba(255,211,110,0.2);
    display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    padding: 60px 20px;
}
.book-cover-front-texture::after {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E");
}

/* Cover Decorations */
.cover-deco {
    width: 60%; height: 30px;
    background-image: radial-gradient(circle at center, rgba(255,211,110,0.4) 2px, transparent 3px);
    background-size: 20px 20px;
    opacity: 0.6;
}

.book-cover-inside-texture { 
    background: linear-gradient(145deg, #520f0f 0%, #3d0707 100%); 
    box-shadow: inset 0 0 80px rgba(0,0,0,0.9); 
}

.page-texture-base {
    background: linear-gradient(165deg, #FDF7EC 0%, #F5E8CE 40%, #EBD8B5 80%, #DEC8A0 100%);
    box-shadow: inset 0 0 60px rgba(80,50,20,0.15), inset 0 0 15px rgba(0,0,0,0.08);
}
.page-texture-base::after {
    content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 1;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
}
/* Page spine creases */
.face-front .page-texture-base::before { content: ''; position: absolute; left: 0; width: 45px; height: 100%; background: linear-gradient(90deg, rgba(0,0,0,0.2), transparent); z-index: 2; pointer-events: none; }
.face-back .page-texture-base::before { content: ''; position: absolute; right: 0; width: 45px; height: 100%; background: linear-gradient(-90deg, rgba(0,0,0,0.2), transparent); z-index: 2; pointer-events: none; }

/* ═══ FONTS ═══ */
.font-cormorant { font-family: 'Cormorant Infant', serif; font-style: italic; font-weight: 400; }
.font-caveat { font-family: 'Caveat', cursive; }

/* ═══ LAYOUTS ═══ */
.layout-center-flex { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }

/* Elegant vintage double border using box-shadow (no weird stripes) */
.border-ornate { 
    box-shadow: 
        inset 0 0 0 12px transparent, 
        inset 0 0 0 13px rgba(180, 140, 50, 0.4), 
        inset 0 0 0 17px transparent, 
        inset 0 0 0 18px rgba(180, 140, 50, 0.4);
}

/* ═══ PAGE ELEMENTS ═══ */
.page-elem { position: relative; z-index: 5; text-align: center; }

/* Images - Bound by percentage of the page itself to mathematically prevent bleeding! */
.elem-image { max-height: 80%; max-width: 80%; transition: transform 0.4s; }

.img-polaroid {
    background: #FFF; padding: 10px 10px 35px 10px;
    box-shadow: 2px 5px 20px rgba(0,0,0,0.2); filter: sepia(0.1) contrast(1.05);
}
.img-taped {
    box-shadow: 1px 3px 12px rgba(0,0,0,0.15); filter: brightness(0.95) sepia(0.2);
}
.img-taped::after {
    content: ''; position: absolute; top: -8px; left: 50%; transform: translateX(-50%) rotate(-2deg);
    width: 60px; height: 20px; background: rgba(240,235,220,0.7); box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.img-torn-edge {
    box-shadow: 2px 4px 15px rgba(0,0,0,0.2);
    mask-image: linear-gradient(to bottom, black 95%, transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom, black 95%, transparent 100%);
}
.img-metallic-corners {
    border: 4px solid #1a1a1a; box-shadow: 4px 6px 20px rgba(0,0,0,0.3);
}
.img-plain { box-shadow: 3px 5px 20px rgba(0,0,0,0.2); border-radius: 2px; }

/* Image Utils */
.rot-1 { transform: rotate(1deg); }
.rot-2 { transform: rotate(2deg); }
.rot-3 { transform: rotate(3deg); }
.rot-n1 { transform: rotate(-1deg); }
.rot-n2 { transform: rotate(-2deg); }
.rot-n3 { transform: rotate(-3deg); }
.shadow-heavy { box-shadow: 5px 15px 40px rgba(0,0,0,0.4); }

/* Texts */
.text-dark { color: #2C211B; text-shadow: 0 1px 1px rgba(255,255,255,0.4); }
.text-gold { color: #D4AF37; }
.text-red { color: #9A2A2A; }

.quote-huge { font-size: 2.4rem; line-height: 1.4; opacity: 0.9; }
.quote-large { font-size: 2rem; line-height: 1.5; opacity: 0.85; }
.quote-medium { font-size: 1.6rem; line-height: 1.6; opacity: 0.8; }
.caption-huge { font-size: 2.4rem; transform: rotate(-2deg); opacity: 0.8; }
.caption-large { font-size: 1.8rem; transform: rotate(-1deg); opacity: 0.75; }
.caption-medium { font-size: 1.4rem; transform: rotate(-2deg); opacity: 0.7; }

/* Text Utils */
.mt-4 { margin-top: 1rem; }
.mt-6 { margin-top: 1.5rem; }
.mt-8 { margin-top: 2rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-6 { margin-bottom: 1.5rem; }
.px-6 { padding: 0 1.5rem; }

/* ═══ ABSOLUTE POSITIONED DECORATIONS ═══ */
.elem-decoration { pointer-events: none; }
.pos-tl { position: absolute; top: 12%; left: 15%; }
.pos-tr { position: absolute; top: 12%; right: 15%; }
.pos-bl { position: absolute; bottom: 12%; left: 15%; }
.pos-br { position: absolute; bottom: 12%; right: 15%; }
.pos-tc { position: absolute; top: 15%; left: 50%; transform: translateX(-50%); }
.pos-bc { position: absolute; bottom: 15%; left: 50%; transform: translateX(-50%); }

.dec-emoji { font-size: 2rem; opacity: 0.6; }
.dec-emoji-large { font-size: 3rem; opacity: 0.55; }
.dec-gold { filter: sepia(1) hue-rotate(-20deg) saturate(3) brightness(0.9); }

/* Book Title */
.book-title { text-align: center; position: relative; z-index: 5; }
.book-title h2 { font-family: 'Cormorant Infant', serif; font-style: italic; font-weight: 300; font-size: 2.8rem; color: #FFD36E; letter-spacing: 3px; text-shadow: 0 0 15px rgba(255,211,110,0.2); margin-bottom: 4px; }
.book-title h3 { font-family: 'Cormorant Infant', serif; font-style: italic; font-weight: 300; font-size: 1.8rem; color: rgba(255,211,110,0.75); letter-spacing: 2px; }
.book-title-ornament { font-size: 0.7rem; color: rgba(255,211,110,0.3); letter-spacing: 8px; margin: 15px 0; }

/* Layout BG Overrides */
.bg-warm { background: linear-gradient(165deg, #F5E8CE 0%, #EBD8B5 100%); }

@media (max-width: 768px) {
    .book-wrapper { 
        width: 96vw; 
        height: 68vw; 
    }
    
    /* 
       Centering math: 
       Scale is 1.5x. The cover is the right half (from 0 to 50%).
       When scaled, cover spans 0 to 75%. Center of scaled cover is at 37.5%.
       Therefore, shifting left by exactly 37.5% perfectly centers the cover on the screen!
    */
    .book-wrapper.book-closed-center { 
        transform: translateY(0) translateX(-37.5%) scale(1.5); 
    }
    /* Return to normal scale when open */
    .book-wrapper.book-open-center {
        transform: translateY(0) translateX(0) scale(1);
    }
    
    .book-underglow { width: 300px; height: 150px; }
    .page-texture-base { padding: 10px; }
    
    /* General image bounds on mobile */
    .elem-image { max-height: 75%; max-width: 80%; }
    
    /* Explicitly shrink the specific images requested by the user */
    .mobile-shrink { max-height: 60%; max-width: 60%; }
    
    /* Font scaling */
    .quote-huge { font-size: 1.5rem; }
    .quote-large { font-size: 1.2rem; }
    .quote-medium { font-size: 1.1rem; }
    .caption-huge { font-size: 1.6rem; }
    .caption-large { font-size: 1.3rem; }
    .caption-medium { font-size: 1rem; }
    .book-title h2 { font-size: 1.8rem; }
    .book-title h3 { font-size: 1.2rem; }

    /* Decoration scaling on mobile */
    .dec-emoji { font-size: 1.2rem; }
    .dec-emoji-large { font-size: 1.8rem; }
    .pos-tl { top: 8%; left: 10%; }
    .pos-tr { top: 8%; right: 10%; }
    .pos-bl { bottom: 8%; left: 10%; }
    .pos-br { bottom: 8%; right: 10%; }
    .pos-tc { top: 10%; }
    .pos-bc { bottom: 10%; }
}
`
    }
}
