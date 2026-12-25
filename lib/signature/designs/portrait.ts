/** Led by a face. Initials stand in until there is a photo. */
import { mix } from '../color'
import { design } from './design'

export const PORTRAIT = [
  design('Portrait', 'Polaroid', 'A snapshot with your name written underneath.', '3d2c2e f26a8d c9305a ffd6e0 7bdff2', { font: 'ink/corbel', photo: 'monogram', shape: 'square', links: 'round', art: 'petals bottom 30 ffd6e0 f26a8d 7bbfe0 ffffff', stage: 'tint 16 18' }, p =>
    p.columns([
      p.photo() && p.box({ bg: '#ffffff', border: '1px solid #d9d6cf', pad: '9px 9px 8px 9px', align: 'center', css: 'box-shadow:0 3px 8px rgba(0,0,0,0.16);' }, () => p.stack(p.row(p.photo(p.ps(1.15))) + p.say(p.names()[0], 14, p.c.ink, `font-family:${p.font.title};`, 5))),
      p.part({ contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')], 22, 'middle')),

  design('Portrait', 'Halo', 'A ring of colour around your picture.', '21142e ff5714 c93a00 ffc6a8 ffb000', { font: 'gothic/segoe', photo: 'monogram', links: 'round', art: 'rays top 48 ff5714 ff7a2f ffb000 fff1d6', stage: 'ffffff 18 18' }, p =>
    p.columns([p.photo() && p.box({ bg: '#ffffff', border: `3px solid ${p.k.fill}`, pad: '5px', radius: 90 }, () => p.photo()), p.part({ identity: () => p.ident({ k: 1.15, roleColor: p.c.accent }), contact: 'badges' }, 'identity', 'contact', 'links', 'quote', 'button')], 20, 'middle')),

  design('Portrait', 'Portrait Card', 'A big picture with your name on a block beneath it.', '102a43 2a9d8f 1c7a6f f4a261 e9c46a', { font: 'segoe', photo: 'monogram', shape: 'square', links: 'tiles', art: 'mountains bottom 50 1b4965 2a9d8f 8fd6cf f6d186' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.deep, pad: '0' }, () => p.stack(p.row(p.photo(p.ps(1.75))) + `<tr>${p.cell({ pad: '11px 12px 13px 12px', w: p.ps(1.75) - 24 }, () => p.stack(p.ident({ k: 0.85, role: 'line' })))}</tr>`)),
      p.cell({ pad: '4px 0 4px 20px', valign: 'middle' }, () => p.part({ contact: 'badges' }, 'contact', 'links', 'quote', 'button'))))),

  design('Portrait', 'Cameo', 'Everything centred beneath a round portrait.', '4a1942 d6498f ad2a6d f7c6d9 f3a712', { font: 'didone/candara', photo: 'monogram', links: 'outline', art: 'bloom top 40 4a1942 d6498f f7c6d9 f3a712', stage: 'tint 18 18' }, p =>
    p.aligned('center', () => p.stack(p.row(p.photo()) + p.gap(8) + p.flow({ identity: () => p.ident({ k: 1.15, css: 'font-weight:normal;', role: 'caps', roleColor: p.c.accent }), contact: 'line' })))),

  design('Portrait', 'Passport', 'The page the border guard opens.', '0b2545 1368ce 0f55a8 8ecae6 ffb703', { font: 'code/corbel', photo: 'monogram', shape: 'square', links: 'text', words: { type: ['Heading', 'Passport / Identity'] }, art: 'flight top 46 0b2545 1368ce 3a9bdc ffb703', stage: 'tint 12 0' }, p =>
    p.box({ bg: p.k.tint, border: `1px solid ${p.k.soft}`, pad: '12px 20px 14px 14px', radius: 8 }, () => p.stack(
      p.caps(p.word('type'), 10, p.c.accent, 0, 2, p.mark('whole')) + p.gap(8) + p.row(p.columns([p.photo(p.ps(1.2)), p.stack(
        [['Name', p.field('name') + p.aside()], ['Occupation', p.field('title')], ['Issued by', p.field('organization')]].map(([l, v]) => v && p.say(l, 9, undefined, 'line-height:12px;', 3) + p.say(v, 14, p.c.ink, 'font-weight:bold;line-height:18px;')).join('') + p.flow({ contact: 'stack' }, ['contact', 'links', 'quote', 'button']))], 16)) +
      p.say(`P&lt;${p.initials().toUpperCase()}${'&lt;'.repeat(28)}`, 11, p.c.accent, 'letter-spacing:1px;', 8)))),

  design('Portrait', 'Diptych', 'Two equal squares: your face and your initial.', '22223b c9184a a4133c ffb3c1 f4a261', { font: 'didone/segoe', photo: 'monogram', shape: 'square', links: 'round', art: 'tiles own 84x84 22223b c9184a ffb3c1 f4a261', stage: 'fff1f4 8 8' }, p => {
    const s = p.ps(1)
    return p.columns([p.stack(p.line(p.cell({}, () => p.photo(s)), p.cell({ bg: p.artBack, w: s, css: 'font-size:0;line-height:0;' }, () => p.art({ w: s, h: s })))),
      p.part({ contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')], 20, 'middle')
  }),

  design('Portrait', 'Film Strip', 'One frame from the reel.', '1a1423 ff8c42 b84d0b 6a4c93 ffd166', { font: 'din', photo: 'monogram', shape: 'square', links: 'round', art: 'film bottom 40 1a1423 ff8c42 6a4c93 ffd166', stage: 'fff5ed 6 16' }, p => {
    const holes = () => p.line(p.cell({ pad: '4px 6px', align: 'center', mark: 'whole' }, () => p.signs('&#9632;', Math.max(4, Math.round(p.ps(1.2) / 16)), ['#f4f1e8'], 9, 6)))
    return p.columns([p.photo() && p.box({ bg: '#161616' }, () => p.stack(holes(), p.line(p.cell({ pad: '2px 8px' }, () => p.photo(p.ps(1.2)))), holes())), p.part({ identity: () => p.ident({ role: 'caps' }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')], 20, 'middle')
  }),

  design('Portrait', 'Gallery Frame', 'Hung on the wall in a proper frame.', '33241c b8860b 805c00 f0d58c 7d2e46', { font: 'sitka/candara', photo: 'monogram', shape: 'square', links: 'round', art: 'deco bottom 34 33241c d4a017 f0d58c f7e7b4', stage: 'fbf6ec 4 18' }, p =>
    p.columns([p.photo() && p.box({ bg: '#ffffff', border: `6px solid ${p.k.fill}`, pad: '10px' }, () => p.photo()), p.stack(p.rule(`1px solid ${p.c.accent}`, 0) + p.gap(10) + p.flow({ identity: () => p.ident({ css: 'font-style:italic;font-weight:normal;', k: 1.15 }), contact: 'stack' }) + p.rule(`1px solid ${p.c.accent}`, 12))], 20, 'middle')),

  design('Portrait', 'Name Tab', 'A bright tab under the photo says what you do.', '1e1b3a ff4f79 cf1f4c ffe066 3ddad7', { font: 'din', photo: 'monogram', shape: 'square', links: 'tiles', art: 'memphis bottom 32 1e1b3a ff4f79 ffe066 3ddad7', stage: 'fff3f6 14 16' }, p =>
    p.stack(p.line(
      p.cell({}, () => p.photo() && p.stack(p.row(p.photo(p.ps(1.35))) + `<tr>${p.cell({ bg: p.k.second, pad: '6px 6px', align: 'center', w: p.ps(1.35) }, () => p.stack(p.say(p.field('title'), 11, p.c.ink, 'font-weight:bold;line-height:15px;')))}</tr>`)),
      p.cell({ pad: '0 0 0 18px', valign: 'middle' }, () => p.part({ identity: () => p.ident({ k: 1.2, role: 'none' }) + p.say([p.photo() ? '' : p.field('title'), p.field('organization')].filter(Boolean).join(', '), 14, p.c.accent, 'font-weight:bold;', 2), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'))))),

  design('Portrait', 'Speaking', 'Your line in a bubble, coming from your picture.', '14213d 118ab2 0b6684 06d6a0 ffd166', { font: 'corbel', photo: 'monogram', links: 'round', headline: 'Ask me about anything you see here', art: 'voice bottom 32 14213d 06d6a0 118ab2 ffd166', stage: 'tint 18 18' }, p =>
    p.stack(p.line(p.cell({ valign: 'bottom', pad: '0 6px 0 0' }, () => p.photo()), p.cell({ valign: 'middle' }, () => p.box({ bg: p.k.fill, pad: '12px 18px', radius: '18px 18px 18px 2px', mark: 'whole' }, () => `<span style="${p.css(15, p.c.ink, 'font-weight:bold;')}">${p.headline()}</span>`))),
      p.line(p.cell({ span: 2, pad: '12px 0 0 0' }, () => p.part({}, 'identity', 'contact', 'links', 'quote', 'button'))))),

  design('Portrait', 'Shelf', 'Photo and logo side by side on one line.', '2b1b2e 3a5ba0 2f4a86 e4572e f3a712', { font: 'constantia/corbel', photo: 'monogram', shape: 'rounded', links: 'round', art: 'books own 480x44 2b1b2e 5b82d6 e4572e f3a712', stage: 'f6f4fb 10 18' }, p =>
    p.stack(p.row(p.columns([p.photo(), p.logo(96), p.stack(p.ident({ k: 1.15, role: 'two' }))], 18, 'bottom')) + p.gap(12) + p.artRow() + p.gap(2) + p.flow({ contact: 'line' }, ['contact', 'links', 'quote', 'button']))),

  design('Portrait', 'Spotlight', 'Your picture on a wide disc of light.', '2d1b00 ffb703 8a5f00 fb8500 fff0c2', { font: 'gothic', photo: 'monogram', links: 'pills', art: 'twinkle top 40 fb8500 ffe08a ffffff ffd23f', stage: 'deep 18 18' }, p =>
    p.stack(p.line(p.cell({ pad: '0 20px 0 0', valign: 'middle' }, () => p.photo() && p.box({ bg: p.k.fill, pad: '14px', radius: 90 }, () => p.box({ bg: '#ffffff', pad: '4px', radius: 90 }, () => p.photo()))), p.cell({ valign: 'middle' }, () => p.part({ identity: () => p.ident({ k: 1.1 }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button'))))),

  design('Portrait', 'Mirror', 'Text to the left, set to the right, meeting your photo.', '2b193d b23a7a 8f2a60 f4a6c0 5bc0be', { font: 'didone/segoe', photo: 'monogram', shape: 'square', links: 'round', art: 'topo bottom 34 2b193d f06fae 5bc0be ffd0e4', stage: 'ffffff 14 18' }, p =>
    p.stack(p.line(p.cell({ align: 'right', valign: 'middle', pad: '0 18px 0 0' }, () => p.part({ identity: () => p.ident({ k: 1.15, css: 'font-weight:normal;', roleColor: p.c.accent }), contact: 'stack' }, 'identity', 'contact', 'links', 'quote', 'button')), p.cell({ css: `border-left:5px solid ${p.k.fill};` }, () => p.photo(p.ps(1.5)))))),

  design('Portrait', 'Locket', 'Picture and name inside one soft pill.', '2a1a4a 9b5de5 7138c4 f15bb5 fee440', { font: 'gothic', photo: 'monogram', links: 'round', art: 'hearts top 38 2a1a4a 9b5de5 f15bb5 fee440', stage: 'ffffff 20 18' }, p =>
    p.stack(p.row(p.box({ bg: p.k.soft, pad: '6px 30px 6px 6px', radius: 80 }, () => p.columns([p.photo(p.ps(0.85)), p.stack(p.ident({ roleColor: mix(p.k.deep, p.k.fill, 0.2) }))], 14, 'middle'))) + p.flow({ contact: 'line' }, ['contact', 'links', 'quote', 'button']))),
]
