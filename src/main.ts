import { VoidScene } from './scenes/VoidScene'
import { OpeningDreamScene } from './scenes/OpeningDreamScene'
import { BookScene } from './scenes/BookScene'
import { ConstellationScene } from './scenes/ConstellationScene'
import { LetterScene } from './scenes/LetterScene'
import { BirthdayScene } from './scenes/BirthdayScene'
import { EntryScene } from './scenes/EntryScene'

const sceneLayer = document.getElementById('scene-layer')!
const particleCanvas = document.getElementById('particle-canvas') as HTMLCanvasElement

function startEntry() {
    const entry = new EntryScene({
        container: sceneLayer,
        onComplete: () => {
            console.log('[REVERIE] Act 0 completed. Starting Act I.')
            startVoid()
        }
    })
    entry.start()
}

function startVoid() {
    const void_scene = new VoidScene({
        container: sceneLayer,
        particleCanvas,
        onComplete: () => {
            console.log('[REVERIE] Act II — The Dream begins.')
            startDream()
        },
    })
    void_scene.start()
}

function startDream() {
    const dream = new OpeningDreamScene({
        container: sceneLayer,
        onComplete: () => {
            console.log('[REVERIE] Act III — The Book of Us.')
            startBook()
        },
    })
    dream.start()
}

function startBook() {
    const constellation = new ConstellationScene({
        container: sceneLayer,
        onComplete: () => {
            console.log('[REVERIE] Act III completed. Act IV begins.')
            constellation.spinSky()
            startLetter(true)
        }
    })
    constellation.startBackgroundOnly()
    
    const book = new BookScene({
        onStartClose: () => {
            console.log('[REVERIE] Act III Part 2 — The Constellation.')
            constellation.startJourney()
        },
        onComplete: () => {
            // Book is fully removed now
        },
    })
    book.start()
}

function startLetter(constellationRunning = false) {
    if (!constellationRunning) {
        const constellation = new ConstellationScene({
            container: sceneLayer,
            onComplete: () => {}
        })
        constellation.startBackgroundOnly()
        constellation.spinSky()
    }

    const letter = new LetterScene({
        container: sceneLayer,
        onComplete: () => {
            console.log('[REVERIE] Act IV completed. Act V begins.')
            startBirthday(true)
        }
    })
    letter.start()
}

function startBirthday(constellationRunning = false) {
    if (!constellationRunning) {
        const constellation = new ConstellationScene({
            container: sceneLayer,
            onComplete: () => {}
        })
        constellation.startBackgroundOnly()
        constellation.spinSky()
    }
    const birthday = new BirthdayScene({
        container: sceneLayer,
        onComplete: () => {
            console.log('[REVERIE] Happy Birthday!')
        }
    })
    birthday.start()
}

// ─── START APP ───
startEntry()