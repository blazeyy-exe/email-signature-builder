/** Signatures that pretend to be something else. */
import { mix } from '../color'
import type { Pen } from '../render'
import { design } from './design'

const REST = ['contact', 'links', 'quote', 'button'] as const

/** Small label over a value, as printed on tickets and forms. */
const entry = (p: Pen, label: string, value: string, size = 14) => value && p.stack(p.caps(label, 9, undefined, 0, 1) + p.say(value, size, p.c.ink, 'font-weight:bold;'))

/** A printed bar code. Nothing is encoded in it. */
const barcode = (p: Pen, h = 30, widths = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 1]) =>
  p.row(p.stack(`<tr${p.mark('whole')}>${widths.map((w, i) => `<td height="${h}" style="width:${(i % 3) + 1}px;border-left:${w}px solid ${p.c.ink};font-size:0;">&nbsp;</td>`).join('')}</tr>`), 10)

const text = (p: Pen, html: string) => html && `<span style="${p.css(13)}">${html}</span>`
const role = (p: Pen) => [p.field('title'), p.field('organization')].filter(Boolean).join(', ')

export const OBJECTS = [
  design('Objects', 'Admit One', 'A cinema ticket with a stub to tear.', '3b0a1e ff9f1c 8a4b00 e71d36 fff1d0', { font: 'impact/gill', words: { stub: ['On the stub', 'Admit one'] }, art: 'film top 36 3b0a1e e71d36 ff9f1c fff1d0' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, pad: '16px 18px 18px 18px', radius: '10px 0 0 10px' }, () => p.columns([p.photo(p.ps(0.65)), p.part({ identity: () => p.ident({ k: 1.25, css: 'font-weight:normal;letter-spacing:1px;text-transform:uppercase;', roleColor: p.c.ink }), contact: 'badges' }, 'identity', ...REST)])),
      p.cell({ bg: p.k.fill, pad: '14px 18px', align: 'center', valign: 'middle', radius: '0 10px 10px 0', css: 'border-left:3px dashed #ffffff;', mark: 'whole' }, () =>
        p.stack(p.row(p.signs('&#9733;', 1, [p.c.ink], 22, 0)) + p.say(p.word('stub').replace(' ', '<br>'), 17, p.c.ink, `font-family:${p.font.title};text-transform:uppercase;letter-spacing:1px;line-height:20px;`, 2)))))),

  design('Objects', 'Boarding Pass', 'Now boarding, in the seat of your choice.', '0b2a4a 1273de 0d5cb3 7fd8ff ffd166', { font: 'din', words: { gate: ['Gate', 'A1'], seat: ['Seat', '24F'] }, art: 'flight bottom 50 0b2a4a 1273de 2f8fe8 ffd166' }, p =>
    p.stack(
      p.line(p.cell({ bg: p.k.fill, pad: '8px 18px', radius: '10px 0 0 0', valign: 'middle' }, () => p.stack(p.caps(p.field('organization') || 'Boarding pass', 11, p.c.ink))), p.cell({ bg: p.k.fill, pad: '8px 16px', radius: '0 10px 0 0', align: 'right' }, () => p.signs('&#9992;', 1, [p.c.ink], 15, 0))),
      p.line(
        p.cell({ bg: p.k.tint, pad: '12px 18px 14px 18px', radius: '0 0 0 10px' }, () => p.columns([p.photo(p.ps(0.8)), p.stack(p.row(entry(p, 'Passenger', p.field('name') + p.aside(), p.ns(0.95))) + p.row(entry(p, 'Class', p.field('title')), 5) + p.flow({ contact: 'stack' }, [...REST]))])),
        p.cell({ bg: p.k.tint, pad: '12px 16px', radius: '0 0 10px 0', css: `border-left:2px dashed ${p.k.fill};`, mark: 'whole' }, () => p.stack(p.row(entry(p, 'Gate', p.word('gate'), 20)) + p.row(entry(p, 'Seat', p.word('seat'), 20), 6)))))),

  design('Objects', 'Staff Badge', 'A pass on a lanyard.', '161a33 ff5a5f c9353a 4cc9f0 ffd166', { font: 'segoe', photo: 'monogram', shape: 'rounded', links: 'tiles', art: 'honey own 230x34 161a33 ff5a5f 4cc9f0 ffd166' }, p =>
    p.stack(
      p.line(p.cell({ align: 'center', mark: 'whole' }, () => p.box({ bg: p.k.fill, w: 22, h: 14, keep: true }, ''))),
      p.line(p.cell({ bg: p.k.deep, align: 'center', pad: '7px 26px 9px 26px', radius: '12px 12px 0 0' }, () => p.stack(p.row(p.box({ bg: '#ffffff', w: 44, h: 7, radius: 4, keep: true }, '')) + p.caps(p.field('organization'), 10, p.c.ink, 6)))),
      p.artRow(),
      p.line(p.cell({ bg: '#f0f2f4', pad: '14px 26px 18px 26px', align: 'center', radius: '0 0 12px 12px' }, () => p.stack(p.row(p.photo()) + p.gap(6) + p.ident({ role: 'none' }) + p.say(p.field('title'), 13, p.c.accent, 'font-weight:bold;') + p.flow({ contact: 'stack' }, [...REST])))))),

  design('Objects', 'Receipt', 'Itemised, with thanks.', '1f2a37 e11d48 be123c fde68a 94a3b8', { font: 'code', photo: 'none', words: { thanks: ['Last line', 'Thank you, come again'] }, art: 'scan own 210x34 f5f5f0 1f2a37 e11d48 1f2a37' }, p => {
    const cut = () => p.rule(`1px dashed ${p.c.muted}`, 8) + p.gap(6)
    const item = (k: string, v: string) => v && p.row(p.full(`<tr><td style="${p.css(12)}padding-right:16px;">${k}</td><td align="right" style="${p.css(12, p.c.ink)}">${v}</td></tr>`), 1)
    return p.box({ bg: '#f5f5f0', pad: '16px 20px 18px 20px' }, () => p.stack(
      p.aligned('center', () => p.ident({ role: 'none', css: 'text-transform:uppercase;' }) + p.say(p.field('organization'), 12)) + cut()
      + item('1 x role', p.field('title')) + p.items().map(i => item(`1 x ${i.kind.toLowerCase()}`, i.html)).join('') + p.socials().map(l => item('1 x link', l.html)).join('') + cut()
      + p.aligned('center', () => p.say(p.word('thanks'), 12, p.c.ink, '', 0, p.mark('whole')) + p.row(p.tile(), 8)) + p.flow({}, ['quote', 'button'])))
  }),

  design('Objects', 'Postcard', 'Message on the left, address and stamp on the right.', '1f3a4d e2583e b13c25 5fb3b3 ffd08a', { font: 'constantia', photo: 'monogram', shape: 'square', art: 'boat top 68 2b7a9b 1f5f7d ffb38a ffe08a' }, p =>
    p.box({ bg: '#fbf7ef', border: '1px solid #e2d9c6', pad: '16px 20px' }, () => p.stack(p.line(
      p.cell({ pad: '0 20px 0 0', valign: 'middle' }, () => p.part({ identity: () => p.ident({ k: 1.2, room: 140, css: 'font-style:italic;font-weight:normal;' }) }, 'identity', 'links', 'quote', 'button')),
      p.cell({ pad: '0 0 0 20px', css: 'border-left:1px solid #cfc4ad;' }, () => {
        const face = p.photo(p.ps(0.65))
        return p.stack((face && `<tr><td align="right">${p.box({ border: `2px dotted ${p.k.fill}`, pad: '4px' }, face)}</td></tr>`) + p.items().map((i, n) => p.row(i.html, n ? 3 : 8, `${p.css(13)}border-bottom:1px solid #cfc4ad;`)).join(''))
      }))))),

  design('Objects', 'Airmail', 'Red and blue edges, par avion.', '14275a d7263d ad1a2e 1f5fbf 9ad1ff', { font: 'slab/corbel', art: 'flight top 46 14275a 1f5fbf 4d94e8 ff8c94' }, p => {
    const edge = () => p.bar(Array.from({ length: 15 }, (_, i) => [p.k.fill, '', p.k.second][i % 3]), 8)
    const side = `border-left:1px solid ${p.c.line};border-right:1px solid ${p.c.line};`
    const stamp = p.box({ border: `2px solid ${p.k.fill}`, pad: '2px 8px', mark: 'whole' }, () => `<span style="${p.css(10, p.c.accent, 'font-weight:bold;letter-spacing:1px;')}white-space:nowrap;">PAR AVION</span>`)
    return p.stack(edge() + p.line(p.cell({ pad: '14px 18px 16px 18px', css: side }, () => p.columns([p.part({}, 'identity', ...REST), p.stack(p.row(p.photo(p.ps(0.8))) + p.row(stamp, 6))], 24))) + edge())
  }),

  design('Objects', 'Luggage Tag', 'If found, please return to…', '3e2216 c8762b 8a4c12 f2d0a4 2a9d8f', { font: 'slab/candara', words: { found: ['Heading', 'If found, return to'] }, art: 'route bottom 44 3e2216 f2d0a4 7a4a2a 3bd1bd' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, pad: '0 14px', valign: 'middle', radius: '34px 0 0 34px', mark: 'whole' }, () => p.box({ bg: '#ffffff', w: 18, h: 18, radius: 12, keep: true, border: `3px solid ${p.k.deep}` }, '')),
      p.cell({ bg: p.k.fill, pad: '10px 10px 10px 0', radius: '0 10px 10px 0' }, () => p.box({ bg: p.k.tint, pad: '12px 20px 14px 18px', radius: 6 }, () => p.columns([p.stack(p.caps(p.word('found'), 9, p.c.accent, 0, 1, p.mark('whole')) + p.gap(3) + p.flow({ contact: 'stack' })), p.photo(p.ps(0.85))], 14)))))),

  design('Objects', 'Notebook', 'Ruled lines, a red margin, punched holes.', '1d3461 e63946 b8232f ffd166 2a9d8f', { font: 'ink/corbel', art: 'sign bottom 42 1d3461 ffffff e63946 ffd166' }, p =>
    p.stack(p.line(
      p.cell({ bg: '#efefe8', pad: '6px 8px', align: 'center', valign: 'middle', mark: 'whole' }, () => p.stack(...Array.from({ length: 4 }, (_, i) => p.row(p.box({ bg: '#ffffff', border: '1px solid #c9c9bf', w: 9, h: 9, radius: 6, keep: true }, ''), i ? 16 : 0)))),
      p.cell({ bg: '#fdfdf9', css: `border-left:2px solid ${p.k.fill};` }, () => {
        const ruled = (html: string) => html && p.line(p.cell({ pad: '4px 14px 3px 12px', css: 'border-bottom:1px solid #cfe0f1;' }, html))
        const face = p.photo()
        const links = p.socials().map(i => i.html).join(', ')
        return p.columns([p.full(...[p.stack(p.name(p.ns(1.1), `color:${p.c.ink};`)), text(p, role(p)), ...p.items().map(i => text(p, i.html)), text(p, links), p.part({}, 'quote', 'button')].map(ruled)), face && p.box({ pad: '10px 12px' }, face)], 10)
      })))),

  design('Objects', 'Sticky Note', 'Stuck on, impossible to overlook.', '3a3000 ffe14d 5e4d00 ffb703 ff5c8a', { font: 'ink/corbel', art: 'chalk bottom 40 ffcf1f 3a3000 c2185b 7a4b00' }, p =>
    p.stack(p.line(p.cell({ bg: p.k.second, h: 12, keep: true, mark: 'whole' })), p.line(p.cell({ bg: p.k.fill, pad: '14px 34px 22px 22px', css: 'box-shadow:0 5px 10px rgba(0,0,0,0.15);' }, () =>
      p.columns([p.part({ identity: () => p.ident({ k: 1.2, roleColor: p.c.ink }), contact: 'stack' }, 'identity', ...REST), p.photo()], 20))))),

  design('Objects', 'Chalkboard', 'Chalk on slate in a wooden frame.', '1e3a34 ffd166 7a5c10 9c6644 8fd3c1', { font: 'ink/candara', art: 'chalk own 230x46 1e3a34 ffd166 ff9b85 8fd3c1' }, p =>
    p.box({ bg: p.k.deep, border: `7px solid ${p.k.second}`, pad: '18px 28px 20px 24px', radius: 4 }, () =>
      p.stack(p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ k: 1.2, roleColor: p.c.accent }) + p.rule(`2px dashed ${p.c.muted}`, 6), contact: 'stack' }, 'identity', ...REST)], 20)) + p.row(p.art(), 12)))),

  design('Objects', 'Blueprint', 'Drawn to scale, with a title block.', '0a3161 6ec1ff 1763a6 ffffff ffd166', { font: 'code/corbel', words: { scale: ['Scale', '1:1'] }, art: 'blueprint top 66 0a3161 6ec1ff ffffff ffd166', stage: 'deep 0 0' }, p => {
    const l = `1px solid ${mix(p.k.deep, '#ffffff', 0.45)}`
    const block = (label: string, value: string) => value && p.cell({ border: l, pad: '4px 12px' }, () => entry(p, label, value, 12))
    return p.box({ bg: p.k.deep, pad: '12px' }, () => p.box({ border: l, pad: '14px 18px' }, () => p.stack(
      p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ role: 'none', k: 1.1, css: 'font-weight:normal;' }), contact: 'stack' }, 'identity', ...REST)])) + p.gap(12)
      + p.row(p.stack(p.line(block('Drawn by', p.field('title')), block('Project', p.field('organization')), block('Scale', p.word('scale'))))))))
  }),

  design('Objects', 'Index Card', 'Filed under your name.', '2b2d42 ef476f b82648 ffd166 06d6a0', { font: 'slab/corbel', art: 'keys top 32 2b2d42 5c6080 ef476f ffd166' }, p =>
    p.stack(
      p.line(p.cell({}, () => p.box({ bg: p.k.fill, pad: '3px 14px', radius: '6px 6px 0 0', mark: 'whole' }, () => `<span style="${p.css(12, p.c.ink, 'font-weight:bold;')}">${p.initials().slice(-1).toUpperCase()}</span>`))),
      p.line(p.cell({ bg: '#fcfcfa', border: '1px solid #dcdcd4', pad: '12px 20px 16px 18px' }, () => p.columns([p.stack(p.ident() + p.rule(`2px solid ${p.c.accent}`, 4) + p.flow({ contact: p.wide('labels', 'letters') }, [...REST])), p.photo(p.ps(0.75))], 12))))),

  design('Objects', 'Museum Label', 'The small card beside the painting.', '2b2b2b b08968 7a5a3a ddb892 588b8b', { font: 'didone/corbel', shape: 'square', words: { medium: ['Medium', 'Coffee and ink on paper'] }, art: 'aurora top 56 2b2b2b e76f51 588b8b e9c46a' }, p =>
    p.columns([p.photo(p.ps(1.15)), p.box({ bg: '#f5f3ee', pad: '16px 28px 20px 20px', css: 'box-shadow:0 2px 4px rgba(0,0,0,0.14);' }, () => p.stack(
      p.name(p.ns(1), `font-weight:bold;color:${p.c.ink};`) + p.say(p.field('title'), 14, p.c.ink, `font-family:${p.font.title};font-style:italic;`, 2) + p.say(p.word('medium'), 12, undefined, '', 1, p.mark('whole'))
      + p.say(p.field('organization') && `Collection of ${p.field('organization')}`, 12) + p.flow({ contact: 'stack' }, [...REST])))], 18)),

  design('Objects', 'Nutrition Facts', 'What goes into a single serving of you.', '111111 16a34a 0f7a37 facc15 ef4444', { font: 'black/arial', photo: 'none', words: { title: ['Heading', 'Contact Facts'], serving: ['Serving', 'Serving size: 1 person'] }, art: 'equalizer bottom 34 111111 16a34a facc15 ef4444' }, p => {
    const fact = (k: string, v: string) => v && p.row(p.full(`<tr><td style="${p.css(12, p.c.ink, 'font-weight:bold;')}padding-right:20px;">${k}</td><td align="right" style="${p.css(12)}">${v}</td></tr>`), 1, `border-bottom:1px solid ${p.c.ink};`)
    return p.box({ border: `2px solid ${p.c.ink}`, pad: '8px 12px 10px 12px' }, () => p.stack(
      p.say(p.word('title'), 25, p.c.ink, `font-family:${p.font.title};font-weight:bold;line-height:30px;`, 0, p.mark('whole')) + p.say(p.word('serving'), 12) + p.bar([p.c.ink], 7, 4) + p.gap(3)
      + fact('Name', p.field('name') + p.aside()) + fact('Role', p.field('title')) + fact('Made by', p.field('organization')) + p.items().map(i => fact(i.kind, i.html)).join('') + p.bar([p.c.ink], 4, 3) + p.flow({}, ['links', 'quote', 'button'])))
  }),

  design('Objects', 'Calendar Page', 'Every day is a good day to write to you.', '1f1d36 e5383b b3191d ffb703 f5f3f4', { font: 'segoe', links: 'round', words: { month: ['Top', 'Any day'], day: ['Big number', '24'] }, art: 'clock right 60x80 1f1d36 e5383b ffb703 f5f3f4', stage: 'fff4f2 14 8' }, p =>
    p.columns([p.stack(
      p.line(p.cell({ bg: p.k.fill, pad: '5px 16px', align: 'center', radius: '8px 8px 0 0', mark: 'whole' }, () => `<span style="${p.css(11, p.c.ink, 'font-weight:bold;text-transform:uppercase;letter-spacing:1px;')}white-space:nowrap;">${p.word('month')}</span>`)),
      p.line(p.cell({ bg: '#f1f1f1', pad: '6px 16px 8px 16px', align: 'center', radius: '0 0 8px 8px' }, () => `<span style="font-family:${p.font.title};font-size:42px;line-height:48px;font-weight:bold;color:${p.c.ink};">${p.word('day')}</span>`))), p.photo(p.ps(0.8)), p.part({}, 'identity', ...REST)], 14, 'middle')),

  design('Objects', 'Book Spines', 'Three books on a shelf, and you beside them.', '2e1437 9a031e 7a0218 fb8b24 0f4c5c', { font: 'constantia', art: 'books left 84x120 2e1437 e0324b fb8b24 3aa0b8', stage: 'fdf5ec 6 16' }, p => {
    return p.stack(
      p.line(p.cell({ pad: '4px 0 8px 0', valign: 'bottom' }, () => p.columns([p.part({ identity: () => p.ident({ k: 1.15, css: 'font-weight:normal;' }), contact: 'line' }, 'identity', ...REST), p.photo()], 20))),
      p.line(p.cell({ bg: p.k.deep, h: 3, keep: true })))
  }),

  design('Objects', 'Clapperboard', 'Scene one, take one.', '121212 ff3b3b c21a1a ffd23f ffffff', { font: 'code/segoe', words: { scene: ['Scene', '01'], take: ['Take', '1'] }, art: 'stripes own 480x16 121212 ffffff 121212 ff3b3b' }, p =>
    p.stack(p.artRow() + p.line(p.cell({ bg: p.k.deep, pad: '14px 22px 18px 20px' }, () => p.stack(
      p.row(p.columns([entry(p, 'Scene', p.word('scene'), 18), entry(p, 'Take', p.word('take'), 18), entry(p, 'Production', p.field('organization'), 15)], 26)) + p.rule(undefined, 6) + p.gap(8)
      + p.row(p.columns([p.photo(), p.part({ identity: () => p.ident({ role: 'none', k: 1.1 }) + p.say(p.field('title'), 13) }, 'identity', ...REST)]))))))),

  design('Objects', 'Mixtape', 'Side A, recorded with care.', '2d1240 ff7b54 b5431a 7d5ba6 ffd56b', { font: 'ink/corbel', links: 'pills', words: { side: ['Side', 'A'] }, art: 'reels own 190x46 2d1240 ff7b54 7d5ba6 ffd56b' }, p =>
    p.box({ bg: p.k.deep, pad: '12px 14px', radius: 10 }, () => p.full(
      p.line(p.cell({ bg: p.k.tint, pad: '10px 16px 12px 14px', radius: '6px 6px 0 0' }, () => p.columns([
        p.word('side') && p.box({ bg: p.k.fill, w: 24, h: 24, align: 'center', valign: 'middle', radius: 4, mark: 'whole' }, () => `<span style="font-family:Arial,sans-serif;font-size:14px;line-height:24px;font-weight:bold;color:${p.c.ink};">${p.word('side')}</span>`),
        p.part({ contact: 'badges' }, 'identity', ...REST), p.photo()], 14))),
      p.bar([p.k.fill, p.k.second, p.k.third], 7), p.line(p.cell({ align: 'center', pad: '8px 0 0 0' }, () => p.art()))))),

  design('Objects', 'Postage Stamp', 'First class, perforated edges.', '10363f 2ec4b6 167a70 ff9f1c ffe8b8', { font: 'constantia/corbel', photo: 'monogram', shape: 'square', words: { value: ['Value', '1st'] }, art: 'stamp bottom 34 167a70 ffe8b8 ff9f1c ffffff', stage: 'tint 12 16' }, p =>
    p.columns([p.box({ border: `4px dotted ${p.k.soft}`, bg: p.k.fill, pad: '9px 11px 8px 11px', align: 'center', mark: 'whole' }, () => p.stack(p.row(p.photo(p.ps(0.95))) + p.say(p.word('value'), 18, p.c.ink, `font-family:${p.font.title};font-weight:bold;`, 5))), p.part({ contact: 'stack' }, 'identity', ...REST)], 20, 'middle')),

  design('Objects', 'File Folder', 'Your details, under the tab.', '4a2c0a f4b942 7a5200 e76f51 2a9d8f', { font: 'gill', art: 'chart bottom 36 4a2c0a f4b942 8a6030 5fd6c5' }, p =>
    p.stack(
      p.line(p.cell({}, () => p.box({ bg: p.k.fill, pad: '6px 26px 5px 18px', radius: '10px 10px 0 0' }, () => p.stack(p.say(p.field('organization') || 'File', 12, p.c.ink, 'font-weight:bold;'))))),
      p.line(p.cell({ bg: p.k.fill, pad: '10px', radius: '0 10px 10px 10px' }, () => p.box({ bg: '#ffffff', pad: '12px 22px 16px 16px', full: true, radius: 4 }, () => p.columns([p.photo(), p.part({ identity: () => p.ident({ role: 'none' }) + p.say(p.field('title'), 13), contact: 'badges' }, 'identity', ...REST)])))))),

  design('Objects', 'Element', 'Your square on the periodic table.', '0e1a40 3a86ff 1c5fc4 8338ec ffbe0b', { font: 'din', words: { number: ['Atomic number', '26'] }, art: 'orbit bottom 56 0e1a40 3a86ff ff5da2 ffbe0b', stage: 'tint 10 14' }, p =>
    p.columns([
      p.box({ bg: p.k.fill, w: 84, pad: '7px 9px 9px 9px', mark: 'whole' }, () => p.stack(p.say(p.word('number'), 11, p.c.ink, 'line-height:13px;') + p.say(p.initial(2), 38, p.c.ink, `font-family:${p.font.title};font-weight:bold;line-height:44px;`) + p.say(p.field('title'), 10, p.c.ink, 'line-height:13px;'))),
      p.photo(p.ps(0.8)), p.part({ identity: () => p.ident({ k: 1.1, role: 'none' }) + p.say(p.field('organization'), 13), contact: 'badges' }, 'identity', ...REST)], 13, 'middle')),

  design('Objects', 'Metro Line', 'Every contact is a stop on the way.', '15193a ff3c38 c01a17 3ec1d3 ffd23f', { font: 'gill', art: 'train top 50 15193a ff3c38 5f6b9c ffd23f', stage: 'ffffff 12 16' }, p => {
    const stop = (html: string, big = false) => html && p.line(
      p.cell({ align: 'center', valign: 'middle', w: 24, css: `border-left:6px solid ${p.k.fill};`, mark: 'whole' }, () => p.signs(big ? '&#9679;' : '&#9675;', 1, [big ? p.c.ink : p.c.accent], big ? 24 : 20, 0)),
      p.cell({ pad: '4px 0 4px 6px', valign: 'middle' }, html))
    const links = p.socials().map(i => i.html).join(' &nbsp;&middot;&nbsp; ')
    return p.columns([p.stack(stop(p.stack(p.ident({ k: 1.05 })), true), ...p.items().map(i => stop(text(p, i.html))), stop(text(p, links)), stop(p.part({}, 'quote', 'button'), true)), p.photo()], 24)
  }),

  design('Objects', 'Road Sign', 'Straight on for a reply.', '06402b 159a63 0d6b44 ffd60a ffffff', { font: 'din', art: 'road bottom 52 06402b 159a63 5cc8f0 ffd60a' }, p =>
    p.box({ bg: p.k.fill, pad: '4px', radius: 12 }, () => p.box({ border: `2px solid ${p.c.ink}`, pad: '14px 24px 16px 20px', radius: 9 }, () => p.columns([p.photo(p.ps(0.9)), p.stack(
      p.ident({ k: 1.15, roleColor: p.c.ink }) + p.items().map((i, n) => p.say(`<span style="color:${p.c.ink};">${['&#8593;', '&#8592;', '&#8594;'][n % 3]}</span> &nbsp;${i.html}`, 14, p.c.ink, '', n ? 2 : 8)).join('') + p.flow({}, ['links', 'quote', 'button']))], 20)))),

  design('Objects', 'Ace', 'Dealt from the top of the deck.', '1a1423 d90429 ad0320 ffd166 2b2d42', { font: 'didone/constantia', art: 'cards right 84x110 0f5132 d90429 1a1423 1a1423' }, p => {
    const pip = () => `<span style="font-family:${p.font.title};font-size:18px;line-height:18px;font-weight:bold;color:${p.c.accent};">A<br>&#9829;</span>`
    return p.box({ border: '1px solid #c9c9c9', pad: '12px', radius: 14 }, () => p.stack(p.line(p.cell({ align: 'center', mark: 'whole' }, pip), p.cell({ pad: '10px 18px', valign: 'middle', align: 'center' }, () => p.stack(p.row(p.photo()) + p.flow({ contact: 'stack' }))), p.cell({ align: 'center', valign: 'bottom' }, pip))))
  }),

  design('Objects', 'Price Tag', 'Bar code included, priceless all the same.', '2b0a24 ff2e74 c2104f ffd166 7af0d0', { font: 'black/segoe', words: { price: ['Price', 'Priceless'] }, art: 'twinkle bottom 32 2b0a24 ff2e74 7af0d0 ffd166' }, p =>
    p.stack(p.line(
      p.cell({ bg: p.k.fill, pad: '0 12px', valign: 'middle', radius: '10px 0 0 10px', mark: 'whole' }, () => p.signs('&#9679;', 1, ['#ffffff'], 30, 0)),
      p.cell({ bg: p.k.tint, pad: '14px 16px 16px 14px' }, () => p.part({ contact: 'stack' }, 'identity', ...REST)),
      p.cell({ bg: p.k.tint, pad: '14px 16px', valign: 'middle', align: 'center', css: `border-left:1px dashed ${p.k.fill};` }, () => p.stack(p.row(p.photo(p.ps(0.8))) + p.say(p.word('price'), 13, p.c.accent, 'font-weight:bold;') + barcode(p, 34, [2, 1, 3, 1, 2, 1, 1, 3, 1, 2])))))),
]
