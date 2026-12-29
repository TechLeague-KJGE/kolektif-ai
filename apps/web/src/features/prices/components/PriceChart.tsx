import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '@/lib/format'
import type { PriceSeries } from '../schemas'

export function PriceChart({
  series,
  compact = false,
}: {
  series: PriceSeries
  compact?: boolean
}) {
  const data = [
    ...series.history.map((p) => ({
      date: p.date,
      history: p.price,
      forecast: undefined,
      range: undefined,
    })),
    ...series.forecast.map((p) => ({
      date: p.date,
      history: undefined,
      forecast: p.price,
      range: [p.low, p.high],
    })),
  ]
  return (
    <figure className="min-w-0">
      <figcaption className="sr-only">
        Harga {series.name.toLowerCase()} · rupiah/{series.unit}
      </figcaption>
      <div className={`takita-chart w-full min-w-0 ${compact ? 'h-[200px]' : 'h-[240px]'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ left: 0, right: 8, top: 10, bottom: 5 }}
            accessibilityLayer
          >
            <CartesianGrid stroke="var(--color-stroke)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(v) =>
                new Date(`${v}T00:00:00`).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                })
              }
              tick={{ fontSize: 11 }}
              minTickGap={26}
            />
            <YAxis
              tickFormatter={(v) => `${Number(v) / 1000}rb`}
              width={42}
              tick={{ fontSize: 11 }}
              domain={['auto', 'auto']}
            />
            <Tooltip
              formatter={(v, name) => [
                Array.isArray(v)
                  ? v.map((n) => formatCurrency(Number(n))).join(' – ')
                  : formatCurrency(Number(v)),
                name === 'history' ? 'Riwayat' : name === 'forecast' ? 'Perkiraan' : 'Kisaran',
              ]}
              labelFormatter={(v) => String(v)}
            />
            <Area
              type="linear"
              dataKey="range"
              stroke="none"
              fill="var(--color-accent)"
              fillOpacity={0.18}
              isAnimationActive={false}
            />
            <Line
              type="linear"
              dataKey="history"
              stroke="var(--color-action)"
              strokeWidth={3}
              dot={{ r: 3 }}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="linear"
              dataKey="forecast"
              stroke="var(--color-accent-ink)"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={{ r: 3 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-xs text-muted-ink">
        Biru utuh: riwayat · Pink putus-putus: prediksi contoh · Arsiran: kisaran contoh.
      </p>
    </figure>
  )
}
