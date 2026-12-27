/**
 * Makes a QR code for a short web address. Follows ISO 18004: bytes, error
 * correction level M (it still reads with about 15% of it covered), sizes 1 to
 * 10, which is room for 213 characters.
 */
/** For each size: check bytes per block, and blocks. */
const CHECK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
const MARKS = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]]

/** How many bytes a size holds, check bytes included. */
function room(v: number) {
  let bits = (16 * v + 128) * v + 64
  if (v >= 2) { const n = Math.floor(v / 7) + 2; bits -= (25 * n - 10) * n - 55; if (v >= 7) bits -= 36 }
  return Math.floor(bits / 8)
}
const times = (a: number, b: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a } return z }
function checkBytes(data: number[], n: number) {
  const by = Array<number>(n).fill(0)
  by[n - 1] = 1
  for (let i = 0, root = 1; i < n; i++, root = times(root, 2)) for (let j = 0; j < n; j++) { by[j] = times(by[j], root); if (j + 1 < n) by[j] ^= by[j + 1] }
  const left = Array<number>(n).fill(0)
  for (const b of data) { const f = b ^ left.shift()!; left.push(0); by.forEach((c, i) => { left[i] ^= times(c, f) }) }
  return left
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0, (_, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]

/** How hard a pattern is to read: long runs, blocks, shapes like the corner marks, and too much of one colour. */
function penalty(m: boolean[][]) {
  const n = m.length
  let sum = 0, dark = 0
  for (const line of [...m, ...m.map((_, x) => m.map(row => row[x]))]) {
    const s = line.map(Number).join('')
    for (const run of s.match(/0{5,}|1{5,}/g) ?? []) sum += run.length - 2
    for (let i = 0; i <= n - 11; i++) { const t = s.slice(i, i + 11); if (t === '10111010000' || t === '00001011101') sum += 40 }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (m[y][x]) dark++
    if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) sum += 3
  }
  return sum + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10
}

/** Rows of squares, true = dark. */
export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)]
  let v = 1
  const holds = () => room(v) - CHECK[v] * BLOCKS[v]
  while (v <= 10 && (4 + (v > 9 ? 16 : 8) + bytes.length * 8) / 8 > holds()) v++
  if (v > 10) throw new Error('too long for a QR code')

  const bits: number[] = []
  const put = (value: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((value >>> i) & 1) }
  put(4, 4); put(bytes.length, v > 9 ? 16 : 8); bytes.forEach(b => put(b, 8))
  put(0, Math.min(4, holds() * 8 - bits.length)); put(0, (8 - (bits.length % 8)) % 8)
  for (let pad = 0xec; bits.length < holds() * 8; pad ^= 0xec ^ 0x11) put(pad, 8)
  const data = Array.from({ length: holds() }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2))

  // The words are split into blocks, the last ones a byte longer, and dealt out in turn.
  const count = BLOCKS[v], short = Math.floor(data.length / count), longer = data.length % count
  const parts = Array.from({ length: count }, (_, i) => { const from = i * short + Math.max(0, i - (count - longer)); return data.slice(from, from + short + (i >= count - longer ? 1 : 0)) })
  const checks = parts.map(p => checkBytes(p, CHECK[v]))
  const all: number[] = []
  for (let i = 0; i <= short; i++) for (const p of parts) if (i < p.length) all.push(p[i])
  for (let i = 0; i < CHECK[v]; i++) for (const c of checks) all.push(c[i])

  const n = 17 + 4 * v
  const m = Array.from({ length: n }, () => Array<boolean>(n).fill(false)), fixed = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const set = (x: number, y: number, dark: boolean) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = dark; fixed[y][x] = true } }
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4) }
  const at = MARKS[v], last = at.length - 1
  at.forEach((cx, i) => at.forEach((cy, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
  }))
  if (v >= 7) {
    let r = v
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25)
    const info = (v << 12) | r
    for (let i = 0; i < 18; i++) { const a = n - 11 + (i % 3), b = Math.floor(i / 3), dark = ((info >>> i) & 1) === 1; set(a, b, dark); set(b, a, dark) }
  }
  /** Says which mask was used. Level M is 0, so only the mask is written. */
  const format = (mask: number) => {
    let r = mask
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537)
    const info = ((mask << 10) | r) ^ 0x5412, bit = (i: number) => ((info >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) set(8, i, bit(i))
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i))
    set(8, n - 8, true)
  }
  format(0)
  // Two columns at a time, up and down, from the right.
  let i = 0
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < n; step++) for (const x of [right, right - 1]) {
      const y = ((right + 1) & 2) === 0 ? n - 1 - step : step
      if (!fixed[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++ }
    }
  }
  const flip = (mask: number) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixed[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x] }
  let best = 0, least = Infinity
  for (let mask = 0; mask < 8; mask++) { flip(mask); format(mask); const p = penalty(m); if (p < least) { least = p; best = mask } flip(mask) }
  flip(best); format(best)
  return m
}

/** The empty edge a scanner needs around the code, in squares. */
const EDGE = 4
/** The code as one drawn line, and the width of the square it sits in. */
export function qrPath(text: string): { path: string; size: number } {
  const m = qr(text)
  let path = ''
  m.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x]) { let w = 1; while (row[x + w]) w++; path += `M${x + EDGE} ${y + EDGE}h${w}v1h-${w}z`; x += w } })
  return { path, size: m.length + EDGE * 2 }
}
export const qrSvg = (text: string, color: string) => {
  const { path, size } = qrPath(text)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="1024" height="1024" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="${color}" d="${path}"/></svg>`
}
