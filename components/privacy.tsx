/** What the site keeps about people, in plain words. Keep it true: change it whenever that changes. */
import { Paper } from '@/components/paper'

export function Privacy({ contact }: { contact?: string }) {
  return (
    <Paper title="What we keep, and where." lead="The short version: nothing, unless you upload a picture, log in or ask for a custom signature.">
      <h2>Without an account</h2>
      <p>Everything you type stays in your browser, on your device. It is not sent to us. Clearing your browser&rsquo;s storage deletes it.</p>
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
        <li>if you count clicks, where each counted link leads and its number of clicks per day.</li>
      </ul>
      <p>We send you login codes by email through an email-sending service. We use your address for nothing else. To stop people guessing codes, we count tries for a short time under a scrambled version of the email and network address.</p>
      <h2 id="custom">If you ask for a custom signature</h2>
      <p>What you fill in on the request form, such as your name, email address, company and wishes, is stored with <b>Supabase</b> and sent to us by email through an email-sending service. We use it only to answer you and to do the work. We keep it until you ask us to delete it. To stop misuse of the form, we count requests for a short time under a scrambled version of the email and network address.</p>
      <h2>If you click a link in a signature</h2>
      <p>People can choose to count clicks on the buttons and banner in their signature. Those links pass through this site, which adds one to that day&rsquo;s number and sends you on. We do not record who you are, your network address or your device, and no cookie is set.</p>
      <h2>Cookies and visits</h2>
      <p>Two cookies keep you logged in, and are only set when you log in. There are no advertising cookies. Visits are counted with Vercel Web Analytics, which does not use cookies.</p>
      <h2>Deleting your account</h2>
      <p>In the studio, open the round button with your initial and choose Delete account. Your account, saved signatures, uploaded pictures and click counts are deleted at once. Counted links in emails you have already sent then stop working. The services above may keep backups for a limited time.</p>
      {contact && <><h2>Questions</h2><p>To ask about your details, or to have them corrected or deleted, write to <a href={`mailto:${contact}`}>{contact}</a>.</p></>}
    </Paper>
  )
}
