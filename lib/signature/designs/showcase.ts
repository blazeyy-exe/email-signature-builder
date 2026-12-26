/**
 * Wide cards with shapes behind them. Every curve and diagonal is a CSS
 * gradient with a hard edge, one to a cell; where a mail app shows none, the
 * card keeps its plain background and everything on it stays readable.
 */
import { mix, onColor } from '../color'
import type { Layer, Pen } from '../render'
import type { ContactKind, SettingField, TemplateManifest } from '../types'
import { design } from './design'

/* ---- shapes ---- */
export const rect = (color: string, w: number | string, h: number | string, place: string): Layer =>
  [`linear-gradient(${color},${color})`, place, [w, h].map(v => (typeof v === 'number' ? `${v}px` : v)).join(' ')]
/** The half of a box that lies toward one corner. */
export const corner = (color: string, from: string, w: number, h: number, place: string): Layer =>
  [`linear-gradient(to ${from},${color} 50%,transparent 50.4%)`, place, `${w}px ${h}px`]
/** An ellipse inside a box, or with `cut` everything in the box but the ellipse. */
export const round = (color: string, [rx, ry]: [number, number], [x, y]: [number, number], w: number, h: number, place: string, cut = false): Layer =>
  [`radial-gradient(${rx}px ${ry}px at ${x}px ${y}px,${cut ? `transparent 99.4%,${color} 100%` : `${color} 99.4%,transparent 100%`})`, place, `${w}px ${h}px`]
export const slant = (color: string, angle: number, cut: number, w: number, h: number, place: string): Layer =>
  [`linear-gradient(${angle}deg,transparent ${cut}px,${color} ${cut + 0.6}px)`, place, `${w}px ${h}px`]
/** A circle with a thin coloured edge. */
const edged = (color: string, edge: string, r: number, [x, y]: [number, number], place: string): Layer =>
  [`radial-gradient(circle at ${x}px ${y}px,${color} ${r}px,${edge} ${r + 0.5}px,${edge} ${r + 1.5}px,transparent ${r + 2}px)`, place, '170px 40px']
export const fade = (angle: number, ...stops: string[]) => `background-image:linear-gradient(${angle}deg,${stops.join(',')});`

/* ---- colours ---- */
/** The design's own colours exactly as drawn, or blocks made from a chosen palette. */
export const hues = (p: Pen) => {
  const { ink, accent, second, third } = p.t.colors
  return p.doc.palette ? { a: p.k.fill, b: p.k.second, c: p.k.third, d: p.k.deep } : { a: accent, b: second!, c: third!, d: ink }
}
/** Writes in one colour on a block. A chosen palette gets whichever colour reads there. */
export const ink = <T>(p: Pen, on: string, color: string, draw: () => T): T => p.on(on, () => {
  const c = p.doc.palette ? p.c.ink : color
  p.c = { ...p.c, ink: c, muted: c, link: c, ...(p.doc.palette ? {} : { accent: c }) }
  return draw()
})
/** The far end of a fade: its own colour, or a near shade that carries the same text. */
export const far = (p: Pen, from: string, own: string) => (p.doc.palette ? mix(from, onColor(from) === '#ffffff' ? '#000000' : '#ffffff', 0.35) : own)

/** White, as drawn; with a chosen palette, whatever reads on that block. */
export const on = (p: Pen, back: string) => (p.doc.palette ? p.on(back, () => p.c.ink) : '#ffffff')

/* ---- parts ---- */
interface Badge { size: number; bg?: string; color: string; radius?: number }
export const glyph = (p: Pen, kind: ContactKind, b: Badge) =>
  `<span style="${b.bg ? `display:inline-block;width:${b.size}px;background-color:${b.bg};text-align:center;${b.radius ? `border-radius:${b.radius}px;` : ''}` : ''}line-height:${b.size}px;">${p.sign(kind, Math.round(b.size * (b.bg ? 0.64 : 0.86)), b.color) || '&nbsp;'}</span>`

/** One contact detail with its sign, `w` wide: two stand side by side while there is room. */
const detail = (p: Pen, i: ReturnType<Pen['items']>[number], w: number, own: Badge, o: { size?: number; right?: boolean; gap?: number } = {}) => {
  // Any smaller and the icon inside cannot be made out.
  const b = own.bg ? { ...own, size: Math.max(own.size, 18), radius: own.radius && 9 } : own
  const pad = p.px(o.gap ?? 4)
  const sign = `<td width="${b.size}" style="padding:${pad}px 0;">${glyph(p, i.kind, b)}</td>`
  const words = `<td${o.right ? ' align="right"' : ''} style="padding:${pad}px ${o.right ? '8px' : '6px'} ${pad}px ${o.right ? 0 : '7px'};word-break:break-word;${p.css(o.size ?? 11, p.c.muted)}">${i.html}</td>`
  return `<table cellpadding="0" cellspacing="0" role="none" align="left" width="${w}" style="display:inline-table;float:none;width:${w}px;"><tr>${o.right ? words + sign : sign + words}</tr></table>`
}
/** A name size that keeps its longest word within `room` px, so a long name never pushes the next column down. */
export const snug = (p: Pen, k: number, room: number) => p.snug(k, room)
export const details = (p: Pen, w: number, b: Badge, o?: Parameters<typeof detail>[4]) => p.items().map(i => detail(p, i, w, b, o)).join('')

/** An icon set in the middle of its own box, not on a line of text, where mail apps disagree on the height. */
export const centred = (icon: string) => icon.replace('vertical-align:middle;', 'display:block;margin:0 auto;')

/** The social links as small tiles, with a line at either end if wanted. */
export const tiles = (p: Pen, own: { size: number; bg?: string; color: string; radius?: number; gap?: number; line?: string; length?: number; down?: boolean }) => {
  const size = own.bg ? Math.max(own.size, 20) : own.size, o = { ...own, size, radius: own.radius && (own.radius * 2 >= own.size ? size / 2 : 4) }
  if (p.doc.style.linkStyle) return p.stack(p.links())
  const items = p.socials()
  if (!items.length) return ''
  const [w, h] = o.down ? [2, o.length ?? 24] : [o.length ?? 26, 2]
  const line = o.line ? `<td align="center" style="vertical-align:middle;">${p.box({ bg: o.line, w, h, keep: true }, '')}</td>` : ''
  const cells = items.map(i => `<td${i.mark}${o.bg ? ` bgcolor="${o.bg}"` : ''} width="${o.size}" height="${o.size}" align="center" style="${o.radius ? `border-radius:${o.radius}px;` : ''}font-size:${Math.round(o.size * (o.bg ? 0.56 : 0.8))}px;line-height:${o.size}px;"><a href="${i.href}" title="${i.platform}" style="color:${o.color};text-decoration:none;">${centred(p.logoOf(i.platform, Math.round(o.size * (o.bg ? 0.66 : 0.82)), o.color))}</a></td>`)
  const all = [line, ...cells, line].filter(Boolean)
  const gap = o.gap ?? 5
  return p.stack(o.down
    ? all.map(c => `<tr>${c}</tr>`).join(p.gap(gap))
    : `<tr>${all.join(`<td width="${gap}" style="width:${gap}px;font-size:0;">&nbsp;</td>`)}</tr>`)
}
export const face = (p: Pen, k: number, own?: { radius?: string; css?: string }, most = 170) => p.photo(Math.min(p.ps(k), most), p.t.photoShape, own)
/** The photo inside a ring. */
const ring = (p: Pen, k: number, border: string, pad = 0, most = 124) => {
  const photo = face(p, k, undefined, most)
  return photo && p.box({ border, pad: `${pad}px`, radius: { circle: '50%', rounded: '14px', square: 0 }[p.doc.style.photoShape ?? p.t.photoShape ?? 'circle'] }, photo)
}
export const job = (p: Pen) => [p.field('title'), p.field('organization')].filter(Boolean).join(', ')
const name = (p: Pen, k: number, css = '', room = 180) => p.name(snug(p, k, room), `font-weight:bold;color:${p.c.ink};${css}`)
/** The title alone where the organization's name already stands on the card. */
export const post = (p: Pen) => (p.logo(1) ? job(p) : p.field('title'))
const caps = (p: Pen, top = 4, size = 9) => p.caps(job(p), size, p.c.muted, top, 0.3)
const badge = (p: Pen, bg: string, color: string, top = 6) => job(p) && p.row(p.box({ bg, pad: '3px 10px' }, () => ink(p, bg, color, () => p.stack(p.caps(job(p), 9, p.c.ink, 0, 0.3)))), top)
const rest = (p: Pen) => p.flow({}, ['quote', 'button'])
const spaced = (html: string, top: number, p: Pen) => p.row(html, top)

/* ---- the white set: one build, each in its own colours ---- */
const TEAL = '2b2f33 1cb3b8 148a8e 262626 e2f6f7'
const TEAL_LOOK = { font: 'rounded/humanist', photo: 'monogram' } as const
const GREY = '#5b6166'
/** The logo, or the organization's name in its place. */
const brand = (p: Pen, color: string, size = 13) => p.logo(84) || (p.field('organization') && `<span style="font-family:${p.font.title};font-size:${size}px;line-height:${size + 5}px;font-weight:bold;color:${color};">${p.field('organization')}</span>`)
const tealText = (p: Pen, w: number, logo = 0) => {
  const h = hues(p), [first, last] = p.names()
  const who = p.row(`<span style="color:${p.doc.palette ? p.c.accent : h.a};">${first}</span> ${last}${p.aside()}`, 0, `font-family:${p.font.title};font-size:${p.ns(0.95)}px;line-height:${p.ns(1.25)}px;font-weight:bold;color:${GREY};`)
  return p.stack((logo ? p.row(brand(p, h.d), 0, `padding-bottom:14px;padding-right:${logo}px;`, ' align="right"') : '') +
    p.flow({ identity: () => who + p.say(post(p), 11, GREY), contact: undefined, draw: { quote: () => p.say(p.section('quote')?.content.text.trim() ? p.part({}, 'quote') : '', 10), contact: () => p.row(details(p, w, { size: 14, bg: h.a, color: onColor(h.a), radius: 7 }), 7) } }, ['identity', 'quote', 'contact', 'button']))
}
const tealTiles = (p: Pen, bg = hues(p).a, color = on(p, bg)) => tiles(p, { size: 15, bg, color, radius: 3, gap: 6 })

const CUTOUT: SettingField = { key: 'photo', type: 'select', label: 'Your photo', hint: 'A cut-out is a square PNG with a see-through background', home: 'photo', default: 'framed', options: [{ value: 'framed', label: 'Ordinary photo' }, { value: 'cutout', label: 'Cut-out' }] }
export const withCutout = (t: TemplateManifest): TemplateManifest => ({ ...t, settings: [...t.settings, CUTOUT] })
/** The button as written, or the template's own words leading to the email address. */
const invite = (p: Pen) => {
  const goal = p.goal()
  if (goal) return goal
  const email = p.section('contact')?.content.items.find(i => i.kind === 'Email')?.value.trim()
  return p.word('touch') && email && /^[^\s@"<>]+@[^\s@"<>]+$/.test(email) ? { href: `mailto:${email.replace(/&/g, '&amp;')}`, label: p.word('touch'), mark: p.mark('whole', 'setting-touch') } : undefined
}
const TOUCH = { touch: ['Words that lead to your email', 'Let’s get in touch'] as [string, string] }

const CARDS: TemplateManifest[] = [
  design('Showcase', 'Bento', 'Neon tiles on midnight blue, each with one job.', '05104a d5fe37 0a1fc8 0a1fc8 16e07a', { font: 'grotesk', photo: 'monogram', shape: 'rounded', words: TOUCH, art: 'twinkle bottom 26' }, p => {
    const h = hues(p), dark = h.d, [first, last] = p.names(), go = invite(p)
    const size = snug(p, 1.55, 124)
    const big = `font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.16)}px;font-weight:bold;`
    const text = p.on(h.a, () => p.c.ink), white = p.on(dark, () => p.c.ink)
    const outline = `1px solid ${white}`
    const picture = p.box({ bg: h.a, radius: 14, css: 'overflow:hidden;' }, () => face(p, 1.5, { radius: '14px' }, 124))
    const pill = go && p.columns([
      `<table cellpadding="0" cellspacing="0" role="none" style="border-collapse:separate;"><tr><td${go.mark} style="border:${outline};border-radius:18px;padding:6px 13px;font-family:${p.font.text};font-size:12px;line-height:18px;white-space:nowrap;"><a href="${go.href}" style="color:${white};text-decoration:none;">${go.label}</a></td></tr></table>`,
      p.box({ border: outline, radius: 16, w: 30, h: 30, align: 'center', valign: 'middle' }, `<a href="${go.href}" style="font-family:Arial,sans-serif;font-size:17px;line-height:30px;color:${p.doc.palette ? white : h.c};text-decoration:none;">&#8599;</a>`)], 5)
    const left = () => p.stack(
      p.line(p.cell({ span: 2, bg: h.a, radius: '14px 14px 14px 0', pad: '10px 12px 0 14px', css: `box-shadow:0 1px 0 ${h.a};` }, () => p.full(p.line(
        p.cell({ valign: 'middle', css: `${big}color:${text};` }, last ? first : p.on(h.a, () => `${first}${p.aside()}`)),
        p.cell({ valign: 'middle', pad: '0 0 0 8px' }, () => job(p) && p.box({ border: `1px solid ${text}`, radius: 16, pad: '4px 11px', full: true }, () => p.stack(p.say(`${job(p)} <span style="font-family:Arial,sans-serif;font-size:16px;line-height:14px;">&nbsp;&#10230;</span>`, 11, text, 'font-weight:bold;')))))))),
      p.line(
        p.cell({ bg: h.a, radius: '0 0 14px 14px', pad: '0 12px 10px 14px', keep: true, w: 146, css: `${big}color:${text};` }, last && `${last} <span style="font-size:0.7em;">&#10040;</span>${p.on(h.a, () => p.aside())}`),
        `<td rowspan="2" width="132" style="width:132px;vertical-align:top;padding:8px 0 0 8px;">${picture}</td>`),
      p.line(p.cell({ keep: true, pad: '8px 0 0 0', valign: 'bottom' }, () => pill || '')))
    const right = () => p.box({ border: outline, radius: 14, pad: '12px 14px', full: true }, () => p.stack(
      p.row(p.logo(48), 0, 'padding-bottom:6px;', ' align="right"') + p.row(details(p, 206, { size: 15, color: white }, { size: 11, gap: 4 })) +
      p.row(p.box({ border: outline, radius: 15, pad: '3px 10px' }, () => tiles(p, { size: 20, color: white, gap: 12 })), 10) + p.flow({}, ['quote'])))
    return p.card({ bg: dark, css: fade(180, '#010208', far(p, dark, h.b)) }, [], () => ink(p, dark, '#ffffff', () =>
      p.block(328, { pad: '14px 6px 14px 14px' }, left) + p.block(264, { pad: '14px 6px 14px 8px' }, right)))
  }),

  design('Showcase', 'Archway', 'You in a bright arch, stepping out of it if you like.', '12151c 1e4dfa 5d636e 1fe37f ffca45', { font: 'grotesk', photo: 'monogram', shape: 'square', words: TOUCH, art: 'memphis bottom 30 12151c 1fe37f ffca45 1e4dfa' }, p => {
    const h = hues(p), [first, last] = p.names(), go = invite(p), cut = p.s.photo === 'cutout', size = Math.min(p.ps(2.1), 176)
    const under = (html: string) => html && `<span style="background-image:linear-gradient(transparent 76%,${h.b} 76%,${h.b} 90%,transparent 90%);">${html}</span>`
    const frame = `1px solid ${mix('#ffffff', h.d, 0.14)}`
    const photo = face(p, 2.1, cut ? { radius: '0' } : { radius: '36px 36px 0 0' }, 176)
    const layers: Layer[] = [
      [`radial-gradient(circle at 0 0,${mix(h.b, '#ffffff', 0.84)},transparent 70%)`, 'left top', '260px 200px'],
      [`radial-gradient(circle at 100% 100%,${mix('#ff7a59', '#ffffff', 0.84)},transparent 70%)`, 'right bottom', '260px 200px'],
      round(h.b, [31, 31], [31, 0], 31, 31, 'right top'), round(h.c, [21, 21], [0, 21], 21, 21, 'left bottom')]
    return p.card({ bg: '#ffffff' }, layers, () => ink(p, '#ffffff', h.d, () =>
      p.block(212, { pad: '18px 8px 18px 38px' }, () => p.stack(p.row(brand(p, h.d, 14), 0, 'padding-bottom:12px;') +
        p.row([under(first), under(last)].filter(Boolean).join('<br>') + p.aside(), 0, `font-family:${p.font.title};font-size:${snug(p, 1.35, 160)}px;line-height:${Math.round(snug(p, 1.35, 160) * 1.12)}px;font-weight:bold;color:${p.c.ink};`) +
        p.say(post(p), 13, p.c.ink, '', 5) + p.flow({}, ['quote']) +
        (go ? p.row(p.columns([`<span${go.mark} style="${p.css(12, p.c.ink, 'font-weight:bold;white-space:nowrap;')}"><a href="${go.href}" style="color:${p.c.ink};text-decoration:none;">${go.label}</a></span>`,
          p.box({ border: frame, bg: '#ffffff', radius: 12, pad: '1px 11px' }, `<a href="${go.href}" style="font-family:Arial,sans-serif;font-size:15px;line-height:18px;color:${p.doc.palette ? p.c.accent : '#12b866'};text-decoration:none;">&#10230;</a>`)], 10, 'middle'), 12) : ''))) +
      p.block(size + 4, { valign: 'bottom', align: 'center', ...(cut && photo ? { css: `background-image:linear-gradient(${h.a},${h.a});background-size:100% 84%;background-position:center bottom;background-repeat:no-repeat;border-radius:36px 36px 0 0;` } : {}), pad: '14px 0 0 0' }, photo) +
      p.block(208, { pad: '20px 12px 18px 26px' }, () => p.stack(p.row(p.items().map(i => p.block(170, { pad: `${p.px(5)}px 0` }, () => p.full(`<tr><td width="24" style="vertical-align:top;${p.css(12, h.d, 'font-weight:bold;')}">${i.letter}</td><td style="vertical-align:top;word-break:break-word;${p.css(11, p.doc.palette ? p.c.muted : '#676d78')}">${i.html}</td></tr>`))).join('')) +
        p.row(p.box({ border: frame, bg: '#ffffff', radius: 14, pad: '2px 10px' }, () => tiles(p, { size: 20, color: p.c.ink, gap: 11 })), 10)))))
  }),

  design('Showcase', 'Aurora', 'Northern lights, from deep indigo to aqua, with a tall condensed name.', '1b1060 2a1790 3b2bb0 3d5af1 1fd1c4', { font: 'condensed/grotesk', photo: 'monogram', shape: 'rounded', art: 'aurora@2 bottom 26 1b1060 1fd1c4 5b7cff 8b5cf6' }, p => {
    const h = hues(p), [first, last] = p.names(), cut = p.s.photo === 'cutout', back = p.doc.palette ? h.a : h.d
    const line = p.doc.palette ? p.on(back, () => p.c.line) : h.c
    const photo = face(p, cut ? 2.15 : 1.75, cut ? { radius: '0' } : { radius: '16px' }, 180)
    const halo = (r: number): Layer => [`radial-gradient(circle at 110px 110px,transparent ${r}px,rgba(255,255,255,0.28) ${r + 0.5}px,rgba(255,255,255,0.28) ${r + 1}px,transparent ${r + 1.5}px)`, 'right 0 bottom 0', '220px 220px']
    return p.card({ bg: back, css: fade(100, h.a, p.doc.palette ? far(p, back, h.c) : `${h.b} 62%,${h.c}`) }, [halo(84), halo(100)], () => ink(p, back, '#ffffff', () =>
      p.block(200, { pad: '22px 10px 20px 36px' }, () => p.stack(
        p.row([first, last].filter(Boolean).join('<br>') + p.aside(), 0, `font-family:${p.font.title};font-size:${snug(p, 1.85, 154)}px;line-height:${Math.round(snug(p, 1.85, 154) * 1.06)}px;font-weight:normal;letter-spacing:0.5px;text-transform:uppercase;color:${p.c.ink};`) +
        p.say(job(p), 12, p.doc.palette ? p.c.ink : '#8df5dc', 'font-weight:bold;', 7) + p.row(p.signs('&#183;', 7, [p.c.ink], 13, 3), 6))) +
      p.block(200, { pad: '20px 10px 20px 0' }, () => p.box({ css: `border-left:1px solid ${line};`, pad: '2px 0 4px 15px' }, () => p.stack(
        p.items().map((i, n) => p.say(i.html, 11, p.c.ink, 'font-weight:bold;word-break:break-word;', n ? 8 : 0)).join('') + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 9 }), 10) + rest(p)))) +
      p.block(200, { pad: cut ? '14px 8px 0 0' : '16px 14px 16px 0', valign: 'bottom' }, () => p.columns([photo, p.logo(28)], 4))))
  }),

  design('Showcase', 'Ember', 'A folded orange corner behind a square portrait.', '1b1b1b ff4d21 c93a12 ff845c fe6a3f', { font: 'humanist', photo: 'monogram', shape: 'square', art: 'embers bottom 30 1b1b1b ff4d21 ff845c ffc27a' }, p => {
    const h = hues(p)
    return p.card({ bg: '#ffffff', border: '1px solid #f1e4df' }, [[`linear-gradient(to bottom right,${h.a} 20%,${h.c} 50%,transparent 50.4%)`, 'left top', '200px 182px']], () => ink(p, '#ffffff', h.d, () =>
      p.block(182, { pad: '12px 0 12px 20px' }, face(p, 2.1, undefined, 160)) +
      p.block(328, { pad: '12px 0 12px 8px' }, () => p.full(
        p.row(p.box({ bg: h.a, full: true, pad: '10px 12px 13px 12px', css: fade(100, h.a, far(p, h.a, h.b)) }, () => ink(p, h.a, '#ffffff', () => p.stack(name(p, 1.2) + caps(p, 4, 10))))) +
        p.row(details(p, 160, { size: 28, bg: h.c, color: on(p, h.c) }, { size: 11, gap: 5 }), 6) + p.row(tiles(p, { size: 18, bg: h.a, color: on(p, h.a) }), 6) + rest(p)))))
  }),

  design('Showcase', 'Diagonal', 'Navy cut twice by gold.', '042742 e69a00 042742 fffd38 111111', { font: 'humanist', photo: 'monogram', art: 'stripes bottom 12 042742 e69a00 042742 ffcf4d' }, p => {
    const h = hues(p), gold = p.on(h.d, () => (p.doc.palette ? p.c.accent : h.b))
    return p.card({ bg: h.d }, [corner(h.a, 'bottom right', 180, 180, 'left top'), corner(h.a, 'top left', 180, 180, 'right bottom')], () => ink(p, h.d, '#ffffff', () =>
      p.block(158, { pad: '28px 0 28px 30px' }, ring(p, 1.55, `2px solid ${h.a}`)) +
      p.block(326, { pad: '18px 0 18px 12px' }, () => p.stack(
        p.row(p.block(168, {}, () => p.stack(`<tr><td style="border-bottom:2px solid ${h.a};padding-bottom:4px;">${p.stack(name(p, 1.2))}</td></tr>`)) + p.block(138, {}, () => p.stack(badge(p, h.a, h.d, 0)))) +
        p.row(details(p, 156, { size: 15, color: gold }, { size: 11, gap: 5 }), 10) + rest(p))) +
      p.block(116, { pad: '0 8px 12px 0', valign: 'bottom', align: 'right', h: 170 }, () => tiles(p, { size: 15, bg: h.c, color: onColor(h.c), line: h.c, length: 18, gap: 4 }))))
  }),

  design('Showcase', 'Orbit', 'A dashed orbit and a sun, on open sky.', '0b2a45 0099fe 0066b0 fffd00 111111', { font: 'humanist', photo: 'monogram', art: 'clouds bottom 40 0099fe 5cc2ff d9f1ff fffd00' }, p => {
    const h = hues(p)
    return p.card({ bg: h.a }, [round(h.b, [13, 13], [14, 14], 28, 28, '46px 14px'), round(h.b, [3.5, 3.5], [5, 5], 10, 10, '156px 24px'), round(h.b, [3, 3], [5, 5], 10, 10, '76px 144px')], () => ink(p, h.a, '#ffffff', () =>
      p.block(186, { pad: '22px 0 22px 48px' }, () => p.box({ border: `2px dashed ${h.b}`, radius: '50%', pad: '3px' }, ring(p, 1.45, `2px solid ${h.b}`, 1, 120))) +
      p.block(306, { pad: '20px 0 20px 12px' }, () => p.stack(name(p, 1.2) + badge(p, h.b, h.d) + p.row(details(p, 146, { size: 16, bg: h.b, color: onColor(h.b), radius: 8 }, { gap: 3 }), 7) + rest(p))) +
      p.block(108, { pad: '16px 0', align: 'right' }, () => p.box({ bg: h.b, radius: '18px 0 0 18px', pad: '9px 14px 9px 16px' }, () => tiles(p, { size: 17, bg: h.c, color: onColor(h.c), radius: 9 })))))
  }),

  design('Showcase', 'Capsule', 'Round at one end, glowing from red to gold.', '7a1500 d03a02 b43200 e67a02 fbbc00', { font: 'humanist', photo: 'monogram', art: 'flow bottom 8 6 7a1500 d03a02 fbbc00 e67a02' }, p => {
    const h = hues(p), first = p.doc.palette ? h.a : '#c31800'
    return p.card({ bg: h.a, radius: '91px 0 0 91px', css: fade(100, first, p.doc.palette ? far(p, h.a, h.c) : `${h.b} 55%,${h.c}`) }, [], () => ink(p, h.a, '#ffffff', () =>
      p.block(164, { pad: '20px 0 20px 20px' }, ring(p, 1.6, `2px solid ${p.c.ink}`, 4, 130)) +
      p.block(328, { pad: '20px 0 20px 12px' }, () => p.stack(name(p, 1.2) + caps(p) + p.row(details(p, 157, { size: 13, bg: p.c.ink, color: h.a }, { gap: 3 }), 8) + rest(p))) +
      p.block(108, { pad: '16px 20px 16px 0', align: 'right' }, () => tiles(p, { size: 16, bg: p.c.ink, color: onColor(p.c.ink), line: p.c.ink, length: 26, down: true }))))
  }),

  design('Showcase', 'Swoop', 'Orange sweeping under a navy sky.', '002641 f3490e b8330a 002641 002641', { font: 'humanist', photo: 'monogram', art: 'waves bottom 28 002641 f3490e ff8a3c ffd166' }, p => {
    const h = hues(p)
    return p.card({ bg: h.a }, [rect(h.d, '100%', 22, 'left top'), round(h.d, [143, 160], [0, 160], 143, 160, 'right 22px', true)], () => ink(p, h.a, '#ffffff', () => {
      const b: Badge = { size: 16, bg: p.c.ink, color: onColor(p.c.ink), radius: 8 }
      return p.block(150, { pad: '38px 0 20px 20px' }, face(p, 1.55, undefined, 130)) +
        p.block(312, { pad: '34px 0 14px 12px' }, () => p.stack(name(p, 1.2) + badge(p, h.d, '#ffffff', 3) +
          p.row(details(p, p.items().length > 3 ? 150 : 290, b, { gap: 2 }), 6) + rest(p))) +
        p.block(138, { pad: '22px 12px 0 0', align: 'right' }, () => tiles(p, { size: 16, bg: h.d, color: '#ffffff', line: p.c.ink, length: 20 }))
    }))
  }),

  design('Showcase', 'Spectrum', 'A sunset in strips above and below, contacts on an apricot tile.', '2a1038 ee4f92 b3266a ffc48c c2286f', { font: 'humanist', photo: 'monogram', art: 'flow@2 own 600x20 2a1038 8b3fe0 ee4f92 ff8a5c' }, p => {
    const h = hues(p), own = !p.doc.palette
    const strip = () => p.artRow()
    return p.card({ bg: h.d }, [], () => p.full(strip() + p.row(p.side(
      p.block(158, { pad: '10px 0 10px 28px' }, () => face(p, 1.55, undefined, 128)) +
      p.block(220, { pad: '10px 4px 10px 12px' }, () => ink(p, h.d, '#ffffff', () => p.stack(name(p, 1.2) + caps(p, 5, 10) + rest(p)))) +
      p.block(222, {}, () => p.full(
        p.line(p.cell({ bg: h.b, pad: '7px 8px 7px 20px', valign: 'middle', h: 83, css: own ? fade(135, '#ffd9ad', '#ffb07a') : '' }, () => ink(p, h.b, h.d, () => details(p, 188, { size: 13, bg: h.d, color: '#ffffff' }, { gap: 2 })))) +
        p.line(p.cell({ bg: h.c, h: 45, align: 'center', valign: 'middle', keep: true }, () => tiles(p, { size: 18, bg: h.d, color: '#ffffff', line: '#ffffff', length: 28 }))))))) + strip()))
  }),

  design('Showcase', 'Hexagon', 'A six-sided portrait between two green waves.', '141414 01432a 01432a f0323c 9aa5a0', { font: 'humanist', photo: 'monogram', shape: 'square', art: 'honey bottom 22 01432a 0b7a4b f0323c 9ad9b7' }, p => {
    const h = hues(p), white = '#ffffff', hex = 'clip-path:polygon(50% 0,94% 25%,94% 75%,50% 100%,6% 75%,6% 25%);'
    const layers: Layer[] = [
      edged(h.a, h.b, 40, [46, -5], 'right top'), rect(h.a, 122, 29, 'right top'), round(white, [183, 183], [171, 183], 170, 40, 'right top'),
      edged(h.a, h.b, 40, [124, 45], 'left bottom'), rect(h.a, 122, 29, 'left bottom'), round(white, [183, 183], [-1, -143], 170, 40, 'left bottom')]
    const photo = face(p, 1.65, { css: hex }, 130)
    return p.card({ bg: white, border: '1px solid #e6ebe8' }, layers, () => ink(p, white, h.d, () =>
      p.block(238, { pad: '40px 8px 36px 26px', align: 'right' }, () => details(p, 200, { size: 13, bg: h.a, color: on(p, h.a) }, { right: true, gap: 4 })) +
      p.block(134, { pad: '20px 0', align: 'center' }, photo && p.box({ bg: h.b, pad: '2px', css: p.doc.style.photoShape ? '' : hex }, photo)) +
      p.block(226, { pad: '38px 24px 34px 12px' }, () => p.stack(name(p, 1.2) + caps(p, 5, 10) + p.row(tiles(p, { size: 17, bg: h.a, color: on(p, h.a), radius: 9 }), 9) + rest(p)))))
  }),

  design('Showcase', 'Leaf', 'Deep blue with two round corners, and a portrait to match.', '001d86 0a55c4 0a55c4 0673e8 001d86', { font: 'humanist', photo: 'monogram', shape: 'square', art: 'petals bottom 24 6 001d86 0a8cff 7fd1ff ffffff' }, p => {
    const h = hues(p), from = p.doc.palette ? h.a : h.b
    return p.card({ bg: h.a, radius: '0 91px 0 91px', css: `overflow:hidden;${fade(95, from, far(p, h.a, h.c))}` }, [corner(mix(h.a, '#000000', 0.25), 'bottom right', 46, 64, 'left top'), corner(mix(h.a, '#ffffff', 0.12), 'top left', 40, 86, 'right bottom')], () => ink(p, h.a, '#ffffff', () =>
      p.block(170, { pad: '30px 0 30px 34px' }, face(p, 1.5, { radius: '0 45% 0 45%' }, 132)) +
      p.block(330, { pad: '26px 0 22px 12px' }, () => p.stack(name(p, 1.2) + caps(p, 5, 10) + p.row(details(p, 159, { size: 13, bg: p.c.ink, color: h.a }, { gap: 3 }), 6) +
        p.row(p.block(160, { pad: '8px 0' }, () => p.box({ bg: p.c.ink, w: 148, h: 2, keep: true }, '')) + p.block(120, {}, () => tiles(p, { size: 15, color: p.c.ink, gap: 6 })), 4) + rest(p)))))
  }),

  design('Showcase', 'Lava', 'Violet drops pour in from two corners.', '3c0a93 5609d7 5609d7 7a1fc8 2a2a2a', { font: 'humanist', photo: 'monogram', art: 'blobs bottom 32 2b0670 8b3dff c46bff ff8ad8' }, p => {
    const h = hues(p), white = '#ffffff', grey = p.doc.palette ? p.c.muted : '#55505f'
    const deep = far(p, h.a, h.b)
    const layers: Layer[] = [
      [`linear-gradient(90deg,${h.a} 40%,${deep})`, 'left top', '178px 54px'], round(h.a, [78, 78], [25, 30], 230, 112, 'left top'), round(deep, [33, 33], [193, 9], 230, 112, 'left top'), round(white, [45, 45], [142, 69], 230, 112, 'left top'),
      [`linear-gradient(270deg,${h.a} 40%,${deep})`, 'right bottom', '178px 54px'], round(h.a, [78, 78], [205, 82], 230, 112, 'right bottom'), round(deep, [33, 33], [37, 103], 230, 112, 'right bottom'), round(white, [45, 45], [88, 43], 230, 112, 'right bottom'),]
    return p.card({ bg: white, border: '1px solid #ece8f5' }, layers, () => ink(p, white, h.d, () =>
      p.block(250, { pad: '50px 8px 26px 90px', align: 'right' }, () => p.stack(name(p, 1.1, `color:${p.doc.palette ? p.c.ink : h.a};`, 145) + p.caps(job(p), 10, grey, 5, 0.3) + p.row(tiles(p, { size: 17, bg: h.a, color: on(p, h.a), radius: 9 }), 9) + rest(p))) +
      p.block(126, { pad: '24px 0' }, ring(p, 1.5, `2px solid ${h.a}`, 1, 120)) +
      p.block(222, { pad: '10px 0 62px 4px' }, () => details(p, 150, { size: 16, bg: h.a, color: on(p, h.a), radius: 8 }, { gap: 3 }))))
  }),

  design('Showcase', 'Switchboard', 'White on one side, a black panel of orange keys on the other.', '1c1c1c f99706 9a5a00 2b2b2b 1c1c1c', { font: 'humanist', photo: 'monogram', art: 'bulbs bottom 20 1c1c1c f99706 6b5a3a ffd68a' }, p => {
    const h = hues(p), bar = mix(h.d, '#ffffff', 0.08)
    return p.card({ bg: h.d, border: `1px solid ${mix(h.d, '#ffffff', 0.8)}` }, [], () =>
      p.block(328, { bg: '#ffffff', h: 182, valign: 'middle', align: 'center' }, () => ink(p, '#ffffff', h.d, () => p.columns([
        p.aligned('right', () => p.stack(name(p, 1.1) + caps(p, 5, 10) + p.row(tiles(p, { size: 17, bg: h.a, color: onColor(h.a), line: h.a, length: 22 }), 10) + rest(p))), ring(p, 1.5, `3px solid ${h.a}`, 0, 116)], 12, 'middle'))) +
      p.block(268, { pad: '18px 0' }, () => ink(p, h.d, '#ffffff', () => p.full(p.items().map(i => p.line(
        p.cell({ bg: h.a, w: 31, h: 29, align: 'center', valign: 'middle' }, glyph(p, i.kind, { size: 17, color: on(p, h.a) })),
        p.cell({ bg: bar, pad: '4px 8px 4px 11px', valign: 'middle', css: p.css(11, p.on(bar, () => p.c.ink), 'line-height:15px;word-break:break-word;') }, i.html))).join(p.gap(6))))))
  }),

  design('Showcase', 'Slant', 'Everything leans: the portrait, the corners, the slivers.', TEAL, { ...TEAL_LOOK, shape: 'square', art: 'chevrons bottom 14 262626 1cb3b8 1cb3b8 1cb3b8' }, p => {
    const h = hues(p), size = Math.min(p.ps(1.5), 124)
    return p.card({ bg: '#ffffff', border: '1px solid #e3ecec', css: fade(100, '#ffffff 35%', `${h.c} 60%`, '#ffffff') }, [slant(h.a, 252, 14, 50, 28, 'left top'), slant(h.a, 72, 14, 112, 26, 'right bottom')], () => ink(p, '#ffffff', GREY, () =>
      p.block(248, { pad: '30px 0 16px 0', align: 'center' }, () => p.stack(p.row(layered([slant2(h.d, 16, 56, `${98 - size / 2}px 34px`), slant2(h.a, 40, 42, `${40 + size}px bottom`), rect(h.a, 50, 1, `84px top`), rect(h.a, 60, 1, '110px bottom')], p.box({ align: 'center', pad: '9px 60px 9px 62px' }, face(p, 1.5, { css: 'clip-path:polygon(0 0,76% 0,100% 100%,24% 100%);' }, 124)))) + p.row(tealTiles(p), 12, 'padding-left:84px;'))) +
      p.block(328, { pad: '20px 6px 34px 10px' }, () => tealText(p, 155, 6))))
  }),

  design('Showcase', 'Overlap', 'A framed portrait in coral, with a second frame slipped behind.', '33262b e6455a b82c42 3a1a2e ffe9ec', { ...TEAL_LOOK, shape: 'square', art: 'tiles bottom 28 3a1a2e e6455a ffe9ec ffb84d' }, p => {
    const h = hues(p), line = mix(h.d, '#ffffff', 0.35), size = Math.min(p.ps(1.5), 124) + 8
    const layers: Layer[] = [rect(h.a, 43, 130, 'left 48px'), rect(h.a, 104, 33, 'right top')]
    const frames: Layer[] = [rect(line, size * 0.7, 2, 'left top'), rect(line, 2, size * 0.35, 'left top'), rect(line, size * 0.5, 2, 'right bottom'), rect(line, 2, size * 0.8, 'right bottom')]
    return p.card({ bg: '#ffffff', border: '1px solid #e3ecec' }, layers, () => ink(p, '#ffffff', GREY, () =>
      p.block(300, { pad: '14px 0 14px 22px' }, () => p.stack(p.row(brand(p, h.d)) + p.row(layered(frames, p.box({ pad: '9px' }, ring(p, 1.5, `4px solid ${h.a}`))), 8, 'padding-left:84px;') + p.row(p.box({ bg: h.a, pad: '4px 10px' }, () => tealTiles(p, '#ffffff', onColor('#ffffff'))), 6, 'padding-left:150px;'))) +
      p.block(298, { pad: '38px 16px 20px 20px' }, () => tealStack(p))))
  }),

  design('Showcase', 'Tide', 'A deep blue wave rises to meet the portrait.', '1f2a3d 1f6fe0 1a55b0 0b2550 e3eefc', { ...TEAL_LOOK, art: 'sea bottom 26 0b2550 1f6fe0 e3eefc 7fb6ff' }, p => {
    const h = hues(p), white = '#ffffff'
    return p.card({ bg: white, border: '1px solid #e3ecec' }, [rect(h.a, '100%', 78, 'left bottom'), round(white, [160, 120], [-10, 70], 235, 225, 'left bottom'), round(white, [225, 95], [207, 110], 390, 225, 'right bottom'), round(h.d, [118, 60], [95, -22], 190, 40, '340px top')], () => ink(p, white, GREY, () =>
      p.block(292, {}, () => p.full(p.row(brand(p, h.d), 14, 'padding-left:20px;') + p.row(p.box({ border: `4px solid ${white}`, radius: '50%' }, face(p, 1.55, undefined, 124)), 6, '', ' align="center"') +
        p.row(p.box({ bg: h.d, pad: '12px 20px 14px 20px' }, () => tealTiles(p, h.a, on(p, h.a))), 0, '', ' align="center"'))) +
      p.block(304, { pad: '50px 0 56px 10px' }, () => tealText(p, 146))))
  }),

  design('Showcase', 'Crescent', 'A sweep of violet curls round the portrait, under a gold moon.', '2a2438 7a4be0 5b31b8 221546 efe8fd', { ...TEAL_LOOK, art: 'night bottom 34 221546 7a4be0 5b31b8 ffd98a' }, p => {
    const h = hues(p), white = '#ffffff', size = Math.min(p.ps(1.55), 124)
    return p.card({ bg: white, border: '1px solid #e3ecec', css: fade(100, '#ffffff 40%', h.c) }, [round(h.a, [190, 170], [330, 130], 240, 226, 'left top', true), rect(h.d, 37, 37, 'left top'), rect(white, 25, '100%', 'right top'), rect(h.a, 22, '100%', 'right top'), rect(h.d, 22, 75, 'right center')], () => ink(p, white, GREY, () =>
      p.block(254, { pad: '46px 0 40px 72px' }, () => layered([rect(h.a, 40, 34, `${size - 26}px bottom`)], p.box({ border: `5px solid ${white}`, radius: '50%', bg: white }, face(p, 1.55, undefined, 124)))) +
      p.block(326, { pad: '18px 18px 16px 10px' }, () => p.stack(p.row(tealText(p, 149, 4)) + p.row(tealTiles(p), 8, '', ' align="right"')))))
  }),

  design('Showcase', 'Tab', 'A green tab holds the portrait; a stripe closes the page.', '22302a 1f9d57 14713d 12301f e4f6ea', { ...TEAL_LOOK, art: 'lines bottom 26 12301f 1f9d57 d5f2df 8ce0a8' }, p => {
    const h = hues(p), white = '#ffffff'
    return p.card({ bg: white, border: '1px solid #e3ecec' }, [rect(h.a, 120, 70, 'left 76px'), rect(h.a, 22, '100%', 'right top')], () => ink(p, white, GREY, () =>
      p.block(262, { pad: '34px 0 14px 72px' }, () => p.stack(p.row(p.box({ border: `1px solid ${mix(h.a, white, 0.5)}`, radius: '50%' }, p.box({ border: `6px solid ${white}`, radius: '50%', bg: white }, face(p, 1.55, undefined, 124)))) + p.row(tealTiles(p), 10, 'padding-left:36px;'))) +
      p.block(326, { pad: '20px 24px 20px 6px' }, () => tealText(p, 147, 4))))
  }),

  design('Showcase', 'Facet', 'Orange and black cut at an angle around the edges.', '2e2822 e8710a a84f00 2a211b fff0e0', { ...TEAL_LOOK, shape: 'square', art: 'prism bottom 28 2a211b e8710a b85400 ffe0c2' }, p => {
    const h = hues(p), white = '#ffffff'
    return p.card({ bg: white, border: '1px solid #e3ecec', css: fade(100, '#ffffff 40%', h.c) }, [slant(h.a, 239, 21, 118, 40, 'left top'), slant(h.a, 239, 61, 148, 118, 'left 108px'), corner(h.a, 'bottom left', 84, 100, 'right top'), rect(h.a, 28, 112, 'right top'), rect(h.d, 28, 114, 'right bottom'), slant(h.a, 239, 14, 82, 27, '154px 154px')], () => ink(p, white, GREY, () =>
      p.block(250, { pad: '62px 0 40px 82px' }, p.box({ border: `7px solid ${white}` }, face(p, 1.3, undefined, 110))) +
      p.block(326, { pad: '18px 20px 14px 6px' }, () => p.stack(p.row(tealText(p, 149, 34)) + p.row(tealTiles(p), 9, 'padding-left:80px;')))))
  }),
]

/** Shapes behind one part of a card. */
export function layered(layers: Layer[], html: string) {
  return html && layers.reduceRight((inner, [image, place, size]) => `<table cellpadding="0" cellspacing="0" role="none"><tr><td style="background-image:${image};background-position:${place};background-size:${size};background-repeat:no-repeat;">${inner}</td></tr></table>`, html)
}
/** A narrow leaning sliver. */
function slant2(color: string, w: number, h: number, place: string): Layer {
  return [`linear-gradient(75deg,transparent 30%,${color} 31%,${color} 68%,transparent 69%)`, place, `${w}px ${h}px`]
}
/** As tealText, with the details one under another on a pale panel. */
function tealStack(p: Pen) {
  const h = hues(p)
  const [first, last] = p.names()
  return p.stack(p.row(`<span style="color:${p.doc.palette ? p.c.accent : h.a};">${first}</span> ${last}${p.aside()}`, 0, `font-family:${p.font.title};font-size:${p.ns(0.95)}px;line-height:${p.ns(1.25)}px;font-weight:bold;color:${GREY};`) + p.say(post(p), 11, GREY) + rest(p) +
    p.row(p.box({ bg: h.c, pad: '8px 16px 8px 12px' }, () => ink(p, h.c, GREY, () => details(p, 210, { size: 14, bg: h.a, color: onColor(h.a), radius: 7 }, { gap: 2 }))), 10))
}

const CUT = ['archway', 'aurora']
export const SHOWCASE: readonly TemplateManifest[] = CARDS.map(t => ({ ...(CUT.includes(t.id) ? withCutout(t) : t), wide: 600 }))
