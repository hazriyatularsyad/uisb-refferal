// Admin layout: raised neomorphic rail (Ringkasan, Data Referral, Calon Mahasiswa, Landing Page) + page outlet.
// The guard only decides what to show; the API itself rejects calls without a session (401).
import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router'
import { ExternalLink, LayoutDashboard, Link2, LogOut, Users } from 'lucide-react'
import { keluar, sesiAdmin, type Admin } from '@/lib/auth'
import { cn } from '@/lib/utils'

const item = 'flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold transition-shadow md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm'
const NAV = [
  ['/admin/ringkasan', 'Ringkasan', 'Ringkasan', LayoutDashboard],
  ['/admin/referral', 'Data Referral', 'Referral', Link2],
  ['/admin/calon-maba', 'Calon Mahasiswa', 'Calon Maba', Users],
] as const

export default function AdminLayout() {
  const nav = useNavigate()
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined)
  useEffect(() => void sesiAdmin().then(setAdmin), [])
  if (admin === undefined) return null
  if (!admin) return <Navigate to="/login" replace />
  const logout = () => keluar().finally(() => nav('/login', { replace: true }))

  const tab = ({ isActive }: { isActive: boolean }) => cn(item, isActive ? 'neo-inset text-plum ring-2 ring-brass' : 'text-ink2 hover:neo-sm hover:text-ink')

  return (
    <div className="doc adm min-h-[100dvh] gap-6 p-3 md:grid md:grid-cols-[15rem_1fr] md:p-5">
      <aside className="neo-raised px-3 py-3 md:sticky md:top-5 md:flex md:h-[calc(100dvh-2.5rem)] md:flex-col md:px-4 md:py-6">
        <div className="flex items-center justify-between gap-3 md:mb-8 md:block">
          <img src="/brand/logo-uisb.png" alt="Universitas Islam Sumatera Barat" width={290} height={128} className="h-9 w-auto rounded-xl px-1 md:h-12" />
          <p className="text-sm font-semibold text-ink2 md:mt-3">Panel PMB</p>
          <button onClick={logout} aria-label="Keluar" className="neo-sm grid size-10 place-items-center rounded-xl text-ink2 md:hidden">
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
        <nav aria-label="Menu admin" className="mt-3 grid grid-cols-4 gap-1 md:mt-0 md:flex md:flex-1 md:flex-col">
          {NAV.map(([to, label, short, Icon]) => (
            <NavLink key={to} to={to} className={tab}>
              <Icon className="size-4" aria-hidden /> <span className="md:hidden">{short}</span><span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
          <a href="/" target="_blank" rel="noreferrer" className={cn(item, 'text-ink2 hover:neo-sm hover:text-ink md:mt-auto')}>
            <ExternalLink className="size-4" aria-hidden /> <span>Landing<span className="hidden md:inline"> Page</span></span>
          </a>
        </nav>
        <div className="neo-inset mt-3 hidden items-center gap-3 rounded-xl p-3 md:flex">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-plum text-base font-bold text-white ring-2 ring-brass">{admin.name.charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{admin.name}</p>
            <p className="truncate text-xs text-ink2" title={admin.email}>{admin.email}</p>
          </div>
          <button onClick={logout} aria-label="Keluar" title="Keluar" className="neo-sm grid size-9 shrink-0 place-items-center rounded-lg text-ink2 hover:text-plum">
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </aside>
      <main className="min-w-0 px-2 py-6 md:px-4 md:py-4">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
