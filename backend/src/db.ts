// db: one PrismaClient over pg (Prisma 7 needs a driver adapter); works with Neon's pooled url
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })
