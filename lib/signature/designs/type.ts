/** Carried by the lettering alone. */
import type { Pen } from '../render'
import { design } from './design'

const role = (p: Pen, join = ', ') => [p.field('title'), p.field('organization')].filter(Boolean).join(join)

export const TYPE = [
  design('Type', 'Headline', 'Your name, as large as the front page.', '0a0a0a ff2e00 c82400 ffd000 1f1fff', { font: 'black/segoe', art: 'stripes top 14 0a0a0a ff2e00 ffd000 0a0a0a', stage: 'tint 4 20' }, p =>
    p.columns([p.part({ identity: () => p.ident({ k: 1.9, css: 'letter-spacing:-1.5px;' }), contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 24)),

  design('Type', 'Two Storeys', 'First name over last name, one light and one heavy.', '24123a ff6b6b c73a3a feca57 5f27cd', { font: 'gothic', links: 'outline', art: 'cubes bottom 34 24123a 5f27cd ff6b6b feca57', stage: 'tint 14 18' }, p => {
    const [first, last] = p.names()
    const n = p.snug(1.55, 142)
    const css = `font-family:${p.font.title};line-height:${Math.round(n * 1.08)}px;`
    const id = p.say(first, n, p.c.ink, css) + p.say(last, n, p.c.accent, css + 'font-weight:bold;') + p.say(role(p) + p.aside(), 13, undefined, '', 5)
    return p.columns([p.stack(id), p.stack(p.row(p.photo(p.ps(0.7))) + p.flow({ contact: 'stack' }, ['contact', 'links', 'quote', 'button']))], 18, 'bottom')
  }),

  design('Type', 'Half Bold', 'Thin first name, solid last name, all on one line.', '06283d 1dd3b0 007373 38bdf8 ffd166', { font: 'light/segoe', links: 'round', art: 'lines bottom 42 06283d 1dd3b0 38bdf8 ffd166', stage: 'deep 16 20' }, p => {
    const id = () => {
      const [first, last] = p.names()
      const n = p.ns(1.35)
      return p.say(`${first} <b style="color:${p.c.accent};">${last}</b>${p.aside()}`, n, p.c.ink, `font-family:${p.font.title};line-height:${Math.round(n * 1.25)}px;`) + p.say(role(p, ` <span style="color:${p.c.accent};">/</span> `), 13, undefined, '', 2)
    }
    return p.columns([p.photo(), p.part({ identity: id }, 'identity', 'contact', 'links', 'quote', 'button')], 18, 'middle')
  }),

  design('Type', 'Wide Caps', 'Generously spaced capitals, centred.', '2b2118 b08d57 7c5a2f f1dfb5 d4af37', { font: 'copper/candara', art: 'foil top 8 2b2118 b8893b f6e3b1 ffffff', stage: 'faf5ec 6 20' }, p =>
    p.aligned('center', () => p.stack(p.row(p.photo()) + (p.photo() && p.gap(8)) + p.flow({ identity: () => p.ident({ css: 'font-weight:normal;text-transform:uppercase;letter-spacing:6px;', role: 'caps' }) + p.dash(44, 1), contact: 'line' })))),

  design('Type', 'Drop Cap', 'Opens like the first page of a novel.', '3b0d11 a4161a 7f1b1e e5b769 2d6a4f', { font: 'constantia', art: 'books bottom 42 3b0d11 a4161a e5b769 4c9a73', stage: 'fbf3e4 6 18' }, p =>
    p.columns([
      p.box({ mark: 'identity', css: `font-family:${p.font.title};font-size:76px;line-height:70px;color:${p.c.accent};` }, () => p.initial()),
      p.part({ identity: () => p.ident({ css: 'font-weight:normal;letter-spacing:0.5px;' }) + p.rule(`1px solid ${p.c.accent}`, 6), contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 14)),

  design('Type', 'Underscored', 'A thick rule straight under the name.', '14213d ff9f1c 8a5600 ff4d6d 3a86ff', { font: 'gill', art: 'flow own 170x8 14213d ff9f1c ff4d6d 3a86ff', stage: 'ffffff 14 18' }, p =>
    p.columns([p.photo(), p.part({
      identity: () => p.row(`${p.field('name')}${p.aside()}`, 0, `font-family:${p.font.title};font-size:${p.ns(1.35)}px;line-height:${p.ns(1.6)}px;font-weight:bold;color:${p.c.ink};`) + p.row(p.tile(4), 1) + p.say(role(p), 14, undefined, '', 7),
      contact: 'stack',
    }, 'identity', 'contact', 'links', 'quote', 'button')])),

  design('Type', 'Highlighter', 'Your name, marked so nobody misses it.', '1a1a2e fff200 5c5600 ff5ca8 00e5ff', { font: 'segoe', art: 'memphis right 60x130 26264a fff200 ff5ca8 00e5ff', stage: 'deep 14 18' }, p =>
    p.columns([p.photo(), p.part({
      identity: () => p.on(p.k.fill, () => p.row(`<span style="background-color:${p.k.fill};color:${p.c.ink};">&nbsp;${p.field('name')}&nbsp;</span>`, 0, `font-family:${p.font.title};font-size:${p.ns(1.25)}px;line-height:${p.ns(1.6)}px;font-weight:bold;`)) + p.say(role(p) + p.aside(), 14, undefined, '', 5),
    }, 'identity', 'contact', 'links', 'quote', 'button')])),

  design('Type', 'Dictionary', 'You, defined.', '2b2140 4361ee 3046c9 f72585 ffd166', { font: 'constantia', words: { kind: ['Part of speech', 'noun', 'identity'] }, art: 'lines top 28 2b2140 7f9bff f72585 ffd166', stage: 'f7f5ff 10 18' }, p => {
    const what = role(p, ' at ')
    return p.columns([p.stack(
      p.row(`${p.field('name')} <span style="font-size:15px;font-style:italic;font-weight:normal;color:${p.c.accent};">${p.word('kind')}</span>${p.aside()}`, 0, `font-family:${p.font.title};font-size:${p.ns(1.3)}px;line-height:${p.ns(1.7)}px;font-weight:bold;color:${p.c.ink};`)
      + (what && p.say(`<b>1.</b> ${what}.`, 15, p.c.ink, '', 3))
      + p.items().map((i, n) => p.say(`<b>${n + (what ? 2 : 1)}.</b> <i>${i.kind.toLowerCase()}</i> &nbsp;${i.html}`, 15, undefined, '', 2)).join('')
      + p.flow({}, ['links', 'quote', 'button'])), p.photo()], 24)
  }),

  design('Type', 'Masthead', 'The nameplate of your own newspaper.', '161616 b5121b 8f0e15 f4e9cd 3a3a3a', { font: 'didone/constantia', words: { edition: ['Line under the name', 'Late edition'] }, art: 'halftone bottom 20 161616 8f0e15 d9363f f4e9cd', stage: 'f8f4ea 2 18' }, p =>
    p.stack(p.row(p.aligned('center', () => p.full(
      p.rule(`3px double ${p.c.ink}`, 0) + p.gap(8) + p.ident({ k: 1.7, role: 'none' }) + p.rule(`1px solid ${p.c.ink}`, 6) + p.gap(4)
      + p.say([p.word('edition'), p.field('title'), p.field('organization')].filter(Boolean).join(' &nbsp;&bull;&nbsp; '), 11, p.c.ink, 'text-transform:uppercase;letter-spacing:1px;') + p.rule(`1px solid ${p.c.ink}`, 2))))
      + p.gap(8) + p.row(p.columns([p.photo(), p.part({ contact: 'two' }, 'contact', 'links', 'quote', 'button')])))),

  design('Type', 'Love Letter', 'Flowing italics, a small heart, plenty of air.', '4a0d2b e11d5c b3123f ffb3c6 ffd6a5', { font: 'sitka/constantia', art: 'hearts top 42 b3123f ff6b98 ffc2d4 ffe5b8', stage: 'tint 18 18' }, p =>
    p.aligned('center', () => p.stack(p.row(p.photo()) + p.ident({ k: 1.6, css: 'font-weight:normal;font-style:italic;' }) + p.row(p.signs('&#9829;', 1, [p.k.fill], 15), 6) + p.flow({ contact: 'line' }, ['contact', 'links', 'quote', 'button'])))),

  design('Type', 'Quiet Lowercase', 'No capitals, no fuss.', '2a3d36 52a37f 35745a cfe8d5 f2c57c', { font: 'light/segoe', art: 'waves bottom 38 2a3d36 52a37f 8fd0b0 f2c57c', stage: 'tint 18 18' }, p =>
    p.columns([p.photo(), p.stack(p.ident({ k: 1.3, css: 'font-weight:normal;text-transform:lowercase;', role: 'none' }) + p.say(role(p, ' + '), 13, p.c.accent, 'text-transform:lowercase;', 1) + p.flow({ contact: 'badges' }, ['contact', 'links', 'quote', 'button']))])),

  design('Type', 'Hello', 'Introduces you the way you would yourself.', '0d3b3e ff7f11 b65200 ffd9a0 3bceac', { font: 'gill', photo: 'monogram', links: 'pills', words: { hello: ['Greeting', 'Hi, I’m', 'identity'] }, art: 'wavehand right 64x90 ff7f11 fff1de 0d3b3e 0d3b3e', stage: 'tint 20 12' }, p =>
    p.columns([p.photo(p.ps(0.95)), p.stack(
      p.say(`${p.word('hello')} <b style="color:${p.c.accent};">${p.field('name')}</b>.${p.aside()}`, p.ns(1.25), p.c.ink, `font-family:${p.font.title};`)
      + p.say(role(p, ' at '), 14, undefined, '', 1) + p.flow({}, ['contact', 'links', 'quote', 'button']))], 20, 'middle')),

  design('Type', 'Brackets', 'Set between two tall brackets.', '1f1147 7c4dff 5a2fd6 18ffd6 ffd740', { font: 'code/segoe', art: 'code bottom 48 150a38 7c4dff 18ffd6 ffd740', stage: 'deep 12 14' }, p => {
    const b = (s: string) => `<span style="font-family:Arial,sans-serif;font-size:92px;line-height:96px;color:${p.k.fill};">${s}</span>`
    return p.stack(p.line(p.cell({ valign: 'middle', mark: 'whole' }, b('[')), p.cell({ valign: 'middle', pad: '0 16px' }, () => p.columns([p.photo(p.ps(0.8)), p.part({ contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')], 16, 'middle')), p.cell({ valign: 'middle' }, b(']'))))
  }),

  design('Type', 'Numbered', 'One, two, three: who, where, what next.', '10243e 00b37e 007a56 ffd23f ff5964', { font: 'din', art: 'route bottom 44 10243e 00d696 2c4c74 ff5964', stage: 'ffffff 14 18' }, p => {
    let n = 0
    const step = (html: string) => {
      if (!html) return ''
      n++
      return p.line(p.cell({ pad: `${n > 1 ? 12 : 0}px 16px 0 0` }, `<span style="font-family:${p.font.title};font-size:22px;line-height:27px;color:${p.c.accent};">0${n}</span>`), p.cell({ pad: `${n > 1 ? 6 : 0}px 0 0 0` }, p.stack(html)))
    }
    return p.columns([p.stack(...p.doc.sections.filter(s => s.visible && s.type !== 'signoff' && s.type !== 'note').map(s => step(p.flow({ contact: 'line' }, [s.type])))), p.photo()], 24)
  }),

  design('Type', 'Upright', 'Your initials climb the side.', '2a0f38 b5179e 8f1180 4cc9f0 f9c74f', { font: 'black/segoe', art: 'prism left 40x160 2a0f38 b5179e 4cc9f0 f9c74f', stage: 'tint 12 16' }, p =>
    p.stack(p.line(
      p.cell({ align: 'center', valign: 'middle', pad: '0 16px 0 0', mark: 'whole' }, () => p.marks().map((c, i) => `<span style="font-family:${p.font.title};font-size:44px;line-height:44px;font-weight:bold;color:${i ? p.c.accent : p.c.ink};">${c}</span>`).join('<br>')),
      p.cell({ pad: '2px 0 2px 16px', valign: 'middle', css: `border-left:2px solid ${p.c.ink};` }, () => p.columns([p.part({ contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 22))))),

  design('Type', 'Contents', 'A contents page with dotted leaders.', '3a2618 c8553d 9c3d29 f2cc8f 588157', { font: 'sitka/constantia', art: 'garden bottom 44 3a2618 8bb174 c8553d f2cc8f', stage: 'fcf5ea 8 18' }, p =>
    p.columns([p.stack(p.ident({ k: 1.25, css: 'font-weight:normal;' }) + p.gap(6)
      + p.items().map(i => p.row(p.full(`<tr><td style="${p.css(13, p.c.ink)}">${i.kind}</td><td style="width:100%;min-width:36px;border-bottom:1px dotted ${p.c.muted};font-size:0;">&nbsp;</td><td align="right" style="${p.css(13)}padding-left:6px;">${i.html}</td></tr>`), 3)).join('')
      + p.flow({}, ['links', 'quote', 'button'])), p.photo()], 24)),

  design('Type', 'Wordmark', 'The organization speaks first, in giant letters.', '0b0b1e 6a00f4 5600c7 f20089 ffb600', { font: 'impact/segoe', art: 'flow bottom 16 0b0b1e 6a00f4 f20089 ffb600', stage: 'ffffff 10 18' }, p => {
    const org = p.field('organization')
    return p.stack(p.say(org || p.field('name'), p.ns(2), p.c.accent, `font-family:${p.font.title};text-transform:uppercase;letter-spacing:1px;line-height:${p.ns(2.2)}px;`)
      + p.row(p.columns([p.photo(), p.stack((org ? p.name(p.ns(0.95), `font-family:${p.font.text};font-weight:bold;color:${p.c.ink};`) : p.row(p.aside())) + p.say(p.field('title'), 13, undefined, '', 1) + p.flow({}, ['contact', 'links', 'quote', 'button']))]), 6))
  }),
]
