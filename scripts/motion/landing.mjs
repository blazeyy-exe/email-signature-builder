/**
 * Artwork for designs that look like the top of a good website. The same rules
 * as scenes.mjs: `t` loops, and the moment at 0 looks finished.
 */
import { at, cos, dot, each, ease, grad, line, n, op, path, rect, sin, star4, swell, wrap } from './scenes.mjs'

/** [frames, ms, colours, and a scale of its own where needed] */
export const PACE = {
  lightbars: [16, 150, 32, 1.5], taffy: [18, 150, 24, 1.5], tipoff: [16, 100, 32, 1.5], keepup: [20, 80, 32], onair: [16, 110, 32], ribbons: [14, 160, 12, 1], milestones: [30, 110, 32], screens: [36, 110, 24, 1.5], voxels: [20, 120, 24, 1.7], ringing: [24, 90, 48], labbot: [30, 130, 40, 1.7],
}

const PLAIN = '#000000'
const group = (html, extra) => `<g ${extra}>${html}</g>`
const round = (x, y, w, h, r, fill, extra = '') => rect(x, y, w, h, fill, `rx="${n(r)}" ${extra}`)
const stroke = (d, color, w, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`)
const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`
const poly = (pts, fill, extra = '') => path(`M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}Z`, fill, extra)
const ball = (id, light, mid, dark) => `<radialGradient id="${id}" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="${light}"/><stop offset="0.45" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`
/** Two joints from A to B with arms of length `l`, bent to one side. */
const limb = (A, B, l, side, color, w) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, k = Math.sqrt(Math.max(0, l * l - Math.min(d, 2 * l) ** 2 / 4))
  return stroke(`M${n(A[0])} ${n(A[1])}L${n((A[0] + B[0]) / 2 + side * dy / d * k)} ${n((A[1] + B[1]) / 2 - side * dx / d * k)}L${n(B[0])} ${n(B[1])}`, color, w)
}

export const LANDING = {
  /* Panes of red light lean across the dark, brightest where they overlap, with thin cold slivers behind. */
  lightbars: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, bars = [[-78, 122, 22, 0.1], [-51, 186, 34, 0], [-11, 214, 34, 0.3], [29, 176, 32, 0.55], [66, 110, 20, 0.8]]
    const slivers = [[-94, 150, 4, 0.1, e], [-108, 130, 2.500, 0.45, a], [-122, 100, 5, 0.7, e], [-136, 60, 3, 0.3, a]]
    return `<defs>${grad('hot', [[0, bg], [0.22, c], [0.55, a], [0.93, a], [1, b]])}${grad('ghost', [[0, bg], [1, d]])}${grad('cold', [[0, bg], [0.8, e], [1, bg]])}${grad('thin', [[0, bg], [0.8, a], [1, bg]])}</defs>` + at(w / 2 - 6, h / 2 + 8, 45, 1.080,
      slivers.map(([y, l, k, q, col]) => rect(-l / 2 + 18 * sin(t + q), y, l, k, col === a ? 'url(#thin)' : 'url(#cold)')).join('') +
      bars.map(([y, l, k, q]) => { const x = -l / 2 + 15 * sin(t + q); return (plain ? '' : rect(x + 26, y - 7, l - 12, k, 'url(#ghost)')) + rect(x, y, l, k, 'url(#hot)') + rect(x + l * 0.5, y, l * 0.5, 1.600, b, op(0.85)) + rect(x + l - 2.500, y, 2.500, k, plain ? a : '#ffd9d2') }).join(''))
  },

  /* A fat ribbon of blue taffy, and three stickers that have opinions. */
  taffy: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, s = 5 * sin(t), D = `M${w + 34} ${58 + s}C${w - 60} ${28 + s} 92 ${22 - s} 62 ${78}C34 ${136 + s} 208 ${88 - s} 208 ${152}C208 ${208 + s} 110 ${206 - s} 46 ${204 + s}`
    const edge = plain ? '#000000' : '#ffffff', ink = plain ? '#000000' : e, look = 3 * sin(t), blink = t > 0.55 && t < 0.62
    const eye = x => dot(x, -5, 8, '#ffffff', `stroke="${ink}" stroke-width="2"`) + (blink ? line(x - 7, -5, x + 7, -5, ink, 3) : dot(x + look, -4, 4, ink))
    return stroke(D, b, 62) + stroke(D, a, 53) + group(stroke(D, c, 9, `stroke-dasharray="34 22 8 36" stroke-dashoffset="${n(-100 * t)}"`), 'transform="translate(-9 -13)"') + group(stroke(D, b, 5, `stroke-dasharray="3 27" stroke-dashoffset="${n(-30 * t * 2)}"`), 'transform="translate(10 13)"') +
      at(70, 140 - 7 * swell(t * 2), -8 + 6 * sin(t), 1, dot(0, 0, 37, edge) + dot(3, 4, 32, ink) + dot(0, 0, 32, d, `stroke="${ink}" stroke-width="2.500"`) + dot(0, 0, 25, 'none', `stroke="${ink}" stroke-width="1.500" ${op(0.35)}`) + eye(-9) + eye(9) + stroke('M-8 12Q0 19 8 12', ink, 2.500)) +
      at(206, 78 + 6 * sin(t + 0.3), 10 + 5 * sin(t + 0.2), 1, round(-37, -26, 74, 52, 9, edge) + round(-32, -21, 64, 42, 6, '#ffffff', `stroke="${ink}" stroke-width="2.500"`) + stroke('M-30-18L0 6L30-18', ink, 2.500) + dot(0, 5, 9, '#ff5a36', `stroke="${ink}" stroke-width="2"`)) +
      at(212, 196, 12 * sin(t + 0.6), 1 + 0.06 * sin(t * 2), path('M0-27L8-9L27-7L13 6L17 25L0 15L-17 25L-13 6L-27-7L-8-9Z', edge, `stroke="${edge}" stroke-width="9" stroke-linejoin="round"`) + path('M0-27L8-9L27-7L13 6L17 25L0 15L-17 25L-13 6L-27-7L-8-9Z', '#ff8fd0', `stroke="${ink}" stroke-width="2.500" stroke-linejoin="round"`))
  },

  /* A basketball seen from above the court, with the sun low. Its shadow runs ahead when it bounces. */
  tipoff: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, up = Math.sin(Math.PI * wrap(t)), R = 68 + 7 * up, x = w / 2 + 22 + 6 * up, y = h / 2 - 2 - 26 * up, ink = plain ? '#000000' : b
    const seam = q => stroke(q, ink, 3.600)
    return `<defs>${ball('skin', plain ? '#ffffff' : '#ff9a4d', a, plain ? '#d0d0d0' : e)}<clipPath id="disc"><circle r="${n(R)}"/></clipPath></defs>` +
      `<clipPath id="court">${dot(w / 2, h / 2, 126, '#fff')}</clipPath>` + group((plain ? '' : rect(0, 0, w, h, '#1d86a3')) + poly([[-10, h - 26], [w + 10, 34], [w + 10, 80], [-10, h + 20]], c) + poly([[-10, h - 44], [w + 10, 16], [w + 10, 22], [-10, h - 38]], plain ? c : '#ffffff', op(0.85)), 'clip-path="url(#court)"') + dot(w / 2, h / 2, 126, 'none', `stroke="${plain ? c : '#ffffff'}" stroke-width="3" ${op(0.85)}`) +
      (plain ? '' : at(x - 30 - 50 * up, y + 34 + 52 * up, -38, 1, oval(0, 0, R * (1.12 - 0.12 * up), R * (0.86 - 0.1 * up), d))) +
      (plain ? dot(x, y, R + 5, bg) : '') + `<g transform="translate(${n(x)} ${n(y)})">${dot(0, 0, R, 'url(#skin)')}<g clip-path="url(#disc)"><g transform="rotate(${n(-24 + 360 * t)}) scale(${n(R / 74)})">` +
      seam('M-80 0H80') + seam('M0-80V80') + seam('M-52-70C-14-34-14 34-52 70') + seam('M52-70C14-34 14 34 52 70') + `</g></g>${dot(0, 0, R - 1.500, 'none', `stroke="${ink}" stroke-width="1.500" ${op(0.35)}`)}${oval(-R * 0.38, -R * 0.46, 17, 9, '#ffffff', `transform="rotate(-38 ${n(-R * 0.38)} ${n(-R * 0.46)})" ${op(plain ? 0 : 0.3)}`)}</g>`
  },

  /* Keeping a ball in the air: up off the boot, and down again. */
  keepup: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, fly = Math.sin(Math.PI * wrap(t)), hit = Math.max(0, cos(t)) ** 3, m = w / 2 - 14, floor = h - 12, sock = plain ? '#f0f0f0' : a
    const hip = [m, floor - 88 + 3 * hit], neck = [m - 4 - 5 * hit, hip[1] - 60], still = [m - 10, floor - 6], boot = [m + 34 + 14 * hit, floor - 16 - 30 * hit]
    const bx = m + 56, by = floor - 58 - 118 * fly, hand = s => [neck[0] + s * (46 + 4 * hit), neck[1] + 34 - 16 * hit + 5 * sin(t + (s > 0 ? 0.2 : 0))]
    const leg = (to, side, shift) => { const A = [hip[0] + shift, hip[1] + 8], dx = to[0] - A[0], dy = to[1] - A[1], q = Math.hypot(dx, dy) || 1, k = Math.sqrt(Math.max(0, 44 * 44 - Math.min(q, 88) ** 2 / 4)), K = [(A[0] + to[0]) / 2 + side * dy / q * k, (A[1] + to[1]) / 2 - side * dx / q * k]; return stroke(`M${n(K[0])} ${n(K[1])}L${n(to[0])} ${n(to[1])}`, sock, 14) + stroke(`M${n(A[0])} ${n(A[1])}L${n(K[0])} ${n(K[1])}`, b, 15) + stroke(`M${n(A[0])} ${n(A[1])}L${n(A[0] + (K[0] - A[0]) * 0.62)} ${n(A[1] + (K[1] - A[1]) * 0.62)}`, a, 21) }
    const shoe = ([x, y], deg) => at(x, y, deg, 1, path('M-9-8H6C9-2 20-2 23 4C24 8 22 9 18 9H-9Z', c) + rect(-9, 7, 31, 3, d))
    return oval(m + 14, floor + 5, 62 - 10 * fly, 4.500, e) + limb([neck[0] - 15, neck[1] + 12], hand(-1), 27, -1, b, 11) + leg(still, 1, -7) + shoe(still, 0) + leg(boot, 1, 8) + shoe(boot, -18 - 16 * hit) +
      path(`M${n(neck[0] - 25)} ${n(neck[1] + 6)}Q${n(neck[0])} ${n(neck[1] - 6)} ${n(neck[0] + 25)} ${n(neck[1] + 6)}L${n(hip[0] + 19)} ${n(hip[1] + 6)}H${n(hip[0] - 19)}Z`, a, `stroke="${a}" stroke-width="5" stroke-linejoin="round"`) + stroke(`M${n(neck[0] - 20)} ${n(neck[1] + 8)}L${n(hip[0] - 17)} ${n(hip[1] - 2)}`, plain ? c : '#ffffff', 3) + stroke(`M${n(neck[0] + 20)} ${n(neck[1] + 8)}L${n(hip[0] + 17)} ${n(hip[1] - 2)}`, plain ? c : '#ffffff', 3) +
      stroke(`M${n(neck[0] - 19)} ${n(neck[1] + 10)}L${n(neck[0] - 29)} ${n(neck[1] + 22)}M${n(neck[0] + 19)} ${n(neck[1] + 10)}L${n(neck[0] + 29)} ${n(neck[1] + 22)}`, a, 16) + limb([neck[0] + 19, neck[1] + 14], hand(1), 25, 1, b, 10) +
      stroke(`M${n(neck[0])} ${n(neck[1])}V${n(neck[1] - 10)}`, b, 12) + at(neck[0] + 2, neck[1] - 25, 8 - 14 * fly, 1, oval(0, 0, 14, 17, b) + path('M-15-2C-18-20-6-25 4-23C14-23 18-14 14-6C8-12-2-13-8-10L-10 2Z', c)) +
      at(bx, by, 360 * t, 1, dot(0, 0, 16, '#ffffff', `stroke="${plain ? '#000000' : c}" stroke-width="2.500"`) + path('M0-6.500L6.200-2L3.800 5.300H-3.800L-6.200-2Z', plain ? '#000000' : c) + each(5, i => { const q = i / 5 - 0.25; return line(6 * cos(q), 6 * sin(q), 11.500 * cos(q), 11.500 * sin(q), plain ? '#000000' : c, 2) + dot(14 * cos(q), 14 * sin(q), 3, plain ? '#000000' : c) }))
  },

  /* A studio microphone, and the voice going into it. */
  onair: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, m = w / 2, y = h / 2 - 12, bars = [0.35, 0.6, 0.95, 0.5, 0.8, 0.4]
    const wave = s => bars.map((v, i) => { const H = 10 + 56 * v * (0.45 + 0.55 * swell(t * (1 + i % 2) + i * 0.21 + (s > 0 ? 0.3 : 0))); return round(m + s * (58 + i * 10.500) - 3, y - H / 2, 6, H, 3, a) }).join('')
    const lit = 0.35 + 0.65 * swell(t + 0.5)
    return `<defs>${grad('steel', [[0, b], [0.3, c], [0.6, e], [1, b]])}</defs>` + (plain ? '' : dot(m, y, 84, d)) + wave(-1) + wave(1) + stroke(`M${m} ${y + 62}V${h - 30}`, e, 7) + round(m - 34, h - 32, 68, 10, 5, e) +
      stroke(`M${m - 42} ${y + 6}V${y + 14}A42 44 0 0 0 ${m + 42} ${y + 14}V${y + 6}`, plain ? c : e, 6) + round(m - 33, y - 68, 66, 114, 33, plain ? bg : bg, `stroke="${plain ? c : bg}" stroke-width="6"`) + round(m - 30, y - 65, 60, 108, 30, 'url(#steel)') +
      `<clipPath id="head">${round(m - 30, y - 65, 60, 66, 30, '#fff')}</clipPath>` + group(each(9, i => line(m - 40, y - 62 + i * 8, m + 40, y - 62 + i * 8, bg, 2)) + each(9, i => line(m - 32 + i * 8, y - 70, m - 32 + i * 8, y + 2, bg, 2)), 'clip-path="url(#head)"') + rect(m - 31, y + 1, 62, 7, bg) + rect(m - 30, y + 3, 60, 3, a) + dot(m, y + 24, 6, plain ? '#000000' : '#ff4a3a', op(plain ? 1 : lit)) + dot(m, y + 24, 9, 'none', `stroke="${bg}" stroke-width="1.500"`)
  },

  /* Threads of light twist round each other across the page. */
  ribbons: ({ t, w, h, a, b, c, d }) => {
    const K = 11, thread = (i, amp, len, q, turn) => { const u = i / (K - 1) - 0.5; return `M${Array.from({ length: 51 }, (_, k) => { const x = k * w / 50, s = x / w; return `${n(x)} ${n(h / 2 + amp * sin(s * len + t * turn + q) * (0.55 + 0.45 * sin(s * 0.8 + 0.1)) + u * 78 * sin(s * 1.1 + t * turn * 0 + q * 0.7 + 0.12 * sin(t)))}` }).join('L')}` }
    const sheet = (amp, len, q, turn, near, farther) => each(K, i => stroke(thread(i, amp, len, q, turn), i === K - 1 ? c : i > K - 5 ? near : farther, i === K - 1 ? 2.400 : 1.500, op(0.35 + 0.65 * i / K)))
    return sheet(34, 1.3, 0.55, -1, b, d) + sheet(30, 1, 0.1, 1, a, b)
  },

  /* A line that climbs from step to step. A light follows it and wakes each one. */
  milestones: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, Y = x => h - 26 - (h - 58) * ease(x / w) - 9 * sin(x / 230 + 0.05), D = (from, to) => `M${Array.from({ length: Math.max(2, Math.ceil((to - from) / 8) + 1) }, (_, i, all) => { const x = Math.min(to, from + i * 8); return `${n(x)} ${n(Y(x))}` }).join('L')}`
    const head = wrap(t + 0.72) * (w + 160) - 40, stops = [43, 243, 443]
    return `<defs>${grad('under', [[0, d], [1, bg]], 0, 1)}</defs>` + (plain ? '' : path(`${D(0, w)}L${w} ${h}L0 ${h}Z`, 'url(#under)')) + each(plain ? 0 : 11, i => line(i * 60, 0, i * 60, h, b, 1, op(0.22))) + stroke(D(0, w), b, 3) + (head > 10 ? stroke(D(Math.max(0, head - 130), Math.min(w, head)), a, 4) + stroke(D(Math.max(0, Math.min(w, head) - 50), Math.min(w, head)), e, 4.500) : '') + (head < w ? dot(head, Y(head), 6, c) : '') +
      stops.map(x => { const near = Math.max(0, 1 - Math.abs(head - x - 34) / 90), y = Y(x); return dot(x, y, 14 + 12 * near, 'none', `stroke="${a}" stroke-width="2" ${op(near)}`) + dot(x, y, 13, bg) + dot(x, y, 12, near > 0.15 ? a : plain ? bg : d, `stroke="${a}" stroke-width="2"`) + stroke(`M${x - 4.500} ${n(y)}l3.200 3.400 6-6.600`, plain && near > 0.15 ? '#000000' : c, 2.200) }).join('')
  },

  /* Three pages of a portfolio, dealt like cards. */
  screens: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, m = w / 2, y = h / 2 + 4, W = 118, H = 172, edge = plain ? '#ffffff' : '#3a3a3a', ground = plain ? '#000000' : a
    const pages = [
      () => dot(10, 6, 56, 'none', `stroke="${b}" stroke-width="1.500" ${op(0.9)}`) + dot(20, 14, 56, ground) + rect(-46, -62, 62, 9, b) + rect(-46, -48, 78, 9, b) + rect(-46, -32, 40, 3, c) + round(-46, 52, 34, 12, 6, bg === PLAIN ? c : bg) + rect(14, 36, 32, 32, d) + rect(-46, 30, 48, 3, c) + rect(-46, 37, 38, 3, c),
      () => rect(-46, -66, 54, 9, b) + rect(-46, -46, 44, 56, d) + rect(2, -46, 44, 26, e) + rect(2, -16, 44, 26, b) + rect(-46, 14, 44, 26, b) + rect(2, 14, 44, 56, bg === PLAIN ? c : bg) + rect(-46, 44, 44, 26, e),
      () => rect(-46, -66, 92, 54, e) + dot(16, -40, 14, b) + path('M-46-12L-22-38L0-16L14-28L46-12Z', ground, op(0.75)) + rect(-46, -2, 70, 8, b) + rect(-46, 10, 50, 8, b) + each(3, i => round(-46, 28 + i * 15, 92, 10, 3, i === 0 ? d : edge)),
    ]
    const pose = p => { const k = Math.floor(p * 3 + 1e-6), u = ease(Math.max(0, (Math.max(0, p * 3 - k) - 0.62) / 0.38)), P = [[0, 0, 0, 1], [58, 6, 13, 0.86], [-58, 6, -13, 0.86]], A = P[k % 3], B = P[(k + 1) % 3], swing = k % 3 === 1 ? 1 : 0; return { x: A[0] + (B[0] - A[0]) * u, y: A[1] + (B[1] - A[1]) * u - 10 * Math.sin(Math.PI * u) * (1 - swing), r: A[2] + (B[2] - A[2]) * u, s: A[3] + (B[3] - A[3]) * u - 0.05 * Math.sin(Math.PI * u) * swing, z: k % 3 === 0 ? 2 - 2 * u : k % 3 === 2 ? 1 + 2 * u : swing && u > 0 ? 0 : 0.5 } }
    const cards = [0, 1, 2].map(i => ({ i, ...pose(wrap(t + i / 3)) })).sort((p, q) => p.z - q.z)
    const dots = each(12 * 11, i => { const x = (i % 12) * 24 + 4, yy = Math.floor(i / 12) * 24 + 4, k = Math.hypot(x - m, yy - y) / 150; return dot(x, yy, 4.400 * Math.max(0, 1 - Math.abs(k - 0.7) / 0.44) * (0.85 + 0.15 * sin(t * 3 - k)), c) })
    return `<clipPath id="page">${round(-W / 2 + 1, -H / 2 + 1, W - 2, H - 2, 8, '#fff')}</clipPath>` + (plain ? '' : dots) + cards.map(q => at(m + q.x, y + q.y, q.r, q.s, (plain ? '' : round(-W / 2 + 5, -H / 2 + 7, W, H, 10, c)) + round(-W / 2, -H / 2, W, H, 9, ground, `stroke="${edge}" stroke-width="2"`) + dot(-W / 2 + 12, -H / 2 + 9, 2, plain ? c : bg) + dot(-W / 2 + 19, -H / 2 + 9, 2, edge) + group(pages[q.i](), 'clip-path="url(#page)"'))).join('')
  },

  /* A field of green blocks that breathes. */
  voxels: ({ t, w, h, a, b, c, d }) => {
    const N = 5, X = 23, Y = 12.500, m = w / 2, base = h - 40 - (N - 1) * Y * 2, cells = []
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push([i, j])
    cells.sort((p, q) => p[0] + p[1] - q[0] - q[1])
    return cells.map(([i, j]) => {
      const x = m + (i - j) * X, y = base + (i + j) * Y, far = Math.hypot(i - 2, j - 2), H = 22 + (72 - far * 20) * (0.55 + 0.45 * sin(t + 0.25 - far * 0.17)), peak = far < 0.5
      return poly([[x - X, y - H], [x, y + Y - H], [x, y + Y], [x - X, y]], b) + poly([[x + X, y - H], [x, y + Y - H], [x, y + Y], [x + X, y]], d) + poly([[x, y - Y - H], [x + X, y - H], [x, y + Y - H], [x - X, y - H]], peak ? c : a) + stroke(`M${x - X} ${n(y - H)}L${x} ${n(y + Y - H)}L${x + X} ${n(y - H)}`, c, 1.200, op(0.75))
    }).join('') + each(7, i => { const u = wrap(t + i / 7), x = m + [-88, 62, -34, 96, 24, -70, 84][i], s = 7 * (1 - u * 0.5); return rect(x, 150 - u * 140, s, s, i % 2 ? a : c, op(Math.min(1, u * 5, (1 - u) * 4))) })
  },

  /* A phone on a plinth, under one lamp, and it is ringing. */
  ringing: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, m = w / 2, floor = h - 34, rings = t < 0.5, shake = rings ? 2.400 * sin(t * 8) : 0, u = wrap(t * 2)
    const arc = (s, i) => { const v = rings ? Math.max(0, 1 - Math.abs(u * 3 - i)) : 0.12, r = 14 + i * 13; return stroke(`M${n(m + s * (54 + r * 0.55))} ${n(108 - r)}Q${n(m + s * (54 + r * 1.150))} 108 ${n(m + s * (54 + r * 0.55))} ${n(108 + r)}`, a, 4, op(0.18 + 0.82 * v)) }
    return `<defs>${grad('lamp', [[0, a, 0], [0.3, a, 0.34], [1, a, 0.04]], 0, 1)}${grad('case', [[0, d], [0.2, b], [1, e]])}</defs>` + (plain ? '' : poly([[m - 20, 0], [m + 20, 0], [m + 112, floor + 6], [m - 112, floor + 6]], 'url(#lamp)')) +
      oval(m, floor + 6, 108, 19, plain ? c : d) + oval(m, floor + 3, 104, 17, plain ? '#000000' : b) + oval(m, floor + 1, 46, 7, plain ? '#000000' : bg, op(0.7)) + each(3, i => arc(-1, i) + arc(1, i)) +
      `<g transform="rotate(${n(shake)} ${m} ${floor})">` + round(m - 46, 18, 92, floor - 14, 17, plain ? c : 'url(#case)', `stroke="${d}" stroke-width="1.500"`) + round(m - 40, 24, 80, floor - 26, 12, plain ? '#000000' : '#0c0d09') + round(m - 13, 29, 26, 6, 3, b) +
      dot(m, 80, 21 + (rings ? 9 * u : 3), 'none', `stroke="${a}" stroke-width="2" ${op(rings ? 1 - u : 0.35)}`) + dot(m, 80, 20, a) + dot(m, 74, 7, plain ? '#000000' : bg) + path(`M${m - 12} 92Q${m} 78 ${m + 12} 92Q${m} 101 ${m - 12} 92Z`, plain ? '#000000' : bg) + round(m - 24, 114, 48, 6, 3, c) + round(m - 15, 125, 30, 4, 2, d) +
      dot(m - 19, floor - 30, 12, plain ? c : '#ff4b3e') + stroke(`M${m - 25} ${floor - 28}q6-5 12 0`, plain ? '#000000' : '#ffffff', 3.400) + dot(m + 19, floor - 30 - (rings ? 0 : 3 * swell(t * 4)), 12, a) + at(m + 19, floor - 30 - (rings ? 0 : 3 * swell(t * 4)), 0, 1, stroke('M-5-5Q-4 4 5 5', plain ? '#000000' : bg, 3.600)) + '</g>'
  },

  /* A square little machine that looks round the lab. */
  labbot: ({ t, w, h, bg, a, b, c, d, e }) => {
    const plain = bg === PLAIN, m = w / 2 - 6, y = 110, tilt = 3 * (ease((t - 0.08) / 0.12) - ease((t - 0.62) / 0.12)), look = 8 * (ease((t - 0.08) / 0.1) - 2 * ease((t - 0.6) / 0.1) + ease((t - 0.88) / 0.1)), blink = (t > 0.44 && t < 0.5) || (t > 0.54 && t < 0.58), ink = plain ? '#000000' : c, glow = 0.55 + 0.45 * swell(t * 2 + 0.5)
    const eye = x => (blink ? round(x - 8, -2, 16, 4, 2, '#ffffff') : dot(x, 0, 9, '#ffffff') + dot(x + look * 0.35, 1, 3.200, ink))
    return `<defs>${grad('trim', [[0, b], [1, a]], 0.4, 1)}</defs>` + poly([[m - 88, h], [m - 88, h - 46], [m + 74, h - 46], [m + 74, h]], plain ? d : '#d2d2ce') + poly([[m - 88, h - 46], [m - 66, h - 60], [m + 96, h - 60], [m + 74, h - 46]], plain ? c : d) + poly([[m + 74, h - 46], [m + 96, h - 60], [m + 96, h], [m + 74, h]], e) + line(m - 7, h - 46, m - 7, h, plain ? '#000000' : e, 1.500) +
      oval(m + 4, h - 53, 62, 5, plain ? '#000000' : e) + at(m, y, tilt, 1,
        stroke('M-26-74V-90', e, 5) + dot(-26, -94, 7, a, op(plain ? 1 : glow)) + round(-32, -76, 112, 150, 28, plain ? c : e) + round(-22, -70, 96, 136, 24, ink) + each(5, i => line(66, -34 + i * 16, 74, -34 + i * 16, e, 2)) +
        round(-80, -78, 140, 152, 30, d, plain ? 'stroke="#000000" stroke-width="3"' : `stroke="${e}" stroke-width="1.500"`) + round(-68, -66, 116, 128, 22, plain ? '#000000' : 'url(#trim)') + (plain ? round(-68, -66, 116, 128, 22, 'none', 'stroke="#ffffff" stroke-width="7"') : '') + round(-52, -50, 84, 96, 14, d) + round(-47, -45, 74, 86, 11, ink) +
        (plain ? '' : each(3, i => line(-28.500 + i * 18.500, -45, -28.500 + i * 18.500, 41, '#4a4a50', 1)) + each(4, i => line(-47, -28 + i * 17, 27, -28 + i * 17, '#4a4a50', 1))) + at(-10 + look, -6, 0, 1, eye(-16) + eye(16) + stroke('M-7 20Q0 25 7 20', '#ffffff', 3)) +
        dot(70, 6, 13, plain ? '#000000' : e) + dot(73, 6, 11, d, `stroke="${ink}" stroke-width="1"`) + dot(73, 6, 4, a))
  },
}
