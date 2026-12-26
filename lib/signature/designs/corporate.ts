/**
 * Business banners: one strong shape, two or three colours, everything easy to find.
 * A cell with a set height has no padding above or below: some mail apps would add it to the height, some would not.
 */
import { mix, onColor } from '../color'
import type { Layer, Pen } from '../render'
import type { TemplateManifest } from '../types'
import { design } from './design'
import { centred, corner, details, face, fade, far, glyph, hues, ink, layered, on, post, rect, round, slant, snug, tiles, withCutout } from './showcase'

const WHITE = '#ffffff', EDGE = '1px solid #dfe4ea'
/** The design's strong colour as text on white, or the palette's. */
const tone = (p: Pen) => (p.doc.palette ? p.c.accent : p.t.colors.link)
const soft = (p: Pen) => (p.doc.palette ? p.c.muted : '#565d68')

/** First names in one colour, the last in another, then the role. */
const who = (p: Pen, o: { k: number; room: number; last?: string; css?: string; lastCss?: string; role?: string; break?: boolean; size?: number }) => {
  const [first, last] = p.names(), size = snug(p, o.k, o.room)
  const second = last && `<span style="${o.last ? `color:${o.last};` : ''}${o.lastCss ?? ''}">${last}</span>`
  return p.row([first, second].filter(Boolean).join(o.break ? '<br>' : ' ') + p.aside(), 0, `font-family:${p.font.title};font-size:${size}px;line-height:${Math.round(size * 1.12)}px;font-weight:bold;color:${p.c.ink};${o.css ?? ''}`) +
    p.say(post(p), o.size ?? 13, o.role ?? soft(p), '', 2)
}
/** The logo, or the organization's first letter on a tile over its name. */
const crest = (p: Pen, tile: string, color: string, o: { beside?: boolean; size?: number } = {}) => {
  const logo = p.logo(o.beside ? 84 : 96), org = p.field('organization')
  if (logo || !org) return logo
  const s = o.beside ? 24 : 36, size = o.size ?? (o.beside ? 13 : 17)
  const letter = p.initials(p.section('identity')!.content.organization).slice(0, 1).toUpperCase().replace(/[<>&"]/g, '')
  const mark = p.box({ bg: tile, w: s, h: s, radius: `${s / 4}px 0`, align: 'center', valign: 'middle', keep: true }, () => `<span style="font-family:${p.font.title};font-size:${Math.round(s * 0.56)}px;line-height:${s}px;font-weight:bold;color:${tile === WHITE ? onColor(tile) : on(p, tile)};">${letter}</span>`)
  const name = `<span style="font-family:${p.font.title};font-size:${size}px;line-height:${size + 6}px;font-weight:bold;color:${color};">${org}</span>`
  return o.beside ? p.columns([mark, name], 8, 'middle') : p.stack(p.row(mark) + p.row(name, 6))
}
/** Contact signs in round badges, on one unbroken bar, or as beads on a thread. */
const rail = (p: Pen, bg: string, look: 'round' | 'bar' | 'thread' = 'round') => {
  const items = p.items(), s = 20, color = on(p, bg), end = items.length - 1
  return p.stack(items.map((i, n) => {
    const pad = p.px((look === 'thread' ? 4 : 3) - (items.length > 3 ? 1.5 : 0))
    const sign = look !== 'bar'
      ? `<td width="${s}" style="padding:${pad}px 0;${end && look === 'thread' ? `background-image:linear-gradient(${bg},${bg});background-repeat:no-repeat;background-size:2px ${n && n < end ? 100 : 50}%;background-position:center ${n === 0 ? 'bottom' : 'top'};` : ''}"><div style="width:${s}px;padding:4px 0;background-color:${bg};border-radius:${s / 2}px;line-height:12px;">${centred(p.sign(i.kind, 12, color)) || '&nbsp;'}</div></td>`
      : `<td width="${s}" align="center" bgcolor="${bg}" style="background-color:${bg};padding:${pad}px 0;border-radius:${n ? 0 : '10px 10px'} ${n ? '0' : ''} ${n === end ? '10px 10px' : '0 0'};">${glyph(p, i.kind, { size: 15, color })}</td>`
    return `<tr>${sign}<td style="padding:${pad}px 0 ${pad}px 10px;word-break:break-word;${p.css(11, soft(p))}">${i.html}</td></tr>`
  }).join(''))
}
/** Details under small headings, side by side while there is room. */
const labelled = (p: Pen, w: number, label: string, value: string) => p.items().map(i =>
  p.block(w, { pad: `${p.px(4)}px 8px ${p.px(2)}px 0`, valign: 'top' }, `<span style="${p.css(10, label, 'font-weight:bold;')}">${i.kind === 'Other' ? 'Also' : i.kind}</span><br><span style="${p.css(11, value, 'word-break:break-word;')}">${i.html}</span>`)).join('')
/** A name size at which the whole name stays on one line. */
const oneLine = (p: Pen, k: number, room: number) => Math.max(15, Math.min(p.ns(k), Math.floor(room / (0.58 * [...(p.section('identity')?.content.name.trim() || 'Your name')].length))))
/** The portrait. Initials in its place stand on a deep shade, clear of the shapes around it. */
const portrait = (p: Pen, k: number, own: Parameters<typeof face>[2], most: number, fill = mix(hues(p).a, '#000000', 0.42)) => {
  const before = p.c
  p.c = { ...before, fill, onFill: onColor(fill) }
  try { return face(p, k, own, most) } finally { p.c = before }
}
/** Keeps a block level with the top of the card, however tall its neighbour. */
const atTop = (html: string) => html.replace('vertical-align:middle;', 'vertical-align:top;')
/** About how tall a column of name, role and details stands, so a panel beside it can match. */
const column = (p: Pen, chars: number, least: number) => {
  const i = p.section('identity')?.content, lines = (v = '') => Math.max(1, Math.ceil([...v.trim()].length / chars))
  const items = (p.section('contact')?.content.items ?? []).filter(x => x.value.trim())
  return Math.max(least, 78 + lines(i?.name) * 26 + lines(i?.title) * 18 + items.reduce((n, x) => n + 7 + lines(x.value) * 17, 0) + (p.section('button')?.content.url.trim() ? 46 : 0))
}
const dots = (p: Pen, color: string, w = 49, h = 21) =>
  p.box({ w, h, keep: true, css: `background-image:radial-gradient(circle,${color} 1.3px,transparent 1.8px);background-size:7px 7px;` }, '')
const picks = (p: Pen, bg: string, color = on(p, bg), gap = 6) => tiles(p, { size: 20, bg, color, radius: 10, gap })
const more = (p: Pen) => p.flow({}, ['button'])
const words = (p: Pen) => p.flow({}, ['quote'])
/** The company's corner: its mark, its line, its links, centred. */
const company = (p: Pen, tile: string, name: string, links = picks(p, tile)) => p.aligned('center', () => p.stack(p.row(crest(p, tile, name), 0, '', ' align="center"') + words(p) + p.row(links, 12, '', ' align="center"')))

const CARDS: TemplateManifest[] = [
  design('Corporate', 'Compass', 'Navy on white, with a ring the portrait steps out of.', '1b2532 12304f 12304f 2f5b8a e9eef4', { font: 'rounded/humanist', photo: 'monogram', art: 'lines bottom 16 12304f 7fa6cf 3f6c9c c9dcf0' }, p => {
    const h = hues(p), bg = '#fbfcfd', s = Math.min(p.ps(1.45), 116), all = s + 40, r = all / 2
    const lines = (angle: number, place: string): Layer => [`linear-gradient(${angle}deg,transparent 21px,${h.a} 21.6px,${h.a} 22.4px,transparent 23px,transparent 53px,${h.a} 53.6px,${h.a} 54.4px,transparent 55px)`, place, '78px 78px']
    const layers: Layer[] = [lines(135, 'left top'), lines(315, 'right bottom'), round(h.a, [11, 11], [27, 27], 40, 40, 'left top'), round(h.a, [11, 11], [13, 13], 40, 40, 'right bottom')]
    const arc: Layer = [`radial-gradient(circle,transparent ${r - 11}px,${h.a} ${r - 10.4}px,${h.a} ${r - 0.8}px,transparent ${r}px)`, 'center', `${all}px ${all}px`]
    return p.card({ bg, border: EDGE }, layers, () => ink(p, bg, h.d, () =>
      p.block(212, { pad: '22px 0 22px 38px' }, () => { const photo = portrait(p, 1.45, { radius: '0 50% 50% 50%', css: `border:5px solid ${bg};` }, 116); return photo && layered([arc], p.box({ pad: '15px' }, photo)) }) +
      p.block(230, { pad: '18px 0' }, () => p.box({ css: `border-left:3px solid ${h.a};`, pad: '4px 0 6px 20px' }, () => p.stack(who(p, { k: 1.05, room: 200 }) + p.dash(30, 2, h.a, 7) + p.row(rail(p, h.a), 7) + more(p)))) +
      p.block(154, { pad: '18px 0' }, () => p.box({ css: `border-left:3px solid ${h.a};`, pad: '16px 0 16px 14px', w: 126, align: 'center' }, () => company(p, h.a, h.d)))))
  }),

  design('Corporate', 'Meridian', 'Clear blue discs at the edges and an orbit round the portrait.', '1d2a33 14a3da 0a759f 0e7fa9 e2f4fb', { font: 'rounded/humanist', photo: 'monogram', art: 'waves bottom 16 0e7fa9 14a3da 7fd3f2 e2f4fb' }, p => {
    const h = hues(p), s = Math.min(p.ps(1.6), 126), all = s + 30, r = all / 2, k = (r - 2) * 0.7071
    const dot = (color: string, x: number, y: number): Layer => round(color, [5.5, 5.5], [6, 6], 12, 12, `${Math.round(r + x * k - 6)}px ${Math.round(r + y * k - 6)}px`)
    return p.card({ bg: WHITE, border: EDGE }, [round(h.a, [70, 70], [70, 0], 70, 70, 'right top'), round(h.b, [62, 40], [62, 0], 124, 40, '372px top')], () => ink(p, WHITE, h.d, () =>
      p.block(224, { pad: '0 0 0 28px', h: 200, valign: 'bottom', css: `background-image:radial-gradient(circle at 0 100%,${h.b} 57px,transparent 57.6px);` }, () => p.stack(p.gap(14) + p.row(crest(p, h.a, h.d, { beside: true })) + p.row(p.stack(who(p, { k: 1.1, room: 190, last: tone(p) }) + words(p) + more(p)), 14) +
        // With no links to stand on it, the words stay clear of the disc in the corner.
        (p.row(p.box({ bg: h.a, w: 142, h: 48, radius: '50% 50% 0 0 / 100% 100% 0 0', align: 'center', valign: 'middle' }, () => tiles(p, { size: 20, bg: WHITE, color: p.doc.palette ? '#1b2532' : h.b, radius: 10, gap: 6 })), 18, 'padding-left:36px;') || p.gap(64)))) +
      p.block(172, { pad: '20px 0', align: 'center' }, () => { const photo = portrait(p, 1.6, undefined, 126); return photo && layered([dot(h.a, -1, -1), dot(h.b, 1, 1), dot(h.a, -1, 1)], p.box({ border: `3px solid ${h.a}`, css: `border-right-color:${h.b};border-left-color:transparent;`, radius: '50%', pad: '9px' }, p.box({ border: `3px solid ${h.a}`, radius: '50%' }, photo))) }) +
      p.block(200, { pad: '50px 8px 10px 22px' }, () => rail(p, h.a))))
  }),

  design('Corporate', 'Gateway', 'The portrait in a green doorway, contact signs on one bar.', '32383d 16a75f 0b7d44 0f8a4d e5f6ed', { font: 'rounded/humanist', photo: 'monogram', art: 'flow bottom 6 0f8a4d 16a75f 8fdcb4 0b6b3a' }, p => {
    const h = hues(p)
    return p.card({ bg: WHITE, border: EDGE }, [round(h.a, [62, 62], [62, 60], 21, 120, 'right center')], () => ink(p, WHITE, h.d, () =>
      p.block(214, { pad: '18px 0' }, () => { const photo = portrait(p, 1.6, undefined, 126); return photo && p.box({ bg: h.a, radius: '0 90px 90px 0', pad: '9px 9px 9px 42px' }, () => p.box({ bg: WHITE, radius: '50%', pad: '11px', css: `background-image:linear-gradient(${WHITE} 60%,${h.a} 60.4%);` }, () => portrait(p, 1.6, undefined, 126))) }) +
      p.block(224, { pad: '18px 0 18px 10px' }, () => p.stack(who(p, { k: 1.05, room: 200, last: tone(p), lastCss: 'font-weight:normal;', css: 'text-transform:uppercase;' }) + p.dash(30, 2, h.a, 6) + p.row(rail(p, h.a, 'bar'), 9) + more(p))) +
      p.block(156, { pad: '18px 0' }, () => p.box({ css: `border-left:2px solid ${h.a};`, pad: '14px 0', w: 128, align: 'center' }, () => company(p, h.a, h.d)))))
  }),

  design('Corporate', 'Vanguard', 'A blue arrow drives into the portrait and out the other side.', '2f353d 0b63dc 0a55bd 0a4aa8 e6f0fd', { font: 'rounded/humanist', photo: 'monogram', shape: 'square', art: 'chevrons bottom 12 0a4aa8 7fb2ff 7fb2ff 7fb2ff' }, p => {
    const h = hues(p), point = (left: string) => `clip-path:polygon(0 0,74% 0,100% 50%,74% 100%,0 100%${left});`
    return p.card({ bg: WHITE, border: EDGE }, [], () => ink(p, WHITE, h.d, () =>
      p.block(170, { bg: h.a, h: 200, valign: 'middle', align: 'center', pad: '0 0 0 14px' }, () => ink(p, h.a, WHITE, () => company(p, p.c.ink === WHITE ? WHITE : h.d, p.c.ink, tiles(p, { size: 20, bg: p.c.ink, color: h.a, radius: 10, gap: 6 })))) +
      p.block(210, {}, () => { const css = p.doc.style.photoShape ? '' : point(''), photo = portrait(p, 2.64, { css: point(',26% 50%') }, 200); return photo && p.box({ bg: h.a, pad: '0 9px 0 0', css }, () => portrait(p, 2.64, { css: `${point(',26% 50%')}` }, 200)) }) +
      p.block(216, { pad: '16px 6px 16px 10px' }, () => p.stack(who(p, { k: 1.05, room: 190, last: tone(p), lastCss: 'font-weight:normal;', css: 'text-transform:uppercase;' }) + p.dash(30, 2, h.a, 6) + p.row(rail(p, h.a), 8) + more(p)))))
  }),

  design('Corporate', 'Relay', 'A warm sash behind a ringed portrait, contacts on a thread.', '2f343b f5822f b04a0a ffb27d fff1e6', { font: 'rounded/humanist', photo: 'monogram', art: 'flow bottom 6 f5822f ffb27d ffd9bd e0641a' }, p => {
    const h = hues(p), n = 200, r = 40
    // A sash from corner to corner: a band, its ends squared off, then rounded.
    const sash: Layer[] = [[`linear-gradient(45deg,transparent ${141.4 - r}px,${h.a} ${141.9 - r}px,${h.a} ${141 + r}px,transparent ${141.4 + r}px)`, 'center', `${n}px ${n}px`],
      corner(WHITE, 'bottom right', 96, 96, 'left top'), corner(WHITE, 'top left', 96, 96, 'right bottom'), round(h.a, [r, r], [48, 48], 96, 96, 'left top'), round(h.a, [r, r], [48, 48], 96, 96, 'right bottom')]
    return p.card({ bg: WHITE, border: EDGE }, [], () => ink(p, WHITE, h.d, () =>
      p.block(214, { pad: '0 0 0 12px' }, () => { const photo = portrait(p, 1.42, undefined, 112); return photo && layered(sash, p.box({ w: n, h: n, align: 'center', valign: 'middle' }, p.box({ border: `7px solid ${WHITE}`, bg: h.a, radius: '50%', pad: '8px' }, photo).replace('<table', '<table align="center"'))) }) +
      p.block(226, { pad: '16px 0 16px 14px' }, () => p.stack(who(p, { k: 1.05, room: 200, last: tone(p), lastCss: 'font-weight:normal;', css: 'text-transform:uppercase;' }) + p.dash(56, 2, h.a, 6) + p.row(rail(p, h.a, 'thread'), 7) + more(p))) +
      p.block(150, { pad: '18px 0' }, () => p.box({ css: `border-left:2px solid ${h.a};`, pad: '14px 0', w: 136, align: 'center' }, () => company(p, h.a, h.d)))))
  }),

  withCutout(design('Corporate', 'Boardroom', 'Name on navy, details on white, the portrait in a pale arch between.', '0c1a4b 0c1f7a 0c1f7a 8fe0f2 8fe0f2', { font: 'gothic/segoe', photo: 'monogram', shape: 'square', art: 'foil bottom 6 0c1f7a 3557d6 8fe0f2 ffffff' }, p => {
    const h = hues(p), cut = p.s.photo === 'cutout', count = p.items().length, many = count > 4
    return p.card({ bg: WHITE, border: EDGE }, [], () => ink(p, WHITE, h.d, () =>
      atTop(p.block(330, {}, () => p.full(
        p.line(p.cell({ bg: h.a, h: 98, pad: '0 8px 0 28px', valign: 'middle' }, () => ink(p, h.a, WHITE, () => p.stack(p.name(oneLine(p, 1.55, 285), `font-weight:bold;color:${p.c.ink};`) + p.row(post(p) && p.box({ bg: h.b, radius: 12, pad: '3px 13px' }, () => ink(p, h.b, h.d, () => p.stack(p.say(post(p), 11, p.c.ink, 'font-weight:bold;')))), 6))))),
        p.line(p.cell({ h: 102, pad: '0 6px 0 28px', valign: 'middle' }, () => p.stack(p.row(details(p, many ? 147 : 280, { size: 18, color: h.a }, { gap: count === 4 ? 1 : 3 })) + words(p) + more(p) + (count > 4 || p.section('button')?.content.url.trim() ? p.gap(10) : ''))))))) +
      atTop(p.block(268, { h: 200, valign: 'bottom', align: 'center', css: `background-image:linear-gradient(${h.a} 98px,transparent 98.5px);` }, () => {
        const photo = portrait(p, 1.95, cut ? { radius: '0' } : { radius: '76px 76px 0 0' }, 146), org = p.logo(92) || p.field('organization')
        const body = p.stack(p.row(photo && p.box({ bg: h.b, radius: '84px 84px 0 0', pad: cut ? '0 8px' : '8px 8px 0 8px' }, photo), 0, '', ' align="center"') +
          p.row(p.box({ bg: h.a, w: 236, radius: '18px 0 0 18px', pad: '7px 12px 7px 16px', keep: !!org }, () => ink(p, h.a, WHITE, () => p.full(p.line(p.cell({ valign: 'middle', css: p.css(12, p.c.ink, 'font-weight:bold;') }, org), p.cell({ valign: 'middle', align: 'right' }, () => tiles(p, { size: 18, color: p.c.ink, gap: 8 })))))), 0, '', ' align="right"'))
        return body && layered([[`radial-gradient(circle at 60px 0,transparent 26px,${h.b} 26.6px,${h.b} 43px,transparent 43.6px)`, 'right top', '60px 46px']], body)
          .replace('<table', '<table align="right"')
      }))))
  })),

  design('Corporate', 'Keynote', 'Royal blue, a white tab for the logo, the portrait framed like a screen.', '0b1c52 2456e6 1d48c8 1a43c4 dfe8ff', { font: 'gothic/segoe', photo: 'monogram', shape: 'rounded', art: 'lines bottom 16 1a43c4 9db8ff dfe8ff 5f86f5' }, p => {
    const h = hues(p), dim = mix(h.a, '#000000', 0.12), panel = p.doc.palette ? mix(h.a, '#000000', 0.3) : '#143398'
    return p.card({ bg: h.a }, [round(dim, [210, 150], [0, 150], 210, 150, 'left bottom'), round(dim, [170, 150], [190, 0], 190, 150, 'right top')], () => ink(p, h.a, WHITE, () =>
      p.block(330, { pad: '0 0 16px 28px' }, () => p.stack(
        p.row(p.logo(1) || p.field('organization') ? p.box({ bg: WHITE, radius: '0 0 12px 12px', pad: '11px 16px 10px 14px' }, () => ink(p, WHITE, h.d, () => crest(p, h.a, h.d, { beside: true }))) : p.gap(20) && p.stack(p.gap(20))) +
        p.row(p.stack(p.name(snug(p, 1.4, 280), `font-weight:normal;color:${p.c.ink};`) + p.say(post(p), 12, p.c.ink, 'font-weight:bold;', 1) + words(p)), 12) +
        p.row(p.box({ bg: panel, radius: 12, pad: '7px 14px 7px 12px' }, () => ink(p, panel, WHITE, () => details(p, 270, { size: 16, color: p.c.ink }, { gap: p.items().length > 3 ? 1 : 2 }))), 10) + more(p))) +
      p.block(268, { pad: '18px 0', align: 'center' }, () => p.stack(p.row(p.columns([p.box({ border: `6px solid ${WHITE}`, bg: WHITE, radius: 26 }, () => { p.drawn.add('photo'); return portrait(p, 2.1, { radius: '20px' }, 160) }), tiles(p, { size: 22, bg: WHITE, color: p.doc.palette ? '#1b2532' : h.a, radius: 11, gap: 8, down: true })], 14, 'middle'))))))
  }),

  design('Corporate', 'Executive', 'A full-height portrait beside charcoal, with a touch of bronze.', '1f2124 c39a5f 85602a 34373c ece9e4', { font: 'gothic/segoe', photo: 'monogram', shape: 'square', art: 'foil bottom 5 1f2124 c39a5f f1dcb6 85602a' }, p => {
    const h = hues(p), bg = h.d, gold = p.on(bg, () => p.read(h.a))
    return p.card({ bg }, [], () => ink(p, bg, '#f3f1ed', () => {
      const links = tiles(p, { size: 18, color: p.c.ink, gap: 10 })
      return atTop(p.block(208, {}, () => p.on(bg, () => portrait(p, 2.74, undefined, 208, p.doc.palette ? undefined : '#85602a')))) +
        p.block(318, { pad: '12px 0 8px 20px' }, () => p.stack(
          p.row(p.columns([p.logo(84) || p.stack(p.say(p.field('organization'), 12, p.c.ink, 'font-weight:bold;')), links], 22, 'middle')) +
          p.row(p.stack(p.name(snug(p, 1.5, 290), `font-weight:bold;color:${p.c.ink};`) + p.say(post(p), 13, p.c.ink, '', 1) + words(p)), 11) + p.dash(34, 2, gold, 7) +
          p.row(labelled(p, 148, gold, p.c.ink), 6) + more(p))) +
        atTop(p.block(72, { pad: '20px 20px 0 0', align: 'right' }, () => `<span style="font-family:Arial,sans-serif;font-size:44px;line-height:40px;font-weight:bold;color:${gold};">&#8601;</span>`))
    }))
  }),

  design('Corporate', 'Frequency', 'Deep violet and lime, with the portrait at full height.', '1f0f5c 4a27c8 4320b8 d2f26a ef5a4c', { font: 'grotesk', photo: 'monogram', art: 'equalizer bottom 20 1f0f5c d2f26a 7d5cf0 d2f26a' }, p => {
    const h = hues(p)
    return p.card({ bg: h.a, css: fade(100, h.a, far(p, h.a, '#5a35dc')) }, [], () => ink(p, h.a, WHITE, () => {
      const lime = p.doc.palette ? p.c.ink : h.b
      return p.block(214, { pad: '18px 0 18px 28px' }, () => p.stack(p.row(picks(p, p.c.ink, h.a)) + p.row(p.stack(who(p, { k: 1.75, room: 178, last: lime, css: `letter-spacing:-0.5px;color:${lime};`, role: p.c.ink, break: true })), 10) + words(p) + more(p))) +
        p.block(200, { pad: '12px 0', align: 'center' }, () => { const photo = p.on(h.a, () => portrait(p, 2.3, undefined, 176, p.doc.palette ? undefined : '#c23a30')); return photo && p.box({ border: `4px solid ${lime}`, radius: '50%' }, photo) }) +
        p.block(184, { pad: '18px 8px 18px 20px' }, () => p.stack(p.row(p.box({ w: 72, h: 12, keep: true, css: `background-image:linear-gradient(90deg,${h.a},transparent),repeating-linear-gradient(90deg,${lime} 0,${lime} 5px,transparent 5px,transparent 8px);` }, ''), 0) +
          p.row(p.logo(84) || p.stack(p.caps(p.field('organization'), 11, lime, 0, 2, '', 'font-weight:bold;')), 12) + p.row(labelled(p, 154, lime, p.c.ink), 6)))
    }))
  }),

  design('Corporate', 'Ambassador', 'A lilac header with a slanted fold, and the portrait across its edge.', '1d1b26 8a74b8 644c93 c6c1e3 f6f5fa', { font: 'gothic/segoe', photo: 'monogram', art: 'flow bottom 5 8a74b8 c6c1e3 e6e2f5 644c93' }, p => {
    const h = hues(p), bg = p.doc.palette ? '#fafafa' : '#fbfafd'
    return p.card({ bg, border: EDGE }, [rect(h.b, '100%', 66, 'left top'), slant(h.a, 120, 30, 250, 66, 'right top')], () => ink(p, bg, h.d, () =>
      p.block(318, { pad: '18px 0 20px 34px' }, () => p.stack(p.row(portrait(p, 1.25, { css: `border:4px solid ${WHITE};` }, 96)) + p.row(p.stack(who(p, { k: 1.25, room: 270 }) + words(p) + more(p)), 8))) +
      p.block(278, { pad: '80px 8px 18px 20px' }, () => p.stack(p.row(p.logo(84)) + p.row(rail(p, h.d)) + p.row(picks(p, h.a), 9)))))
  }),

  design('Corporate', 'Pillar', 'A navy column hangs from the top edge and carries the portrait.', '14181f 14468f 14468f 0b2550 e7eef8', { font: 'gothic/segoe', photo: 'monogram', art: 'chart bottom 20 0b2550 5f9bf0 2a5ca8 bcd6fb' }, p => {
    const h = hues(p), n = 206
    return p.card({ bg: WHITE, border: EDGE }, [round(h.a, [46, 46], [46, 46], 46, 46, 'right bottom')], () => ink(p, WHITE, h.d, () =>
      atTop(p.block(214, { h: n, pad: '0 0 0 36px' }, () => { const photo = portrait(p, 1.72, { css: `border:6px solid ${WHITE};` }, 132); return photo && p.box({ bg: h.a, radius: '0 0 84px 84px', pad: '32px 10px 10px 10px', css: fade(200, h.a, far(p, h.a, h.b)) }, () => p.on(h.a, () => portrait(p, 1.72, { css: `border:6px solid ${WHITE};` }, 132))) })) +
      p.block(236, { pad: '16px 0 16px 6px' }, () => p.stack(who(p, { k: 1.3, room: 220, css: 'text-transform:uppercase;', size: 14 }) + p.row(rail(p, h.d), 8) + words(p) + more(p))) +
      p.block(146, { pad: '16px 16px 38px 0', align: 'right' }, () => p.aligned('right', () => p.stack(p.row(dots(p, h.d), 0, '', ' align="right"') + p.row(crest(p, h.a, h.d, { beside: true }), 34, '', ' align="right"') + p.row(picks(p, h.a), 10, '', ' align="right"'))))))
  }),

  design('Corporate', 'Summit', 'Light on one side, deep violet on the other, the portrait where they meet.', '1c1535 6a3df0 5a2fd6 2b1078 efe9ff', { font: 'gothic/segoe', photo: 'monogram', art: 'aurora bottom 16 1b0a52 8b6bff c79bff 5a2fd6' }, p => {
    const h = hues(p), bg = p.doc.palette ? '#fafafc' : '#f7f6fc', dark = p.doc.palette ? h.d : h.b, n = column(p, 27, 206)
    return p.card({ bg }, [], () => ink(p, bg, h.d, () =>
      p.block(254, { pad: '14px 0 14px 18px' }, () => p.box({ border: `1px solid ${mix(h.a, WHITE, 0.45)}`, css: `border-left:7px solid ${h.a};border-right:0;`, radius: '4px 0 0 4px', pad: '12px 0 12px 14px', full: true }, () => p.stack(who(p, { k: 1.05, room: 200, css: `color:${tone(p)};`, size: 12 }) + p.dash(42, 2, h.a, 7) + p.row(details(p, 204, { size: 16, color: tone(p) }, { gap: 3 }), 6) + more(p)))) +
      p.block(156, { h: n, align: 'center', valign: 'middle', css: `background-image:linear-gradient(90deg,${bg} 50%,${dark} 50.3%);` }, () => portrait(p, 1.72, { css: `border:6px solid ${WHITE};` }, 132)) +
      p.block(190, { bg: dark, h: n, valign: 'middle', align: 'center', pad: '0 10px 0 0', css: fade(90, dark, far(p, dark, '#5a2fd6')) }, () => ink(p, dark, WHITE, () => company(p, p.doc.palette ? h.a : '#7d56f5', p.c.ink, tiles(p, { size: 20, bg: p.c.ink, color: dark, radius: 10, gap: 6 }))))))
  }),
]

export const CORPORATE: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600 }))
