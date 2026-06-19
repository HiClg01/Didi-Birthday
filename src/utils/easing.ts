// ═══════════════════════════════════════════════════════════════
//  REVERIE — utils/easing.ts
// ═══════════════════════════════════════════════════════════════

export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t
}

export function easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function easeOutQuart(t: number): number {
    return 1 - Math.pow(1 - t, 4)
}

export function easeInQuart(t: number): number {
    return t * t * t * t
}

export function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3)
}

export function easeInCubic(t: number): number {
    return t * t * t
}

export function easeOutExpo(t: number): number {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

export function easeInOutQuart(t: number): number {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
}

export function clamp(v: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, v))
}