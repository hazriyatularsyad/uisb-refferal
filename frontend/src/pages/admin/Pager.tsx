// Pager: previous/next with page numbers and "x-y dari n" caption. Used by admin lists.
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export const PER_PAGE = 15

export default function Pager({ page, total, onPage }: { page: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  if (total <= PER_PAGE) return null
  const from = (page - 1) * PER_PAGE + 1
  const to = Math.min(page * PER_PAGE, total)
  const btn = 'btn btn-line btn-sm min-w-9 px-2'
  return (
    <nav aria-label="Halaman" className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink2 tabular-nums">Menampilkan {from}-{to} dari {total}</p>
      <div className="flex items-center gap-2">
        <button className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeft className="size-4" /></button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button key={p} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined} className={cn(btn, p === page && '!bg-plum !text-white ring-2 ring-brass')}>{p}</button>
        ))}
        <button className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Halaman berikutnya"><ChevronRight className="size-4" /></button>
      </div>
    </nav>
  )
}
