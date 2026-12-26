/**
 * Artwork for the designs from around the world, each after one tradition of
 * print, craft or painting. All of it is drawn here from scratch, and none of
 * it uses religious signs. The same rules as scenes.mjs: `t` loops, and the
 * moment at 0 looks finished.
 */
import { at, dot, each, ease, grad, line, n, op, path, rect, rnd, sin, cos, swell, wrap } from './scenes.mjs'

/** [frames, ms, colours] */
export const PACE = {
  woodblock: [12, 200, 14], azulejo: [22, 130, 10], picado: [10, 170, 12], truck: [12, 160, 40], poster: [24, 170, 32], beams: [20, 160, 16],
  secession: [32, 160, 32], kintsugi: [32, 160, 40], riso: [8, 210, 20], psychedelic: [20, 170, 16], weave: [30, 150, 16], inkwash: [20, 160, 40],
}

const group = (html, extra) => `<g ${extra}>${html}</g>`
const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`
const stroke = (d, color, w, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`)
const clip = (id, shape) => `<clipPath id="${id}">${shape}</clipPath>`
const join = pts => `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}`
/** The first part of a line, `k` of its length. */
const upTo = (pts, k) => {
  if (k >= 1) return pts
  const long = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  let left = k * long.reduce((a, b) => a + b, 0)
  const out = [pts[0]]
  for (let i = 0; i < long.length && left > 0; i++) {
    const f = Math.min(1, left / long[i]), p = pts[i], q = pts[i + 1]
    out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); left -= long[i]
  }
  return out
}
const drawn = (pts, k, color, w) => (k > 0.01 ? stroke(join(upTo(pts, k)), color, w) : '')
/** Points along a curve through four handles. */
const bend = (p, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const u = i / k, v = 1 - u; return [0, 1].map(j => v ** 3 * p[0][j] + 3 * v * v * u * p[1][j] + 3 * v * u * u * p[2][j] + u ** 3 * p[3][j]) })
/** Whole at first, gone for a moment, then growing back. */
const grown = t => (t < 0.34 ? 1 : t < 0.42 ? 1 - ease((t - 0.34) / 0.08) : ease((t - 0.42) / 0.56))
/** What part of something is there, when it starts at `from` and ends at `to` of the whole. */
const part = (g, from, to) => Math.max(0, Math.min(1, (g - from) / (to - from)))
const petals = (k, r, rx, ry, fill, extra = '') => each(k, i => at(0, 0, i * 360 / k, 1, oval(0, -r, rx, ry, fill, extra)))

export const WORLD = {
  /* Japan: waves in flat colours with dark outlines, as printed from carved wood. */
  woodblock: ({ t, w, h, bg, a, b, c, d, e }) => {
    const crest = (x, y, L, amp, fill, vein, sw) => {
      const p = (u, v) => `${n(x + u * L)} ${n(y - v * amp)}`
      const face = `M${p(0, 0)}C${p(0.3, 0.02)} ${p(0.38, 0.95)} ${p(0.66, 1)}C${p(0.86, 1.02)} ${p(0.98, 0.72)} ${p(0.93, 0.4)}C${p(0.87, 0.66)} ${p(0.76, 0.66)} ${p(0.72, 0.44)}C${p(0.7, 0.16)} ${p(0.84, 0)} ${p(1, 0)}`
      const foam = [[0.5, 0.86, 0.075], [0.58, 0.97, 0.085], [0.67, 1.02, 0.09], [0.76, 1, 0.085], [0.84, 0.92, 0.08], [0.9, 0.8, 0.07], [0.94, 0.66, 0.06], [0.95, 0.52, 0.045], [0.93, 0.4, 0.035]]
      const blob = (grow, color) => foam.map(([u, v, r]) => dot(x + u * L, y - v * amp, r * amp + grow, color)).join('')
      return path(`${face}V${h + 4}H${n(x)}Z`, fill) + stroke(face, a, sw) + [0.16, 0.3, 0.44].map(k => stroke(`M${p(0.12 + k * 0.5, -0.12 - k * 0.3)}C${p(0.36 + k * 0.4, 0.05)} ${p(0.42 + k * 0.32, 0.62)} ${p(0.62 + k * 0.1, 0.84 - k * 0.3)}`, vein, sw)).join('') + blob(sw * 0.7, a) + blob(0, e)
    }
    const row = (y, L, amp, fill, vein, shift, sw) => each(Math.ceil(w / L) + 2, i => crest((i - 1 + wrap(shift)) * L, y, L, amp, fill, vein, sw))
    return dot(w * 0.79, 52, 44, d) + each(5, i => rect(w * 0.79 - 90 + i * 14, 58 + i * 9, 150 - i * 22, 2.4, bg)) +
      path(`M176 104L236 46Q244 40 252 46L314 104Z`, b, `stroke="${a}" stroke-width="2"`) + path('M219 62L236 46Q244 40 252 46L270 62L260 60L253 70L245 60L236 71L229 60Z', e) +
      each(3, i => stroke(`M${344 + i * 22} ${28 + (i % 2) * 11}q5-5 9 0q4-5 9 0`, a, 1.8)) +
      row(98, 100, 34, c, e, t + 0.3, 1.8) + at(372, 76 + 3 * sin(t), 5 * sin(t + 0.2), 1, path('M-36-4Q0 16 38-8Q30 14 4 14Q-26 14-36-4Z', '#c98f4a', `stroke="${a}" stroke-width="1.800"`) + each(4, i => dot(-14 + i * 10, -2, 4, a) + dot(-14 + i * 10, -1, 2.2, e))) +
      row(120, 150, 44, b, c, t, 2.2) + row(146, 200, 42, a, b, t + 0.45, 2.4)
  },

  /* Portugal: blue and white glazed tiles that make a larger pattern together. */
  azulejo: ({ t, w, h, a, b, c, d }) => {
    const s = w / 3, m = s / 2, k = s / 74
    const corner = f => [0, 90, 180, 270].map(r => `<g transform="rotate(${r} 37 37)">${f}</g>`).join('')
    const one = corner(path('M0 0H22A22 22 0 0 1 0 22Z', a) + path('M0 0H15A15 15 0 0 1 0 15Z', c) + path('M0 0H9A9 9 0 0 1 0 9Z', d) + path('M37 37C24 34 17 25 20 17C28 15 35 24 37 37Z', a) + stroke('M22 19Q30 25 34 32', c, 1.3) + path('M37 3Q43 9 37 16Q31 9 37 3Z', b) + stroke('M28 8Q31 18 37 20Q43 18 46 8', a, 1.8)) + dot(37, 37, 9, c) + dot(37, 37, 7.500, d) + dot(37, 37, 3, a)
    const two = corner(path('M0 0H22A22 22 0 0 1 0 22Z', a) + path('M0 0H15A15 15 0 0 1 0 15Z', c) + path('M0 0H9A9 9 0 0 1 0 9Z', d) + path('M37 34C31 26 31 14 37 5C43 14 43 26 37 34Z', a) + stroke('M37 29V13', c, 1.3) + path('M33 33C27 30 22 25 22 20C28 21 32 26 33 33Z', b)) + dot(37, 37, 6, d) + dot(37, 37, 2.500, a)
    return rect(0, 0, w, h, b, op(0.55)) + each(9, i => {
      const x = i % 3, y = (i / 3) | 0, u = (t * 30 - 3 - ((x + y) * 4.4 + x * 1.4)) / 5.5, turn = u > 0 && u < 1 ? Math.abs(Math.cos(u * Math.PI)) : 1
      return `<g transform="translate(${n(x * s + m)} ${n(y * s + m)}) scale(${n(Math.max(0.03, turn))} 1)"><rect x="${n(-m + 0.7)}" y="${n(-m + 0.7)}" width="${n(s - 1.4)}" height="${n(s - 1.4)}" fill="${c}"/><g transform="translate(${n(-m)} ${n(-m)}) scale(${n(k)})">${i % 2 ? two : one}</g>${turn < 0.98 ? rect(-m, -m, s, s, a, op((1 - turn) * 0.35)) : ''}</g>`
    })
  },

  /* Mexico: rows of tissue-paper flags with patterns cut out of them. */
  picado: ({ t, w, bg, a, b, c, d, e }) => {
    const k = 7, s = w / k, tones = [a, b, c, d, e]
    const hole = bg, sag = x => 7 + 11 * Math.sin((x / w) * Math.PI)
    const cuts = [
      petals(8, 12, 4, 7, hole) + dot(0, 0, 3.400, hole) + each(2, i => at((i ? 1 : -1) * 27, 0, i ? 0 : 180, 1, path('M-6 0Q2-13 9-9Q3 0 9 9Q2 13-6 0Z', hole))),
      [-1, 1].map(x => `<g transform="translate(${x * 15} 0) scale(${x} 1)">${path('M-11 2Q-6-9 4-7Q9-13 13-7L18-5L12-3Q11 7 1 8Q-6 9-14 15Q-13 7-11 2Z', hole)}${path('M-6 1Q-1-3 4 1Q0 5-6 1Z', 'INK')}${stroke('M-2 13Q8 12 13 6', hole, 1.8)}</g>`).join(''),
      dot(0, 0, 7, hole) + each(12, i => at(0, 0, i * 30, 1, path('M-2.500-10H2.500L0-19Z', hole))) + each(4, i => at(i % 2 ? 29 : -29, i < 2 ? -9 : 9, 45, 1, rect(-4, -4, 8, 8, hole))),
    ]
    return stroke(`M0 7Q${w / 2} 29 ${w} 7`, '#7a4a5e', 1.6) + each(k, i => {
      const x = i * s + 5, q = s - 10, y = sag((i + 0.5) * s), color = tones[i % 5], bit = q / 10
      const skirt = Array.from({ length: 5 }, (_, j) => `a${n(bit)} ${n(bit)} 0 0 1 ${n(-2 * bit)} 0`).join('')
      return `<g transform="translate(${n(x + q / 2)} ${n(y)}) rotate(${n(((i + 0.5) / k - 0.5) * -4)}) skewX(${n(5.5 * sin(t + i * 0.17))}) scale(1 ${n(1 - 0.05 * swell(t + i * 0.17))})">` +
        path(`M${n(-q / 2)} 0H${n(q / 2)}V62${skirt}Z`, color) + each(9, j => rect(-q / 2 + 4 + j * (q - 8) / 9, 5, (q - 8) / 9 - 3, 3.400, hole)) +
        at(0, 31, 0, 1, cuts[i % 3].replaceAll('INK', color)) + each(5, j => at(-q / 2 + bit + j * 2 * bit, 56, 45, 1, rect(-2.600, -2.600, 5.200, 5.200, hole)) + dot(-q / 2 + bit + j * 2 * bit, 64, 1.700, hole)) + '</g>'
    })
  },

  /* Pakistan, India and Nepal: the painted crown of a lorry, with lights that chase each other. */
  truck: ({ t, w, h, a, b, c, d, e }) => {
    const mid = w / 2, bloom = (x, y, r, one, two, turn = 0) => at(x, y, turn, r / 20, petals(8, 12, 5.500, 9, one) + petals(8, 8, 2.200, 5, two) + dot(0, 0, 5, a) + dot(0, 0, 2.200, b))
    const leaf = (x, y, r, s = 1) => at(x, y, r, s, path('M0 0C-8-6-7-18 0-25C7-18 8-6 0 0Z', '#35b46a') + line(0, -3, 0, -19, a, 1.2))
    const bird = side => `<g transform="translate(${mid + side * 118} 63) scale(${side} 1)">` +
      each(9, i => at(6, 4, 20 + i * 15 + 2 * sin(t + i / 9), 1, path('M-2.500 0L-6-38A6 6 0 0 1 6-38L2.500 0Z', i % 2 ? '#1c9c74' : '#36b46f') + dot(0, -37, 5, a) + dot(0, -37, 3.200, d) + dot(0, -37, 1.400, b))) +
      path('M20 12C6 20-10 14-14 2C-17-8-24-10-22-22C-21-30-10-31-8-23C-7-14 2-10 12-6C20-3 26 4 20 12Z', d) + path('M10 9C2 12-5 8-7 1C1-3 9 0 10 9Z', '#1b4fb0') + path('M-21-26L-30-22L-20-20Z', a) + dot(-15, -24, 2.400, e) + dot(-15.500, -24, 1.200, '#141414') + each(3, i => stroke(`M-13-29L${-18 + i * 5}-37`, a, 1.4) + dot(-18 + i * 5, -38, 1.800, c)) + '</g>'
    return each(25, i => path(`M${i * 24} 0H${i * 24 + 24}L${i * 24 + 12} 17Z`, i % 2 ? b : a) + path(`M${i * 24 + 6} 0H${i * 24 + 18}L${i * 24 + 12} 9Z`, i % 2 ? a : c)) +
      path(`M${mid - 82} ${h - 14}C${mid - 82} 46 ${mid - 42} 40 ${mid} 18C${mid + 42} 40 ${mid + 82} 46 ${mid + 82} ${h - 14}Z`, b, `stroke="${a}" stroke-width="3.500"`) + each(15, i => { const g = Math.PI * (i + 0.5) / 15; return dot(mid - 64 * Math.cos(g), h - 16 - 50 * Math.sin(g) * (1 + 0.1 * Math.sin(g)), 2.200, e) }) +
      leaf(mid - 34, 84, -62, 1.1) + leaf(mid + 34, 84, 62, 1.1) + leaf(mid - 28, 66, -34) + leaf(mid + 28, 66, 34) + bloom(mid, 64, 25, c, e, t * 45) + bird(-1) + bird(1) +
      [-1, 1].map(s => leaf(mid + s * 206, 74, s * -40) + leaf(mid + s * 206, 74, s * 40) + bloom(mid + s * 206, 56, 19, b, a, -t * 45 * s) + leaf(mid + s * 262, 78, s * -30, 0.9) + leaf(mid + s * 262, 78, s * 38, 0.9) + bloom(mid + s * 262, 60, 16, a, b, t * 45 * s) + dot(mid + s * 234, 82, 4, e) + dot(mid + s * 178, 84, 3, a)).join('') +
      rect(0, h - 13, w, 13, '#8c1420') + each(30, i => { const on = (i + Math.floor(t * 12)) % 3 === 0; return dot(10 + i * 20, h - 6.500, on ? 4.600 : 3.400, on ? '#fffbe0' : a, on ? '' : op(0.55)) })
  },

  /* Poland: painted posters that say one thing with one odd picture. A flower that looks at you. */
  poster: ({ t, bg, a, b, c, d }) => {
    const look = [[0, 0], [0, 0], [-9, 1], [-9, 1], [8, -4], [8, -4], [3, 5], [0, 0]], f = t * 7, i = Math.min(6, Math.floor(f)), k = ease((f - i - 0.6) / 0.4), [x, y] = [0, 1].map(j => look[i][j] + (look[i + 1][j] - look[i][j]) * k)
    const shut = Math.abs(t - 0.56) < 0.03 ? 0.08 : 1
    const petal = (s, color) => path(`M-9-20C${-34 * s}-46 ${-25 * s}-82-4-86C${20 * s}-88 ${32 * s}-50 10-20Z`, color)
    return `<defs><filter id="r" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>${clip('e', path('M-41 1C-22-27 22-29 42-1C22 25-21 26-41 1Z'))}</defs>` +
      group(stroke('M126 116C132 156 118 186 128 232', a, 9) + path('M126 194C150 156 190 160 206 172C190 200 154 210 126 194Z', c) + stroke('M130 192Q160 178 196 174', a, 2.500) + path('M122 214C104 184 74 184 58 196C72 216 98 226 122 214Z', c) +
        at(124, 96, 0, 1, each(9, j => at(0, 0, j * 40 + 1.500 * sin(t + j / 9), 1, petal(0.92 + 0.2 * rnd(j, 3), j % 3 === 1 ? d : b))) + each(9, j => at(0, 0, j * 40 + 8, 1, stroke(`M0-48Q3-60 1-${68 + 8 * rnd(j, 2)}`, a, 2.200)))), 'filter="url(#r)"') +
      at(124, 96, 0, 1, group(oval(0, 0, 47, 39, a), 'filter="url(#r)"') + `<g transform="scale(1 ${shut})">${path('M-41 1C-22-27 22-29 42-1C22 25-21 26-41 1Z', '#fbf5e6')}${group(dot(x, y - 1, 18, c) + dot(x, y - 1, 13, '#2c6f73') + dot(x, y - 1, 8.500, '#15120f') + dot(x + 5, y - 6, 3.600, '#fbf5e6'), 'clip-path="url(#e)"')}</g>`)
  },

  /* Russia in the 1920s: a slanted sheet built from circles, bars and beams. */
  beams: ({ t, w, h, bg, a, b, c }) => {
    const low = h - 212, x = 142, y = 96 + low, s = 9 * sin(t), ray = (deg, wide, color) => at(x, y, deg + s, 1, path(`M0 0L${-wide}-330H${wide}Z`, color))
    const sheet = path(`M0 ${h}L148 0L${w} 44V${h}Z`, a)
    return `<defs>${clip('sheet', sheet)}</defs>` + sheet + group(ray(24, 34, bg) + ray(58, 26, b) + ray(84, 18, bg) + ray(-8, 16, b), 'clip-path="url(#sheet)"') +
      path(`M-10 ${h}L${w} ${142 + low}V${170 + low}L60 ${h}Z`, b) + path(`M92 ${h}L${w} ${182 + low}V${188 + low}L112 ${h}Z`, bg) + dot(x, y, 58, bg) + dot(x, y, 50, b) + dot(x, y, 34, bg) + dot(x, y, 26, a) + path(`M${x} ${y}L${x + 26} ${y}A26 26 0 0 1 ${x} ${y + 26}Z`, b) +
      each(5, i => rect(w - 20 - i * 13, 196 + low - (i + 1) * 8 - 4 * swell(t + i / 5), 9, 60, i % 2 ? c : bg)) + each(3, i => rect(18 + i * 7, 176 + low - i * 14, 46, 6, b, `transform="rotate(-28 40 ${176 + low})"`))
  },

  /* Vienna around 1900: golden branches that end in spirals, with little eyes and squares. */
  secession: ({ t, w, h, a, b, c, d, e }) => {
    const g = grown(t)
    const spiral = (x, y, r, turns, from, way) => Array.from({ length: 61 }, (_, i) => { const u = i / 60, q = from + way * u * turns * Math.PI * 2, s = r * (1 - u * 0.92); return [x + s * Math.cos(q), y + s * Math.sin(q)] })
    const limb = (p, r, turns, way, from) => { const end = p[3], x = end[0] - r * Math.cos(from), y = end[1] - r * Math.sin(from); return [...bend(p), ...spiral(x, y, r, turns, from, way)] }
    const limbs = [
      [limb([[84, 216], [82, 150], [98, 110], [122, 82]], 27, 2.4, -1, 0.7), 0, 0.75, 5],
      [limb([[84, 170], [78, 130], [60, 112], [38, 104]], 23, 2.3, 1, 1.9), 0.18, 0.8, 4],
      [limb([[84, 176], [90, 112], [72, 72], [80, 46]], 21, 2.2, -1, 0.2), 0.3, 0.88, 3.6],
      [limb([[84, 186], [100, 168], [122, 160], [142, 158]], 17, 2.1, -1, 1.7), 0.3, 0.9, 3.4],
      [limb([[83, 196], [66, 180], [46, 176], [30, 178]], 13, 2, 1, 1.5), 0.36, 0.92, 3],
    ]
    const eye = (x, y, s, from) => { const k = ease(part(g, from, from + 0.14)); return k > 0.02 ? at(x, y, 0, s * k, dot(0, 0, 11, b) + dot(0, 0, 7.500, d) + dot(0, 0, 3.600, c)) : '' }
    const tri = (x, y, r, s, from, color) => { const k = ease(part(g, from, from + 0.12)); return k > 0.02 ? at(x, y, r, s * k, path('M-7 6L0-8L7 6Z', color)) : '' }
    return each(11, i => rect(4 + i * 15.200, h - 11, 9, 9, i % 2 ? a : b)) + rect(0, h - 15, w, 1.500, a) + limbs.map(([p, from, to, wide]) => drawn(p, part(g, from, to), a, wide)).join('') +
      eye(118, 128, 1, 0.5) + eye(20, 62, 0.85, 0.62) + eye(112, 28, 0.8, 0.72) + eye(150, 124, 0.7, 0.66) + eye(20, 146, 0.7, 0.7) + eye(66, 148, 0.6, 0.45) +
      [[106, 142, 30, 0.8, 0.45, e], [72, 100, -30, 0.8, 0.5, c], [154, 88, 20, 0.8, 0.6, b], [140, 40, 10, 0.9, 0.78, c], [34, 38, -20, 0.8, 0.74, e], [118, 178, 60, 0.7, 0.6, e], [54, 196, -50, 0.6, 0.62, c], [154, 188, 20, 0.6, 0.76, b], [16, 108, -40, 0.6, 0.76, b]].map(v => tri(...v)).join('') +
      each(9, i => { const k = part(g, 0.7 + i * 0.03, 0.78 + i * 0.03); return k > 0 ? dot([14, 30, 48, 92, 134, 158, 160, 146, 8][i], [30, 18, 8, 14, 18, 66, 98, 198, 78][i], 2.400 * k, i % 2 ? a : d) : '' })
  },

  /* Japan: a broken bowl whose cracks were mended with gold, so the repair is the best part. */
  kintsugi: ({ t, w, h, bg, a, b, c, d }) => {
    const g = grown(t), rim = 40, shape = `M18 ${rim}C18 112 62 160 ${w / 2 - 6} 160S${w - 24} 112 ${w - 18} ${rim}Z`
    const cracks = [[[96, 47], [106, 70], [92, 88], [112, 106], [100, 128], [108, 162]], [[106, 70], [134, 76], [150, 60], [176, 70], [200, 58], [216, 64]], [[150, 60], [146, 42]], [[134, 76], [146, 104], [136, 122], [150, 154]], [[92, 88], [64, 82], [48, 94], [30, 88]], [[146, 104], [172, 112], [194, 100]]]
    const when = [[0, 0.5], [0.18, 0.72], [0.45, 0.62], [0.35, 0.85], [0.28, 0.75], [0.6, 0.95]]
    const run = (t * 1.6) % 1
    return `<defs>${clip('b', path(shape) + oval(w / 2, rim, w / 2 - 18, 15, '#fff'))}</defs>` + oval(w / 2, 166, 74, 7, '#000000', op(0.28)) + path(`M${w / 2 - 34} 150H${w / 2 + 34}L${w / 2 + 28} 167H${w / 2 - 28}Z`, c) + path(shape, b) +
      group(path(`M18 ${rim}C18 112 62 160 114 160C70 140 48 100 50 ${rim}Z`, d, op(0.55)) + path(`M${w - 18} ${rim}C${w - 24} 112 178 160 120 162C176 138 196 96 ${w - 50} ${rim}Z`, c, op(0.75)) + each(34, i => dot(20 + rnd(i) * (w - 40), 56 + rnd(i, 2) * 100, 0.7 + rnd(i, 3), i % 3 ? c : d, op(0.7))), 'clip-path="url(#b)"') +
      oval(w / 2, rim, w / 2 - 18, 15, c) + oval(w / 2, rim + 2, w / 2 - 27, 10.500, bg) + oval(w / 2, rim + 6, w / 2 - 46, 6, c, op(0.6)) +
      group(cracks.map(p => stroke(join(p), bg, 2.200)).join('') + cracks.map((p, i) => drawn(p, part(g, ...when[i]), a, i < 2 ? 5 : 4)).join('') + cracks.map((p, i) => drawn(p.map(q => [q[0] - 0.8, q[1] - 1]), part(g, ...when[i]), '#fff0bd', 1.100)).join(''), 'clip-path="url(#b)"') +
      each(9, i => { const y = 30 - wrap(run + rnd(i, 4)) * 30, x = 40 + rnd(i, 6) * (w - 80); return dot(x, y + 2, 0.8 + rnd(i, 7), a, op(Math.sin(wrap(run + rnd(i, 4)) * Math.PI) * 0.9)) })
  },

  /* Small presses everywhere: a few bright inks, coarse dots, and layers that never quite line up. */
  riso: ({ t, w, h, bg, a, b, c }) => {
    const mix = `style="mix-blend-mode:${bg === '#000000' ? 'screen' : 'multiply'}"`, slip = 5 * sin(t), up = 3 * sin(t + 0.25)
    const pear = 'M98 58C118 56 128 74 130 92C133 112 154 122 154 152C154 184 128 198 100 198S46 184 46 152C46 122 66 112 69 92C71 74 80 58 98 58Z', mark = (x, y) => group(dot(x, y, 4.500, 'none', `stroke="${a}" stroke-width="1"`) + line(x - 8, y, x + 8, y, a, 1) + line(x, y - 8, x, y + 8, a, 1), op(0.8))
    return `<defs>${clip('pear', path(pear))}</defs>` + group(dot(146, 76, 50, c) + rect(0, 168, w, h - 168, c), mix) + group(path(pear, b) + path('M150 196C142 178 152 160 172 160S202 178 194 196Z', b), mix) +
      group(group(each(13, i => each(17, j => { const x = 44 + i * 9.500 + (j % 2) * 4.750, y = 60 + j * 8.700, k = (x - 72) / 84 * 0.75 + (y - 80) / 130 * 0.5; return k > 0.08 ? dot(x, y, Math.min(5.400, 0.8 + 4.800 * k), a) : '' })), 'clip-path="url(#pear)"') + stroke('M99 60C98 46 102 36 110 28', a, 5) + path('M106 42C116 22 144 20 160 30C150 48 124 54 106 42Z', a) + each(7, i => rect(158, 164 + i * 4.800, 38, 1.800, a, i ? '' : op(0))) + each(11, i => line(4 + i * 19, 204, 12 + i * 19, 196, a, 1.400)), `${mix} transform="translate(${n(slip)} ${n(up)})"`) +
      stroke('M112 41Q132 36 152 32', bg, 1.600, `transform="translate(${n(slip)} ${n(up)})"`) + mark(18, 18) + mark(w - 16, 18) + each(46, i => dot(rnd(i, 8) * w, rnd(i, 9) * h, 0.5 + 0.6 * rnd(i, 3), bg))
  },

  /* San Francisco in the 1960s: colours that melt out of each other. */
  psychedelic: ({ t, w, h, bg, a, b, c, d }) => {
    const x = w * 0.62, y = h * 0.54, tones = [a, b, c, d, bg], step = 23
    const ring = r => `${join(Array.from({ length: 73 }, (_, i) => { const q = i / 72, k = Math.min(1, r / 70), s = r * (1 + k * (0.17 * sin(q * 3 + 0.1 + r / 420) + 0.1 * sin(q * 5 + 0.4 - r / 300) + 0.05 * sin(q * 2 + t))); return [x + s * cos(q), y + s * 1.05 * sin(q)] }))}Z`
    const edge = `M${w} ${n(30 + 4 * sin(t))}C222 8 206 ${n(2 + 3 * sin(t + 0.2))} 184 16S${n(148 + 5 * sin(t))} 52 122 34S72 30 60 66S${n(112 + 5 * sin(t + 0.3))} 104 62 134S14 172 50 194S${n(100 + 5 * sin(t + 0.6))} 222 66 ${h}H${w}Z`
    return `<defs>${clip('melt', path(edge))}</defs>` + group(rect(0, 0, w, h, a) + each(13, i => { const k = 12 - i, r = (k + t * 5 - 1) * step; return r > 1 ? path(ring(r), tones[((k - 1) % 5 + 5) % 5 === 0 ? 0 : (5 - ((k - 1) % 5 + 5) % 5)]) : '' }), 'clip-path="url(#melt)"') +
      dot(40 + 3 * sin(t), 74 + 5 * sin(t + 0.2), 7, b) + dot(26, 96 + 6 * sin(t + 0.5), 4, a) + dot(38, 194 + 4 * sin(t + 0.8), 5, d)
  },

  /* Nepal: Dhaka cloth, stepped diamonds in bright cotton, growing on the loom. */
  weave: ({ t, w, h, bg, a, b, c, d, e }) => {
    const s = 6, rows = Math.round(h / s), wide = Math.round(w / s), mid = (rows - 1) / 2, period = 20
    const cell = (i, j) => {
      const x = Math.abs(((i % period) + period) % period - period / 2), y = Math.abs(j - mid), z = Math.floor(i / period), sum = x + Math.floor(y), turn = z % 3
      if (j === 0 || j === rows - 1) return i % 4 < 2 ? b : a
      if (j === 1 || j === rows - 2) return i % 4 < 2 ? d : b
      if (sum <= 1) return d
      if (sum <= 2) return b
      if (sum <= 4) return [a, c, e][turn]
      if (sum === 5) return b
      if (sum === 6) return x % 2 ? d : [a, c, e][turn]
      const edge = period / 2 - x + Math.floor(y)
      if (edge <= 1) return a
      if (edge === 2) return b
      if (edge === 3) return d
      return ''
    }
    const cloth = []
    for (let j = 0; j < rows; j++) for (let i = 0; i < wide;) { const color = cell(i, j); let k = i + 1; while (k < wide && cell(k, j) === color) k++; if (color) cloth.push(rect(i * s, j * s, (k - i) * s, s, color)); i = k }
    const g = t < 0.3 ? 1 : t < 0.36 ? 1 - ease((t - 0.3) / 0.06) : ease((t - 0.36) / 0.62) * 0.5 + (t - 0.36) / 0.62 * 0.5, x = Math.round(g * wide) * s, k = wrap(t * 6), y = (k < 0.5 ? k * 2 : 2 - k * 2) * (h - 26) + 13
    return `<defs>${clip('made', rect(0, 0, x, h))}</defs>` + (g < 1 ? each(rows * 2, j => rect(x, j * 3 + 1, w - x, 1, j % 4 < 2 ? a : d, op(0.55))) : '') + group(cloth.join('') + each(w / 3, i => rect(i * 3, 0, 0.700, h, '#000000', op(0.13))), 'clip-path="url(#made)"') +
      (g < 1 && g > 0 ? rect(x - 1, 0, 3, h, d) + at(x + 12, y, 90, 1, path('M-17 0Q-10-6 0-6T17 0Q10 6 0 6T-17 0Z', '#c98a45') + rect(-7, -2, 14, 4, c, 'rx="2"')) : '')
  },

  /* China: mountains in washes of ink, with mist in between and one small boat. */
  inkwash: ({ t, w, h, bg, a, b, c, d }) => {
    const ridge = (seed, base, amp, peaks) => { const f = x => { let y = 0; for (const [at, tall, wide] of peaks) y = Math.max(y, tall * Math.exp(-(Math.abs((x - at) / wide) ** 1.45))); return base - amp * y - 3.500 * Math.sin(x * 0.11 + seed) * y - 2 * Math.sin(x * 0.27 + seed * 2) * y }; return Array.from({ length: Math.ceil(w / 5) + 1 }, (_, i) => [i * 5, f(i * 5)]) }
    const hill = (pts, id) => path(`${join(pts)}V${h}H0Z`, `url(#${id})`), fade = (id, color, o, stop) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="${o}"/><stop offset="${stop}" stop-color="${color}" stop-opacity="0"/></linearGradient>`
    const far = ridge(1, 96, 62, [[70, 0.7, 60], [170, 1, 52], [262, 0.62, 48], [420, 0.7, 60], [560, 0.9, 56]]), near = ridge(4, 112, 96, [[24, 0.72, 44], [120, 0.46, 40], [505, 1, 40], [566, 0.74, 36], [450, 0.44, 36]]), low = ridge(7, 124, 40, [[0, 1, 70], [600, 0.9, 80], [96, 0.4, 40]])
    const mist = (y, x, r, o) => oval(x, y, r, 7, bg, op(o)), drift = 26 * sin(t)
    const pine = (x, y, s) => at(x, y, 0, s, stroke('M0 0C3-10-3-18 2-30', a, 2.200) + [[-7, -17, 10], [8, -22, 9], [0, -31, 11]].map(([u, v, r]) => oval(u, v, r, 3.200, a, op(0.88))).join(''))
    return `<defs>${fade('i1', c, 1, 0.8)}${fade('i2', b, 0.95, 0.85)}${fade('i3', a, 0.9, 1)}<filter id="s" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="9 4"/></filter></defs>` + dot(338, 36, 17, d) +
      hill(far, 'i1') + group(mist(78, 120 + drift, 110, 0.9) + mist(84, 470 - drift, 100, 0.85), 'filter="url(#s)"') + hill(near, 'i2') + stroke(join(near.filter(p => p[0] > 455 && p[0] < 596)), a, 1.300, op(0.55)) + stroke(join(near.filter(p => p[0] < 76)), a, 1.300, op(0.5)) +
      group(mist(92, 60 - drift, 90, 0.85) + mist(98, 520 + drift, 90, 0.9) + mist(70, 560 - drift, 60, 0.6), 'filter="url(#s)"') + hill(low, 'i3') + pine(42, 92, 1) + pine(58, 98, 0.75) + pine(568, 94, 0.95) +
      at(300 + 16 * sin(t), 101 + 1.200 * sin(t * 2), 1.500 * sin(t + 0.3), 1, path('M-27-3Q0 9 29-5Q22 6 2 6T-27-3Z', a) + path('M-7-2Q-6-13 3-13T13-3Z', b) + stroke('M-16-2V-13', a, 2) + path('M-22-13L-16-19L-10-13Z', a) + stroke('M-13-9L-30 8', a, 1.200)) +
      each(3, i => line(262 + i * 16 + 16 * sin(t), 112 + i * 4, 332 + i * 8 + 16 * sin(t), 112 + i * 4, b, 1, op(0.7 - i * 0.18))) + each(4, i => stroke(`M${n(376 + i * 13 + 10 * sin(t + 0.1))} ${n(26 + (i % 2) * 7 - i * 2)}q3.500-${n(3 + 2 * sin(t * 4 + i / 4))} 6 0q2.500-${n(3 + 2 * sin(t * 4 + i / 4))} 6 0`, a, 1.300))
  },
}
