import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentProps,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import { NavLink } from 'react-router-dom'
import { AlertCircle, PackageOpen, Wallet, type LucideIcon } from 'lucide-react'
import { PageHeading } from './PageHeading'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useWorkspace } from '@/features/businesses/hooks/useWorkspace'
import type { Workspace } from '@/features/businesses/schemas'

export function ScreenHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <PageHeading title={title} className="text-2xl sm:text-[28px]">
          {title}
        </PageHeading>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted-ink">{description}</p>}
      </div>
      {action && <div data-tour="page-action">{action}</div>}
    </div>
  )
}
export function Badge({
  children,
  tone = 'neutral',
}: PropsWithChildren<{ tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'attention' }>) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-3 py-1 text-xs font-bold',
        {
          neutral: 'bg-blue-soft text-action-hover',
          success: 'bg-success-soft text-success',
          warning: 'bg-warning-soft text-warning',
          danger: 'bg-danger-soft text-danger',
          attention: 'bg-accent-soft text-accent-ink',
        }[tone],
      )}
    >
      {children}
    </span>
  )
}
export function Notice({ children, danger = false }: PropsWithChildren<{ danger?: boolean }>) {
  return (
    <div
      role={danger ? 'alert' : 'status'}
      className={cn(
        'rounded-control p-4 text-sm',
        danger ? 'bg-danger-soft text-danger' : 'bg-blue-soft text-action-hover',
      )}
    >
      {children}
    </div>
  )
}
export function EmptyState({
  title,
  children,
  action,
}: PropsWithChildren<{ title: string; action?: ReactNode }>) {
  return (
    <div className="takita-panel py-10 text-center">
      <PackageOpen aria-hidden="true" className="mx-auto mb-4 text-action" size={36} />
      <h2 className="text-lg">{title}</h2>
      <div className="mx-auto mt-2 max-w-md text-muted-ink">{children}</div>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
export function WorkspaceView({ children }: { children: (data: Workspace) => ReactNode }) {
  const query = useWorkspace()
  if (query.isPending)
    return (
      <div className="takita-panel" role="status" aria-busy="true">
        <p>Memuat data usaha…</p>
        <div className="mt-5 h-48 rounded-control bg-blue-soft motion-safe:animate-pulse" />
      </div>
    )
  if (query.isError)
    return (
      <div className="takita-panel space-y-4">
        <AlertCircle aria-hidden="true" />
        <Notice danger>{query.error.message}</Notice>
        <Button onClick={() => void query.refetch()}>Coba lagi</Button>
      </div>
    )
  return children(query.data)
}
export function Metric({
  label,
  value,
  detail,
  icon: Icon = Wallet,
}: {
  label: string
  value: ReactNode
  detail?: string
  icon?: LucideIcon
}) {
  return (
    <div className="takita-panel flex h-full items-start gap-3 p-4 sm:p-4">
      <span className="rounded-control bg-blue-soft p-2 text-action">
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-ink">{label}</p>
        <p className="mt-1 break-words font-heading text-[22px] font-bold">{value}</p>
        {detail && <p className="mt-1 text-xs text-muted-ink">{detail}</p>}
      </div>
    </div>
  )
}
export function LocalNavigation({
  links,
}: {
  links: { to: string; label: string; end?: boolean }[]
}) {
  return (
    <nav
      aria-label="Bagian halaman"
      className="mb-5 flex flex-wrap gap-1 border-b border-stroke pb-2"
    >
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            cn(
              'rounded-control px-3 py-2.5 text-sm font-bold',
              isActive ? 'bg-blue-soft text-action-hover' : 'text-muted-ink hover:bg-blue-soft',
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}
export function DataTable({
  headers,
  children,
  caption,
  mobileCards = false,
}: PropsWithChildren<{ headers: string[]; caption: string; mobileCards?: boolean }>) {
  const rows = mobileCards
    ? Children.map(children, (row) => {
        if (!isValidElement<ComponentProps<'tr'>>(row)) return row
        return cloneElement(row, {
          role: 'row',
          children: Children.map(row.props.children, (cell, index) => {
            if (!isValidElement<ComponentProps<'td'> & { 'data-label'?: string }>(cell)) return cell
            return cloneElement(cell, { 'data-label': headers[index], role: 'cell' })
          }),
        })
      })
    : children
  return (
    <div
      className="max-w-full overflow-x-auto"
      tabIndex={mobileCards ? undefined : 0}
      role="region"
      aria-label={caption}
    >
      <table
        role="table"
        className={cn('w-full text-left text-sm', mobileCards && 'takita-mobile-cards')}
      >
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-stroke text-xs text-muted-ink">
          <tr>
            {headers.map((h) => (
              <th className="whitespace-nowrap px-4 py-3" scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="divide-y divide-stroke">
          {rows}
        </tbody>
      </table>
    </div>
  )
}
