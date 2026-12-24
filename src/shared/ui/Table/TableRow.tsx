import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'

export const TableRow = forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
	({ className, ...props }, ref) => (
		<tr
			ref={ref}
			className={cn(
				'text-xs [&>td]:bg-slate-100 hover:[&>td]:bg-slate-200 dark:[&>td]:bg-slate-900/80 dark:hover:[&>td]:bg-slate-800/90 dark:[&>td[data-sticky-right=true]]:bg-slate-900 dark:hover:[&>td[data-sticky-right=true]]:bg-slate-800',
				className
			)}
			{...props}
		/>
	)
)

TableRow.displayName = 'TableRow'
