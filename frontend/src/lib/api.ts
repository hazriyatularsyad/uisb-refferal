// api: data access for referrer & pendaftar via the backend (/api). Admin calls need a login session, daftar/catatKlik/kodeAda are public.

export const JURUSAN = ['Sistem Informasi', 'Teknik Informatika', 'Ilmu Hukum', 'Psikologi', 'Kesehatan Masyarakat'] as const
export const JALUR = ['Mandiri', 'Fleksibel'] as const
export const PERAN = ['Mahasiswa', 'Dosen'] as const
export const STATUS_BAYAR = ['Belum Bayar', 'Lunas', 'Batal'] as const

export type Jurusan = (typeof JURUSAN)[number]
export type Jalur = (typeof JALUR)[number]
export type Peran = (typeof PERAN)[number]
export type StatusBayar = (typeof STATUS_BAYAR)[number]

export type Referrer = { id: string; kode: string; nama: string; wa: string; rekening: string; peran: Peran; klik: number; createdAt: string }

// fee (Rp) per pendaftar, by referrer peran and the pendaftar's jalur
export const FEE: Record<Peran, Record<Jalur, number>> = {
  Mahasiswa: { Mandiri: 250_000, Fleksibel: 100_000 },
  Dosen: { Mandiri: 1_000_000, Fleksibel: 250_000 },
}
export type Pendaftar = {
  id: string
  nama: string
  wa: string
  jurusan: Jurusan
  jalur: Jalur
  kode: string | null
  statusBayar: StatusBayar
  createdAt: string
}

async function req<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) location.assign('/login') // session expired mid-use
  if (!res.ok) throw new Error(data.error ?? (res.status >= 500 ? 'Server belum bisa dihubungi, coba lagi sebentar' : 'Terjadi kesalahan, coba lagi'))
  return data
}

export const listReferrer = () => req<Referrer[]>('/referrer')

// fee is earned only once the pendaftar is Lunas
export function feeReferrer(r: Referrer, pendaftar: Pendaftar[]) {
  return pendaftar
    .filter((p) => p.kode === r.kode && p.statusBayar === 'Lunas')
    .reduce((sum, p) => sum + FEE[r.peran][p.jalur], 0)
}

export const simpanReferrer = (input: { id?: string; nama: string; wa: string; rekening: string; peran: Peran }) =>
  input.id ? req<Referrer>(`/referrer/${input.id}`, 'PUT', input) : req<Referrer>('/referrer', 'POST', input)

export const hapusReferrer = (id: string) => req<void>(`/referrer/${id}`, 'DELETE')

export async function catatKlik(kode: string) {
  // count one klik per browser session, so refreshing the landing page does not inflate it
  const flag = `uisb.klik.${kode}`
  if (sessionStorage.getItem(flag)) return
  sessionStorage.setItem(flag, '1')
  await req('/klik', 'POST', { kode }).catch(() => {}) // a failed count must never break the landing page
}

export const kodeAda = (kode: string) => req<{ ada: boolean }>(`/kode/${encodeURIComponent(kode)}`).then((r) => r.ada)

export const daftar = (input: { nama: string; wa: string; jurusan: Jurusan; jalur: Jalur; kode?: string | null }) => req<Pendaftar>('/daftar', 'POST', input)

export const listPendaftar = () => req<Pendaftar[]>('/pendaftar')

export const ubahStatus = (id: string, statusBayar: StatusBayar) => req<void>(`/pendaftar/${id}`, 'PATCH', { statusBayar })

// ringkasan: numbers for the dashboard home. top = 5 referrers by fee, then by daftar.
export function ringkasan(referrers: Referrer[], pendaftar: Pendaftar[]) {
  const hitung = <K extends string>(keys: readonly K[], pick: (p: Pendaftar) => K) =>
    Object.fromEntries(keys.map((k) => [k, pendaftar.filter((p) => pick(p) === k).length])) as Record<K, number>
  const per = referrers.map((r) => ({
    nama: r.nama,
    peran: r.peran,
    daftar: pendaftar.filter((p) => p.kode === r.kode).length,
    fee: feeReferrer(r, pendaftar),
  }))
  return {
    total: pendaftar.length,
    lunas: pendaftar.filter((p) => p.statusBayar === 'Lunas').length,
    belum: pendaftar.filter((p) => p.statusBayar === 'Belum Bayar').length,
    batal: pendaftar.filter((p) => p.statusBayar === 'Batal').length,
    totalFee: per.reduce((sum, r) => sum + r.fee, 0),
    perJurusan: hitung(JURUSAN, (p) => p.jurusan),
    perJalur: hitung(JALUR, (p) => p.jalur),
    top: per.sort((a, b) => b.fee - a.fee || b.daftar - a.daftar).slice(0, 5),
  }
}
