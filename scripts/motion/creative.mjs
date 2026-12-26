/**
 * Artwork for the Creative designs, each drawn for one design at one size.
 * The same rules as scenes.mjs: `t` loops, and the moment at 0 looks finished.
 * `bg` is the card's own colour, so the shapes have no visible frame.
 * `d`, `e` and `f` are further colours.
 */
import { at, dot, each, ease, glow, grad, line, n, op, path, rect, rnd, sin, cos, star4, swell, wave, wrap } from './scenes.mjs'

/** [frames, ms, colours] */
export const PACE = {
  rings: [16, 110], visor: [18, 120, 64], curtain: [16, 140, 48], mesh: [14, 140, 24], pixels: [14, 150], seal: [24, 90], camera: [16, 130], peony: [16, 150, 48], stickers: [16, 120], silk: [16, 140, 64],
  glitch: [16, 120, 32], scribble: [24, 90, 16], dissolve: [12, 160, 16], spray: [12, 160, 24], lotus: [18, 130], robot: [20, 120, 64], homestead: [20, 160, 48], cutouts: [16, 130], whale: [20, 120, 48], streamer: [16, 110, 16],
  hud: [20, 110, 24], crowd: [20, 120], glyphs: [24, 120, 16], spotlight: [16, 130, 48], gauge: [24, 100, 32], shapes: [24, 100], pinwheel: [10, 100, 16], flare: [18, 120, 48], sunroof: [18, 140, 64], sneaker: [16, 100, 48],
  phones: [24, 110, 32], dunes: [14, 160, 64], infinity: [20, 110, 64], daynight: [28, 100, 48], cat: [24, 110],
}

const group = (html, extra) => `<g ${extra}>${html}</g>`
const round = (x, y, w, h, r, fill, extra = '') => rect(x, y, w, h, fill, `rx="${r}" ${extra}`)
const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`
const stroke = (d, color, w, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`)
const blur = (id, by) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${by}"/></filter>`
const clip = (id, shape) => `<clipPath id="${id}">${shape}</clipPath>`
/** A round shape with `k` bumps. */
const scallop = (r, k, depth, fill, extra = '') => path(`M${Array.from({ length: 120 }, (_, i) => { const s = r * (1 + depth * Math.cos(k * i / 120 * Math.PI * 2)); return `${n(s * cos(i / 120))} ${n(s * sin(i / 120))}` }).join('L')}Z`, fill, extra)
/** A star with `k` points. */
const burst = (r, inner, k, fill, extra = '') => path(`M${Array.from({ length: k * 2 }, (_, i) => { const s = i % 2 ? inner : r; return `${n(s * cos(i / k / 2))} ${n(s * sin(i / k / 2))}` }).join('L')}Z`, fill, extra)
/** Eyes and a smile. `shut` is 1 for a blink. */
const smile = (x, y, s, ink, shut = 0) => at(x, y, 0, s, [-5, 5].map(e => (shut ? stroke(`M${e - 2} 0H${e + 2}`, ink, 1.6) : oval(e, 0, 1.6, 2.2, ink))).join('') + stroke('M-4 5Q0 9.500 4 5', ink, 1.7))
const blink = (t, when) => (Math.abs(wrap(t) - when) < 0.035 ? 1 : 0)

export const CREATIVE = {
  rings: ({ t, w, h, a, b, c }) => each(5, i => { const r = 94 - i * 19 + 5 * swell(t + i * 0.12); return dot(w - 14, h + 2, r, i % 2 ? c : b, op(i % 2 ? 1 : 0.75)) }) +
    dot(25, 25, 14, a) + at(25, 25 + 1.5 * sin(t), 0, 1, stroke('M-5 5L5-5M-3-5H5V3', '#ffffff', 2.4)),

  visor: ({ t, bg, a, b, c, d }) => {
    const sweep = 60 * swell(t)
    return `<defs>${blur('soft', 7)}${blur('fine', 2)}${grad('glass', [[0, '#1c2410'], [0.25, b], [0.42, '#ffd23c'], [0.6, a], [0.8, '#24361a'], [1, '#0a0c07']], 1, 0.35)}${grad('head', [[0, '#8f978a'], [0.45, c], [1, '#9aa294']])}${grad('dim', [[0, bg], [1, bg, 0]])}${clip('lens', path('M70 74Q125 58 180 74Q187 92 177 109Q158 119 141 108Q125 97 109 108Q92 119 73 109Q63 92 70 74Z'))}</defs>` +
      group(each(4, i => stroke(`M${-30 + i * 14} ${205 - i * 14}C${50 + 12 * sin(t + i / 5)} ${120 - i * 26} ${190 - i * 10} ${190 - i * 34} ${285} ${20 + i * 26 + 8 * sin(t + i / 4)}`, i % 2 ? a : d, 15 - i * 2, op(0.75 - i * 0.12))), 'filter="url(#soft)"') +
      stroke(`M-10 178C60 ${88 + 6 * sin(t)} 190 176 262 34`, a, 1.6, op(0.9)) + stroke(`M-10 150C70 ${66 + 6 * sin(t)} 170 150 262 12`, a, 1, op(0.6)) + rect(0, 0, 70, 200, 'url(#dim)') +
      path('M84 200C86 178 98 170 102 164L103 138H147L148 164C152 170 164 178 166 200Z', '#c4cabd') + path('M78 200C82 176 98 166 125 166S168 176 172 200Z', '#f4f6f0') + stroke('M99 172Q125 184 151 172', '#c9cfc2', 2) +
      path('M125 20C165 20 177 52 175 86C173 122 151 154 125 154S77 122 75 86C73 52 85 20 125 20Z', 'url(#head)') +
      path('M125 14C170 13 184 48 176 82C172 60 160 46 125 46S78 60 74 82C66 48 80 13 125 14Z', '#1a1e15') + stroke('M96 24Q125 14 154 24M88 34Q125 20 162 34', '#3a4230', 1.5) +
      stroke('M115 134Q125 138 135 133', '#8c7468', 3) + stroke('M121 122Q125 126 129 122', '#8f978a', 2) +
      path('M58 66Q125 44 192 66Q202 92 187 116Q160 130 138 116Q125 106 112 116Q90 130 63 116Q48 92 58 66Z', '#f6f8f2') +
      path('M66 71Q125 53 184 71Q192 92 181 111Q159 122 140 110Q125 100 110 110Q91 122 69 111Q58 92 66 71Z', '#0d1009') +
      group(rect(20 + sweep, 50, 160, 80, 'url(#glass)') + path(`M${66 + sweep * 1.3} 50h16l-26 80h-16Z`, '#ffffff', op(0.28)) + path(`M${92 + sweep * 1.3} 50h6l-26 80h-6Z`, '#ffffff', op(0.4)) + each(9, i => rect(72 + i * 12, 96 - 16 * rnd(i, 3) - 4 * swell(t + i / 9), 7, 40, '#0d1009', op(0.35))), 'clip-path="url(#lens)"') +
      round(50, 82, 8, 20, 3, a) + round(192, 82, 8, 20, 3, a)
  },

  curtain: ({ t, w, h, a, b, c }) => `<defs>${each(3, i => `<linearGradient id="c${i}" x2="0" y2="1"><stop offset="0" stop-color="${[a, b, c][i]}"/><stop offset="1" stop-color="${[a, b, c][i]}" stop-opacity="0"/></linearGradient>`)}</defs>` +
    each(60, i => { const x = i / 59, up = Math.exp(-(((x - 0.62) / 0.3) ** 2)), v = 0.16 + 0.84 * up * (0.55 + 0.45 * sin(x * 2 + t + rnd(i) * 0.25)); return rect(i * w / 60 - 5, 0, w / 60 + 10, h * (0.3 + 0.7 * v), `url(#c${up > 0.75 && i % 4 === 0 ? 2 : i % 2})`, op(v * 0.62)) }),

  mesh: ({ t, w, h, a, b, c }) => each(24, j => {
    const pts = Array.from({ length: 61 }, (_, i) => { const x = i / 60, y = h * 0.5 + (j - 12) * 1.7 * (1 + 1.1 * sin(x * 0.9 + 0.15)) + 21 * sin(x * 1.2 + j * 0.012 + t) * (0.4 + 0.6 * x); return `${n(x * w)} ${n(y)}` })
    return stroke(`M${pts.join('L')}`, j % 6 === 3 ? b : c, 0.8, op(0.3 + 0.7 * j / 24))
  }) + each(3, k => { const x = [0.18, 0.52, 0.83][k], j = [5, 16, 20][k]; return dot(x * w, h * 0.5 + (j - 12) * 1.7 * (1 + 1.1 * sin(x * 0.9 + 0.15)) + 21 * sin(x * 1.2 + j * 0.012 + t) * (0.4 + 0.6 * x), 4, a) }),

  pixels: ({ t, w, h, bg, a, b, c }) => { const s = 16; return `<defs>${glow('g', a, 0.45)}</defs>` + oval(w, h * 0.5, 130, 120, 'url(#g)') + each(w / s * Math.ceil(h / s), i => {
    const k = Math.ceil(w / s), x = i % k, y = (i / k) | 0, edge = x / k, keep = rnd(i, 5) < edge ** 1.5 * 0.95
    return keep ? rect(x * s + 1, y * s + 1, s - 2, s - 2, rnd(i, 2) < 0.24 ? a : rnd(i, 2) < 0.6 ? b : c, `rx="1.5" ${op(Math.round((0.45 + 0.55 * sin(t + rnd(i, 7))) * 3) / 3 * 0.7 + 0.3)}`) : ''
  }) + rect(2 * s + 1, 3 * s + 1, 14, 14, a, op(0.9 - 0.7 * swell(t))) + rect(1 * s + 1, 9 * s + 1, 14, 14, b, op(0.3 + 0.7 * swell(t))) },

  seal: ({ t, w, bg, a }) => at(w / 2, w / 2, t * 45, 1, scallop(47, 16, 0.055, a) + each(32, i => at(36 * cos(i / 32), 36 * sin(i / 32), i / 32 * 360, 1, i % 4 === 0 ? burst(3.2, 1.2, 4, bg) : rect(-3, -1, 6, 2, bg)))) +
    dot(w / 2, w / 2, 25, bg) + at(w / 2, w / 2 + 2 * sin(t), 0, 1, stroke('M-8-8L8 8M8-5V8H-5', a, 3.6)),

  camera: ({ t, bg, a, b, c }) => {
    const flash = t > 0.55 && t < 0.72 ? 1 - Math.abs(t - 0.63) / 0.09 : 0, press = flash > 0 ? 2 : 0
    return `<defs>${grad('m', [[0, '#f3f6f5'], [1, '#93a19d']], 0, 1)}${grad('l', [[0, '#2f6f8f'], [0.5, '#14202e'], [1, '#6a4a9c']], 1, 1)}</defs>` +
      round(34, 11 + press, 20, 9, 3, '#dfe6e4') + round(104, 13, 24, 8, 3, '#b8c4c0') + path('M58 24L64 8H94L100 24Z', 'url(#m)') + round(68, 12, 22, 9, 2, flash > 0 ? '#ffffff' : '#c9f5e2') +
      round(12, 20, 134, 76, 10, '#101716') + round(12, 20, 134, 20, 10, 'url(#m)') + rect(12, 32, 134, 8, 'url(#m)') + each(14, i => each(6, j => dot(18 + i * 9.4 + (j % 2) * 4, 46 + j * 8, 1, '#29342f'))) +
      dot(126, 30, 4, a, op(0.5 + 0.5 * swell(t * 2 + 0.5))) + round(20, 24, 22, 8, 2, '#22302c') + dot(79, 60, 35, '#dfe6e4') + dot(79, 60, 32, '#0a0f0e') + each(24, i => at(79, 60, i * 15, 1, rect(-1, -31, 2, 4, '#4a5a55'))) + dot(79, 60, 25, '#26322f') + dot(79, 60, 21, 'url(#l)') +
      dot(79, 60, 9 - 5 * flash, '#05080a') + dot(71 + 2 * sin(t), 51, 5, '#ffffff', op(0.85)) + dot(87, 68, 2.4, '#ffffff', op(0.6)) + (flash > 0 ? group(star4(79, 16, 26 * flash, '#ffffff'), '') : '')
  },

  peony: ({ t, w, h, a, b, c, d }) => {
    const petal = (len, wide, fill) => path(`M0 0C${-wide} ${-len * 0.3} ${-wide * 0.95} ${-len} ${-wide * 0.18} ${-len * 0.97}Q0 ${-len * 0.86} ${wide * 0.2} ${-len}C${wide} ${-len * 0.95} ${wide * 0.9} ${-len * 0.3} 0 0Z`, fill)
    const ring = (k, len, wide, turn, fill, s) => each(k, i => at(0, 0, i * 360 / k + turn + s * 3 * sin(t + i * 0.1), 1, petal(len, wide, `url(#${fill})`)))
    const id = (name, x, y) => `<linearGradient id="${name}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${x}"/><stop offset="1" stop-color="${y}"/></linearGradient>`
    return `<defs>${id('p1', d, a)}${id('p2', '#7a0f3a', b)}${id('p3', a, c)}${glow('g', a, 0.5)}</defs>` + oval(58, 104, 130, 120, 'url(#g)') +
      stroke('M70 120C96 160 110 180 112 222', '#7a1138', 3) + at(108, 176, 62 + 4 * sin(t), 1, petal(44, 17, 'url(#p2)')) +
      at(58, 100, 0, 1, ring(8, 96, 36, 8, 'p2', 1) + ring(7, 78, 31, 30, 'p1', -1) + ring(6, 58, 26, 4, 'p3', 1) + ring(5, 38, 19, 22, 'p1', -1) + ring(5, 22, 12, 0, 'p3', 1) + dot(0, 0, 6, d)) +
      each(7, i => dot(118 + 50 * rnd(i, 4), h - ((rnd(i) + t) % 1) * h, 1 + 1.6 * rnd(i, 3), c, op(Math.sin(((rnd(i) + t) % 1) * Math.PI))))
  },

  stickers: ({ t, bg, a, b, c, d }) => at(68, 62, 8 * sin(t), 1, scallop(52, 10, 0.09, '#ffffff') + scallop(47, 10, 0.09, a) + smile(0, -4, 3.1, bg, blink(t, 0.6))) +
    at(128, 122, -12 + 10 * sin(t + 0.3), 1, burst(42, 30, 14, '#ffffff') + burst(37, 26, 14, b) + stroke('M-9 9L9-9M-5-9H9V5', bg, 5)) +
    at(46, 146, -10 + 5 * sin(t + 0.6), 1, round(-42, -19, 84, 38, 19, '#ffffff') + round(-38, -15, 76, 30, 15, c) + each(3, i => star4(-22 + i * 22, 0, 8 + 2 * sin(t + i / 3), bg))) +
    at(140, 42, 12 * sin(t + 0.5), 1, path('M4-27L-17 5H-3L-7 27L16-8H2Z', d, `stroke="#ffffff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`)) + at(112, 178, 10 * sin(t + 0.2), 1, dot(0, 0, 13, '#ffffff') + dot(0, 0, 10, d) + dot(3 * sin(t), 0, 4, bg)),

  silk: ({ t, w, h, a, b, c, d }) => `<defs>${each(7, i => `<linearGradient id="s${i}" x1="0" y1="0" x2="${i % 2 ? 0.6 : 1}" y2="1"><stop offset="0" stop-color="${[b, a, c, a, d, b, a][i]}"/><stop offset="0.5" stop-color="${[a, c, b, d, a, a, c][i]}"/><stop offset="1" stop-color="${[d, d, a, b, d, c, b][i]}"/></linearGradient>`)}</defs>` + rect(0, 0, w, h, a) +
    each(7, i => { const x = -90 + i * 104, s = 16 * sin(t + i * 0.17); return path(`M${n(x)} ${h + 4}C${n(x + 60 + s)} ${n(h * 0.55)} ${n(x + 30 - s)} ${n(h * 0.35)} ${n(x + 130 + s)} -4H${n(x + 300)}C${n(x + 190 - s)} ${n(h * 0.4)} ${n(x + 250 + s)} ${n(h * 0.6)} ${n(x + 160)} ${h + 4}Z`, `url(#s${i})`, op(0.88)) }) +
    each(6, i => { const x = -10 + i * 104, s = 16 * sin(t + i * 0.17); return stroke(`M${n(x)} ${h + 4}C${n(x + 60 + s)} ${n(h * 0.55)} ${n(x + 30 - s)} ${n(h * 0.35)} ${n(x + 130 + s)} -4`, '#ffffff', 1, op(0.35)) }),

  glitch: ({ t, w, h, a, b, c }) => {
    const step = Math.floor(t * 8), body = path('M78 26C108 26 118 50 116 78C115 98 108 112 98 120V136C122 144 146 152 156 172V216H0V172C10 152 34 144 58 136V120C48 112 41 98 40 78C38 50 48 26 78 26Z', 'url(#b)')
    return `<defs>${grad('b', [[0, a], [0.55, b], [1, a]], 0.4, 1)}<g id="man">${body}${path('M42 66C40 40 54 22 80 22S120 42 115 68C104 52 92 50 78 50S50 54 42 66Z', a)}${rect(42, 74, 72, 13, c)}</g></defs>` +
      each(15, i => { const y = i * 14.4, off = i % 3 === 1 ? 0 : (rnd(i, step + 2) - 0.5) * (step % 4 === 3 ? 38 : 15); return `<clipPath id="k${i}">${rect(-40, y, w + 80, 13)}</clipPath>` + group(`<g clip-path="url(#k${i})"><use href="#man"/></g>`, `transform="translate(${n(off)} 0)"`) }) +
      each(5, i => rect(rnd(i, step) * w - 20, rnd(i, step + 9) * h, 44, 3, i % 2 ? c : '#ffffff'))
  },

  scribble: ({ t, bg, a, b }) => {
    const go = t < 0.18 ? 1 : t < 0.72 ? ease((t - 0.2) / 0.5) : 1, pts = Array.from({ length: 181 }, (_, i) => { const x = i / 180; return [14 + 250 * x - 13 * Math.sin(x * 50), 24 - 4 * x - 15 * Math.cos(x * 50) * (1 - 0.35 * x)] })
    const some = pts.slice(0, Math.max(2, Math.round(go * 181))), [x, y] = some.at(-1)
    return stroke(`M${some.map(p => p.map(n).join(' ')).join('L')}`, a, 5) + at(Math.min(x + 1, 276), Math.min(y, 24), 0, 1, path('M0 0L18 7.500L10 10.500L7 18.500Z', b, `stroke="${bg}" stroke-width="1.500" stroke-linejoin="round"`))
  },

  dissolve: ({ t, w, h, a, b, c }) => { const s = 11.5, k = 8; return each(k * Math.ceil(h / s), i => { const x = i % k, y = (i / k) | 0, v = rnd(i, 3) + 0.25 * sin(t + rnd(i, 8)); return v > 0.98 - 0.72 * y * s / h ? rect(x * s, y * s, s + 0.3, s + 0.3, rnd(i, 6) < 0.12 ? c : rnd(i, 6) < 0.55 ? a : b) : '' }) },

  spray: ({ t, w, h, a, b, c }) => {
    const along = (pts, u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return [0, 1].map(j => pts[i][j] + (pts[i + 1][j] - pts[i][j]) * k) }
    const jet = (pts, color, wide, seed) => stroke(`M${pts.map(p => p.join(' ')).join('L')}`, color, wide, op(0.9)) + each(620, i => { const [x, y] = along(pts, rnd(i, seed)), g = (rnd(i, seed + 1) + rnd(i, seed + 2) + rnd(i, seed + 3) - 1.5) * wide * 1.25, q = rnd(i, seed + 4) * 6.28; return dot(x + g * Math.cos(q), y + g * Math.sin(q), 0.5 + 0.9 * rnd(i, seed + 5), color) })
    const drip = (x, y, len, color, k) => stroke(`M${x} ${y}V${n(y + len * (0.75 + 0.25 * sin(t + k)))}`, color, 3.4)
    return jet([[20, 34], [92, 14], [34, 92], [128, 46], [62, 150]], b, 17, 1) + jet([[70, 196], [120, 92], [118, 176], [154, 78]], a, 20, 20) + drip(96, 150, 34, a, 0) + drip(118, 184, 20, a, 0.4) + drip(44, 100, 26, b, 0.7) + dot(148, 24, 9, c) + dot(148 + 3 * sin(t), 24, 3.5, '#ffffff')
  },

  lotus: ({ t, bg, a, b, c, d, e }) => {
    const y = 3 * sin(t), hair = 4 * sin(t)
    return `<defs>${grad('sea', [[0, c], [1, b]], 0.3, 1)}${grad('hair', [[0, '#1c3f8f'], [1, d]], 0.5, 1)}${grad('leg', [[0, a], [1, '#ff9a8b']])}</defs>` +
      path(`M16 96C10 40 70 6 122 18S214 70 200 128S130 206 74 194S22 150 16 96Z`, 'url(#sea)', op(0.55)) + dot(166, 44, 15, '#ffd98a') + dot(28, 40, 5, a, op(0.6)) + dot(190, 160, 4, d, op(0.5)) +
      [[24, 176, -18], [192, 178, 20]].map(([x, yy, r], k) => at(x, yy, r + 5 * sin(t + k / 2), 1, stroke('M0 16V-44', k ? a : d, 2) + each(8, i => at(0, 6 - ((i / 2) | 0) * 13, i % 2 ? 58 : -58, 1, oval(0, -11, 5, 11, k ? a : d))))).join('') +
      oval(106, 191, 56 - y * 2, 6, d, op(0.25)) +
      at(106, 104 + y, 0, 1, path(`M-15-62C-32-50-24-20-40-2C${-60 + hair} 22 ${-52 + hair} 34 -58 44C-30 40-12 22-6-6L16-34C24-60 0-72-15-62Z`, 'url(#hair)') +
        path('M-54 66C-62 50-34 40-10 42H12C36 40 62 50 54 66C46 80 20 74 0 76C-20 74-46 80-54 66Z', 'url(#leg)') + path('M-50 68C-30 56-8 56 8 66C24 74 42 74 52 66C48 82 22 82 0 80C-22 82-46 82-50 68Z', '#ff8b80') +
        oval(-44, 74, 11, 6, e) + oval(42, 75, 11, 6, e) +
        path('M-17-24C-22 0-18 22-20 46H20C18 22 22 0 17-24C8-30-8-30-17-24Z', '#ffffff') + stroke('M-17-18C-38 4-46 26-44 44', e, 8.5) + stroke('M17-18C38 4 46 26 44 44', e, 8.5) + stroke('M-17-18C-28-6-33 2-36 12M17-18C28-6 33 2 36 12', '#ffffff', 10.5) + dot(-45, 46, 5, e) + dot(45, 46, 5, e) +
        rect(-6, -38, 12, 14, e) + oval(0, -50, 14.5, 17, e) + path('M-16-48C-20-76 18-78 17-48C12-58 4-62-4-62C-8-60-13-56-16-48Z', 'url(#hair)') + stroke('M-8-48Q-5.500-45-3-48M4-48Q6.500-45 9-48', '#1c3f8f', 1.5) + stroke('M-3-41Q0.500-38 4-41', a, 1.8))
  },

  robot: ({ t, bg, a, b, c, d }) => {
    const lit = 0.7 + 0.3 * sin(t), shut = blink(t, 0.55)
    return `<defs>${blur('soft', 6)}${grad('m', [[0, '#e9e4f5'], [0.4, c], [1, '#2b2440']], 0.7, 1)}${grad('n', [[0, '#3a3154'], [1, '#110c1d']], 0, 1)}${glow('g', a, 0.65)}</defs>` + oval(108, 92, 106, 92, 'url(#g)', op(0.6 + 0.3 * swell(t))) +
      path('M20 200C22 158 58 150 82 146H134C158 150 194 158 196 200Z', 'url(#m)') + path('M70 200L88 150H128L146 200Z', 'url(#n)') + each(4, i => rect(94 + i * 8, 128, 4, 34, i % 2 ? '#6b5f8c' : '#2c2440')) + each(5, i => stroke(`M${90 - i * 3} ${158 + i * 9}H${126 + i * 3}`, a, 1.6, op(0.35 + 0.65 * swell(t + i / 5)))) +
      [44, 172].map(x => dot(x, 178, 25, '#171126') + `<circle cx="${x}" cy="178" r="20" fill="none" stroke="${a}" stroke-width="4" opacity="${n(lit)}"/>` + at(x, 178, t * 60, 1, each(6, i => at(0, 0, i * 60, 1, rect(-2, -15, 4, 8, b)))) + dot(x, 178, 5, '#ffffff')).join('') +
      path('M108 10C150 10 164 42 162 76C161 104 148 134 128 142H88C68 134 55 104 54 76C52 42 66 10 108 10Z', 'url(#m)') + stroke('M108 12V46M76 22C70 36 68 46 68 56M140 22C146 36 148 46 148 56', '#4a4068', 1.6) + path('M78 22C70 34 66 46 66 58', 'none', 'stroke="#ffffff" stroke-width="3" opacity="0.7" stroke-linecap="round"') +
      path('M64 62Q108 46 152 62C154 84 148 104 138 112Q108 122 78 112C68 104 62 84 64 62Z', 'url(#n)') +
      [87, 129].map(x => (shut ? round(x - 13, 82, 26, 3, 1.5, a) : dot(x, 83, 15, a, `filter="url(#soft)" ${op(lit)}`) + dot(x, 83, 11, a) + dot(x, 83, 7, '#f3d9ff') + dot(x + 2 * sin(t), 83, 3, '#ffffff'))).join('') +
      path('M92 122H124L118 134H98Z', '#1a1330') + each(4, i => rect(99 + i * 5, 124, 2.4, 8, a, op(0.4 + 0.6 * swell(t * 2 + i / 4)))) +
      [50, 166].map(x => round(x - 9, 62, 18, 38, 8, '#241c38') + `<circle cx="${x}" cy="81" r="6" fill="${bg}" stroke="${b}" stroke-width="2.500"/>`).join('') + stroke('M166 62V34', '#6b5f8c', 2.5) + dot(166, 31, 3.6, a, op(lit))
  },

  homestead: ({ t, w, h, bg, a, b, c, d, e }) => {
    const on = i => (t === 0 ? 1 : 0.35 + 0.65 * (sin(t + i * 0.37) > -0.55 ? 1 : 0)), win = (x, y, ww, hh, i) => rect(x, y, ww, hh, b, op(on(i))) + line(x + ww / 2, y, x + ww / 2, y + hh, d, 1.4)
    return `<defs>${grad('sky', [[0, bg], [1, c]], 0.4, 1)}${glow('m', '#ffffff', 0.5)}</defs>` + rect(0, 0, w, h, bg) + oval(360, h, 330, 86, c, op(0.35)) + dot(196, 30, 26, 'url(#m)') + dot(196, 30, 11, '#ffffff') +
      each(14, i => dot(rnd(i) * w, 6 + rnd(i, 2) * 46, 1.1, '#ffffff', op(0.3 + 0.7 * swell(t + rnd(i, 3))))) + each(3, i => round((rnd(i, 5)) * 500 + 6 * sin(t + i / 3), 18 + i * 13, 54 - i * 8, 7, 3.5, '#ffffff', op(0.22))) +
      [[262, 88, 17], [284, 94, 13], [520, 86, 20], [548, 94, 14], [70, 92, 15]].map(([x, y, r], i) => rect(x - 1.5, y, 3, 26, d) + oval(x + sin(t + i / 5), y - 4, r * 0.8, r * 1.2, '#1f3fae')).join('') +
      path('M392 20L494 6V20L392 34Z', d) + rect(402, 27, 84, 40, '#6f789c') + win(414, 36, 20, 24, 1) + win(446, 36, 28, 24, 2) + path('M304 46L420 32V46L304 58Z', d) + rect(312, 53, 104, 55, e) + win(324, 62, 22, 22, 3) + win(354, 62, 22, 22, 4) + win(384, 62, 22, 22, 5) + rect(402, 66, 104, 44, '#8b93b3') + rect(396, 64, 118, 5, d) + win(414, 76, 34, 34, 6) + rect(462, 76, 20, 34, '#7a4a2b') + dot(478, 94, 1.4, b) + win(488, 78, 12, 18, 7) + rect(324, 90, 82, 3, d) +
      wave(w, h, h - 20, 11, w, 0.52 + 0.015 * sin(t), c, op(0.9)) + wave(w, h, h - 13, 11, w, 0.5 + 0.015 * sin(t + 0.2), a)
  },

  cutouts: ({ t, w, h, bg, a, b, c, d, e }) => {
    const ink = '#16130f'
    return path('M-10-10H92C100 24 70 30 60 54S10 74-10 66Z', b) + path('M104-10H170V74C138 82 142 46 120 40S96 18 104-10Z', a) + path('M-8 226V150C22 128 78 140 88 180S84 220 90 226Z', d) + path('M170 232V146C140 150 146 184 122 194S96 210 96 232Z', e) +
      at(36, 40, -22 + 5 * sin(t), 1, path('M0 34C-10 30-7 22-16 20C-24 14-14 8-20 0C-24-10-12-10-14-20C-12-32-4-26 0-38C4-26 12-32 14-20C12-10 24-10 20 0C14 8 24 14 16 20C7 22 10 30 0 34Z', c) + stroke('M0 40V-26M0 18L-10 10M0 18L10 10M0 4L-11-5M0 4L11-5', ink, 1.6)) +
      at(120, 184, 14 + 5 * sin(t + 0.3), 1, stroke('M0 40V-40', '#0d5a3c', 2.4) + each(8, i => at(0, 24 - ((i / 2) | 0) * 17, i % 2 ? 48 : -48, 1, path('M0 0C-10-10-8-26 0-34C8-26 10-10 0 0Z', d === '#2fbf8f' ? '#12805a' : d))) + at(0, -34, 0, 1, path('M0 0C-8-9-7-20 0-27C7-20 8-9 0 0Z', '#12805a'))) +
      at(40, 178, 8 * sin(t), 1, burst(20, 9, 10, '#ffffff') + dot(0, 0, 4, b)) + each(17, i => oval(108 + (i % 5) * 9 + rnd(i) * 3, 90 + ((i / 5) | 0) * 10 + rnd(i, 2) * 3, 2.6, 1.9, ink)) +
      at(130, 34, 6 * sin(t + 0.5), 1, stroke('M-4 26C-2 8 2-6 10-22M0 12C-12 10-16 2-18-4C-8-4-2 2 0 12M4 0C-6-4-8-12-8-18C0-16 4-10 4 0M2 6C14 6 18 0 22-6C12-8 4-4 2 6', ink, 1.7)) +
      at(34, 110, 0, 1, path('M-26 0A26 26 0 0 1 26 0Z', e, `transform="rotate(${n(-18 + 6 * sin(t))})"`) + stroke('M-14-5L-10-15M0-8V-19M13-5L10-15', ink, 1.6, `transform="rotate(${n(-18 + 6 * sin(t))})"`))
  },

  whale: ({ t, w, h, bg, a, b, c, d }) => {
    const y = 3.5 * sin(t), tail = 7 * sin(t + 0.2), weed = (x, base, len, color, k) => stroke(`M${x} ${base}C${n(x - 8 + 4 * sin(t + k))} ${base - len * 0.4} ${n(x + 10 + 4 * sin(t + k))} ${base - len * 0.6} ${n(x + 6 * sin(t + k + 0.2))} ${base - len}`, color, 6)
    const blob = 'M112 14C146-4 196 8 232 6S286 22 284 72S292 136 278 172S214 204 176 196S122 164 108 138S62 98 64 66S88 26 112 14Z'
    return `<defs>${grad('sea', [[0, '#17e6e0'], [0.6, c], [1, '#0b5a72']], 0.2, 1)}${grad('w', [[0, '#1a1de0'], [0.62, a], [1, '#8b3fd6']], 0, 1)}${grad('bel', [[0, '#f6a6e6'], [1, '#c35ad8']])}${clip('in', path(blob))}</defs>` + path(blob, 'url(#sea)') +
      group(path('M150 210C160 160 204 176 220 140S276 150 300 120V210Z', '#0a4a63', op(0.55)) + path('M186 210C196 184 236 190 250 168S290 170 300 160V210Z', '#083a52', op(0.7)) + each(3, i => path(`M${150 + i * 46}-6L${128 + i * 46} 210H${152 + i * 46}L${170 + i * 46}-6Z`, '#ffffff', op(0.09 + 0.04 * sin(t + i / 3)))) +
        weed(206, 206, 44, d, 0) + weed(222, 206, 62, '#ff7fb2', 0.3) + weed(238, 206, 40, '#f7c04a', 0.5) + weed(276, 206, 66, '#2fd6a0', 0.7) + weed(262, 206, 38, d, 0.9) +
        each(6, i => at(230 + (i % 3) * 18 + 6 * sin(t) + ((i / 3) | 0) * 8, 16 + ((i / 3) | 0) * 10 + (i % 3) * 3, 0, 1, path('M-6 0Q0-4 5 0L9-3V3L5 0Q0 4-6 0Z', '#d8fbff'))), 'clip-path="url(#in)"') +
      at(150, 96 + y, 0, 1, at(98, -26, tail, 1, path('M-14 14C0 6 8-4 10-14C2-18-2-30 2-40C14-32 20-24 22-16C32-20 42-18 50-10C40-4 30-2 22-4C18 10 4 24-10 30Z', a)) +
        path('M-104 16C-96-12-52-36-2-38C46-40 76-16 98-16C104-8 98 12 84 16C62 40 22 52-22 48C-64 46-98 38-104 16Z', 'url(#w)') + path('M-104 16C-74 28-40 22-6 24C26 26 58 26 84 16C62 40 22 52-22 48C-64 46-98 38-104 16Z', 'url(#bel)') + each(6, i => stroke(`M${-84 + i * 9} ${27 + i * 0.5}C${-56 + i * 11} ${35 + i} ${-22 + i * 12} ${36 - i} ${12 + i * 10} ${32 - i * 1.2}`, '#ffffff', 1.2, op(0.65))) +
        stroke('M-103 16C-88 22-74 22-60 16', '#120a7a', 2) + stroke('M-52 4Q-46 9-40 4', '#ffffff', 2.2) + path('M-8 20C2 34 8 52 0 66C-18 60-28 42-28 24Z', '#2b1fd0', `transform="rotate(${n(7 * sin(t))} -16 22)"`) +
        [[-30, -24, 5], [-14, -29, 4], [2, -25, 6], [20, -29, 4], [36, -22, 5], [12, -15, 3.5], [-44, -15, 3.5], [54, -18, 3.5], [28, -11, 3], [-18, -14, 3]].map(([x, yy, r]) => oval(x, yy, r, r * 0.72, '#a9c4ff')).join('')) +
      each(5, i => { const u = (rnd(i, 3) + t) % 1; return `<circle cx="${n(36 + 12 * rnd(i) + 3 * sin(u))}" cy="${n(112 - 80 * u)}" r="${n(2 + 3 * rnd(i, 2))}" fill="#c9f3ff" stroke="${c}" stroke-width="1" opacity="${n(Math.sin(u * Math.PI))}"/>` })
  },

  streamer: ({ t, w, h, a, b }) => {
    const y = x => h / 2 + 15 * sin(x / 300 + 0.05), step = 46
    const pts = Array.from({ length: 95 }, (_, i) => `${i * 6 - 6} ${n(y(i * 6 - 6))}`).join('L')
    return stroke(`M${pts}`, b, 27, `transform="translate(0 3)" ${op(0.16)}`) + stroke(`M${pts}`, a, 27) + each(w / step + 1, i => { const x = (i + t) * step - step / 2, r = Math.atan2(y(x + 1) - y(x - 1), 2) * 57.3; return at(x, y(x), r, 1, stroke('M-13 0H6M0-5.500L6 0L0 5.500', b, 3.2)) })
  },

  hud: ({ t, w, h, a, b, c }) => `<defs>${glow('g', a, 0.35)}</defs>` + each(9, i => line(i * 21, 8, i * 21, 144, c, 1) + (i < 7 ? line(0, 14 + i * 21, w, 14 + i * 21, c, 1) : '')) + dot(84, 77, 74, 'url(#g)') + dot(84, 77, 46, '#0b0d10') +
    each(4, i => { const r = 46 * cos((i + t) / 8); return `<ellipse cx="84" cy="77" rx="${n(Math.abs(r))}" ry="46" fill="none" stroke="${a}" stroke-width="1.300" opacity="0.75"/>` }) + each(5, i => { const y = -32 + i * 16, r = Math.sqrt(46 * 46 - y * y); return line(84 - r, 77 + y, 84 + r, 77 + y, a, 1, op(0.6)) }) + `<circle cx="84" cy="77" r="46" fill="none" stroke="${a}" stroke-width="2"/>` +
    `<ellipse cx="84" cy="77" rx="72" ry="17" fill="none" stroke="${b}" stroke-width="2" transform="rotate(-18 84 77)" stroke-dasharray="90 12"/>` + at(84, 77, -18, 1, dot(72 * cos(t), 17 * sin(t), 5, '#ffffff')) +
    stroke('M2 24V8H18M150 8H166V24M2 130V146H18M150 146H166V130', a, 2.4) + each(2, k => each(22, i => rect(2 + i * 7.6, 158 + k * 15, 4, 9, i < (k ? 9 : 14) + 3 * sin(t + k / 3) ? (k ? '#ffffff' : a) : c))),

  crowd: ({ t, w, h, a, b, c, d, e }) => {
    const who = [[34, 34, 'arch', a], [92, 26, 'flower', d], [150, 30, 'dot', b], [206, 36, 'arch', c], [262, 28, 'burst', a], [320, 32, 'dot', d], [378, 27, 'flower', b], [436, 35, 'arch', e], [494, 28, 'burst', c], [554, 31, 'flower', a]]
    return who.map(([x, r, kind, color], i) => {
      const y = h - r * 0.72 + 5 - 5 * swell(t + i * 0.23), face = color === d ? '#ffe3c2' : '#0f3d3e'
      return at(x, y, 6 * sin(t + i * 0.3), 1, (kind === 'arch' ? path(`M${-r} 60V0A${r} ${r} 0 0 1 ${r} 0V60Z`, color) : kind === 'flower' ? scallop(r * 1.12, 8, 0.12, color) : kind === 'burst' ? burst(r * 1.25, r * 0.95, 12, color) : dot(0, 0, r, color)) + smile(0, -6, r / 15, face, blink(t, (0.3 + i * 0.27) % 1)))
    }).join('') + at(122, 16, 20 * sin(t), 1, burst(8, 3, 5, b)) + at(292, 12, -20 * sin(t), 1, burst(7, 3, 5, d)) + stroke('M462 18C466 6 470 30 474 14S482 22 484 10', '#0f3d3e', 2.2) + at(410, 12, 0, 1 + 0.12 * sin(t), path('M0 4C-9-3-5-9 0-4 5-9 9-3 0 4Z', a))
  },

  glyphs: ({ t, a, b, c }) => {
    const face = ['0111110', '1000001', '1010101', '1000001', '1011101', '1000001', '0111110'], sec = Math.floor(t * 24) / 24
    return round(0, 0, 84, 84, 20, b) + each(49, i => { const x = i % 7, y = (i / 7) | 0, on = face[y][x] === '1'; return dot(15 + x * 9, 15 + y * 9, on ? 3.4 : 1.5, on ? '#ffffff' : '#3b3d42') }) + dot(74, 74, 3, c, op(0.35 + 0.65 * swell(t * 2 + 0.5))) +
      dot(134, 42, 42, a) + each(60, i => at(134, 42, i * 6, 1, rect(-0.5, -38, i % 5 ? 0.8 : 1.6, i % 5 ? 3 : 6, i % 5 ? '#a5a8af' : b))) + at(134, 42, 305, 1, round(-2, -21, 4, 23, 2, b)) + at(134, 42, 52, 1, round(-1.5, -30, 3, 32, 1.5, b)) + at(134, 42, sec * 360 + 130, 1, rect(-0.9, -34, 1.8, 43, c)) + dot(134, 42, 3.4, c)
  },

  spotlight: ({ t, w, h, a, b, c }) => `<defs>${glow('g', a, 0.85)}${glow('k', b, 0.7)}${grad('e', [[0, a, 0], [0.5, '#d9ffff'], [1, a, 0]])}</defs>` + oval(w / 2, 0, 250 + 24 * sin(t), h * 0.95, 'url(#k)') + oval(w / 2, 0, 130 + 14 * sin(t + 0.2), h * 0.7, 'url(#g)') +
    each(26, i => rect(150 + i * 12, 0, 1.4, h * (0.25 + 0.6 * swell(t + rnd(i))) * (1 - Math.abs(i - 12.5) / 15), a, op(0.3))) + rect(90, 0, 420, 2, 'url(#e)') + each(9, i => { const u = (rnd(i, 4) + t) % 1; return dot(170 + 260 * rnd(i), h * u, 1.2, '#d9ffff', op(Math.sin(u * Math.PI) * 0.8)) }),

  gauge: ({ t, w, h, bg, a, b, c }) => {
    const v = 0.62 + 0.2 * Math.sin(Math.PI * 2 * t) + 0.05 * Math.sin(Math.PI * 4 * t), A = u => 0.5 + u * 0.5, P = (u, r) => [w / 2 + r * cos(A(u)), 84 + r * sin(A(u))].map(n).join(' ')
    return `<defs>${glow('g', a, 0.35)}${blur('s', 3)}</defs>` + oval(w / 2, 84, 84, 78, 'url(#g)') + rect(0, 86, w, 40, bg) + stroke(`M${P(0, 74)}A74 74 0 0 1 ${P(1, 74)}`, c, 5) + stroke(`M${P(0, 74)}A74 74 0 0 1 ${P(v, 74)}`, a, 5, `filter="url(#s)" ${op(0.8)}`) + stroke(`M${P(0, 74)}A74 74 0 0 1 ${P(v, 74)}`, a, 5) +
      each(31, i => { const u = i / 30; return stroke(`M${P(u, 64)}L${P(u, i % 5 ? 59 : 53)}`, u <= v ? a : '#5a6650', i % 5 ? 1.2 : 2.2) }) + stroke(`M${P(v, 22)}L${P(v, 66)}`, b, 3.2) + dot(w / 2, 84, 10, c) + dot(w / 2, 84, 4.5, a) +
      each(12, i => path(`M${12 + i * 12.6} 104h9l-3 14h-9Z`, i < 8 + 1.6 * sin(t) ? a : c)) 
  },

  shapes: ({ t, bg, a, b, c, d, e }) => {
    const ink = '#17161c', up = 46 * swell(t)
    return path(`M0 0H59A59 59 0 0 1 0 59Z`, b) + path('M118 0V59A59 59 0 0 1 59 0Z', c, op(1)) + `<g transform="rotate(${n(90 * ease(Math.min(1, Math.max(0, (t - 0.55) * 4))))} 29.500 88.500)">` + path('M0 88.500A29.500 29.500 0 0 1 59 88.500Z', d) + path('M59 88.500A29.500 29.500 0 0 1 0 88.500Z', e) + '</g>' +
      round(64, 63, 49, 145, 24.5, a) + line(88.5, 86, 88.5, 184, ink, 3) + each(5, i => line(83, 100 + i * 17, 94, 100 + i * 17, ink, 2)) + stroke('M79 92L88.500 81L98 92', ink, 3.4) + `<circle cx="88.500" cy="${n(182 - up)}" r="11" fill="${a}" stroke="${ink}" stroke-width="5"/>` +
      dot(29.5, 147, 28, c) + dot(29.5, 147, 11 + 3 * sin(t), bg) + path('M0 212L29.500 180V212Z', d) + path('M29.500 212V180L59 212Z', b) + path('M29.500 180H59V212Z', e, op(1))
  },

  pinwheel: ({ t, w, a, b }) => at(w / 2, w / 2, t * 45, 1, each(8, i => at(0, 0, i * 45, 1, path('M-7-14L8-14L15-42L0-47Z', i % 2 ? b : a)))) + dot(w / 2, w / 2, 7, b),

  flare: ({ t, w, h, bg, a, b, c }) => `<defs>${glow('g', a, 0.55)}${grad('s', [[0, '#ffffff'], [0.4, a], [1, b]], 1, 1)}</defs>` + oval(75, 72, 78, 74, 'url(#g)', op(0.7 + 0.3 * swell(t))) + `<ellipse cx="75" cy="74" rx="66" ry="22" fill="none" stroke="${c}" stroke-width="1.500" transform="rotate(-24 75 74)"/>` +
    at(75, 74, -24, 1, dot(66 * cos(t + 0.4), 22 * sin(t + 0.4), 5, '#ffffff')) + at(75, 74, 5 * sin(t), 1, star4(0, 0, 54 + 3 * sin(t), 'url(#s)') + star4(0, 0, 22, '#ffffff', op(0.6))) + star4(126, 28, 13 * (0.6 + 0.4 * swell(t + 0.2)), a) + star4(24, 122, 10 * (0.5 + 0.5 * swell(t + 0.6)), '#ffffff') + dot(130, 116, 3, a),

  sunroof: ({ t, w, h, bg, a, b, c, d }) => {
    const shine = -40 + 190 * (t)
    return `<defs>${grad('sky', [[0, bg], [1, '#bfeaff']], 0, 1)}${glow('sun', '#fff3b0', 0.95)}${grad('grass', [[0, c], [1, '#2f7d32']], 0, 1)}${grad('win', [[0, '#d9f3ff'], [1, '#4f8fb0']], 1, 1)}${clip('pv', path('M44 101L96 78L150 85L102 109Z'))}</defs>` + rect(0, 0, w, h, 'url(#sky)') + oval(146, 54, 62 + 5 * sin(t), 62 + 5 * sin(t), 'url(#sun)') + dot(146, 54, 17, b) +
      each(12, i => at(146, 54, i * 30 + t * 30, 1, round(-1.3, -31, 2.6, 8, 1.3, b, op(0.8)))) + [[22, 34, 1], [70, 22, 0.7]].map(([x, y, s], i) => at(x + 5 * sin(t + i / 2), y, 0, s, round(-20, 0, 52, 12, 6, '#ffffff', op(0.9)) + dot(0, 0, 11, '#ffffff', op(0.9)) + dot(14, -2, 8, '#ffffff', op(0.9)))).join('') +
      path('M0 148C40 134 90 146 130 138S180 140 190 134V206H0Z', 'url(#grass)') + rect(40, 112, 128, 46, '#f4f8fb') + rect(40, 112, 74, 46, '#e3ebf1') + path('M22 108L98 74L184 86V96L98 86L22 118Z', '#ffffff') + path('M22 118L98 86V94L22 125Z', '#b9c7d2') + path('M98 86L184 96V103L98 94Z', '#cfdae3') +
      path('M44 101L96 78L150 85L102 109Z', d) + stroke('M57 95.200L114 102.800M70 89.500L127 96.500M83 83.800L139 90.700M62.500 103L114 80.300M81 105.600L132 82.600', '#8fc4ff', 1) + group(path(`M${n(shine)} 60h14l-22 60h-14Z`, '#ffffff', op(0.5)), 'clip-path="url(#pv)"') +
      rect(118, 118, 44, 34, 'url(#win)') + stroke('M133 118V152M148 118V152', '#ffffff', 2) + rect(50, 124, 22, 34, a) + dot(68, 142, 1.6, '#ffffff') + rect(80, 124, 28, 18, 'url(#win)') + stroke('M94 124V142', '#ffffff', 2) + rect(34, 156, 142, 4, '#cfd9e0') +
      path('M44 160H78L66 206H12Z', '#e9eef1') + [[12, 150, 13], [180, 146, 15], [166, 156, 9]].map(([x, y, r]) => dot(x, y, r, '#2f8f46') + dot(x - 3, y - 4, r * 0.6, '#5cbf5f')).join('') + each(9, i => stroke(`M${88 + i * 11} ${182 + 12 * rnd(i)}l${n(2 * sin(t + i / 9))}-6`, '#e6ffd0', 1.4, op(0.6)))
  },

  sneaker: ({ t, w, h, a, b, c }) => {
    const y = -5 * swell(t)
    return `<defs>${grad('u', [[0, '#ffffff'], [1, '#c9ccd2']], 0.4, 1)}${grad('r', [[0, '#ff4a3d'], [1, a]], 0.3, 1)}${glow('g', a, 0.35)}${clip('red', path('M88 24C100 46 104 66 126 80C146 92 158 96 164 104C140 112 108 110 82 104C78 78 78 50 88 24Z'))}</defs>` + oval(118, 80, 116, 78, 'url(#g)') +
      each(6, i => { const u = (rnd(i, 3) + t) % 1; return round(8 - 30 * u, 34 + i * 17, 40 + 20 * rnd(i), 3, 1.5, i % 2 ? '#ffffff' : a, op(0.9 * Math.sin(u * Math.PI))) }) + oval(124, 148, 84 + y * 2, 6, '#000000', op(0.8)) +
      at(0, y, 0, 1, group(path('M44 26C40 44 50 58 44 82C40 98 38 108 42 116C80 122 150 124 208 116C216 110 212 98 200 92C180 84 164 82 146 66C132 54 122 34 116 14C108 8 96 10 90 18C78 30 58 34 44 26Z', 'url(#u)') + path('M88 24C100 46 104 66 126 80C146 92 158 96 164 104C140 112 108 110 82 104C78 78 78 50 88 24Z', 'url(#r)') +
        group(each(13, i => line(60 + i * 9, 120, 78 + i * 9, 20, '#5e0a08', 1.7)), 'clip-path="url(#red)"') + path('M44 26C40 44 50 58 44 82C42 90 40 98 40 104C54 108 66 106 72 98C66 76 68 54 78 26C68 32 54 32 44 26Z', '#17181c') + stroke('M52 44C56 60 56 72 52 92', '#4a4d57', 2) +
        path('M164 90C180 88 204 92 209 106C196 112 176 112 162 108C158 100 160 94 164 90Z', '#17181c') + each(6, i => dot(176 + (i % 3) * 8, 98 + ((i / 3) | 0) * 6, 1.2, '#5a5e69')) +
        each(5, i => stroke(`M${98 + i * 9} ${30 + i * 11.5}L${114 + i * 9.5} ${22 + i * 11.5}`, '#ffffff', 4) + dot(97 + i * 9, 31 + i * 11.5, 2.2, '#17181c')) + path('M112 14C118 4 126 2 130 8C130 22 134 36 140 48L132 54C124 42 118 28 112 14Z', '#eceef1') + stroke('M46 26C40 14 34 12 32 20C32 26 38 30 46 30', a, 4) +
        path('M38 112C80 120 150 122 212 112C218 118 216 130 206 132C150 138 90 138 44 132C36 130 34 120 38 112Z', '#f7f8fa') + path('M40 124C90 132 150 132 214 122C214 128 211 131 206 132C150 138 90 138 44 132C41 130 40 128 40 124Z', a) + round(62, 116, 44, 10, 5, '#17181c') + each(4, i => round(66 + i * 10, 118.500, 6, 5, 2.5, a)), `transform="rotate(${n(-7 + 2.5 * sin(t))} 126 80)"`))
  },

  phones: ({ t, a, b, c, d, bg }) => {
    const go = 0.74 + 0.18 * sin(t), L = 2 * Math.PI * 25, run = [4, 16, 9, 24, 15, 30, 22].map((v, i) => `${10 + i * 12} ${n(150 - v - 2 * sin(t + i / 7))}`).join('L')
    return at(6, 12, 0, 0.9, at(66, 108, 11, 1, round(-52, -108, 104, 212, 17, '#0a1f5c', `transform="translate(4 5)" ${op(0.35)}`) + round(-52, -108, 104, 212, 17, c) + round(-46, -102, 92, 200, 12, '#231d2b') + round(-14, -98, 28, 6, 3, '#0f0c14') +
        `<circle cx="0" cy="-44" r="25" fill="none" stroke="#453b52" stroke-width="7"/><circle cx="0" cy="-44" r="25" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${n(L * go)} ${n(L)}" transform="rotate(-90 0 -44)"/>` + at(0, -44, 0, 1, rect(-6, -7, 4, 14, '#ffffff') + rect(2, -7, 4, 14, '#ffffff')) +
        round(-39, -4, 78, 34, 8, '#352c42') + round(-32, 4, 32, 5, 2.5, '#ffffff') + round(-32, 14, 48, 4, 2, '#8d809e') + dot(26, 13, 7, b) + round(-39, 36, 78, 26, 8, '#352c42') + round(-32, 44, 40, 4, 2, '#ffffff') + round(-32, 52, 24, 3, 1.5, '#8d809e') + dot(26, 49, 7, d) + round(-39, 72, 78, 18, 9, a) + round(-16, 79, 32, 4, 2, '#231d2b')) +
      at(174, 116, 11, 1, round(-50, -106, 100, 204, 17, '#0a1f5c', `transform="translate(4 5)" ${op(0.35)}`) + round(-50, -106, 100, 204, 17, '#231d2b') + round(-44, -100, 88, 192, 12, '#ffffff') + round(-14, -96, 28, 6, 3, '#231d2b') + round(-34, -80, 44, 6, 3, '#231d2b') + round(-34, -69, 28, 4, 2, '#b9b4c4') + round(-37, -56, 74, 54, 10, bg) +
        each(9, i => rect(-28 + i * 7, -22 - (i % 4 ? 0 : 5), 1.8, i % 4 ? 8 : 13, '#ffffff', op(i === 4 ? 1 : 0.55))) + path('M-5-10L0-16L5-10Z', '#ffffff') + round(-14, -47, 28, 11, 3, '#ffffff') + at(-46, -88, 0, 1, stroke(`M${run}`, bg, 3) + dot(58, 135 - 2 * sin(t + 4 / 7), 4.5, d, 'stroke="#ffffff" stroke-width="2"')) + each(5, i => round(-34 + i * 15, 74, 9, 9, 3, i < 3 ? bg : '#e4e1ea'))))
  },

  dunes: ({ t, w, h, bg, a, b, c, d }) => {
    const s = k => 9 * sin(t + k), id = (i, x, y, z) => `<linearGradient id="d${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${x}"/><stop offset="0.6" stop-color="${y}"/><stop offset="1" stop-color="${z}"/></linearGradient>`
    return `<defs>${id(0, b, a, c)}${id(1, a, c, d)}${id(2, b, a, d)}${id(3, c, d, bg)}${id(4, '#ffd08a', b, c)}</defs>` + rect(0, 0, w, h, 'url(#d0)') +
      path(`M0-4C${n(60 + s(0))} 40 ${n(90 + s(0))} 110 60 ${h + 4}H-4V-4Z`, 'url(#d1)') + path(`M${w + 4}-4C${n(130 + s(0.3))} 20 ${n(84 + s(0.3))} 90 ${n(96)} ${h + 4}H${w + 4}Z`, 'url(#d4)') + path(`M${w + 4} 30C${n(150 + s(0.5))} 70 ${n(112 + s(0.5))} 130 124 ${h + 4}H${w + 4}Z`, 'url(#d2)') +
      path(`M-4 70C${n(50 + s(0.2))} 96 ${n(104 + s(0.2))} 150 110 ${h + 4}H-4Z`, 'url(#d1)') + path(`M${w + 4} 104C${n(160 + s(0.7))} 130 ${n(140 + s(0.7))} 180 150 ${h + 4}H${w + 4}Z`, 'url(#d3)') + path(`M-4 142C${n(40 + s(0.4))} 156 ${n(70 + s(0.4))} 196 74 ${h + 4}H-4Z`, 'url(#d3)') +
      stroke(`M${w + 4}-4C${n(130 + s(0.3))} 20 ${n(84 + s(0.3))} 90 96 ${h + 4}`, '#ffe3b8', 1.2, op(0.6)) + stroke(`M-4 70C${n(50 + s(0.2))} 96 ${n(104 + s(0.2))} 150 110 ${h + 4}`, '#ffb27a', 1.2, op(0.5))
  },

  infinity: ({ t, w, h, bg, a, b, c, d }) => {
    const X = w / 2, Y = 46, P = u => { const s = Math.sin(u * 6.2832), k = Math.cos(u * 6.2832), q = 1 + s * s; return [X + 92 * k / q, Y + 74 * s * k / q] }
    const tube = (from, to) => { let out = ''; for (let i = Math.round(from * 160); i < Math.round(to * 160); i++) { const [x1, y1] = P(i / 160), [x2, y2] = P((i + 1.4) / 160), g = (1 + Math.cos((i / 160 - 0.0) * 6.2832)) / 2; out += line(x1, y1, x2, y2, mixed(b, a, g), 21, 'stroke-linecap="round"') } return out }
    return `<defs>${glow('l', b, 0.6)}${glow('r', a, 0.6)}</defs>` + each(3, i => stroke(`M${-20 + i * 60} ${h + 6}C${50 + i * 40} ${40 + i * 14} ${120 + i * 26} ${48 + i * 12} ${200 + i * 20} ${h + 6}`, b, 1.3, op(0.55 - i * 0.12)) + stroke(`M${w + 20 - i * 60} ${h + 6}C${w - 50 - i * 40} ${40 + i * 14} ${w - 120 - i * 26} ${48 + i * 12} ${w - 200 - i * 20} ${h + 6}`, a, 1.3, op(0.55 - i * 0.12))) +
      oval(X - 70, Y, 130, 45, 'url(#l)') + oval(X + 70, Y, 130, 45, 'url(#r)') + tube(0, 1) + tube(0.17, 0.33) +
      each(5, i => { const [x, y] = P(t + i * 0.012); return dot(x, y - 2, 4.6 - i * 0.2, '#ffffff', op(0.35 + i * 0.13)) }) +
      [[150, 26, 5, a], [196, 62, 3, b], [420, 22, 8, b], [464, 58, 4, a], [92, 58, 9, c], [520, 34, 5, c]].map(([x, y, r, color], i) => dot(x, y + 5 * sin(t + i / 6), r, color) + dot(x - r * 0.3, y - r * 0.35 + 5 * sin(t + i / 6), r * 0.3, '#ffffff', op(0.7))).join('')
  },

  daynight: ({ t, w, h, a, b, c }) => {
    const u = t < 0.36 ? 0 : t < 0.5 ? ease((t - 0.36) / 0.14) : t < 0.86 ? 1 : 1 - ease((t - 0.86) / 0.14), x = 32 + (w - 64) * (1 - u), sky = mixed(b, '#26306f', u)
    return `<defs>${clip('t', round(2, 3, w - 4, 58, 29, '#000'))}</defs>` + group(rect(0, 0, w, h, sky) + each(3, i => dot(x, 32, 44 + i * 20, '#ffffff', op(0.12))) + each(9, i => star4(14 + i * 12, 12 + 38 * rnd(i, 3), 3 + 2 * rnd(i), '#ffffff', op(u))) +
      group([[14, 58, 15], [36, 52, 13], [56, 60, 15], [78, 58, 11], [96, 64, 12]].map(([cx, cy, r]) => dot(cx, cy, r, '#ffffff')).join(''), `transform="translate(0 ${n(44 * u)})"`) + group(path('M0 64L22 40L40 56L62 34L92 64Z', '#141b4d'), `transform="translate(60 ${n(44 * (1 - u))})"`) +
      dot(x, 32, 25, mixed(c, '#dfe4f2', u)) + group(dot(x - 8, 26, 5, '#b4bdd6') + dot(x + 8, 38, 7, '#b4bdd6') + dot(x + 7, 20, 3.4, '#b4bdd6'), op(u)), 'clip-path="url(#t)"') + round(2, 3, w - 4, 58, 29, 'none', 'stroke="#ffffff" stroke-width="3"')
  },

  cat: ({ t, bg, a, b }) => {
    const shut = blink(t, 0.4) || blink(t, 0.48), ear = t > 0.7 && t < 0.8 ? 9 : 0, dark = '#5a3300'
    return dot(38, 38, 37, a) + at(38, 41 + sin(t), 3 * sin(t), 1, at(-16, -14, -ear, 1, path('M-7 4L-6-19L11-6Z', b) + path('M-4 0L-3-12L6-4Z', '#ff9db5')) + at(16, -14, ear, 1, path('M7 4L6-19L-11-6Z', b) + path('M4 0L3-12L-6-4Z', '#ff9db5')) + path('M0-21C17-21 25-10 25 3S14 24 0 24S-25 16-25 3S-17-21 0-21Z', b) + stroke('M-4-20V-13M4-20V-13M0-20V-11', '#d98e00', 2.4) +
      oval(0, 11, 11, 8, '#fff3cf') + [-10, 10].map(x => (shut ? stroke(`M${x - 4} 0Q${x} 3.500 ${x + 4} 0`, dark, 2) : oval(x, 0, 4, 5.2, dark) + dot(x + 1.4, -1.8, 1.5, '#ffffff'))).join('') + path('M-3 6H3L0 9.500Z', '#ff7f9f') + stroke('M0 10V12M-6 12Q-3 16 0 12Q3 16 6 12', dark, 1.6) + stroke('M-15 9L-26 7M-15 12L-25 14M15 9L26 7M15 12L25 14', '#d98e00', 1.3))
  },
}

/** `x` turned toward `y` by `u`. */
function mixed(x, y, u) {
  const of = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), to = of(y)
  return '#' + of(x).map((v, i) => Math.round(v + (to[i] - v) * u).toString(16).padStart(2, '0')).join('')
}
