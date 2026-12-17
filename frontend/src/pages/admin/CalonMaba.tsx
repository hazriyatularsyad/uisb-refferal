// Calon Mahasiswa: follow-up worklist. Filter by status (with counts) and search; WhatsApp and status change per row. ?ref=KODE filters by referrer.
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { MessageCircle, X } from 'lucide-react'
import { STATUS_BAYAR, listPendaftar, listReferrer, ubahStatus, type Pendaftar, type Referrer, type StatusBayar } from '@/lib/api'
import { waHref } from '@/lib/format'
import { cn } from '@/lib/utils'
import PageHead from './PageHead'
import Pager, { PER_PAGE } from './Pager'

const dot: Record<StatusBayar, string> = {
  'Belum Bayar': 'bg-brass',
  Lunas: 'bg-plum',
  Batal: 'border-2 border-ink2 bg-transparent',
}

export default function CalonMaba() {
  const [params] = useSearchParams()
  const ref = params.get('ref')
  const [list, setList] = useState<Pendaftar[] | null>(null)
  const [referrer, setReferrer] = useState<Referrer[]>([])
  const [tab, setTab] = useState<StatusBayar | 'Semua'>('Semua')
  const [cari, setCari] = useState('')
  const [page, setPage] = useState(1)

  const muat = () => Promise.all([listPendaftar(), listReferrer()]).then(([p, r]) => (setList(p), setReferrer(r)))
  useEffect(() => void muat(), [])

  const namaRef = (kode: string | null) => referrer.find((r) => r.kode === kode)?.nama ?? (kode ? kode : 'Tanpa referrer')
  const dasar = (list ?? []).filter((p) => !ref || p.kode === ref)
  const q = cari.trim().toLowerCase()
  const tampil = dasar.filter((p) => (tab === 'Semua' || p.statusBayar === tab) && (!q || p.nama.toLowerCase().includes(q) || p.wa.includes(q)))
  const hal = Math.min(page, Math.max(1, Math.ceil(tampil.length / PER_PAGE)))
  const baris = tampil.slice((hal - 1) * PER_PAGE, hal * PER_PAGE)
  const hitung = (s: StatusBayar | 'Semua') => (s === 'Semua' ? dasar.length : dasar.filter((p) => p.statusBayar === s).length)

  async function ganti(p: Pendaftar, s: StatusBayar) {
    await ubahStatus(p.id, s)
    toast.success(`Status ${p.nama}: ${s}`)
    muat()
  }

  return (
    <div className="grid gap-6">
      <PageHead title="Calon Mahasiswa" hint="Hubungi pendaftar dan perbarui status pembayarannya." />

      {ref && (
        <p className="flex w-fit items-center gap-2 border border-plum px-3 py-1.5 text-sm font-semibold text-plum">
          Referrer: {namaRef(ref)}
          <Link to="/admin/calon-maba" aria-label="Hapus filter referrer"><X className="size-4" /></Link>
        </p>
      )}

    <section className="neo-raised grid gap-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter status" className="neo-inset grid w-full grid-cols-2 gap-1 rounded-2xl p-1 sm:flex sm:w-auto sm:flex-wrap">
          {(['Semua', ...STATUS_BAYAR] as const).map((s) => (
            <button
              key={s}
              aria-pressed={tab === s}
              onClick={() => (setTab(s), setPage(1))}
              className={cn('min-h-10 rounded-xl px-4 text-sm font-semibold', tab === s ? 'neo-sm text-plum' : 'text-ink2 hover:text-ink')}
            >
              {s} <span className="tabular-nums">({hitung(s)})</span>
            </button>
          ))}
        </div>
        <input type="search" value={cari} onChange={(e) => (setCari(e.target.value), setPage(1))} placeholder="Cari nama atau nomor WA" aria-label="Cari pendaftar" className="field field-sm w-full md:w-64" />
      </div>

      <div>
        <div className="hidden grid-cols-[2.5rem_1.6fr_1.4fr_1fr_6rem_9rem_7rem] gap-4 border-b-2 border-brass px-2 pb-2 text-sm text-ink2 md:grid">
          <span>No</span><span>Nama</span><span>Program studi</span><span>Referrer</span><span>Tanggal</span><span>Status</span><span><span className="sr-only">Aksi</span></span>
        </div>
        <ul className="border-t border-ink/15 md:border-t-0">
          {baris.map((p, i) => (
            <li key={p.id} className="row-hover grid gap-x-4 gap-y-2 border-b border-ink/10 px-2 py-3 md:grid-cols-[2.5rem_1.6fr_1.4fr_1fr_6rem_9rem_7rem] md:items-center">
              <p className="text-sm tabular-nums text-ink2"><span className="md:hidden">No </span>{(hal - 1) * PER_PAGE + i + 1}</p>
              <div>
                <p className="font-semibold">{p.nama}</p>
                <p className="text-sm tabular-nums text-ink2">{p.wa}</p>
              </div>
              <p className="text-sm">{p.jurusan}<span className="text-ink2">, {p.jalur}</span></p>
              <p className="text-sm text-ink2">{namaRef(p.kode)}</p>
              <p className="text-sm tabular-nums text-ink2">{new Date(p.createdAt).toLocaleDateString('id-ID')}</p>
              <div className="flex items-center gap-2">
                <span className={cn('size-2.5 shrink-0 rounded-full', dot[p.statusBayar])} aria-hidden />
                <select value={p.statusBayar} onChange={(e) => ganti(p, e.target.value as StatusBayar)} className="field field-sm" aria-label={`Status pembayaran ${p.nama}`}>
                  {STATUS_BAYAR.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <a href={waHref(p.wa)} target="_blank" rel="noreferrer" className="btn btn-line btn-sm" aria-label={`Hubungi ${p.nama} lewat WhatsApp`}>
                <MessageCircle className="size-4" aria-hidden /> Hubungi
              </a>
            </li>
          ))}
        </ul>
        {list && tampil.length === 0 && (
          <p className="py-12 text-center text-ink2">
            {dasar.length === 0 ? `Belum ada pendaftar${ref ? ' dari referrer ini' : ''}.` : 'Tidak ada pendaftar yang cocok dengan filter.'}
          </p>
        )}
        <Pager page={hal} total={tampil.length} onPage={setPage} />
      </div>
    </section>
    </div>
  )
}
