/** Turns a finished signature round for languages read from right to left. Works on its tags only, never on words. */
const swap = (v: string) => v.replace(/\b(left|right)\b/g, s => (s === 'left' ? 'right' : 'left'))

/** Splits at the top level only, so the commas inside a colour or gradient stay. */
function split(v: string, at: string) {
  const out: string[] = ['']
  let deep = 0
  for (const c of v) {
    if (c === '(') deep++
    if (c === ')') deep--
    if (c === at && !deep) out.push('')
    else out[out.length - 1] += c
  }
  return out.map(s => s.trim()).filter(Boolean)
}
const across = (v: string) => (v === '0' ? '100%' : v.endsWith('%') ? `${100 - parseFloat(v)}%` : v)

const image = (v: string) => split(v, ',').map(g => swap(g)
  .replace(/gradient\((-?[\d.]+)deg/g, (_, d) => `gradient(${(360 - Number(d)) % 360}deg`)
  .replace(/ at (-?[\d.]+)(px|%)?/g, (_, n, unit) => ` at ${unit === 'px' ? `calc(100% - ${n}px)` : across(`${n}${unit ?? ''}`)}`)).join(',')
/** "left top", "left 12px top 4px", "0 100%" or "12px 4px". */
const place = (v: string) => split(v, ',').map(p => {
  if (/left|right/.test(p)) return swap(p)
  const [x, ...y] = p.split(' ')
  const [down = '0'] = y
  return /px$/.test(x) && x !== '0px' ? `right ${x} ${/top|bottom/.test(down) ? `${down} 0` : `top ${down}`}` : [/^(center|top|bottom)$/.test(x) ? x : across(x), ...y].join(' ')
}).join(',')
const sides = (v: string) => { const p = v.split(' '); return p.length === 4 ? [p[0], p[3], p[2], p[1]].join(' ') : v }
const corners = (v: string) => v.split('/').map(half => {
  const p = half.trim().split(' ')
  return (p.length === 4 ? [p[1], p[0], p[3], p[2]] : p.length === 3 ? [p[1], p[0], p[1], p[2]] : p.length === 2 ? [p[1], p[0]] : p).join(' ')
}).join('/')

function style(css: string) {
  return split(css, ';').map(rule => {
    const at = rule.indexOf(':')
    const name = rule.slice(0, at).trim(), value = rule.slice(at + 1).trim()
    if (name === 'letter-spacing') return ''
    const turned = name === 'padding' || name === 'margin' ? sides(value) : name === 'border-radius' ? corners(value)
      : name === 'background-image' ? image(value) : name === 'background-position' ? place(value) : name === 'text-align' ? swap(value) : value
    return `${swap(name)}:${turned};`
  }).join('')
}

export const mirror = (html: string) => html
  .replace(/<[a-z]+ [^>]*>/g, tag => tag.replace(/ align="(left|right)"/, (_, s) => ` align="${s === 'left' ? 'right' : 'left'}"`).replace(/ style="([^"]*)"/, (_, css) => ` style="${style(css)}"`))
  .replace('<table', '<table dir="rtl"')

/** Joined-up scripts come apart when letters are spaced out. */
export const unspaced = (html: string) => html.replace(/letter-spacing:[^;"]+;?/g, '')
export const isJoined = (text: string) => /[\u0600-\u08ff\ufb50-\ufeff\u0900-\u0e7f]/.test(text)
export const readsRtl = (text: string) => /[\u0590-\u08ff\ufb1d-\ufeff]/.test(text)

/** Letters as people see them: a base with its marks counts as one. */
export function letters(text: string): string[] {
  return typeof Intl !== 'undefined' && 'Segmenter' in Intl ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), s => s.segment) : [...text]
}
