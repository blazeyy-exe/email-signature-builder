/**
 * Turns the scenes into the pictures signatures use: an animated GIF and a still.
 * Every template gets its own colours, and a plain white-on-clear copy ("-n")
 * that takes the colour of the cell behind it, for any palette someone picks.
 */
import sharp from 'sharp'
import { CREATIVE, PACE as OWN_PACE } from './creative.mjs'
import { INDUSTRY, PACE as INDUSTRY_PACE } from './industry.mjs'
import { LANDING, PACE as LANDING_PACE } from './landing.mjs'
import { PACE as PREMIUM_PACE, PREMIUM } from './premium.mjs'
import { SCENES as SHARED } from './scenes.mjs'
import { PACE as WORLD_PACE, WORLD } from './world.mjs'

export const SCENES = { ...SHARED, ...CREATIVE, ...WORLD, ...PREMIUM, ...INDUSTRY, ...LANDING }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16)
/** How a scene is timed: frames, and the length of each in ms. */
const PACE = {
  typing: [16, 90], cursor: [4, 280], status: [16, 90], foil: [24, 100], sign: [36, 90], bulbs: [4, 220], code: [30, 100], invader: [16, 130], chalk: [30, 100], blueprint: [30, 100], clock: [24, 130], vinyl: [24, 80], reels: [12, 90], gears: [20, 90], train: [30, 90], flight: [32, 100], road: [24, 80],
  // Where everything moves at once, fewer moments keep the file small.
  petals: [18, 130], gold: [16, 140], aurora: [16, 140], flow: [16, 140], bubbles: [18, 130], rain: [14, 110], halftone: [12, 130], prism: [12, 160], topo: [10, 150], honey: [12, 150], memphis: [16, 130], lines: [16, 140], cubes: [12, 150], stamp: [14, 140], network: [16, 140], garden: [14, 150], bloom: [14, 130], sea: [12, 150], waves: [18, 120], night: [20, 140], snow: [18, 120], hearts: [18, 130], confetti: [18, 120], helix: [16, 120], blobs: [18, 120], embers: [18, 110], tiles: [20, 120], fireworks: [18, 120], city: [12, 200], keys: [16, 130], checker: [16, 120], clouds: [24, 140], mountains: [24, 140], synth: [16, 90],
}

export async function drawScene({ scene, w, h, colors, neutral, scale }) {
  const [frames, delay, colours = 32, own] = OWN_PACE[scene] ?? WORLD_PACE[scene] ?? PREMIUM_PACE[scene] ?? INDUSTRY_PACE[scene] ?? LANDING_PACE[scene] ?? PACE[scene] ?? [24, 90]
  const [bg, a, b, c, d = b, e = c] = neutral ? ['#000000', '#ffffff', '#a8a8a8', '#d8d8d8', '#8c8c8c', '#f0f0f0'] : colors
  if (own) scale = own
  const W = Math.round(w * scale), H = Math.round(h * scale)
  const shots = await Promise.all(Array.from({ length: frames }, (_, i) => {
    const body = SCENES[scene]({ t: i / frames, w, h, bg, a, b, c, d, e })
    return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`)).resize(W, H, { fit: 'fill' }).ensureAlpha().raw().toBuffer()
  }))
  if (neutral) for (const px of shots) for (let i = 0; i < px.length; i += 4) {
    const at = i / 4, x = at % W, y = (at / W) | 0
    const light = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255
    px[i] = px[i + 1] = px[i + 2] = 255
    px[i + 3] = light > 0.06 && light * 0.92 > BAYER[(y % 4) * 4 + (x % 4)] ? 255 : 0
  }
  const all = Buffer.concat(shots)
  const gif = await sharp(all, { raw: { width: W, height: H * frames, channels: 4, pageHeight: H }, limitInputPixels: false })
    .gif({ loop: 0, delay: Array(frames).fill(delay), colours: neutral ? 2 : colours, dither: 0, effort: 7, interFrameMaxError: neutral ? 0 : 6 }).toBuffer()
  const still = await sharp(shots[0], { raw: { width: W, height: H, channels: 4 } }).png({ palette: true, colours: neutral ? 2 : 64 }).toBuffer()
  return { gif, still }
}
