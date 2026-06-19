export interface LetterSceneOptions {
    container: HTMLElement
    onComplete: () => void
}

const LETTER_PAGES = [
    `Hi baby girl tuza babu here 😊, i know I know letter , che start kup aach different hai 😅 but mala samzat aas nai ke start Kutan kru. 

Firstly thank you for everything 🤗. Thanks for caring about me Every single day 💖,every single minute and every single second 💘. This ment a lot for me 🥰. You are the one who genuinely cared for me and loved me the way I wanted 😌.`,

    `Secondly sorry for every single mistake I made 😔, I am trying my best not to hurt u but somehow I do 🥹 . I genuinely don’t want to hurt you and I am sorry for it . Baccha I am sorry for everything. Every fight every argument and much more 😞😮‍💨❤️‍🩹`,

    `Valo babu , me Kay sangto, tu avade cute kay hai🤭?? . Me maze smile kup time paila lose kale hote but once u enter my life Te smile automatically return aale ✨. Aapla kay tare vaga connection hai 💫, like paila aapan bolacha pan nai and then we become friends and then bestie. Aapla relationship kup aas unexpected hota pan it will stay through the life (planned)🤫.`,

    `On your spacial day , I pray to god 🙏 to bless my cute golu molu babu , bless her in her studies, in her day to day life and study and the most important thing in our love life 🥰. This day of yours go as your wish may the happiness of my side go to you and your sorrow and pain comes to me ❤️😘😘`,

    `Ik ik Tula kup overthinking hota about me but don’t worry tuza baby Tula sodun kutas nai janar 🤞🤞. Just stay healthy and safe in your life 

At last but not the least 
|CENTER|
HAPPY BIRTHDAY TO MY MOST SPORTING AND CARRYING WIFE
( valo ) 💘😘😋 

I hope your day goes well and u always be with me ... `,

    `From someone who u really loves the most ❤️❤️‍🩹💖
|RIGHT|
I LOVE YOU COOKIE 
Umhhh😘😘`
]

export class LetterScene {
    private container: HTMLElement
    private onComplete: () => void

    private root!: HTMLDivElement
    private pageContainers: { root: HTMLElement, spans: HTMLSpanElement[] }[] = []
    private currentPageIndex = 0

    private progress = 0
    private targetProgress = 0
    private isFinished = false
    private rafId = 0

    private time = 0

    private css = `
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&display=swap');

        .letter-root {
            position: fixed; inset: 0;
            background: transparent;
            overflow: hidden; opacity: 0; transition: opacity 3s ease;
            z-index: 100;
            display: flex; align-items: center; justify-content: center;
        }

        .pages-container {
            position: relative;
            width: 560px;
            max-width: 90vw;
            height: 750px;
            max-height: 85vh;
            perspective: 1200px;
        }

        .paper-wrapper {
            position: absolute;
            inset: 0;
            background-image: url('/letter-texture-new.jpg');
            background-size: 120% 120%;
            background-position: left top;
            background-color: #d4bda1;
            background-blend-mode: multiply;
            border-radius: 4px;
            box-shadow: -30px 20px 80px rgba(0, 0, 0, 0.15), 
                         0 20px 60px rgba(0,0,0,0.8),
                         inset 0 0 60px rgba(61,45,38,0.15);
            padding: 60px 50px 30px 50px;
            box-sizing: border-box;
            display: flex; flex-direction: column;
            overflow: hidden;
        }
        
        .hidden-page {
            opacity: 0;
            pointer-events: none;
            transform: translate(var(--hidden-x), var(--hidden-y)) rotateZ(var(--hidden-rot)) scale(1.4);
            transition: transform var(--anim-duration) cubic-bezier(0.16, 1, 0.3, 1), opacity var(--anim-duration) ease-out;
        }
        
        .visible-page {
            opacity: 1;
            pointer-events: auto;
            transform: translate(var(--base-x), var(--base-y)) rotateZ(var(--base-rot)) scale(1);
            transition: transform var(--anim-duration) cubic-bezier(0.16, 1, 0.3, 1), opacity var(--anim-duration) ease-out;
        }

        .memory-projector {
            position: absolute; inset: 0;
            background-size: 100% 100%;
            background-position: center;
            background-repeat: no-repeat;
            opacity: 0;
            mix-blend-mode: normal;
            transition: opacity 3s ease;
            pointer-events: none;
            z-index: 0;
        }

        .paper-content {
            font-family: 'Caveat', cursive;
            font-size: 1.8rem;
            line-height: 1.3;
            color: #2C211B;
            white-space: pre-wrap;
            position: relative;
            z-index: 2;
            width: 100%;
            height: 100%;
        }

        .letter-char {
            opacity: 0;
            display: inline-block;
        }
        .letter-char.visible {
            opacity: 1;
        }
        @media (max-width: 768px) {
            .pages-container {
                width: 360px;
                height: 580px;
            }
            .paper-wrapper {
                margin-top: 0;
                height: 100%;
                padding: 35px 25px;
            }
            .paper-content {
                font-size: 1.4rem;
            }
        }

        .scroll-hint {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            color: rgba(255, 247, 237, 0.3);
            font-family: 'Cormorant Infant', serif;
            font-size: 1rem;
            letter-spacing: 2px;
            opacity: 0;
            animation: pulse-hint 3s infinite;
            pointer-events: none;
        }
        @keyframes pulse-hint {
            0%, 100% { opacity: 0.1; }
            50% { opacity: 0.6; }
        }
    `

    constructor(opts: LetterSceneOptions) {
        this.container = opts.container
        this.onComplete = opts.onComplete
    }

    start() {
        this.progress = 0
        this.targetProgress = 0
        this.isFinished = false

        const style = document.createElement('style')
        style.textContent = this.css
        document.head.appendChild(style)

        this.root = document.createElement('div')
        this.root.className = 'letter-root'

        this.root.innerHTML = `
            <div class="pages-container"></div>
            <div class="scroll-hint">SCROLL GENTLY</div>
        `

        this.container.appendChild(this.root)

        const pagesContainer = this.root.querySelector('.pages-container')!

        LETTER_PAGES.forEach((pageText, index) => {
            const pageRoot = document.createElement('div')
            pageRoot.className = `paper-wrapper hidden-page` // ALL pages start hidden now!
            pageRoot.style.zIndex = `${index + 1}`

            const rotBase = (Math.random() - 0.5) * 4
            const xBase = (Math.random() - 0.5) * 15
            const yBase = (Math.random() - 0.5) * 15

            // Make all pages gracefully fall from the top
            const startY = -1200 - Math.random() * 400
            const startX = (Math.random() - 0.5) * 600
            const startRot = (Math.random() - 0.5) * 80 // Swaying rotation

            // Much smoother, natural duration (2.5s - 3.5s)
            const duration = 2.5 + Math.random() * 1.0

            pageRoot.style.setProperty('--base-rot', `${rotBase}deg`)
            pageRoot.style.setProperty('--base-x', `${xBase}px`)
            pageRoot.style.setProperty('--base-y', `${yBase}px`)

            pageRoot.style.setProperty('--hidden-x', `${startX}px`)
            pageRoot.style.setProperty('--hidden-y', `${startY}px`)
            pageRoot.style.setProperty('--hidden-rot', `${startRot}deg`)
            pageRoot.style.setProperty('--anim-duration', `${duration}s`)

            pageRoot.innerHTML = `
                <div class="memory-projector"></div>
                <div class="paper-content"></div>
            `
            const content = pageRoot.querySelector('.paper-content')!
            const spans: HTMLSpanElement[] = []

            const tokens = pageText.match(/(\s+|\S+)/g) || []
            const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })

            let currentContainer: HTMLElement = content as HTMLElement

            tokens.forEach(token => {
                if (token === '|RIGHT|' || token === '|CENTER|' || token === '|LEFT|') {
                    const blockDiv = document.createElement('div')
                    blockDiv.style.textAlign = token === '|RIGHT|' ? 'right' : (token === '|CENTER|' ? 'center' : 'left')
                    blockDiv.style.width = '100%'
                    content.appendChild(blockDiv)
                    currentContainer = blockDiv
                    return
                }

                const isWhitespace = /^\s+$/.test(token)
                const graphemes = Array.from(segmenter.segment(token)).map(s => s.segment)

                if (isWhitespace) {
                    graphemes.forEach(char => {
                        const span = document.createElement('span')
                        span.className = 'letter-char'
                        if (char === '\n') {
                            span.style.display = 'inline' // Fix newline rendering in inline-block
                        }
                        span.textContent = char
                        spans.push(span)
                        currentContainer.appendChild(span)
                    })
                } else {
                    const wordSpan = document.createElement('span')
                    wordSpan.className = 'letter-word'
                    wordSpan.style.display = 'inline-block'
                    wordSpan.style.whiteSpace = 'nowrap'

                    graphemes.forEach(char => {
                        const span = document.createElement('span')
                        span.className = 'letter-char'
                        span.textContent = char
                        spans.push(span)
                        wordSpan.appendChild(span)
                    })
                    currentContainer.appendChild(wordSpan)
                }
            })

            this.pageContainers.push({ root: pageRoot, spans })
            pagesContainer.appendChild(pageRoot)
        })

        requestAnimationFrame(() => {
            this.root.style.opacity = '1'
        })

        setTimeout(() => {
            if (this.pageContainers.length > 0) {
                this.pageContainers[0].root.classList.remove('hidden-page')
                this.pageContainers[0].root.classList.add('visible-page')
                // Jump progress to the text-writing threshold so first page starts writing immediately after landing
                this.targetProgress = 0.15
                this.progress = 0.15
            }
        }, 2000)

        this.bindEvents()
        this.rafId = requestAnimationFrame(this.loop)
    }

    private bindEvents() {
        // Map scrolling to writing progress
        const handleScroll = (dy: number) => {
            if (this.isFinished) return
            this.targetProgress += dy * 0.00015 // Slower text reveal on scroll
            this.targetProgress = Math.max(0, Math.min(LETTER_PAGES.length, this.targetProgress))
        }

        window.addEventListener('wheel', (e) => {
            handleScroll(e.deltaY)
        }, { passive: true })

        let touchY = 0
        window.addEventListener('touchstart', (e) => {
            touchY = e.touches[0].clientY
        }, { passive: true })

        window.addEventListener('touchmove', (e) => {
            const dy = touchY - e.touches[0].clientY
            touchY = e.touches[0].clientY
            handleScroll(dy * 8) // Multiply touch delta so one swipe comfortably reveals a page
        }, { passive: true })

        // Auto-pilot
        let lastTime = 0
        const autoWrite = (time: number) => {
            if (this.isFinished) return
            if (lastTime === 0) lastTime = time // Prevent massive delta on first frame
            const dt = time - lastTime
            lastTime = time

            // Advance progress with dynamic speed to keep typing speed constant across different page lengths!
            const pageIndex = Math.min(Math.floor(this.targetProgress), LETTER_PAGES.length - 1)
            let speed = 0.025 // Base speed for the 15% falling animation delay (takes 6s)

            const fractionalProgress = this.targetProgress - pageIndex
            const totalChars = this.pageContainers[pageIndex].spans.length

            if (fractionalProgress >= 0.15) {
                // We are in the writing phase! Target 6.25 characters per second.
                speed = (6.25 * 0.85) / Math.max(1, totalChars)

                if (pageIndex === LETTER_PAGES.length - 1) {
                    const frac = (fractionalProgress - 0.15) / 0.85
                    const writtenChars = Math.floor(frac * totalChars)
                    // Slow down drastically for the very last word ("Umhhh😘😘" is ~8 characters)
                    if (totalChars - writtenChars <= 9) {
                        speed = (0.6 * 0.85) / Math.max(1, totalChars) // 0.6 chars per second
                    }
                }
            }

            this.targetProgress += (dt / 1000) * speed
            this.targetProgress = Math.min(LETTER_PAGES.length, this.targetProgress)

            requestAnimationFrame(autoWrite)
        }
        setTimeout(() => requestAnimationFrame(autoWrite), 4500) // Start writing after 4.5 seconds of silence
    }

    private nextMemoryTime = 0
    private currentMemoryIndex = 1

    private loop = () => {
        if (this.isFinished) return

        this.time += 0.01

        // Memory Projector logic
        if (this.time > this.nextMemoryTime) {
            this.nextMemoryTime = this.time + 8.0 // Much longer cycle between image fades

            // Fade OUT all projectors so no page is left out of sync
            this.pageContainers.forEach(p => {
                const projector = p.root.querySelector('.memory-projector') as HTMLElement
                if (projector) projector.style.opacity = '0'
            })

            setTimeout(() => {
                if (this.isFinished) return
                // Change image and fade IN all projectors
                this.pageContainers.forEach(p => {
                    const projector = p.root.querySelector('.memory-projector') as HTMLElement
                    if (projector) {
                        projector.style.backgroundImage = `url('/memories/mem${this.currentMemoryIndex}.jpg')`
                        projector.style.opacity = '0.25'
                    }
                })
                this.currentMemoryIndex = (this.currentMemoryIndex % 10) + 1
            }, 3000) // Wait 3s for the CSS fade OUT to complete smoothly
        }

        // Smoothly interpolate current progress to target progress
        this.progress += (this.targetProgress - this.progress) * 0.05

        // Determine which page we are on
        const newPageIndex = Math.min(Math.floor(this.progress), LETTER_PAGES.length - 1)

        if (newPageIndex > this.currentPageIndex) {
            // Trigger new page animation forwards!
            for (let i = this.currentPageIndex + 1; i <= newPageIndex; i++) {
                const p = this.pageContainers[i].root
                p.classList.remove('hidden-page')
                p.classList.add('visible-page')
            }
            this.currentPageIndex = newPageIndex
        } else if (newPageIndex < this.currentPageIndex) {
            // Trigger animation backwards!
            for (let i = this.currentPageIndex; i > newPageIndex; i--) {
                const p = this.pageContainers[i].root
                p.classList.remove('visible-page')
                p.classList.add('hidden-page')
            }
            this.currentPageIndex = newPageIndex
        }

        // Calculate fraction for the current page
        let fractionalProgress = Math.min(1, this.progress - newPageIndex)

        // Dead-zone buffer (15%) so text doesn't write while page is physically falling!
        const delayBuffer = 0.15
        if (fractionalProgress < delayBuffer) {
            fractionalProgress = 0
        } else {
            fractionalProgress = (fractionalProgress - delayBuffer) / (1 - delayBuffer)
        }

        // Render text on the current page
        const pageData = this.pageContainers[newPageIndex]
        const totalChars = pageData.spans.length
        const currentCharIndex = Math.floor(fractionalProgress * totalChars)

        for (let i = 0; i < totalChars; i++) {
            const span = pageData.spans[i]
            if (i < currentCharIndex) {
                span.classList.add('visible')
                span.style.clipPath = 'none'
            } else if (i === currentCharIndex && fractionalProgress < 1) {
                const frac = (fractionalProgress * totalChars) - currentCharIndex
                span.classList.add('visible')
                span.style.clipPath = `polygon(0 0, ${frac * 100}% 0, ${frac * 100}% 100%, 0 100%)`
            } else {
                span.classList.remove('visible')
                span.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)'
            }
        }

        // Ensure all previous pages have fully written text
        for (let p = 0; p < newPageIndex; p++) {
            this.pageContainers[p].spans.forEach(span => {
                span.classList.add('visible')
                span.style.clipPath = 'none'
            })
        }

        // Floating animation for pages-container
        const pagesContainer = this.root.querySelector('.pages-container') as HTMLElement
        const float = Math.sin(this.time * 1.5) * 2
        if (pagesContainer) {
            pagesContainer.style.transform = `translateY(${float}px)`
        }

        if (this.progress >= LETTER_PAGES.length - 0.01 && !this.isFinished) {
            // Finished writing
            const hint = this.root.querySelector('.scroll-hint') as HTMLElement
            if (hint) hint.style.opacity = '0'

            if (!(this as any).completionTimer) {
                (this as any).completionTimer = window.setTimeout(() => {
                    this.root.style.transition = 'opacity 3s ease'
                    this.root.style.opacity = '0'
                    this.onComplete() // Trigger BirthdayScene immediately!
                    setTimeout(() => {
                        this.destroy()
                    }, 3000)
                }, 4000)
            }
        }

        this.rafId = requestAnimationFrame(this.loop)
    }

    destroy() {
        cancelAnimationFrame(this.rafId)
        this.isFinished = true
        if (this.root.parentNode) {
            this.root.parentNode.removeChild(this.root)
        }
    }
}
