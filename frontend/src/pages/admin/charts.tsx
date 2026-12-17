// Small hand-drawn SVG/HTML charts for the admin dashboard (no chart dependency). Every chart carries its own labels and values.
export type Bar = { label: string; n: number }

/** Vertical bars per day; each non-zero bar shows its value, x labels are thinned to stay readable. */
export function DayBars({ data, unit }: { data: Bar[]; unit: string }) {
  const W = 420, H = 190, top = 22, bottom = 26, left = 26
  const max = Math.max(2, Math.ceil(Math.max(...data.map((d) => d.n)) / 2) * 2)
  const slot = (W - left) / data.length
  const y = (n: number) => top + (H - top - bottom) * (1 - n / max)
  const total = data.reduce((a, d) => a + d.n, 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${total} ${unit} dalam ${data.length} hari terakhir`} className="w-full">
      {[0, max / 2, max].map((t) => (
        <g key={t}>
          <line x1={left} x2={W} y1={y(t)} y2={y(t)} stroke="oklch(0.24 0.05 300 / 0.12)" />
          <text x={left - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="oklch(0.44 0.04 300)">{t}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const x = left + i * slot + slot * 0.2
        const w = slot * 0.6
        return (
          <g key={i}>
            <rect x={x} y={y(d.n)} width={w} height={Math.max(0, y(0) - y(d.n))} rx="6" fill="oklch(0.38 0.15 300)" />
            {d.n > 0 && <text x={x + w / 2} y={y(d.n) - 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="oklch(0.24 0.05 300)">{d.n}</text>}
            {(i % 2 === data.length % 2 || i === data.length - 1) && (
              <text x={x + w / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="oklch(0.44 0.04 300)">{d.label}</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Donut with the total in the middle and a legend of count and percent beside it. */
export function Donut({ parts, total }: { parts: { label: string; n: number; color: string }[]; total: number }) {
  const R = 56, C = 2 * Math.PI * R
  const awal = parts.map((_, i) => parts.slice(0, i).reduce((a, x) => a + (total ? (x.n / total) * C : 0), 0))
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 160 160" className="size-40 shrink-0" role="img" aria-label={parts.map((p) => `${p.label} ${p.n}`).join(', ')}>
        <circle cx="80" cy="80" r={R} fill="none" stroke="oklch(0.83 0.03 300 / 0.5)" strokeWidth="22" />
        {total > 0 &&
          parts.map((p, i) => {
            const len = (p.n / total) * C
            return <circle key={p.label} cx="80" cy="80" r={R} fill="none" stroke={p.color} strokeWidth="22" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-awal[i]} transform="rotate(-90 80 80)" />
          })}
        <text x="80" y="82" textAnchor="middle" fontSize="30" fontWeight="700" fill="oklch(0.24 0.05 300)" fontFamily="var(--font-serif-doc)">{total}</text>
        <text x="80" y="100" textAnchor="middle" fontSize="11" fill="oklch(0.44 0.04 300)">pendaftar</text>
      </svg>
      <ul className="grid gap-2 text-base">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: p.color }} aria-hidden />
            <span className="w-24">{p.label}</span>
            <span className="text-lg font-bold tabular-nums">{p.n}</span>
            <span className="text-ink2 tabular-nums">({total ? Math.round((p.n / total) * 100) : 0}%)</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Horizontal bars in an inset groove: label, value and fill share one row so the reading is immediate. */
export function HBars({ data, max, format = String }: { data: { label: string; n: number; hint?: string }[]; max: number; format?: (n: number) => string }) {
  return (
    <ul className="grid gap-4">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{d.label}{d.hint && <span className="ml-2 font-normal text-ink2">{d.hint}</span>}</span>
            <span className="text-lg font-bold tabular-nums">{format(d.n)}</span>
          </div>
          <div className="neo-inset mt-1.5 h-3 rounded-full p-[3px]">
            <div className="h-full rounded-full bg-plum" style={{ width: `${max ? Math.max((d.n / max) * 100, d.n ? 4 : 0) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Cumulative line with soft area; first/last points carry their value so the trend reads at a glance. */
export function LineChart({ data, unit }: { data: Bar[]; unit: string }) {
  const W = 420, H = 190, top = 24, bottom = 26, left = 26
  const max = Math.max(2, Math.ceil(Math.max(...data.map((d) => d.n)) / 2) * 2)
  const step = (W - left - 14) / (data.length - 1)
  const x = (i: number) => left + i * step
  const y = (n: number) => top + (H - top - bottom) * (1 - n / max)
  const pts = data.map((d, i) => `${x(i)},${y(d.n)}`).join(' ')
  const last = data.length - 1
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Total ${data[last].n} ${unit}, naik dari ${data[0].n}`} className="w-full">
      {[0, max / 2, max].map((t) => (
        <g key={t}>
          <line x1={left} x2={W} y1={y(t)} y2={y(t)} stroke="oklch(0.24 0.05 300 / 0.12)" />
          <text x={left - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="oklch(0.44 0.04 300)">{t}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${pts} ${x(last)},${y(0)}`} fill="oklch(0.38 0.15 300 / 0.12)" />
      <polyline points={pts} fill="none" stroke="oklch(0.38 0.15 300)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {[0, last].map((i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(data[i].n)} r="5" fill="oklch(0.8 0.15 82)" stroke="oklch(0.38 0.15 300)" strokeWidth="2" />
          <text x={x(i)} y={y(data[i].n) - 10} textAnchor={i === 0 ? 'start' : 'end'} fontSize="13" fontWeight="700" fill="oklch(0.24 0.05 300)">{data[i].n}</text>
        </g>
      ))}
      {data.map((d, i) => (i % 3 === last % 3 ? <text key={i} x={x(i)} y={H - 6} textAnchor={i === last ? "end" : "middle"} fontSize="11" fill="oklch(0.44 0.04 300)">{d.label}</text> : null))}
    </svg>
  )
}

/** One row per label, bar split by payment status, total at the right edge. */
export function StackedBars({ rows, parts }: { rows: { label: string; v: number[] }[]; parts: { label: string; color: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.v.reduce((a, b) => a + b, 0)))
  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: p.color }} aria-hidden />{p.label}</li>
        ))}
      </ul>
      <ul className="grid gap-4">
        {rows.map((r) => {
          const tot = r.v.reduce((a, b) => a + b, 0)
          return (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-semibold">{r.label}</span>
                <span className="text-lg font-bold tabular-nums">{tot}</span>
              </div>
              <div className="neo-inset mt-1.5 flex h-4 rounded-full p-[3px]">
                <div className="flex h-full overflow-hidden rounded-full" style={{ width: `${(tot / max) * 100}%` }}>
                  {r.v.map((n, i) => (n ? <div key={i} style={{ width: `${(n / tot) * 100}%`, background: parts[i].color }} title={`${parts[i].label}: ${n}`} /> : null))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
