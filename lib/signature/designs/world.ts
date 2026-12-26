/**
 * Twelve designs, each after one tradition of print, craft or painting. The
 * description names the tradition, and nothing here is a religious sign.
 * Built the way the Creative ones are: see creative.ts.
 */
import { mix } from '../color'
import type { Pen } from '../render'
import type { TemplateManifest } from '../types'
import { TOUCH, badge, band, box, brand, captioned, col, face, fluid, listed, low, marked, middle, own, pane, picture, press, rest, right, shade, tone, top, words } from './creative'
import { design } from './design'
import { details, hues, ink, job, on, post, snug, tiles } from './showcase'

const WHITE = '#ffffff'
/** A row set in the middle. */
const mid = (p: Pen, html: string, above = 0, css = '') => p.row(html, above, css, ' align="center"')
/** Shares the width between the contact details, two or three to a row. */
const share = (n: number, room: number) => Math.floor(room / (n > 4 || n === 3 ? 3 : n === 1 ? 1 : 2))

const CARDS: TemplateManifest[] = [
  design('World', 'Woodblock', 'Waves roll under a red sun, after Japanese woodblock prints.', '16305c d6402b a82c1a 3f77a0 8fb7c4', { font: 'palatino', photo: 'monogram', shape: 'square', art: 'woodblock own 600x132 f3e6c8 16305c 3f77a0 8fb7c4 d6402b fffaf0' }, p => {
    const h = hues(p), bg = p.artBack, red = tone(p, bg, '#b8321f')
    return p.card({ bg, radius: 6 }, [], () => ink(p, bg, '#16305c', () => p.full(p.row(
      col(p, 356, { pad: '22px 0 0 28px' }, () => p.stack(p.row(p.columns([face(p, 74, '2px', `border:3px solid ${own(p, h.d, WHITE)};`), p.stack(words(p, snug(p, 1.75, 225), '', '', { css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(post(p), 14, red, '', 2) + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 11 }), 9))], 18, 'middle')) + rest(p))) +
      col(p, 244, { pad: '22px 0 0 28px' }, () => p.stack(p.row(brand(p, p.c.ink, 13), 0, 'padding-bottom:5px;') + p.row(listed(p, i => badge(p, i, h.a, on(p, h.a), { size: 22, radius: 2 }), { size: 12, gap: 3 }))))) +
      p.artRow({ radius: '0 0 6px 6px', top: 8 }))))
  }),

  design('World', 'Azulejo', 'Glazed tiles turn over one by one, after the walls of Lisbon.', '173a8c 1f4fc0 1f4fc0 f2bd38 8fb0ea', { font: 'sitka/candara', photo: 'optional', shape: 'square', art: 'azulejo own 222x222 ffffff 1f4fc0 8fb0ea f8fbff f2bd38' }, p => {
    const h = hues(p), blue = tone(p, WHITE, h.a), gold = own(p, h.b, h.a)
    return p.card({ bg: WHITE, border: `2px solid ${h.a}`, radius: 4 }, [], () => ink(p, WHITE, '#173a8c', () =>
      col(p, 236, { pad: '7px 0 7px 7px', align: 'center', css: 'font-size:0;line-height:0;' }, () => box(p, { bg: p.artBack, css: 'line-height:0;' }, p.art())) +
      col(p, 358, { pad: '16px 0 14px 16px' }, () => p.stack(
        p.row(p.columns([p.stack(words(p, snug(p, 1.75, 210), '', '', { css: `font-weight:bold;color:${blue};` }) + p.say(post(p), 14, own(p, '#4a5f94', p.c.ink), '', 2)), face(p, 62, '0', `border:3px solid ${h.a};outline:2px solid ${gold};outline-offset:-6px;`)], 16, 'middle')) +
        p.row(p.columns([box(p, { bg: h.a, w: 120, h: 2, keep: true }, ''), `<span style="font:13px/13px Arial,sans-serif;color:${gold};">&#9670;</span>`, box(p, { bg: h.a, w: 120, h: 2, keep: true }, '')], 8, 'middle'), 9) +
        p.row(details(p, 164, { size: 20, bg: h.a, color: on(p, h.a) }, { gap: 3 }), 6) + rest(p) + p.row(p.columns([tiles(p, { size: 22, bg: h.b, color: p.doc.palette ? on(p, h.b) : '#173a8c', gap: 5 }), brand(p, blue, 13)], 14, 'middle'), 9)))))
  }),

  design('World', 'Papel Picado', 'Cut-paper flags flutter over your name, after Mexican street parties.', '4b1840 c81a6b b3155e 00a19a f58a1f', { font: 'slab/candara', photo: 'monogram', art: 'picado own 600x96 fff4e0 e5267e f58a1f 00a19a 7b3fb5 e2402c', words: TOUCH('Say hola') }, p => {
    const h = hues(p), bg = p.artBack, pink = tone(p, bg, h.a), set = ['#e5267e', '#b85a00', '#00807a', '#7b3fb5'], items = p.on(bg, () => p.items())
    return p.card({ bg, radius: 16 }, [], () => ink(p, bg, '#4b1840', () => p.full(band(p, { radius: '16px 16px 0 0' }) +
      mid(p, p.columns([face(p, 72, '50%', `border:4px solid ${h.b};`), p.stack(words(p, snug(p, 1.95, 190), '', '', { css: `font-weight:bold;color:${pink};` }) + p.say(job(p), 14, p.c.ink, '', 1))], 18, 'middle'), 0, 'padding:2px 20px 0 20px;') +
      mid(p, items.map((i, n) => `<span style="font-family:Arial,sans-serif;color:${own(p, set[n % 4], pink)};">&#10047;</span>&nbsp;&nbsp;${i.html}`).join(' &nbsp;&nbsp; '), 10, `padding-left:24px;padding-right:24px;${p.css(13, p.c.ink)}`) +
      mid(p, p.columns([press(p, h.a, on(p, h.a), { pad: '6px 18px' }), tiles(p, { size: 24, bg: h.b, color: on(p, h.b), radius: 12, gap: 7 }), p.logo(72)], 16, 'middle'), 11, 'padding-bottom:20px;') + mid(p, p.stack(p.flow({}, ['quote'])), 0, 'padding-bottom:12px;'))))
  }),

  design('World', 'Truck Art', 'Peacocks, roses and chasing lights, after the painted lorries of South Asia.', '0d5c4d ffc928 8a5a00 e3262f ff5f9e', { font: 'slab/segoe', photo: 'monogram', art: 'truck own 600x104 0d5c4d ffc928 e3262f ff5f9e 2f7fe0 ffffff', words: TOUCH('Horn please!') }, p => {
    const h = hues(p), bg = p.artBack, gold = tone(p, bg, h.a), set = p.doc.palette ? [h.b] : ['#e3262f', '#d43b7d', '#2a72cc', '#c2550a']
    return p.card({ bg, border: `4px solid ${h.a}`, radius: 12 }, [], () => ink(p, bg, WHITE, () => p.full(p.artRow({ radius: '8px 8px 0 0' }) + p.row(
      col(p, 124, { pad: '16px 0 14px 20px' }, () => box(p, { border: `3px dotted ${h.a}`, radius: '50%', pad: '3px' }, () => face(p, 82, '50%', `border:3px solid ${h.b};`)), 540, 592) +
      col(p, 233, { pad: '16px 0 14px 20px' }, () => p.stack(words(p, snug(p, 1.75, 205), '', '', { css: `font-weight:bold;color:${gold};` }) + p.say(post(p), 14, p.c.ink, '', 3) + p.row(p.columns([press(p, h.b, on(p, h.b), { radius: 5, pad: '5px 14px', border: `2px solid ${h.a}` }), brand(p, gold, 13)], 12, 'middle'), 10) + p.flow({}, ['quote'])), 540, 592) +
      col(p, 233, { pad: '14px 0 14px 20px' }, () => p.stack(p.row(listed(p, (i, n) => badge(p, i, set[n % set.length], on(p, set[0]), { size: 24 }), { size: 12, gap: 3 })) + p.row(tiles(p, { size: 18, color: gold, gap: 12 }), 8)), 540, 592)) +
      `<tr><td style="border-radius:0 0 8px 8px;overflow:hidden;">${p.strip(Array.from({ length: 30 }, (_, i) => (p.doc.palette ? [h.a, h.b] : ['#ffc928', '#e3262f', '#ffffff', '#ff5f9e'])[i % (p.doc.palette ? 2 : 4)]), 7)}</td></tr>`)))
  }),

  design('World', 'Poster School', 'A painted flower that looks back at you, after Polish film posters.', '1d1a17 d5341f b02a18 3f6b4a f08a24', { font: 'ink/gill', photo: 'optional', shape: 'square', art: 'poster own 240x222 e9dfc9 1d1a17 d5341f 3f6b4a f08a24', words: TOUCH('See for yourself') }, p => {
    const h = hues(p), bg = p.artBack, red = tone(p, bg, '#b82c19')
    return p.card({ bg, radius: 4 }, [], () => ink(p, bg, '#1d1a17', () =>
      col(p, 352, { pad: '20px 0 18px 30px' }, () => p.stack(
        words(p, snug(p, 2.4, 300), '', `color:${red};`, { join: '<br>', lead: 1.02, css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, '', 7) +
        p.row(p.columns([face(p, 58, '30px 22px 34px 18px'), listed(p, i => p.sign(i.kind, 14, p.c.ink), { size: 13, gap: 2 })], 14, 'middle'), 9) +
        p.row(p.columns([press(p, h.a, on(p, h.a), { radius: '14px 18px 12px 20px', pad: '6px 16px' }), tiles(p, { size: 18, color: p.c.ink, gap: 10 }), p.logo(64)], 14, 'middle'), 10) + p.flow({}, ['quote']))) +
      low(col(p, 248, { align: 'right' }, right(p.art({ radius: '0 4px 4px 0' }))))))
  }),

  design('World', 'Constructivist', 'Red and black beams swing across a slanted sheet, after 1920s posters.', '161412 cf2318 a81a10 161412 efe5d0', { font: 'impact/franklin', photo: 'optional', shape: 'square', art: 'beams own 270x276 efe5d0 cf2318 161412 8a8378', words: TOUCH('Get to work') }, p => {
    const h = hues(p), bg = p.artBack, black = own(p, '#161412', h.b), red = tone(p, bg, '#c32014'), cut = 'clip-path:polygon(0 0,100% 0,calc(100% - 13px) 100%,0 100%);'
    return p.card({ bg }, [], () => ink(p, bg, '#161412', () =>
      col(p, 326, { pad: '18px 0 18px 26px' }, () => p.stack(p.row(box(p, { bg: h.a, w: 92, h: 7, keep: true }, '')) +
        p.row(p.columns([p.stack(words(p, Math.min(54, snug(p, 2.45, 210)), '', `color:${red};`, { join: '<br>', lead: 1.05, css: `font-weight:normal;text-transform:uppercase;letter-spacing:0.5px;color:${p.c.ink};` })), face(p, 78, '0', `border:4px solid ${black};`)], 16, 'middle'), 9) + p.say(job(p), 13, p.c.ink, 'text-transform:uppercase;letter-spacing:1px;', 5) +
        p.row(p.stack(p.items().map((_, n) => { const back = n % 2 ? black : h.a; return p.row(box(p, { bg: back, w: 252 - n * 12, pad: '4px 18px 4px 10px', css: cut }, () => ink(p, back, WHITE, () => p.columns([p.sign(p.items()[n].kind, 13, p.c.ink), `<span style="${p.css(12, p.c.ink, 'word-break:break-word;')}">${p.items()[n].html}</span>`], 9, 'middle'))), n ? 4 : 0) }).join('')), 9) +
        p.row(p.columns([tiles(p, { size: 22, bg: black, color: on(p, black), gap: 5 }), press(p, bg, p.c.ink, { radius: 0, pad: '4px 10px', border: `2px solid ${p.c.ink}` }), p.logo(64)], 12, 'middle'), 10) + p.flow({}, ['quote']))) +
      low(col(p, 274, { align: 'right' }, right(picture(p))))))
  }),

  design('World', 'Secession', 'Golden branches curl and bloom, after Vienna around 1900.', '2f3b2b a9802c 7d5c14 2f5d4c b5432e', { font: 'copper/candara', photo: 'monogram', art: 'secession own 168x216 f6eedb a9802c 2f5d4c b5432e e2b84a 4f7f9c' }, p => {
    const h = hues(p), bg = p.artBack, gold = tone(p, bg, own(p, '#86631a', h.a)), line = own(p, '#a9802c', h.a)
    return p.card({ bg, border: `2px solid ${line}`, pad: '5px' }, [], () => box(p, { border: `1px solid ${line}`, full: true }, () => ink(p, bg, '#2f3b2b', () =>
      low(col(p, 172, { pad: '0 0 0 4px', align: 'center' }, middle(picture(p)), 540, 584)) +
      col(p, 262, { pad: '18px 0 16px 6px', align: 'center' }, () => p.stack(words(p, snug(p, 1.5, 235), '', '', { css: `font-weight:bold;letter-spacing:1px;color:${p.c.ink};` }) + p.say(post(p), 14, gold, 'font-style:italic;', 3) +
        mid(p, p.columns([0, 1, 2, 3, 4].map(i => box(p, { bg: i % 2 ? h.b : line, w: 7, h: 7, keep: true }, '')), 6), 9) + mid(p, p.items().map((i, n) => `${n ? '<br>' : ''}${i.html}`).join(''), 8, `${p.css(13, p.c.ink)}line-height:21px;`) + rest(p)), 540, 584) +
      col(p, 146, { pad: '18px 0 16px 6px', align: 'center' }, () => p.stack(mid(p, box(p, { bg: line, radius: '56px 56px 0 0', pad: '4px' }, () => p.on(line, () => pane(p, 100, 122, '52px 52px 0 0')))) + mid(p, brand(p, gold, 12), 9) + mid(p, tiles(p, { size: 20, bg: h.b, color: on(p, h.b), gap: 5 }), 8)), 540, 584))))
  }),

  design('World', 'Kintsugi', 'Gold runs through the cracks of a bowl, after the Japanese way of mending.', '1d2a33 f0bd47 7d5a0c 4e8290 335a66', { font: 'light/segoe', photo: 'optional', art: 'kintsugi own 240x176 1d2a33 f0bd47 4e8290 335a66 7fb0b8' }, p => {
    const h = hues(p), bg = p.artBack, gold = tone(p, bg, h.a), hair = own(p, '#8a7238', shade(bg, 0.3))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, '#f4efe4', () =>
      col(p, 344, { pad: '22px 0 20px 30px' }, () => p.stack(
        p.row(p.columns([face(p, 64, '50%', `border:2px solid ${h.a};`), p.stack(words(p, snug(p, 1.85, 215), '', `color:${gold};`, { css: `letter-spacing:0.3px;color:${p.c.ink};` }) + p.say(post(p), 14, own(p, '#b9c8cc', p.c.ink), '', 2))], 16, 'middle')) +
        p.row(p.stack(p.items().map((i, n) => `<tr>${p.cell({ w: 24, valign: 'middle', css: `${n ? `border-top:1px solid ${hair};` : ''}` }, p.sign(i.kind, 13, WHITE))}${p.cell({ w: 270, valign: 'middle', pad: '5px 0', css: `${n ? `border-top:1px solid ${hair};` : ''}${p.css(13, p.c.ink, 'word-break:break-word;')}` }, i.html)}</tr>`).join('')), 9) + rest(p))) +
      col(p, 256, { pad: '18px 0 16px 0', align: 'center' }, () => p.stack(mid(p, picture(p)) + mid(p, p.columns([brand(p, gold, 12, 'letter-spacing:1px;'), tiles(p, { size: 17, color: p.c.ink, gap: 11 })], 16, 'middle'), 8)))))
  }),

  design('World', 'Risograph', 'Bright inks that never quite line up, after small-press zines.', '2446c8 ff5a4e c23329 ffd02e f7f2e6', { font: 'gothic/segoe', photo: 'optional', shape: 'rounded', art: 'riso own 210x212 f7f2e6 2f5bea ff5a4e ffd02e', words: { edition: ['Small line at the top', 'Printed in three inks', 'whole'], ...TOUCH('Say hello') } }, p => {
    const h = hues(p), bg = p.artBack, blue = own(p, '#2446c8', h.b)
    return p.card({ bg, radius: 10, border: p.doc.palette ? undefined : '1px solid #e6dfcc' }, [], () => ink(p, bg, '#2446c8', () =>
      low(col(p, 218, { css: 'font-size:0;line-height:0;' }, p.art({ radius: '0 0 0 9px' }))) +
      col(p, 378, { pad: '16px 0 16px 22px' }, () => p.stack(p.say(marked(p, 'edition', p.word('edition')), 11, p.c.ink) +
        words(p, snug(p, 1.95, 330), '', '', { top: 1, css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};${p.doc.palette ? '' : 'text-shadow:2px 2px 0 #ffb4ab;'}` }) + p.row(job(p) && box(p, { bg: own(p, '#ffd02e', h.b), pad: '2px 10px' }, () => ink(p, own(p, '#ffd02e', h.b), '#2446c8', () => p.stack(p.say(job(p), 13, p.c.ink, 'font-weight:bold;')))), 6) +
        p.row(p.columns([pane(p, 66, 78, '8px', `box-shadow:3px 3px 0 ${h.a};`), listed(p, i => p.sign(i.kind, 14, p.c.ink), { size: 13, gap: 3 })], 18, 'middle'), 10) +
        p.row(p.columns([press(p, blue, on(p, blue), { radius: 4, pad: '5px 14px' }), tiles(p, { size: 22, bg: h.a, color: on(p, h.a), radius: 11, gap: 6 }), p.logo(64)], 14, 'middle'), 11) + p.flow({}, ['quote'])))))
  }),

  design('World', 'Psychedelic', 'Colours melt out of each other, after 1960s San Francisco posters.', '4b1478 ff4fa3 b01f6c ff8a1f ffd72e', { font: 'cooper/segoe', photo: 'monogram', art: 'psychedelic own 250x256 4b1478 ff4fa3 ff8a1f ffd72e 19c7b4', words: TOUCH('Let’s jam') }, p => {
    const h = hues(p), bg = p.artBack, sun = tone(p, bg, '#ffd72e'), set = p.doc.palette ? [h.a] : ['#ff4fa3', '#ff8a1f', '#ffd72e', '#19c7b4']
    return p.card({ bg, radius: 28 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 344, { pad: '20px 0 18px 28px' }, () => p.stack(
        p.row(p.columns([face(p, 70, '60% 40% 55% 45%', `border:4px solid ${own(p, '#ff8a1f', h.a)};`), p.stack(words(p, snug(p, 1.8, 215), `color:${sun};`, `color:${tone(p, bg, '#ff8cc4')};`, { join: '<br>', lead: 1.06, css: 'font-weight:normal;' }) + p.say(job(p), 13, p.c.ink, '', 4))], 16, 'middle')) +
        p.row(listed(p, (i, n) => badge(p, i, set[n % set.length], p.doc.palette ? on(p, h.a) : '#4b1478', { size: 24, radius: '60% 40% 55% 45%' }), { size: 13, gap: 3 }), 9) +
        p.row(p.columns([press(p, own(p, '#ffd72e', h.a), own(p, '#4b1478', on(p, h.a)), { pad: '6px 17px' }), tiles(p, { size: 18, color: p.c.ink, gap: 10 }), p.logo(64)], 14, 'middle'), 9) + p.flow({}, ['quote']))) +
      low(col(p, 254, { align: 'right' }, right(p.art({ radius: '0 28px 28px 0' }))))))
  }),

  design('World', 'Dhaka Weave', 'A band of bright cloth weaves itself, after the Dhaka of Nepal.', '3b0d14 a91c30 a91c30 1f8f5f f1b52c', { font: 'franklin/segoe', photo: 'monogram', art: 'weave own 600x84 a91c30 f1b52c 161616 1f8f5f ffffff f07a2a', words: TOUCH('Get in touch') }, p => {
    const h = hues(p), paper = own(p, '#fffaf2', p.k.tint), red = tone(p, paper, h.a), items = inkItems(p, paper, '#3b0d14'), w = share(items.length, 548)
    return p.card({ bg: paper, radius: 10, border: `1px solid ${mix(paper, p.doc.palette ? h.a : '#a91c30', 0.2)}` }, [], () => ink(p, paper, '#3b0d14', () => p.full(p.row(
      col(p, 400, { pad: '16px 0 14px 26px' }, () => p.columns([face(p, 68, '50%', `border:3px solid ${own(p, '#f1b52c', h.b)};`), p.stack(words(p, snug(p, 1.8, 270), '', '', { css: `font-weight:bold;color:${red};` }) + p.say(post(p), 14, p.c.ink, '', 1) + p.flow({}, ['quote']))], 16, 'middle'), 440) +
      col(p, 196, { pad: '20px 22px 14px 0', align: 'right' }, () => p.stack(p.row(brand(p, p.c.ink, 14), 0, '', ' align="right"') + p.row(tiles(p, { size: 22, bg: h.b, color: on(p, h.b), radius: 11, gap: 6 }), 8, '', ' align="right"')), 440)) +
      band(p, {}) + p.row(items.map(i => top(p.block(w, { pad: '12px 8px 0 0' }, captioned(p, i, red, p.c.ink, 12)))).join(''), 0, 'padding-left:26px;') + p.row(press(p, h.a, on(p, h.a), { radius: 4, pad: '6px 16px' }), 0, 'padding:12px 0 18px 26px;'))))
  }),

  design('World', 'Ink Wash', 'Mist drifts past the mountains and one small boat, after Chinese brush painting.', '1c1c1c c4281c a11d13 5c6464 cfd3d2', { font: 'sitka/candara', photo: 'monogram', shape: 'square', art: 'inkwash own 600x126 f7f5ef 1c1c1c 8d9696 cfd3d2 c4281c' }, p => {
    const h = hues(p), bg = p.artBack, grey = own(p, '#596060', p.c.ink)
    return p.card({ bg, radius: 4 }, [], () => ink(p, bg, '#1c1c1c', () => p.full(band(p, { radius: '4px 4px 0 0' }) + p.row(
      col(p, 304, { pad: '4px 0 22px 30px' }, () => p.stack(words(p, snug(p, 1.95, 265), '', '', { css: `letter-spacing:1px;color:${p.c.ink};` }) + p.say(post(p), 14, p.doc.palette ? p.c.ink : grey, 'font-style:italic;', 2) + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 12 }), 10) + rest(p))) +
      col(p, 194, { pad: '8px 0 22px 30px' }, () => p.stack(p.row(brand(p, p.c.ink, 13), 0, 'padding-bottom:3px;') + p.items().map((i, n) => p.say(i.html, 13, p.c.ink, 'word-break:break-word;', n ? 2 : 0)).join(''))) +
      col(p, 102, { pad: '8px 30px 22px 0', align: 'right' }, () => p.on(bg, () => face(p, 54, '3px', `border:2px solid ${h.a};`)))))))
  }),
]
/** The contact details as they read on a block. */
function inkItems(p: Pen, back: string, color: string) { return ink(p, back, color, () => p.items()) }

export const WORLD: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600, draw: p => fluid(t.draw!(p)) }))
