import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
	resizable?: boolean
}

export const Table = forwardRef<HTMLTableElement, TableProps>(
	({ className, resizable = false, ...props }, ref) => (
		<table
			tabIndex={-1}
			ref={ref}
			data-resizable={resizable ? 'true' : undefined}
			className={cn(
				'relative clear-both table border-separate border-spacing-0 overflow-hidden rounded-e-lg',
				resizable ? 'w-max min-w-full table-fixed' : 'w-min-content',
				className
			)}
			{...props}
		/>
	)
)

Table.displayName = 'Table'
