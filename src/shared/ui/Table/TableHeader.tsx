import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'

export const TableHeader = forwardRef<
	HTMLTableSectionElement,
	React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
	<thead
		ref={ref}
		className={cn(
			'border-l-azul bg-azul sticky top-0 z-10 w-max min-w-max border-l-3 text-white drop-shadow-lg dark:border-l-slate-800 dark:bg-slate-800',
			className
		)}
		{...props}
	/>
))

TableHeader.displayName = 'TableHeader'
