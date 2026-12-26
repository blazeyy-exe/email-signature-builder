/**
 * Designs made for one line of work, loud ones and quiet ones.
 * Built the way the Creative ones are: see creative.ts.
 */
import type { TemplateManifest } from '../types'
import { TOUCH, badge, band, box, brand, col, face, fluid, listed, low, marked, middle, own, picture, press, tone, words } from './creative'
import { design } from './design'
import { hues, ink, job, on, post, snug, tiles } from './showcase'

const WHITE = '#ffffff'

const CARDS: TemplateManifest[] = [
  design('Industry', 'Big Rig', 'For freight and transport: a truck rolls through the sunset, right across your card.', '2b1745 2b1745 7a1040 ffc93c c81e5b', { font: 'black/segoe', photo: 'optional', shape: 'rounded', art: 'bigrig own 600x150 f4511e ffc93c fff4e0 2b1745 c81e5b', words: { promise: ['Line above your name', 'On time, every mile', 'whole'], ...TOUCH('Get a quote') } }, p => {
    const h = hues(p), bg = p.artBack, dark = own(p, '#2b1745', h.a), sun = own(p, '#ffc93c', h.b)
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, '#1f0f33', () => p.full(p.row(
      col(p, 352, { pad: '22px 0 4px 28px' }, () => p.stack(p.row(p.word('promise') && box(p, { bg: dark, radius: 4, pad: '2px 10px' }, marked(p, 'promise', `<span style="${p.css(11, tone(p, dark, sun), 'font-weight:bold;')}">${p.word('promise')}</span>`))) +
        p.row(p.columns([face(p, 66, '12px', `border:3px solid ${sun};`), p.stack(words(p, snug(p, 1.75, 208), '', '', { css: `letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, 'font-weight:bold;', 2))], 15, 'middle'), 9) + p.flow({}, ['quote'])), 540, 600) +
      col(p, 248, { pad: '22px 20px 4px 28px' }, () => p.stack(p.row(listed(p, i => p.sign(i.kind, 14, p.c.ink), { size: 13, gap: 3 })) + p.row(p.columns([press(p, dark, on(p, dark), { radius: 6, pad: '7px 15px' }), tiles(p, { size: 18, color: p.c.ink, gap: 10 }), p.logo(56)], 13, 'middle'), 10)), 540, 600)) +
      band(p, { radius: '0 0 17px 17px' }).replace('object-fit:cover;', 'object-fit:cover;object-position:74% 50%;'))))
  }),

  design('Industry', 'Clean Line', 'For dentists and clinics: a tooth drawn in one fine line, over and over.', '17433c 2b8f7f 1f7466 2b8f7f dff0eb', { font: 'light/segoe', photo: 'optional', art: 'toothline own 230x230 f1f8f6 2b8f7f dff0eb b9ded5', words: TOUCH('Book a check-up') }, p => {
    const h = hues(p), bg = p.artBack, green = own(p, '#1f7466', h.a), quiet = () => own(p, '#4f746c', p.c.ink)
    return p.card({ bg, radius: 20 }, [], () => ink(p, bg, '#17433c', () =>
      col(p, 352, { pad: '24px 0 22px 32px' }, () => p.stack(p.row(p.columns([face(p, 68, '50%'), p.stack(words(p, snug(p, 1.9, 220), '', '', { css: `color:${p.c.ink};` }) + p.say(post(p), 14, quiet(), '', 2) + p.row(brand(p, tone(p, bg, green), 13), 3))], 17, 'middle')) +
        p.row(box(p, { bg: h.a, w: 44, h: 2, keep: true, css: 'font-size:0;line-height:0;' }, ''), 15) + p.row(listed(p, i => p.sign(i.kind, 13, tone(p, bg, green)), { size: 13, gap: 4 }), 10) +
        p.row(p.columns([press(p, green, on(p, green), { pad: '7px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 })], 15, 'middle'), 13) + p.flow({}, ['quote'])), 540, 600) +
      col(p, 248, { pad: '10px 0', align: 'center' }, middle(picture(p)), 540, 600)))
  }),

  design('Industry', 'Rosewater', 'For beauty and skin care: light sways in a glass bottle while petals fall.', '4a2b2b a5584f 8c443c dc8f86 d9b48a', { font: 'didone/corbel', photo: 'optional', art: 'scentglass own 210x240 fbf1ed efcdc3 dc8f86 4a2b2b d9b48a e2b3a6', words: TOUCH('Book a visit') }, p => {
    const h = hues(p), bg = p.artBack, rose = own(p, '#9a4d44', h.a), quiet = () => own(p, '#80594f', p.c.ink), plum = own(p, '#4a2b2b', h.a)
    return p.card({ bg, radius: 4, border: p.doc.palette ? undefined : '1px solid #ecd5cc' }, [], () => ink(p, bg, '#4a2b2b', () =>
      col(p, 366, { pad: '26px 0 24px 34px' }, () => p.stack(words(p, snug(p, 2.25, 300), '', `color:${tone(p, bg, rose)};font-style:italic;`, { css: `color:${p.c.ink};` }) + p.say(job(p), 15, quiet(), 'font-style:italic;', 4) +
        p.row(p.columns([face(p, 74, '37px 37px 0 0'), listed(p, i => p.sign(i.kind, 13, tone(p, bg, rose)), { size: 14, gap: 3 })], 18, 'middle'), 15) +
        p.row(p.columns([press(p, plum, on(p, plum), { radius: 0, pad: '7px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 15, 'middle'), 15) + p.flow({}, ['quote'])), 540, 598) +
      col(p, 230, { pad: '4px 0', align: 'center' }, middle(picture(p)), 540, 598)))
  }),

  design('Industry', 'Silhouette', 'For cars: a light finds the outline of a coupe in the dark.', '14161a ffe3b0 6b5320 d9dde3 ff4a4a', { font: 'light/segoe', photo: 'optional', shape: 'rounded', art: 'bodyline own 310x136 14161a ffffff 5b636e ffe3b0 262a31', words: TOUCH('Book a test drive') }, p => {
    const h = hues(p), bg = p.artBack, warm = own(p, '#ffe3b0', tone(p, bg, h.a)), quiet = () => own(p, '#a4abb5', p.c.ink), hair = () => own(p, '#363b43', p.c.ink)
    return p.card({ bg, radius: 14 }, [], () => ink(p, bg, '#f3f4f6', () =>
      col(p, 276, { pad: '26px 0 24px 30px' }, () => p.stack(words(p, snug(p, 2, 240), '', '', { join: '<br>', lead: 1.08, css: `letter-spacing:0.5px;color:${p.c.ink};` }) + p.say(post(p), 14, quiet(), '', 5) + p.row(brand(p, warm, 13), 3) +
        p.row(p.columns([face(p, 60, '10px'), press(p, bg, warm, { border: `1px solid ${warm}`, radius: 4, pad: '6px 15px' })], 15, 'middle'), 14))) +
      col(p, 324, { pad: '14px 0 22px 0' }, () => p.full(p.row(middle(picture(p))) + p.row(box(p, { full: true, css: `border-top:1px solid ${hair()};` }, () => p.stack(p.row(listed(p, i => p.sign(i.kind, 13, warm), { size: 13, gap: 3 }), 10) + p.row(tiles(p, { size: 17, color: p.c.ink, gap: 11 }), 9) + p.flow({}, ['quote']))), 4, 'padding-left:30px;padding-right:24px;')))))
  }),

  design('Industry', 'Heavy Set', 'For gyms and trainers: one lifter, one bar, and one more rep.', '101010 c8ff1a 4d6600 c8ff1a ffffff', { font: 'impact/segoe', photo: 'optional', shape: 'square', art: 'barbell own 250x240 101010 c8ff1a ffffff 9a9a9a 3d3d3d', words: { shout: ['Line above your name', 'One more rep', 'whole'], ...TOUCH('Start training') } }, p => {
    const h = hues(p), bg = p.artBack, lime = tone(p, bg, own(p, '#c8ff1a', h.a)), block = own(p, '#c8ff1a', h.a)
    return p.card({ bg, radius: 0 }, [], () => ink(p, bg, WHITE, () =>
      low(col(p, 344, { pad: '20px 0 22px 28px' }, () => p.stack(p.row(p.word('shout') && marked(p, 'shout', `<span style="${p.css(12, lime, 'font-weight:bold;')}">${p.word('shout')}</span>`)) + p.row(p.columns([p.stack(words(p, snug(p, 2.7, 215), '', `color:${lime};`, { join: '<br>', lead: 1.05, css: `text-transform:uppercase;color:${p.c.ink};` })), face(p, 78, '0', `border-bottom:5px solid ${block};`)], 18, 'middle'), 4) + p.say(job(p), 14, p.c.ink, 'font-weight:bold;', 7) +
        p.row(listed(p, i => p.sign(i.kind, 13, lime), { size: 13, gap: 3 }), 8) + p.row(p.columns([press(p, block, own(p, '#101010', on(p, block)), { radius: 0, pad: '7px 16px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(56)], 14, 'middle'), 12) + p.flow({}, ['quote'])))) +
      low(col(p, 256, { pad: '8px 0 6px 0', align: 'center' }, middle(picture(p))))))
  }),

  design('Industry', 'Good Dog', 'For vets, groomers and pet shops: flapping ears, a wagging tail, a happy tongue.', '3a1d0b b5642e 8a4413 ff5f7e fff0d8', { font: 'cooper/segoe', photo: 'optional', art: 'hound own 230x226 ffb000 b5642e 6e3714 fff0d8 23120a ff5f7e', words: { sign: ['Words on the tag', 'Treats at the front desk', 'whole'], ...TOUCH('Book a visit') } }, p => {
    const h = hues(p), bg = p.artBack, brown = own(p, '#3a1d0b', h.a), cream = own(p, '#fff0d8', h.b)
    return p.card({ bg, radius: 24 }, [], () => ink(p, bg, '#3a1d0b', () =>
      col(p, 354, { pad: '22px 0 20px 30px' }, () => p.stack(p.row(p.columns([face(p, 70, '50%', `border:4px solid ${cream};`), p.stack(words(p, snug(p, 1.95, 220), '', '', { css: `color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, 'font-weight:bold;', 2))], 14, 'middle')) +
        p.row(listed(p, i => badge(p, i, cream, p.doc.palette ? on(p, cream) : brown, { size: 24 }), { size: 13, gap: 3 }), 12) + p.row(p.columns([press(p, brown, on(p, brown), { pad: '8px 18px' }), tiles(p, { size: 19, color: p.c.ink, gap: 11 }), p.logo(56)], 14, 'middle'), 12) +
        p.row(p.word('sign') && marked(p, 'sign', `<span style="${p.css(12, p.c.ink, 'font-weight:bold;')}">${p.word('sign')}</span>`), 9) + p.flow({}, ['quote'])), 540, 600) +
      low(col(p, 246, { align: 'center' }, middle(p.art({ radius: '0 0 23px 0' })), 540, 600))))
  }),

  design('Industry', 'Steady Pace', 'For running coaches and sports clubs: calm laps of the track, seen from above.', '3b2a24 b8674b 96492f cf8567 e6d5c6', { font: 'humanist/candara', photo: 'optional', art: 'laps own 250x190 f6efe9 3b2a24 cf8567 e6d5c6 8a4a34', words: { goal: ['Small line under your role', 'From first 5K to marathon', 'whole'], ...TOUCH('Run with me') } }, p => {
    const h = hues(p), bg = p.artBack, clay = own(p, '#96492f', h.a), quiet = () => own(p, '#73564b', p.c.ink)
    return p.card({ bg, radius: 16 }, [], () => ink(p, bg, '#3b2a24', () =>
      col(p, 340, { pad: '24px 0 22px 30px' }, () => p.stack(p.row(p.columns([face(p, 70, '50%'), p.stack(words(p, snug(p, 1.68, 198), '', '', { css: `color:${p.c.ink};` }) + p.say(job(p), 14, quiet(), '', 2) + p.say(marked(p, 'goal', p.word('goal')), 13, tone(p, bg, clay), '', 1))], 16, 'middle')) +
        p.row(listed(p, i => p.sign(i.kind, 13, tone(p, bg, clay)), { size: 14, gap: 3 }), 13) + p.row(p.columns([press(p, clay, on(p, clay), { pad: '7px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 13) + p.flow({}, ['quote']))) +
      col(p, 260, { pad: '14px 0', align: 'center' }, middle(picture(p)))))
  }),
]

export const INDUSTRY: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600, draw: p => fluid(t.draw!(p)) }))
