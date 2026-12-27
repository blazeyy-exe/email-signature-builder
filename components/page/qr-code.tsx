import { qrPath } from '@/lib/pages/qr'

export function QrCode({ url, label }: { url: string; label: string }) {
  const { path, size } = qrPath(url)
  return <svg className="qr-code" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${size}v${size}H0z`} /><path fill="currentColor" d={path} /></svg>
}
