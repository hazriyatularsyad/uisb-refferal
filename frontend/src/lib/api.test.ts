// api.test: pure money logic (fee per peran and jalur, dashboard summary). Server behaviour is tested in backend/src/app.test.ts.
import { describe, expect, it } from 'vitest'
import { feeReferrer, ringkasan, type Jalur, type Jurusan, type Pendaftar, type Referrer, type StatusBayar } from './api'

const ref = (kode: string, nama: string, peran: Referrer['peran']): Referrer => ({ id: kode, kode, nama, wa: '081277788899', rekening: 'x', peran, klik: 0, createdAt: '' })
let n = 0
const maba = (kode: string | null, jalur: Jalur, statusBayar: StatusBayar, jurusan: Jurusan = 'Ilmu Hukum'): Pendaftar =>
  ({ id: String(n++), nama: 'Rahmat', wa: '081234567890', jurusan, jalur, kode, statusBayar, createdAt: '' })

const mhs = ref('MHS222', 'Budi', 'Mahasiswa')
const dosen = ref('DSN222', 'Pak Andi', 'Dosen')

describe('fee', () => {
  it('computes per peran and jalur, counting only Lunas', () => {
    const semua = [
      maba('MHS222', 'Mandiri', 'Lunas'), maba('MHS222', 'Fleksibel', 'Lunas'),
      maba('DSN222', 'Mandiri', 'Lunas'), maba('DSN222', 'Fleksibel', 'Lunas'),
      maba('DSN222', 'Mandiri', 'Belum Bayar'), // no fee yet
    ]
    expect(feeReferrer(mhs, semua)).toBe(250_000 + 100_000)
    expect(feeReferrer(dosen, semua)).toBe(1_000_000 + 250_000)
  })
})

describe('ringkasan', () => {
  it('summarises pendaftar, fee and top referrer', () => {
    const r = ringkasan([dosen, mhs], [
      maba('DSN222', 'Mandiri', 'Lunas'),
      maba('MHS222', 'Fleksibel', 'Lunas', 'Psikologi'),
      maba('MHS222', 'Mandiri', 'Batal', 'Psikologi'),
      maba(null, 'Mandiri', 'Belum Bayar'),
    ])
    expect(r).toMatchObject({ total: 4, lunas: 2, belum: 1, batal: 1, totalFee: 1_000_000 + 100_000 })
    expect(r.perJurusan['Ilmu Hukum']).toBe(2)
    expect(r.perJurusan['Psikologi']).toBe(2)
    expect(r.perJalur).toEqual({ Mandiri: 3, Fleksibel: 1 })
    expect(r.top.map((t) => [t.nama, t.daftar, t.fee])).toEqual([['Pak Andi', 1, 1_000_000], ['Budi', 2, 100_000]])
  })
})
