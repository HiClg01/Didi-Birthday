// ═══════════════════════════════════════════════════════════════
//  REVERIE — ACT 0: THE ENTRY
//  EntryScene.ts — Music trigger and cinematic text introduction
// ═══════════════════════════════════════════════════════════════

export class EntryScene {
    private container: HTMLElement
    private onComplete: () => void

    private root!: HTMLDivElement
    private bgm!: HTMLAudioElement

    constructor(opts: { container: HTMLElement, onComplete: () => void }) {
        this.container = opts.container
        this.onComplete = opts.onComplete
        
        this.buildDOM()
    }

    private buildDOM() {
        this.root = document.createElement('div')
        Object.assign(this.root.style, {
            position: 'fixed',
            inset: '0',
            backgroundColor: '#000000',
            zIndex: '99999', // Keep it above everything
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontFamily: "'Cormorant Infant', serif",
            transition: 'opacity 2s ease'
        })

        // Audio element
        this.bgm = new Audio('/audio/pehla_pyaar.mp3')
        this.bgm.loop = true

        // Button
        const btn = document.createElement('button')
        btn.textContent = 'ENTER'
        Object.assign(btn.style, {
            padding: '15px 40px',
            fontSize: '18px',
            letterSpacing: '8px',
            backgroundColor: 'transparent',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: '4px',
            cursor: 'pointer',
            transition: 'all 0.4s ease',
            textTransform: 'uppercase',
            fontFamily: "'Cormorant Infant', serif"
        })

        btn.onmouseover = () => {
            btn.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
            btn.style.borderColor = 'rgba(255, 255, 255, 0.8)'
            btn.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.2)'
        }
        btn.onmouseout = () => {
            btn.style.backgroundColor = 'transparent'
            btn.style.borderColor = 'rgba(255, 255, 255, 0.4)'
            btn.style.boxShadow = 'none'
        }

        btn.onclick = () => {
            btn.style.opacity = '0'
            btn.style.pointerEvents = 'none'
            
            // Start the music!
            this.bgm.play().catch(e => console.error("Audio playback failed:", e))

            // Start the sequence
            setTimeout(() => btn.remove(), 1000)
            this.runSequence()
        }

        this.root.appendChild(btn)
        this.container.appendChild(this.root)
    }

    private createTextElement(text: string, isTitle = false) {
        const el = document.createElement('p')
        el.textContent = text
        Object.assign(el.style, {
            position: 'absolute',
            opacity: '0',
            transform: 'translateY(20px)',
            transition: 'opacity 2s ease, transform 2s ease',
            textAlign: 'center',
            padding: '0 20px',
            letterSpacing: isTitle ? '4px' : '2px',
            fontSize: isTitle ? 'clamp(32px, 8vw, 64px)' : 'clamp(18px, 4vw, 28px)',
            fontStyle: 'italic',
            fontWeight: '300'
        })
        this.root.appendChild(el)
        return el
    }

    private runSequence() {
        // Line 1: "get ready to enter the unforgettable experience"
        // Line 2: "The Dream"
        // Line 3: "Sit back and relax"

        const t1 = this.createTextElement('Get Ready To Enter The Unforgettable Experience')
        const t2 = this.createTextElement('The Dream', true)
        const t3 = this.createTextElement('Sit Back And Relax')

        const showAndHide = (el: HTMLElement, startDelay: number, holdDuration: number) => {
            return new Promise<void>(resolve => {
                setTimeout(() => {
                    // Show
                    el.style.opacity = '1'
                    el.style.transform = 'translateY(0)'

                    setTimeout(() => {
                        // Hide
                        el.style.opacity = '0'
                        el.style.transform = 'translateY(-20px)'
                        setTimeout(() => resolve(), 2000) // Wait for fade out
                    }, holdDuration)

                }, startDelay)
            })
        }

        const run = async () => {
            await showAndHide(t1, 500, 3000)
            await showAndHide(t2, 500, 2500)
            await showAndHide(t3, 500, 2500)

            // Fade out entire scene
            this.root.style.opacity = '0'
            
            setTimeout(() => {
                this.root.remove()
                this.onComplete()
            }, 2000)
        }

        run()
    }

    start() {
        // Rendered immediately upon instantiation
    }
}
