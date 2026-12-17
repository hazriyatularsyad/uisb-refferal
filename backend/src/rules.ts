// rules: input validation at the trust boundary (mirrors the lists in frontend/src/lib/api.ts)
export const JURUSAN = ['Sistem Informasi', 'Teknik Informatika', 'Ilmu Hukum', 'Psikologi', 'Kesehatan Masyarakat']
export const JALUR = ['Mandiri', 'Fleksibel']
export const PERAN = ['Mahasiswa', 'Dosen']
export const STATUS_BAYAR = ['Belum Bayar', 'Lunas', 'Batal']

export class BadInput extends Error {}

const WA = /^(\+62|62|0)8\d{7,12}$/
export const cleanWa = (wa: string) => wa.replace(/[\s-]/g, '')

export function wajib(nama: string, wa: string) {
  if (!nama.trim()) throw new BadInput('Nama wajib diisi')
  if (!WA.test(cleanWa(wa))) throw new BadInput('No WA tidak valid (contoh 081234567890)')
}

export function pilih(nilai: unknown, daftar: string[], label: string) {
  if (typeof nilai !== 'string' || !daftar.includes(nilai)) throw new BadInput(`${label} tidak valid`)
  return nilai
}

export function teks(nilai: unknown) {
  return typeof nilai === 'string' ? nilai : ''
}

export function kodeBaru() {
  // no 0/O/1/I so kode is easy to read aloud over WA
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
}
