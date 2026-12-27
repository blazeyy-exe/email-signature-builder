/** The terms, in plain words. A draft until a lawyer has read it; change the date whenever the words change. */
import Link from 'next/link'
import { Paper } from '@/components/paper'

export function Terms({ contact }: { contact?: string }) {
  const write = contact && <a href={`mailto:${contact}`}>{contact}</a>
  return (
    <Paper title="The terms." lead="The short version: the signature you make is yours to use. The designs are not yours to copy or resell.">
      <p>Last changed on 27 December 2026. By using Signature Studio you agree to these terms. If you do not agree, please do not use it.</p>
      <h2>Your signature</h2>
      <p>You may use the signatures you make here in your own email, at work or at home, for as long as you like. You may also make them for your team or your clients to use in their email.</p>
      <p>Your words, photos and logos stay yours. You let us store and show them only as far as needed to run the service, as the <Link href="/privacy">privacy page</Link> explains.</p>
      <h2>The designs and the site</h2>
      <p>The site, its code, its text, its artwork and its designs belong to Signature Studio or to the people who let us use them. All rights that are not given here are reserved. Unless you have our written permission, you may not:</p>
      <ul>
        <li>copy the designs, artwork or code to make templates, a template collection or a similar service;</li>
        <li>sell, license or give away the designs as templates, changed or unchanged;</li>
        <li>collect the designs or pages with bots, scrapers or other automatic means, except ordinary search engines that follow our robots.txt;</li>
        <li>use the designs, artwork, code or pages to train, test or improve an AI system, or have an AI system reproduce them.</li>
      </ul>
      <p>We expressly reserve our rights against text and data mining. This is also stated in our robots.txt, in a form machines can read.</p>
      <p>These rules do not take away anything the law lets you do regardless. Names, logos and icons of other companies belong to those companies.</p>
      <h2 id="custom">Signatures made to order</h2>
      <p>You can ask us to set up or design a signature for you. Sending a request costs nothing and binds nobody. An order begins when you have agreed to the price and delivery date we send you and have made the first payment. &ldquo;Set up for you&rdquo; is paid in full before work starts. For the other packages, half is paid before work starts and half before we hand over the finished signature.</p>
      <ul>
        <li>Two rounds of changes are included. We agree on a price with you before doing more than that.</li>
        <li>If you cancel before work has started, you get back everything you paid.</li>
        <li>If you cancel after we have sent the first preview, we keep the first payment for the work done, and you owe nothing more.</li>
        <li>If we cannot deliver what was agreed, you get back everything you paid.</li>
      </ul>
      <p>Once it is paid in full, you may use the finished signature in your email, and your company&rsquo;s, for as long as you like. We do not offer a design made for you to anyone else. The design itself still belongs to us, and your words, photos and logos to you. We show your signature as an example of our work only if you say yes.</p>
      <h2>What you put in</h2>
      <p>Only add words and pictures you have the right to use. Do not use the service to pretend to be someone else, to deceive people, to send spam, or for anything unlawful or harmful. Do not try to break into the service or get in its way. We may remove uploads or close accounts that break these rules.</p>
      <h2 id="page">Personal pages</h2>
      <p>If you make a personal page, you decide what it shows and you are responsible for it. It must be about you or the business you work for. We may take down a page that pretends to be someone else, misleads people, or breaks these terms in another way, and we may take back an address that uses a name that belongs to someone else. To report a page, use the link at the bottom of it.</p>
      <h2>If something here is yours</h2>
      <p>If you believe a design or picture on this site uses your work without permission, tell us where it is and what it is based on, and we will look into it{write ? <>. Write to {write}</> : null}.</p>
      <h2>No promises</h2>
      <p>The service is offered as it is. Mail apps show signatures differently, and pictures in them depend on services run by others, so send yourself a test first. The service may change, pause or end, so keep a copy of anything you need. As far as the law allows, we are not responsible for losses that come from using it.</p>
      <h2>Changes</h2>
      <p>If these terms change, the new version appears here with a new date.</p>
      {write && <><h2>Questions</h2><p>To ask about these terms, or for permission to use a design in another way, write to {write}.</p></>}
    </Paper>
  )
}
