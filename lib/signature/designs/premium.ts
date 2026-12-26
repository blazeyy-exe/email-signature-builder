/**
 * Designs that look like a fine business card or the top of a website.
 * The material is in the picture and in the card's own colours; where a mail
 * app shows no gradients or shadows, a plain card remains and all of it reads.
 * Built the way the Creative ones are: see creative.ts.
 */
import type { Pen } from '../render'
import type { TemplateManifest } from '../types'
import { TOUCH, badge, band, box, brand, col, face, fluid, listed, low, marked, middle, own, pane, picture, press, rest, right, shade, tone, words } from './creative'
import { design } from './design'
import { hues, ink, job, on, post, round, snug, tiles } from './showcase'

const WHITE = '#ffffff'
const FOIL = 'background-image:linear-gradient(100deg,#78f0ff,#8096ff,#c48cff,#ff8cdc,#ffc896,#deffd6,#78f0ff);'
const mid = (p: Pen, html: string, above = 0, css = '') => p.row(html, above, css, ' align="center"')
/** "Ideas 92" as a word and how full its bar is. */
const score = (v: string) => { const m = /^(.*?)\s*(\d{1,3})?$/.exec(v)!; return [m[1], Math.min(100, Math.max(6, Number(m[2] ?? 80)))] as const }

const CARDS: TemplateManifest[] = [
  design('Premium', 'Holo Foil', 'A black card with holographic foil that catches the light.', '101014 c48cff 6a3fc0 78f0ff ff8cdc', { font: 'light/segoe', photo: 'optional', art: 'hologem own 240x240 101014 f0f0ff a08bff 6ee7ff', words: TOUCH('Let’s talk') }, p => {
    const h = hues(p), bg = p.artBack, pearl = own(p, '#c9b8ff', tone(p, bg, h.a)), foil = p.doc.palette ? '' : FOIL
    return p.card({ bg: h.a, radius: 16, pad: '3px', css: foil }, [], () => box(p, { bg, radius: 13, full: true }, () => ink(p, bg, '#f4f4fa', () =>
      col(p, 346, { pad: '24px 0 22px 30px' }, () => p.stack(
        p.row(p.columns([face(p, 62, '50%', `border:2px solid ${pearl};`), p.stack(words(p, snug(p, 1.9, 220), '', `color:${pearl};`, { css: `letter-spacing:0.5px;color:${p.c.ink};` }) + p.say(post(p), 14, own(p, '#a9a9b8', p.c.ink), '', 2))], 16, 'middle')) +
        p.row(box(p, { bg: h.a, w: 96, h: 3, keep: true, css: foil }, ''), 14) + p.row(listed(p, i => p.sign(i.kind, 13, WHITE), { size: 13, gap: 3 }), 8) +
        p.row(p.columns([press(p, bg, p.c.ink, { border: `1px solid ${pearl}`, pad: '5px 16px' }), tiles(p, { size: 17, color: p.c.ink, gap: 11 }), brand(p, pearl, 13)], 14, 'middle'), 12) + p.flow({}, ['quote'])), 540, 594) +
      low(col(p, 246, { align: 'right' }, right(p.art({ radius: '0 12px 12px 0' })), 540, 594)))))
  }),

  design('Premium', 'Titanium', 'Brushed metal, a gold chip and your number engraved, like a bank card.', '2b3138 8a5f14 5f420c 4a5159 e4e8ec', { font: 'segoe/segoe', photo: 'optional', shape: 'rounded', art: 'titanium own 600x82 c6ccd3 4a5159 d9b25f b98a34 f1f4f7', words: { since: ['Small print', 'Valid worldwide', 'whole'] } }, p => {
    const h = hues(p), bg = p.artBack, cut = p.doc.palette ? '' : 'text-shadow:0 1px 0 #f4f6f8;', small = () => own(p, '#434b54', p.c.ink)
    const items = ink(p, bg, '#2b3138', () => p.items()), at = Math.max(0, items.findIndex(i => i.kind === 'Phone' || i.kind === 'Mobile')), first = items[at], others = items.filter((_, i) => i !== at)
    return p.card({ bg, radius: 20, border: `1px solid ${p.doc.palette ? shade(bg, 0.2) : '#9aa2ab'}`, css: p.doc.palette ? '' : 'background-image:linear-gradient(180deg,#c6ccd3 40%,#b4bbc3);box-shadow:inset 0 1px 0 #ffffff;' }, [], () => ink(p, bg, '#2b3138', () => p.full(
      band(p, { radius: '19px 19px 0 0' }).replace('object-fit:cover;', 'object-fit:cover;object-position:0 50%;') +
      p.row(first ? `<span style="font-family:Consolas,Menlo,Courier New,monospace;font-size:${first.kind === 'Phone' || first.kind === 'Mobile' ? 25 : 17}px;line-height:32px;font-weight:bold;letter-spacing:1px;color:${p.c.ink};${cut}">${first.html}</span>` : '', 0, 'padding:2px 24px 8px 30px;word-break:break-word;') + p.row(
      col(p, 366, { pad: '4px 0 22px 30px' }, () => p.columns([face(p, 58, '9px', `border:1px solid ${own(p, '#7d858e', h.a)};`), p.stack(p.say(marked(p, 'since', p.word('since')), 10, small(), 'text-transform:uppercase;letter-spacing:1.5px;') + words(p, snug(p, 1.35, 240), '', '', { css: `font-weight:bold;text-transform:uppercase;letter-spacing:1.5px;color:${p.c.ink};${cut}` }) + p.say(post(p), 13, small(), '', 1) + rest(p))], 15, 'middle'), 540, 598) +
      col(p, 228, { pad: '4px 28px 22px 30px' }, () => p.stack(p.row(brand(p, p.c.ink, 16, cut), 0, 'padding-bottom:4px;') + others.map(i => p.say(i.html, 12, p.c.ink, 'word-break:break-word;', 1)).join('') + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 11 }), 7)), 540, 598)))))
  }),

  design('Premium', 'Letterpress', 'Thick cotton paper, a mark pressed into it, and one bright painted edge.', '2c3b36 ff4a2e b8301a 2c3b36 ece4d0', { font: 'didone/constantia', photo: 'optional', art: 'pressed own 196x196 f8f4ea ff4a2e d9cfb8 ece4d0' }, p => {
    const h = hues(p), bg = p.artBack, red = tone(p, bg, '#c5351c'), dent = p.doc.palette ? '' : 'text-shadow:0 1px 0 #ffffff;', fine = own(p, '#d5cab0', shade(bg, 0.25))
    return p.card({ bg: h.a, radius: 4, pad: '0 9px 9px 0' }, [], () => box(p, { bg, radius: '3px 0 2px 0', full: true }, () => ink(p, bg, '#2c3b36', () =>
      col(p, 368, { pad: '26px 0 24px 34px' }, () => p.stack(p.row(p.columns([face(p, 60, '50%'), p.stack(words(p, snug(p, 2, 240), '', '', { css: `letter-spacing:0.3px;color:${p.c.ink};${dent}` }) + p.say(post(p), 15, own(p, '#55625c', p.c.ink), `font-style:italic;${dent}`, 3))], 16, 'middle')) +
        p.row(box(p, { bg: fine, w: 300, h: 1, keep: true }, ''), 14) + p.row(p.items().map((i, n) => `${n ? '<br>' : ''}${i.html}`).join(''), 11, `${p.css(14, p.c.ink)}line-height:23px;word-break:break-word;`) + rest(p) + p.row(p.columns([brand(p, red, 14), tiles(p, { size: 17, color: p.c.ink, gap: 11 })], 16, 'middle'), 11)), 540, 591) +
      col(p, 220, { pad: '18px 0', align: 'center' }, middle(picture(p)), 540, 591))))
  }),

  design('Premium', 'Collectible', 'You as a rare trading card, with your own scores and foil edge.', '171334 ffd76a 7a5200 ff5fa2 7ae0ff', { font: 'black/segoe', photo: 'monogram', shape: 'rounded', art: 'foilcard own 164x206 171334 ffd76a ff5fa2 7ae0ff 3a2f8f', words: { number: ['Card number', 'No. 001', 'whole'], one: ['First score, a word and a number', 'Ideas 96', 'whole'], two: ['Second score', 'Craft 88', 'whole'], three: ['Third score', 'Coffee 100', 'whole'] } }, p => {
    const h = hues(p), bg = p.artBack, gold = tone(p, bg, h.a), dark = own(p, '#221b52', shade(bg, 0.1)), track = own(p, '#3d3580', shade(bg, 0.28)), bars = p.doc.palette ? [h.a, h.b, h.a] : ['#7ae0ff', '#ff5fa2', '#ffd76a']
    const stat = (key: string, n: number) => { const [label, v] = score(p.word(key)); return label && p.row(`<table${p.mark('whole', `setting-${key}`)} cellpadding="0" cellspacing="0" role="none"><tr><td width="50" style="width:50px;${p.css(10, p.c.ink, 'font-weight:bold;')}">${label}</td><td style="vertical-align:middle;">${box(p, { bg: track, w: 84, h: 6, radius: 3, keep: true, css: 'font-size:0;line-height:0;' }, box(p, { bg: bars[n], w: Math.round(84 * v / 100), h: 6, radius: 3, keep: true, css: 'font-size:0;line-height:0;' }, ''))}</td></tr></table>`, 1) }
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 196, { pad: '16px 0 16px 20px' }, () => box(p, { bg: h.a, radius: 13, pad: '4px', css: p.doc.palette ? '' : FOIL }, () => box(p, { bg: dark, radius: 10, pad: '7px' }, () => ink(p, dark, WHITE, () => p.stack(p.row(marked(p, 'number', `<span style="${p.css(10, tone(p, dark, h.a), 'font-weight:bold;')}">${p.word('number')}</span>`), 0, '', ' align="right"') + p.row(pane(p, 140, 104, '6px'), 2) + p.row(p.stack(stat('one', 0) + stat('two', 1) + stat('three', 2)), 5)))))) +
      col(p, 236, { pad: '16px 0 16px 18px' }, () => p.stack(words(p, snug(p, 1.75, 205), '', `color:${gold};`, { join: '<br>', lead: 1.08, css: `letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 13, own(p, '#cfc8ff', p.c.ink), '', 5) + p.row(listed(p, i => p.sign(i.kind, 13, WHITE), { size: 12, gap: 2 }), 9) + p.row(p.columns([tiles(p, { size: 22, bg: h.a, color: p.doc.palette ? on(p, h.a) : '#171334', radius: 11, gap: 6 }), p.logo(64)], 12, 'middle'), 9) + rest(p))) +
      col(p, 168, { pad: '8px 0', align: 'center' }, middle(picture(p)))))
  }),

  design('Premium', 'Clear Card', 'See-through plastic, with bold shapes drifting behind it.', '1b0d3a ff5a36 b5300f ffc42e 2f49ff', { font: 'grotesk/segoe', photo: 'optional', shape: 'rounded', art: 'clearcard own 220x196 ff8b73 ffc42e 2f49ff 1b0d3a 7a5cff', words: TOUCH('Say hello') }, p => {
    const h = hues(p), pal = !!p.doc.palette, bg = p.artBack, out = pal ? h.a : '#ff5a36'
    return p.card({ bg: out, radius: 22 }, [round(own(p, '#ffc42e', h.b), [70, 70], [70, 0], 140, 70, 'right 60px top'), round(own(p, '#2f49ff', h.c), [50, 50], [0, 50], 50, 100, 'left 72%')], () => p.stack(`<tr><td style="padding:16px;">${box(p, { bg, radius: 18, full: true, border: `2px solid ${pal ? shade(bg, 0.35) : '#ffd9d0'}` }, () => ink(p, bg, '#1b0d3a', () =>
      col(p, 332, { pad: '20px 0 20px 24px' }, () => p.stack(words(p, snug(p, 2.05, 290), '', '', { css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, 'font-weight:bold;', 2) +
        p.row(p.columns([face(p, 62, '14px', `border:2px solid ${WHITE};`), listed(p, i => p.sign(i.kind, 13, p.c.ink), { size: 13, gap: 2 })], 14, 'middle'), 11) + p.row(p.columns([press(p, own(p, '#1b0d3a', h.a), on(p, own(p, '#1b0d3a', h.a)), { pad: '6px 17px' }), tiles(p, { size: 18, color: p.c.ink, gap: 10 }), p.logo(64)], 14, 'middle'), 12) + p.flow({}, ['quote'])), 500, 564) +
      col(p, 230, { align: 'center' }, middle(p.art({ radius: '16px' })), 500, 564)))}</td></tr>`).replace('role="none">', 'role="none" width="100%">'))
  }),

  design('Premium', 'Liquid Glass', 'Glass panels over a wallpaper, and a drop that magnifies what it crosses.', '14106b 7df0ff 1a5a8f ff6db0 ffb36b', { font: 'segoe/segoe', photo: 'monogram', shape: 'rounded', art: 'waterdrop own 204x216 2b2bd8 7df0ff 5a8bff ff6db0 ffb36b ffe08a', words: TOUCH('Let’s talk') }, p => {
    const h = hues(p), pal = !!p.doc.palette, bg = p.artBack, glass = pal ? shade(bg, 0.12) : '#4a4ade', rim = pal ? shade(bg, 0.4) : '#a9a6f5', wall = pal ? '' : 'background-image:linear-gradient(120deg,#2b2bd8,#5a34d6 55%,#8a3ccf);'
    const sheet = (pad: string, draw: () => string) => box(p, { bg: glass, border: `1px solid ${rim}`, radius: 20, pad, full: true, css: pal ? '' : 'background-color:rgba(255,255,255,0.17);box-shadow:inset 0 1px 0 rgba(255,255,255,0.6);' }, () => ink(p, glass, WHITE, draw))
    return p.card({ bg, radius: 28, css: wall }, [], () => ink(p, bg, WHITE, () =>
      col(p, 372, { pad: '14px 14px 14px 14px' }, () => p.full(p.row(sheet('13px 16px', () => p.columns([face(p, 68, '18px', `border:2px solid ${WHITE};`), p.stack(words(p, snug(p, 1.6, 200), '', '', { css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(job(p), 13, p.c.ink, '', 2) + p.flow({}, ['quote']))], 14, 'middle'))) +
        p.row(sheet('10px 16px', () => listed(p, i => badge(p, i, WHITE, '#2b2bd8', { size: 24, radius: 8 }), { size: 13, gap: 2 })), 9) + p.row(p.columns([press(p, WHITE, pal ? '#111111' : '#2b2bd8', { pad: '7px 18px' }), tiles(p, { size: 28, bg: glass, color: WHITE, radius: 14, gap: 7 }), p.logo(64)], 13, 'middle'), 10))) +
      col(p, 226, { pad: '14px 0', align: 'center' }, middle(p.art({ radius: '24px' })))))
  }),

  design('Premium', 'Globe', 'The Earth turns while messages cross it from city to city.', '060d24 5b8cff 2550b8 7fe0b0 ff7ad9', { font: 'segoe/segoe', photo: 'optional', art: 'earth own 250x250 060d24 5b8cff 1b3fae 7fe0b0 ff7ad9 ffd45c', words: { reach: ['Line beside the green light', 'Working worldwide', 'whole'], ...TOUCH('Book a call') } }, p => {
    const h = hues(p), bg = p.artBack, sky = own(p, '#9fb6ee', p.c.ink), green = tone(p, bg, own(p, '#7fe0b0', h.b))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 344, { pad: '22px 0 20px 30px' }, () => p.stack(p.row(p.word('reach') && marked(p, 'reach', `<span style="${p.css(12, green, 'font-weight:bold;')}">&#9679;&nbsp; ${p.word('reach')}</span>`)) +
        p.row(p.columns([face(p, 62, '50%', `border:2px solid ${h.a};`), p.stack(words(p, snug(p, 1.75, 215), '', '', { css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(job(p), 14, p.doc.palette ? p.c.ink : sky, '', 2))], 15, 'middle'), 8) + p.row(listed(p, i => p.sign(i.kind, 13, WHITE), { size: 13, gap: 3 }), 9) +
        p.row(p.columns([press(p, h.a, own(p, '#060d24', on(p, h.a)), { pad: '7px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 12) + p.flow({}, ['quote']))) +
      col(p, 256, { pad: '6px 0', align: 'center' }, middle(p.art({ radius: '18px' })))))
  }),

  design('Premium', 'Exploded View', 'A page comes apart into floating layers, then closes again.', '2a1f6b 6b4dff 5236d6 ff7a59 cfc6f5', { font: 'grotesk/segoe', photo: 'optional', shape: 'rounded', art: 'layers own 250x236 f1eefc 2a1f6b 6b4dff ff7a59 cfc6f5 ffd45c', words: TOUCH('See how it works') }, p => {
    const h = hues(p), bg = p.artBack, set = p.doc.palette ? [h.a, h.b] : ['#6b4dff', '#c9431f', '#2a1f6b'], violet = tone(p, bg, own(p, '#5a3cf0', h.a))
    return p.card({ bg, radius: 20 }, [], () => ink(p, bg, '#2a1f6b', () =>
      col(p, 344, { pad: '22px 0 20px 30px' }, () => p.stack(p.row(p.columns([p.stack(words(p, snug(p, 1.95, 225), '', `color:${violet};`, { join: '<br>', lead: 1.06, css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, own(p, '#544a86', p.c.ink), '', 4)), face(p, 66, '16px')], 18, 'middle')) +
        p.row(listed(p, (i, n) => badge(p, i, set[n % set.length], on(p, set[n % set.length]), { size: 24, radius: 7 }), { size: 13, gap: 3 }), 11) + p.row(p.columns([press(p, h.a, on(p, h.a), { radius: 9, pad: '7px 16px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 11) + p.flow({}, ['quote']))) +
      col(p, 256, { pad: '10px 0', align: 'center' }, middle(picture(p)))))
  }),

  design('Premium', 'Scrapbook', 'Tape, stickers and marker lines that wobble as if just drawn.', '161616 ff3d2e c22a1d ffd84a 4aa8ff', { font: 'ink/segoe', photo: 'optional', shape: 'square', art: 'scrapbook own 190x214 f8f3e6 161616 4aa8ff ff6fa5 ffd84a ff3d2e', words: { note: ['Words on the yellow note', 'Say hi, I reply fast', 'whole'] } }, p => {
    const h = hues(p), bg = p.artBack, yellow = own(p, '#ffe35c', h.b), pic = pane(p, 104, 112, '0')
    return p.card({ bg, radius: 6, border: p.doc.palette ? undefined : '1px solid #e8dfc8' }, [], () => ink(p, bg, '#161616', () =>
      (pic && col(p, 142, { pad: '20px 0 18px 20px' }, () => p.stack(mid(p, box(p, { bg: h.b, w: 56, h: 13, keep: true, css: 'font-size:0;line-height:0;transform:rotate(-4deg);' }, '')) + p.row(box(p, { bg: WHITE, pad: '7px 7px 20px 7px', border: '1px solid #ddd5c2', css: 'transform:rotate(-2deg);' }, pic))))) +
      col(p, pic ? 260 : 400, { pad: '20px 0 18px 20px' }, () => p.stack(p.row(box(p, { bg: yellow, pad: '0 10px' }, () => ink(p, yellow, '#161616', () => p.stack(words(p, snug(p, 1.75, 205), '', '', { css: `font-weight:bold;color:${p.c.ink};` }))))) + p.say(job(p), 14, p.c.ink, 'font-weight:bold;', 6) +
        p.row(listed(p, i => p.sign(i.kind, 14, p.c.ink), { size: 13, gap: 2 }), 7) + p.row(p.word('note') && box(p, { bg: h.a, pad: '3px 12px', css: 'transform:rotate(-1deg);' }, () => marked(p, 'note', `<span style="font-family:${p.font.title};font-size:15px;line-height:22px;font-weight:bold;color:${on(p, h.a)};">${p.word('note')}</span>`)), 9) + p.row(p.columns([tiles(p, { size: 20, color: p.c.ink, gap: 10 }), p.logo(64)], 14, 'middle'), 10) + rest(p))) +
      col(p, 196, { pad: '8px 0', align: 'center' }, middle(picture(p)))))
  }),
]

export const PREMIUM: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600, draw: p => fluid(t.draw!(p)) }))
