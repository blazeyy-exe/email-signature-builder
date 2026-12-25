/**
 * Takes the background off a photo, on this computer: the photo is not sent
 * anywhere. The engine is Google's MediaPipe (Apache 2.0), in public/cutout,
 * fetched the first time somebody uses it.
 */
interface Engine {
  setOptions(o: { modelSelection: 0 | 1; selfieMode?: boolean }): void
  onResults(f: (r: { segmentationMask: CanvasImageSource }) => void): void
  initialize(): Promise<void>
  send(i: { image: CanvasImageSource }): Promise<void>
}
declare global { interface Window { SelfieSegmentation?: new (o: { locateFile: (f: string) => string }) => Engine } }

let engine: Promise<Engine> | undefined
const load = () => (engine ??= new Promise<Engine>((done, fail) => {
  const script = document.createElement('script')
  script.src = '/cutout/selfie_segmentation.js'
  script.onload = async () => {
    try {
      const e = new window.SelfieSegmentation!({ locateFile: f => `/cutout/${f}` })
      e.setOptions({ modelSelection: 0 })
      await e.initialize()
      done(e)
    } catch (e) { fail(e) }
  }
  script.onerror = () => { script.remove(); fail(new Error('not loaded')) }
  document.head.append(script)
}).catch(e => { engine = undefined; throw e }))

const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

let queue: Promise<unknown> = Promise.resolve()

/** The photo with everything but the person clear, or null when nobody was found. */
export function cutOut(picture: ImageBitmap): Promise<HTMLCanvasElement | null> {
  const job = queue.then(() => cut(picture))
  queue = job.catch(() => {})
  return job
}

async function cut(picture: ImageBitmap) {
  const e = await load()
  const { width: w, height: h } = picture
  const mask = await new Promise<Float32Array>((done, fail) => {
    e.onResults(({ segmentationMask }) => {
      const c = canvasOf(w, h).getContext('2d', { willReadFrequently: true })!
      c.drawImage(segmentationMask, 0, 0, w, h)
      const { data } = c.getImageData(0, 0, w, h)
      done(Float32Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255))
    })
    e.send({ image: picture }).catch(fail)
  })
  let person = 0
  for (const v of mask) if (v > 0.6) person++
  if (person < w * h * 0.015) return null

  const canvas = canvasOf(w, h), ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(picture, 0, 0)
  const image = ctx.getImageData(0, 0, w, h)
  const fine = follow(mask, image.data, w, h, Math.max(3, Math.round(Math.max(w, h) / 90)))
  for (let i = 0; i < fine.length; i++) image.data[i * 4 + 3] = Math.min(image.data[i * 4 + 3], // Dark things beside dark hair can fool the colours, so the mask has to half agree.
    Math.round(255 * smooth(0.42, 0.86, fine[i]) * smooth(0.12, 0.5, mask[i])))
  ctx.putImageData(image, 0, 0)
  return canvas
}

/** Bends the soft, small mask to the edges in the photo itself (a guided filter on lightness). */
function follow(mask: Float32Array, rgba: Uint8ClampedArray, w: number, h: number, r: number) {
  const n = w * h, light = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n), both = new Float32Array(n), square = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    light[i] = (0.3 * rgba[i * 4] + 0.59 * rgba[i * 4 + 1] + 0.11 * rgba[i * 4 + 2]) / 255
    both[i] = light[i] * mask[i]
    square[i] = light[i] * light[i]
  }
  const mL = blur(light, w, h, r), mM = blur(mask, w, h, r), mB = blur(both, w, h, r), mS = blur(square, w, h, r)
  for (let i = 0; i < n; i++) {
    a[i] = (mB[i] - mL[i] * mM[i]) / (mS[i] - mL[i] * mL[i] + 0.0008)
    b[i] = mM[i] - a[i] * mL[i]
  }
  const mA = blur(a, w, h, r), mBb = blur(b, w, h, r)
  for (let i = 0; i < n; i++) {
    // Only the edge is in doubt. Well inside or outside, the mask knows better than the colours do.
    const v = mA[i] * light[i] + mBb[i], sure = Math.abs(mM[i] - 0.5) * 2
    const keep = smooth(0.8, 1, sure)
    a[i] = v + (mask[i] - v) * keep
  }
  return a
}
/** The mean of the square around each pixel. */
function blur(v: Float32Array, w: number, h: number, r: number) {
  const pass = (src: Float32Array, n: number, lines: number, step: number, next: number) => {
    const out = new Float32Array(src.length)
    for (let l = 0; l < lines; l++) {
      let sum = 0, count = 0
      const at = l * next
      for (let i = 0; i < Math.min(r, n); i++) { sum += src[at + i * step]; count++ }
      for (let i = 0; i < n; i++) {
        if (i + r < n) { sum += src[at + (i + r) * step]; count++ }
        if (i - r - 1 >= 0) { sum -= src[at + (i - r - 1) * step]; count-- }
        out[at + i * step] = sum / count
      }
    }
    return out
  }
  return pass(pass(v, w, h, 1, w), h, w, w, 1)
}
