/** What the site keeps about people, in plain words. Keep it true: change it whenever that changes. */
import { Paper } from '@/components/paper'

export function Privacy({ contact }: { contact?: string }) {
  return (
    <Paper title="What we keep, and where." lead="The short version: nothing, unless you upload a picture, log in, make a page, join our list or ask for a custom signature.">
      <h2>Without an account</h2>
      <p>Everything you type stays in your browser, on your device. It is not sent to us, unless you choose one of the things below. Clearing your browser&rsquo;s storage deletes it.</p>
      <h2>If you upload a picture or banner</h2>
      <p>Mail apps can only show pictures from a public address, so photos, logos and banners you upload are stored with <b>Cloudinary</b>. Anyone who has a picture&rsquo;s address can see it. The address is random and hard to guess, and the place, camera and time hidden in a photo are removed first.</p>
      <p>Cutting out a background happens on your own device. The uncropped photo is never sent.</p>
      <p>A picture stays until you delete it in the studio. It then also disappears from emails you have sent, though some mail apps keep a copy.</p>
      <h2>If you log in</h2>
      <p>These are stored with <b>Supabase</b> until you delete them:</p>
      <ul>
        <li>your email address, and when you last logged in;</li>
        <li>your signatures, with everything written in them, such as your name, role, phone number and links;</li>
        <li>the list of pictures you uploaded, with the keys that let you change or delete them;</li>
        <li>if you make a personal page, what is on it and its addresses;</li>
        <li>if you count clicks, where each counted link leads and its number of clicks per day.</li>
      </ul>
      <p>We send you login codes by email through an email-sending service. Having an account does not put you on our list; that is a separate choice. To stop people guessing codes, we count tries for a short time under a scrambled version of the email and network address.</p>
      <h2 id="page">If you make a personal page</h2>
      <p>A personal page is public: anyone who has its address or QR code can see it, save what is on it, and pass it on. It shows the signature you choose, with the contact details you leave switched on. Search engines are asked not to list it unless you allow that.</p>
      <p>The page only changes when you update it. Taking it down removes what it showed at once, and keeps only its addresses, so nobody else can take them over. We do not record who opens it, beyond the visit counts described below. If you change your address, the old one leads to the new one.</p>
      <h2 id="custom">If you ask for a custom signature</h2>
      <p>What you fill in on the request form, such as your name, email address, company and wishes, is stored with <b>Supabase</b> and sent to us by email through an email-sending service. We use it only to answer you and to do the work, unless you also ticked the box to join our list. We keep it until you ask us to delete it. To stop misuse of the form, we count requests for a short time under a scrambled version of the email and network address.</p>
      <h2 id="list">If you join our list</h2>
      <p>You join only by ticking a box yourself, after copying a signature or on the request form. We then store these with <b>Supabase</b>:</p>
      <ul>
        <li>the email address you give us;</li>
        <li>what your signature says when you join: your name, role, company, phone numbers, email and web addresses, postal address, social links, buttons and wording, but only the parts you show. From the request form, it is only your name, role, company and website;</li>
        <li>the design you chose, and the kind of work your role suggests;</li>
        <li>the words you agreed to, and when.</li>
      </ul>
      <p><b>We never add your photo or logo.</b> Pronouns are left out too. We use the list to email you new designs, tips and offers, and to understand who uses Signature Studio. We do not rent it out or sell it on its own.</p>
      <p>We first email you to check that the address is yours. If you do not confirm, your details are deleted after about 30 days. If you do, we keep them until you leave. The link in that email lets you leave at any time, which deletes them at once.</p>
      <h2 id="sale">If Signature Studio is sold</h2>
      <p>If the business, or the part of it that runs this site, is sold or merged, the accounts, requests and list described here pass to the new owner, who may use them only as this page says. We will tell you by email before that happens, so you can leave or delete your account first.</p>
      <h2>If you click a link in a signature</h2>
      <p>People can choose to count clicks on the buttons and banner in their signature. Those links pass through this site, which adds one to that day&rsquo;s number and sends you on. We do not record who you are, your network address or your device, and no cookie is set.</p>
      <h2>Cookies and visits</h2>
      <p>Two cookies keep you logged in, and are only set when you log in. There are no advertising cookies. Visits are counted with Vercel Web Analytics, which does not use cookies.</p>
      <h2>Deleting your account</h2>
      <p>In the studio, open the round button with your initial and choose Delete account. Your account, saved signatures, personal page and its addresses, uploaded pictures and click counts are deleted at once. Counted links in emails you have already sent then stop working. If you also joined our list, leave it with the link in our email. The services above may keep backups for a limited time.</p>
      {contact && <><h2>Questions</h2><p>To ask about your details, or to have them corrected or deleted, write to <a href={`mailto:${contact}`}>{contact}</a>.</p></>}
    </Paper>
  )
}
