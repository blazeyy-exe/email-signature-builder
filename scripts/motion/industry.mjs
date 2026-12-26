/**
 * Artwork for designs made for one line of work: freight, dentists, beauty,
 * cars, gyms, vets and running coaches. The same rules as scenes.mjs: `t`
 * loops, and the moment at 0 looks finished.
 */
import { at, cos, dot, each, ease, grad, line, n, op, path, rect, sin, star4, swell, wrap } from './scenes.mjs'

/** [frames, ms, colours, and a scale of its own where needed] */
export const PACE = {
  bigrig: [24, 110, 24], toothline: [30, 150, 16], scentglass: [20, 190, 32], bodyline: [30, 130, 20], barbell: [20, 150, 12], hound: [16, 150, 20], laps: [36, 190, 16, 1.7],
}

const group = (html, extra) => `<g ${extra}>${html}</g>`
const round = (x, y, w, h, r, fill, extra = '') => rect(x, y, w, h, fill, `rx="${r}" ${extra}`)
const stroke = (d, color, w, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`)
const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`
const join = pts => (pts.length ? `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}` : '')
/** The points along a line of curves, evenly spaced, so a piece of it can be drawn. */
const along = (from, curves) => {
  const raw = [from]
  for (const c of curves) { const p = raw[raw.length - 1], [a, b, d] = c.length === 1 ? [p, c[0], c[0]] : c; for (let i = 1; i <= 30; i++) { const u = i / 30, v = 1 - u; raw.push([0, 1].map(k => v ** 3 * p[k] + 3 * v * v * u * a[k] + 3 * v * u * u * b[k] + u ** 3 * d[k])) } }
  return raw
}
const piece = (pts, from, to) => pts.slice(Math.floor(from * (pts.length - 1)), Math.ceil(to * (pts.length - 1)) + 1)

const TOOTH = along([0, -58], [[[-24, -78], [-78, -82], [-78, -24]], [[-78, 16], [-58, 30], [-51, 74]], [[-46, 100], [-24, 100], [-20, 74]], [[-17, 46], [-10, 34], [0, 34]], [[10, 34], [17, 46], [20, 74]], [[24, 100], [46, 100], [51, 74]], [[58, 30], [78, 16], [78, -24]], [[78, -82], [24, -78], [0, -58]]])
const CAR = along([30, 104], [[[22, 96], [22, 84], [29, 76]], [[44, 69], [62, 68], [80, 63]], [[106, 38], [152, 30], [186, 45]], [[200, 51], [212, 59], [222, 66]], [[252, 68], [282, 76], [289, 90]], [[291, 98], [287, 104], [281, 104]], [[257, 104]], [[257, 72], [207, 72], [207, 104]], [[107, 104]], [[107, 72], [57, 72], [57, 104]], [[30, 104]]])

export const INDUSTRY = {
  /* A truck at sunset. The road and what stands beside it run past underneath. */
  bigrig: ({ t, w, h, bg, a, b, c, d }) => {
    const road = h - 34, x = 292, run = t * 300, bob = 1.2 * sin(t * 6)
    const wheel = q => at(q, road + 3, t * 360 * 4, 1, dot(0, 0, 15, c) + dot(0, 0, 8.500, b) + each(5, i => dot(5 * cos(i / 5), 5 * sin(i / 5), 1.600, c)) + dot(0, 0, 2, c))
    const cactus = (q, s) => at(q, road, 0, s, stroke('M0 0V-44M0-16H-12V-30M0-22H12V-36', c, 8))
    return dot(404, road - 34, 77, a) +
      path(`M0 ${road}L0 ${road - 26}L60 ${road - 26}L78 ${road - 12}L150 ${road - 12}L176 ${road - 38}L236 ${road - 38}L256 ${road - 14}L300 ${road}ZM508 ${road}L530 ${road - 24}L560 ${road - 24}L576 ${road - 40}L600 ${road - 40}V${road}Z`, d, op(0.75)) +
      each(4, i => cactus(-40 + i * 300 - run + 60, 0.9) + cactus(110 + i * 300 - run, 0.6)) +
      rect(0, road, w, 34, c) + each(17, i => rect(i * 60 - run, road + 20, 34, 4, a)) +
      group(round(x, road - 84, 146, 78, 4, b) + rect(x, road - 54, 146, 9, a) + rect(x, road - 45, 146, 9, d) + each(6, i => line(x + 22 + i * 20.500, road - 80, x + 22 + i * 20.500, road - 58, bg, 1.200, op(0.4))) +
        rect(x + 146, road - 14, 10, 6, c) + path(`M${x + 154} ${road - 68}Q${x + 154} ${road - 74} ${x + 160} ${road - 74}H${x + 186}L${x + 200} ${road - 44}L${x + 226} ${road - 38}Q${x + 232} ${road - 36} ${x + 232} ${road - 30}V${road - 6}H${x + 154}Z`, d) + path(`M${x + 164} ${road - 66}H${x + 183}L${x + 193} ${road - 44}H${x + 164}Z`, b) + rect(x + 157, road - 96, 5, 40, c) + round(x + 224, road - 28, 9, 8, 3, a) + rect(x + 4, road - 8, 230, 6, c), `transform="translate(0 ${n(bob)})"`) +
      each(3, i => { const u = wrap(t * 2 + i / 3); return dot(x + 157 - u * 40, road - 100 - u * 6, 3 + u * 5, b, op(0.6 * (1 - u))) }) + [x + 24, x + 58, x + 116, x + 172, x + 210].map(wheel).join('')
  },

  /* A tooth in one line: it runs off its own end, then is drawn again. */
  toothline: ({ t, w, h, a, b, c }) => {
    const cx = w / 2, cy = h / 2 - 8, off = ease(Math.max(0, Math.min(1, (t - 0.36) / 0.24))), on = ease(Math.max(0, Math.min(1, (t - 0.6) / 0.36)))
    const pts = t < 0.6 ? piece(TOOTH, off, 1) : piece(TOOTH, 0, on), shine = Math.max(0, cos(t * 1.2)) ** 2 * (t < 0.36 || t > 0.96 ? 1 : 0)
    return dot(cx, h / 2, 98, b) + at(cx, cy, 0, 1, stroke(join(TOOTH), c, 2.500) + (pts.length > 1 ? stroke(join(pts), a, 5) : '') + stroke('M-52-26C-52-44-42-54-28-54', c, 5)) +
      star4(cx + 70, cy - 66, 20 * (0.45 + 0.55 * shine), a) + star4(cx + 90, cy - 36, 9 * (0.3 + 0.7 * shine), a)
  },

  /* A scent bottle in an arch. The liquid leans one way, then the other, as petals fall. */
  scentglass: ({ t, w, h, bg, a, b, c, d, e }) => {
    const m = w / 2, base = h - 34, W = 98, H = 104, top = base - H, tip = 7 * sin(t)
    const level = top + 34, petal = (i, q, s) => { const u = wrap(t + i * 0.34); return at(q + 12 * sin(u + i * 0.2), 14 + u * (base - 26), 40 + 80 * sin(u + i * 0.3), s, path('M0-9C9-7 9 6 0 10C-9 6-9-7 0-9Z', b), op(Math.min(1, u * 6, (1 - u) * 6))) }
    return `<defs><clipPath id="glass">${round(m - W / 2 + 5, top + 5, W - 10, H - 10, 13, '#ffffff')}</clipPath><clipPath id="arch">${path(`M14 ${h - 14}V${n(w / 2)}A${n(w / 2 - 14)} ${n(w / 2 - 14)} 0 0 1 ${w - 14} ${n(w / 2)}V${h - 14}Z`, '#ffffff')}</clipPath></defs>` +
      group(rect(0, 0, w, h, a) + rect(0, base, w, h, e) + petal(0, 48, 1) + petal(1, w - 46, 1.200) + petal(2, 74, 0.8), 'clip-path="url(#arch)"') +
      oval(m, base + 5, W / 2 + 10, 5, c, op(0.25)) + round(m - W / 2, top, W, H, 17, bg) +
      group(path(`M${m - 70} ${n(level + tip)}C${m - 30} ${n(level + tip - 7)} ${m + 20} ${n(level - tip + 7)} ${m + 70} ${n(level - tip)}V${base}H${m - 70}Z`, b) + path(`M${m - 70} ${n(level + 8 - tip * 0.6)}C${m - 20} ${n(level + 14)} ${m + 20} ${n(level + 2)} ${m + 70} ${n(level + 8 + tip * 0.6)}V${base}H${m - 70}Z`, b, op(0.6)), 'clip-path="url(#glass)"') +
      round(m - W / 2, top, W, H, 17, 'none', `stroke="${c}" stroke-width="2"`) + stroke(`M${m - W / 2 + 12} ${top + 22}V${base - 24}`, '#ffffff', 4, op(0.85)) +
      rect(m - 13, top - 12, 26, 12, d) + round(m - 21, top - 48, 42, 37, 6, c) + stroke(`M${m - 13} ${top - 40}V${top - 20}`, bg, 2.500, op(0.5)) + round(m - 23, top + 52, 46, 32, 2, bg) + at(m, top + 68, 0, 1, each(5, i => at(0, 0, i * 72, 1, oval(0, -5.500, 3.200, 5.500, c))) + dot(0, 0, 2, bg))
  },

  /* The outline of a car in the dark, found by a light that runs along it. */
  bodyline: ({ t, w, bg, a, b, c, d }) => {
    const N = CAR.length - 1, head = (t + 0.3) * N, lit = (from, len) => { const pts = []; for (let i = 0; i <= len; i++) pts.push(CAR[Math.floor(wrap((head + from - i) / N) * N)]); return pts }
    const runs = pts => { let s = '', last; for (const p of pts) { s += `${last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 14 ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`; last = p } return s }
    const lamp = 0.45 + 0.55 * Math.max(0, cos(t - 0.14)) ** 6
    const wheel = x => dot(x, 100, 19, 'none', `stroke="${b}" stroke-width="2"`) + dot(x, 100, 13.500, 'none', `stroke="${b}" stroke-width="1"`) + each(10, i => line(x + 4 * cos(i / 10), 100 + 4 * sin(i / 10), x + 13 * cos(i / 10 + 0.02), 100 + 13 * sin(i / 10 + 0.02), b, 1.400))
    return `<defs>${grad('beam', [[0, c, 0.6], [0.9, c, 0]])}</defs><g transform="translate(${n((w - 310) / 2)} 6)">` + path('M288 86L306 76V108L288 92Z', 'url(#beam)', op(lamp)) + line(6, 120, 304, 120, d, 1.200) +
      path(`${join(CAR)}Z`, d, op(0.55)) + stroke(`${join(CAR)}Z`, b, 1.800) + stroke('M100 65C118 48 148 42 176 51C188 55 196 60 203 66ZM146 45L149 65M147 66C152 80 150 92 145 102M112 95H202M36 84H50', b, 1.400) + stroke('M160 74H172', b, 2) +
      wheel(82) + wheel(232) + stroke(runs(lit(0, 62)), a, 2, op(0.45)) + stroke(runs(lit(0, 34)), a, 3.200) + stroke(runs(lit(N / 2, 40)), c, 2, op(0.6)) +
      stroke('M276 83L286 87', c, 4, op(lamp)) + stroke('M28 79L33 77', bg === '#000000' ? a : '#ff4a4a', 4) + '</g>'
  },

  /* A lifter presses the bar overhead, holds it, and lowers it to the shoulders. */
  barbell: ({ t, w, h, bg, a, b, c, d }) => {
    const m = w / 2, floor = h - 12, u = t < 0.2 ? 0 : t < 0.5 ? ease((t - 0.2) / 0.3) : t < 0.62 ? 1 : ease(1 - (t - 0.62) / 0.38), dip = 7 * u + 5 * swell(t) * (t > 0.6 ? 1 : 0)
    const hip = floor - 74 + dip, neck = hip - 54, bar = 46 + (neck + 6 - 46) * u, head = neck - 20 + (u > 0.6 ? -2 : 0)
    const arm = s => { const S = [m + s * 23, neck + 8], H = [m + s * 40, bar], dx = H[0] - S[0], dy = H[1] - S[1], far = Math.min(63.900, Math.hypot(dx, dy)), k = Math.sqrt(32 * 32 - far * far / 4), l = Math.hypot(dx, dy) || 1; return stroke(`M${n(S[0])} ${n(S[1])}L${n((S[0] + H[0]) / 2 - s * dy / l * k)} ${n((S[1] + H[1]) / 2 + s * dx / l * k)}L${n(H[0])} ${n(H[1])}`, b, 14) }
    const leg = s => stroke(`M${m + s * 11} ${n(hip)}L${n(m + s * (25 + dip * 0.7))} ${n(hip + 36 + dip * 0.2)}L${m + s * 27} ${floor - 5}`, d, 16) + round(m + s * 31 - 13, floor - 9, 26, 10, 4, a)
    const plates = s => [[92, 13, 78], [78, 11, 62], [66, 8, 40]].map(([x, W, H], i) => round(m + s * x - W / 2, bar - H / 2, W, H, 4, i === 1 ? c : a)).join('')
    return line(10, floor + 2, w - 10, floor + 2, d, 3) + leg(-1) + leg(1) + path(`M${m - 30} ${n(neck + 4)}Q${m} ${n(neck - 6)} ${m + 30} ${n(neck + 4)}L${m + 18} ${n(hip + 6)}H${m - 18}Z`, a, `stroke="${a}" stroke-width="6" stroke-linejoin="round"`) + rect(m - 19, hip - 4, 38, 9, bg) + dot(m, head, 14, b) + rect(m - 14, head - 7, 28, 5, a) +
      round(m - 109, bar - 3, 218, 6, 3, c) + plates(-1) + plates(1) + arm(-1) + arm(1) + (u < 0.05 ? each(6, i => stroke(`M${m + [-107, -114, -107, 107, 114, 107][i]} ${n(bar + [-34, 0, 34][i % 3])}l${i < 3 ? -7 : 7} ${[-5, 0, 5][i % 3]}`, a, 3)) : '')
  },

  /* A dog that is very pleased to hear from you. */
  hound: ({ t, w, h, bg, a, b, c, d, e }) => {
    const m = w / 2, y = 92 + 2.500 * sin(t * 2), tilt = 5 * sin(t), flap = 11 * Math.max(-0.4, sin(t * 2)), blink = t > 0.6 && t < 0.68, pant = 4 * swell(t * 4)
    const ear = s => at(s * 48, -34, s * -(6 + flap), 1, path(`M${-s * 10}-14C${s * 26}-26 ${s * 44} 14 ${s * 34} 52C${s * 28} 74 ${s * 4} 70 ${-s * 2} 48C${-s * 6} 28 ${-s * 14} 8 ${-s * 10}-14Z`, b))
    const eye = s => (blink ? stroke(`M${s * 24 - 8}-14q8 6 16 0`, d, 4) : dot(s * 24, -14, 8.500, d) + dot(s * 24 + 3, -17, 3, '#ffffff')) + stroke(`M${s * 24 - 8} ${-32 - 2 * swell(t * 2)}q8-5 16 0`, b, 4)
    return at(w - 34, h - 26, -28 + 26 * sin(t * 4), 1, stroke('M-22 14C-6 4 2-14 6-34', a, 17)) + path(`M${m - 66} ${h}C${m - 66} ${h - 62} ${m - 42} ${h - 92} ${m} ${h - 92}S${m + 66} ${h - 62} ${m + 66} ${h}Z`, a) + path(`M${m - 28} ${h}C${m - 32} ${h - 44} ${m - 16} ${h - 62} ${m} ${h - 62}S${m + 32} ${h - 44} ${m + 28} ${h}Z`, c) +
      stroke(`M${m - 42} ${h - 66}Q${m} ${h - 40} ${m + 42} ${h - 66}`, e, 11) + dot(m, h - 42, 11, bg === '#000000' ? '#ffffff' : '#ffe14d') + dot(m, h - 42, 4, d) +
      at(m, y, tilt, 1, path('M-58-8C-60-58-30-70 0-70S60-58 58-8C56 38 34 54 0 54S-56 38-58-8Z', a) + path('M-9-70Q0-72 9-70L15-26Q0-14-15-26Z', c) + ear(-1) + ear(1) + path(`M-14 30H14V${n(50 + pant)}A14 14 0 0 1-14 ${n(50 + pant)}Z`, e) + line(0, 34, 0, 48 + pant, d, 2, op(0.35)) + oval(0, 20, 35, 24, c) + stroke('M0 14V26M-19 25Q-9 38 0 27Q9 38 19 25', d, 3.500) + path('M-14 2Q0-7 14 2Q12 15 0 17Q-12 15-14 2Z', d) + eye(-1) + eye(1) + each(4, i => dot([-22, -17, 17, 22][i], [16, 22, 22, 16][i], 1.600, d)))
  },

  /* A running track from above. One runner sets the pace, two follow in their own lanes. */
  laps: ({ t, w, h, bg, a, b, c, d }) => {
    const lane = k => { const W = w - 24 - k * 26, H = h - 24 - k * 26, r = H / 2, L = W - H, P = 2 * L + 2 * Math.PI * r; return u => { let s = wrap(u) * P; const x = w / 2 - L / 2, y = h / 2 + r; if (s < L) return [x + s, y]; s -= L; const g = s / r; if (g < Math.PI) return [x + L + r * Math.sin(g), h / 2 + r * Math.cos(g)]; s -= Math.PI * r; if (s < L) return [x + L - s, h / 2 - r]; const q = (s - L) / r; return [x - r * Math.sin(q), h / 2 - r * Math.cos(q)] } }
    const ring = (k, fill, more = '') => { const x = 12 + k * 13, H = h - 2 * x; return round(x, x, w - 2 * x, H, H / 2, fill, more) }
    const runner = (k, u, fill, R, tail) => { const f = lane(k); return each(bg === '#000000' ? 0 : tail, i => { const p = f(u - (i + 1) * 0.013); return dot(p[0], p[1], R * (0.8 - 0.62 * i / tail), fill, op(0.5 * (1 - i / tail))) }) + dot(...f(u), R + 2.500, bg) + dot(...f(u), R, fill) }
    const plain = bg === '#000000'
    return ring(-0.4, plain ? bg : b, plain ? `stroke="${a}" stroke-width="2.500"` : '') + each(4, i => ring(i + 0.5, 'none', `stroke="${plain ? a : bg}" stroke-width="1.600"`)) + ring(4.500, bg, plain ? `stroke="${a}" stroke-width="2.500"` : '') + ring(5.200, plain ? bg : c) + stroke(`M${w / 2 + 26} ${h - 8}V${h - 69}`, plain ? a : bg, 4) +
      runner(3, t + 0.02, plain ? a : d, 5, 6) + runner(1, t + 0.93 + 0.03 * sin(t), plain ? a : d, 5, 6) + runner(2, t + 0.1 + 0.02 * sin(t + 0.3), a, 7.500, 11)
  },
}
