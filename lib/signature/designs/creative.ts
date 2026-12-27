/**
 * One drawing and one idea each. The artwork is a picture on the card's own
 * colour, so its shapes have no visible frame, and it shows in Outlook too.
 * With a chosen palette the picture turns white and the card takes the
 * palette's deep colour, which is why cards that hold one use `p.artBack`.
 */
import { mix, onColor } from '../color'
import type { Box, Layer, Pen } from '../render'
import type { TemplateManifest } from '../types'
import { design } from './design'
import { corner, details, hues, ink, job, layered, on, post, rect, round, snug, tiles } from './showcase'

const WHITE = '#ffffff', EDGE = '1px solid #dfe4ea'
type Item = ReturnType<Pen['items']>[number]

/** A box whose size counts its padding and border, as people measure one. */
export const box = (p: Pen, o: Box, draw: string | (() => string)) => {
  const [t = 0, r = t, b = t, l = r] = (o.pad ?? '0').split(' ').map(parseFloat), edge = o.border ? 2 * parseFloat(o.border) : 0
  // Wider than this it fills its column instead, so it can narrow on a phone.
  if (typeof o.w === 'number' && o.w > 280) return p.box({ ...o, w: undefined, full: true, ...(o.h ? { h: o.h - t - b - edge } : {}) }, draw)
  return p.box({ ...o, ...(typeof o.w === 'number' ? { w: o.w - r - l - edge } : {}), ...(o.h ? { h: o.h - t - b - edge } : {}) }, draw)
}
/** A colour as drawn, or what stands in for it in a chosen palette. */
export const own = (p: Pen, hex: string, instead: string) => (p.doc.palette ? instead : hex)
/** An accent as text on a block, or the palette's. */
export const tone = (p: Pen, back: string, hex: string) => (p.doc.palette ? p.on(back, () => p.c.accent) : hex)
/** A slightly lighter or darker shade of a block. */
export const shade = (back: string, t: number) => mix(back, onColor(back), t)
export const rest = (p: Pen) => p.flow({}, ['quote', 'button'])
const last = (p: Pen) => p.names()[1]
/** First names and the last one, each with its own look. */
export const words = (p: Pen, size: number, first: string, second: string, o: { join?: string; css?: string; top?: number; lead?: number } = {}) => {
  const [a, b] = p.names()
  return p.row([a && `<span style="${first}">${a}</span>`, b && `<span style="${second}">${b}</span>`].filter(Boolean).join(o.join ?? ' ') + p.aside(), o.top ?? 0,
    `font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * (o.lead ?? 1.12))}px;${o.css ?? ''}`)
}
/** A size at which the whole name stays on one line. `wide` is how wide the letters run. */
export const oneLine = (p: Pen, k: number, room: number, wide = 0.6) => Math.max(15, Math.min(p.ns(k), Math.floor(room / (wide * [...(p.section('identity')?.content.name.trim() || 'Your name')].length))))
/** The logo, or the organization's name in its place. */
export const brand = (p: Pen, color: string, size = 13, css = '') => p.logo(80) || (p.field('organization') && `<span style="font-family:${p.font.title};font-size:${size}px;line-height:${size + 5}px;font-weight:bold;color:${color};${css}">${p.field('organization')}</span>`)
/** The portrait, square or cut to any shape. */
export const face = (p: Pen, most: number, radius: string, css = '') => p.photo(Math.min(p.ps(most / 76), most), p.t.photoShape, { radius, css })
/** The portrait as a wide or tall window. Outlook shows it square. */
export const pane = (p: Pen, w: number, h: number, radius: string, css = '') => {
  const f = Math.min(1, p.doc.style.photoSize / 76), x = Math.round(w * f), y = Math.round(h * f)
  return p.photo(Math.min(x, y), p.t.photoShape, { radius, css: `width:${x}px;min-width:${x}px;height:${y}px;line-height:${y}px;object-position:50% 25%;${css}` })
}
export const pill = (p: Pen, html: string, o: Box & { size?: number; color?: string; text?: string } = {}) =>
  html && box(p, { radius: 14, pad: '4px 12px', ...o }, `<span style="${p.css(o.size ?? 11, o.color ?? p.c.ink, `font-weight:bold;${o.text ?? ''}`)}">${html}</span>`)
/** Its contact details one under another, each beside its own sign. */
export const listed = (p: Pen, sign: (i: Item, n: number) => string, o: { size?: number; gap?: number; space?: number; color?: string; css?: string } = {}) => p.stack(p.items().map((i, n) =>
  `<tr><td style="vertical-align:middle;padding:${p.px(o.gap ?? 4)}px ${o.space ?? 9}px ${p.px(o.gap ?? 4)}px 0;">${sign(i, n)}</td><td style="vertical-align:middle;padding:${p.px(o.gap ?? 4)}px 0;word-break:break-word;${p.css(o.size ?? 12, o.color ?? p.c.ink, o.css)}">${i.html}</td></tr>`).join(''))
/** A detail after its sign, on one line. */
const chip = (p: Pen, i: Item, size: number) => `<span style="${p.css(11, p.c.ink, 'word-break:break-word;')}">${p.sign(i.kind, size, WHITE)}&nbsp;&nbsp; ${i.html}</span>`
/** A sign in the middle of a coloured shape. */
export const badge = (p: Pen, i: Item, bg: string, color: string, o: { size?: number; radius?: number | string } = {}) => {
  const s = o.size ?? 22, r = o.radius ?? s / 2
  return `<span style="display:inline-block;width:${s}px;line-height:${s}px;background-color:${bg};border-radius:${typeof r === 'number' ? `${r}px` : r};text-align:center;">${p.sign(i.kind, Math.round(s * 0.55), color) || '&nbsp;'}</span>`
}
/** The contact details as they read on a block. */
const inked = (p: Pen, back: string, color: string) => ink(p, back, color, () => p.items())
const CALL: Record<Item['kind'], string> = { Email: 'MAIL', Phone: 'TEL', Mobile: 'MOB', WhatsApp: 'CHAT', Website: 'WEB', Address: 'LOC', Other: 'ALSO' }
const label = (i: Item) => (i.kind === 'Other' ? 'Also' : i.kind)
/** Small caption over its value. */
export const captioned = (p: Pen, i: Item, caption: string, value: string, size = 11) =>
  `<span style="${p.css(9, caption, 'text-transform:uppercase;letter-spacing:1px;')}">${label(i)}</span><br><span style="${p.css(size, value, 'font-weight:bold;word-break:break-word;')}">${i.html}</span>`
/** An arrow in a circle or a square that leads where the button does, or to the email address. */
export const goal = (p: Pen, key = 'touch') => {
  const g = p.goal()
  if (g) return g
  const email = p.section('contact')?.content.items.find(i => i.kind === 'Email')?.value.trim()
  return p.word(key) && email && /^[^\s@"<>]+@[^\s@"<>]+$/.test(email) ? { href: `mailto:${email.replace(/&/g, '&amp;')}`, label: p.word(key), mark: p.mark('whole', `setting-${key}`) } : undefined
}
export const press = (p: Pen, bg: string, color: string, o: Box & { size?: number; arrow?: string } = {}) => {
  const g = goal(p)
  return g ? box(p, { bg, radius: 18, pad: '7px 16px', ...o }, `<span${g.mark}><a href="${g.href}" style="${p.css(o.size ?? 12, color, 'font-weight:bold;white-space:nowrap;text-decoration:none;')}">${g.label}${o.arrow ? `&nbsp; ${o.arrow}` : ''}</a></span>`) : ''
}
export const TOUCH = (text = 'Let’s talk') => ({ touch: ['Words that lead to your email', text] as [string, string] })
/** The artwork set to an edge of its block. */
export const picture = (p: Pen) => p.art()
/** A picture is a block, which text alignment does not move. */
export const middle = (img: string) => img.replace('display:block;', 'display:block;margin:0 auto;')
export const right = (img: string) => img.replace('display:block;', 'display:block;margin:0 0 0 auto;')
/** The artwork across the card, or some room at that edge when it is hidden or blocked. */
export const band = (p: Pen, o: Parameters<Pen['artRow']>[0]) => {
  const row = p.artRow(o)
  return row.includes('<img') ? row : row + p.row('&nbsp;', 0, 'font-size:0;line-height:16px;')
}
/**
 * A column that keeps its share of the card, so a message a little narrower
 * than the card shrinks the columns instead of dropping one below the rest.
 * Narrower than `stack` each takes the full width. Where `calc` is not known
 * the plain width counts, a little smaller so there is always room.
 */
export const col = (p: Pen, w: number, o: Box, draw: string | (() => string), stack = 540, of = 600) => {
  const px = Math.floor(w * 0.985)
  return p.block(px, o, draw).replace(`width:${px}px;border-collapse`, `min-width:${Math.floor(w / of * 10000) / 100}%;max-width:100%;width:${px}px;width:calc((${stack}px - 100%)*999);border-collapse`)
}
/** Keeps a block level with the top of its row. */
export const top = (html: string) => html.replace('vertical-align:middle;', 'vertical-align:top;')
/** Stands a block on the card's lower edge. */
export const low = (html: string) => html.replace('vertical-align:middle;', 'vertical-align:bottom;')
/** Words separated by commas, set apart by a sign. */
const list = (p: Pen, key: string) => p.word(key).split(',').map(v => v.trim()).filter(Boolean)
export const marked = (p: Pen, key: string, html: string) => html && `<span${p.mark('whole', `setting-${key}`)}>${html}</span>`

const CARDS: TemplateManifest[] = [
  design('Creative', 'Manifesto', 'Blue-black, lime and orange tiles over a line of your own words.', '0b0d12 2b3ff2 2233c4 c6f432 ff5b2e', { font: 'grotesk', photo: 'monogram', shape: 'rounded', art: 'rings own 132x104 c6f432 2b3ff2 a9d81f b8e62a', words: { ticker: ['Words along the bottom, with commas', 'Clarity, Courage, Curiosity', 'whole'] } }, p => {
    const h = hues(p), dark = h.d, lime = p.artBack, size = snug(p, 1.85, 230), warm = own(p, h.c, h.b)
    return p.card({}, [], () => p.stack(p.row(
      top(p.block(356, { pad: '0 8px 8px 0' }, () => p.full(
        p.row(box(p, { bg: dark, w: 348, h: 132, radius: 16, pad: '0 20px', valign: 'middle', css: `background-image:radial-gradient(circle at 92% 0,${h.a},transparent 68%);` }, () => ink(p, dark, WHITE, () => p.stack(
          p.row(pill(p, job(p), { border: `1px solid ${shade(dark, 0.35)}`, pad: '2px 10px', size: 10 })) + words(p, size, `color:${p.c.ink};`, `color:${tone(p, dark, h.b)};`, { join: '<br>', top: 8, lead: 1.05, css: 'font-weight:bold;letter-spacing:-1px;' }))))) +
        p.row(box(p, { bg: warm, w: 348, h: 88, radius: 16, pad: '6px 18px', valign: 'middle' }, () => ink(p, warm, '#1a0a05', () => p.stack(p.row(details(p, 154, { size: 16, color: p.c.ink }, { gap: 3 })) + rest(p)))), 8)))) +
      top(p.block(240, { pad: '0 0 8px 0' }, () => p.stack(p.row(pane(p, 240, 116, '16px')) +
        p.row(box(p, { bg: lime, w: 240, h: 104, radius: 16, valign: 'middle' }, () => ink(p, lime, '#141a05', () => p.full(p.line(p.cell({ pad: '0 0 0 16px', valign: 'middle' }, () => p.stack(p.row(brand(p, p.c.ink, 14)) + p.row(tiles(p, { size: 18, color: p.c.ink, gap: 8 }), 9))), p.cell({ align: 'right', css: 'font-size:0;line-height:0;' }, p.art({ radius: '0 16px 16px 0' })))))), 8))))) +
      p.row(marked(p, 'ticker', list(p, 'ticker').join(` &nbsp;&nbsp;<span style="color:${p.c.accent};">&#9670;</span>&nbsp;&nbsp; `)), 0, `border-top:1px solid ${p.c.line};border-bottom:1px solid ${p.c.line};padding:7px 0;${p.css(10, p.c.ink, 'font-weight:bold;text-transform:uppercase;letter-spacing:2px;')}`, ' align="center"')))
  }),

  design('Creative', 'Visor', 'Black and acid green, with someone looking into a headset.', '060805 b6f01e 4d6b00 b6f01e e6eae0', { font: 'gothic/segoe', photo: 'optional', art: 'visor own 250x200 060805 b6f01e ff6a1a e6eae0 5f8f12', words: TOUCH() }, p => {
    const h = hues(p), bg = p.artBack, lime = tone(p, bg, h.a)
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 346, { pad: '20px 0 18px 28px' }, () => p.stack(
        p.row(p.columns([brand(p, p.c.ink, 13), press(p, WHITE, '#111111', { pad: '3px 13px', size: 11 })], 16, 'middle')) +
        words(p, snug(p, 2.5, 300), '', `color:${lime};`, { join: '<br>', top: 12, lead: 0.98, css: `font-weight:bold;letter-spacing:-2px;text-transform:lowercase;color:${p.c.ink};` }) + p.say(post(p), 13, p.c.ink, '', 7) +
        p.row(p.columns([face(p, 54, '16px 16px 27px 27px'), p.stack(p.items().map((i, n) => p.say(i.html, 12, p.c.ink, 'word-break:break-word;', n ? 2 : 0)).join(''))], 12, 'middle'), 11) + p.row(tiles(p, { size: 17, color: lime, gap: 11 }), 11) + p.flow({}, ['quote'])), 440) +
      low(col(p, 254, { align: 'right' }, right(p.art({ radius: '0 0 18px 0' })), 440))))
  }),

  design('Creative', 'Nightfall', 'Light falls through deep blue; the last name turns italic.', '04060f 1f4dff 2347d9 7fa8ff 0d1633', { font: 'segoe', photo: 'optional', art: 'curtain own 600x70 04060f 1f4dff 1233b8 7fa8ff' }, p => {
    const h = hues(p), bg = p.artBack, line = shade(bg, 0.2), items = inked(p, bg, WHITE), w = items.length % 3 === 0 ? 176 : 137
    return p.card({ bg, radius: 16, css: 'overflow:hidden;' }, [], () => ink(p, bg, WHITE, () => p.full(band(p, { radius: '16px 16px 0 0' }) + p.row(
      p.block(356, { pad: '2px 0 16px 34px' }, () => p.columns([face(p, 72, '50%', `border:2px solid ${h.a};`), p.stack(words(p, snug(p, 1.6, 240), 'letter-spacing:-0.5px;', `font-family:${p.doc.fontPair ? p.font.title : 'Bodoni MT,Didot,Georgia,serif'};font-style:italic;`, { css: `color:${p.c.ink};` }) + p.say(post(p), 13, own(p, '#a9b8e8', p.c.ink), '', 2) + p.flow({}, ['quote']))], 18, 'middle')) +
      p.block(210, { pad: '2px 0 16px 34px', align: 'right' }, () => p.stack(p.row(brand(p, p.c.ink, 13), 0, '', ' align="right"') + p.row(tiles(p, { size: 22, bg: shade(bg, 0.13), color: p.c.ink, radius: 11, gap: 7 }), 9, '', ' align="right"')))) +
      p.row(items.map(i => top(p.block(w, { pad: '10px 4px 16px 11px', css: `border-left:1px solid ${line};` }, captioned(p, i, own(p, '#7fa8ff', p.c.ink), p.c.ink, w < 150 ? 10 : 11)))).join(''), 0, 'padding-left:34px;') + p.row(p.flow({}, ['button']) && p.stack(p.flow({}, ['button'])), 0, 'padding:0 0 18px 34px;'))))
  }),

  design('Creative', 'Monochrome', 'A silk mesh in grey, with three sparks of lime.', '0b0b0b c8f000 5b6e00 ffffff 1a1a1a', { font: 'light/segoe', photo: 'optional', shape: 'square', art: 'mesh own 600x84 0b0b0b c8f000 ffffff 8a8a8a', words: TOUCH() }, p => {
    const h = hues(p), bg = p.artBack, grey = own(p, '#a6a6a6', p.on(bg, () => p.c.muted))
    return p.card({ bg }, [], () => ink(p, bg, WHITE, () => p.full(
      p.row(p.full(p.line(p.cell({ valign: 'middle' }, () => brand(p, p.c.ink, 12, 'letter-spacing:2px;text-transform:uppercase;')), p.cell({ align: 'right', valign: 'middle' }, () => tiles(p, { size: 16, color: p.c.ink, gap: 12 })))), 0, 'padding:16px 28px 0 28px;') + p.artRow() + p.row(
      col(p, 382, { pad: '4px 0 22px 28px' }, () => p.stack(words(p, snug(p, 2.1, 350), '', '', { join: '<br>', lead: 1.04, css: `font-weight:normal;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(post(p), 13, tone(p, bg, h.a), '', 7) + p.row(p.items().map(i => top(p.block(168, { pad: '3px 8px 3px 0' }, captioned(p, i, grey, p.c.ink)))).join(''), 8) + p.flow({}, ['quote']))) +
      col(p, 218, { pad: '4px 28px 22px 14px', align: 'right' }, () => p.stack(p.row(pane(p, 174, 104, '2px'), 0, '', ' align="right"') + p.row(press(p, WHITE, '#111111', { radius: 0, pad: '6px 14px', arrow: '&#8599;' }), 8, '', ' align="right"')))))))
  }),

  design('Creative', 'Pixelfall', 'Green pixels scatter from the edge; the portrait has stepped corners.', '05140c 22e07a 0c7a42 0f8f4c 0b2a1a', { font: 'rounded/segoe', photo: 'monogram', shape: 'square', art: 'pixels own 176x208 05140c 22e07a 0f8f4c 0a4a2a' }, p => {
    const h = hues(p), bg = p.artBack, tile = shade(bg, 0.07), green = tone(p, bg, h.a)
    const steps = 'clip-path:polygon(0 16%,8% 16%,8% 8%,16% 8%,16% 0,84% 0,84% 8%,92% 8%,92% 16%,100% 16%,100% 84%,92% 84%,92% 92%,84% 92%,84% 100%,16% 100%,16% 92%,8% 92%,8% 84%,0 84%);'
    return p.card({ bg, radius: 6 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 160, { pad: '18px 0 18px 26px' }, () => { const photo = face(p, 124, '0', steps); return p.stack(p.row(photo) + p.row(tiles(p, { size: 22, bg: h.a, color: on(p, h.a) === WHITE && !p.doc.palette ? '#05140c' : on(p, h.a), gap: 6 }), 12)) }) +
      col(p, 264, { pad: '18px 0 18px 14px' }, () => p.stack(p.say(brand(p, green, 12), 12) + words(p, snug(p, 1.5, 230), '', `color:${green};`, { top: 3, css: `font-weight:bold;color:${p.c.ink};` }) + p.say(post(p), 13, own(p, '#a9c9b8', p.c.ink), '', 2) +
        p.row(p.stack(p.items().map(i => p.row(box(p, { bg: tile, border: `1px solid ${own(p, '#14502f', shade(bg, 0.25))}`, pad: '5px 12px 5px 9px', w: 240 }, chip(p, i, 13)), 5)).join('')), 4) + rest(p))) +
      col(p, 176, { align: 'right' }, p.art({ radius: '6px' }))))
  }),

  design('Creative', 'Seal', 'A name in steps, one word in lime italics, and a turning seal.', '0c0d08 d4f522 5d6b00 d4f522 1b1d12', { font: 'gothic/segoe', photo: 'monogram', shape: 'rounded', art: 'seal own 104x104 0c0d08 d4f522' }, p => {
    const h = hues(p), bg = p.artBack, lime = tone(p, bg, h.a), size = snug(p, 1.75, 240), step = (html: string, left: number, css: string, top = 0) => html && p.row(html, top, `padding-left:${left}px;font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.14)}px;${css}`)
    return p.card({ bg, radius: 18, css: `background-image:radial-gradient(circle at 0 100%,${own(p, '#2c3206', shade(bg, 0.14))},transparent 46%);` }, [], () => ink(p, bg, WHITE, () => p.full(p.row(
      p.block(320, { pad: '22px 0 12px 28px' }, () => p.stack(step(p.names()[0], 0, `font-weight:bold;color:${p.c.ink};`) + step(p.field('title') || p.field('organization'), 26, `font-family:${p.doc.fontPair ? p.font.title : 'Bodoni MT,Didot,Georgia,serif'};font-style:italic;font-size:${Math.round(size * 0.74)}px;line-height:${Math.round(size * 0.92)}px;color:${lime};`, 1) + step(last(p), 58, `font-weight:bold;color:${p.c.ink};`, 1) + p.row(rest(p) && p.stack(rest(p)), 4))) +
      p.block(112, { pad: '14px 0 12px 0', align: 'center' }, p.art({ radius: '50%' })) + p.block(160, { pad: '20px 0 12px 8px' }, () => pane(p, 126, 116, '12px'))) +
      p.row(p.items().map(i => i.html).concat(p.field('organization')).filter(Boolean).map((v, n) => `${n ? `<span style="font-family:Arial,sans-serif;color:${lime};"> &nbsp;&#10043;&nbsp; </span>` : ''}${v}`).join(''), 0, `border-top:1px solid ${shade(bg, 0.18)};padding:10px 24px;${p.css(12, p.c.ink, 'font-weight:bold;')}`, ' align="center"') +
      p.row(tiles(p, { size: 18, color: p.c.ink, gap: 14 }), 0, 'padding:0 0 14px 0;', ' align="center"') + p.row(p.logo(80), 0, 'padding:0 0 14px 0;', ' align="center"'))))
  }),

  design('Creative', 'Shutter', 'A huge name on mint, and a camera in a long dark pill.', '0b1f1b 3fe0a5 0b6b4c 0b3b36 d9fbee', { font: 'black/segoe', photo: 'monogram', art: 'camera own 158x104 0b3b36 3fe0a5' }, p => {
    const h = hues(p), dark = p.artBack
    return p.card({ bg: h.a, radius: 20 }, [], () => ink(p, h.a, '#0b1f1b', () => p.full(
      p.row(p.full(p.line(p.cell({ valign: 'middle' }, () => p.stack(p.say(p.field('title'), 12, p.c.ink, 'font-weight:bold;'))), p.cell({ align: 'right', valign: 'middle' }, () => brand(p, p.c.ink, 13)))), 0, 'padding:16px 26px 0 26px;') +
      p.row(p.field('name') + p.aside(), 0, `padding:2px 20px 8px 20px;font-family:${p.font.title};font-size:${Math.min(oneLine(p, 3.6, 556, 0.74), snug(p, 3.6, 214))}px;line-height:1.1;font-weight:bold;letter-spacing:-2px;text-transform:uppercase;color:${p.c.ink};`, ' align="center"') +
      p.row(box(p, { bg: dark, radius: 50, pad: '6px 0 6px 6px', full: true }, () => ink(p, dark, WHITE, () =>
        p.block(176, {}, () => pane(p, 168, 104, '50px')) + p.block(180, { pad: '4px 0 4px 8px' }, () => p.stack(p.row(listed(p, i => p.sign(i.kind, 13, WHITE), { gap: 2, size: 12 })) + p.row(tiles(p, { size: 18, color: p.c.ink, gap: 10 }), 6) + rest(p))) + p.block(178, { pad: '0 0 0 20px' }, picture(p)))), 0, 'padding:0 14px 16px 14px;'))))
  }),

  design('Creative', 'Velvet', 'A crimson bloom, and numbered tiles that fade like petals.', '3a0619 e0245e a80f42 ff9ab8 5e0a26', { font: 'light/segoe', photo: 'optional', art: 'peony own 176x220 3a0619 e0245e a3123f ff9ab8 5e0a26' }, p => {
    const h = hues(p), bg = p.artBack, pink = own(p, '#ff9ab8', p.on(bg, () => p.c.ink)), base = own(p, '#8f1240', shade(bg, 0.12)), end = own(p, '#5c0a2b', shade(bg, 0.05))
    return p.card({ bg, radius: 26 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 186, { css: 'font-size:0;line-height:0;' }, p.art({ radius: '26px 0 0 26px' })) +
      col(p, 188, { pad: '16px 0 16px 14px' }, () => p.stack(p.row(face(p, 58, '50%', `border:2px solid ${pink};`), 0, 'padding-bottom:10px;') + words(p, snug(p, 1.35, 160), '', '', { join: '<br>', css: `text-transform:uppercase;letter-spacing:1px;color:${p.c.ink};` }) + p.say(post(p), 12, pink, '', 5) + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 11 }), 11) + p.row(p.stack(brand(p, pink, 11) && p.row(brand(p, pink, 11))), 9))) +
      col(p, 224, { pad: '14px 0 14px 12px' }, () => p.stack(p.items().map((i, n) => p.row(box(p, { bg: base, w: 202, radius: 16, pad: '7px 12px', css: `background-image:linear-gradient(100deg,${base},${end});` }, () => ink(p, base, WHITE, () => p.full(p.line(p.cell({ w: 28, valign: 'middle', css: p.css(11, pink) }, String(n + 1).padStart(2, '0')), p.cell({ valign: 'middle', css: p.css(11, p.c.ink, 'word-break:break-word;') }, i.html), p.cell({ w: 22, valign: 'middle', align: 'right' }, badge(p, i, h.a, on(p, h.a))))))), n ? 6 : 0)).join('') + rest(p)))))
  }),

  design('Creative', 'Sticker Sheet', 'Tall capitals on navy and a sheet of wobbling stickers.', '0a0f3c ff7be5 a3208a 38e1ff ffe14d', { font: 'impact/segoe', photo: 'monogram', shape: 'rounded', art: 'stickers own 176x200 0a0f3c ff7be5 38e1ff ffe14d ff5a3c', words: TOUCH('Say hi') }, p => {
    const h = hues(p), bg = p.artBack, size = Math.min(snug(p, 2.5, 230), 56), pink = tone(p, bg, h.a)
    return p.card({ bg, radius: 16 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 250, { pad: '18px 0 18px 26px' }, () => p.stack(words(p, size, '', `color:${pink};`, { join: '<br>', lead: 1.08, css: `font-weight:normal;text-transform:uppercase;color:${p.c.ink};` }) + p.say(job(p), 13, p.c.ink, 'font-weight:bold;', 7) + p.row(p.columns([press(p, h.a, on(p, h.a) === WHITE && !p.doc.palette ? '#0a0f3c' : on(p, h.a), { pad: '4px 14px' }), tiles(p, { size: 18, color: p.c.ink, gap: 9 })], 12, 'middle'), 11) + p.flow({}, ['quote']) + p.row(p.logo(80), 10))) +
      col(p, 170, { align: 'center', pad: '6px 0' }, middle(picture(p))) +
      col(p, 178, { pad: '16px 0 16px 26px' }, () => p.stack(p.row(face(p, 88, '18px', `border:5px solid ${WHITE};`)) + p.row(p.stack(p.items().map((i, n) => p.say(i.html, 11, p.c.ink, 'font-weight:bold;word-break:break-word;', n ? 3 : 0)).join('')), 9)))))
  }),

  design('Creative', 'Slash', 'Folded orange silk, and a slash between your names.', '16130f f4511e b8360d ff8a3d ececec', { font: 'segoe', photo: 'optional', shape: 'square', art: 'silk own 600x92 ececec f4511e ff8a3d ffc9a3 b3200c', words: TOUCH('Start a project') }, p => {
    const h = hues(p), bg = own(p, '#ececec', p.k.tint), items = inked(p, own(p, '#ececec', p.k.tint), '#16130f'), w = Math.floor(552 / Math.max(2, Math.min(3, items.length)))
    const rule = `1px solid ${mix(bg, '#000000', 0.13)}`, g = goal(p)
    return p.card({ bg }, [], () => ink(p, bg, '#16130f', () => p.full(p.artRow() + p.row(
      p.block(384, { pad: '14px 0 12px 24px' }, () => p.stack(words(p, snug(p, 2, 330), '', '', { join: `<span style="font-weight:normal;color:${tone(p, bg, h.a)};"> / </span>`, css: `font-weight:bold;letter-spacing:-1.5px;color:${p.c.ink};` }) + p.say(job(p), 13, own(p, '#5d5852', p.c.ink), '', 3) + p.flow({}, ['quote']) + p.row(p.logo(80), 8))) +
      p.block(196, { pad: '14px 0 12px 14px', align: 'right' }, () => p.columns([g ? p.columns([`<span${g.mark}><a href="${g.href}" style="${p.css(11, p.c.ink, 'font-weight:bold;white-space:nowrap;text-decoration:none;')}">${g.label}</a></span>`, box(p, { bg: h.a, w: 32, h: 32, radius: 4, align: 'center', valign: 'middle' }, `<a href="${g.href}" style="font-family:Arial,sans-serif;font-size:17px;line-height:32px;color:${on(p, h.a)};text-decoration:none;">&#8594;</a>`)], 8, 'middle') : '', face(p, 56, '4px')], 10, 'middle'))) +
      p.row(items.map(i => top(p.block(w, { pad: '9px 8px 9px 12px', css: `border-top:${rule};border-left:${rule};` }, captioned(p, i, own(p, '#77716a', p.c.ink), p.c.ink)))).join(''), 0, 'padding-left:24px;') + p.row(tiles(p, { size: 20, bg: h.d, color: WHITE, gap: 5 }), 4, 'padding-left:24px;padding-bottom:16px;'))))
  }),

  design('Creative', 'Glitch', 'A blue figure breaking into lines, and three pastel cards.', '0a1433 2f7bff 1a5bd0 0a1433 cfe6ff', { font: 'black/segoe', photo: 'optional', shape: 'rounded', art: 'glitch own 156x214 cfe6ff 123a9c 2f7bff 0a1433' }, p => {
    const h = hues(p), cards = p.doc.palette ? [p.k.soft, p.k.tint, p.k.soft] : ['#ffc2ab', '#cfcaf8', '#a6e0e2']
    return p.card({ bg: WHITE, border: EDGE, radius: 14 }, [], () => ink(p, WHITE, '#0a1433', () =>
      col(p, 168, { pad: '12px 0 12px 12px', css: 'font-size:0;line-height:0;' }, () => box(p, { bg: p.artBack, radius: 10 }, p.art({ radius: '10px' }))) +
      col(p, 426, { pad: '16px 0 14px 20px' }, () => p.stack(words(p, snug(p, 1.7, 290), '', `color:${tone(p, WHITE, h.a)};`, { css: `font-weight:bold;text-transform:uppercase;letter-spacing:-1px;color:${p.c.ink};` }) +
        p.row(p.columns([p.stack(p.say('is a', 14, p.c.ink)), pill(p, p.field('title'), { bg: p.artBack, color: p.on(p.artBack, () => p.c.ink), size: 13, pad: '3px 13px' }), pane(p, 50, 26, '13px'), p.stack(p.say(p.logo(1) ? '' : p.field('organization'), 14, p.c.ink, 'font-weight:bold;'))], 8, 'middle'), 7) +
        p.row(p.items().map((i, n) => p.block(138, { pad: '0 7px 7px 0' }, () => box(p, { bg: cards[n % 3], w: 131, h: 62, radius: 8, pad: '6px 7px', valign: 'middle' }, () => ink(p, cards[n % 3], '#0a1433', () => captioned(p, i, p.c.ink, p.c.ink, 10))))).join(''), 13) +
        p.row(p.columns([tiles(p, { size: 22, bg: h.d, color: WHITE, radius: 11, gap: 6 }), p.logo(80)], 16, 'middle'), 4) + rest(p)))))
  }),

  design('Creative', 'Scribble', 'Sky blue, chunky capitals, and a line drawn under them as you watch.', '0c2a52 3f9bff 1668c4 c8ff3d ffffff', { font: 'black/segoe', photo: 'monogram', shape: 'rounded', art: 'scribble own 300x46 3f9bff c8ff3d ffffff' }, p => {
    const h = hues(p), bg = p.artBack, line = own(p, '#d3e7ff', p.k.soft)
    return p.card({ bg: line, radius: 24, pad: '8px' }, [], () => box(p, { bg, radius: 18, full: true }, () => ink(p, bg, WHITE, () => p.full(p.row(
      col(p, 392, { pad: '18px 0 6px 24px' }, () => p.stack(words(p, snug(p, 2.05, 218), '', '', { join: '<br>', lead: 1.02, css: `font-weight:bold;text-transform:uppercase;letter-spacing:-1px;color:${p.c.ink};` }) + p.row(picture(p), 2) + p.flow({}, ['quote', 'button']))) +
      col(p, 186, { pad: '18px 0 8px 0', align: 'center' }, () => p.stack(p.row(face(p, 112, '20px', `border:4px solid ${WHITE};`), 0, '', ' align="center"') + p.row(post(p) && box(p, { bg: h.b, pad: '5px 20px', css: 'clip-path:polygon(0 14%,100% 0,97% 88%,3% 100%);' }, () => ink(p, h.b, '#0c2a52', () => p.stack(p.say(post(p), 12, p.c.ink, 'font-weight:bold;')))), 6, '', ' align="center"')))) +
      p.row(box(p, { bg: WHITE, radius: 14, pad: '8px 16px', full: true }, () => ink(p, WHITE, '#0c2a52', () => col(p, 392, {}, () => details(p, 190, { size: 15, color: '#0c2a52' }, { gap: 3 }), 440, 532) + col(p, 136, { align: 'right' }, () => p.stack(p.row(brand(p, p.c.ink, 13), 0, '', ' align="right"') + p.row(tiles(p, { size: 18, color: '#0c2a52', gap: 8 }), 4, '', ' align="right"')), 440, 532))), 0, 'padding:4px 10px 10px 10px;')))))
  }),

  design('Creative', 'Patchwork', 'Pink, periwinkle and navy blocks, with your last name selected.', '14123d f7a1c8 a3327a 8ea2ff ffe45c', { font: 'mono/segoe', photo: 'monogram', shape: 'square', art: 'dissolve own 92x112 14123d f7a1c8 8ea2ff ffe45c', words: TOUCH('View my work') }, p => {
    const h = hues(p), navy = p.artBack, dark = '#14123d', size = snug(p, 1.8, 290), [first, second] = p.names(), handle = (place: string): Layer => rect(p.on(h.a, () => p.c.ink), 6, 6, place)
    const frame = (html: string) => html && layered([handle('left top'), handle('right top'), handle('left bottom'), handle('right bottom')], box(p, { pad: '3px' }, () => { const c = p.on(h.a, () => p.c.ink); return box(p, { border: `1px solid ${c}`, bg: p.doc.palette ? undefined : h.c, pad: '1px 12px' }, `<span style="font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.15)}px;font-weight:bold;color:${c};">${html}</span>`) }))
    return p.card({ bg: navy }, [], () => p.full(p.row(
      top(p.block(385, { bg: h.a, h: 126, pad: '0 0 0 24px', valign: 'middle' }, () => ink(p, h.a, dark, () => p.stack(p.row(first + (second ? '' : p.aside()), 0, `font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.15)}px;font-weight:bold;color:${p.c.ink};`) + p.row(p.columns([frame(second), p.stack(p.say(second && p.aside(), 12))], 6, 'middle'), 5))))) +
      top(p.block(126, { bg: h.b, h: 126 }, () => p.on(h.b, () => pane(p, 126, 126, '0')))) + top(p.block(86, { h: 126, valign: 'bottom', css: 'font-size:0;line-height:0;overflow:hidden;' }, p.art({ w: 86, h: 105 })))) +
      p.row(top(p.block(385, { bg: h.b, h: 112, pad: '10px 0 10px 24px', valign: 'middle' }, () => ink(p, h.b, dark, () => p.stack(p.say(post(p), 13, p.c.ink, 'font-weight:bold;') + p.row(details(p, 176, { size: 15, color: p.c.ink }, { gap: 3 }), 5) + p.flow({}, ['quote']))))) +
        top(p.block(212, { h: 112, align: 'center', valign: 'middle' }, () => ink(p, navy, WHITE, () => p.stack(p.row(press(p, own(p, h.c, h.a), own(p, dark, on(p, h.a)), { radius: '50%', pad: '13px 24px' }), 0, '', ' align="center"') + p.row(brand(p, p.c.ink, 12), 8, '', ' align="center"') + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 10 }), 7, '', ' align="center"'))))))))
  }),

  design('Creative', 'Spraycan', 'A sentence about you, with your photo in it and fresh paint beside it.', '1d1d22 f02d3a b81824 ffb3cf 2b46ff', { font: 'gothic/segoe', photo: 'monogram', shape: 'rounded', art: 'spray own 172x208 ffffff f02d3a ffb3cf 2b46ff', words: { verb: ['Word after your photo', 'helps', 'whole'], end: ['Words after your organization', 'stand out', 'whole'], ...TOUCH('Say hello') } }, p => {
    const h = hues(p), bg = p.artBack, size = snug(p, 1.35, 230), text = (html: string) => html && `<span style="font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.3)}px;color:${p.c.ink};">${html}</span>`
    return p.card({ bg, radius: 20, ...(p.doc.palette ? {} : { border: EDGE }) }, [], () => ink(p, bg, '#1d1d22', () =>
      col(p, 414, { pad: '20px 0 18px 28px' }, () => { const org = p.field('organization'); return p.stack(
        p.row(p.columns([text(p.field('name') + p.aside()), pane(p, 54, 36, '9px')], 9, 'middle')) +
        p.row(p.columns([text(marked(p, 'verb', p.word('verb'))), org && box(p, { bg: h.a, radius: 9, pad: '0 11px' }, `<span style="font-family:${p.font.title};font-size:${size - 3}px;line-height:${Math.round(size * 1.3)}px;font-weight:bold;color:${on(p, h.a)};">${org}</span>`), text(marked(p, 'end', p.word('end')))], 8, 'middle'), 3) +
        p.say(p.field('title'), 13, p.c.ink, 'font-weight:bold;', 9) + p.row(details(p, 184, { size: 15, color: p.c.ink }, { gap: 3 }), 5) +
        p.row(p.columns([press(p, own(p, h.c, h.a), own(p, WHITE, on(p, h.a)), { pad: '5px 15px' }), tiles(p, { size: 18, color: p.c.ink, gap: 9 }), p.logo(72)], 14, 'middle'), 10) + p.flow({}, ['quote'])) }) +
      col(p, 180, { align: 'right' }, p.art({ radius: '18px' }))))
  }),

  design('Creative', 'Lotus', 'Someone sits still on a pale sea while the leaves move.', '1b2f5e ff6f6f b83a3a 8fdfe4 eefaf9', { font: 'candara', photo: 'monogram', art: 'lotus own 212x206 eefaf9 ff6f6f 8fdfe4 d3f3f1 2f7fd6 ffc9a8' }, p => {
    const h = hues(p), bg = p.artBack
    return p.card({ bg, radius: 30 }, [], () => ink(p, bg, '#1b2f5e', () =>
      col(p, 220, { pad: '10px 0', align: 'center' }, picture(p)) +
      col(p, 240, { pad: '18px 0 18px 14px' }, () => p.stack(words(p, snug(p, 1.6, 215), '', `color:${tone(p, bg, own(p, '#c93f3f', h.a))};`, { css: `font-weight:bold;color:${p.c.ink};` }) + p.say(post(p), 14, p.c.ink, '', 2) + p.row(listed(p, i => badge(p, i, h.a, on(p, h.a), { size: 24, radius: '50% 50% 50% 6px' }), { gap: 3, size: 12 }), 8) + rest(p))) +
      col(p, 136, { pad: '18px 0', align: 'center' }, () => p.stack(p.row(box(p, { border: `2px dashed ${h.b}`, radius: '50%', pad: '5px' }, () => face(p, 88, '50%')), 0, '', ' align="center"') + p.row(brand(p, p.c.ink, 12), 9, '', ' align="center"') + p.row(tiles(p, { size: 20, bg: own(p, '#2f7fd6', h.b), color: on(p, own(p, '#2f7fd6', h.b)), radius: 10, gap: 6 }), 8, '', ' align="center"')))))
  }),

  design('Creative', 'Humanoid', 'A machine with violet eyes in a browser window. It blinks.', '09060f b04dff 7a22c9 7a3cff 1b1229', { font: 'segoe', photo: 'optional', shape: 'rounded', art: 'robot own 216x198 09060f b04dff 7a3cff a79cc4', words: TOUCH('Start a build') }, p => {
    const h = hues(p), bg = p.artBack, glass = shade(bg, 0.1), edge = own(p, '#51307a', shade(bg, 0.3)), light = tone(p, bg, '#cf94ff'), site = p.site()
    const dots = ['#ff5f57', '#febc2e', '#28c840'].map(c => `<span style="color:${c};">&#9679;</span>`).join(' ')
    return p.card({ bg, radius: 14 }, [], () => ink(p, bg, WHITE, () => p.full(
      p.row(p.full(p.line(p.cell({ w: 64, valign: 'middle', css: 'font:15px/15px Arial,sans-serif;' }, dots), p.cell({ align: 'center', valign: 'middle' }, site && `<span style="${p.css(10, p.c.ink)}background-color:${bg};border-radius:7px;padding:3px 20px;">${site}</span>`), p.cell({ w: 64, align: 'right', valign: 'middle' }, () => tiles(p, { size: 15, color: p.c.ink, gap: 9 })))), 0, `background-color:${glass};border-radius:14px 14px 0 0;padding:8px 16px;`, ` bgcolor="${glass}"`) + p.row(
      col(p, 376, { pad: '14px 0 16px 28px' }, () => p.stack(p.row(pill(p, p.field('organization'), { bg: glass, border: `1px solid ${edge}`, color: light, size: 10, pad: '2px 11px' })) + p.row(p.columns([face(p, 58, '14px', `border:1px solid ${edge};`), p.stack(words(p, snug(p, 1.65, 250), '', '', { css: `letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(p.field('title'), 13, light, '', 1))], 13, 'middle'), 9) +
        p.row(p.items().map(i => p.block(172, { pad: '0 7px 7px 0' }, () => box(p, { bg: glass, border: `1px solid ${edge}`, radius: 9, pad: '4px 9px', w: 163 }, chip(p, i, 12)))).join(''), 12) + p.row(p.columns([press(p, h.a, p.doc.palette ? on(p, h.a) : '#ffffff', { pad: '5px 15px', css: own(p, 'background-image:linear-gradient(100deg,#8a2be2,#6a22d0);', '') , bg: own(p, '#7f28d8', h.a) }), p.logo(72)], 14, 'middle'), 4) + p.flow({}, ['quote']))) +
      low(col(p, 220, { align: 'center' }, p.art({ radius: '0 0 14px 14px' })))))))
  }),

  design('Creative', 'Homestead', 'A house at dusk whose windows light up, above a rolling hill.', '1c2752 3a5bff 2c47d6 7fc4ff ffd257', { font: 'rounded/segoe', photo: 'monogram', art: 'homestead own 600x124 3a5bff ffffff ffd257 7fc4ff 2b2f4a c9cfe4', words: TOUCH('Book a viewing') }, p => {
    const h = hues(p)
    return p.card({ bg: WHITE, border: EDGE, radius: 18 }, [], () => ink(p, WHITE, h.d, () => p.full(band(p, { radius: '17px 17px 0 0' }) + p.row(
      col(p, 290, { pad: '8px 0 18px 22px' }, () => p.columns([face(p, 78, '50%', `border:4px solid ${h.b};`), p.stack(words(p, snug(p, 1.25, 180), `color:${tone(p, WHITE, own(p, '#1479c9', h.a))};`, `color:${tone(p, WHITE, h.a)};`, { css: 'font-weight:bold;' }) + p.say(post(p), 12, own(p, '#5a6280', p.c.ink), '', 2) + p.row(brand(p, h.d, 12), 5))], 14, 'middle')) +
      col(p, 186, { pad: '8px 0 18px 14px' }, () => p.stack(p.row(listed(p, i => p.sign(i.kind, 14, '#3a5bff'), { size: 12, gap: 3, color: own(p, '#3b4466', p.c.ink) })) + p.quote())) +
      col(p, 118, { pad: '8px 0 18px 0', align: 'center' }, () => p.stack(p.row(press(p, WHITE, tone(p, WHITE, h.a), { border: `1px solid ${h.a}`, pad: '5px 12px', size: 11 }), 0, '', ' align="center"') + p.row(tiles(p, { size: 22, bg: h.a, color: on(p, h.a), radius: 11, gap: 6 }), 9, '', ' align="center"')))))))
  }),

  design('Creative', 'Multiple Choice', 'Cut-paper leaves, and your contact details as A, B, C.', '16130f ffc928 7d5b00 2fbf8f ff9fc0', { font: 'gothic/segoe', photo: 'monogram', art: 'cutouts own 160x220 f3ebdf ff9fc0 ffc928 ff7a3d 2fbf8f f2453d', words: { ask: ['Question above your details', 'How would you like to reach me?', 'contact'] } }, p => {
    const h = hues(p), bg = p.artBack, chosen = own(p, h.c, h.a), light = own(p, WHITE, p.k.tint)
    return p.card({ bg, radius: 22 }, [], () => ink(p, bg, '#16130f', () =>
      col(p, 170, { pad: '10px 0 10px 10px', css: 'font-size:0;line-height:0;' }, p.art({ radius: '14px' })) +
      col(p, 182, { pad: '16px 0', align: 'center' }, () => p.stack(p.row(face(p, 72, '50% 50% 50% 14px'), 0, '', ' align="center"') + words(p, snug(p, 1.35, 170), '', '', { top: 9, css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(job(p), 12, p.c.ink, '', 3) + p.row(tiles(p, { size: 18, color: p.c.ink, gap: 10 }), 9, '', ' align="center"') + p.row(p.logo(72), 8, '', ' align="center"'))) +
      col(p, 248, { pad: '16px 0 16px 14px' }, () => p.stack(p.say(marked(p, 'ask', p.word('ask')), 12, p.c.ink, 'font-weight:bold;') + p.items().map((_, n) => { const back = n ? light : chosen; return p.row(box(p, { bg: back, radius: 9, w: 218, pad: '6px 10px' }, () => ink(p, back, '#16130f', () => p.columns([box(p, { bg: n ? own(p, '#ecdff5', p.k.soft) : WHITE, w: 20, h: 20, radius: 10, align: 'center', valign: 'middle', css: 'font-family:Arial,sans-serif;font-size:11px;font-weight:bold;color:#16130f;' }, String.fromCharCode(65 + n)), `<span style="${p.css(11, p.c.ink, 'word-break:break-word;')}">${p.items()[n].html}</span>`], 9, 'middle'))), n ? 6 : 8) }).join('') + rest(p)))))
  }),

  design('Creative', 'Blue Whale', 'A whale swims out of a teal bay, blowing bubbles.', '1b1764 3a22e8 3520c9 1aa6b8 d95be0', { font: 'gothic/segoe', photo: 'optional', art: 'whale own 290x204 fffdee 3a22e8 888888 1aa6b8 d95be0' }, p => {
    const h = hues(p), bg = p.artBack
    return p.card({ bg, radius: 18, ...(p.doc.palette ? {} : { border: '1px solid #ece8cf' }) }, [], () => ink(p, bg, '#1b1764', () =>
      col(p, 304, { pad: '18px 0 16px 28px' }, () => p.stack(p.row(p.columns([face(p, 60, '50% 50% 50% 0'), p.stack(words(p, snug(p, 1.5, 200), `color:${tone(p, bg, h.a)};`, `color:${own(p, '#8e2fc4', p.c.ink)};`, { css: 'font-weight:bold;' }) + p.say(job(p), 12, own(p, '#4d4a6b', p.c.ink), '', 2))], 13, 'middle')) + p.row(listed(p, i => badge(p, i, h.a, on(p, h.a), { size: 22, radius: '50% 50% 50% 0' }), { size: 12, gap: 3 }), 9) + rest(p) + p.row(p.columns([tiles(p, { size: 22, bg: own(p, '#8e2fc4', h.a), color: on(p, own(p, '#8e2fc4', h.a)), radius: 6, gap: 6 }), p.logo(72)], 14, 'middle'), 9)), 440) +
      col(p, 294, { align: 'right' }, right(p.art({ radius: '17px' })), 440)))
  }),

  design('Creative', 'Streamer', 'A lime ribbon runs across the page and never stops.', '0d0d0d d7ff1e 5d6e00 0d0d0d e9e9e6', { font: 'gothic/segoe', photo: 'monogram', shape: 'rounded', art: 'streamer own 552x66 e9e9e6 d7ff1e 0d0d0d', words: TOUCH('Join me') }, p => {
    const h = hues(p), black = h.d
    return p.card({ bg: h.a, radius: 26, pad: '10px' }, [], () => box(p, { bg: WHITE, radius: 18, full: true, pad: '10px' }, () => ink(p, WHITE, '#0d0d0d', () => p.full(p.artRow({ radius: '11px' }) + p.row(
      p.block(280, { pad: '14px 0 4px 8px' }, () => p.stack(words(p, snug(p, 1.85, 250), '', '', { join: '<br>', lead: 1.06, css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 13, own(p, '#55554f', p.c.ink), '', 5) + p.row(p.columns([press(p, h.a, own(p, '#0d0d0d', on(p, h.a)), { radius: 5, pad: '6px 13px' }), tiles(p, { size: 18, color: '#0d0d0d', gap: 9 }), p.logo(64)], 13, 'middle'), 10) + p.flow({}, ['quote']))) +
      p.block(270, { pad: '10px 0 0 0' }, () => box(p, { bg: black, radius: 12, w: 270, pad: '10px 12px' }, () => ink(p, black, WHITE, () => p.columns([pane(p, 84, 100, '8px'), listed(p, (i) => `<span style="${p.css(13, tone(p, black, h.a), 'font-weight:bold;')}">${i.letter}</span>`, { size: 11, gap: 3, space: 7 })], 12, 'middle')))))))))
  }),

  design('Creative', 'Galactic', 'A pilot’s console: cut corners, a planet on the grid, two gauges.', '0b0d10 8fc4ff 1f5f9e 5f8fd0 1a2029', { font: 'din/mono', photo: 'monogram', shape: 'square', art: 'hud own 168x190 0b0d10 8fc4ff 5f8fd0 263040' }, p => {
    const h = hues(p), bg = p.artBack, ice = tone(p, bg, h.a), cut = (n: number) => `clip-path:polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px));`
    const g = p.goal()
    return p.card({ bg, css: cut(26) }, [corner(h.a, 'top right', 46, 46, 'left bottom'), corner(h.a, 'bottom left', 46, 46, 'right top')], () => ink(p, bg, '#eaf2fb', () =>
      col(p, 162, { pad: '20px 0 24px 26px' }, () => p.stack(p.row(box(p, { bg: h.a, pad: '2px', css: p.doc.style.photoShape ? '' : cut(18) }, () => face(p, 122, '0', cut(17)))) + p.row(tiles(p, { size: 20, bg: shade(bg, 0.14), color: p.c.ink, gap: 6 }), 10))) +
      col(p, 250, { pad: '20px 0 20px 12px' }, () => p.stack(p.row(brand(p, ice, 11, 'letter-spacing:3px;text-transform:uppercase;')) + words(p, snug(p, 1.7, 210), '', `color:${ice};`, { top: 2, css: `font-weight:bold;text-transform:uppercase;letter-spacing:2px;color:${p.c.ink};` }) + p.say(post(p), 12, p.c.ink, '', 1) + p.row(box(p, { w: 214, h: 1, bg: own(p, '#36506e', shade(bg, 0.3)), keep: true }, ''), 8) +
        p.row(listed(p, i => `<span style="${p.css(10, ice, 'letter-spacing:1px;')}">${CALL[i.kind]}</span>`, { size: 11, gap: 2 }), 6) + p.row(g ? box(p, { bg: h.a, pad: '6px 20px', css: cut(9) }, `<span${g.mark}><a href="${g.href}" style="${p.css(12, own(p, '#0b0d10', on(p, h.a)), 'font-weight:bold;text-decoration:none;')}">${g.label}</a></span>`) : '', 9) + p.flow({}, ['quote']))) +
      col(p, 180, { pad: '34px 0 10px', align: 'center' }, picture(p))))
  }),

  design('Creative', 'Sunny Side', 'Ten cheerful shapes line up under your name and blink.', '0f3d3e ff7a59 b8401f ffbf3f 7fd1c2', { font: 'rounded/segoe', photo: 'monogram', shape: 'rounded', art: 'crowd own 600x78 ffe3c2 ff7a59 ffbf3f 7fd1c2 0f3d3e f79ac0', words: TOUCH('Let’s have a chat') }, p => {
    const h = hues(p), bg = p.artBack, green = own(p, h.d, h.a)
    return p.card({ bg, radius: 24 }, [], () => ink(p, bg, '#0f3d3e', () => p.full(p.row(
      col(p, 146, { pad: '18px 0 6px 28px' }, () => box(p, { bg: green, radius: '58px 58px 16px 16px', pad: '7px' }, () => p.on(green, () => pane(p, 94, 108, '48px 48px 10px 10px')))) +
      col(p, 236, { pad: '18px 0 6px 10px' }, () => p.stack(words(p, snug(p, 1.55, 225), '', '', { css: `font-weight:bold;color:${p.c.ink};` }) + p.say(job(p), 13, p.c.ink, '', 3) + p.flow({}, ['quote']) + p.row(p.columns([press(p, green, on(p, green), { pad: '6px 16px' }), p.logo(64)], 12, 'middle'), 10))) +
      col(p, 214, { pad: '18px 0 6px 12px' }, () => p.stack(p.row(listed(p, (i, n) => { const c = p.doc.palette ? h.a : [h.a, h.b, h.c][n % 3]; return badge(p, i, c, own(p, '#0f3d3e', on(p, c)), { size: 24, radius: ['50%', '8px', '50% 50% 8px 8px'][n % 3] }) }, { size: 12, gap: 3 })) + p.row(tiles(p, { size: 18, color: p.c.ink, gap: 10 }), 8)))) + band(p, { radius: '0 0 24px 24px' }))))
  }),

  design('Creative', 'Widgets', 'A home screen of tiles: a clock that runs, a dot-matrix face, you.', '16181c e01f26 b8141a 16181c e3e5ea', { font: 'mono', photo: 'monogram', art: 'glyphs own 176x84 e3e5ea ffffff 16181c e01f26', words: TOUCH('Write to me') }, p => {
    const h = hues(p), bg = p.artBack, black = own(p, h.d, shade(bg, 0.12)), light = own(p, WHITE, p.k.tint), red = h.a
    return p.card({ bg, radius: 26, pad: '14px 6px 6px 14px' }, [], () => p.full(p.row(
      top(col(p, 394, { pad: '0 8px 8px 0' }, () => p.full(p.line(
        p.cell({ w: 92, valign: 'middle' }, () => pane(p, 84, 84, '50%')),
        p.cell({ valign: 'middle' }, () => box(p, { bg: light, w: 294, h: 84, radius: 20, pad: '0 18px', valign: 'middle' }, () => ink(p, light, '#16181c', () => p.stack(p.name(oneLine(p, 1.35, 250, 0.56), `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};`) + p.say(job(p), 11, own(p, '#5b5f68', p.c.ink), '', 1))))))), 440, 580)) +
      top(col(p, 186, { pad: '0 8px 8px 0', css: 'font-size:0;line-height:0;' }, picture(p).replace(/width:\d+px;max-width:100%/, 'width:100%'), 440, 580))) +
      p.row(top(col(p, 394, { pad: '0 8px 8px 0' }, () => box(p, { bg: black, w: 386, h: 92, radius: 20, pad: '8px 18px', valign: 'middle' }, () => ink(p, black, WHITE, () => p.stack(p.row(listed(p, i => `<span style="${p.css(10, own(p, '#9a9da6', p.c.ink))}">${label(i).toUpperCase()}</span>`, { size: 12, gap: 1, space: 16 })) + p.flow({}, ['quote'])))), 440, 580)) +
        top(col(p, 186, { pad: '0 8px 8px 0' }, () => p.full(p.row(press(p, red, on(p, red), { full: true, h: 42, radius: 21, pad: '0', align: 'center', valign: 'middle' })) + p.row(box(p, { bg: light, full: true, h: 42, radius: 21, align: 'center', valign: 'middle' }, () => p.columns([tiles(p, { size: 18, color: '#16181c', gap: 13 }), p.logo(48)], 12, 'middle').replace('<table', '<table align="center"')), 8)), 440, 580)))))
  }),

  design('Creative', 'Three Tiers', 'Set like a pricing page: the plan in the middle is you.', '030a0b 16d8d8 0b7478 0b6f78 0a1c1e', { font: 'grotesk', photo: 'monogram', shape: 'rounded', art: 'spotlight own 600x46 030a0b 16d8d8 0b6f78', words: { plan: ['Words over your details', 'What’s included', 'contact'], ...TOUCH('Get started') } }, p => {
    const h = hues(p), bg = p.artBack, tile = own(p, '#0b1a1c', shade(bg, 0.07)), mid = own(p, '#0c3a3f', shade(bg, 0.16)), cyan = tone(p, bg, h.a), line = own(p, '#17383b', shade(bg, 0.2))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () => p.full(band(p, { radius: '18px 18px 0 0' }) + p.row(
      col(p, 158, { pad: '0 0 18px 18px' }, () => box(p, { bg: tile, border: `1px solid ${line}`, w: 138, radius: 14, align: 'center', pad: '14px 0' }, () => ink(p, tile, WHITE, () => p.stack(p.row(face(p, 78, '14px'), 0, '', ' align="center"') + p.row(brand(p, p.c.ink, 13), 10, '', ' align="center"') + p.row(tiles(p, { size: 17, color: cyan, gap: 9 }), 8, '', ' align="center"'))))) +
      col(p, 226, { pad: '0 0 18px 10px' }, () => box(p, { bg: mid, border: `1px solid ${h.a}`, w: 204, radius: 16, pad: '18px 18px', css: `background-image:linear-gradient(180deg,${own(p, '#0f6f76', shade(bg, 0.26))},${tile});` }, () => ink(p, mid, WHITE, () => p.stack(words(p, snug(p, 1.65, 190), '', '', { join: '<br>', css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(post(p), 12, p.c.ink, '', 5) + p.row(press(p, h.a, own(p, '#032022', on(p, h.a)), { w: 168, radius: 9, pad: '7px 0', align: 'center' }), 13) + p.flow({}, ['quote']))))) +
      col(p, 210, { pad: '0 0 18px 10px' }, () => box(p, { bg: tile, border: `1px solid ${line}`, w: 190, radius: 14, pad: '14px 13px' }, () => ink(p, tile, WHITE, () => p.stack(p.say(marked(p, 'plan', p.word('plan')), 11, cyan, 'font-weight:bold;') + p.row(listed(p, () => `<span style="font-family:Arial,sans-serif;font-size:12px;line-height:16px;color:${cyan};">&#10003;</span>`, { size: 11, gap: 4, space: 7 }), 4)))))))))
  }),

  design('Creative', 'Night Drive', 'A curved dashboard with a needle that will not settle.', '0c0f0a a8ff1e 4a7a00 12c7c0 2a3322', { font: 'din/segoe', photo: 'monogram', art: 'gauge own 172x124 0c0f0a a8ff1e ffffff 2a3322' }, p => {
    const h = hues(p), bg = p.artBack, neon = tone(p, bg, h.a), shape = 'clip-path:polygon(5% 0,28% 12px,72% 12px,95% 0,100% 46%,93% 100%,70% calc(100% - 12px),30% calc(100% - 12px),7% 100%,0 46%);'
    return p.card({ bg: own(p, '#6fae12', h.a), pad: '2px', css: shape }, [], () => box(p, { bg, full: true, css: shape }, () => ink(p, bg, WHITE, () =>
      col(p, 216, { pad: '26px 0 24px 42px' }, () => p.stack(p.row(brand(p, neon, 11, 'letter-spacing:2px;text-transform:uppercase;')) + words(p, snug(p, 1.5, 180), '', '', { join: '<br>', top: 3, css: `font-weight:bold;letter-spacing:0.5px;color:${p.c.ink};` }) + p.say(post(p), 12, neon, '', 2) + p.row(listed(p, i => p.sign(i.kind, 13, WHITE), { size: 11, gap: 2 }), 8) + rest(p))) +
      col(p, 166, { pad: '28px 0 20px 0', align: 'center' }, () => p.stack(p.row(box(p, { border: `2px solid ${own(p, h.b, h.a)}`, radius: '50%', pad: '6px' }, () => face(p, 104, '50%')), 0, '', ' align="center"') + p.row(tiles(p, { size: 18, color: neon, gap: 11 }), 10, '', ' align="center"'))) +
      col(p, 208, { pad: '26px 0 26px 20px' }, picture(p)))))
  }),

  design('Creative', 'Typescale', 'Bright geometry, a slider on the move, and a text cursor at your name.', '17161c ff7a38 b3430c 2fbf71 ffc23d', { font: 'gothic/segoe', photo: 'monogram', art: 'shapes own 118x212 fbf4ea ff7a38 b57be0 5b8def 2fbf71 ffc23d' }, p => {
    const h = hues(p), bg = p.artBack, size = snug(p, 1.8, 250), orange = tone(p, bg, h.a), rule = own(p, '#17161c', p.on(bg, () => p.c.ink))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, '#17161c', () =>
      col(p, 144, { pad: '12px 0 12px 12px', css: 'font-size:0;line-height:0;' }, p.art({ radius: '8px' })) +
      col(p, 294, { pad: '18px 0 16px 10px' }, () => p.stack(p.row(p.field('name') + `<span style="font-family:Arial,sans-serif;font-weight:normal;color:${orange};">&#8202;|</span>` + p.aside(), 0, `border-bottom:3px solid ${rule};padding-bottom:5px;font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.1)}px;font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};`) +
        p.row(p.stack(p.say(p.logo(1) ? '' : p.field('organization'), 17, p.c.ink) + p.items().map((i, n) => p.row(`${i.html}`, 5, p.css(Math.max(11, 14 - n), p.c.ink, 'word-break:break-word;'))).join('')), 8) + rest(p) + p.row(p.columns([tiles(p, { size: 20, bg: rule, color: onColor(rule), radius: 10, gap: 6 }), p.logo(72)], 14, 'middle'), 9))) +
      col(p, 160, { pad: '16px 0', align: 'center' }, () => p.stack(p.row(box(p, { bg: h.b, radius: '50%', pad: '9px' }, () => p.on(h.b, () => face(p, 104, '50%'))), 0, '', ' align="center"') + p.row(p.field('title') && box(p, { bg: own(p, h.c, h.a), radius: '12px 12px 12px 0', pad: '5px 13px' }, () => ink(p, own(p, h.c, h.a), '#17161c', () => p.stack(p.say(p.field('title'), 11, p.c.ink, 'font-weight:bold;')))), 7, '', ' align="center"')))))
  }),

  design('Creative', 'Main Stage', 'A speaker’s card: chequered tiles, blue numerals, a spinning mark.', '0b0b0d 1e5bff 1746cc 17191f ebecef', { font: 'gothic/segoe', photo: 'monogram', shape: 'square', art: 'pinwheel own 104x104 17191f 1e5bff 0b3bd0', words: TOUCH('Get in touch') }, p => {
    const h = hues(p), tile = p.artBack, bg = own(p, '#0b0b0d', mix(p.k.deep, '#000000', 0.45)), light = own(p, '#ebecef', p.k.tint)
    const cell = (o: Box, html: string | (() => string)) => p.cell({ w: 104, h: 104, radius: 12, keep: true, ...o }, html), space = '<td width="6" style="width:6px;font-size:0;">&nbsp;</td>'
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 236, { pad: '12px 0 12px 12px' }, () => p.stack(p.line(cell({}, () => pane(p, 104, 104, '12px')), space, cell({ bg: light, valign: 'bottom', pad: '0 7px 9px 11px', w: 86, h: 95 }, () => ink(p, light, '#0b0b0d', () => p.stack(p.row(brand(p, p.c.ink, 12)))))) + p.gap(6) +
        p.line(cell({ bg: h.a, align: 'center', valign: 'middle' }, () => { const b = on(p, h.a); return p.stack(p.row(press(p, h.a, b, { pad: '0', size: 12 }), 0, '', ' align="center"') + p.row(`<span style="font-family:Arial,sans-serif;font-size:26px;line-height:28px;color:${b};">&#8599;</span>`, 2, '', ' align="center"')) }), space, cell({ bg: tile, css: 'font-size:0;line-height:0;' }, p.art({ radius: '12px' }))))) +
      col(p, 364, { pad: '14px 0 12px 10px' }, () => p.stack(words(p, snug(p, 1.75, 320), '', '', { css: `font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;color:${p.c.ink};` }) + p.say(post(p), 13, own(p, '#a9adb8', p.c.ink), '', 2) + p.flow({}, ['quote']) +
        p.row(p.items().map((i, n) => p.block(170, { pad: '0 6px 6px 0' }, () => box(p, { bg: tile, w: 164, h: 52, radius: 10, pad: '0 9px 0 12px', valign: 'middle' }, () => ink(p, tile, WHITE, () => p.full(p.line(p.cell({ valign: 'middle', css: p.css(11, p.c.ink, 'word-break:break-word;') }, i.html), p.cell({ valign: 'middle', align: 'right', css: `font-family:${p.font.title};font-size:21px;line-height:26px;font-weight:bold;color:${own(p, '#5b87ff', p.c.ink)};` }, `0${n + 1}`))))))).join(''), 11) + p.row(tiles(p, { size: 20, bg: shade(bg, 0.14), color: p.c.ink, radius: 10, gap: 7 }), 5)))))
  }),

  design('Creative', 'Kickoff', 'A label with a lime shadow, and your details as three easy steps.', '10140a b8ff3d 4d7300 5fae12 ffffff', { font: 'rounded/segoe', photo: 'monogram', shape: 'rounded', art: 'flare own 150x150 10140a b8ff3d 5fae12 6f8a3a' }, p => {
    const h = hues(p), bg = p.artBack, dark = own(p, '#10140a', on(p, h.a)), items = inked(p, bg, WHITE), w = items.length > 1 ? Math.max(132, Math.floor(548 / Math.min(4, items.length))) : 300, line = own(p, '#5d7d2a', shade(bg, 0.4))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () => p.full(p.row(
      p.block(286, { pad: '18px 0 0 26px' }, () => p.stack(p.row(post(p) && box(p, { bg: h.a, pad: '5px 18px', css: 'clip-path:polygon(0 16%,100% 0,98% 86%,2% 100%);' }, `<span style="${p.css(12, dark, 'font-weight:bold;')}">${post(p)}</span>`)) +
        p.row(box(p, { bg: h.a, radius: 15, pad: '0 6px 6px 0' }, () => box(p, { bg: WHITE, radius: 14, pad: '10px 20px 11px 18px', css: `box-shadow:0 0 0 1px ${bg};` }, () => ink(p, WHITE, '#10140a', () => p.stack(words(p, snug(p, 1.45, 190), '', '', { join: '<br>', css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }))))), 8) + rest(p))) +
      p.block(156, { align: 'center' }, p.art()) + p.block(140, { pad: '18px 0 0 0', align: 'center' }, () => p.stack(p.row(face(p, 92, '20px'), 0, '', ' align="center"') + p.row(brand(p, p.c.ink, 13), 8, '', ' align="center"') + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 9 }), 7, '', ' align="center"')))) +
      p.row(items.map((i, n) => top(p.block(w, { pad: '0' }, () => p.stack(p.row(badge(p, i, h.a, dark, { size: 28 }) + (n < items.length - 1 ? `<span style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:-1px;color:${line};"> &nbsp;${'—'.repeat(Math.max(3, Math.floor((w - 66) / 12)))}›</span>` : '')) + p.say(i.html, w < 150 ? 10 : 11, p.c.ink, 'font-weight:bold;word-break:break-word;padding-right:12px;', 5))))).join(''), 12, 'padding-left:26px;padding-bottom:18px;'))))
  }),

  design('Creative', 'Sunroof', 'A solar home on a clear day, and your details filled in like a form.', '16235a 14a8f0 0b72b0 39b8ff eef8fe', { font: 'rounded/segoe', photo: 'optional', shape: 'rounded', art: 'sunroof own 190x206 39b8ff 14a8f0 ffd23f 7ccf4f 1f4f9c', words: { form: ['Heading of the form', 'Contact me', 'contact'], ...TOUCH('Request a quote') } }, p => {
    const h = hues(p), field = own(p, '#eef8fe', p.k.tint), send = own(p, '#0b7fc2', h.a)
    return p.card({ bg: WHITE, border: EDGE, radius: 20 }, [], () => ink(p, WHITE, '#16235a', () =>
      col(p, 196, { pad: '16px 0 16px 24px' }, () => p.stack(p.row(brand(p, tone(p, WHITE, send), 14)) + words(p, snug(p, 1.7, 165), '', '', { join: '<br>', top: 7, css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.row(pill(p, post(p), { bg: send, color: on(p, send), radius: 9, pad: '4px 12px', size: 12 }), 8) + p.row(p.columns([face(p, 50, '14px'), tiles(p, { size: 20, bg: field, color: '#16235a', gap: 6 })], 10, 'middle'), 11) + p.flow({}, ['quote']))) +
      col(p, 196, { pad: '12px 0', align: 'center', css: 'font-size:0;line-height:0;' }, () => box(p, { bg: p.artBack, radius: 16 }, p.art({ radius: '16px' }) || '')) +
      col(p, 202, { pad: '14px 0 14px 8px' }, () => p.stack(p.say(marked(p, 'form', p.word('form')), 14, p.c.ink, 'font-weight:bold;') + p.items().map(i => p.row(box(p, { bg: field, border: `1px solid ${own(p, '#d4eafa', p.k.soft)}`, radius: 8, w: 182, pad: '3px 9px 4px 9px' }, () => ink(p, field, '#16235a', () => `<span style="${p.css(9, own(p, '#56749a', p.c.ink), 'line-height:12px;')}">${label(i)}</span><br><span style="${p.css(11, p.c.ink, 'word-break:break-word;')}">${i.html}</span>`)), 5)).join('') + p.row(press(p, send, on(p, send), { w: 182, radius: 9, pad: '7px 0', align: 'center' }), 7)))))
  }),

  design('Creative', 'Courtside', 'Heavy italics in red and white, and a high-top about to jump.', '0d0d0e e8141c b80d14 ffffff 1c1c1f', { font: 'black/segoe', photo: 'optional', shape: 'square', art: 'sneaker own 236x160 0d0d0e e8141c', words: TOUCH('Let’s play') }, p => {
    const h = hues(p), bg = p.artBack, red = tone(p, bg, '#ff3b3f'), items = inked(p, bg, WHITE), g = goal(p), lineUp = own(p, '#2c2c31', shade(bg, 0.2))
    return p.card({ bg, radius: 12 }, [], () => ink(p, bg, WHITE, () => p.full(p.row(
      col(p, 352, { pad: '18px 0 4px 28px' }, () => p.stack(p.row(brand(p, p.c.ink, 11, 'letter-spacing:3px;text-transform:uppercase;')) + words(p, snug(p, 2.1, 285), `color:${red};`, '', { join: '<br>', top: 6, lead: 1, css: `font-weight:bold;font-style:italic;letter-spacing:-1.5px;color:${p.c.ink};` }) + p.say(post(p), 13, p.c.ink, 'font-style:italic;letter-spacing:3px;', 6) +
        p.row(p.columns([face(p, 40, '0', 'clip-path:polygon(18% 0,100% 0,82% 100%,0 100%);'), g ? box(p, { bg: WHITE, pad: '6px 18px', radius: 2 }, `<span${g.mark}><a href="${g.href}" style="${p.css(11, '#0d0d0e', 'font-weight:bold;text-transform:uppercase;letter-spacing:1px;text-decoration:none;')}">${g.label}</a></span>`) : '', tiles(p, { size: 18, color: p.c.ink, gap: 11 })], 13, 'middle'), 12) + p.flow({}, ['quote'])), 440) +
      col(p, 246, { align: 'right', pad: '12px 0 0 0' }, right(picture(p)), 440)) +
      p.row(items.map((i, n) => top(col(p, items.length % 3 ? 136 : 180, { pad: '9px 8px 14px 0' }, () => captioned(p, i, n ? own(p, '#9b9ba3', p.c.ink) : red, p.c.ink), 412, 572))).join(''), 6, `padding-left:28px;border-top:1px solid ${lineUp};`))))
  }),

  design('Creative', 'Personal Best', 'Royal blue, a checklist, and two phones keeping time.', '14101a 2563eb 1d4fc4 ff8f4d 39d98a', { font: 'segoe', photo: 'optional', shape: 'rounded', art: 'phones own 236x222 2563eb ffffff ff8f4d 14101a 39d98a', words: TOUCH('Book a session') }, p => {
    const bg = p.artBack, cream = own(p, '#fff0e3', p.k.tint)
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 354, { pad: '18px 0 18px 28px' }, () => p.stack(p.row(p.columns([face(p, 40, '12px'), brand(p, p.c.ink, 15), pill(p, p.field('title'), { bg: cream, color: '#9c4412', radius: 8, pad: '2px 9px' })], 10, 'middle')) + words(p, snug(p, 1.75, 310), '', '', { top: 9, css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) +
        p.row(listed(p, () => `<span style="font-family:Arial,sans-serif;font-size:13px;line-height:18px;font-weight:bold;color:${p.c.ink};">&#10003;</span>`, { size: 13, gap: 3, space: 11 }), 6) + p.row(p.columns([press(p, WHITE, '#14101a', { radius: 9, pad: '7px 18px', size: 13 }), tiles(p, { size: 18, color: p.c.ink, gap: 10 })], 14, 'middle'), 10) + p.flow({}, ['quote'])), 440) +
      col(p, 244, { align: 'center' }, middle(p.art({ radius: '18px' })), 440)))
  }),

  design('Creative', 'Sidebar', 'Desert light beside a dark app menu, with you signed in.', '2a0f14 e8571f a83408 ff9a3d a3243a', { font: 'segoe', photo: 'monogram', art: 'dunes own 190x236 2a0f14 e8571f ff9a3d a3243a 5a1638', words: { menu: ['Heading of the menu', 'Contact', 'contact'], ...TOUCH('New message') } }, p => {
    const h = hues(p), bg = p.artBack, live = shade(bg, 0.13), dim = own(p, '#cfa9a0', p.on(bg, () => p.c.ink))
    const lights = p.stack(`<tr>${['#ff5f57', '#febc2e', '#28c840'].map(c => `<td style="padding-right:5px;">${box(p, { bg: c, w: 8, h: 8, radius: 4, keep: true }, '')}</td>`).join('')}</tr>`)
    return p.card({ bg, radius: 20 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 200, { pad: '10px 0 10px 10px', css: 'font-size:0;line-height:0;' }, p.art({ radius: '12px' })) +
      col(p, 202, { pad: '16px 0 16px 12px' }, () => p.stack(p.row(lights) + p.row(face(p, 64, '50%'), 13) + words(p, snug(p, 1.4, 185), '', '', { top: 9, css: `font-weight:bold;color:${p.c.ink};` }) + p.say(post(p), 12, dim, '', 2) + p.row(brand(p, own(p, h.b, p.c.ink), 12), 5) + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 11 }), 11) + p.flow({}, ['quote']))) +
      col(p, 194, { pad: '16px 0 16px 10px' }, () => p.stack(p.caps(marked(p, 'menu', p.word('menu')), 9, dim) + p.items().map((i, n) => p.row(box(p, { bg: n ? undefined : live, radius: 9, w: 178, pad: '7px 9px' }, chip(p, i, 14)), n ? 1 : 6)).join('') + p.row(press(p, own(p, '#f0812e', h.a), own(p, '#2a0f14', on(p, h.a)), { w: 178, radius: 10, pad: '8px 0', align: 'center' }), 10)))))
  }),

  design('Creative', 'Infinity', 'A loop of pink and violet light, with small planets for company.', '06040f ff4fd8 b0208f 5b5cff a86bff', { font: 'grotesk', photo: 'monogram', art: 'infinity own 600x96 06040f ff4fd8 5b5cff a86bff', words: TOUCH('Get started') }, p => {
    const h = hues(p), bg = p.artBack, pink = tone(p, bg, h.a), violet = own(p, '#a98bff', p.on(bg, () => p.c.ink)), items = inked(p, bg, WHITE)
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () => p.full(p.row(
      p.block(140, { pad: '20px 0 4px 0', align: 'center' }, () => box(p, { border: `3px solid ${h.a}`, radius: '50%', pad: '4px', css: `border-right-color:${h.b};border-bottom-color:${h.b};` }, () => face(p, 88, '50%'))) +
      p.block(310, { pad: '18px 0 4px 0', align: 'center' }, () => p.stack(words(p, snug(p, 1.75, 280), `color:${pink};`, `color:${violet};`, { css: 'font-weight:bold;letter-spacing:-0.5px;' }) + p.say(job(p), 13, p.c.ink, '', 3) + p.flow({}, ['quote']))) +
      p.block(140, { pad: '20px 0 4px 0', align: 'center' }, () => p.stack(p.row(press(p, bg, p.c.ink, { border: `1px solid ${h.a}`, pad: '6px 14px', size: 11 }), 0, '', ' align="center"') + p.row(tiles(p, { size: 18, color: p.c.ink, gap: 12 }), 12, '', ' align="center"') + p.row(p.logo(72), 10, '', ' align="center"'))), 0, '', ' align="center"') + p.row(items.map((i, n) => `${n ? `<span style="color:${pink};"> &nbsp;&middot;&nbsp; </span>` : ''}${i.html}`).join(''), 4, `padding-left:20px;padding-right:20px;${p.css(12, p.c.ink)}`, ' align="center"') + band(p, { radius: '0 0 18px 18px', top: 6 }))))
  }),

  design('Creative', 'Toggles', 'Every detail is a switch, and the sun gives way to the moon.', '14161c 34c759 1b7a35 ffc83d 7fd4ff', { font: 'gothic/segoe', photo: 'monogram', art: 'daynight own 150x64 ffffff 888888 7fd4ff ffc83d' }, p => {
    const h = hues(p), bg = p.artBack
    const looks = p.doc.palette ? [[p.k.soft, h.a], [p.k.tint, h.a]] : [['#c9f7d8', '#34c759'], ['#ffe3ad', '#ff9a2e'], ['#c6d6ff', '#3f6bea'], ['#e3ecf4', '#8a97a8']]
    return p.card({ bg, radius: 22, ...(p.doc.palette ? {} : { border: EDGE }) }, [], () => ink(p, bg, '#14161c', () =>
      p.block(264, { pad: '18px 0 18px 26px' }, () => p.stack(p.row(p.columns([face(p, 64, '50%'), picture(p)], 10, 'middle')) + words(p, snug(p, 1.5, 230), '', '', { top: 10, css: `font-weight:bold;letter-spacing:0.5px;color:${p.c.ink};` }) + p.say(job(p), 13, own(p, '#565d68', p.c.ink), '', 2) + p.row(p.columns([tiles(p, { size: 20, color: p.c.ink, gap: 9 }), p.logo(72)], 12, 'middle'), 9) + rest(p))) +
      p.block(328, { pad: '14px 0 8px 8px' }, () => p.items().map((i, n) => {
        const [back, track] = looks[n % looks.length]
        return p.block(160, { pad: '0 8px 8px 0' }, () => box(p, { bg: back, w: 152, h: 90, radius: 18, pad: '0 11px', valign: 'middle' }, () => p.stack(p.row(box(p, { bg: track, radius: 15, pad: n % 2 ? '3px 23px 3px 3px' : '3px 3px 3px 23px' }, badge(p, i, WHITE, '#14161c', { size: 24 }))) + p.row(ink(p, back, '#14161c', () => p.items()[n].html), 8, ink(p, back, '#14161c', () => p.css(11, p.c.ink, 'font-weight:bold;word-break:break-word;'))))))
      }).join(''))))
  }),

  design('Creative', 'Reply All', 'You say hello in blue. A cat answers in pink.', '041466 0a66ff 0a50c9 e935e6 a4f3ff', { font: 'segoe', photo: 'monogram', art: 'cat own 76x76 041466 a4f3ff ffc933' }, p => {
    const h = hues(p), bg = p.artBack, blue = h.a, pink = own(p, '#c41fc2', h.b)
    const tail = (color: string, side: 'left' | 'right') => `<td width="9" style="width:9px;font-size:0;line-height:0;vertical-align:middle;"><div style="width:0;height:0;border-top:8px solid transparent;border-bottom:8px solid transparent;border-${side}:9px solid ${color};">&nbsp;</div></td>`
    return p.card({ bg, radius: 20, pad: '18px 18px 16px 18px' }, [], () => ink(p, bg, WHITE, () => p.full(
      p.row(p.full(p.line(p.cell({ w: 84, valign: 'middle' }, () => face(p, 76, '50%')), tail(blue, 'right'), p.cell({ bg: blue, radius: 14, pad: '12px 20px 13px 20px', valign: 'middle' }, () => ink(p, blue, WHITE, () => p.stack(words(p, snug(p, 1.6, 172), '', '', { css: `font-weight:bold;color:${p.c.ink};` }) + p.say(job(p), 13, p.c.ink, '', 1) + p.flow({}, ['quote'])))), '<td width="36" style="width:6%;font-size:0;">&nbsp;</td>'))) +
      p.row(p.full(p.line('<td width="36" style="width:6%;font-size:0;">&nbsp;</td>', p.cell({ bg: pink, radius: 14, pad: '10px 14px', valign: 'middle' }, () => ink(p, pink, WHITE, () => details(p, 162, { size: 15, color: p.c.ink }, { size: 12, gap: 3 }))), tail(pink, 'left'), p.cell({ w: 80, align: 'right', valign: 'middle', css: 'font-size:0;line-height:0;' }, picture(p)))), 12) +
      p.row(p.columns([tiles(p, { size: 22, bg: shade(bg, 0.16), color: p.c.ink, radius: 11, gap: 7 }), p.logo(72), p.stack(p.row(p.action()))], 14, 'middle'), 12, '', ' align="center"'))))
  }),
]

/** Columns wider than a phone take its width there. Outlook goes by the number beside `align`. */
export const fluid = (html: string) => html.replace(/ align="left" width="(\d+)" style="display:inline-table;float:none;vertical-align:(\w+);width:\1px;/g, (all, w, v) =>
  Number(w) > 300 ? ` align="left" width="${w}" style="display:inline-table;float:none;vertical-align:${v};width:100%;max-width:${w}px;` : all)

export const CREATIVE: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600, draw: p => fluid(t.draw!(p)) }))
