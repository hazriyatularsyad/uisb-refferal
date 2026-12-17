// app: HTTP API. Public: daftar, klik, kode. Everything else needs an admin session.
import { Hono } from 'hono'
import { auth } from './auth.ts'
import { prisma } from './db.ts'
import { BadInput, JALUR, JURUSAN, PERAN, STATUS_BAYAR, cleanWa, kodeBaru, pilih, teks, wajib } from './rules.ts'

export const app = new Hono()

app.onError((e, c) => {
  if (e instanceof BadInput) return c.json({ error: e.message }, 400)
  console.error(e)
  return c.json({ error: 'Terjadi kesalahan server' }, 500)
})

app.on(['GET', 'POST'], '/api/auth/*', (c) => auth.handler(c.req.raw))

// body of a request, as an object (bad json counts as empty so validation reports the real problem)
const body = async (c: { req: { json: () => Promise<unknown> } }) => ((await c.req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>

// --- public ---

app.get('/api/kode/:kode', async (c) => c.json({ ada: !!(await prisma.referrer.findUnique({ where: { kode: c.req.param('kode') } })) }))

app.post('/api/klik', async (c) => {
  const { kode } = await body(c)
  await prisma.referrer.updateMany({ where: { kode: teks(kode) }, data: { klik: { increment: 1 } } })
  return c.json({ ok: true })
})

app.post('/api/daftar', async (c) => {
  const b = await body(c)
  const nama = teks(b.nama), wa = teks(b.wa)
  wajib(nama, wa)
  const jurusan = pilih(b.jurusan, JURUSAN, 'Jurusan')
  const jalur = pilih(b.jalur, JALUR, 'Jalur')
  // unknown kode is stored as no referrer
  const ref = await prisma.referrer.findUnique({ where: { kode: teks(b.kode) } })
  const p = await prisma.pendaftar.create({ data: { nama: nama.trim(), wa: cleanWa(wa), jurusan, jalur, kode: ref?.kode ?? null } })
  return c.json(p, 201)
})

// --- admin ---

const admin = new Hono()
admin.use(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session) return c.json({ error: 'Belum login' }, 401)
  await next()
})
admin.get('/referrer', async (c) => c.json(await prisma.referrer.findMany({ orderBy: { createdAt: 'desc' } })))

async function dataReferrer(b: Record<string, unknown>) {
  const nama = teks(b.nama), wa = teks(b.wa), rekening = teks(b.rekening)
  wajib(nama, wa)
  if (!rekening.trim()) throw new BadInput('No rekening wajib diisi')
  return { nama: nama.trim(), wa: cleanWa(wa), rekening: rekening.trim(), peran: pilih(b.peran, PERAN, 'Status referrer') }
}

admin.post('/referrer', async (c) => {
  const data = await dataReferrer(await body(c))
  for (;;) {
    try {
      return c.json(await prisma.referrer.create({ data: { ...data, kode: kodeBaru() } }), 201)
    } catch (e) {
      if ((e as { code?: string }).code !== 'P2002') throw e // only retry a kode collision
    }
  }
})

admin.put('/referrer/:id', async (c) => {
  const data = await dataReferrer(await body(c))
  const { count } = await prisma.referrer.updateMany({ where: { id: c.req.param('id') }, data })
  if (!count) return c.json({ error: 'Referrer tidak ditemukan' }, 404)
  return c.json(await prisma.referrer.findUnique({ where: { id: c.req.param('id') } }))
})

admin.delete('/referrer/:id', async (c) => {
  await prisma.referrer.deleteMany({ where: { id: c.req.param('id') } })
  return c.json({ ok: true })
})

admin.get('/pendaftar', async (c) => c.json(await prisma.pendaftar.findMany({ orderBy: { createdAt: 'desc' } })))

admin.patch('/pendaftar/:id', async (c) => {
  const statusBayar = pilih((await body(c)).statusBayar, STATUS_BAYAR, 'Status')
  const { count } = await prisma.pendaftar.updateMany({ where: { id: c.req.param('id') }, data: { statusBayar } })
  if (!count) return c.json({ error: 'Pendaftar tidak ditemukan' }, 404)
  return c.json({ ok: true })
})

// mount last: Hono copies a sub-app's routes at the moment of app.route()
app.route('/api', admin)
