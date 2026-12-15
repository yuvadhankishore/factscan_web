import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '@/utilities'
import { TableSkeleton } from './Skeleton'

export interface TableColumn<T> {
  key: string
  header: string
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  width?: string
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
}

export interface DataTableProps<T> {
  data: T[]
  columns: TableColumn<T>[]
  getRowKey: (row: T) => string | number
  onRowClick?: (row: T) => void
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  className?: string
}

export function DataTable<T>({
  data,
  columns,
  getRowKey,
  onRowClick,
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or run a verification check.',
  className,
}: DataTableProps<T>) {
  const [sortState, setSortState] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)

  const handleSort = (col: TableColumn<T>) => {
    if (!col.sortable) return
    setSortState((prev) => {
      if (!prev || prev.key !== col.key) return { key: col.key, direction: 'asc' }
      if (prev.direction === 'asc') return { key: col.key, direction: 'desc' }
      return null
    })
  }

  const sortedData = (() => {
    if (!sortState) return data
    const col = columns.find((c) => c.key === sortState.key)
    if (!col || !col.sortValue) return data
    const extractor = col.sortValue
    const copy = [...data]
    copy.sort((a, b) => {
      const av = extractor(a)
      const bv = extractor(b)
      if (av < bv) return sortState.direction === 'asc' ? -1 : 1
      if (av > bv) return sortState.direction === 'asc' ? 1 : -1
      return 0
    })
    return copy
  })()

  if (isLoading) {
    return <TableSkeleton rows={5} />
  }

  return (
    <div
      className={cn('overflow-hidden rounded-2xl border', className)}
      style={{
        backgroundColor: 'var(--fs-card)',
        borderColor: 'var(--fs-border)',
        boxShadow: 'var(--fs-shadow-sm)',
      }}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr
              className="border-b text-[11px] font-bold tracking-wider uppercase"
              style={{
                backgroundColor: 'var(--fs-surface-muted)',
                borderColor: 'var(--fs-border)',
                color: 'var(--fs-text-tertiary)',
              }}
            >
              {columns.map((col) => {
                const isSorted = sortState?.key === col.key
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className={cn('px-4 py-3.5 whitespace-nowrap', alignClass)}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-bold uppercase transition hover:opacity-80"
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortState.direction === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody>
            {sortedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <p className="text-sm font-bold" style={{ color: 'var(--fs-text-primary)' }}>
                    {emptyTitle}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              sortedData.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-b last:border-b-0 transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-[var(--fs-surface-muted)]'
                  )}
                  style={{ borderColor: 'var(--fs-border)' }}
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    return (
                      <td
                        key={col.key}
                        className={cn('px-4 py-3.5 align-middle', alignClass)}
                        style={{ color: 'var(--fs-text-primary)' }}
                      >
                        {col.render(row)}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
