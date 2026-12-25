/** The signatures and pictures saved to an account. */
import { loggedIn } from '@/lib/account/answer'
import { deleteItem, listItems, saveItem, type ItemKind } from '@/lib/account/supabase'
import { keys as pictureKeys, mayDelete } from '@/lib/images/cloudinary'
import { no, readObject, sameSite, say } from '@/lib/server/request'

const MOST = 120_000
const CHANGED = 'It was changed somewhere else.'
const isKind = (v: unknown): v is ItemKind => v === 'signature' || v === 'picture'
const isRev = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0

export const GET = () => loggedIn(async (k, token) => say(200, { items: await listItems(k, token) }))

export async function PUT(req: Request) {
  if (!sameSite(req)) return no(403, 'Signatures can only be saved from the studio.')
  const { kind, id, data, rev } = await readObject(req, MOST)
  if (!isKind(kind) || typeof id !== 'string' || !data || typeof data !== 'object' || Array.isArray(data) || !(rev === null || isRev(rev))) return no(400, 'That could not be saved.')
  const record = data as Record<string, unknown>
  if (kind === 'signature' ? !/^[a-z0-9]{1,40}$/.test(id) || !Array.isArray(record.sections) : !ownPicture(id, record)) return no(400, 'That could not be saved.')
  return loggedIn(async (k, token) => {
    const now = await saveItem(k, token, { kind, id, data: record }, rev)
    return now === null ? no(409, CHANGED) : say(200, { rev: now })
  })
}
/** Only a picture with its valid delete key, so nothing else can be kept here. */
const ownPicture = (id: string, data: Record<string, unknown>) => { const k = pictureKeys(); return !!k && mayDelete(k, id, data.token) }

export async function DELETE(req: Request) {
  if (!sameSite(req)) return no(403, 'Signatures can only be deleted from the studio.')
  const { kind, id, rev } = await readObject(req, 1000)
  if (!isKind(kind) || typeof id !== 'string' || id.length > 80 || !isRev(rev)) return no(400, 'That could not be deleted.')
  return loggedIn(async (k, token) => ((await deleteItem(k, token, kind, id, rev)) ? say(200, { deleted: true }) : no(409, CHANGED)))
}
