import { Custom } from '@/components/custom'
import { keys } from '@/lib/account/supabase'
import { post } from '@/lib/custom/mail'
import { pageMeta } from '@/lib/site'
import './custom.css'

export const metadata = pageMeta(
  '/custom',
  'Custom email signatures, made for you — Signature Studio',
  'Have your email signature set up or designed for you, from $19. Send a request and get a price and delivery date within one working day.',
)

export default function Page() {
  const contact = process.env.CONTACT_EMAIL?.trim()
  return <Custom open={!!keys() && !!post()} contact={contact && contact.includes('@') ? contact : undefined} />
}
