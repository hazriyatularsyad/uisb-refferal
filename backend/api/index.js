// src/app.ts
import { Hono } from "hono";

// src/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

// src/db.ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
var prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// src/auth.ts
var createAuth = (disableSignUp = true) => betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp },
  trustedOrigins: (process.env.TRUSTED_ORIGINS ?? "").split(",").filter(Boolean)
});
var auth = createAuth();

// src/rules.ts
var JURUSAN = ["Sistem Informasi", "Teknik Informatika", "Ilmu Hukum", "Psikologi", "Kesehatan Masyarakat"];
var JALUR = ["Mandiri", "Fleksibel"];
var PERAN = ["Mahasiswa", "Dosen"];
var STATUS_BAYAR = ["Belum Bayar", "Lunas", "Batal"];
var BadInput = class extends Error {
};
var WA = /^(\+62|62|0)8\d{7,12}$/;
var cleanWa = (wa) => wa.replace(/[\s-]/g, "");
function wajib(nama, wa) {
  if (!nama.trim()) throw new BadInput("Nama wajib diisi");
  if (!WA.test(cleanWa(wa))) throw new BadInput("No WA tidak valid (contoh 081234567890)");
}
function pilih(nilai, daftar, label) {
  if (typeof nilai !== "string" || !daftar.includes(nilai)) throw new BadInput(`${label} tidak valid`);
  return nilai;
}
function teks(nilai) {
  return typeof nilai === "string" ? nilai : "";
}
function kodeBaru() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
}

// src/app.ts
var app = new Hono();
app.onError((e, c) => {
  if (e instanceof BadInput) return c.json({ error: e.message }, 400);
  console.error(e);
  return c.json({ error: "Terjadi kesalahan server" }, 500);
});
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));
var body = async (c) => await c.req.json().catch(() => ({})) ?? {};
app.get("/api/kode/:kode", async (c) => c.json({ ada: !!await prisma.referrer.findUnique({ where: { kode: c.req.param("kode") } }) }));
app.post("/api/klik", async (c) => {
  const { kode } = await body(c);
  await prisma.referrer.updateMany({ where: { kode: teks(kode) }, data: { klik: { increment: 1 } } });
  return c.json({ ok: true });
});
app.post("/api/daftar", async (c) => {
  const b = await body(c);
  const nama = teks(b.nama), wa = teks(b.wa);
  wajib(nama, wa);
  const jurusan = pilih(b.jurusan, JURUSAN, "Jurusan");
  const jalur = pilih(b.jalur, JALUR, "Jalur");
  const ref = await prisma.referrer.findUnique({ where: { kode: teks(b.kode) } });
  const p = await prisma.pendaftar.create({ data: { nama: nama.trim(), wa: cleanWa(wa), jurusan, jalur, kode: ref?.kode ?? null } });
  return c.json(p, 201);
});
var admin = new Hono();
admin.use(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: "Belum login" }, 401);
  await next();
});
admin.get("/referrer", async (c) => c.json(await prisma.referrer.findMany({ orderBy: { createdAt: "desc" } })));
async function dataReferrer(b) {
  const nama = teks(b.nama), wa = teks(b.wa), rekening = teks(b.rekening);
  wajib(nama, wa);
  if (!rekening.trim()) throw new BadInput("No rekening wajib diisi");
  return { nama: nama.trim(), wa: cleanWa(wa), rekening: rekening.trim(), peran: pilih(b.peran, PERAN, "Status referrer") };
}
admin.post("/referrer", async (c) => {
  const data = await dataReferrer(await body(c));
  for (; ; ) {
    try {
      return c.json(await prisma.referrer.create({ data: { ...data, kode: kodeBaru() } }), 201);
    } catch (e) {
      if (e.code !== "P2002") throw e;
    }
  }
});
admin.put("/referrer/:id", async (c) => {
  const data = await dataReferrer(await body(c));
  const { count } = await prisma.referrer.updateMany({ where: { id: c.req.param("id") }, data });
  if (!count) return c.json({ error: "Referrer tidak ditemukan" }, 404);
  return c.json(await prisma.referrer.findUnique({ where: { id: c.req.param("id") } }));
});
admin.delete("/referrer/:id", async (c) => {
  await prisma.referrer.deleteMany({ where: { id: c.req.param("id") } });
  return c.json({ ok: true });
});
admin.get("/pendaftar", async (c) => c.json(await prisma.pendaftar.findMany({ orderBy: { createdAt: "desc" } })));
admin.patch("/pendaftar/:id", async (c) => {
  const statusBayar = pilih((await body(c)).statusBayar, STATUS_BAYAR, "Status");
  const { count } = await prisma.pendaftar.updateMany({ where: { id: c.req.param("id") }, data: { statusBayar } });
  if (!count) return c.json({ error: "Pendaftar tidak ditemukan" }, 404);
  return c.json({ ok: true });
});
app.route("/api", admin);

// handler.ts
var handler_default = { fetch: app.fetch };
export {
  handler_default as default
};
