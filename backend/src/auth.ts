// auth: Better Auth with email + password on Prisma. Sign-up is closed, the only admin is created by `npm run seed`.
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { prisma } from './db.ts'

export const createAuth = (disableSignUp = true) =>
  betterAuth({
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: { enabled: true, disableSignUp },
    trustedOrigins: (process.env.TRUSTED_ORIGINS ?? '').split(',').filter(Boolean),
  })

export const auth = createAuth()
