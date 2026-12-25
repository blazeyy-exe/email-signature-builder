/**
 * The photo as it was before cropping, cutting out and tinting, so that its
 * look can be changed later. Kept in this browser only; it is never sent.
 */
import type { Look } from './photo-look'

export interface Original { picture: Blob; crop: { x: number; y: number; zoom: number }; look: Look }

function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return new Promise(done => {
    try {
      const open = indexedDB.open('signature-studio', 1)
      open.onupgradeneeded = () => open.result.createObjectStore('originals')
      open.onerror = () => done(undefined)
      open.onsuccess = () => {
        const db = open.result
        const t = db.transaction('originals', mode)
        const r = work(t.objectStore('originals'))
        t.oncomplete = () => { done(r.result); db.close() }
        t.onerror = t.onabort = () => { done(undefined); db.close() }
      }
    } catch { done(undefined) }
  })
}
export const keepOriginal = (id: string, o: Original) => run('readwrite', s => s.put(o, id))
export const readOriginal = (id: string) => run<Original | undefined>('readonly', s => s.get(id))
export const clearOriginals = () => run('readwrite', s => s.clear())
export const dropOriginal = (id: string) => run('readwrite', s => s.delete(id))
