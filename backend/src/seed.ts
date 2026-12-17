// seed: create the single admin from ADMIN_EMAIL / ADMIN_PASSWORD (run once; sign-up stays closed afterwards)
import { createAuth } from './auth.ts'
import { prisma } from './db.ts'

const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD
if (!email || !password || password.length < 8) throw new Error('Isi ADMIN_EMAIL dan ADMIN_PASSWORD (min 8 karakter) di .env')

if (await prisma.user.findUnique({ where: { email } })) {
  console.log('Admin sudah ada, tidak diubah')
} else {
  await createAuth(false).api.signUpEmail({ body: { email, password, name: 'Admin PMB' } })
  console.log(`Admin dibuat: ${email}`)
}
await prisma.$disconnect()
