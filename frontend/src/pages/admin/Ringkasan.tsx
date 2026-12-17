// Ringkasan: neomorphic analytics home. KPIs, registrations per day, payment status donut, breakdown per jurusan/jalur, follow-up list, top referrers.
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Minus, MessageCircle, Users, Wallet } from 'lucide-react'
import { FEE, JURUSAN, listPendaftar, listReferrer, ringkasan, ubahStatus, type Pendaftar, type Referrer } from '@/lib/api'
import { rupiah, rupiahRingkas, waHref } from '@/lib/format'
import PageHead from './PageHead'
import { DayBars, Donut, HBars, LineChart, StackedBars, type Bar } from './charts'

const HARI = 10
type Data = { r: ReturnType<typeof ringkasan>; p: Pendaftar[]; refs: Referrer[]; harian: Bar[]; kumulatif: Bar[] }

function harian(p: Pendaftar[]): Bar[] {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  const hitung = new Map<string, number>()
  p.forEach((x) => hitung.set(key(new Date(x.createdAt)), (hitung.get(key(new Date(x.createdAt))) ?? 0) + 1))
  return Array.from({ length: HARI }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (HARI - 1 - i))
    return { label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), n: hitung.get(key(d)) ?? 0 }
  })
}

function kumulatif(p: Pendaftar[]): Bar[] {
  const awal = new Date()
  awal.setDate(awal.getDate() - (HARI - 1))
  awal.setHours(0, 0, 0, 0)
  let acc = p.filter((x) => new Date(x.createdAt) < awal).length
  return harian(p).map((d) => ({ label: d.label, n: (acc += d.n) }))
}

type Tren = { pct: number | null; baru: boolean; spark: number[] }

/** 7 days vs the 7 days before: percent change plus the last 7 daily values for the sparkline. */
function tren(p: Pendaftar[], ambil: (x: Pendaftar) => number): Tren {
  const mulai = new Date()
  mulai.setHours(0, 0, 0, 0)
  const hari = Array<number>(14).fill(0)
  p.forEach((x) => {
    const d = new Date(x.createdAt)
    d.setHours(0, 0, 0, 0)
    const i = 13 - Math.round((mulai.getTime() - d.getTime()) / 864e5)
    if (i >= 0 && i < 14) hari[i] += ambil(x)
  })
  const prev = hari.slice(0, 7).reduce((a, b) => a + b, 0)
  const cur = hari.slice(7).reduce((a, b) => a + b, 0)
  return { pct: prev ? Math.round(((cur - prev) / prev) * 100) : cur ? null : 0, baru: !prev && cur > 0, spark: hari.slice(7) }
}

function Spark({ data }: { data: number[] }) {
  const max = Math.max(1, ...data)
  const pts = data.map((n, i) => `${(i / (data.length - 1)) * 56},${22 - (n / max) * 18}`).join(' ')
  return (
    <svg viewBox="0 0 56 24" className="h-6 w-14" aria-hidden>
      <polyline points={pts} fill="none" stroke="oklch(0.38 0.15 300)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

function Trend({ t }: { t: Tren }) {
  const naik = t.baru || (t.pct ?? 0) > 0
  const turun = (t.pct ?? 0) < 0
  const Icon = naik ? ArrowUpRight : turun ? ArrowDownRight : Minus
  const teks = t.baru ? 'Baru' : `${naik ? '+' : ''}${t.pct}%`
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1" aria-label={`${teks} dibanding 7 hari sebelumnya`}>
      <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-sm font-bold tabular-nums ${naik ? 'bg-plum text-white' : turun ? 'bg-brass text-ink' : 'neo-inset text-ink2'}`}>
        <Icon className="size-4" aria-hidden /> {teks}
      </span>
      <Spark data={t.spark} />
    </div>
  )
}

const Card = ({ title, hint, children, className = '' }: { title: string; hint?: string; children: ReactNode; className?: string }) => (
  <section className={`neo-raised p-5 md:p-6 ${className}`}>
    <h2 className="text-2xl font-extrabold text-plum-deep">{title}</h2>
    {hint && <p className="mt-1 text-base text-ink2">{hint}</p>}
    <div className="mt-5">{children}</div>
  </section>
)

function Kpi({ icon: Icon, label, value, note, trend }: { icon: ComponentType<{ className?: string }>; label: string; value: string; note: string; trend: Tren }) {
  return (
    <div className="neo-raised p-4 md:p-5 xl:p-4">
      <div className="flex items-start gap-3">
        <span className="neo-inset grid size-11 shrink-0 place-items-center rounded-full text-plum ring-2 ring-brass"><Icon className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-base font-semibold leading-tight text-ink">{label}</p>
          <Trend t={trend} />
        </div>
      </div>
      <p className="serif mt-3 whitespace-nowrap text-3xl font-extrabold leading-tight tabular-nums text-plum-deep sm:text-4xl xl:text-3xl 2xl:text-4xl">{value}</p>
      <p className="text-sm text-ink2">{note}</p>
    </div>
  )
}

export default function Ringkasan() {
  const [data, setData] = useState<Data | null>(null)
  const muat = () => Promise.all([listReferrer(), listPendaftar()]).then(([refs, p]) => setData({ r: ringkasan(refs, p), p, refs, harian: harian(p), kumulatif: kumulatif(p) }))
  useEffect(() => void muat(), [])
  if (!data) return null
  const { r, p, refs, harian: hr, kumulatif: kum } = data
  const belum = p.filter((x) => x.statusBayar === 'Belum Bayar')
  const tPeran = new Map(refs.map((x) => [x.kode, x.peran]))
  const tr = {
    total: tren(p, () => 1),
    lunas: tren(p, (x) => (x.statusBayar === 'Lunas' ? 1 : 0)),
    belum: tren(p, (x) => (x.statusBayar === 'Belum Bayar' ? 1 : 0)),
    fee: tren(p, (x) => (x.statusBayar === 'Lunas' && x.kode && tPeran.has(x.kode) ? FEE[tPeran.get(x.kode)!][x.jalur] : 0)),
  }
  const persen = r.total ? Math.round((r.lunas / r.total) * 100) : 0

  async function lunas(x: Pendaftar) {
    await ubahStatus(x.id, 'Lunas')
    toast.success(`${x.nama} ditandai Lunas`)
    muat()
  }

  const maxFee = Math.max(1, ...r.top.map((t) => t.fee))

  return (
    <div className="grid gap-6">
      <PageHead
        title="Ringkasan"
        hint={r.total ? `${r.total} pendaftar, ${r.lunas} lunas (${persen}%). ${r.belum} menunggu pembayaran${r.batal ? `, ${r.batal} batal` : ''}.` : 'Belum ada pendaftar.'}
      />

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <Kpi icon={Users} label="Total pendaftar" trend={tr.total} value={String(r.total)} note="semua jalur dan jurusan" />
        <Kpi icon={CheckCircle2} label="Lunas" trend={tr.lunas} value={String(r.lunas)} note={`${persen}% dari total`} />
        <Kpi icon={Clock} label="Belum bayar" trend={tr.belum} value={String(r.belum)} note="perlu dihubungi" />
        <Kpi icon={Wallet} label="Total fee referrer" trend={tr.fee} value={rupiahRingkas(r.totalFee)} note={`${rupiah(r.totalFee)}, dari pendaftar lunas`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Pendaftar per hari" hint={`${HARI} hari terakhir`}>
          <DayBars data={hr} unit="pendaftar" />
        </Card>
        <Card title="Status pembayaran" hint="Perbandingan seluruh pendaftar">
          <Donut
            total={r.total}
            parts={[
              { label: 'Lunas', n: r.lunas, color: 'oklch(0.38 0.15 300)' },
              { label: 'Belum bayar', n: r.belum, color: 'oklch(0.8 0.15 82)' },
              { label: 'Batal', n: r.batal, color: 'oklch(0.6 0.02 300)' },
            ]}
          />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Pertumbuhan pendaftar" hint="Total yang terkumpul, 10 hari terakhir">
          <LineChart data={kum} unit="pendaftar" />
        </Card>
        <Card title="Per jalur" hint="Mandiri dan Fleksibel">
          <Donut
            total={r.total}
            parts={[
              { label: 'Mandiri', n: r.perJalur.Mandiri ?? 0, color: 'oklch(0.38 0.15 300)' },
              { label: 'Fleksibel', n: r.perJalur.Fleksibel ?? 0, color: 'oklch(0.8 0.15 82)' },
            ]}
          />
        </Card>
      </div>

      <Card title="Per jurusan" hint="Jumlah pendaftar tiap program studi, dibagi menurut status pembayaran">
        <StackedBars
          parts={[
            { label: 'Lunas', color: 'oklch(0.38 0.15 300)' },
            { label: 'Belum bayar', color: 'oklch(0.8 0.15 82)' },
            { label: 'Batal', color: 'oklch(0.6 0.02 300)' },
          ]}
          rows={JURUSAN.map((j) => ({ label: j, v: (['Lunas', 'Belum Bayar', 'Batal'] as const).map((s) => p.filter((x) => x.jurusan === j && x.statusBayar === s).length) }))}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Menunggu pembayaran" hint="Hubungi lewat WhatsApp, lalu tandai lunas">
          {belum.length === 0 ? (
            <p className="py-6 text-center text-ink2">Tidak ada yang menunggu pembayaran.</p>
          ) : (
            <ul className="grid gap-1">
              {belum.slice(0, 5).map((x) => (
                <li key={x.id} className="row-hover flex flex-wrap items-center justify-between gap-3 px-2 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{x.nama}</p>
                    <p className="text-sm text-ink2">{x.jurusan}, {x.jalur}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={waHref(x.wa)} target="_blank" rel="noreferrer" className="btn btn-line btn-sm" aria-label={`Hubungi ${x.nama} lewat WhatsApp`}><MessageCircle className="size-4" aria-hidden /> Hubungi</a>
                    <button onClick={() => lunas(x)} className="btn btn-solid btn-sm">Tandai Lunas</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {belum.length > 5 && <Link to="/admin/calon-maba" className="mt-4 inline-block text-sm font-semibold text-plum underline">Lihat semua ({belum.length})</Link>}
        </Card>
        <Card title="Referrer teratas" hint="Fee dari pendaftar yang sudah lunas">
          {r.top.length === 0 ? (
            <p className="py-6 text-center text-ink2">Belum ada referrer.</p>
          ) : (
            <HBars data={r.top.map((t) => ({ label: t.nama, n: t.fee, hint: `${t.peran}, ${t.daftar} daftar` }))} max={maxFee} format={rupiah} />
          )}
          <Link to="/admin/referral" className="mt-4 inline-block text-sm font-semibold text-plum underline">Kelola {refs.length} referrer</Link>
        </Card>
      </div>
    </div>
  )
}
