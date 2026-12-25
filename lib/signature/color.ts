/** Colour maths. Only validated #rrggbb values come out. */
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

export function safeHex(value: unknown): string | null {
  if (typeof value !== 'string' || !HEX.test(value.trim())) return null
  const v = value.trim()
  return (v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v).toLowerCase()
}

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map(c => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** `a` mixed toward `b` by `t` (0 to 1). */
export function mix(a: string, b: string, t: number) {
  const cb = rgb(b)
  return '#' + rgb(a).map((c, i) => Math.round(c + (cb[i] - c) * t).toString(16).padStart(2, '0')).join('')
}

/** White or near-black, whichever reads better on `bg`. */
export const onColor = (bg: string) => (contrast(bg, '#ffffff') >= contrast(bg, '#141414') ? '#ffffff' : '#141414')

/** `color` moved toward `toward` just far enough to read on `back`. */
export function readable(color: string, toward: string, back: string, min = 4.5) {
  for (let t = 0; t < 1; t += 0.05) {
    const c = mix(color, toward, t)
    if (contrast(c, back) >= min) return c
  }
  return toward
}
