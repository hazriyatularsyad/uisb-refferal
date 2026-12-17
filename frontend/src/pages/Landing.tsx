// Landing: PMB UISB sale page, styled as a printed admissions form. ?ref=KODE is remembered and credited when the form is submitted.
import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { MessageCircle, Plus } from 'lucide-react'
import { JALUR, JURUSAN, catatKlik, daftar, kodeAda, type Jalur, type Jurusan } from '@/lib/api'

const K_REF = 'uisb.ref'
const WA = '628116655515' // 0811-6655-515, official PMB contact
const wa = (text?: string) => `https://wa.me/${WA}${text ? `?text=${encodeURIComponent(text)}` : ''}`
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Universitas+Islam+Sumatera+Barat+Padang'

const NAV = [['Program Studi', '#prodi'], ['Biaya', '#biaya'], ['Alur', '#alur'], ['Kontak', '#kontak'], ['FAQ', '#faq']]

const TANGGAL = [
  ['Pendaftaran dibuka', '9 November 2026'],
  ['Jalur Mandiri ditutup', '31 Maret 2027'],
  ['Perkuliahan dimulai', '1 September 2027'],
]

// TODO(copy): Teknik Informatika and Psikologi lines are official; confirm the other three with the PMB team
const PRODI: { nama: Jurusan; ket: string }[] = [
  { nama: 'Sistem Informasi', ket: 'Merancang sistem dan data untuk kebutuhan bisnis.' },
  { nama: 'Teknik Informatika', ket: 'IT Mobility dan IoT, Software Engineering, dan AI. 146 SKS, gelar S.Kom.' },
  { nama: 'Ilmu Hukum', ket: 'Memahami hukum dan beracara di dunia nyata.' },
  { nama: 'Psikologi', ket: 'Lima cabang keilmuan berbasis praktik.' },
  { nama: 'Kesehatan Masyarakat', ket: 'Menjaga kesehatan warga lewat pencegahan.' },
]

const JALUR_KET: Record<Jalur, string> = {
  Mandiri: 'Jalur reguler untuk lulusan SMA, SMK, MA, atau sederajat.',
  Fleksibel: 'Bagi calon mahasiswa yang bekerja dan membutuhkan jadwal kuliah yang menyesuaikan.',
}

// TODO(data): owner has the tuition numbers but has not sent them. Mandiri formulir fee is official (pmb.uisb.ac.id/jalur-seleksi);
// the Fleksibel formulir fee is unmapped to the 4 official jalur. Empty cells link to WhatsApp until filled.
const BIAYA: Record<Jalur, { daftar: string | null; kuliah: string | null }> = {
  Mandiri: { daftar: 'Rp200.000', kuliah: null },
  Fleksibel: { daftar: null, kuliah: null },
}

const ALUR = [
  ['Isi formulir', 'Pilih program studi dan jalur, lalu kirim data diri Anda pada formulir di halaman ini.'],
  ['Dihubungi tim PMB', 'Tim PMB menghubungi Anda melalui WhatsApp untuk konfirmasi dan arahan.'],
  ['Selesaikan pembayaran', 'Tim PMB menyampaikan cara dan jumlah pembayaran. Statusnya kami catat.'],
  ['Mulai kuliah', 'Setelah pembayaran terkonfirmasi, Anda mengikuti perkuliahan di UISB.'],
]

const FAQ = [
  ['Apa bedanya jalur Mandiri dan Fleksibel?', `Mandiri: ${JALUR_KET.Mandiri} Fleksibel: ${JALUR_KET.Fleksibel}`],
  ['Sistem kuliah apa saja yang tersedia?', 'Tatap muka, online, dan fleksibel. Sistem fleksibel menggabungkan tatap muka dan kelas virtual sesuai waktu mahasiswa.'],
  ['Kapan pendaftaran ditutup?', 'Jalur Mandiri ditutup 31 Maret 2027. Untuk jalur lain, tanyakan tanggalnya kepada tim PMB.'],
  ['Apakah mengisi formulir berarti sudah diterima?', 'Belum. Formulir adalah tanda minat Anda. Tim PMB akan menghubungi Anda untuk langkah berikutnya.'],
  ['Berapa biaya kuliahnya?', 'Lihat bagian Rincian biaya. Jika angkanya belum tampil, tim PMB akan memberikannya lewat WhatsApp sesuai jurusan dan jalur Anda.'],
]

const wrap = 'mx-auto w-full max-w-6xl px-5 md:px-8'
const h2 = 'text-3xl font-bold leading-tight md:text-4xl'

export default function Landing() {
  const [params] = useSearchParams()
  const [kode, setKode] = useState<string | null>(null)

  useEffect(() => {
    const ref = params.get('ref')?.trim().toUpperCase()
    if (ref) {
      localStorage.setItem(K_REF, ref)
      catatKlik(ref)
    }
    const saved = ref || localStorage.getItem(K_REF)
    if (saved) kodeAda(saved).then((ada) => setKode(ada ? saved : null)).catch(() => setKode(null))
  }, [params])

  return (
    <div className="doc min-h-[100dvh]">
      <header className="rule-double z-20 bg-paper md:sticky md:top-0">
        <div className={`${wrap} flex h-16 items-center justify-between gap-6`}>
          <a href="#" aria-label="Universitas Islam Sumatera Barat, ke atas">
            <img src="/brand/logo-uisb.png" alt="Universitas Islam Sumatera Barat" width={290} height={128} className="h-10 w-auto md:h-11" />
          </a>
          <nav aria-label="Menu utama" className="hidden items-center gap-7 text-sm font-semibold md:flex">
            {NAV.map(([t, h]) => (
              <a key={h} href={h} className="py-2 text-ink2 hover:text-plum hover:underline">{t}</a>
            ))}
          </nav>
          <a href="#daftar" className="btn btn-solid min-h-11">Isi Formulir</a>
        </div>
        <nav aria-label="Menu utama" className={`${wrap} flex gap-6 overflow-x-auto pb-3 text-sm font-semibold md:hidden`}>
          {NAV.map(([t, h]) => (
            <a key={h} href={h} className="shrink-0 py-1 text-ink2">{t}</a>
          ))}
        </nav>
      </header>

      <main>
        <section className={`${wrap} pt-12 md:pt-20`}>
          <h1 className="text-[2.5rem] font-bold leading-[1.05] md:text-6xl lg:text-7xl">
            Penerimaan Mahasiswa Baru
            <span className="block text-plum">UISB 2027/2028</span>
          </h1>
          <div className="mt-8 grid gap-10 md:mt-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
            <div>
              <p className="serif text-2xl font-semibold">Semua bisa kuliah.</p>
              <p className="mt-3 max-w-[48ch] text-lg text-ink2">
                Pilih program studi dan jalur yang sesuai, lalu isi formulir. Tim PMB akan menghubungi Anda lewat WhatsApp.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#daftar" className="btn btn-solid">Isi Formulir</a>
                <a href={wa()} className="btn btn-line" target="_blank" rel="noreferrer">
                  <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden /> WhatsApp PMB
                </a>
              </div>
            </div>
            <dl className="self-start border-y-2 border-ink">
              {TANGGAL.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-b border-rule py-4 last:border-b-0">
                  <dt className="text-sm text-ink2">{k}</dt>
                  <dd className="serif text-right text-lg font-semibold md:text-xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="mt-12 md:mt-16">
            {/* provenance: UISB's own photo (video/flyer/bahan/foto-wisuda.jpg), resized to 1400px wide */}
            <img
              src="/brand/lab-komputer.jpg"
              alt="Mahasiswi UISB duduk berhadapan di meja komputer pada sebuah ruang lab"
              width={1400}
              height={933}
              fetchPriority="high"
              className="aspect-[4/3] w-full border border-rule object-cover md:aspect-[21/9]"
            />
            <figcaption className="mt-2 text-sm text-ink2">Lab komputer UISB.</figcaption>
          </figure>
        </section>

        <section id="prodi" className={`${wrap} scroll-mt-24 pt-20 md:pt-28`}>
          <h2 className={h2}>Program studi</h2>
          <p className="mt-3 max-w-[60ch] text-ink2">Institusi dan kelima program studi S1 di bawah ini terakreditasi Baik.</p>
          <ul className="mt-8 border-t-2 border-ink">
            {PRODI.map(({ nama, ket }) => (
              <li key={nama} className="grid gap-1 border-b border-rule py-5 md:grid-cols-[16rem_1fr_11rem] md:items-baseline md:gap-8">
                <h3 className="text-2xl font-semibold">{nama}</h3>
                <p className="text-ink2">{ket}</p>
                <p className="text-sm font-semibold text-plum md:text-right">S1, Akreditasi Baik</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="biaya" className="on-plum mt-20 scroll-mt-16 bg-plum py-16 text-white md:mt-28 md:py-24">
          <div className={wrap}>
            <h2 className={`${h2} text-white`}>Rincian biaya</h2>
            <p className="mt-3 max-w-[60ch] text-white/85">Biaya ditetapkan per jalur. Jalur Mandiri ditutup pada 31 Maret 2027.</p>
            <div className="mt-10 border-t-2 border-brass">
              <div className="hidden grid-cols-3 gap-8 border-b border-white/25 py-3 text-sm text-white/80 md:grid">
                <span>Jalur</span>
                <span>Biaya pendaftaran</span>
                <span>Biaya kuliah</span>
              </div>
              {JALUR.map((j) => (
                <div key={j} className="grid gap-4 border-b border-white/25 py-7 md:grid-cols-3 md:items-center md:gap-8">
                  <div>
                    <h3 className="text-2xl font-semibold">{j}</h3>
                    <p className="mt-1 max-w-[34ch] text-sm text-white/85">{JALUR_KET[j]}</p>
                  </div>
                  {([['Biaya pendaftaran', BIAYA[j].daftar], ['Biaya kuliah', BIAYA[j].kuliah]] as const).map(([label, nilai]) => (
                    <div key={label}>
                      <p className="mb-1 text-sm text-white/80 md:hidden">{label}</p>
                      {nilai ? (
                        <p className="serif text-3xl font-bold">{nilai}</p>
                      ) : (
                        <a href={wa(`Assalamu'alaikum, saya ingin menanyakan ${label.toLowerCase()} jalur ${j} di UISB.`)} target="_blank" rel="noreferrer" className="blank">
                          Tanyakan ke PMB
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-[64ch] text-sm text-white/85">
              Biaya pendaftaran jalur Mandiri bersumber dari pmb.uisb.ac.id. Untuk biaya lain dan kemungkinan keringanan, hubungi PMB.
            </p>
          </div>
        </section>

        <section id="alur" className={`${wrap} scroll-mt-24 pt-20 md:pt-28`}>
          <h2 className={h2}>Alur pendaftaran</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-4">
            {ALUR.map(([judul, ket], i) => (
              <li key={judul} className="border-t-2 border-plum pt-4">
                <span className="serif text-5xl font-bold text-plum" aria-hidden>{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{judul}</h3>
                <p className="mt-1 text-[0.95rem] text-ink2">{ket}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-[64ch] text-ink2">
            Layanan gratis di{' '}
            <a href="https://pmb.uisb.ac.id" target="_blank" rel="noreferrer" className="font-semibold text-plum underline">pmb.uisb.ac.id</a>:
            konsultasi lewat WhatsApp, Tes Minat Bakat, dan Bantu Pilih Jalur.
          </p>
        </section>

        <section id="kontak" className={`${wrap} scroll-mt-24 pt-20 md:pt-28`}>
          <h2 className={h2}>Kontak dan lokasi</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
            <dl className="border-t-2 border-ink">
              <div className="border-b border-rule py-4">
                <dt className="text-sm text-ink2">Rektorat dan Gedung A</dt>
                <dd className="font-semibold">Jl. By Pass Km. 22</dd>
              </div>
              <div className="border-b border-rule py-4">
                <dt className="text-sm text-ink2">Gedung B</dt>
                <dd className="font-semibold">Jl. By Pass No. 23</dd>
              </div>
              <div className="border-b border-rule py-4">
                <dt className="text-sm text-ink2">Wilayah</dt>
                <dd className="font-semibold">Batipuh Panjang, Kec. Koto Tangah, Kota Padang, Sumatera Barat</dd>
              </div>
            </dl>
            <div>
              <dl className="border-t-2 border-ink">
                <div className="border-b border-rule py-4">
                  <dt className="text-sm text-ink2">WhatsApp dan telepon PMB</dt>
                  <dd><a href="tel:+628116655515" className="font-semibold hover:text-plum hover:underline">0811-6655-515</a></dd>
                </div>
                <div className="border-b border-rule py-4">
                  <dt className="text-sm text-ink2">Email</dt>
                  <dd><a href="mailto:salam@uisb.ac.id" className="font-semibold hover:text-plum hover:underline">salam@uisb.ac.id</a></dd>
                </div>
                <div className="border-b border-rule py-4">
                  <dt className="text-sm text-ink2">Situs PMB</dt>
                  <dd><a href="https://pmb.uisb.ac.id" target="_blank" rel="noreferrer" className="font-semibold hover:text-plum hover:underline">pmb.uisb.ac.id</a></dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href={wa()} target="_blank" rel="noreferrer" className="btn btn-solid">Chat WhatsApp</a>
                <a href={MAPS} target="_blank" rel="noreferrer" className="btn btn-line">Buka peta</a>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className={`${wrap} scroll-mt-24 pt-20 md:pt-28`}>
          <h2 className={h2}>Pertanyaan umum</h2>
          <div className="mt-8 max-w-3xl border-t-2 border-ink">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-rule py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus className="size-5 shrink-0 text-plum transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-[62ch] pb-4 text-ink2">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <FormDaftar kode={kode} />
      </main>

      <footer className="border-t-[3px] border-plum bg-paper">
        <div className={`${wrap} flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between`}>
          <img src="/brand/logo-uisb.png" alt="Universitas Islam Sumatera Barat" width={290} height={128} className="h-10 w-auto self-start" />
          <p className="max-w-[44ch] text-sm text-ink2">Jl. By Pass Km. 22, Batipuh Panjang, Koto Tangah, Padang. WhatsApp 0811-6655-515.</p>
          <p className="text-sm text-ink2">Universitas Islam Sumatera Barat</p>
        </div>
      </footer>
    </div>
  )
}

type Tanda = { id: string; nama: string; jurusan: Jurusan; jalur: Jalur; tgl: string }

function FormDaftar({ kode }: { kode: string | null }) {
  const [jurusan, setJurusan] = useState<Jurusan | ''>('')
  const [jalur, setJalur] = useState<Jalur | ''>('')
  const [error, setError] = useState('')
  const [kirim, setKirim] = useState(false)
  const [tanda, setTanda] = useState<Tanda | null>(null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (!jurusan || !jalur) return setError('Pilih jurusan dan jalur terlebih dahulu')
    setError('')
    setKirim(true)
    try {
      const p = await daftar({ nama: String(f.get('nama')), wa: String(f.get('wa')), jurusan, jalur, kode: localStorage.getItem(K_REF) })
      setTanda({
        id: p.id.slice(0, 8).toUpperCase(),
        nama: p.nama,
        jurusan: p.jurusan,
        jalur: p.jalur,
        tgl: new Date(p.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      })
    } catch (err) {
      setError((err as Error).message)
      toast.error((err as Error).message)
    } finally {
      setKirim(false)
    }
  }

  return (
    <section id="daftar" className={`${wrap} scroll-mt-20 py-20 md:py-28`}>
      <div className="mx-auto max-w-3xl border-2 border-ink bg-white">
        <div className="on-plum bg-plum px-6 py-4 text-white md:px-10">
          <h2 className="text-2xl font-bold">{tanda ? 'Tanda terima pendaftaran' : 'Formulir pendaftaran'}</h2>
        </div>
        {tanda ? (
          <div className="p-6 md:p-10" role="status">
            <div className="stamp mb-6 inline-block border-[3px] border-double border-plum px-4 py-1 text-2xl font-bold uppercase tracking-wide text-plum serif">Diterima</div>
            <dl className="border-t-2 border-ink">
              {[['No. tanda terima', tanda.id], ['Nama', tanda.nama], ['Program studi', tanda.jurusan], ['Jalur', tanda.jalur], ['Tanggal', tanda.tgl]].map(([k, v]) => (
                <div key={k} className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[11rem_1fr]">
                  <dt className="text-sm text-ink2">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 max-w-[56ch] text-ink2">Tim PMB akan menghubungi Anda melalui WhatsApp. Anda juga dapat menghubungi kami lebih dahulu.</p>
            <a
              href={wa(`Assalamu'alaikum, saya ${tanda.nama} telah mendaftar PMB UISB (${tanda.jurusan}, jalur ${tanda.jalur}).`)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-solid mt-6"
            >
              <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden /> Konfirmasi lewat WhatsApp
            </a>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-6 p-6 md:p-10">
            <p className="text-ink2">Lengkapi data berikut untuk mendaftar.</p>
            {kode && (
              <div className="flex items-baseline justify-between gap-4 border-y border-rule py-3 text-sm">
                <span className="text-ink2">Direferensikan oleh kode</span>
                <span className="serif text-lg font-bold tracking-wider text-plum">{kode}</span>
              </div>
            )}
            <div className="grid gap-2">
              <label htmlFor="nama" className="text-sm font-semibold">Nama lengkap</label>
              <input id="nama" name="nama" required autoComplete="name" className="field" />
            </div>
            <div className="grid gap-2">
              <label htmlFor="wa" className="text-sm font-semibold">No WhatsApp</label>
              <input id="wa" name="wa" required inputMode="tel" autoComplete="tel" placeholder="081234567890" className="field" />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="jurusan" className="text-sm font-semibold">Program studi</label>
                <select id="jurusan" required value={jurusan} onChange={(e) => setJurusan(e.target.value as Jurusan)} className="field">
                  <option value="" disabled>Pilih program studi</option>
                  {JURUSAN.map((j) => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div className="grid gap-2">
                <label htmlFor="jalur" className="text-sm font-semibold">Jalur</label>
                <select id="jalur" required value={jalur} onChange={(e) => setJalur(e.target.value as Jalur)} className="field">
                  <option value="" disabled>Pilih jalur</option>
                  {JALUR.map((j) => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
            </div>
            {error && <p className="text-sm font-semibold text-destructive" role="alert">{error}</p>}
            <button type="submit" disabled={kirim} className="btn btn-solid">{kirim ? 'Mengirim...' : 'Kirim Formulir'}</button>
          </form>
        )}
      </div>
    </section>
  )
}
