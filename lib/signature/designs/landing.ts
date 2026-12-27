/**
 * Signatures laid out like the top of a good website: one huge name, one
 * picture that moves, one thing to press. Built the way the Creative ones are:
 * see creative.ts.
 */
import type { TemplateManifest } from '../types'
import { TOUCH, badge, band, box, brand, captioned, col, face, fluid, listed, low, marked, middle, oneLine, own, picture, pill, press, rest, shade, tone, top, words } from './creative'
import { design } from './design'
import { hues, ink, job, on, post, snug, tiles } from './showcase'

const WHITE = '#ffffff'
/** Small print from the design's own words, clickable in the editor. */
const said = (p: Parameters<typeof job>[0], key: string, css: string) => p.word(key) && marked(p, key, `<span style="${css}">${p.word(key)}</span>`)

const CARDS: TemplateManifest[] = [
  design('Landing', 'Shortcut', 'Panes of red light in the dark, and your details on keyboard keys.', '0b0c0f ff3b33 b3261f 8f1414 35558f', { font: 'segoe/segoe', photo: 'optional', shape: 'rounded', art: 'lightbars own 262x262 07080a ff3b33 ff8a7d 9c1512 2c0a0d 35558f', words: { line: ['Line under your role', 'Your shortcut to a quick answer', 'whole'], ...TOUCH('Write to me') } }, p => {
    const h = hues(p), bg = p.artBack, key = own(p, '#1d1f25', shade(bg, 0.14)), edge = own(p, '#3f434d', shade(bg, 0.36)), quiet = () => own(p, '#a2a6b0', p.c.ink)
    const cap = (sign: string) => `<span style="display:inline-block;width:26px;line-height:23px;background-color:${key};border:1px solid ${edge};border-bottom:3px solid ${edge};border-radius:6px;text-align:center;">${sign || '&nbsp;'}</span>`
    return p.card({ bg, radius: 16 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 338, { pad: '26px 14px 24px 32px' }, () => p.stack(words(p, snug(p, 2.2, 290), '', '', { css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, '', 3) + p.row(said(p, 'line', p.css(13, quiet())), 1) +
        p.row(p.columns([face(p, 74, '14px'), listed(p, i => cap(p.sign(i.kind, 12, WHITE)), { size: 13, gap: 2 })], 16, 'middle'), 14) + p.row(p.columns([press(p, WHITE, '#111318', { radius: 8, pad: '7px 16px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 14) + p.flow({}, ['quote']))) +
      col(p, 262, { align: 'right' }, p.art({ radius: '0 16px 16px 0' }).replace('display:block;', 'display:block;margin:0 0 0 auto;'))))
  }),

  design('Landing', 'Squiggle', 'A fat blue ribbon, towering capitals and three stickers with opinions.', '111111 2b82ff 1257cf ffd23f ff8fd0', { font: 'impact/segoe', photo: 'optional', art: 'taffy own 262x250 d9ecff 2b82ff 1257cf 9fd0ff ffd23f 111111', words: { line: ['Line under your name', 'Good ideas. Unstuck.', 'whole'], ...TOUCH('Say hello') } }, p => {
    const h = hues(p), pal = !!p.doc.palette, bg = p.artBack, line = pal ? shade(bg, 0.45) : '#111111', paper = pal ? shade(bg, 0.1) : WHITE, dark = own(p, '#111111', h.a)
    return p.card({ bg, radius: 26 }, [], () => ink(p, bg, '#111111', () =>
      col(p, 338, { pad: '24px 14px 22px 30px' }, () => p.stack(words(p, snug(p, 3.1, 285), '', '', { join: '<br>', lead: 1.03, css: `text-transform:uppercase;color:${p.c.ink};` }) + p.row(said(p, 'line', p.css(17, p.c.ink, 'font-weight:bold;')), 6) + p.say(job(p), 13, p.c.ink, '', 2) +
        p.row(p.columns([face(p, 66, '50%', `border:2px solid ${line};`), p.stack(p.items().map((i, n) => p.row(pill(p, ink(p, paper, '#111111', () => `${p.sign(i.kind, 12, p.c.ink)}&nbsp; <span style="color:${p.c.ink};">${p.items()[n].html}</span>`), { bg: paper, border: `2px solid ${line}`, radius: 14, pad: '3px 11px', size: 12, color: '#111111' }), n ? 5 : 0)).join(''))], 13, 'middle'), 12) +
        p.row(p.columns([press(p, dark, on(p, dark), { radius: 18, pad: '8px 19px' }), tiles(p, { size: 19, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 12) + p.flow({}, ['quote']))) +
      col(p, 262, { align: 'right' }, p.art({ radius: '0 26px 26px 0' }).replace('display:block;', 'display:block;margin:0 0 0 auto;'))))
  }),

  design('Landing', 'Tip-Off', 'A basketball bounces on a teal court, low sun, long shadow.', '0b3a49 f26a21 a83e08 12708f f5a742', { font: 'light/segoe', photo: 'optional', art: 'tipoff own 270x264 12708f f26a21 1b1210 f5a742 0b4f67 b8430f', words: { line: ['Line above your name', 'Ready when you are', 'whole'], ...TOUCH('Get in touch') } }, p => {
    const h = hues(p), bg = p.artBack, hot = own(p, '#ffb45c', tone(p, bg, h.a)), hair = own(p, '#5b9db3', shade(bg, 0.3))
    return p.card({ bg, radius: 12 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 330, { pad: '22px 14px 22px 30px' }, () => p.stack(p.row(box(p, { css: `border-bottom:1px solid ${hair};`, pad: '0 0 8px 0', w: 280, full: true }, p.columns([brand(p, p.c.ink, 14), said(p, 'line', p.css(12, hot, 'font-weight:bold;'))], 16, 'middle'))) +
        words(p, snug(p, 2.7, 285), '', '', { join: '<br>', lead: 1.02, top: 10, css: `letter-spacing:-1.5px;color:${p.c.ink};` }) + p.say(post(p), 15, p.c.ink, '', 6) +
        p.row(p.columns([face(p, 62, '50%', `border:3px solid ${own(p, '#f26a21', h.a)};`), listed(p, i => p.sign(i.kind, 13, hot), { size: 13, gap: 3 })], 14, 'middle'), 12) + p.row(p.columns([press(p, WHITE, '#0b3a49', { pad: '7px 17px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 })], 14, 'middle'), 13) + p.flow({}, ['quote']))) +
      col(p, 270, { align: 'right' }, p.art({ radius: '0 12px 12px 0' }).replace('display:block;', 'display:block;margin:0 0 0 auto;'))))
  }),

  design('Landing', 'Matchday', 'Your name across the whole pitch, someone keeping the ball up, and a black scoreboard.', 'd90d1e d90d1e b80a18 ff8a1f 141414', { font: 'black/segoe', photo: 'optional', shape: 'rounded', art: 'keepup own 178x216 ffffff ff8a1f b97a55 1a1a1a d90d1e e4e4e4', words: { number: ['Your number', '10', 'whole'], next: ['Heading on the scoreboard', 'Next up: you and me', 'whole'], ...TOUCH('Kick off') } }, p => {
    const h = hues(p), pal = !!p.doc.palette, bg = p.artBack, red = own(p, '#d90d1e', tone(p, bg, h.a)), board = pal ? shade(bg, 0.12) : '#141414', size = Math.min(oneLine(p, 3.3, 530, 0.74), snug(p, 3.3, 285))
    return p.card({ bg, radius: 10, border: pal ? undefined : '1px solid #e2e2e2' }, [], () => ink(p, bg, '#1a1a1a', () => p.full(p.row(p.stack(words(p, size, '', '', { css: `text-transform:uppercase;letter-spacing:-1.5px;color:${red};`, lead: 1.1 })), 0, 'padding:20px 24px 0 28px;') + p.row(
      col(p, 186, { pad: '10px 0 22px 28px' }, () => p.stack(p.say(post(p), 14, p.c.ink, 'font-weight:bold;') + p.row(brand(p, p.c.ink, 13, 'font-weight:normal;'), 2) + p.row(p.columns([face(p, 72, '10px'), p.word('number') && said(p, 'number', `font-family:${p.font.title};font-size:46px;line-height:52px;letter-spacing:-2px;color:${own(p, '#c9c9c9', shade(bg, 0.4))};`)], 12, 'middle'), 12) + p.row(tiles(p, { size: 19, color: p.c.ink, gap: 11 }), 13) + p.flow({}, ['quote'])), 540, 598) +
      low(col(p, 182, { align: 'center' }, middle(picture(p)), 540, 598)) +
      col(p, 230, { pad: '10px 14px 22px 14px' }, () => box(p, { bg: board, radius: 8, pad: '14px 15px', full: true }, () => ink(p, board, WHITE, () => p.stack(p.row(p.word('next') && box(p, { bg: h.a, radius: 9, pad: '2px 10px' }, said(p, 'next', p.css(11, on(p, h.a), 'font-weight:bold;')))) + p.row(listed(p, i => p.sign(i.kind, 13, own(p, '#ff8a1f', p.c.ink)), { size: 12, gap: 3, space: 8 }), 8) + p.row(press(p, WHITE, '#141414', { radius: 5, pad: '6px 15px' }), 10)))), 540, 598)))))
  }),

  design('Landing', 'Episode', 'A studio microphone picks up a voice. Today’s guest is you.', '14151a 2a3cf0 2233c4 c8f432 ff5b3a', { font: 'grotesk/segoe', photo: 'optional', shape: 'rounded', art: 'onair own 236x256 111216 c8f432 3a3d45 e8e8ea 2a3cf0 8b909c', words: { label: ['Small line at the top', 'New this week', 'whole'], title: ['Title of the episode', 'Asking better questions', 'whole'], ...TOUCH('Start talking') } }, p => {
    const h = hues(p), pal = !!p.doc.palette, tile = p.artBack, bg = pal ? h.d : WHITE, blue = tone(p, bg, own(p, '#2a3cf0', h.a)), dark = own(p, '#14151a', h.a), quiet = () => own(p, '#5d606b', p.c.ink)
    return p.card({ bg, radius: 24, border: pal ? undefined : '1px solid #dcdee6' }, [], () => ink(p, bg, '#14151a', () =>
      col(p, 260, { pad: '12px' }, () => box(p, { bg: tile, radius: 16, full: true, css: 'font-size:0;line-height:0;' }, middle(p.art({ radius: '16px' }))), 540, 598) +
      col(p, 338, { pad: '20px 22px 20px 24px' }, () => p.stack(p.row(p.word('label') && `<span style="color:${own(p, '#ff5b3a', p.c.accent)};font-size:12px;">&#9679;</span>&nbsp; ${said(p, 'label', p.css(12, p.c.ink, 'font-weight:bold;'))}`) + p.row(said(p, 'title', p.css(14, blue, 'font-weight:bold;')), 7) +
        words(p, snug(p, 2.05, 285), '', '', { top: 1, css: `font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` }) + p.say(job(p), 14, quiet(), '', 2) + p.row(p.columns([face(p, 68, '16px'), listed(p, i => p.sign(i.kind, 13, blue), { size: 13, gap: 3 })], 14, 'middle'), 12) +
        p.row(p.columns([press(p, dark, on(p, dark), { radius: 18, pad: '8px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 13) + p.flow({}, ['quote'])), 540, 598)))
  }),

  design('Landing', 'Afterglow', 'Threads of acid light over one enormous lowercase name.', '0a0c08 d4f51e 566500 f2efdc 3c4a08', { font: 'gothic/segoe', photo: 'optional', shape: 'rounded', art: 'ribbons own 600x112 070805 d4f51e 8aa60f f6ffbf 3c4a08', words: TOUCH('Start a project') }, p => {
    const h = hues(p), bg = p.artBack, lime = tone(p, bg, own(p, '#d4f51e', h.a)), sets = p.doc.palette ? [h.a, h.b, shade(bg, 0.12)] : ['#f2efdc', '#d4f51e', '#1c1f16'], size = Math.min(oneLine(p, 3.5, 520, 0.62), snug(p, 3.5, 285))
    return p.card({ bg, radius: 18 }, [], () => ink(p, bg, WHITE, () => p.full(band(p, { radius: '18px 18px 0 0' }) +
      p.row(p.stack(words(p, size, '', `color:${lime};`, { lead: 1.12, css: `text-transform:lowercase;font-weight:bold;letter-spacing:-2px;color:${p.c.ink};` })), 0, 'padding:2px 26px 0 28px;') +
      p.row(p.columns([face(p, 50, '14px'), p.stack(p.say(post(p), 15, p.c.ink) + p.row(brand(p, lime, 13), 1))], 13, 'middle'), 6, 'padding-left:30px;padding-right:20px;') +
      p.row(p.items().map((_, n) => { const back = sets[n % 3], text = back === '#1c1f16' ? WHITE : '#14160c'; return top(p.block(184, { pad: '0 8px 8px 0' }, () => box(p, { bg: back, radius: 12, pad: '11px 13px 12px 13px', full: true }, () => ink(p, back, text, () => { const i = p.items()[n]; return captioned(p, i, p.c.ink, p.c.ink, 12) })))) }).join(''), 14, 'padding-left:24px;padding-right:12px;') +
      p.row(p.columns([press(p, h.a, own(p, '#14160c', on(p, h.a)), { pad: '7px 18px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 })], 15, 'middle'), 6, 'padding:0 24px 22px 30px;') + p.row(p.stack(p.flow({}, ['quote'])), 0, 'padding:0 24px 0 30px;'))))
  }),

  design('Landing', 'Milestones', 'A glowing line climbs from step to step, with a way to reach you at each.', '070d2e 4d8dff 1c47b8 9fd6ff 1c3fae', { font: 'segoe/segoe', photo: 'optional', art: 'milestones own 600x92 050a24 4d8dff 1c3fae ffffff 10205c 9fd6ff', words: { one: ['First step', 'Listen', 'whole'], two: ['Second step', 'Create', 'whole'], three: ['Third step', 'Deliver', 'whole'], ...TOUCH('Start here') } }, p => {
    const h = hues(p), bg = p.artBack, sky = own(p, '#9fd6ff', tone(p, bg, h.a)), quiet = () => own(p, '#a9b6e6', p.c.ink), steps = ['one', 'two', 'three']
    return p.card({ bg, radius: 18, css: p.doc.palette ? '' : 'background-image:radial-gradient(340px 150px at 82% 0,#1a3fc4,#050a24);' }, [], () => ink(p, bg, WHITE, () => p.full(p.row(
      col(p, 400, { pad: '26px 14px 6px 30px' }, () => p.columns([face(p, 72, '50%', `border:2px solid ${sky};`), p.stack(words(p, snug(p, 2, 205), '', `font-family:Constantia,Georgia,serif;font-style:italic;font-weight:normal;color:${sky};`, { css: `font-weight:bold;letter-spacing:-0.5px;color:${p.c.ink};` }) + p.say(job(p), 14, quiet(), '', 2))], 17, 'middle'), 540, 600) +
      col(p, 200, { pad: '30px 24px 6px 30px' }, () => p.stack(p.row(press(p, own(p, '#4d8dff', h.a), own(p, '#050a24', on(p, h.a)), { pad: '7px 18px' })) + p.row(p.columns([tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(60)], 12, 'middle'), 10)), 540, 600)) +
      band(p, {}) + p.row(p.items().map((i, n) => top(col(p, 200, { pad: '4px 8px 6px 30px' }, () => p.stack(p.row(steps[n] && said(p, steps[n], p.css(15, p.c.ink, 'font-weight:bold;'))) + p.row(`<span style="${p.css(12, sky, 'word-break:break-word;')}">${i.html}</span>`, steps[n] ? 2 : 0)), 540, 600))).join(''), 0, 'padding-bottom:18px;') + p.row(p.stack(p.flow({}, ['quote'])), 0, 'padding:0 24px 0 30px;'))))
  }),

  design('Landing', 'Portfolio', 'Three pages dealt like cards on a lime dot screen.', '121212 5b6b00 4c5900 ff8a5c 6fb7ff', { font: 'grotesk/segoe', photo: 'optional', shape: 'rounded', art: 'screens own 270x250 c8e62a 121212 f4f4f0 9db81c ff8a5c 6fb7ff', words: { line: ['Line above your name', 'Selected works', 'whole'], ...TOUCH('See my work') } }, p => {
    const h = hues(p), bg = p.artBack, dark = own(p, '#121212', h.a)
    return p.card({ bg, radius: 20 }, [], () => ink(p, bg, '#121212', () =>
      col(p, 330, { pad: '24px 14px 22px 30px' }, () => p.stack(p.row(p.word('line') && box(p, { border: `1px solid ${p.c.ink}`, radius: 12, pad: '2px 11px' }, said(p, 'line', p.css(12, p.c.ink, 'font-weight:bold;')))) + words(p, snug(p, 2.5, 285), '', '', { join: '<br>', lead: 1, top: 9, css: `font-weight:bold;letter-spacing:-2px;color:${p.c.ink};` }) + p.say(job(p), 14, p.c.ink, '', 6) +
        p.row(p.columns([face(p, 66, '10px'), listed(p, (i) => badge(p, i, dark, own(p, '#c8e62a', on(p, dark)), { size: 23, radius: 6 }), { size: 13, gap: 2 })], 14, 'middle'), 12) + p.row(p.columns([press(p, dark, on(p, dark), { radius: 6, pad: '8px 16px' }), tiles(p, { size: 19, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 13) + p.flow({}, ['quote']))) +
      col(p, 270, { align: 'right' }, p.art({ radius: '0 20px 20px 0' }).replace('display:block;', 'display:block;margin:0 0 0 auto;'))))
  }),

  design('Landing', 'Voxel', 'A field of emerald blocks that rises and falls like breathing.', '04140d 1fe08a 0b6b41 a8ffd6 0c7a4b', { font: 'din/segoe', photo: 'optional', shape: 'square', art: 'voxels own 256x256 04140d 1fe08a 0c7a4b a8ffd6 0a4a30', words: { line: ['Line above your name', 'Built block by block', 'whole'], ...TOUCH('Build something') } }, p => {
    const h = hues(p), bg = p.artBack, mint = tone(p, bg, own(p, '#1fe08a', h.a)), panel = own(p, '#0a2a1c', shade(bg, 0.09)), rim = own(p, '#14573a', shade(bg, 0.28))
    return p.card({ bg, radius: 0, border: `1px solid ${rim}` }, [], () => ink(p, bg, WHITE, () =>
      col(p, 340, { pad: '22px 14px 22px 28px' }, () => p.stack(p.row(p.word('line') && `<span style="display:inline-block;vertical-align:middle;width:8px;line-height:8px;height:8px;font-size:0;background-color:${mint};">&nbsp;</span>&nbsp; ${said(p, 'line', p.css(12, mint, 'font-weight:bold;'))}`) + p.row(p.columns([face(p, 66, '0', `border:2px solid ${mint};`), p.stack(words(p, snug(p, 1.95, 210), '', '', { lead: 1.08, css: `font-weight:bold;color:${p.c.ink};` }) + p.say(job(p), 13, own(p, '#9cc9b4', p.c.ink), '', 3))], 15, 'middle'), 9) +
        p.row(box(p, { bg: panel, border: `1px solid ${rim}`, pad: '9px 14px' }, () => ink(p, panel, WHITE, () => listed(p, i => badge(p, i, own(p, '#1fe08a', h.a), own(p, '#04140d', on(p, h.a)), { size: 22, radius: 0 }), { size: 13, gap: 3 }))), 14) + p.row(p.columns([press(p, own(p, '#1fe08a', h.a), own(p, '#04140d', on(p, h.a)), { radius: 0, pad: '7px 16px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 13) + p.flow({}, ['quote'])), 540, 598) +
      low(col(p, 258, { align: 'center' }, middle(picture(p)), 540, 598))))
  }),

  design('Landing', 'Incoming Call', 'A phone rings on a lit plinth. Your name steps down the page beside it.', '0b0c08 d2f31e 556300 f3f3ee 55594a', { font: 'gothic/segoe', photo: 'optional', art: 'ringing own 244x256 0b0c08 d2f31e 23251f f3f3ee 55594a 14150f', words: { line: ['Line above your name', 'Incoming call', 'whole'], ...TOUCH('Answer') } }, p => {
    const h = hues(p), bg = p.artBack, lime = tone(p, bg, own(p, '#d2f31e', h.a)), quiet = () => own(p, '#a3a699', p.c.ink), [first, last] = p.names(), size = snug(p, 2.5, 235)
    const step = (html: string, left: number, css: string, lead: number) => html && p.row(`<span style="${css}">${html}</span>`, 0, `padding-left:${left}px;font-size:${size}px;line-height:${Math.round(size * lead)}px;`)
    return p.card({ bg, radius: 20 }, [], () => ink(p, bg, WHITE, () =>
      col(p, 350, { pad: '24px 14px 22px 30px' }, () => p.stack(p.row(said(p, 'line', p.css(13, lime, 'font-weight:bold;'))) + p.row(p.stack(step(first, 0, `font-family:${p.font.title};font-weight:bold;letter-spacing:-1px;color:${p.c.ink};`, 1.1) + step(last + p.aside(), last ? 34 : 0, `font-family:Bodoni MT,Didot,Georgia,serif;font-style:italic;font-weight:bold;color:${lime};`, 1.12)), 5) + p.say(job(p), 14, quiet(), '', 5) +
        p.row(p.columns([face(p, 66, '50%', `border:2px solid ${lime};`), listed(p, i => p.sign(i.kind, 13, lime), { size: 13, gap: 3 })], 15, 'middle'), 13) + p.row(p.columns([press(p, own(p, '#d2f31e', h.a), own(p, '#0b0c08', on(p, h.a)), { pad: '8px 22px' }), tiles(p, { size: 18, color: p.c.ink, gap: 11 }), p.logo(64)], 14, 'middle'), 13) + p.flow({}, ['quote']))) +
      low(col(p, 250, { align: 'center' }, middle(p.art({ radius: '0 0 20px 0' }))))))
  }),

  design('Landing', 'Lab Bot', 'Hairlines, orange markers and a square robot that looks round the lab.', '17171a ff7a1a a84300 ffc21a b9b9b4', { font: 'code/code', photo: 'optional', shape: 'square', art: 'labbot own 232x250 e6e6e4 ff7a1a ffc21a 17171a fbfbf9 b9b9b4', words: { line: ['Line in the top row', 'Building tomorrow', 'whole'], ...TOUCH('Start a build') } }, p => {
    const h = hues(p), bg = p.artBack, hair = own(p, '#a9a9a5', shade(bg, 0.35)), orange = own(p, '#ff7a1a', h.a), mark = `<span style="display:inline-block;vertical-align:middle;width:8px;height:8px;line-height:8px;font-size:0;background-color:${orange};">&nbsp;</span>`
    const size = Math.min(oneLine(p, 2.7, 520, 0.64), snug(p, 2.7, 280)), rule = `border-bottom:1px solid ${hair};`
    return p.card({ bg, radius: 0, border: `1px solid ${hair}` }, [], () => ink(p, bg, '#17171a', () => p.full(
      p.row(p.columns([brand(p, p.c.ink, 14), p.word('line') && `${mark}&nbsp; ${said(p, 'line', p.css(12, p.c.ink))}`, tiles(p, { size: 17, color: p.c.ink, gap: 11 })], 22, 'middle'), 0, `padding:11px 22px;${rule}`) +
      p.row(p.stack(words(p, size, '', '', { lead: 1.15, css: `text-transform:uppercase;font-weight:bold;letter-spacing:-1px;color:${p.c.ink};` })), 0, `padding:14px 22px;${rule}`) + p.row(
        col(p, 340, { pad: '18px 0 20px 22px' }, () => p.stack(p.row(p.columns([face(p, 70, '0', `border:1px solid ${hair};`), p.stack(p.say(post(p), 14, p.c.ink, 'font-weight:bold;') + p.quote())], 15, 'middle')) + p.row(listed(p, i => `<span style="display:inline-block;width:24px;line-height:24px;background-color:${own(p, '#fbfbf9', shade(bg, 0.12))};border:1px solid ${hair};text-align:center;">${p.sign(i.kind, 13, p.c.ink) || '&nbsp;'}</span>`, { size: 12, gap: 3, space: 11 }), 12) + p.row(press(p, orange, own(p, '#17171a', on(p, orange)), { radius: '0 10px 0 10px', pad: '9px 20px' }), 14)), 540, 598) +
        low(col(p, 258, { align: 'center' }, middle(picture(p)), 540, 598))))))
  }),
]

export const LANDING: readonly TemplateManifest[] = CARDS.map(t => ({ ...t, wide: 600, draw: p => fluid(t.draw!(p)) }))
