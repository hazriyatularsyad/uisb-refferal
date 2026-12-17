// Login: admin sign-in (email + password). Only the PMB admin has an account; there is no sign-up.
// Wrong credentials are reported under the password field and never say which of the two was wrong (avoids revealing valid emails).
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { KREDENSIAL_SALAH, masuk } from '@/lib/auth'

type Galat = { email?: string; password?: string; umum?: string }

export default function Login() {
  const nav = useNavigate()
  const [galat, setGalat] = useState<Galat>({})
  const [lihat, setLihat] = useState(false)
  const [busy, setBusy] = useState(false)

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')).trim()
    const password = String(f.get('password'))
    const g: Galat = {}
    if (!email) g.email = 'Email wajib diisi'
    else if (!/^\S+@\S+\.\S+$/.test(email)) g.email = 'Format email tidak valid, contoh nama@domain.com'
    if (!password) g.password = 'Password wajib diisi'
    setGalat(g)
    if (g.email || g.password) return
    setBusy(true)
    try {
      await masuk(email, password)
      nav('/admin', { replace: true })
    } catch (err) {
      const pesan = err instanceof Error ? err.message : 'Gagal masuk'
      setGalat(pesan === KREDENSIAL_SALAH ? { email: ' ', password: pesan } : { umum: pesan }) // ' ' only marks the email field red
      setBusy(false)
    }
  }

  const pesan = 'mt-1.5 text-base font-semibold text-red-700'

  return (
    <div className="doc adm grid min-h-[100dvh] place-items-center p-4">
      <form onSubmit={kirim} noValidate className="neo-raised w-full max-w-sm space-y-5 p-6 md:p-8">
        <img src="/brand/logo-uisb.png" alt="Universitas Islam Sumatera Barat" width={290} height={128} className="h-12 w-auto" />
        <div>
          <h1 className="serif text-2xl font-extrabold text-plum-deep">Masuk Panel PMB</h1>
          <p className="mt-1 text-base text-ink2">Khusus admin. Data referral dan calon mahasiswa hanya bisa dilihat setelah masuk.</p>
        </div>
        <div>
          <label htmlFor="email" className="block text-base font-semibold">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" aria-invalid={!!galat.email} aria-describedby="email-galat" className="field mt-1.5 w-full" />
          {galat.email?.trim() && <p id="email-galat" role="alert" className={pesan}>{galat.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="block text-base font-semibold">Password</label>
          <div className="relative mt-1.5">
            <input id="password" name="password" type={lihat ? 'text' : 'password'} autoComplete="current-password" aria-invalid={!!galat.password} aria-describedby="password-galat" className="field w-full pr-12" />
            <button type="button" onClick={() => setLihat((v) => !v)} aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={lihat} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-ink2 hover:text-plum">
              {lihat ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </div>
          {galat.password && <p id="password-galat" role="alert" className={pesan}>{galat.password}</p>}
        </div>
        {galat.umum && <p role="alert" className="text-base font-semibold text-red-700">{galat.umum}</p>}
        <button disabled={busy} className="btn btn-solid w-full justify-center gap-2 disabled:opacity-60">
          <LogIn className="size-4" aria-hidden /> {busy ? 'Memeriksa...' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}
