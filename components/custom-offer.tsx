import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PACKAGES } from '@/lib/custom/request'

/** On the home page: the three packages, each leading to the form with itself chosen. */
export function CustomOffer() {
  return (
    <section className="offer" aria-labelledby="offer-title">
      <div className="offer-inner">
        <div className="offer-copy">
          <h2 id="offer-title">Want one made just for you?</h2>
          <p>Tell me what you need. I reply within one working day with a price and a date, and you pay nothing until you agree.</p>
          <Link href="/custom" className="button light">See how it works <ArrowRight /></Link>
        </div>
        <ul className="offer-list">
          {PACKAGES.map(p => (
            <li key={p.id}>
              <Link href={`/custom?package=${p.id}#request`}>
                <span><b>{p.name}</b><span>{p.about}</span></span>
                <strong>${p.price}</strong>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
