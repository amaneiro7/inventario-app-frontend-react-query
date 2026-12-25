import { Loader2 } from 'lucide-react'
import { type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface TableScrollContainerProps {
	children: ReactNode
	isFetching?: boolean
	isStaleData?: boolean
	fetchingLabel?: string
	className?: string
}

export function TableScrollContainer({
	children,
	isFetching = false,
	isStaleData = false,
	fetchingLabel = 'Buscando resultados...',
	className
}: TableScrollContainerProps) {
	return (
		<div className="relative w-full">
			{isFetching && (
				<output
					aria-live="polite"
					className="bg-azul/15 dark:bg-azul-400/20 pointer-events-none absolute inset-x-0 top-0 z-30 block h-[3px] overflow-hidden rounded-t"
				>
					<div className="table-progress-bar bg-azul dark:bg-azul-400 h-full w-1/3 rounded-full" />
					<span className="sr-only">{fetchingLabel}</span>
				</output>
			)}
			{isFetching && isStaleData && (
				<div
					aria-hidden="true"
					className="bg-card/95 border-azul/30 text-azul dark:border-azul-400/40 dark:text-azul-200 pointer-events-none absolute top-14 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shadow-md backdrop-blur-xs"
				>
					<Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
					<span>{fetchingLabel}</span>
				</div>
			)}
			<div className={cn('w-full overflow-x-auto', className)}>{children}</div>
		</div>
	)
}
