// PageHead: serif page title, one-line purpose, optional action slot. Shared by all admin pages.
import type { ReactNode } from 'react'

export default function PageHead({ title, hint, children }: { title: string; hint: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold leading-tight">{title}</h1>
        <p className="mt-1 text-ink2">{hint}</p>
      </div>
      {children}
    </div>
  )
}
