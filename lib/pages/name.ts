/** The address of a personal page: what it may look like, and what the site keeps for itself. */

/** Addresses the site uses or may want, and names that would pass a page off as somebody official. */
const KEPT = new Set(`about account accounts admin administrator api app apps archive assets auth banner billing blog builder business
card cards careers checkout client clients community contact contacts cookies custom customer cutout dashboard design designs docs download
email explore faq favicon features feedback files forum gallery guide help home host image images index info invoice jobs join legal
links list lists login logout mail manage media member members mod moderator news newsletter null official order orders owner page pages
partner partners password pay payment payments people phishing plans premium press pricing privacy pro profile profiles public report robots root
sale sales search secure security service settings share shop signature signatures signature-studio signaturestudio signin signout signup site sitemap
staff static status store studio subscribe support system team teams template templates terms test undefined update upgrade user users
verify vercel web webmaster welcome www
amazon apple facebook gmail google instagram linkedin microsoft outlook paypal stripe supabase whatsapp`.split(/\s+/))

export const NAME_MOST = 30
/** What someone typed or is called, made into something that fits in an address. */
export const toName = (v: string) => v.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, NAME_MOST)
/** What is wrong with an address, or nothing. */
export function nameProblem(name: string): string {
  if (name.length < 3) return 'Use at least 3 letters or numbers.'
  if (name.length > NAME_MOST) return `Use at most ${NAME_MOST} letters and numbers.`
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) return 'Use only letters a to z, numbers, and single dashes between them.'
  if (KEPT.has(name)) return 'That address is kept for the site itself. Try another.'
  return ''
}
