// app.test: API behaviour against a real Postgres (set DATABASE_URL to a throwaway db, never Neon prod)
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from './app.ts'
import { createAuth } from './auth.ts'
import { prisma } from './db.ts'

const maba = { nama: 'Rahmat Hidayat', wa: '081234567890', jurusan: 'Ilmu Hukum', jalur: 'Mandiri' }
const ref = { nama: 'Budi Santoso', wa: '081277788899', rekening: 'BSI 7123456789', peran: 'Mahasiswa' }
const json = (method: string, body?: unknown, cookie = '') =>
  ({ method, headers: { 'content-type': 'application/json', cookie }, body: body === undefined || method === 'GET' ? undefined : JSON.stringify(body) })

let cookie = ''

beforeAll(async () => {
  await prisma.user.deleteMany()
  await createAuth(false).api.signUpEmail({ body: { email: 'admin@test.id', password: 'rahasia-123', name: 'Admin' } })
  const res = await app.request('/api/auth/sign-in/email', json('POST', { email: 'admin@test.id', password: 'rahasia-123' }))
  expect(res.status).toBe(200)
  cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
})

beforeEach(async () => {
  await prisma.pendaftar.deleteMany()
  await prisma.referrer.deleteMany()
})

describe('api', () => {
  it('rejects admin routes without a session', async () => {
    for (const [m, p] of [['GET', '/api/referrer'], ['POST', '/api/referrer'], ['GET', '/api/pendaftar'], ['PATCH', '/api/pendaftar/x']]) {
      expect((await app.request(p, json(m, {}))).status).toBe(401)
    }
  })

  it('closes public sign-up', async () => {
    const res = await app.request('/api/auth/sign-up/email', json('POST', { email: 'x@y.id', password: 'rahasia-123', name: 'X' }))
    expect(res.status).not.toBe(200)
    expect(await prisma.user.count({ where: { email: 'x@y.id' } })).toBe(0)
  })

  it('credits klik and pendaftaran to the referrer by kode', async () => {
    const r = await (await app.request('/api/referrer', json('POST', ref, cookie))).json()
    expect(r.kode).toMatch(/^[A-Z2-9]{6}$/)
    expect(await (await app.request(`/api/kode/${r.kode}`)).json()).toEqual({ ada: true })
    await app.request('/api/klik', json('POST', { kode: r.kode }))
    const res = await app.request('/api/daftar', json('POST', { ...maba, kode: r.kode }))
    expect(res.status).toBe(201)
    const [list] = await (await app.request('/api/referrer', json('GET', undefined, cookie))).json()
    expect(list.klik).toBe(1)
    const [p] = await (await app.request('/api/pendaftar', json('GET', undefined, cookie))).json()
    expect(p).toMatchObject({ kode: r.kode, statusBayar: 'Belum Bayar' })
  })

  it('stores an unknown kode as no referrer and validates input', async () => {
    const ok = await (await app.request('/api/daftar', json('POST', { ...maba, kode: 'ZZZZZZ' }))).json()
    expect(ok.kode).toBeNull()
    for (const bad of [{ ...maba, nama: ' ' }, { ...maba, wa: '123' }, { ...maba, jurusan: 'Kedokteran' }, { ...maba, jalur: 'VIP' }]) {
      expect((await app.request('/api/daftar', json('POST', bad))).status).toBe(400)
    }
  })

  it('updates payment status, edits and deletes referrer', async () => {
    const r = await (await app.request('/api/referrer', json('POST', ref, cookie))).json()
    const p = await (await app.request('/api/daftar', json('POST', { ...maba, kode: r.kode }))).json()
    expect((await app.request(`/api/pendaftar/${p.id}`, json('PATCH', { statusBayar: 'Lunas' }, cookie))).status).toBe(200)
    expect((await app.request(`/api/pendaftar/${p.id}`, json('PATCH', { statusBayar: 'Gratis' }, cookie))).status).toBe(400)
    const edit = await (await app.request(`/api/referrer/${r.id}`, json('PUT', { ...ref, peran: 'Dosen' }, cookie))).json()
    expect(edit).toMatchObject({ peran: 'Dosen', kode: r.kode })
    await app.request(`/api/referrer/${r.id}`, json('DELETE', undefined, cookie))
    const [kept] = await (await app.request('/api/pendaftar', json('GET', undefined, cookie))).json()
    expect(kept).toMatchObject({ statusBayar: 'Lunas', kode: null })
  })
})
