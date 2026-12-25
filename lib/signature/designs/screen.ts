/** Borrowed from the screens we look at all day. */
import type { Pen } from '../render'
import { design } from './design'

const REST = ['contact', 'links', 'quote', 'button'] as const
const role = (p: Pen, join = ', ') => [p.field('title'), p.field('organization')].filter(Boolean).join(join)
const list = (items: { html: string }[], join = ', ') => items.map(i => i.html).join(join)

export const SCREEN = [
  design('Screen', 'Terminal', 'Answers to whoami.', '07150f 39ff88 138a4a 00c2ff b6ffcf', { font: 'code', art: 'rain top 56 07150f 1aa85a 39ff88 b6ffcf', stage: 'deep 12 0' }, p =>
    p.box({ bg: p.k.deep, pad: '16px 28px 20px 20px', radius: 8 }, () => {
      const ask = (cmd: string, top = 10) => p.say(`<span style="color:${p.c.accent};">$</span> ${cmd}`, 13, p.c.muted, '', top)
      return p.columns([p.stack(ask('whoami', 0) + p.ident({ k: 0.95, color: p.c.accent }) + p.flow({ contact: 'stack', before: { contact: ask('contact --all'), links: ask('open links/'), quote: ask('cat motto.txt') } }, [...REST])
        + p.say(`<span style="color:${p.c.accent};">$ &#9612;</span>`, 13, undefined, '', 8, p.mark('whole'))), p.photo()], 26)
    })),

  design('Screen', 'JSON', 'You, as an object.', '1b1f3b ff9e64 a5530f 7aa2f7 9ece6a', { font: 'code', art: 'code top 52 13162c ff9e64 7aa2f7 9ece6a', stage: 'deep 12 0' }, p =>
    p.box({ bg: p.k.deep, pad: '16px 26px 18px 20px', radius: 8 }, () => {
      const pair = (k: string, v: string) => v && p.say(`&nbsp;&nbsp;<span style="color:${p.c.accent};">"${k}"</span>: ${v},`, 13, p.c.ink)
      const links = list(p.socials())
      return p.columns([p.stack(p.say('{', 13) + pair('name', `<b>${p.field('name')}</b>${p.aside()}`) + pair('role', p.field('title')) + pair('team', p.field('organization')) + p.items().map(i => pair(i.kind.toLowerCase(), i.html)).join('')
        + pair('links', links && `[${links}]`) + p.say('}', 13, undefined, '', 0, p.mark('whole')) + p.flow({}, ['quote', 'button'])), p.photo()], 24)
    })),

  design('Screen', 'Browser Window', 'Your own page, with the address already typed.', '1c2340 3b82f6 1d5fd1 a855f7 22d3ee', { font: 'segoe', photo: 'monogram', links: 'pills', art: 'aurora bottom 36 1c2340 3b82f6 a855f7 22d3ee' }, p =>
    p.stack(
      p.line(p.cell({ bg: '#e4e8ec', pad: '8px 14px', radius: '10px 10px 0 0', mark: 'whole' }, () => p.full(p.line(
        p.cell({ valign: 'middle', pad: '0 12px 0 0' }, () => `<span style="white-space:nowrap;">${p.signs('&#9679;', 3, ['#ff5f57', '#febc2e', '#28c840'], 12, 4)}</span>`),
        p.cell({ bg: '#ffffff', pad: '3px 14px', radius: 12, w: '100%', valign: 'middle' }, () => `<span style="${p.css(11)}">${p.site() || 'about:you'}</span>`))))),
      p.line(p.cell({ border: '1px solid #e4e8ec', pad: '16px 24px 20px 18px', radius: '0 0 10px 10px' }, () => p.columns([p.photo(), p.part({ contact: 'badges' }, 'identity', ...REST)]))))),

  design('Screen', 'Notification', 'A gentle nudge in the corner of the screen.', '1c1c2e ff2d55 c9183d ffcc00 5ac8fa', { font: 'segoe', photo: 'monogram', shape: 'rounded', words: { when: ['When', 'now'] }, art: 'ripple right 72x100 1c1c2e ff2d55 5ac8fa ffcc00', stage: 'ececf1 18 0' }, p =>
    p.box({ bg: '#ececf1', pad: '14px 20px 16px 14px', radius: 18 }, () => p.columns([p.photo(p.ps(0.75)), p.stack(
      p.row(p.full(p.line(p.cell({}, () => p.stack(p.name(p.ns(0.85)))), p.cell({ align: 'right', pad: '3px 0 0 20px', mark: 'whole' }, () => p.word('when') && `<span style="${p.css(11)}">${p.word('when')}</span>`)))) + p.say(role(p), 13) + p.flow({}, [...REST]))], 14))),

  design('Screen', 'Chat', 'Three messages, already sent.', '1b2340 0a84ff 0062c7 30d158 ffffff', { font: 'segoe', photo: 'monogram', art: 'typing own 58x26 0a84ff ffffff ffffff ffffff', stage: 'f1f5ff 18 16' }, p => {
    const grey = '#e9e9eb'
    const bubble = (bg: string, draw: () => string) => p.row(p.box({ bg, pad: '8px 15px', radius: 18 }, draw), 5)
    const said = (html: string) => html && `<span style="${p.css(13, p.c.ink)}">${html}</span>`
    return p.columns([p.photo(p.ps(0.65)), p.stack(
      bubble(p.k.fill, () => p.stack(p.ident({ k: 0.9, roleColor: p.c.ink }))) + bubble(grey, () => said(list(p.items(), '<br>'))) + bubble(grey, () => said(list(p.socials(), ' &nbsp;&middot;&nbsp; '))) + bubble(p.artBack, () => p.art()) + p.flow({}, ['quote', 'button']))], 8, 'bottom')
  }),

  design('Screen', 'Now Playing', 'Track, artist and a progress bar.', '12121f 1ed760 12813a 2de2e6 ffe45e', { font: 'gothic/segoe', photo: 'monogram', shape: 'rounded', words: { from: ['From', '1:24'], to: ['To', '3:42'] }, art: 'equalizer own 176x34 12121f 1ed760 2de2e6 ffe45e' }, p =>
    p.box({ bg: p.k.deep, pad: '16px 24px 18px 16px', radius: 12 }, () => p.columns([p.photo(p.ps(1.15)), p.stack(
      p.ident() + p.row(p.tile(6), 10)
      + p.row(p.full(`<tr><td style="${p.css(10)}">${p.word('from')}</td><td align="center">${p.signs('&#9668;', 1, [p.c.ink], 11, 8)}${p.signs('&#9632;', 1, [p.c.ink], 12, 8)}${p.signs('&#9658;', 1, [p.c.ink], 11, 0)}</td><td align="right" style="${p.css(10)}">${p.word('to')}</td></tr>`), 3)
      + p.flow({}, [...REST]))], 18, 'middle'))),

  design('Screen', 'Search', 'People also ask: how do I reach you?', '1f2340 4285f4 1b5fd0 ea4335 fbbc05', { font: 'segoe', words: { button: ['Button', 'Search'] }, art: 'bubbles top 38 1b5fd0 4285f4 ea4335 fbbc05', stage: 'ffffff 18 18' }, p =>
    p.stack(p.row(p.box({ border: '1px solid #cfd3d8', pad: '5px 6px 5px 18px', radius: 24, full: true }, () => p.full(p.line(
      p.cell({ valign: 'middle', pad: '0 24px 0 0' }, () => p.stack(p.name(p.ns(0.9), `font-weight:normal;color:${p.c.ink};`))),
      p.cell({ align: 'right', valign: 'middle' }, () => p.box({ bg: p.k.fill, pad: '5px 14px', radius: 16, mark: 'whole' }, () => p.word('button') && `<span style="${p.css(12, p.c.ink, 'font-weight:bold;')}">${p.word('button')}</span>`))))))
      + p.gap(10) + p.row(p.columns([p.photo(), p.stack(p.say(role(p, ' - '), 16, p.c.link, 'line-height:20px;') + p.flow({ contact: 'line' }, [...REST]))])))),

  design('Screen', 'Keyboard', 'Initials on two keys, press to reply.', '20203a 7c5cff 5a3be0 ff6ad5 c7ceea', { font: 'gothic/segoe', links: 'tiles', art: 'keys bottom 56 20203a 3f3f6b 7c5cff ff6ad5', stage: 'tint 14 18' }, p => {
    const key = (t: string, wide = false) => p.box({ bg: '#f1f2f5', border: '1px solid #cdd0d8', pad: wide ? '0 14px' : '0', w: wide ? undefined : 38, h: 38, align: 'center', valign: 'middle', radius: 7, css: 'border-bottom:4px solid #b9bdc8;', mark: 'whole' }, () =>
      `<span style="font-family:${p.font.title};font-size:${wide ? 13 : 17}px;line-height:38px;font-weight:bold;color:${p.c.ink};white-space:nowrap;">${t}</span>`)
    return p.stack(p.row(p.columns([...p.marks().map(c => key(c)), key('Reply &#8629;', true)], 6)) + p.gap(12) + p.row(p.columns([p.photo(), p.part({}, 'identity', ...REST)])))
  }),

  design('Screen', 'Spreadsheet', 'Cell B1 is you.', '10301f 1d9a57 10683a f2c14e 8bd8a9', { font: 'corbel', photo: 'none', art: 'chart bottom 42 10301f 1d9a57 3f7a5a f2c14e' }, p => {
    const line = '1px solid #cfd8d2'
    const head = (t: string) => p.cell({ bg: '#eef2ef', border: line, pad: '2px 10px', align: 'center', mark: 'whole' }, () => `<span style="${p.css(11)}">${t}</span>`)
    const say = (html: string) => `<span style="${p.css(12)}">${html}</span>`
    const rows: [string, string][] = [['Name', `<b style="color:${p.c.ink};">${p.field('name')}</b>${p.aside()}`], ['Role', p.field('title')], ['Company', p.field('organization')], ...p.items().map((i): [string, string] => [i.kind, i.html]), ['Links', list(p.socials())]]
    return p.collapsed(p.line(head('&nbsp;'), head('A'), head('B')), ...rows.filter(r => r[1]).map(([k, v], i) =>
      p.line(head(String(i + 1)), p.cell({ border: line, pad: '3px 12px' }, say(k)), p.cell({ border: i ? line : `2px solid ${p.k.fill}`, pad: '3px 14px' }, say(v)))))
  }),

  design('Screen', 'To-do', 'Everything ticked except writing back.', '1d2b3a 14b8a6 0d766c f59e0b f472b6', { font: 'gill', words: { last: ['Unticked item', 'Reply to this email'] }, art: 'confetti top 34 1d2b3a 14b8a6 f59e0b f472b6', stage: 'ffffff 16 18' }, p => {
    const task = (html: string, done = true) => html && p.line(
      p.cell({ pad: '6px 10px 0 0' }, () => p.box({ ...(done ? { bg: p.k.fill } : {}), border: `1px solid ${p.k.fill}`, w: 14, h: 14, align: 'center', valign: 'middle', radius: 3, keep: true, mark: 'whole' }, () => (done ? `<span style="font-family:Segoe UI Symbol,Arial,sans-serif;font-size:11px;line-height:14px;color:${p.c.ink};">&#10003;</span>` : ''))),
      p.cell({ pad: '4px 0 0 0' }, `<span style="${p.css(13)}">${html}</span>`))
    return p.columns([p.stack(p.row(p.stack(p.ident())) + p.row(p.stack(...p.items().map(i => task(i.html)), task(list(p.socials())), task(p.word('last') && `<span style="color:${p.c.ink};">${p.word('last')}</span>`, false)), 4) + p.flow({}, ['quote', 'button'])), p.photo()], 26)
  }),

  design('Screen', 'Diff', 'One small change, reviewed and approved.', '1a2233 2ea043 1a7f37 f85149 79c0ff', { font: 'code', words: { old: ['Removed line', 'yours faithfully'] }, art: 'code bottom 44 1a2233 3fb950 f85149 79c0ff' }, p => {
    const added = '#dafbe1'
    const line = (bg: string, sign: string, draw: () => string) => p.line(p.cell({ bg, pad: '2px 20px 2px 10px' }, () => { const html = draw(); return html && `<span style="${p.css(13, p.c.ink)}">${sign} ${html}</span>` }))
    return p.columns([p.stack(
      line('#eef1f4', '@@', () => 'signature @@'), line('#ffebe9', '-', () => p.word('old') && `<s>${p.word('old')}</s>`), line(added, '+', () => `<b>${p.field('name')}</b>${p.aside()}`), line(added, '+', () => role(p)),
      ...p.on(added, () => p.items()).map(i => line(added, '+', () => i.html)), line(added, '+', () => list(p.socials()))), p.photo()], 20)
  }),

  design('Screen', 'Readme', 'Marked up, in the literal sense.', '1e1b3a 8957e5 6e3fd0 3fb9ff ffb86b', { font: 'code/segoe', art: 'network top 44 1e1b3a a77bff 3fb9ff ffb86b', stage: 'ffffff 12 18' }, p => {
    const hash = (n: number) => `<span style="color:${p.c.accent};">${'#'.repeat(n)}</span> `
    const title = `font-family:${p.font.title};`
    const items = p.items()
    return p.columns([p.stack(p.row(`${hash(1)}${p.field('name')}${p.aside()}`, 0, `${title}font-size:${p.ns(1.1)}px;line-height:${p.ns(1.5)}px;font-weight:bold;color:${p.c.ink};`) + p.say(role(p) && `&gt; ${role(p)}`, 13, undefined, title, 2)
      + (items.length ? p.say(`${hash(2)}Contact`, 14, p.c.ink, `${title}font-weight:bold;`, 9) : '') + items.map(i => p.say(`- ${i.html}`, 13, undefined, '', 1)).join('') + p.say(p.socials().map(i => `[${i.html}]`).join(' '), 13, undefined, '', 6) + p.flow({}, ['quote', 'button'])), p.photo()], 26)
  }),

  design('Screen', 'Eight Bit', 'Insert coin to continue.', '14102e ff3f8e c51862 3ae7d0 ffe14d', { font: 'code', words: { start: ['Line', 'Press start to reply'] }, art: 'invader top 64 0a0820 ff3f8e 3ae7d0 ffe14d', stage: 'deep 0 0' }, p =>
    p.box({ bg: p.k.deep, pad: '18px 26px 20px 22px' }, () => {
      const art = ['0010100', '0111110', '1101011', '1111111', '0101010']
      const invader = () => p.stack(...art.map((r, y) => p.line(...[...r].map((b, x) => p.cell({ w: 8, h: 8, keep: true, ...(b === '1' ? { bg: y < 2 ? p.k.second : p.k.fill } : {}), mark: x + y ? undefined : 'whole' })))))
      return p.columns([p.photo() || invader(), p.stack(p.ident({ css: 'text-transform:uppercase;', color: p.read(p.k.third) }) + p.flow({ contact: 'stack' }, [...REST])
        + p.say(p.word('start') && `&#9658; ${p.word('start')}`, 12, p.c.accent, 'font-weight:bold;text-transform:uppercase;', 10, p.mark('whole')))], 22, 'middle')
    })),

  design('Screen', 'Status Card', 'A small green light says you are around.', '14293a 12b76a 0b7a46 ffd166 7dd3fc', { font: 'corbel', photo: 'monogram', shape: 'rounded', links: 'tiles', words: { status: ['Status', 'Usually replies the same day'] }, art: 'pulse top 38 14293a 12b76a 2c5a78 9dffcf' }, p =>
    p.box({ border: '1px solid #dde4e0', radius: 12 }, () => p.full(
      p.line(p.cell({ pad: '16px 24px 16px 16px' }, () => p.columns([p.photo(), p.part({ contact: 'badges' }, 'identity', ...REST)]))),
      p.line(p.cell({ bg: p.k.tint, pad: '8px 16px', radius: '0 0 11px 11px', mark: 'whole' }, () => p.word('status') && `${p.signs('&#9679;', 1, [p.k.fill], 11, 5)}<span style="${p.css(12)}">${p.word('status')}</span>`))))),
]
