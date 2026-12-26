/**
 * Artwork for the designs that look like a fine business card or the top of a
 * website: foil, metal, pressed paper, glass, and things that turn in space.
 * The same rules as scenes.mjs: `t` loops, and the moment at 0 looks finished.
 */
import { at, dot, each, grad, line, n, op, path, rect, rnd, sin, cos, star4, swell, wrap } from './scenes.mjs'

/** [frames, ms, colours, and a scale of its own where twice the size would be too heavy] */
export const PACE = {
  hologem: [10, 220, 32, 1.7], titanium: [18, 130, 32], pressed: [12, 180, 16], foilcard: [20, 160, 32], clearcard: [16, 190, 24],
  waterdrop: [20, 160, 40], earth: [30, 200, 16, 1.4], layers: [14, 200, 16], scrapbook: [8, 170, 20],
}

const group = (html, extra) => `<g ${extra}>${html}</g>`
const round = (x, y, w, h, r, fill, extra = '') => rect(x, y, w, h, fill, `rx="${r}" ${extra}`)
const stroke = (d, color, w, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`)
const clip = (id, shape) => `<clipPath id="${id}">${shape}</clipPath>`
const join = pts => `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}`
/** Foil at one angle to the light. */
const PEARL = [[120, 240, 255], [128, 150, 255], [196, 140, 255], [255, 140, 220], [255, 200, 150], [222, 255, 214]]
const foil = (deg, light = 68) => {
  const u = wrap(deg / 360) * PEARL.length, i = Math.floor(u) % PEARL.length, j = (i + 1) % PEARL.length, k = (light - 68) / 40
  return `rgb(${PEARL[i].map((v, z) => { const m = v + (PEARL[j][z] - v) * (u - Math.floor(u)); return Math.round(k > 0 ? m + (255 - m) * k : m * (1 + k * 1.3)) }).join()})`
}

/* ---- the world, as longitude and latitude ---- */
const LAND = [
  '-168 66 -156 71 -128 70 -110 68 -95 72 -82 68 -87 64 -94 60 -92 57 -82 55 -80 51 -78 57 -77 62 -66 59 -56 52 -66 49 -61 46 -70 43 -74 40 -76 35 -81 31 -80 25 -83 29 -90 30 -97 27 -97 21 -94 18 -90 21 -87 21 -88 16 -83 15 -83 10 -78 9 -80 7 -85 10 -92 14 -97 16 -105 20 -109 25 -115 30 -118 34 -124 40 -124 48 -132 55 -140 60 -150 60 -160 55 -164 60',
  '-72 78 -60 82 -30 83 -20 75 -25 70 -40 65 -44 60 -52 65 -55 70 -60 76', '-90 74 -80 73 -62 66 -70 63 -78 70', '-118 72 -105 73 -103 69 -115 69',
  '-78 8 -72 12 -62 10 -52 5 -50 0 -35 -6 -39 -15 -41 -22 -48 -27 -54 -34 -58 -38 -65 -42 -68 -50 -68 -55 -74 -50 -73 -40 -71 -30 -70 -18 -76 -14 -81 -5 -80 1',
  '-6 36 10 37 11 33 20 32 32 31 35 28 39 18 43 12 51 12 46 3 40 -4 40 -15 35 -20 33 -27 27 -34 18 -34 14 -23 12 -15 13 -6 9 1 9 4 4 6 -8 4 -14 9 -17 15 -17 21 -10 30',
  '-9 37 -9 43 -2 44 -1 47 -5 48 2 51 8 54 9 57 11 54 20 55 24 59 30 60 22 61 25 65 18 61 17 57 13 55 11 59 5 59 5 62 14 68 25 71 40 67 33 66 44 66 55 69 68 69 70 73 80 73 104 78 113 74 130 71 160 70 180 69 178 63 163 60 162 56 157 51 155 58 143 59 135 55 141 52 138 46 130 42 129 36 126 35 125 39 121 40 118 38 122 37 119 34 122 30 117 23 108 21 109 12 105 9 100 13 103 3 99 8 97 17 91 22 87 21 80 15 78 8 73 17 72 21 67 25 57 26 50 30 52 24 59 23 52 16 43 13 35 28 35 36 27 37 26 40 30 41 41 41 37 46 31 46 28 42 23 40 23 37 19 41 13 45 18 40 16 38 9 44 3 43 0 39 -2 37',
  '-5 50 1 51 0 53 -2 56 -3 58 -6 57 -3 54 -5 52', '-10 52 -6 52 -6 55 -9 54', '-24 65 -14 65 -18 63', '130 32 136 34 141 36 142 40 145 44 141 45 140 41 136 37 131 34', '95 5 104 -3 105 -6 98 1', '109 1 117 7 118 1 115 -4 110 -3', '105 -6 114 -8 106 -8', '120 1 124 1 121 -5 119 -3',
  '131 -1 141 -3 150 -10 141 -9 135 -4', '120 18 122 18 126 7 122 10', '114 -22 122 -18 130 -12 136 -12 140 -17 142 -11 146 -19 153 -26 150 -37 144 -38 138 -34 131 -31 124 -34 115 -34', '173 -35 178 -38 174 -41 167 -46 171 -43', '49 -12 50 -16 47 -25 43 -22 45 -16', '80 9 82 7 80 6',
].map(s => { const v = s.split(' ').map(Number), p = v.flatMap((x, i) => (i % 2 ? [] : [[x, v[i + 1]]])); return p.flatMap((q, i) => { const r = p[(i + 1) % p.length], k = Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 5); return Array.from({ length: k }, (_, j) => [q[0] + (r[0] - q[0]) * j / k, q[1] + (r[1] - q[1]) * j / k]) }) })
const RAD = Math.PI / 180, TILT = 20 * RAD
/** A place on a ball of radius 1 turned by `spin` degrees: right, up, toward you. */
const place = ([lon, lat], spin) => { const l = (lon + spin) * RAD, f = lat * RAD, x = Math.cos(f) * Math.sin(l), y = Math.sin(f), z = Math.cos(f) * Math.cos(l); return [x, y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)] }
const CITY = { london: [0, 51.5], york: [-74, 40.7], kathmandu: [85.3, 27.7], tokyo: [139.7, 35.7], sydney: [151, -33.9], paulo: [-46.6, -23.5], cape: [18.4, -33.9], francisco: [-122, 37.8], dubai: [55, 25] }
const ROUTES = [['york', 'london'], ['london', 'kathmandu'], ['kathmandu', 'tokyo'], ['tokyo', 'sydney'], ['paulo', 'york'], ['cape', 'london'], ['francisco', 'tokyo'], ['dubai', 'cape'], ['francisco', 'paulo'], ['dubai', 'sydney']]

export const PREMIUM = {
  /* Facets of foil: each catches another colour as the card is tilted. */
  hologem: ({ t, w, h, bg }) => {
    const cx = 6, cy = 6, s = (w + 40) / cx, r = (h + 40) / cy
    const p = (i, j) => [-10 + i * s + (rnd(i * 7 + j, 2) - 0.5) * s * 0.62, -20 + j * r + (rnd(i * 5 + j * 3, 4) - 0.5) * r * 0.62]
    const facet = (q, k) => {
      const x = (q[0][0] + q[1][0] + q[2][0]) / 3, y = (q[0][1] + q[1][1] + q[2][1]) / 3, edge = 74 + 46 * Math.sin(y / 37) - y * 0.12 + Math.max(0, 84 - y) * 1.5
      if (x < edge - 30 || (x < edge + 34 && rnd(k, 9) < 0.55)) return ''
      const glint = Math.max(0, cos(t + rnd(k, 5))) ** 4
      return path(`${join(q)}Z`, foil(x * 0.9 + y * 0.6 + t * 360 + rnd(k, 1) * 60, 64 + 14 * rnd(k, 3) + 20 * glint), `stroke="${bg}" stroke-width="0.9" stroke-linejoin="round"`)
    }
    return each(cx * cy, k => { const i = k % cx, j = (k / cx) | 0, a = p(i, j), b = p(i + 1, j), c = p(i, j + 1), d = p(i + 1, j + 1); return (i + j) % 2 ? facet([a, b, c], k * 2) + facet([b, d, c], k * 2 + 1) : facet([a, b, d], k * 2) + facet([a, d, c], k * 2 + 1) }) +
      each(5, i => star4([96, 150, 206, 128, 188][i], [40, 96, 58, 178, 206][i], 9 * Math.max(0, cos(t + i * 0.21)) ** 2, '#ffffff'))
  },

  /* Brushed metal with a chip; the light crosses it now and then. */
  titanium: ({ t, w, h, bg, a, b, c, d }) => {
    const u = t < 0.12 ? -1 : (t - 0.12) / 0.7, x = -160 + u * (w + 320), shine = u >= 0 && u <= 1
    return `<defs>${grad('m', [[0, d], [1, bg]], 0, 1)}${grad('g', [[0, '#ffffff', 0], [0.5, '#ffffff', 0.85], [1, '#ffffff', 0]])}${grad('gold', [[0, b], [0.45, '#fff3c9'], [1, c]], 1, 1)}${grad('down', [[0, '#ffffff'], [0.55, '#ffffff'], [1, '#000000']], 0, 1)}<mask id="k">${rect(0, 0, w, h, 'url(#down)')}</mask></defs>` + rect(0, 0, w, h, 'url(#m)') +
      group(each(h / 3, i => line(0, i * 3 + 1, w, i * 3 + 1, i % 2 ? '#ffffff' : a, 0.6, op(0.1 + 0.16 * rnd(i, 3)))) + (shine ? path(`M${n(x)} 0H${n(x + 150)}L${n(x + 100)} ${h}H${n(x - 50)}Z`, 'url(#g)') : ''), 'mask="url(#k)"') +
      round(30, 24, 56, 43, 8, 'url(#gold)', `stroke="${c}" stroke-width="1"`) + stroke('M30 38H50Q54 38 54 42V49Q54 53 50 53H30M86 38H66Q62 38 62 42V49Q62 53 66 53H86M50 24V38M66 24V38M50 53V67M66 53V67', '#8a6420', 1.3) +
      stroke('M102 38q6 7.500 0 15M110 33q10 12.500 0 25M118 28q14 17.500 0 35', a, 2.800)
  },

  /* A mark pressed into thick paper without ink. The light moves, so its edges change. */
  pressed: ({ t, w, bg, a, b, c }) => {
    const m = w / 2, dx = 1.7 * cos(0.12 + 0.1 * sin(t)), dy = 1.7 * sin(0.12 + 0.16 * sin(t))
    const mark = color => dot(m, m, 86, 'none', `stroke="${color}" stroke-width="3.200"`) + dot(m, m, 78, 'none', `stroke="${color}" stroke-width="1.400"`) + each(16, i => at(m, m, i * 22.5, 1, stroke('M0-28C-15-42-13-60 0-72C13-60 15-42 0-28Z', color, 2.200) + stroke('M0-38V-58', color, 1.600)))
    const star = color => at(m, m, 0, 1, path(`M${Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 9 : 23; return `${n(r * cos(i / 16))} ${n(r * sin(i / 16))}` }).join('L')}Z`, color))
    return group(mark(b), `transform="translate(${n(dx)} ${n(dy)})"`) + group(mark('#ffffff'), `transform="translate(${n(-dx)} ${n(-dy)})"`) + mark(c) + group(star(b), `transform="translate(${n(-dx)} ${n(-dy)})"`) + group(star('#ffffff'), `transform="translate(${n(dx)} ${n(dy)})"`) + star(a)
  },

  /* A rare card that turns over, foil side and back. */
  foilcard: ({ t, w, h, bg, a, b, c, d }) => {
    const turn = cos(t), front = turn >= 0, s = Math.max(0.03, Math.abs(turn)), W = 112, H = 160, m = [w / 2, h / 2 + 3 * sin(t)]
    const facets = each(40, k => { const i = k % 5, j = (k / 5) | 0, x = -W / 2 + i * W / 5, y = -H / 2 + j * H / 8, hue = i * 34 + j * 26 + t * 360, u = (i + j) % 2; return path(`M${n(x)} ${n(y)}h${W / 5}${u ? `l${-W / 5} ${H / 8}` : `v${H / 8}`}Z`, foil(hue + 24, 72)) + path(u ? `M${n(x + W / 5)} ${n(y)}v${H / 8}h${-W / 5}Z` : `M${n(x)} ${n(y)}v${H / 8}h${W / 5}Z`, foil(hue + 90, 62)) })
    const face = rect(-W / 2, -H / 2, W, H, a) + facets + round(-W / 2 + 9, -H / 2 + 9, W - 18, H - 18, 7, bg) + each(16, i => at(0, -8, i * 22.5, 1, path('M-3.500-14L0-46L3.500-14Z', i % 2 ? b : a))) + dot(0, -8, 25, bg) + dot(0, -8, 21, a) + path('M5-24L-11-4H-2L-6 10L11-11H1Z', bg) + each(5, i => star4(-28 + i * 14, 54, 6.500, a))
    const back = rect(-W / 2, -H / 2, W, H, b) + round(-W / 2 + 7, -H / 2 + 7, W - 14, H - 14, 7, d) + each(5, i => path(`M0 ${-60 + i * 11}L${42 - i * 8} 0L0 ${60 - i * 11}L${-42 + i * 8} 0Z`, i % 2 ? d : [a, c, b][i / 2]))
    return `<defs>${clip('card', round(-W / 2, -H / 2, W, H, 11, '#ffffff'))}</defs>` + `<ellipse cx="${n(m[0])}" cy="${h - 9}" rx="${n(16 + 34 * s)}" ry="5" fill="#000000" opacity="0.35"/>` + `<g transform="translate(${n(m[0])} ${n(m[1] - 4)}) skewY(${n(6 * sin(t) * (front ? 1 : -1))}) scale(${n(s)} 1)">${group(front ? face : back, 'clip-path="url(#card)"')}</g>` +
      each(6, i => star4([16, w - 14, 22, w - 20, 34, w - 32][i], [44, 30, 128, 150, 186, 92][i], 8 * Math.max(0, cos(t + i / 6)) ** 2, i % 2 ? c : a))
  },

  /* Clear plastic: bold shapes drift behind it, a little paler where the card covers them. */
  clearcard: ({ t, w, h, bg, a, b, c, d }) => {
    const x = 148 + 11 * sin(t), y = 82 + 8 * cos(t), u = 78 - 10 * sin(t), v = 146 + 7 * sin(t + 0.2)
    return `<defs>${clip('one', dot(x, y, 58, '#ffffff'))}${clip('all', dot(x, y, 58, '#ffffff') + dot(u, v, 42, '#ffffff') + dot(176, 164, 20, '#ffffff'))}</defs>` + dot(x, y, 58, a) + dot(u, v, 42, b) + group(dot(u, v, 42, d), 'clip-path="url(#one)"') + dot(176 - 5 * sin(t), 164 + 5 * cos(t), 20, c) +
      group(path(`M${n(60 + 30 * sin(t))} 0h46L${n(20 + 30 * sin(t))} ${h}h-46ZM${n(130 + 30 * sin(t))} 0h12L${n(56 + 30 * sin(t))} ${h}h-12Z`, '#ffffff', op(0.3)), 'clip-path="url(#all)"') +
      round(w - 66, 12, 48, 13, 6.500, b, 'stroke="#ffffff" stroke-width="2.200"')
  },

  /* A drop of glass over a wallpaper: what lies under it looks larger. */
  waterdrop: ({ t, w, h, bg, a, b, c, d, e }) => {
    const tones = [a, b, c, d, e], bands = each(6, i => { const y = -8 + i * 37, m = 12 * sin(t + i * 0.13); return path(`M-90 ${n(y + 40)}C${n(w * 0.2)} ${n(y - 34 + m)} ${n(w * 0.55)} ${n(y + 78 - m)} ${w + 90} ${n(y - 16 + m)}V${h + 120}H-90Z`, i === 5 ? bg : tones[i]) })
    const x = w / 2 + 44 * sin(t), y = 84 + 26 * sin(t * 2), r = 46
    return `<defs><g id="wall">${rect(-90, -90, w + 180, h + 180, bg)}${bands}</g>${clip('drop', dot(x, y, r, '#ffffff'))}</defs><use href="#wall"/>` + dot(x, y + 5, r + 2, '#000000', op(0.16)) +
      group(`<g transform="translate(${n(x)} ${n(y)}) scale(1.7) rotate(8) translate(${n(-x)} ${n(-y)})"><use href="#wall"/></g>` + dot(x, y, r, '#ffffff', op(0.14)), 'clip-path="url(#drop)"') + dot(x, y, r - 1, 'none', `stroke="#ffffff" stroke-width="2.400" ${op(0.95)}`) + stroke(`M${n(x - 31)} ${n(y - 16)}A35 35 0 0 1 ${n(x - 9)} ${n(y - 34)}`, '#ffffff', 5) + stroke(`M${n(x + 33)} ${n(y + 14)}A36 36 0 0 1 ${n(x + 20)} ${n(y + 30)}`, '#ffffff', 3, op(0.8)) +
      round(14, h - 52, w - 28, 38, 14, '#ffffff', op(0.38)) + round(14, h - 52, w - 28, 38, 14, 'none', `stroke="#ffffff" stroke-width="1.500"`) + each(4, i => { const q = 24 + i * (w - 48 - 24) / 3; return round(q, h - 45, 24, 24, 7, '#ffffff') + [path(`M${q + 6} ${h - 38}h12v10h-12Z`, a), dot(q + 12, h - 33, 6, b), star4(q + 12, h - 33, 8, c), stroke(`M${q + 7} ${h - 33}l4 4 7-8`, bg, 3)][i] })
  },

  /* The Earth, with its own continents, turning on a tilted axis while messages cross it. */
  earth: ({ t, w, h, bg, a, b, c, d, e }) => {
    const R = Math.min(w, h) / 2 - 21, x = w / 2, y = h / 2, spin = t * 360 - 45, on = v => [x + v[0] * R, y - v[1] * R]
    const land = LAND.map(p => { const v = p.map(q => place(q, spin)); if (v.every(q => q[2] <= 0)) return ''; return `${join(v.map(q => { if (q[2] >= 0) return on(q); const k = Math.hypot(q[0], q[1]) || 1; return on([q[0] / k, q[1] / k]) }))}Z` }).join('')
    const arcs = ROUTES.map(([from, to], i) => {
      const p = place(CITY[from], spin), q = place(CITY[to], spin), far = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])))
      const pts = Array.from({ length: 33 }, (_, j) => { const u = j / 32, k = [Math.sin((1 - u) * far) / Math.sin(far), Math.sin(u * far) / Math.sin(far)], up = 1 + 0.13 * Math.min(far, 1.1) * Math.sin(u * Math.PI); return [0, 1, 2].map(z => (p[z] * k[0] + q[z] * k[1]) * up) })
      const seen = v => v[2] > 0.02 || Math.hypot(v[0], v[1]) > 1, run = list => { let out = '', open = false; for (const v of list) { if (seen(v)) { const z = on(v); out += `${open ? 'L' : 'M'}${n(z[0])} ${n(z[1])}`; open = true } else open = false } return out }
      const color = [d, e, c][i % 3], head = Math.floor(wrap(t * 3 + i * 0.29) * 40), whole = run(pts), hot = run(pts.slice(Math.max(0, head - 10), head)), tip = pts[Math.min(32, Math.max(0, head - 1))]
      return (whole && stroke(whole, color, 1.500, op(0.5))) + (hot && stroke(hot, color, 3)) + (head > 0 && head < 34 && seen(tip) ? dot(...on(tip), 3.400, '#ffffff') : '')
    }).join('')
    const pins = Object.values(CITY).map(q => place(q, spin)).filter(v => v[2] > 0.08).map(v => dot(...on(v), 3, '#ffffff') + dot(...on(v), 6, 'none', `stroke="#ffffff" stroke-width="1.200" ${op(0.7)}`)).join('')
    return `<defs>${clip('ball', dot(x, y, R, '#ffffff'))}</defs>` +
      dot(x, y, R + 10, a, op(0.14)) + dot(x, y, R + 5, a, op(0.24)) + dot(x, y, R, b, bg === '#000000' ? op(0.28) : '') + path(land, c) + group([[0.2, 1.12, 0.3], [0.34, 1.12, 0.32]].map(([off, size, dark]) => path(`M${x - 2 * R} ${y - 2 * R}h${4 * R}v${4 * R}h${-4 * R}ZM${n(x - R * off - R * size)} ${n(y - R * off)}a${n(R * size)} ${n(R * size)} 0 1 0 ${n(2 * R * size)} 0a${n(R * size)} ${n(R * size)} 0 1 0 ${n(-2 * R * size)} 0Z`, bg, `fill-rule="evenodd" ${op(dark)}`)).join(''), 'clip-path="url(#ball)"') + dot(x, y, R, 'none', `stroke="${a}" stroke-width="1.800"`) + arcs + pins
  },

  /* A page taken apart: its layers float above each other, close, and part again. */
  layers: ({ t, w, h, a, b, c, d, e }) => {
    const s = 112, gap = 35 - 21 * swell(t), base = 226 - s
    const plate = (k, fill, edge, inside) => { const y = base - k * gap + 1.5 * sin(t + k * 0.2), q = s * 0.866; return path(`M${n(w / 2 - q)} ${n(y + s / 2)}L${w / 2} ${n(y + s)}L${n(w / 2 + q)} ${n(y + s / 2)}v6L${w / 2} ${n(y + s + 6)}L${n(w / 2 - q)} ${n(y + s / 2 + 6)}Z`, edge) + `<g transform="matrix(0.866 0.5 -0.866 0.5 ${w / 2} ${n(y)})">${rect(0, 0, s, s, fill)}${inside}</g>` }
    return each(3, i => { const q = [[-97, 56], [97, 56], [0, 112]][i]; return line(w / 2 + q[0], base + q[1], w / 2 + q[0], base + q[1] - 3 * gap, a, 1.2, `stroke-dasharray="3 4" ${op(0.55)}`) }) +
      plate(0, a, '#120d33', each(6, i => line(10 + i * 18.400, 8, 10 + i * 18.400, 104, b, 1, op(0.6)) + line(8, 10 + i * 18.400, 104, 10 + i * 18.400, b, 1, op(0.6)))) +
      plate(1, b, a, round(10, 10, 92, 12, 4, '#ffffff', op(0.35)) + each(3, i => round(10 + i * 32, 32, 28, 70, 5, '#ffffff', op(0.22)))) +
      plate(2, c, a, round(10, 10, 58, 44, 6, e) + dot(28, 28, 9, '#ffffff') + path('M14 52L34 34L46 44L54 38L66 52Z', a) + each(3, i => round(76, 12 + i * 14, i === 2 ? 18 : 28, 6, 3, '#ffffff')) + round(10, 64, 92, 38, 6, '#ffffff', op(0.3))) +
      plate(3, '#ffffff', d, round(8, 8, 96, 14, 5, d) + each(3, i => dot(17 + i * 10, 15, 3, [c, e, b][i])) + round(12, 34, 52, 11, 4, a) + round(12, 52, 74, 6, 3, d) + round(12, 63, 60, 6, 3, d) + round(12, 80, 40, 18, 9, c) + path('M74 66L98 78L87 82L82 94Z', a))
  },

  /* A page from a scrapbook: torn paper, tape and marker lines that quiver as if drawn again each time. */
  scrapbook: ({ t, w, h, bg, a, b, c, d, e }) => {
    const k = Math.floor(t * 8) % 4, wob = 4 * sin(t)
    const torn = (x, y, W, H, fill, seed) => { const p = []; for (let i = 0; i <= 14; i++) p.push([x + W * i / 14, y + 5 * rnd(i, seed)]); for (let i = 1; i <= 14; i++) p.push([x + W + 4 * rnd(i, seed + 1), y + H * i / 14]); for (let i = 1; i <= 14; i++) p.push([x + W - W * i / 14, y + H + 5 * rnd(i, seed + 2)]); for (let i = 1; i < 14; i++) p.push([x + 4 * rnd(i, seed + 3), y + H - H * i / 14]); return path(`${join(p)}Z`, fill) }
    const drawnBy = `filter="url(#m)"`
    return `<defs><filter id="m" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.035" numOctaves="1" seed="${k + 2}"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>` +
      at(92, 112, 5, 1, torn(-62, -66, 124, 142, '#ffffff', 3) + torn(-56, -60, 112, 128, b, 11) + each(6, i => each(7, j => dot(-46 + i * 18 + (j % 2) * 9, -48 + j * 17, 2, '#ffffff', op(0.45))))) +
      at(92, 104, wob, 1, each(9, i => at(0, 0, i * 40, 1, `<ellipse cx="0" cy="-32" rx="13" ry="20" fill="#ffffff"/>`)) + each(9, i => at(0, 0, i * 40, 1, `<ellipse cx="0" cy="-31" rx="9.500" ry="16" fill="${c}"/>`)) + dot(0, 0, 18, d) + dot(-6, -3, 2.200, a) + dot(6, -3, 2.200, a) + stroke('M-7 4Q0 11 7 4', a, 2.200)) +
      at(70, 40, -14, 1, path('M-30-9L-27-6L-30-3L-27 0L-30 3L-27 6L-30 9H30L27 6L30 3L27 0L30-3L27-6L30-9Z', d, op(0.92)) + each(6, i => line(-20 + i * 8, -9, -24 + i * 8, 9, '#ffffff', 2, op(0.6)))) +
      group(stroke('M150 34L156 50L172 51L160 62L164 78L150 69L136 78L140 62L128 51L144 50Z', a, 3) + stroke('M118 58C116 28 150 14 170 28S184 82 156 92S116 84 118 58', e, 3.200) + stroke('M20 196C44 176 64 208 84 190S122 178 134 192S160 200 176 184', e, 3.500) + stroke('M34 150C18 156 10 146 14 132M7 140L14 131L23 138', a, 3) + each(3, i => stroke(`M${150 + i * 10} ${150 - i * 4}l8-12`, a, 3)), drawnBy) +
      at(148, 172, 10 - wob * 1.5, 1, path('M0 17C-32-3-18-24 0-10C18-24 32-3 0 17Z', '#ffffff') + path('M0 12C-24-4-14-19 0-6C14-19 24-4 0 12Z', e))
  },
}
