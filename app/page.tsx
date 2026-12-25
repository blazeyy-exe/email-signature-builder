import { Landing } from '@/components/landing'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta(
  '/',
  'Signature Studio — Free email signature maker',
  'Make an email signature people remember. Pick a design, add your details and paste it into Gmail, Outlook or Apple Mail. Free, with no account needed.',
)

export default function Page() {
  return <Landing />
}
