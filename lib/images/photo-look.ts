/** Tints a photo and lays a colour behind it. Works on the pixels already on the canvas. */
import { mix } from '../signature/color'

export type Back = 'own' | 'clear' | 'fill' | 'second' | 'tint' | 'deep'
export type Tint = 'none' | 'soft' | 'duo' | 'grey'
export interface Look { back: Back; tint: Tint }
export const PLAIN: Look = { back: 'own', tint: 'none' }
/** The signature's blocks of colour. */
export interface Colours { fill: string; second: string; tint: string; deep: string }

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

/** From the darkest colour, through the accent, to nearly white: 256 steps, one for each lightness. */
function ramp({ deep, fill }: Colours) {
  const dark = rgb(mix(deep, '#000000', 0.15)), mid = rgb(fill), light = rgb(mix(fill, '#ffffff', 0.92))
  return Array.from({ length: 256 }, (_, v) => {
    const k = v / 255, [a, b, at] = k < 0.5 ? [dark, mid, k * 2] : [mid, light, (k - 0.5) * 2]
    return a.map((x, i) => x + (b[i] - x) * at)
  })
}

export function paint(ctx: CanvasRenderingContext2D, size: number, look: Look, colours: Colours, isCut: boolean) {
  if (look.tint !== 'none') {
    const image = ctx.getImageData(0, 0, size, size), d = image.data
    const light = (i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
    // A dim or flat photo is stretched first, or it would come out one colour. A few stray pixels at either end do not count.
    const count = new Uint32Array(256)
    let all = 0
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { count[Math.round(light(i))]++; all++ }
    const at = (share: number) => { let sum = 0, v = 0; while (v < 255 && (sum += count[v]) < all * share) v++; return v }
    const lo = at(0.01), hi = Math.max(lo + 40, at(0.99))
    const steps = ramp(colours)
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.max(0, Math.min(255, Math.round(((light(i) - lo) / (hi - lo)) * 255)))
      if (look.tint === 'grey') { d[i] = d[i + 1] = d[i + 2] = v; continue }
      const share = look.tint === 'duo' ? 1 : 0.38
      for (let c = 0; c < 3; c++) d[i + c] += (steps[v][c] - d[i + c]) * share
    }
    ctx.putImageData(image, 0, 0)
  }
  if (isCut && look.back !== 'clear' && look.back !== 'own') {
    ctx.globalCompositeOperation = 'destination-over'
    const c = colours[look.back], g = ctx.createLinearGradient(0, 0, 0, size)
    g.addColorStop(0, mix(c, '#ffffff', 0.14))
    g.addColorStop(1, c)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    ctx.globalCompositeOperation = 'source-over'
  }
}
