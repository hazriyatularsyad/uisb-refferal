// Data Referral: CRUD referrer + copy link referral, with status (peran), daftar and fee.
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PERAN, feeReferrer, hapusReferrer, listPendaftar, listReferrer, simpanReferrer, type Pendaftar, type Peran, type Referrer } from '@/lib/api'
import { rupiah } from '@/lib/format'
import PageHead from './PageHead'
import Pager, { PER_PAGE } from './Pager'

const linkReferral = (kode: string) => `${location.origin}/?ref=${kode}`
const grid = 'md:grid-cols-[2.5rem_1.6fr_6rem_1.3fr_7rem_4rem_7.5rem_5rem]'

export default function Referral() {
  const [list, setList] = useState<Referrer[] | null>(null)
  const [daftar, setDaftar] = useState<Pendaftar[]>([])
  const [page, setPage] = useState(1)
  const [edit, setEdit] = useState<Referrer | 'baru' | null>(null)

  const muat = () => Promise.all([listReferrer(), listPendaftar()]).then(([r, p]) => (setList(r), setDaftar(p)))
  useEffect(() => void muat(), [])

  const maxPage = Math.max(1, Math.ceil((list?.length ?? 0) / PER_PAGE))
  const hal = Math.min(page, maxPage)
  const tampil = list?.slice((hal - 1) * PER_PAGE, hal * PER_PAGE)

  async function hapus(r: Referrer) {
    if (!confirm(`Hapus referrer ${r.nama}? Link ${r.kode} tidak akan tercatat lagi.`)) return
    await hapusReferrer(r.id)
    toast.success('Referrer dihapus')
    muat()
  }

  async function salin(kode: string) {
    await navigator.clipboard.writeText(linkReferral(kode))
    toast.success('Link referral disalin')
  }

  return (
    <div className="grid gap-6">
      <PageHead title="Data Referral" hint="Bagikan link ke referrer. Pendaftaran lewat link tercatat otomatis.">
        <button onClick={() => setEdit('baru')} className="btn btn-solid btn-sm"><Plus className="size-4" aria-hidden /> Tambah Referrer</button>
      </PageHead>

      <section className="neo-raised p-5 md:p-6">
        <div className={`hidden gap-4 border-b-2 border-brass px-2 pb-2 text-sm text-ink2 md:grid ${grid}`}>
          <span>No</span><span>Referrer</span><span>Status</span><span>No Rekening</span><span>Link referral</span><span className="text-right">Daftar</span><span className="text-right">Fee</span><span><span className="sr-only">Aksi</span></span>
        </div>
        <ul className="border-t border-ink/15 md:border-t-0">
          {tampil?.map((r, i) => {
            const n = daftar.filter((p) => p.kode === r.kode).length
            return (
              <li key={r.id} className={`row-hover grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-b border-ink/10 px-2 py-3 md:items-center ${grid}`}>
                <p className="col-span-2 md:col-span-1 text-sm tabular-nums text-ink2"><span className="md:hidden">No </span>{(hal - 1) * PER_PAGE + i + 1}</p>
                <div className="col-span-2 md:col-span-1">
                  <p className="font-semibold">{r.nama}</p>
                  <p className="text-sm text-ink2">{r.wa}</p>
                </div>
                <p className="col-span-2 md:col-span-1 text-sm">{r.peran}</p>
                <p className="col-span-2 md:col-span-1 text-sm"><span className="text-ink2 md:hidden">Rekening </span>{r.rekening}</p>
                <div className="col-span-2 md:col-span-1">
                  <button onClick={() => salin(r.kode)} className="btn btn-line btn-sm" aria-label={`Salin link referral ${r.nama}`}>
                    <Copy className="size-4" aria-hidden /> <span className="font-mono">{r.kode}</span>
                  </button>
                </div>
                <p className="text-sm tabular-nums md:text-right">
                  <span className="text-ink2 md:hidden">Daftar </span>
                  <Link to={`/admin/calon-maba?ref=${r.kode}`} className="font-semibold text-plum underline">{n}</Link>
                </p>
                <p className="whitespace-nowrap font-semibold tabular-nums md:text-right"><span className="font-normal text-ink2 md:hidden">Fee </span>{rupiah(feeReferrer(r, daftar))}</p>
                <div className="col-span-2 md:col-span-1 flex gap-1 md:justify-end">
                  <button onClick={() => setEdit(r)} className="btn btn-sm min-w-9 border-transparent px-2 text-ink2 hover:text-plum" aria-label={`Edit ${r.nama}`}><Pencil className="size-4" /></button>
                  <button onClick={() => hapus(r)} className="btn btn-sm min-w-9 border-transparent px-2 text-destructive" aria-label={`Hapus ${r.nama}`}><Trash2 className="size-4" /></button>
                </div>
              </li>
            )
          })}
        </ul>
        {list?.length === 0 && <p className="border-b border-ink/10 py-12 text-center text-ink2">Belum ada referrer. Klik "Tambah Referrer" untuk membuat link pertama.</p>}
      <Pager page={hal} total={list?.length ?? 0} onPage={setPage} />
      </section>

      <FormReferrer data={edit} onClose={() => setEdit(null)} onSaved={() => (setEdit(null), muat())} />
    </div>
  )
}

function FormReferrer({ data, onClose, onSaved }: { data: Referrer | 'baru' | null; onClose: () => void; onSaved: () => void }) {
  const r = data === 'baru' ? null : data
  const [error, setError] = useState('')
  const [peran, setPeran] = useState<Peran>('Mahasiswa')
  useEffect(() => setPeran(r?.peran ?? 'Mahasiswa'), [r])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try {
      await simpanReferrer({ id: r?.id, nama: String(f.get('nama')), wa: String(f.get('wa')), rekening: String(f.get('rekening')), peran })
      toast.success(r ? 'Referrer diperbarui' : 'Referrer ditambahkan')
      setError('')
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const label = 'text-sm font-semibold'
  return (
    <Dialog open={data !== null} onOpenChange={(o) => !o && (setError(''), onClose())}>
      <DialogContent className="doc adm neo-raised border-0">
        <DialogHeader>
          <DialogTitle className="serif text-2xl font-bold">{r ? 'Edit Referrer' : 'Tambah Referrer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-2"><label htmlFor="r-nama" className={label}>Nama</label><input id="r-nama" name="nama" defaultValue={r?.nama} required className="field" /></div>
          <div className="grid gap-2"><label htmlFor="r-wa" className={label}>No WA</label><input id="r-wa" name="wa" defaultValue={r?.wa} inputMode="tel" placeholder="081234567890" required className="field" /></div>
          <div className="grid gap-2">
            <label htmlFor="r-peran" className={label}>Status</label>
            <select id="r-peran" value={peran} onChange={(e) => setPeran(e.target.value as Peran)} className="field">
              {PERAN.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="grid gap-2"><label htmlFor="r-rek" className={label}>No Rekening</label><input id="r-rek" name="rekening" defaultValue={r?.rekening} placeholder="BSI 7123456789 a.n. Nama" required className="field" /></div>
          {error && <p className="text-sm font-semibold text-destructive" role="alert">{error}</p>}
          <DialogFooter><button type="submit" className="btn btn-solid">Simpan</button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
