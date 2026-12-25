/** Draws a banner: 1200 by 300, shown at half that or less, so it stays sharp. */
import { colorsOn, type Blocks } from '../signature/brand'
import { mix, onColor } from '../signature/color'
import { readsRtl } from '../signature/mirror'
import type { Banner, PaletteChoice, TemplateManifest } from '../signature/types'

export const BANNER_W = 1200
export const BANNER_H = 300

export interface Wear { blocks: Blocks; palette: PaletteChoice | undefined; own: TemplateManifest['colors']; font: { title: string; text: string } }

/** One line if it stays large, else two, at the largest size that fits. */
function fit(ctx: CanvasRenderingContext2D, text: string, room: number, tall: number, sizes: readonly number[], face: (px: number) => string) {
  for (const most of [1, 2]) for (const px of sizes) {
    if (most === 1 && px < sizes[0] * 0.64) break
    ctx.font = face(px)
    const lines = [''], words = text.split(/\s+/)
    for (const w of words) {
      const longer = `${lines.at(-1)} ${w}`.trim()
      if (!lines.at(-1) || ctx.measureText(longer).width <= room) lines[lines.length - 1] = longer
      else lines.push(w)
    }
    if (lines.length <= most && lines.length * px * 1.12 <= tall && lines.every(l => ctx.measureText(l).width <= room)) return { px, lines }
  }
  const px = sizes.at(-1)!
  ctx.font = face(px)
  let cut = text
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > room) cut = cut.slice(0, -1).trimEnd()
  return { px, lines: [cut === text ? text : `${cut}…`] }
}

export function drawBanner(canvas: HTMLCanvasElement, b: Pick<Banner, 'headline' | 'line' | 'cta' | 'look'>, { blocks: k, palette, own, font }: Wear) {
  canvas.width = BANNER_W
  canvas.height = BANNER_H
  const ctx = canvas.getContext('2d')!
  const W = BANNER_W, H = BANNER_H
  const rtl = readsRtl(b.headline || b.line || b.cta)
  const back = b.look === 'soft' ? k.tint : b.look === 'line' ? '#ffffff' : b.look === 'split' ? k.deep : k.fill
  const text = colorsOn(back, palette, own)
  ctx.fillStyle = back
  ctx.fillRect(0, 0, W, H)

  // Shapes sit on the far side and turn round with the text.
  ctx.save()
  if (rtl) { ctx.translate(W, 0); ctx.scale(-1, 1) }
  const disc = (x: number, y: number, r: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill() }
  if (b.look === 'bold') {
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, k.fill); g.addColorStop(1, mix(k.fill, onColor(k.fill) === '#ffffff' ? '#000000' : '#ffffff', 0.28))
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    disc(1090, 330, 210, k.second); disc(1190, 40, 110, k.third)
    ctx.strokeStyle = mix(k.fill, '#ffffff', 0.45); ctx.lineWidth = 5
    for (const r of [250, 290]) { ctx.beginPath(); ctx.arc(1090, 330, r, 0, Math.PI * 2); ctx.stroke() }
  } else if (b.look === 'soft') {
    disc(1130, 60, 170, k.soft); disc(960, 320, 90, mix(k.second, '#ffffff', 0.4)); disc(1160, 290, 60, k.fill)
  } else if (b.look === 'split') {
    const slab = (from: number, to: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(from + 110, 0); ctx.lineTo(to + 110, 0); ctx.lineTo(to, H); ctx.lineTo(from, H); ctx.fill() }
    slab(850, 1300, k.fill); slab(800, 830, k.second); slab(760, 780, k.third)
  } else {
    ctx.fillStyle = k.fill; ctx.fillRect(0, 0, 18, H)
    ctx.strokeStyle = mix(k.fill, '#ffffff', 0.7); ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4)
    ;[k.fill, k.second, k.third].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(1010 + i * 44, 250 - i * 60, 28, 60 + i * 60) })
  }
  ctx.restore()

  const pad = 64, room = b.look === 'split' ? 690 : 850
  const x = rtl ? W - pad : pad
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'alphabetic'
  const cta = b.cta.trim(), line = b.line.trim(), head = b.headline.trim()
  const title = (px: number) => `bold ${px}px ${font.title}`, plain = (px: number) => `${px}px ${font.text}`
  const h = head ? fit(ctx, head, room, line || cta ? 128 : 200, [84, 76, 68, 60, 54, 48, 42, 38], title) : null
  const l = line ? fit(ctx, line, room, 40, [34, 31, 28, 25], plain) : null
  const heights = [h && h.lines.length * h.px * 1.12, l && l.px * 1.5, cta && 62].filter((v): v is number => !!v)
  const gap = 12
  let y = (H - heights.reduce((a, v) => a + v, 0) - gap * Math.max(0, heights.length - 1)) / 2
  if (h) {
    ctx.fillStyle = text.ink; ctx.font = title(h.px)
    for (const words of h.lines) { ctx.fillText(words, x, y + h.px * 0.9); y += h.px * 1.12 }
    y += gap
  }
  if (l) { ctx.fillStyle = text.muted; ctx.font = plain(l.px); ctx.fillText(l.lines[0], x, y + l.px * 1.05); y += l.px * 1.5 + gap }
  if (cta) {
    ctx.font = `bold 28px ${font.text}`
    const w = ctx.measureText(cta).width + 60, left = rtl ? x - w : x
    ctx.fillStyle = text.fill
    ctx.beginPath(); ctx.roundRect(left, y, w, 58, 12); ctx.fill()
    ctx.fillStyle = text.onFill
    ctx.fillText(cta, rtl ? x - 30 : x + 30, y + 39)
  }
}

/** A ready-made picture, filling the banner from its middle. */
export function fillBanner(canvas: HTMLCanvasElement, picture: ImageBitmap) {
  canvas.width = BANNER_W
  canvas.height = BANNER_H
  const ctx = canvas.getContext('2d')!
  const scale = Math.max(BANNER_W / picture.width, BANNER_H / picture.height), w = picture.width * scale, h = picture.height * scale
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, BANNER_W, BANNER_H)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture, (BANNER_W - w) / 2, (BANNER_H - h) / 2, w, h)
}

export const bannerFile = (canvas: HTMLCanvasElement) => new Promise<Blob>((done, fail) => canvas.toBlob(b => (b ? done(b) : fail(new Error('That picture could not be made. Try another one.'))), 'image/jpeg', 0.92))
