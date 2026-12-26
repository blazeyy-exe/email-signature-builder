/** The terms, in plain words. A draft until a lawyer has read it; change the date whenever the words change. */
import Link from 'next/link'
import { Paper } from '@/components/paper'

export function Terms({ contact }: { contact?: string }) {
  const write = contact && <a href={`mailto:${contact}`}>{contact}</a>
  return (
    <Paper title="The terms." lead="The short version: the signature you make is yours to use. The designs are not yours to copy or resell.">
      <p>Last changed on 26 December 2026. By using Signature Studio you agree to these terms. If you do not agree, please do not use it.</p>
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
      <h2>What you put in</h2>
      <p>Only add words and pictures you have the right to use. Do not use the service to pretend to be someone else, to deceive people, to send spam, or for anything unlawful or harmful. Do not try to break into the service or get in its way. We may remove uploads or close accounts that break these rules.</p>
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
