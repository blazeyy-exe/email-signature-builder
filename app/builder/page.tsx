import SignatureStudio from '@/components/signature-studio'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta(
  '/builder',
  'Create your email signature — Signature Studio',
  'Add your details, choose a design and colours, and watch your email signature take shape. No account needed.',
)

export default function BuilderPage() {
  return <SignatureStudio />
}
