# Signature Studio

Create email signatures in minutes. Customize, preview, and copy directly into Gmail, Outlook, Apple Mail, all in your browser with no account required.


## Features

- **No account needed** — Your details stay in your browser. Only a photo, logo or banner you choose to upload is sent anywhere.
- **Optional accounts** — Log in with a code sent by email, with no password, and edit your signatures and banners on any device. Needs the setup below; without it the login button is not shown.
- **152 templates** — In nine groups, from plain to playful. Each has its own layout. Switching keeps what you wrote, and each template remembers its settings.
- **Sections** — Reorder, hide, add and remove the parts of a signature. Click a part in the preview to edit it.
- **Brand** — Colour palettes or your own colours, and font pairs. Pale text is darkened until it can be read.
- **Real icons** — Social and contact logos in every colour scheme, or in each site's own colours. They are PNGs in `public/i`, served to mail apps from this repository through jsDelivr, so push that folder before you send a signature. Set `NEXT_PUBLIC_ICON_HOST` (ending in `/`) to serve them from somewhere else. Logos from [Simple Icons](https://simpleicons.org/).
- **Find a design** — Search by word (name, artwork, or a theme such as travel or music), style and colour, together. The rules are in `lib/signature/browse.ts`.
- **Moving artwork** — Every design has its own animated picture, in its own colours. Mail apps drop CSS and scripts, so these are GIFs, in `public/i/m`, served like the icons. They play in Gmail, Apple Mail, and Outlook on the web and phones; some desktop versions of Outlook show only the first moment, which is drawn to look finished. With a chosen palette a white version takes that palette's colour. Turn it off under Brand → Animation. After changing a design's `art` or a scene in `scripts/motion/scenes.mjs`, run `npm run motion`; it redraws only what changed.
- **Photo and logo upload** — Crop a picture and get a permanent address for it, or paste one you already have. Delete it whenever you like. Needs the setup below.
- **Photo styling** — Cut the background out, put one of the signature's colours behind you, or tint the photo to match. It happens on the visitor's own device with [MediaPipe](https://ai.google.dev/edge/mediapipe) (Apache 2.0), whose files are in `public/cutout`. The look can be changed later in the same browser.
- **New-signature window** — Asks for a name, role and photo, then the job, mood and colour, and shows the five designs that fit best. The rules are in `lib/signature/match.ts`.
- **Compare two designs** — Side by side, with the visitor's own details.
- **Name in another language** — The signature can show the name in one of 14 languages, including Nepali and Arabic. The rest stays as typed. If the role and organization are also in a right-to-left script, the whole design is mirrored.
- **Banner** — A hosted picture under the signature. Changing it in the studio changes it in signatures already pasted, because its address stays the same (`/banner/…`). Some mail apps keep an old copy for a while. Its link is part of the signature, so a new link means copying again. Needs the upload setup below.
- **Live preview** — Desktop and phone, and dark mode.
- **Several signatures** — Keep more than one, with undo and redo.
- **Email-safe HTML** — Tables and inline styles.
- **Copy & export** — Copy as rich text, HTML or plain text. Save an HTML file, a contact card (vCard) or a JSON backup, and open a backup again.
- **Built-in checks** — Flags missing details, insecure links, hard-to-read colours, and signatures too wide for a phone or too long for Gmail.

## Getting Started

### Use it online


### Run locally

```bash
# Clone the repo
git clone https://github.com/your-username/email-signature-builder.git
cd email-signature-builder

# Install dependencies
npm install
# or
pnpm install
# or
yarn install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Your site's address

Link previews and the sitemap need full addresses. Set `SITE_URL` (such as `https://example.com`) in your host's settings before you deploy. On Vercel it can stay empty: the project's own address is used. The preview picture is `public/share.png`.

The same address is used for the “Made with Signature Studio” link under every signature, and for banners. Without one the line has no link. Banner addresses are kept in signatures people have already pasted, so keep the old address working if you ever move the site.

### Photo uploads (optional)

Uploads are stored with [Cloudinary](https://cloudinary.com/), whose free plan needs no card.

1. Create a Cloudinary account and open Settings, then API Keys.
2. Copy `.env.example` to `.env.local` and fill in the cloud name, API key and API secret. Git ignores `.env.local`; never commit the secret or give it a `NEXT_PUBLIC_` name.
3. Restart the server. On your host, add the same three variables to the project's settings and deploy again.

Without them, everything else works and the upload button is off. The server accepts only JPG and PNG up to 1 MB from its own pages, limits uploads per visitor, gives pictures random names, and stops at 80% of the monthly allowance. The per-visitor limit is counted in memory by each running server, so add a rate limit for `/api/images` at your host as well if the site gets busy. Changing the API secret means pictures uploaded before then can only be deleted in Cloudinary.

### Accounts (optional)

Accounts use [Supabase](https://supabase.com/) for the codes and for what people save. You also need your own domain and an email-sending service such as [Resend](https://resend.com/): Supabase's own email only reaches members of your project.

1. Create a Supabase project. Open SQL Editor, paste everything in `supabase/setup.sql` and run it.
2. In your email service, verify your domain. In Supabase, under Authentication → Emails → SMTP Settings, turn on custom SMTP and fill in the details from the email service.
3. Under Authentication → Emails → Templates, change both **Magic link** and **Confirm sign up**. Remove the link from each and show the code instead, for example `<h2>Your code is {{ .Token }}</h2><p>It works once, for 10 minutes. If you did not ask for it, ignore this email.</p>`. If a link is left in, it does not log people in here.
4. Under Authentication → Sign In / Providers → Email, set Email OTP expiration to 600 seconds.
5. Under Authentication → Rate Limits, turn on **Enable IP address forwarding**. Without it Supabase counts all your visitors as one. Raise the number of emails per hour there if you expect more than 30.
6. Under Settings → API Keys, copy the project's address, a publishable key (`sb_publishable_…`) and a secret key (`sb_secret_…`) into `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`, in `.env.local` and on your host. Fill in `CONTACT_EMAIL` for the privacy page.

Then log in twice with the same address and once with a new one, as Supabase uses a different template for each. A free Supabase project pauses after a week without use; people can still work in their browser, but not log in, until you wake it.

How it is kept safe: the browser only talks to this site, and login keys stay in cookies that page scripts cannot read. A code works once and locks after five wrong tries. Codes and tries are limited per address and per visitor, counted in the database. The database itself lets each person reach only their own rows. When the same signature was changed in two places, both versions are kept.

Changing the Cloudinary API secret also breaks the picture keys saved in accounts, as described above.

## How it works

1. **Add your details** — Type your name, then fill in the sections.
2. **Choose a template** — Every card shows your own signature in that design.
3. **Set your brand** — Pick colours and fonts.
4. **Copy and paste** — Copy the signature and follow the steps for Gmail, Outlook or Apple Mail.

## Tech Stack

- [Next.js 16](https://nextjs.org/) — App Router
- [React 19](https://react.dev/) — UI framework
- [TypeScript](https://www.typescriptlang.org/) — Type safety
- [Tailwind CSS v4](https://tailwindcss.com/) — Styling
- [Lucide React](https://lucide.dev/) — Icons
- [Vercel Analytics](https://vercel.com/analytics) — Usage insights


## Privacy

Without an account, all data is stored locally in your browser via `localStorage`. With one, your email address, signatures and the keys to your pictures are also stored with Supabase until you delete them or the account. What visitors are told is in `components/privacy.tsx`; read it against the laws that apply to you before you launch. The one exception is a photo, logo or banner you choose to upload: it is stored with Cloudinary at a public but unguessable address, because mail apps have to be able to load it. Anyone who has the address can see it. Location and camera details are removed before it leaves your browser. The key for deleting it is kept in the browser you uploaded it from, so clear a picture there before you clear the browser's storage.
