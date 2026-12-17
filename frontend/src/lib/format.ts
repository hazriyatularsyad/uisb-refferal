// Small formatting helpers shared by the admin pages.
export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
export const waHref = (wa: string) => `https://wa.me/${wa.replace(/^0/, '62').replace(/^\+/, '')}`
/** Compact rupiah for big KPI numbers: 1600000 -> "Rp 1,6 jt". */
export function rupiahRingkas(n: number) {
  const [d, u] = n >= 1e9 ? [1e9, 'M'] : n >= 1e6 ? [1e6, 'jt'] : n >= 1e3 ? [1e3, 'rb'] : [1, '']
  return `Rp ${(n / d).toFixed(1).replace(/\.0$/, '').replace('.', ',')}${u ? ' ' + u : ''}`
}
