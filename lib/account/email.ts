/** An address as it is counted and sent to, or '' when it is not one. */
export function tidyEmail(v: unknown) {
  const email = typeof v === 'string' ? v.trim().toLowerCase() : ''
  return email.length <= 254 && /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[^\s@<>"(),;:\\.]{2,}$/.test(email) ? email : ''
}
