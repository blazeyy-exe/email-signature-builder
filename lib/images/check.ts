/** What an uploaded picture has to be. Shared by the browser, which makes it, and the server, which does not take its word. */
export const MAX_BYTES = 1_000_000
export const MAX_SIDE = 1200

type Kind = 'image/png' | 'image/jpeg'

/** Reads the kind and size from the bytes themselves; the name and declared type can say anything. */
export function inspect(b: Uint8Array): { type: Kind; w: number; h: number } | null {
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (b.length > 45 && png.every((v, i) => b[i] === v) && view.getUint32(12) === 0x49484452)
    return sized('image/png', view.getUint32(16), view.getUint32(20))
  if (b.length > 20 && b[0] === 0xff && b[1] === 0xd8) {
    let at = 2
    while (at + 9 < b.length && b[at] === 0xff) {
      const marker = b[at + 1]
      // The frame header carries the size; C4, C8 and CC are other tables.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return sized('image/jpeg', view.getUint16(at + 7), view.getUint16(at + 5))
      if (marker === 0xda || marker === 0xd9) return null
      const length = view.getUint16(at + 2)
      if (length < 2) return null
      at += 2 + length
    }
  }
  return null
}
const sized = (type: Kind, w: number, h: number) => (w > 0 && h > 0 && w <= MAX_SIDE && h <= MAX_SIDE ? { type, w, h } : null)
