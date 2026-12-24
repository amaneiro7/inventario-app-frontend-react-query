import { forwardRef, memo, type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

// El objeto Size se mantiene igual
const Size = {
	auto: 'w-auto',
	xxSmall: 'max-w-8 min-w-8 w-8',
	xSmall: 'max-w-20 min-w-20 w-20',
	small: 'max-w-28 min-w-28 w-28',
	medium: 'max-w-36 min-w-36 w-36',
	large: 'max-w-44 min-w-44 w-44',
	xLarge: 'max-w-52 min-w-52 w-52',
	xxLarge: 'max-w-60 min-w-60 w-60'
} as const

// Las props ahora son mucho más simples
interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
	children?: ReactNode
	size: keyof typeof Size
	// Mantenemos `value` opcional para accesibilidad (title, aria-label) si es necesario,
	// pero el contenido principal es `children`.
	value?: string | number
	stickyRight?: boolean
}

export const TableCell = memo(
	forwardRef<HTMLTableCellElement, TableCellProps>(
		(
			{ className, children, size, align = 'left', value, stickyRight = false, ...props },
			ref
		) => {
			const resolvedTitle =
				props.title ??
				(typeof value === 'string' || typeof value === 'number'
					? String(value)
					: typeof children === 'string' || typeof children === 'number'
						? String(children)
						: undefined)

			return (
				<td
					ref={ref}
					align={align}
					data-sticky-right={stickyRight ? 'true' : undefined}
					className={cn(
						'h-8 min-h-8 overflow-hidden border-b-2 border-b-gray-300 py-0 ps-2 text-ellipsis whitespace-nowrap text-gray-800 dark:border-b-slate-800 dark:text-slate-200',
						{
							[`${Size[size]}`]: size,
							['sticky right-0 z-10 border-l border-gray-300/80 bg-slate-100 shadow-[-6px_0_8px_-6px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-[-6px_0_8px_-6px_rgba(0,0,0,0.45)]']:
								stickyRight
						},
						className
					)}
					title={resolvedTitle}
					{...props}
				>
					{children}
				</td>
			)
		}
	)
)

TableCell.displayName = 'TableCell'
