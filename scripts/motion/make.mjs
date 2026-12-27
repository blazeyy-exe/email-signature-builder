/**
 * Draws every template's artwork into public/i/m. Run `npm run motion` after
 * changing a template's `art` or a scene; only what changed is drawn again.
 * `npm run motion -- nocturne deco` draws just those, `--part=1/2` a share.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SCENES, drawScene } from './draw.mjs'

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../..'), out = join(root, 'public/i/m'), cache = join(root, 'node_modules/.cache/motion')
const args = process.argv.slice(2), part = args.find(a => a.startsWith('--part='))?.slice(7).split('/').map(Number), only = args.filter(a => !a.startsWith('--'))
mkdirSync(out, { recursive: true }); mkdirSync(cache, { recursive: true })

const js = join(cache, `js${part?.[0] ?? ''}`)
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '--outDir', js, '--module', 'commonjs', '--moduleResolution', 'node', '--target', 'es2022', '--skipLibCheck', '--ignoreDeprecations', '5.0', join(root, 'lib/signature/registry.ts')], { stdio: 'ignore', cwd: root })
writeFileSync(join(js, 'package.json'), '{"type":"commonjs"}')
const { TEMPLATES } = createRequire(import.meta.url)(join(js, 'registry.js'))

const code = readFileSync(join(here, 'draw.mjs'), 'utf8')
let drawn = 0, bytes = 0
const heavy = []
const jobs = TEMPLATES.filter((t, i) => t.art && (!only.length || only.includes(t.id)) && (!part || i % part[1] === part[0] - 1))
for (let n = 0; n < jobs.length; n += 4) await Promise.all(jobs.slice(n, n + 4).map(async t => {
  const { scene, w, h, colors } = t.art, file = join(out, t.art.file)
  if (!SCENES[scene]) throw new Error(`${t.id}: there is no scene called ${scene}`)
  const print = createHash('sha1').update(JSON.stringify([scene, w, h, colors]) + SCENES[scene] + code).digest('hex'), note = join(cache, t.id)
  if (!only.length && existsSync(`${file}.gif`) && existsSync(`${file}-n.gif`) && existsSync(note) && readFileSync(note, 'utf8') === print) return
  for (const neutral of [false, true]) {
    // Small pictures are drawn at twice their size, for sharp screens.
    const { gif, still } = await drawScene({ scene, w, h, colors, neutral, scale: w <= 240 || ((t.group === 'Creative' || t.group === 'World' || t.group === 'Premium' || t.group === 'Industry' || t.group === 'Landing') && w <= 300) ? 2 : w > 500 ? 1.1 : 1.3 })
    writeFileSync(`${file}${neutral ? '-n' : ''}.gif`, gif); writeFileSync(`${file}${neutral ? '-n' : ''}.png`, still)
    bytes += gif.length + still.length
    if (gif.length > 200_000) heavy.push(`${t.id}${neutral ? '-n' : ''} ${scene} ${Math.round(gif.length / 1000)} KB`)
  }
  writeFileSync(note, print); drawn++
}))
console.log(`${drawn} of ${jobs.length} drawn, ${(bytes / 1e6).toFixed(1)} MB`, heavy.join(' | '))
