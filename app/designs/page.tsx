import { Designs } from '@/components/designs'
import { TEMPLATES } from '@/lib/signature/registry'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta(
  '/designs',
  `${TEMPLATES.length} email signature designs — Signature Studio`,
  `Browse all ${TEMPLATES.length} email signature designs by style, colour or name, and start with the one you like.`,
)

export default function Page() {
  return <Designs />
}
