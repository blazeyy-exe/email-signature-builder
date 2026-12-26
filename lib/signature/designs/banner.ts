/** Signatures that carry a message: launches, events, openings. */
import { mix } from '../color'
import { design } from './design'

export const BANNER = [
  design('Banner', 'Billboard', 'A full-width banner under your details.', '102a43 ff6f3c c2410c ffd166 1dd3b0', { font: 'segoe', photo: 'monogram', shape: 'square', links: 'tiles', headline: 'Our spring season is open for booking', art: 'garden bottom 48 102a43 1dd3b0 ff6f3c ffd166', stage: 'ffffff 16 18' }, p =>
    p.stack(p.row(p.columns([p.photo(), p.part({ contact: 'line' }, 'identity', 'contact', 'links', 'quote')], 16)) + p.gap(14) + p.row(p.banner({ size: 21, pad: '22px 22px', fade: p.k.second })))),

  design('Banner', 'Marquee', 'A row of lights around what is on now.', '2b0714 d90429 b00020 ffd166 fff3b0', { font: 'didone/segoe', links: 'round', headline: 'Now showing at the Riverside', art: 'bulbs own 440x20 8f0a22 ffb03a ff8f6b fff3b0', stage: 'fff4f0 14 14' }, p => {
    const lights = () => p.artRow()
    return p.stack(p.row(p.box({ bg: p.artBack, full: true, pad: '4px 8px', radius: 8, mark: 'whole' }, () => p.full(lights(), p.line(p.cell({}, () => p.banner({ bg: p.k.deep, size: 20, text: 'text-align:center;' }))), lights()))) + p.gap(14) + p.row(p.columns([p.photo(), p.part({}, 'identity', 'contact', 'links', 'quote')])))
  }),

  design('Banner', 'Campaign', 'Your own card on top, a glowing banner below.', '1a0b3b 7b2ff7 6420d0 ff5dac ffd23f', { font: 'gothic', photo: 'monogram', links: 'round', headline: 'See what we launched this month', art: 'fireworks top 56 1a0b3b b388ff ff5dac ffd23f', stage: 'ffffff 16 18' }, p =>
    p.stack(p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ color: p.c.accent }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote')])) + p.gap(14) + p.row(p.banner({ bg: mix(p.k.second, '#000000', 0.55), fade: p.k.fill, radius: 10, size: 19 })))),

  design('Banner', 'Poster', 'A tall poster stands to the right of your details.', '3b1a0e d1491f b03a15 ffd9a0 fff1d6', { font: 'slab/segoe', links: 'pills', headline: 'Fresh from the oven every day', art: 'coffee own 92x84 d1491f fff1d6 3b1a0e ffd9a0', stage: 'fff6ee 12 8' }, p =>
    p.stack(p.line(
      p.cell({ pad: '4px 22px 4px 0' }, () => p.stack(p.row(p.photo()) + (p.photo() && p.gap(10)) + p.flow({ contact: 'stack' }, ['identity', 'contact', 'links', 'quote']))),
      p.cell({ bg: p.k.fill, w: 122, pad: '18px 12px', valign: 'middle', align: 'center', mark: 'whole' }, () => p.stack(p.row(p.art()) + p.say(p.headline(), 17, p.c.ink, `font-family:${p.font.title};font-weight:bold;line-height:22px;`, 8) + p.button(12)))))),

  design('Banner', 'Skyscraper', 'A pale column on the left with your message and button.', '0b2b40 ff9f43 b35900 1dd1a1 f6e58d', { font: 'din', links: 'round', headline: 'Meet us at the summer fair', art: 'city own 96x74 0b2b40 2e7fa3 ff9f43 ffe9a8', stage: 'f3f9fb 12 8' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.soft, w: 112, pad: '16px 10px', align: 'center', valign: 'middle', mark: 'whole' }, () => p.stack(p.row(p.tile(8)) + p.row(p.photo(p.ps(0.8)), 10) + p.say(p.headline(), 15, p.c.ink, 'font-weight:bold;line-height:20px;', 10) + p.button(12))),
      p.cell({ pad: '6px 0 6px 20px', valign: 'middle' }, () => p.part({ identity: () => p.ident({ k: 1.1, role: 'two' }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote'))))),

  design('Banner', 'Split Banner', 'Your news on one side of a slant, the action on the other.', '0f3b3a f2a93b 8a5200 1b5e59 fff3dc', { font: 'gothic/segoe', photo: 'monogram', links: 'round', headline: 'The autumn catalogue is here', words: { kicker: ['Small line', 'What’s new'] }, art: 'chevrons@2 own 150x14 0f3b3a f2a93b f2a93b f2a93b', stage: 'fdf9f0 16 0' }, p => {
    const slant = `background-image:linear-gradient(105deg,${p.k.deep} 17%,${p.k.fill} 17.5%);`
    return p.full(
      p.line(p.cell({ pad: '20px 24px 18px 22px', span: 2 }, () => p.columns([p.photo(), p.part({ identity: () => p.ident({ k: 1.15 }), contact: 'line' }, 'identity', 'contact', 'links', 'quote')], 18, 'middle'))),
      p.line(
        p.cell({ bg: p.k.deep, pad: '18px 8px 18px 24px', valign: 'middle', w: '66%', radius: '0 0 0 16px', mark: 'whole' }, () => p.stack(p.caps(p.word('kicker'), 10, p.read(p.k.fill)) + p.say(p.headline(), 19, p.c.ink, `font-family:${p.font.title};font-weight:bold;line-height:25px;`, 3) + p.row(p.art(), 9))),
        p.cell({ bg: p.k.fill, pad: '18px 20px 18px 38px', align: 'center', valign: 'middle', radius: '0 0 16px 0', css: slant, keep: true }, () => p.action() || p.box({ bg: p.k.deep, w: 44, h: 44, radius: 22, align: 'center', valign: 'middle' }, () => `<span style="font-family:Arial,sans-serif;font-size:15px;line-height:44px;color:${p.c.ink};">&#9658;</span>`))))
  }),

  design('Banner', 'Ticker', 'Your organization runs past on a thin band.', '120c2b 5b2eff 4a1fe0 d7ff3e ff5ca8', { font: 'black/segoe', links: 'round', headline: 'Now hiring', art: 'voice bottom 30 120c2b d7ff3e 8f6bff ff5ca8', stage: 'f7f4ff 12 16' }, p => {
    const text = `<span style="white-space:nowrap;">${p.on(p.k.deep, () => p.headline())}</span>`, plain = text.replace(/ data-[sf]="[^"]*"/g, '')
    return p.stack(p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ k: 1.25, css: 'letter-spacing:-0.5px;' }) }, 'identity', 'contact', 'links', 'quote', 'button')])) + p.gap(14) +
      p.line(p.cell({ bg: p.k.second, pad: '7px 14px', align: 'center', mark: 'whole' }, () => p.stack(p.caps([text, plain, plain].join(' &nbsp;&#9733;&nbsp; '), 11, p.c.ink, 0, 1)))))
  }),

  design('Banner', 'Announcement', 'A small “New” tag and one line of news.', '1e1b4b 4f46e5 4338ca c7d2fe f59e0b', { font: 'segoe', photo: 'monogram', links: 'round', headline: 'We have moved to a bigger studio', words: { tag: ['Tag', 'New'] }, art: 'megaphone right 66x80 4f46e5 ffffff c7d2fe fbbf24', stage: 'tint 18 12' }, p =>
    p.stack(p.row(p.box({ bg: p.k.tint, pad: '6px 16px 6px 6px', radius: 20, mark: 'whole' }, () => p.columns([p.word('tag') && p.box({ bg: p.k.fill, pad: '3px 11px', radius: 14 }, () => `<span style="${p.css(11, p.c.ink, 'font-weight:bold;')}">${p.word('tag')}</span>`), `<span style="${p.css(13, p.c.ink)}">${p.headline()}</span>`], 10, 'middle'))) + p.gap(14) + p.row(p.columns([p.photo(), p.part({ contact: 'line' }, 'identity', 'contact', 'links', 'quote', 'button')], 16)))),

  design('Banner', 'Playbill', 'A theatre bill in a double frame.', '2c0f16 a4161a 8b1014 f3d9a4 d4a24c', { font: 'didone/constantia', links: 'round', headline: 'For one season only', art: 'rays top 48 5c0b12 a4161a 8b1014 f3d9a4', stage: 'fdf3f1 2 14' }, p =>
    p.stack(p.row(p.box({ bg: p.k.tint, border: `4px double ${p.k.fill}`, pad: '14px 26px', full: true, align: 'center', mark: 'whole' }, () => p.stack(p.row(p.signs('&#9830;', 3, [p.c.accent], 11)) + p.say(p.headline(), 21, p.c.accent, `font-family:${p.font.title};font-style:italic;line-height:27px;`, 4) + p.button()))) + p.gap(12) + p.row(p.columns([p.photo(), p.part({}, 'identity', 'contact', 'links', 'quote')])))),

  design('Banner', 'Slab', 'A headline too big to miss, underscored twice.', '0b132b 06a77d 046b50 ffd60a ff5d8f', { font: 'impact/segoe', links: 'pills', headline: 'Open house, all week', art: 'stripes own 480x10 0b132b 06a77d ffd60a ff5d8f', stage: 'f1fbf6 6 18' }, p =>
    p.stack(p.say(p.headline(), 30, p.c.accent, `font-family:${p.font.title};line-height:36px;text-transform:uppercase;`) + p.gap(6) + p.artRow() + p.gap(12) + p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ css: 'font-weight:normal;' }) }, 'identity', 'contact', 'links', 'quote', 'button')])))),

  design('Banner', 'Coupon', 'Cut along the dotted line.', '3a1c12 f3722c b8460c ffe8a3 f94144', { font: 'slab/corbel', links: 'round', headline: 'First consultation free', words: { small: ['Small line', 'Just mention this email'] }, art: 'scan bottom 30 ffe8a3 3a1c12 f94144 f3722c', stage: 'fffaf0 10 16' }, p =>
    p.stack(p.row(p.columns([p.photo(), p.part({}, 'identity', 'contact', 'links', 'quote')])) + p.gap(14) + p.row(p.box({ bg: p.on('#ffffff', () => p.k.tint), border: `2px dashed ${p.k.fill}`, pad: '14px 20px', full: true, radius: 6, mark: 'whole' }, () => p.full(p.line(p.cell({ valign: 'middle' }, () => p.stack(p.say(p.headline(), 18, p.c.ink, `font-family:${p.font.title};font-weight:bold;`) + p.say(p.word('small'), 11))), p.cell({ align: 'right', valign: 'middle', pad: '0 0 0 14px' }, () => p.action())))))) ),

  design('Banner', 'Header & Footer', 'Organization above, message below, you between.', '0d2b3e 1d7a8c 175e6c f4a259 8cb369', { font: 'corbel', links: 'outline', photo: 'monogram', headline: 'Independent advice since 1998', art: 'lines top 40 0d2b3e 3fb8cc f4a259 cfe8a9' }, p =>
    p.stack(p.line(p.cell({ bg: p.k.deep, pad: '8px 18px', keep: true }, () => p.stack(p.caps(p.field('organization'), 11, p.c.ink)))),
      p.line(p.cell({ bg: '#f4f5f4', pad: '16px 18px' }, () => p.columns([p.photo(), p.part({ identity: () => p.ident({ role: 'none' }) + p.say(p.field('title'), 13), contact: 'stack' }, 'identity', 'contact', 'links', 'quote')]))),
      p.line(p.cell({}, () => p.banner({ size: 14, pad: '10px 18px' }))))),

  design('Banner', 'Sash', 'A slanted sash of stripes beside your message.', '14142b e71d36 b9172b ff9f1c 2ec4b6', { font: 'franklin', links: 'round', photo: 'monogram', headline: 'Race day is coming', art: 'road bottom 46 14142b 2ec4b6 1f6f8b ff9f1c', stage: 'f4f5fb 8 16' }, p =>
    p.stack(p.row(p.columns([p.photo(), p.part({ contact: 'line' }, 'identity', 'contact', 'links', 'quote')], 16, 'middle')) + p.gap(12) + p.row(p.full(p.line(
      p.cell({ bg: p.k.fill, pad: '0 14px', valign: 'middle', align: 'center', mark: 'whole' }, () => `<span style="font-family:Arial,sans-serif;font-size:26px;line-height:52px;letter-spacing:-2px;font-weight:bold;white-space:nowrap;color:${p.c.ink};">/////</span>`),
      p.cell({ bg: p.k.deep, pad: '10px 18px', valign: 'middle', w: '80%' }, () => p.stack(p.say(p.headline(), 17, p.c.ink, 'font-weight:bold;font-style:italic;') )),
      p.cell({ bg: p.k.deep, pad: '10px 16px 10px 0', valign: 'middle', align: 'right' }, () => p.action(12))))))),

  design('Banner', 'Statement', 'Your line in large type; you sign it.', '2b1d3a b5446e 94305a ffd6a5 e9c46a', { font: 'sitka/candara', links: 'round', headline: 'Good work takes the time it takes.', art: 'sign bottom 44 2b1d3a ffd6a5 b5446e e9c46a', stage: 'tint 16 18' }, p =>
    p.stack(p.line(p.cell({ w: 34, valign: 'top', mark: 'whole' }, () => `<span style="font-family:${p.font.title};font-size:58px;line-height:52px;color:${p.c.accent};">&ldquo;</span>`), p.cell({}, () =>
      p.stack(p.say(p.headline(), 23, p.c.ink, `font-family:${p.font.title};line-height:30px;font-style:italic;max-width:380px;`) + p.dash(30, 2, p.k.fill, 12) + p.gap(10) + p.row(p.columns([p.photo(p.ps(0.7)), p.part({}, 'identity', 'contact', 'links', 'quote', 'button')], 14))))))),

  design('Banner', 'Launch Pad', 'A dark stage with your message over dotted lights.', '0a1128 00c2a8 007f72 ff9f1c ff4d6d', { font: 'din', links: 'outline', photo: 'monogram', headline: 'Version two is here', art: 'rocket right 64x110 13205a ff4d6d ff9f1c ffe27a', stage: 'deep 14 0' }, p =>
    p.box({ bg: p.k.deep, pad: '18px 16px 20px 18px', radius: 10 }, () => p.full(
      p.say(p.headline(), 22, p.c.ink, `font-family:${p.font.title};line-height:28px;font-weight:bold;`) + p.row(p.signs('&#9679;', 18, [p.k.fill, p.k.second, p.c.line], 8, 5), 8, '', p.mark('whole')) + p.button() + p.rule(undefined, 12) + p.gap(12) + p.row(p.columns([p.photo(p.ps(0.75)), p.part({}, 'identity', 'contact', 'links', 'quote')], 16))))),
]
