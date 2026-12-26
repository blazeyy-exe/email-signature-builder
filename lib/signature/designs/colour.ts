/** Blocks of colour that hold the whole signature. */
import { mix } from '../color'
import { design } from './design'

export const COLOUR = [
  design('Colour', 'Nocturne', 'A night-dark card with a bright top edge.', '14102b 8b5cf6 a78bfa 22d3ee f0abfc', { font: 'segoe', photo: 'monogram', links: 'round', art: 'night top 50 14102b 5b3fc4 7c5cff f5d0fe', stage: 'deep 16 0' }, p =>
    p.stack(p.bar([p.k.fill], 7), p.line(p.cell({ bg: p.k.deep, pad: '22px 30px 24px 26px' }, () =>
      p.columns([p.photo(p.ps(0.8)), p.part({ identity: () => p.ident({ role: 'two' }), contact: 'badges' }, 'identity', 'contact', 'links', 'quote', 'button')], 22))))),

  design('Colour', 'Quadrant', 'Four blocks, each with one job.', '241132 ff6b4a c2410c 5b2a86 ffd23f', { font: 'din', photo: 'monogram', shape: 'square', links: 'tiles', art: 'tiles top 30' }, p =>
    p.stack(
      p.line(p.cell({ bg: p.k.fill, pad: '18px 22px', valign: 'middle' }, () => p.part({ identity: () => p.ident({ role: 'two', room: 128, roleColor: p.c.ink }) }, 'identity')), p.cell({ bg: p.k.second, pad: '14px 22px 18px 22px', valign: 'middle', keep: true }, () => p.part({ contact: 'stack' }, 'contact'))),
      p.line(p.cell({ bg: p.k.deep, pad: '8px 22px 18px 22px', valign: 'middle', keep: true }, () => p.part({}, 'links', 'quote', 'button')), p.cell({ bg: p.k.tint, align: 'center', valign: 'middle', pad: '14px', keep: true }, () => p.photo(p.ps(0.8)))))),

  design('Colour', 'Spruce', 'A deep green plate with your logo or initials on the left.', '06302b 10b981 047857 a7f3d0 fbbf24', { font: 'candara', photo: 'monogram', shape: 'rounded', links: 'outline', art: 'garden bottom 46 06302b 34d399 fbbf24 a7f3d0', stage: 'deep 14 0' }, p =>
    p.box({ bg: p.k.deep, fade: p.k.fill, pad: '20px 28px 22px 22px', radius: 6 }, () =>
      p.columns([p.photo(), p.part({ identity: () => p.ident({ role: 'caps' }), contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button')], 22, 'middle'))),

  design('Colour', 'Duotone', 'You on one colour, how to reach you on another.', '1b1464 ff2e63 d61c4e 1b1464 08d9d6', { font: 'gothic', links: 'round', art: 'halftone bottom 24 0f0b45 ff2e63 08d9d6 ffe3ec' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, pad: '22px 18px', valign: 'middle' }, () => p.stack(p.row(p.photo(p.ps(0.8))) + (p.photo() && p.gap(10)) + p.ident({ k: 1.1, room: 128, role: 'two', roleColor: p.c.ink }))),
      p.cell({ bg: p.k.deep, pad: '16px 18px 22px 18px', valign: 'middle' }, () => p.part({ contact: 'stack' }, 'contact', 'links', 'quote', 'button'))))),

  design('Colour', 'Tricolour', 'Three blocks in a row: who, where, follow.', '1d1a39 ffb703 9a5b00 fb5607 8338ec', { font: 'gill', links: 'round', art: 'memphis top 32 1d1a39 ffb703 fb5607 a06bff' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, pad: '16px 12px' }, () => p.stack(p.row(p.photo(p.ps(0.7))) + p.caps('Who', 9, undefined, p.photo() ? 8 : 0) + p.ident({ k: 0.9, room: 104, role: 'two' }))),
      p.cell({ bg: p.k.second, pad: '16px 12px' }, () => { const c = p.contact('stack'); return c && p.stack(p.caps('Reach', 9) + c) }),
      p.cell({ bg: p.k.third, pad: '16px 12px' }, () => { const l = p.socials(); return l.length ? p.stack(p.caps('Follow', 9) + l.map((i, n) => p.say(i.html, 13, undefined, '', n ? 2 : 8)).join('')) : '' })))),

  design('Colour', 'Ribbon', 'A split bar on top, a solid bar below, details between.', '1b2a49 00b4d8 0077a8 f72585 ffd60a', { font: 'corbel', links: 'pills', art: 'confetti top 30 1b2a49 00d4ff f72585 ffd60a' }, p =>
    p.stack(
      p.line(p.cell({ bg: p.k.fill, pad: '11px 18px', valign: 'middle' }, () => p.stack(p.ident({ k: 0.85, role: 'none' }))), p.cell({ bg: p.k.second, pad: '11px 18px', valign: 'middle', keep: true }, () => p.say(p.field('title'), 12, p.c.ink) && p.stack(p.say(p.field('title'), 12, p.c.ink)))),
      p.line(p.cell({ span: 2, bg: '#f3f4f5', pad: '8px 18px 14px 18px' }, () => p.columns([p.photo(p.ps(0.8)), p.part({ contact: 'two' }, 'contact', 'links', 'quote', 'button')], 14, 'middle'))),
      p.line(p.cell({ span: 2, bg: p.k.third, pad: '8px 18px', keep: true }, () => p.stack(p.caps(p.field('organization'), 11, p.c.ink)))))),

  design('Colour', 'Three Stripes', 'Name, role and links, each on a stripe of its own.', '10002b 7b2cbf 7b2cbf ff9e00 ff6d00', { font: 'din', links: 'tiles', art: 'synth top 52 10002b ff3d9a c77dff ffb703' }, p =>
    p.stack(
      p.line(p.cell({ bg: p.k.deep, pad: '9px 60px 9px 18px' }, () => p.stack(p.ident({ role: 'none' })))),
      p.line(p.cell({ bg: p.k.fill, pad: '6px 18px' }, () => p.stack(p.say([p.field('title'), p.field('organization')].filter(Boolean).join(' at '), 13, p.c.ink)))),
      p.line(p.cell({ bg: p.k.second, pad: '6px 18px' }, () => { const l = p.socials(p.on(p.k.second, () => p.c.ink)); return l.length ? p.stack(p.say(l.map(i => i.html).join(' &nbsp;/&nbsp; '), 13, p.c.ink)) : '' })),
      p.line(p.cell({ pad: '4px 18px 0 18px' }, () => p.part({ contact: 'line' }, 'contact', 'quote', 'button'))))),

  design('Colour', 'Offset', 'Your photo steps out beside a solid card.', '12082b 7c3aed 6d28d9 f472b6 22d3ee', { font: 'segoe', photo: 'monogram', shape: 'square', links: 'tiles', art: 'bubbles bottom 30 1a0b45 7c3aed 22d3ee f472b6', stage: 'tint 16 16' }, p =>
    p.stack(p.line(p.cell({ pad: '0 10px 0 0' }, () => p.photo()), p.cell({ bg: p.k.deep, pad: '18px 34px 22px 20px', radius: '0 16px 16px 16px' }, () =>
      p.part({ identity: () => p.ident({ role: 'two' }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'))))),

  design('Colour', 'Side Panel', 'A tall coloured panel for your face, white space for the rest.', '042f3a 0e9aa7 0b7285 ffb454 ff6f61', { photo: 'monogram', links: 'outline', font: 'candara', art: 'waves bottom 38 042f3a 0e9aa7 14c8bd ffb454' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, fade: p.k.deep, pad: '20px 18px', align: 'center' }, () => p.stack(p.row(p.photo()) + p.links())),
      p.cell({ pad: '10px 0 10px 22px', valign: 'middle' }, () => p.part({ identity: () => p.ident({ k: 1.15, role: 'two' }) + p.dash(28, 3, p.k.second), contact: 'badges' }, 'identity', 'contact', 'quote', 'button'))))),

  design('Colour', 'Plinth', 'Details above, your name standing on a heavy base.', '1a0f0a e63946 c1121f ffb703 2b2d42', { font: 'black/segoe', links: 'round', art: 'embers bottom 34 1a0f0a e63946 ff7b00 ffd166' }, p =>
    p.stack(
      p.line(p.cell({ pad: '0 18px 12px 18px' }, () => p.part({ contact: 'line' }, 'contact', 'links', 'quote', 'button'))),
      p.line(p.cell({ bg: p.k.fill, pad: '14px 18px 16px 18px' }, () => p.columns([p.stack(p.ident({ k: 1.3, css: 'letter-spacing:-0.5px;', role: 'caps', roleColor: p.c.ink })), p.photo(p.ps(0.7))], 40, 'middle'))),
      p.bar([p.k.deep], 6))),

  design('Colour', 'Sunset', 'A warm fade from one end to the other.', '2b0b3f ff5e62 c9184a 8f2d8c ffd166', { font: 'gill', links: 'outline', photo: 'monogram', art: 'sunset top 72 3a0f55 ff5e62 ff9966 ffe08a', stage: 'fill 16 0' }, p =>
    p.box({ bg: p.k.fill, fade: p.k.second, pad: '20px 30px 22px 24px', radius: 14 }, () =>
      p.columns([p.part({ identity: () => p.ident({ k: 1.15, roleColor: p.c.ink }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 34, 'middle'))),

  design('Colour', 'Swatch Book', 'Five steps of your colour, stacked like paint chips.', '0c2d33 0fa3a3 0b6e6e ffb627 ff6b6b', { font: 'gothic', links: 'round', art: 'prism own 46x132 0c2d33 0fa3a3 ffb627 7fe3dc', stage: 'tint 12 14' }, p =>
    p.stack(p.line(
      p.cell({ w: 46, bg: p.artBack, valign: 'middle', radius: 8, css: 'font-size:0;line-height:0;' }, () => p.art({ radius: '8px' })),
      p.cell({ pad: '0 0 0 18px', valign: 'middle' }, () => p.columns([p.part({ contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 24))))),

  design('Colour', 'De Stijl', 'Primary colours behind heavy black lines.', '111111 d72323 b01818 f4c20d 1f4fa3', { font: 'black/arial', links: 'round', art: 'tiles bottom 30 ffffff d72323 f4c20d 1f4fa3' }, p => {
    const line = '3px solid #111111'
    return p.collapsed(
      p.line(p.cell({ bg: p.k.fill, border: line, w: 22, keep: true, mark: 'whole' }), p.cell({ bg: '#ffffff', border: line, pad: '14px 14px' }, () => p.stack(p.ident({ role: 'line' }))), p.cell({ bg: p.k.second, border: line, w: 18, keep: true })),
      p.line(p.cell({ bg: '#ffffff', border: line, keep: true }), p.cell({ bg: '#ffffff', border: line, pad: '6px 14px 14px 14px' }, () => p.part({ contact: 'stack' }, 'contact', 'links', 'quote', 'button')), p.cell({ bg: p.k.third, border: line, keep: true })))
  }),

  design('Colour', 'Bauhaus', 'Circle, square, triangle, and you.', '1b1b1b e03c31 bb2a20 f2b705 1d5fa8', { font: 'gothic', links: 'round', art: 'tiles own 56x140 f4ead5 e03c31 f2b705 1d5fa8', stage: 'fbf6ea 6 14' }, p =>
    p.stack(p.line(
      p.cell({ w: 56, bg: p.artBack, valign: 'middle', css: 'font-size:0;line-height:0;' }, () => p.art()),
      p.cell({ pad: '0 0 0 20px', valign: 'middle' }, () => p.columns([p.part({ identity: () => p.ident({ k: 1.2, css: 'text-transform:lowercase;', role: 'line' }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 22))))),

  design('Colour', 'Tint Tiles', 'Every detail on a pale tile of its own.', '2e1065 8b5cf6 6d28d9 fbcfe8 fde68a', { font: 'corbel', photo: 'monogram', links: 'round', shape: 'rounded', art: 'twinkle top 34 2e1065 c4b5fd fbcfe8 fde68a', stage: 'ffffff 18 16' }, p => {
    const tiles = () => { const c = p.on(p.k.tint, () => p.items()); const rows: string[] = []; for (let i = 0; i < c.length; i += 2) rows.push(p.line(...c.slice(i, i + 2).map((x, n) => p.cell({ pad: `0 ${n ? 0 : 6}px 6px 0` }, () => p.box({ bg: p.k.tint, pad: '7px 12px', radius: 8, full: true }, () => `<span style="${p.css(13)}">${x.html}</span>`))))); return p.row(p.stack(...rows), 12) }
    return p.stack(p.row(p.columns([p.photo(p.ps(0.75)), p.stack(p.ident())], 14, 'middle')) + p.flow({ draw: { contact: tiles } }, ['contact', 'links', 'quote', 'button']))
  }),

  design('Colour', 'Big Letter', 'One giant initial, cut from your colour.', '2a0a18 ff3366 d90f45 ffe0e9 ffc300', { font: 'black/segoe', links: 'round', art: 'halftone bottom 26 2a0a18 ff3366 ff8fab ffc300' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, w: 96, align: 'center', valign: 'middle', pad: '10px', mark: 'whole' }, () => p.photo() || `<span style="font-family:${p.font.title};font-size:72px;line-height:80px;font-weight:bold;color:${p.c.ink};">${p.initials().slice(0, 1).toUpperCase()}</span>`),
      p.cell({ bg: p.k.tint, pad: '16px 24px 18px 20px', valign: 'middle' }, () => p.columns([p.part({ contact: 'badges' }, 'identity', 'contact', 'links', 'quote', 'button')], 20))))),

  design('Colour', 'Chequer', 'A chequered flag along the top.', '111111 e10600 c00500 ffffff ffd000', { font: 'impact/arial', links: 'pills', art: 'checker own 480x28 111111 111111 ffffff e10600', stage: 'f7f6f4 0 16' }, p => {
    return p.stack(p.artRow() + p.gap(12) + p.row(p.columns([p.part({ identity: () => p.ident({ k: 1.4, css: 'font-weight:normal;letter-spacing:0.5px;text-transform:uppercase;', role: 'caps' }), contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button'), p.photo()], 24)))
  }),

  design('Colour', 'Horizon', 'Bands of colour closing in on the ground.', '0a2342 ff7f50 c2451e 2ca6a4 ffd9a0', { font: 'light/segoe', links: 'round', photo: 'monogram', art: 'waves bottom 50 0a2342 2ca6a4 ff7f50 ffd9a0', stage: 'tint 16 18' }, p =>
    p.stack(
      p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ k: 1.1, css: 'font-weight:normal;' }), contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button')], 18, 'middle')))),

  design('Colour', 'Midnight Ledger', 'A dark card ruled like an account book.', '0d1b2a e0b04c 8f6720 f6e3b4 b8860b', { font: 'didone/constantia', photo: 'none', links: 'round', art: 'gold top 44 0d1b2a e0b04c fff0c2 b8860b', stage: 'deep 14 0' }, p =>
    p.box({ bg: p.k.deep, pad: '20px 26px', radius: 4 }, () =>
      p.stack(p.ident({ k: 1.15, css: 'font-weight:normal;' }) + p.rule(`1px solid ${p.c.accent}`, 8) + p.items().map(i => p.row(p.full(`<tr><td style="padding:5px 24px 5px 0;${p.css(12, p.c.accent)}">${i.kind}</td><td align="right" style="padding:5px 0;${p.css(13)}">${i.html}</td></tr>`), 0, `border-bottom:1px solid ${p.c.line};`)).join('') + p.flow({}, ['links', 'quote', 'button'])))),

  design('Colour', 'Peach Card', 'Soft paper, rounded corners, friendly type.', '5a1f2e ff7a6b c23b4e ffd3b6 ffaaa5', { font: 'sitka/candara', photo: 'monogram', links: 'round', art: 'petals top 40 ffb199 ff5d6c fff1e6 c23b4e', stage: 'tint 22 0' }, p =>
    p.box({ bg: p.k.tint, pad: '18px 26px 20px 20px', radius: 22 }, () => p.columns([p.photo(), p.part({ identity: () => p.ident({ roleColor: p.c.accent }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')], 18, 'middle'))),
]
