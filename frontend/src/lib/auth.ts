// auth: admin session via Better Auth's HTTP endpoints (cookie based), plain fetch so no client library is needed
export type Admin = { name: string; email: string }

export async function sesiAdmin(): Promise<Admin | null> {
  const res = await fetch('/api/auth/get-session').catch(() => null)
  const data = res?.ok ? await res.json().catch(() => null) : null
  return data?.user ? { name: data.user.name, email: data.user.email } : null
}

export const KREDENSIAL_SALAH = 'Email atau password salah'

export async function masuk(email: string, password: string) {
  const res = await fetch('/api/auth/sign-in/email', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }).catch(() => null)
  if (!res) throw new Error('Server tidak bisa dihubungi')
  if (!res.ok) throw new Error(res.status === 429 ? 'Terlalu banyak percobaan, tunggu sebentar' : KREDENSIAL_SALAH)
}

export const keluar = () => fetch('/api/auth/sign-out', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
