import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
	resizable?: boolean
	isFetching?: boolean
}

export const Table = forwardRef<HTMLTableElement, TableProps>(
	({ className, resizable = false, isFetching = false, ...props }, ref) => (
		<table
			tabIndex={-1}
			ref={ref}
			aria-busy={isFetching ? 'true' : undefined}
			data-resizable={resizable ? 'true' : undefined}
			data-fetching={isFetching ? 'true' : undefined}
			className={cn(
				'relative clear-both table border-separate border-spacing-0 rounded-e-lg [&>tbody]:transition-opacity [&>tbody]:duration-150',
				resizable ? 'w-max min-w-full table-fixed' : 'w-min-content',
				isFetching && 'cursor-progress [&>tbody]:opacity-50',
				className
			)}
			{...props}
		/>
	)
)

Table.displayName = 'Table'
