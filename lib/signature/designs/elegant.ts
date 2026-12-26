/** Lines, frames and restraint. */
import { mix } from '../color'
import type { Pen } from '../render'
import { design } from './design'

/** The initials in a ring. */
const seal = (p: Pen, size: number, border: string, filled = false) =>
  p.box({ ...(filled ? { bg: p.k.fill } : {}), border, radius: size, w: size, h: size, align: 'center', valign: 'middle', mark: 'whole' }, () =>
    `<span style="font-family:${p.font.title};font-size:${Math.round(size * 0.4)}px;line-height:${size}px;color:${filled ? p.c.ink : p.c.accent};">${p.initials().toUpperCase()}</span>`)

export const ELEGANT = [
  design('Elegant', 'Letterhead', 'Name left, logo right, a fine line beneath both.', '12263a 1d5c96 174a7a c9a227 e8d8b0', { font: 'didone/corbel', art: 'sign bottom 42 12263a e8d8b0 1d5c96 c9a227', stage: 'f5f8fc 8 18' }, p =>
    p.stack(p.row(p.full(p.line(
      p.cell({ valign: 'bottom', pad: '0 30px 0 0' }, () => p.stack(p.ident({ k: 1.15, css: 'font-weight:normal;' }))),
      p.cell({ align: 'right', valign: 'bottom' }, () => p.logo() || p.photo(p.ps(0.7)) || p.signs('&#9632;', 1, [p.k.fill], 26, 0))))) + p.rule(`1px solid ${p.c.accent}`, 8) + p.flow({ contact: 'two' }, ['contact', 'links', 'quote', 'button']))),

  design('Elegant', 'Deco', 'A gilded double frame from the nineteen twenties.', '10151f c9a227 7d6021 f3e2a9 8c6d1f', { font: 'copper/candara', art: 'deco bottom 40 10151f c9a227 f3e2a9 fff3c4', stage: 'deep 4 12' }, p =>
    p.box({ border: `1px solid ${p.k.fill}`, pad: '4px' }, () => p.box({ border: `1px solid ${p.k.fill}`, pad: '16px 30px 18px 30px', align: 'center' }, () => p.stack(
      p.row(p.signs('&#9670;', 3, [p.k.fill], 10, 6), 0, '', p.mark('whole')) + p.row(p.photo(), 8) + p.gap(6)
      + p.flow({ identity: () => p.ident({ css: 'font-weight:normal;text-transform:uppercase;letter-spacing:4px;', role: 'caps', roleColor: p.c.accent }), contact: 'line' }))))),

  design('Elegant', 'Crest', 'Your initials in a ring, set like a seal.', '142a20 2d7a4f 1f5f3b e0b84c f3e3b0', { font: 'copper/constantia', art: 'crown top 52 142a20 e0b84c 2d7a4f f3e3b0', stage: 'f4f9f3 10 18' }, p => {
    const wing = () => p.cell({ valign: 'middle', w: '45%' }, () => p.full(p.rule(`1px solid ${p.k.fill}`, 0)))
    return p.stack(p.row(p.full(p.line(wing(), p.cell({ pad: '0 12px', align: 'center' }, () => p.photo() || seal(p, 58, `3px double ${p.k.fill}`)), wing()))) + p.gap(8)
      + p.aligned('center', () => p.flow({ identity: () => p.ident({ k: 1.15, css: 'font-weight:normal;letter-spacing:1px;' }) })))
  }),

  design('Elegant', 'Botanical', 'Small leaves between the lines, green ink.', '17352a 4c956c 2f6f4b d8f3dc f4a261', { font: 'sitka/candara', art: 'garden bottom 52 17352a 6cc494 f4a261 ffd9b0', stage: 'tint 18 18' }, p =>
    p.columns([p.photo(), p.stack(p.flow({
      identity: () => p.ident({ k: 1.25, css: 'font-weight:normal;font-style:italic;' }) + p.row(`<span style="font-family:Segoe UI Symbol,Arial Unicode MS,serif;font-size:15px;letter-spacing:8px;color:${p.k.fill};">&#10086;&#10086;&#10086;</span>`, 5, '', p.mark('whole')),
      contact: 'line',
    }))], 20, 'middle')),

  design('Elegant', 'Corner Marks', 'Held in place by four crop marks.', '1b1b2f e43f5a b5223b 1fab89 ffd369', { font: 'din', art: 'lens right 84x110 1b1b2f e43f5a 1fab89 ffd369' }, p => {
    const c = (v: string, h: string) => p.cell({ w: 16, h: 16, keep: true, css: `border-${v}:2px solid ${p.c.ink};border-${h}:2px solid ${p.c.ink};` })
    const gap = p.cell({ keep: true })
    return p.stack(p.line(c('top', 'left'), gap, c('top', 'right')), p.line(gap, p.cell({ pad: '0 12px' }, () => p.columns([p.photo(), p.part({}, 'identity', 'contact', 'links', 'quote', 'button')])), gap), p.line(c('bottom', 'left'), gap, c('bottom', 'right')))
  }),

  design('Elegant', 'Ledger', 'A ruled black and white table, one fact to a cell.', '0f1b2d 1f7a8c 155e6c e1a730 bfdbf7', { font: 'franklin/segoe', art: 'chart bottom 38 0f1b2d 1f9ab3 3c5a80 e1a730' }, p => {
    const line = `1px solid ${p.c.ink}`
    const items = p.items()
    const rows: string[] = []
    for (let i = 0; i < items.length; i += 2)
      rows.push(p.line(...items.slice(i, i + 2).map((x, _, all) => p.cell({ border: line, pad: '6px 12px', span: all.length === 1 ? 2 : undefined }, `<span style="${p.css(12)}">${x.html}</span>`))))
    const rest = p.part({}, 'links', 'quote', 'button')
    return p.collapsed(
      p.line(p.cell({ span: 2, bg: p.k.deep, border: line, pad: '10px 12px' }, () => p.columns([p.photo(p.ps(0.6)), p.stack(p.ident({ k: 0.95, roleColor: p.c.ink }))], 12, 'middle'))),
      ...rows, rest && p.line(p.cell({ span: 2, border: line, pad: '2px 12px 10px 12px' }, rest)))
  }),

  design('Elegant', 'Three Columns', 'Name, details and links under one long line.', '1b2440 0fa3b1 0b6f79 f7a072 b5e2fa', { font: 'corbel', art: 'helix top 36 1b2440 0fc3d3 f7a072 5f7fb0', stage: 'ffffff 12 10' }, p => {
    const head = (t: string) => p.caps(t, 9, p.c.accent, 0, 1.5)
    const contact = p.contact('stack')
    const links = p.socials()
    return p.stack(p.bar([p.k.fill], 3) + p.gap(12) + p.row(p.columns([
      p.stack(p.row(p.photo(p.ps(0.7))) + (p.photo() && p.gap(6)) + p.ident({ k: 0.9, room: 100, role: 'two' })),
      contact && p.stack(head('Contact') + contact),
      links.length ? p.stack(head('Elsewhere') + links.map((l, i) => p.say(l.html, 13, undefined, '', i ? 2 : 8)).join('')) : ''], 18)) + p.flow({}, ['quote', 'button']))
  }),

  design('Elegant', 'Crosshair', 'Four quarters around a fine cross.', '22264b 5b6ee1 4353c0 f5a962 9ad1d4', { font: 'light/segoe', art: 'network bottom 36 22264b 5b6ee1 8d9cff f5a962', stage: 'tint 14 18' }, p => {
    const l = `1px solid ${p.k.fill}`
    return p.stack(
      p.line(p.cell({ pad: '0 18px 12px 0', valign: 'bottom', css: `border-right:${l};border-bottom:${l};`, keep: true }, () => p.stack(p.ident({ role: 'none', k: 1.1 }))), p.cell({ pad: '0 0 12px 18px', valign: 'bottom', css: `border-bottom:${l};`, keep: true }, () => p.stack(p.say(p.field('title'), 13) + p.say(p.field('organization'), 13, p.c.ink)))),
      p.line(p.cell({ pad: '4px 18px 0 0', css: `border-right:${l};`, keep: true }, () => p.part({ contact: 'stack' }, 'contact')), p.cell({ pad: '4px 0 0 18px', keep: true }, () => p.stack(p.row(p.photo(p.ps(0.8)), 8) + p.flow({}, ['links', 'quote', 'button'])))))
  }),

  design('Elegant', 'Margin Note', 'A narrow column on the left, set to the right.', '34203a d1495b a32c3f edae49 66a182', { font: 'constantia/corbel', art: 'topo bottom 32 34203a ff7d8c edae49 8fd6b0', stage: 'fff7f2 10 18' }, p =>
    p.stack(p.line(
      p.cell({ align: 'right', pad: '3px 16px 0 0' }, () => p.stack(p.row(p.photo(p.ps(0.7))) + p.say(p.field('title'), 12, p.c.accent, 'font-style:italic;line-height:18px;', 2) + p.say(p.field('organization'), 12, undefined, 'line-height:18px;'))),
      p.cell({ pad: '0 0 0 16px', css: `border-left:1px solid ${p.k.fill};` }, () => p.part({ identity: () => p.ident({ k: 1.2, css: 'font-weight:normal;', role: 'none' }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'))))),

  design('Elegant', 'Monolith', 'One black pillar and very small capitals.', '0d0d14 3d3dff 2b2bd0 b9b9ff ffffff', { font: 'gothic', art: 'topo left 28x160 0d0d14 5c5cff b9b9ff ffffff', stage: 'ffffff 0 8' }, p =>
    p.stack(p.line(p.cell({ pad: '6px 0 6px 6px' }, () => p.columns([p.part({ identity: () => p.ident({ k: 0.95, css: 'font-weight:normal;text-transform:uppercase;letter-spacing:5px;', role: 'caps' }), contact: p.wide('caps', 'labels') }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo(p.ps(0.8))], 16))))),

  design('Elegant', 'Notary', 'Signed, sealed, delivered.', '2a1a14 a4243b 84192d d8973c e8c07d', { font: 'sitka/constantia', art: 'stamp bottom 34 4a1420 f0c98a d8973c ffffff' }, p =>
    p.box({ bg: '#f7f1e5', pad: '18px 24px' }, () => p.stack(p.line(
      p.cell({ valign: 'middle', pad: '0 26px 0 0' }, () => p.part({ identity: () => p.ident({ k: 1.2, css: 'font-weight:normal;font-style:italic;' }) + p.rule(`1px solid ${p.c.ink}`, 4), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')),
      p.cell({ valign: 'middle', align: 'center' }, () => p.photo() || seal(p, 66, `3px dotted ${p.k.soft}`, true)))))),

  design('Elegant', 'Atelier', 'A studio label: small type and a great deal of space.', '2f2a25 b8926a 7a5a38 e8d5b7 8a9a5b', { font: 'gothic', art: 'cubes bottom 28 2f2a25 8a6a48 b8926a f0dfc4', stage: 'faf6ef 4 20' }, p =>
    p.stack(p.caps(p.field('organization'), 10, p.c.accent, 0, 4) + p.gap(20) + p.row(p.columns([p.stack(p.name(p.ns(1.2), `font-weight:normal;color:${p.c.ink};`) + p.say(p.field('title'), 12)), p.photo(p.ps(0.8))], 60, 'bottom')) + p.gap(12) + p.bar([p.k.fill, '', '', ''], 2) + p.flow({ contact: 'line' }, ['contact', 'links', 'quote', 'button']))),

  design('Elegant', 'Invitation', 'The pleasure of your reply is requested.', '3a2540 9d6bb0 74478a f3d1dc e8b4bc', { font: 'sitka/candara', words: { line: ['Opening line', 'With compliments'] }, art: 'petals top 42 9d6bb0 f3d1dc 5d3a70 ffffff', stage: 'tint 14 14' }, p =>
    p.box({ border: `1px solid ${p.k.soft}`, pad: '20px 36px 22px 36px', align: 'center', css: `border-top:5px solid ${p.k.fill};` }, () => p.stack(
      p.say(p.word('line'), 13, p.c.accent, 'font-style:italic;', 0, p.mark('whole')) + p.row(p.photo(), 8) + p.gap(6) + p.flow({ identity: () => p.ident({ k: 1.3, css: 'font-weight:normal;' }), contact: 'line' })))),

  design('Elegant', 'Split Rule', 'A two-tone line with everything hung from it.', '1b2541 e4572e b23a16 ffc145 2e86ab', { font: 'franklin/segoe', links: 'outline', art: 'flow own 480x7 1b2541 e4572e ffc145 2e86ab', stage: 'ffffff 10 18' }, p =>
    p.stack(p.artRow({ radius: '3px' }) + p.gap(12)
      + p.row(p.columns([p.stack(p.row(p.photo(p.ps(0.8))) + (p.photo() && p.gap(6)) + p.flow({ identity: () => p.ident({ role: 'two', k: 1.05, room: 120 }) }, ['identity', 'links', 'quote', 'button'])), p.part({ contact: 'letters' }, 'contact')], 20)))),

  design('Elegant', 'Pinstripe', 'A tailored edge of thin stripes.', '14213d 2a5c9a 214a7d c9a227 e5e5e5', { font: 'didone/segoe', art: 'stripes left 26x170 14213d 14213d 2a5c9a c9a227', stage: 'f5f7fb 4 16' }, p =>
    p.stack(p.line(
      p.cell({ pad: '4px 0 4px 14px' }, () => p.columns([p.part({ identity: () => p.ident({ k: 1.15 }), contact: 'badges' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 24))))),

  design('Elegant', 'Balance', 'Everything meets at a centre line.', '0e2a36 00a6a6 007474 ff7e6b ffd166', { font: 'gill', art: 'orbit own 54x100 0e2a36 00d0d0 ff7e6b ffd166', stage: 'tint 14 10' }, p =>
    p.stack(p.line(
      p.cell({ align: 'right', valign: 'middle', pad: '0 12px 0 0' }, () => p.stack(p.row(p.photo(p.ps(0.8))) + p.ident({ k: 1.1, role: 'two' }))),
      p.cell({ valign: 'middle', align: 'center', mark: 'whole' }, () => p.tile(14)),
      p.cell({ valign: 'middle', pad: '0 0 0 12px' }, () => p.part({ contact: 'stack' }, 'contact', 'links', 'quote', 'button'))))),
]
