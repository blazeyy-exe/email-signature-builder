import Link from 'next/link'
import { Brand } from '@/components/landing'
import './page.css'

export default function NotFound() {
  return (
    <main className="no-page">
      <Brand />
      <h1>There is no page here.</h1>
      <p>The address may be misspelled, or its owner took the page down.</p>
      <Link href="/" className="button primary">Go to Signature Studio</Link>
    </main>
  )
}
